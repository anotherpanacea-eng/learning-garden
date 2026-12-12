"""Record a touch playtest of the Phaser world in a fresh browser."""
import argparse
import json
import math
import os
from pathlib import Path
import runpy
import time

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']
tap = farm['tap']
SOUND_SPY = '''window.playtestSounds = 0;
const originalStart = AudioScheduledSourceNode.prototype.start;
AudioScheduledSourceNode.prototype.start = function(...args) {
  const result = originalStart.apply(this, args);
  window.playtestSounds++;
  return result;
};'''
MOTION_WATCH = '''() => {
  const stick = document.querySelector('#thumbstick');
  const hero = () => window.__worldWalk().hero;
  const sample = window.playtestMotion = {};
  stick.addEventListener('pointerdown', () => {
    sample.from = hero();
    sample.started = performance.now();
  }, {once: true});
  stick.addEventListener('pointerup', () => {
    sample.to = hero();
    sample.ended = performance.now();
  }, {once: true});
  function measure() {
    if (sample.ended !== undefined) return;
    const now = hero();
    if (sample.from && Math.hypot(now.x - sample.from.x, now.y - sample.from.y) > .5) {
      sample.moved = performance.now();
      return;
    }
    requestAnimationFrame(measure);
  }
  requestAnimationFrame(measure);
}'''


class Tape:
    def __init__(self, page, folder, size):
        self.page = page
        self.folder = folder
        self.size = size
        self.started = time.monotonic()
        self.flags = []
        self.beats = []
        self.metrics = {}
        self.completed = False
        (folder / 'frames').mkdir(parents=True)

    def time(self):
        return round(time.monotonic() - self.started, 2)

    def frame(self, name, note=''):
        filename = f'frames/{len(self.beats):02d}-{name}.png'
        moment = self.time()
        self.page.screenshot(path=str(self.folder / filename))
        self.beats.append({'t': moment, 'name': name, 'frame': filename, 'note': note})

    def flag(self, kind, detail):
        self.flags.append({'t': self.time(), 'kind': kind, 'what': detail})

    def require(self, condition, kind, detail):
        if not condition:
            self.flag(kind, detail)

    def write(self, video):
        result = {'page': 'dist/world/index.html', 'viewport': self.size, 'video': video, 'completed': self.completed,
                  'flags': self.flags, 'metrics': self.metrics, 'beats': self.beats}
        (self.folder / 'report.json').write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        recording = f'Video `{video}`. Times are seconds since the recorded tab opened.' if video else 'Video unavailable.'
        status = 'Journey completed.' if self.completed else 'Journey stopped before completion.'
        lines = [f'# World playtest at {self.size[0]} by {self.size[1]}', '', recording, status, '', '## Flags', '']
        lines += [f'- {item["t"]} s, **{item["kind"]}**. {item["what"]}' for item in self.flags] or ['- None']
        lines += ['', '## Measures', ''] + [f'- {key} — {value}' for key, value in self.metrics.items()]
        lines += ['', '## Frames', ''] + [f'- {item["t"]} s. `{item["frame"]}` {item["note"]}' for item in self.beats]
        lines += ['', 'Chromium timings describe this run. The household play receipt records the actual iPad session.']
        (self.folder / 'report.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')


def feel(tape, cdp, name, direction, reach=21):
    page = tape.page
    page.evaluate(MOTION_WATCH)
    cx, cy = walking['thumb_center'](page)
    dx, dy = direction
    walking['touch'](cdp, 'touchStart', (0, cx + reach * dx, cy + reach * dy))
    page.wait_for_timeout(240)
    walking['touch'](cdp, 'touchEnd')
    page.wait_for_timeout(180)
    data = page.evaluate('() => ({...window.playtestMotion, origin: performance.timeOrigin})')
    if 'moved' not in data or 'to' not in data:
        tape.flag('stuck', f'The {name} thumbstick push produced no measured movement.')
        return
    latency = data['moved'] - data['started']
    drift = math.dist(data['to'].values(), walking['position'](page))
    distance = math.dist(data['to'].values(), data['from'].values())
    speed = distance / (data['ended'] - data['started']) * 1000
    tape.metrics[f'{name} thumbstick'] = {'latency ms': round(latency), 'speed px/s': round(speed), 'drift px': round(drift, 1)}
    tape.require(latency <= 150, 'stiff', f'The {name} push took {latency:.0f} ms to move.')
    tape.require(reach < 15 or speed >= 122.5, 'stiff', f'The {name} push averaged {speed:.0f} px/s.')
    tape.require(drift <= 4, 'drift', f'The {name} push moved {drift:.1f} px after release.')
    tape.frame(f'stick-{name}')
    return (data['origin'] + data['moved']) / 1000


