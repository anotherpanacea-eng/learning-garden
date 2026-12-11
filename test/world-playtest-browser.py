"""AI playtest for the walkable world prototype (dist/world/).

    python3 test/world-playtest-browser.py                       # iPad landscape, 1024 by 768
    python3 test/world-playtest-browser.py --size 820x1180       # iPad portrait
    python3 test/world-playtest-browser.py --out some/folder     # default recordings/world-playtest/

A bot plays the world by touch: the joystick, the action button, taps on
things and the ground, and the one round in test/world.walk.json. It also
switches tabs while a movement key or the joystick is held. It records a video,
saves a frame at every beat and writes report.json and report.md. It reads the
page's state (window.__world) only to measure. It never moves the hero or
changes the town except through input.

What it flags, each with the second of the video it happened at:
  - stiff: the joystick moves the hero slower than half of walking speed, or
    takes longer than 150 ms to start.
  - drift: the hero keeps moving more than 4 px after the thumb lifts.
  - dead end: a tap on something on screen gets no answer within 1.5 s (no
    walking, no message, no panel and no sound).
  - stuck: the bot steers toward an ingredient with the joystick alone and
    cannot get close enough for the action button to offer it.
  - small target: a button under 44 by 44 CSS px.
  - error: the page logs an error.
  - slice: a step of the round does not finish, or the town is not the same
    after a reload.

A flag is a lead for a person to check on the video, never a verdict on feel.
Whether the world feels good, and whether an explorer asks for it again, only
the play session can tell (docs/world-playtest.md).

Recordings go under recordings/, which git ignores. The bot plays a fresh
browser with no save, so it never touches a real device's town.
"""
import sys
sys.dont_write_bytecode = True
import argparse
import functools
import http.server
import json
import math
import os
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

ROOT = Path(__file__).resolve().parents[1]
MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
WALK_SPEED = 200        # world px per second, from update() in world.mjs
MIN_TARGET = 44         # CSS px, Apple's smallest comfortable touch target
DIRECTIONS = {'right': (1, 0), 'down': (0, 1), 'left': (-1, 0), 'up': (0, -1)}

# Runs before the page's scripts: notes each request to start a sound.
SPY = r"""
window.__sounds = 0;
(() => {
  const spy = (proto, method) => {
    if (!proto || !Object.hasOwn(proto, method)) return;
    const original = proto[method];
    proto[method] = function (...args) { window.__sounds++; return original.apply(this, args); };
  };
  for (const name of ['AudioScheduledSourceNode', 'AudioBufferSourceNode', 'OscillatorNode'])
    spy(window[name] && window[name].prototype, 'start');
  spy(window.HTMLMediaElement && HTMLMediaElement.prototype, 'play');
})();
"""

# One look at everything the bot measures.
SAVED = """() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem('lg-world-prototype-v1') || 'null') || {}; } catch (e) {}
  return {repaired: d.repaired || {}, school: d.school || null, potion: d.potion === true};
}"""

LOOK = """() => {
  const w = window.__world, toast = document.getElementById('toast'), panel = document.getElementById('panel');
  return {hero: [w.hero.x, w.hero.y], items: w.items.map(i => i.id),
          repaired: Object.keys(w.town.repaired || {}).filter(k => w.town.repaired[k]).sort(),
          toast: toast.hidden ? '' : toast.textContent, panel: !panel.hidden,
          act: document.getElementById('act').textContent, sounds: window.__sounds};
}"""


# Times a joystick push on the page's own clock, so the bot's slow input
# round trips are not counted as lag: the touch, the hero's first step, the lift.
FEEL = """() => {
  const feel = window.__feel = {down: null, first: null, firstPos: null, up: null, upPos: null};
  const stick = document.getElementById('stick'), hero = () => [window.__world.hero.x, window.__world.hero.y];
  stick.addEventListener('pointerdown', () => { if (feel.down === null) { feel.down = performance.now(); feel.from = hero(); } }, true);
  stick.addEventListener('pointerup', () => { if (feel.up === null) { feel.up = performance.now(); feel.upPos = hero(); } }, true);
  const watch = () => {
    if (feel.down !== null && feel.first === null) {
      const [x, y] = hero();
      if (Math.hypot(x - feel.from[0], y - feel.from[1]) > .5) { feel.first = performance.now(); feel.firstPos = feel.from; }
    }
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}"""
FEEL_RESET = "() => Object.assign(window.__feel, {down: null, first: null, firstPos: null, up: null, upPos: null})"
FEEL_READ = "() => ({...window.__feel, now: [window.__world.hero.x, window.__world.hero.y]})"


