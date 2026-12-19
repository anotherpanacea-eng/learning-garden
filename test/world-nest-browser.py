"""The island egg stays in its nest, on first discovery and on an older offline farm."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm, walk, tap = valley['farm'], valley['walking'], valley['tap']
move_close = valley['parity']['move_close']


def visit(page, known=False):
    day = {'phase': 'fly', 'colour': 'blue'} if known else {'phase': 'cloth'}
    seed = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'job': 'barn', 'bag': {'petal': 1, 'acorn': 1}, 'egg': known, 'day': {**day, 'lantern': 'coral'}}}
    valley['import_copy'](page, json.dumps(seed).encode(), 'Bee' if known else 'Sunflower')
    if known:
        farm['panel'](page)
        expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
        page.context.set_offline(True)
        farm['reload_farm'](page, 'Bee')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    if known:
        expect(page.get_by_role('button', name='Raise the pennant', exact=True)).to_be_visible()
    tap(page, 'Back to the path')
    tap(page, 'Sail to the island')
    walk['wait_for_position'](page, 1320, 1128)


def discover(page):
    visit(page)
    before = farm['get_farms'](page)[0]
    assert not before['progress']['egg']
    move_close(page, 1368, 1176, 'Look at the egg')
    page.get_by_role('button', name='Look at the egg').focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')  # Holding the discovery key must not open the nest.
    page.keyboard.up('Enter')
    message = page.locator('#round-world-message')
    expect(message).to_contain_text('You found a warm dragon egg!')
    expect(page.locator('#island-nest')).to_be_hidden()
    expect(page.get_by_role('button', name='Hum to the egg')).to_be_visible()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    after = farm['get_farms'](page)[0]
    assert after['progress'] == {**before['progress'], 'egg': True}
    assert after['revision'] == before['revision'] + 1

    move_close(page, 1272, 1080, 'Sail to the mainland')
    expect(message).not_to_contain_text('dragon egg')
    tap(page, 'Sail to the mainland')
    walk['wait_for_position'](page, 1320, 888)
    expect(message).to_contain_text('You reached the mainland.')
    expect(page.locator('#wick-go')).to_have_text('Walk to mill')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    expect(page.locator('#day-text')).to_contain_text(re.compile('nest', re.I))
    tap(page, 'Back to the path')
    tap(page, 'Sail to the island')
    walk['wait_for_position'](page, 1320, 1128)
    return after


def play(page):
    after = discover(page)
    move_close(page, 1368, 1176, 'Hum to the egg')
    nest, reply = page.locator('#island-nest'), page.locator('#nest-reply')
    expect(nest).to_be_hidden()
    tap(page, 'Hum to the egg')
    expect(nest).to_be_visible()
    here = walk['position'](page)
    nest.get_by_role('button', name='Mute world sounds').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    field = page.locator('#nest-field')
    song = page.locator('#nest-song')
    quiet = song.screenshot()
    field.tap()
    hello = song.screenshot()
    assert hello != quiet, 'a tap needs a visible answer even in silence'

    cdp = page.context.new_cdp_session(page)
    box = field.bounding_box()

    def trace(points, end='touchEnd'):
        for i, (x, y) in enumerate(points):
            walk['touch'](cdp, 'touchMove' if i else 'touchStart',
                          (0, box['x'] + box['width'] * x, box['y'] + box['height'] * y))
        walk['touch'](cdp, end)

    arc = [(.16, .78), (.34, .45), (.5, .2), (.66, .45), (.84, .78)]
    trace(arc)
    answer = song.screenshot()
    assert answer != hello
    # Compare the actual strokes. Compositing the moving scenery behind the
    # rounded canvas can change screenshot pixels even with identical ink.
    ink = song.evaluate('canvas => canvas.toDataURL()')
    trace(arc[:3], 'touchCancel')
    assert song.evaluate('canvas => canvas.toDataURL()') == ink, 'cancelling a stroke must not send a call'
    trace([(.5, .65), (.5, .35), (.5, -.04)])
    assert song.evaluate('canvas => canvas.toDataURL()') == ink, 'a slipped stroke must not send a call'
    # Three deliberate notes should not turn into a nine-note scale on the way back.
    nest.get_by_role('button', name='Mute world sounds').tap()
    page.evaluate("""() => {
      window.heard = [];
      const set = AudioParam.prototype.setValueAtTime;
      AudioParam.prototype.setValueAtTime = function(hz, when) {
        if (hz > 20) heard.push(Math.round(hz));
        return set.call(this, hz, when);
      };
    }""")
    for i, (x, y) in enumerate(arc[::2]):
        walk['touch'](cdp, 'touchMove' if i else 'touchStart',
                      (0, box['x'] + box['width'] * x, box['y'] + box['height'] * y))
        page.wait_for_timeout(125)
    walk['touch'](cdp, 'touchEnd')
    cdp.detach()
    page.wait_for_function('() => heard.length >= 6', timeout=3000)
    page.wait_for_timeout(600)
    assert page.evaluate('heard') == [294, 494, 294] * 2

    tap(page, 'Ember’s hum')
    assert song.screenshot() != answer
    for pitch in ('High', 'Low'):
        page.get_by_role('button', name=pitch + ' hum', exact=True).press('Enter')
        expect(reply).to_contain_text(re.compile(pitch, re.I))
    page.keyboard.press('Escape')
    expect(nest).to_be_hidden()
    expect(page.get_by_role('button', name='Hum to the egg')).to_be_focused()
    assert walk['position'](page) == here
    assert farm['get_farms'](page) == [after]

    visit(page, known=True)
    before = farm['get_farms'](page)
    assert len(before) == 2 and after in before
    valley['parity']['use'](page, 1368, 1176, 'Hum to the egg')
    expect(nest).to_be_visible()
    tap(page, 'Low hum')
    expect(reply).to_contain_text(re.compile('low', re.I))
    tap(page, 'Close nest')
    expect(nest).to_be_hidden()
    assert farm['get_farms'](page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 844, 'height': 390})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                play(page)
                assert not errors, errors
                print('Nest: discovery, immediate ferry return, silent calls, interrupted strokes and offline replay passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