def controls(tape, origin):
    page = tape.page
    started = time.time()
    farm['begin'](page, origin)
    # A fresh visit goes straight to play. No picker action belongs in the timed opening.
    body = page.locator('body')
    expect(body).to_have_attribute('data-visit', 'playing')
    expect(page.get_by_role('dialog')).to_have_count(0)
    guide = page.locator('#guide-line')
    expect(guide).to_be_visible()
    expect(guide).to_contain_text('barn')
    tape.frame('open')
    # Report the full reading load, including the guide. Retain the engine
    # suite's separate count of all non-guide tokens (icons and counts too).
    tokens = body.inner_text().split()
    guide_tokens = page.locator('#guide').inner_text().split()
    outside = len(tokens) - len(guide_tokens)
    words = sum(any(c.isalpha() for c in token) for token in tokens)
    tape.metrics['visible words at open'] = words
    tape.metrics['visible guide at open'] = guide.inner_text()
    tape.metrics['guide words at open'] = len(guide_tokens)
    tape.metrics['all tokens at open'] = len(tokens)
    tape.metrics['tokens outside the guide at open'] = outside
    tape.require(words <= 12, 'words', f'The opening shows {words} words including the guide.')
    tape.require(outside <= 12, 'words', f'The opening shows {outside} tokens outside the guide.')
    tape.require(not page.locator('select').count(), 'select', 'The opening contains a select menu.')
    cdp = page.context.new_cdp_session(page)
    first_move = feel(tape, cdp, 'right', (1, 0))
    moved_in = first_move - started if first_move is not None else None
    if moved_in is not None:
        tape.metrics['seconds to first movement including local load'] = round(moved_in, 2)
    tape.require(moved_in is not None and 0 <= moved_in < 5, 'open', 'The first measured move missed five seconds.')

    for name, direction, reach in (
        ('down', (0, 1), 21), ('left', (-1, 0), 21), ('up', (0, -1), 21), ('small', (1, 0), 7),
    ):
        # The neighbour steps sideways to greet us. Reset a tile below that moving hit area.
        walking['tap_world'](page, 312, 456)
        walking['wait_for_position'](page, 312, 456)
        feel(tape, cdp, name, direction, reach)

    measure = '''min => [...document.querySelectorAll('button, summary')]
      .filter(element => element.checkVisibility() && !element.closest('dialog:not([open])'))
      .map(element => [element.getAttribute('aria-label') || element.textContent.trim(), element.getBoundingClientRect()])
      .filter(([, box]) => box.width < min || box.height < min).map(([label]) => label)'''
    for label in page.evaluate(measure, 44):
        tape.flag('small target', f'{label} is under 44 by 44 CSS px.')

    walking['tap_world'](page, 216, 360)
    walking['wait_for_position'](page, 216, 360)
    cx, cy = walking['thumb_center'](page)
    walking['touch'](cdp, 'touchStart', (0, cx + 15, cy + 15))
    action = page.get_by_role('button', name='Talk to the neighbour', exact=True)
    try:
        expect(action).to_be_visible(timeout=1500)
    finally:
        walking['touch'](cdp, 'touchEnd')
    action.tap()
    expect(page.get_by_role('dialog', name='Can you mend my barn?')).to_be_visible()
    tape.frame('thumbstick-to-request')
    tap(page, 'Close request')