class Run:
    def __init__(self, page, cdp, out):
        self.page, self.cdp, self.out = page, cdp, out
        self.t0 = time.monotonic()
        self.beats, self.flags, self.metrics = [], [], {}
        (out / 'frames').mkdir(parents=True, exist_ok=True)

    def t(self):
        return round(time.monotonic() - self.t0, 1)

    def look(self):
        return self.page.evaluate(LOOK)

    def beat(self, name, note=''):
        frame = f'frames/{len(self.beats):02d}-{name}.png'
        self.page.screenshot(path=str(self.out / frame))
        self.beats.append({'t': self.t(), 'name': name, 'frame': frame, 'note': note})

    def flag(self, kind, what):
        self.flags.append({'t': self.t(), 'kind': kind, 'what': what})
        print(f'  FLAG {kind} at {self.t()} s: {what}')

    def centre(self, selector, timeout=5000):
        target = self.page.locator(selector).first
        target.wait_for(state='visible', timeout=timeout)
        box = target.bounding_box()
        return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2

    def touch(self, kind, x=None, y=None):
        points = [] if x is None else [{'x': x, 'y': y}]
        self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

    def tap(self, selector, timeout=5000):
        x, y = self.centre(selector, timeout)
        self.page.touchscreen.tap(x, y)

    def drag(self, selector, to):
        x, y = self.centre(selector)
        ex, ey = self.centre(to)
        self.touch('touchStart', x, y)
        for i in range(1, 9):
            self.touch('touchMove', x + (ex - x) * i / 8, y + (ey - y) * i / 8)
            self.page.wait_for_timeout(16)
        self.touch('touchEnd')

    def stick_radius(self):
        box = self.page.locator('#stick').bounding_box()
        return box['width'] / 2 - 20

    def push(self, dx, dy, hold_ms, share=.8):
        """Hold the joystick toward (dx, dy) at `share` of its reach for about
        `hold_ms`. Timed on the page's clock: returns (ms from touch to the
        hero's first step, or None; walking speed in px/s while held; px the
        hero moved after the thumb lifted)."""
        cx, cy = self.centre('#stick')
        reach = self.stick_radius() * share
        self.page.evaluate(FEEL_RESET)
        self.touch('touchStart', cx, cy)
        began = time.monotonic()
        for i in range(1, 5):
            self.touch('touchMove', cx + dx * reach * i / 4, cy + dy * reach * i / 4)
        self.page.wait_for_timeout(max(0, hold_ms - (time.monotonic() - began) * 1000))
        self.touch('touchEnd')
        self.page.wait_for_timeout(300)
        f = self.page.evaluate(FEEL_READ)
        if f['first'] is None or f['up'] is None:
            return None, 0, 0
        walked = math.dist(f['firstPos'], f['upPos'])
        span = max(1, f['up'] - f['first'])
        return f['first'] - f['down'], walked / span * 1000, math.dist(f['upPos'], f['now'])

    def settle(self, limit_ms=8000):
        """Wait until the hero stops walking, up to `limit_ms`."""
        last, still = self.look()['hero'], 0
        for _ in range(limit_ms // 100):
            self.page.wait_for_timeout(100)
            now = self.look()['hero']
            still = still + 1 if math.dist(now, last) < .5 else 0
            if still >= 3:
                return
            last = now

    def close_panel(self):
        if self.look()['panel'] and self.page.locator('#panel-close').count():
            self.tap('#panel-close')
            self.page.wait_for_timeout(200)


def probe_open(run):
    run.page.wait_for_timeout(1500)
    run.beat('open', 'untouched for 1.5 s')
    for selector in ['#hero', '#stick', '#act', '#book']:
        if not run.page.locator(selector).first.is_visible():
            run.flag('dead end', f'{selector} is not on screen when the world opens')
    small = run.page.evaluate("""min => [...document.querySelectorAll('button, #stick, [role=button]')]
        .filter(e => e.checkVisibility()).map(e => [e.id || e.getAttribute('aria-label') || e.tagName, e.getBoundingClientRect()])
        .filter(([, r]) => r.width < min || r.height < min).map(([n, r]) => [n, `${Math.round(r.width)}x${Math.round(r.height)}`])""", MIN_TARGET)
    groups = {}
    for name, dims in small:  # one flag per kind of thing: every ingredient is drawn the same size
        key = 'ingredients' if name.startswith('item-') else name
        groups.setdefault((key, dims), []).append(name)
    for (key, dims), names in groups.items():
        run.flag('small target', f'{key} {dims} CSS px' + (f' ({len(names)} on screen)' if len(names) > 1 else ''))


def probe_stick(run):
    speeds = {}
    for name, (dx, dy) in DIRECTIONS.items():
        first, speed, drift = run.push(dx, dy, 700)
        speeds[name] = round(speed)
        run.beat(f'stick-{name}', f'{round(speed)} px/s, started after {first and round(first)} ms, drifted {drift:.1f} px')
        if first is None:
            run.flag('stuck', f'joystick {name}: the hero did not move (a wall, or stuck?)')
        elif speed < WALK_SPEED / 2:
            run.flag('stiff', f'joystick {name}: {round(speed)} px/s, under half of walking speed')
        if first is not None and first > 150:
            run.flag('stiff', f'joystick {name}: the hero started {round(first)} ms after the push')
        if drift > 4:
            run.flag('drift', f'joystick {name}: the hero slid {drift:.1f} px after the thumb lifted')
    # A small thumb: a push to a quarter of the reach should still walk.
    first, speed, _ = run.push(1, 0, 700, share=.25)
    speeds['small push'] = round(speed)
    if first is None:
        run.flag('stiff', 'a push to a quarter of the joystick does not walk')
    run.metrics['stick px/s'] = speeds


def probe_action(run):
    """Steer toward the nearest ingredient with the joystick alone until the action button offers something, then press it."""
    state = run.look()
    if not state['items']:
        return
    for _ in range(4):
        # Things already in reach: use them, until the next one needs walking to.
        if run.look()['act'] == '✋':
            break
        run.tap('#act')
        run.page.wait_for_timeout(1200)
        run.close_panel()
    began = time.monotonic()
    target, reached = None, False
    while time.monotonic() - began < 10:
        target = run.page.evaluate("""() => {
          const h = document.getElementById('hero').getBoundingClientRect(), hx = h.x + h.width / 2, hy = h.y + h.height * .8;
          let best = null;
          for (const i of window.__world.items) {
            const r = i.el.getBoundingClientRect();
            if (i.flying || !i.el.checkVisibility()) continue;
            const d = Math.hypot(r.x + r.width / 2 - hx, r.y + r.height / 2 - hy);
            if (!best || d < best.d) best = {id: i.id, dx: (r.x + r.width / 2 - hx) / d, dy: (r.y + r.height / 2 - hy) / d, d};
          }
          return best;
        }""")
        if not target:
            break
        if run.look()['act'] != '✋':
            reached = True
            break
        run.push(target['dx'], target['dy'], 250)
    run.metrics['seconds to steer by joystick until the action button offers something'] = round(time.monotonic() - began, 1)
    run.beat('action-near', f'action button shows {run.look()["act"]}')
    if not reached:
        run.flag('stuck', f'could not steer close enough to {target and target["id"]} for the action button to offer it in 10 s')
        return
    before = run.look()
    run.tap('#act')
    run.page.wait_for_timeout(1200)
    after = run.look()
    run.beat('action-used', f'pressed {before["act"]}' + (', a panel opened' if after['panel'] else ''))
    if after['items'] == before['items'] and not after['panel'] and after['toast'] == before['toast']:
        run.flag('dead end', f'the action button showed {before["act"]}, and pressing it did nothing')
    run.close_panel()
    # Away from everything, the action button should still answer.
    run.push(-1, 0, 900)
    if run.look()['act'] == '✋':
        sounds = run.look()['sounds']
        run.tap('#act')
        run.page.wait_for_timeout(600)
        if not run.look()['toast'] and run.look()['sounds'] == sounds:
            run.flag('dead end', 'the idle action button gives no answer')
        run.beat('action-idle', run.look()['toast'])


def probe_taps(run):
    """Tap every thing on screen once. Each must answer within 1.5 s."""
    run.close_panel()
    names = run.page.evaluate("""() => [...document.querySelectorAll('#things .spot, #things [id^=item-], #job, #book, #menu-btn')]
        .filter(e => e.id && e.id !== 'hero' && e.checkVisibility()).map(e => e.id)""")
    for name in names:
        selector = f'#{name}'
        if not run.page.locator(selector).first.is_visible():
            continue
        cover = run.page.evaluate("""id => {
          const el = document.getElementById(id), r = el.getBoundingClientRect();
          const x = r.x + r.width / 2, y = r.y + r.height / 2;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return 'off';
          const top = document.elementFromPoint(x, y);
          return !top || el.contains(top) ? null : (top.id || top.getAttribute('aria-label') || top.tagName);
        }""", name)
        if cover == 'off':
            continue  # half off the edge of the screen: a child would walk closer first
        if cover:
            run.flag('covered', f'{selector} sits under {cover}, so a finger on it presses {cover}')
            run.beat(f'covered-{name}', f'under {cover}')
            continue
        before = run.look()
        try:
            run.tap(selector, timeout=1000)
        except PlaywrightTimeout:
            continue
        answered = False
        for _ in range(15):
            run.page.wait_for_timeout(100)
            now = run.look()
            if (now['panel'] or now['items'] != before['items'] or (now['toast'] and now['toast'] != before['toast'])
                    or math.dist(now['hero'], before['hero']) > 2 or now['sounds'] > before['sounds']):
                answered = True
                break
        run.beat(f'tap-{name}', 'answered' if answered else 'no answer')
        if not answered:
            run.flag('dead end', f'a tap on {selector} got no answer in 1.5 s')
        run.close_panel()
        run.settle()
        run.close_panel()
    # The ground: a tap on open grass a few tiles off should walk there or explain why not.
    box = run.page.locator('#world').bounding_box()
    before = run.look()
    run.page.touchscreen.tap(box['width'] * .5, box['height'] * .3)
    run.page.wait_for_timeout(400)
    now = run.look()
    if math.dist(now['hero'], before['hero']) < 2 and not now['toast']:
        run.flag('dead end', 'a tap on the ground neither walked nor explained')
    run.settle()
    run.beat('tap-ground')


def probe_slice(run):
    """Play the one round from test/world.walk.json, from a fresh town."""
    run.page.evaluate("() => { localStorage.clear(); }")
    run.page.reload()
    run.page.wait_for_function('() => window.__world')
    run.page.evaluate(FEEL)
    run.page.wait_for_timeout(1000)
    run.beat('slice-start', 'fresh town')
    walk = json.loads((ROOT / 'test/world.walk.json').read_text())
    began = time.monotonic()
    for i, step in enumerate(walk['round']['steps']):
        if step.get('tap') == '#panel-close' and not run.look()['panel']:
            continue  # the walk closes the panel its wrong move left open
        try:
            if 'tap' in step:
                run.tap(step['tap'], timeout=20000)
            else:
                run.page.locator(step['to']).first.wait_for(state='visible', timeout=20000)
                run.drag(step['drag'], step['to'])
        except PlaywrightTimeout:
            run.flag('slice', f'step {i + 1} ({step}) could not be done in 20 s')
            run.beat('slice-stopped')
            return
        run.page.wait_for_timeout(250)
        if step.get('tap', '').startswith(('#spot-', '#school-', '#colour-')) or step.get('tap') == '#stir':
            run.beat(f'slice-{i + 1:02d}', step.get('tap') or step.get('drag'))
    try:
        run.page.locator(walk['round']['ends']).first.wait_for(state='visible', timeout=20000)
    except PlaywrightTimeout:
        run.flag('slice', f'the round did not reach {walk["round"]["ends"]}')
    run.metrics['seconds for one round at bot speed'] = round(time.monotonic() - began, 1)
    run.beat('slice-end')
    # Reload: the town should come back as it was, colour, magic and all.
    run.page.wait_for_timeout(500)
    before = run.page.evaluate(SAVED)
    if 'barn' not in before['repaired'] or before['potion'] or not before['school']:
        run.flag('slice', f'the round did not save the mended barn, its magic and the spent potion: {before}')
    run.page.reload()
    run.page.wait_for_timeout(1500)
    after = run.page.evaluate(SAVED)
    if after != before:
        run.flag('slice', f'after a reload the saved town was {after}, not {before}')
    run.beat('reloaded', f'mended: {", ".join(before["repaired"]) or "none"}')


def write_report(run, out, size, video):
    report = {'page': 'dist/world/index.html', 'viewport': size, 'video': video,
              'flags': run.flags, 'metrics': run.metrics, 'beats': run.beats}
    (out / 'report.json').write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding='utf-8')
    lines = [f'# World playtest: {size[0]} by {size[1]}, touch', '',
             f'Video: `{video}`. Times are seconds into it.', '', '## Flags', '']
    lines += [f'- {f["t"]} s, **{f["kind"]}**: {f["what"]}' for f in run.flags] or ['- none']
    lines += ['', '## Measures', ''] + [f'- {k}: {v}' for k, v in run.metrics.items()]
    lines += ['', '## Beats', ''] + [f'- {b["t"]} s `{b["frame"]}` {b["name"]}{": " + b["note"] if b["note"] else ""}' for b in run.beats]
    lines += ['', 'A flag is a lead to check on the video. Feel and wanting to come back are for the play session.']
    (out / 'report.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')


