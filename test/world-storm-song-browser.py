"""Play the dragons on an offline farm and on a guest visit without the painting."""
from itertools import combinations
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = book['farm']
HZ = {'low': 293.66, 'middle': 369.99, 'high': 493.88}
EXAMPLE = ['low', 'middle', 'high', 'middle', 'low']


def open_song(page):
    # Observe the real Web Audio pitches, leaving the sound and timing intact.
    page.evaluate("""() => {
      window.heard = [];
      const set = AudioParam.prototype.setValueAtTime;
      AudioParam.prototype.setValueAtTime = function(value, when) {
        if (value > 20) heard.push(Number(value.toFixed(2)));
        return set.call(this, value, when);
      };
    }""")
    book['open_story'](page)
    expect(page.locator('#storm-answer')).to_have_attribute('role', 'status')
    expect(page.locator('#keeper-frame #storm-song button')).to_have_count(4)
    assert not page.evaluate('heard')
    return {key: page.locator(f'#storm-song button[data-note="{key}"]') for key in (*HZ, 'ember')}


def targets(keys):
    for button in keys.values():
        expect(button).to_be_in_viewport(ratio=1)
        expect(button).to_have_accessible_name(re.compile(r'\S'))
        assert button.evaluate('b => !b.disabled && b.tabIndex >= 0')
    # The bookmark can move the entire frame as the device rotates.
    # Measure every button in the same layout rather than across that shift.
    boxes = keys['ember'].page.locator('#storm-song button').evaluate_all(
        'buttons => buttons.map(b => b.getBoundingClientRect().toJSON())')
    for box in boxes:
        assert min(box['width'], box['height']) >= 44, box
    for a, b in combinations(boxes, 2):
        assert (a['x'] + a['width'] <= b['x'] or b['x'] + b['width'] <= a['x'] or
                a['y'] + a['height'] <= b['y'] or b['y'] + b['height'] <= a['y']), (a, b)


def announced(page, notes):
    for pitch in ('low', 'middle', 'high'):
        label = page.locator(f'[data-note="{pitch}"] .storm-pitch')
        expect(label).to_be_visible()
        expect(label).to_have_text(pitch)
    assert page.locator('#storm-answer').evaluate(
        "el => el.getBoundingClientRect().height > 10 && getComputedStyle(el).clipPath === 'none'")
    text = page.locator('#storm-answer').text_content().lower()
    assert re.findall(r'\b(?:low|middle|high)\b', text) == notes, text


def heard(page, notes):
    page.wait_for_function('n => heard.length >= n', arg=len(notes), timeout=4000)
    actual = page.evaluate('heard.splice(0)')
    assert actual == [HZ[key] for key in notes], actual


def play(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=20000)
    farm['create'](page, 'Sunflower')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = book['records'](page)
    keys = open_song(page)
    targets(keys)
    for label in ('Morning at the farm', 'Welcome-back supper'):
        expect(page.get_by_role('button', name=label, exact=True)).to_be_in_viewport(ratio=1)
    keys['ember'].tap()
    heard(page, EXAMPLE)
    announced(page, EXAMPLE)

    for width in (330, 420):
        page.set_viewport_size({'width': width, 'height': 320})
        targets(keys)
    tune = ['low', 'high', 'middle', 'middle', 'high', 'low', 'high']
    for note in tune:
        keys[note].tap()
    heard(page, tune)
    keys['ember'].press('Enter')
    expect(keys['ember']).to_be_focused()
    heard(page, tune[-5:])
    announced(page, tune[-5:])

    keys['ember'].tap()
    page.wait_for_function('heard.length > 0')
    sound = page.locator('#keeper-sound')
    sound.tap()
    expect(sound).to_have_attribute('aria-pressed', 'true')
    assert 0 < page.evaluate('heard.length') < 5
    page.evaluate('heard.length = 0')
    sound.tap()
    expect(sound).to_have_attribute('aria-pressed', 'false')
    page.wait_for_timeout(1400)  # All four remaining beats would have sounded by now.
    assert not page.evaluate('heard')

    keys['low'].press('Space')
    heard(page, ['low'])
    keys['ember'].tap()
    page.wait_for_function('heard.length > 0')
    page.keyboard.press('Escape')
    expect(page.locator('#keeper')).to_be_hidden()
    page.evaluate('heard.length = 0')
    book['open_story'](page)
    keys['ember'].tap()
    heard(page, EXAMPLE)
    announced(page, EXAMPLE)
    book['story_action'](page, 'Morning at the farm')
    expect(page.locator('#storm-song')).to_be_hidden()
    assert book['records'](page) == before


def fallback(page):
    keys = open_song(page)
    page.locator('#keeper-sound').tap()
    scene = page.locator('#keeper-scene')
    # A mobile browser briefly highlights the native button on every tap.
    # Compare the painting itself rather than the browser's tap feedback.
    quiet = scene.evaluate('canvas => canvas.toDataURL()')
    keys['high'].tap()
    keys['high'].tap()
    keys['ember'].tap()
    expect(keys['high']).to_have_class(re.compile(r'\bsinging\b'))
    announced(page, ['high', 'high'])
    still = scene.evaluate('canvas => canvas.toDataURL()')
    assert still != quiet
    page.wait_for_timeout(400)
    assert scene.evaluate('canvas => canvas.toDataURL()') == still
    assert not page.evaluate('heard')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with book['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                for visit in (play, fallback):
                    missing = visit is fallback
                    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width': 375, 'height': 667},
                                            reduced_motion='reduce' if missing else 'no-preference',
                                            service_workers='block' if missing else 'allow')
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    if missing:
                        failed = []
                        page.route('**/art/flooded-island.webp', lambda route: route.abort())
                        page.on('requestfailed', lambda request: failed.append(request.url))
                    farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                    farm['explore'](page)
                    visit(page)
                    if missing:
                        assert any(url.endswith('/art/flooded-island.webp') for url in failed)
                    assert not errors, errors
                    page.close()
                print('Storm song example, echoes, interruptions, offline farm and still fallback passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