def first_round(tape):
    page = tape.page
    page.reload(wait_until='domcontentloaded')
    walking['start_visit'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    started = time.monotonic()
    previous = page.evaluate('window.playtestSounds')

    def audible(label, action):
        nonlocal previous
        action()
        current = page.evaluate('window.playtestSounds')
        tape.require(current > previous, 'sound', f'No local sound started for {label}.')
        previous = current

    def press(label):
        audible(label, lambda: tap(page, label))

    def reach(x, y, label):
        audible(label, lambda: farm['reach'](page, x, y, label))

    reach(312, 312, 'Pick a moonpetal')
    reach(456, 408, 'Pick an acorn')
    reach(552, 312, 'Pick a moonpetal')
    reach(360, 408, 'Open the cauldron')
    tape.frame('recipe')
    wrong = time.monotonic()
    press('Stir')
    expect(page.locator('#round-message')).to_contain_text('The pot is empty.', timeout=1000)
    elapsed = time.monotonic() - wrong
    tape.metrics['seconds for wrong stir feedback'] = round(elapsed, 2)
    tape.require(elapsed < 1, 'feedback', 'Wrong stir feedback missed one second.')
    tape.frame('empty-stir')
    for label in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway', 'Pour', 'Stir'):
        press(label)
    expect(page.locator('#round-message')).to_contain_text('A mending potion!')
    tape.frame('potion')
    press('Choose Fire magic')
    tap(page, 'Close cauldron')
    reach(264, 408, 'Talk to the neighbour')
    for label in ('Offer potion', 'Colour 1', 'Finish repair'):
        press(label)
    expect(page.locator('#barn-result')).to_contain_text('The barn is mended!')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    elapsed = time.monotonic() - started
    tape.metrics['seconds for first repair at bot speed'] = round(elapsed, 2)
    tape.require(elapsed < 120, 'slice', 'The first repair exceeded two minutes.')
    tape.frame('barn-mended')

    saved = farm['get_farms'](page)
    assert len(saved) == 1
    assert saved[0]['progress']['places']['barn']['state'] == 'mended'
    assert saved[0]['progress']['school'] == 'fire' and not saved[0]['progress']['potion']
    farm['reload_farm'](page, 'Sunflower')
    assert farm['get_farms'](page) == saved
    farm['reach'](page, 264, 408, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='The barn is mended!')).to_be_visible()
    tape.frame('reopened-mended-barn')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--size', default='1024x768', help='viewport in WIDTHxHEIGHT form')
    parser.add_argument('--out', default='recordings/world-playtest', help='parent folder for the video, frames and report')
    args = parser.parse_args()
    size = tuple(int(value) for value in args.size.split('x'))
    folder = (ROOT / args.out / time.strftime('%Y%m%d-%H%M%S')).resolve()
    folder.mkdir(parents=True, exist_ok=False)
    viewport = dict(zip(('width', 'height'), size))
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(viewport=viewport, has_touch=True, service_workers='block',
                                              record_video_dir=str(folder), record_video_size=viewport)
                context.add_init_script(SOUND_SPY)
                page = context.new_page()
                tape = Tape(page, folder, size)
                page.on('pageerror', lambda error: tape.flag('error', str(error)))
                try:
                    controls(tape, origin)
                    first_round(tape)
                    tape.completed = True
                except Exception as error:
                    tape.flag('slice', f'{type(error).__name__}: {error}')
                    if not page.is_closed():
                        try:
                            tape.frame('stopped')
                        except Exception as frame_error:
                            tape.flag('recording', f'The stopped frame could not be saved: {frame_error}')
                finally:
                    filename = None
                    try:
                        video = page.video
                        context.close()
                        filename = Path(video.path()).name
                    except Exception as video_error:
                        tape.flag('recording', f'The video could not be saved: {video_error}')
                    tape.write(filename)
        finally:
            server.shutdown()
    print(f'{len(tape.flags)} flags. Report at {folder / "report.md"}')
    return bool(tape.flags)


if __name__ == '__main__':
    raise SystemExit(main())