def probe_focus(run):
    page = run.page
    other = page.context.new_page()
    other_cdp = page.context.new_cdp_session(other)
    other_cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})

    def thumb_down():
        x, y = run.centre('#stick')
        run.touch('touchStart', x, y + run.stick_radius() * .8)

    def check_moves(start):
        y = run.look()['hero'][1]
        start()
        page.wait_for_function('y => window.__world.hero.y > y + 8', arg=y, timeout=3000)

    try:
        for control in ('arrow key', 'joystick'):
            page.bring_to_front()
            page.reload()
            run.cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
            page.wait_for_function('() => window.__world && document.hasFocus()', timeout=5000)
            start = (lambda: page.keyboard.down('ArrowDown')) if control == 'arrow key' else thumb_down
            check_moves(start)
            other.bring_to_front()
            page.wait_for_function('() => !document.hasFocus()', polling=50, timeout=5000)
            if control == 'arrow key':
                other.keyboard.up('ArrowDown')
            page.bring_to_front()
            page.wait_for_function('() => document.hasFocus()', timeout=5000)

            before = run.look()['hero']
            page.wait_for_timeout(150)
            drift = math.dist(before, run.look()['hero'])
            if drift > 4:
                run.flag('drift', f'{control} moved the hero {drift:.1f} px after returning')
            if control == 'joystick':
                if page.locator('#knob').evaluate('(knob) => knob.style.transform'):
                    run.flag('drift', 'the joystick stayed off-center after returning')
                run.touch('touchCancel')

            check_moves(start)
            if control == 'arrow key':
                page.keyboard.up('ArrowDown')
            else:
                run.touch('touchEnd')
            run.beat(f'focus-{control.replace(" ", "-")}', f'{drift:.1f} px after returning, fresh input moves')
    finally:
        other.close()


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--size', default='1024x768', help='viewport, WIDTHxHEIGHT (default iPad landscape)')
    ap.add_argument('--out', default='recordings/world-playtest', help='folder for the video, frames and report')
    args = ap.parse_args()
    size = tuple(int(n) for n in args.size.split('x'))
    out = (ROOT / args.out / time.strftime('%Y%m%d-%H%M%S')).resolve()
    out.mkdir(parents=True, exist_ok=True)

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    options = {'headless': True}
    chrome = os.environ.get('CHROME_PATH') or (MAC_CHROME if Path(MAC_CHROME).exists() else None)
    if chrome:
        options['executable_path'] = chrome
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**options)
        context = browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=True,
                                      record_video_dir=str(out), record_video_size={'width': size[0], 'height': size[1]})
        context.add_init_script(SPY)
        page = context.new_page()
        run = Run(page, context.new_cdp_session(page), out)
        page.on('pageerror', lambda e: run.flag('error', str(e)))
        page.on('console', lambda m: m.type == 'error' and run.flag('error', m.text))
        page.goto(f'http://127.0.0.1:{server.server_port}/dist/world/index.html')
        page.wait_for_function('() => window.__world')
        page.evaluate(FEEL)
        try:
            for name, probe in [('open', probe_open), ('joystick', probe_stick), ('action button', probe_action),
                                ('taps', probe_taps), ('round', probe_slice), ('focus', probe_focus)]:
                print(f'{name}...')
                try:
                    probe(run)
                except Exception as e:  # one broken probe should not lose the tape
                    run.flag('error', f'the {name} probe stopped: {e}')
        finally:
            video = page.video.path() if page.video else None
            context.close()
            browser.close()
            server.shutdown()
        video = Path(video).name if video else None
        write_report(run, out, size, video)
    print(f'\n{len(run.flags)} flags. Report: {out / "report.md"}')


if __name__ == '__main__':
    main()
