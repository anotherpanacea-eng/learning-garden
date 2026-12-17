"""Sail Rabbit's paper boat by tap, wind button or touch without changing the saved morning."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

morning = runpy.run_path(str(Path(__file__).with_name('world-morning-browser.py')))
farm, walk, tap, rows = (morning[key] for key in ('farm', 'walking', 'tap', 'rows'))
RESULTS = {'puff': 'Duckling wins', 'breeze': 'Together', 'gust': 'boat wins'}


def selected(page, choice):
    for wind in RESULTS:
        expect(page.locator('#wind-' + wind)).to_have_attribute('aria-pressed', 'true' if wind == choice else 'false')


def finish(page, wind, right):
    expect(page.locator('#day-text')).to_contain_text(re.compile(RESULTS[wind], re.I))
    expect(page.locator('#day-text')).to_contain_text(wind.title() + ' pushed ' + ('right' if right else 'left'))
    selected(page, wind)
    next_direction = 'left' if right else 'right'
    expect(page.locator('#wind-' + wind)).to_have_attribute(
        'aria-description', re.compile('^Push the boat ' + next_direction))
    # Follow the coral flag on the actual boat, independent of the result caption.
    bank = page.locator('#paper-boat canvas').evaluate("""canvas => {
      const {width, height} = canvas;
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
      let count = 0, sum = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        // Restrict to the chosen coral (#db594f). Red buoys mark both ends of the finish line.
        if (Math.abs(pixels[i]-219)<4 && Math.abs(pixels[i+1]-89)<4 && Math.abs(pixels[i+2]-79)<4) {
          sum += (i / 4) % width;
          count++;
        }
      }
      return count ? sum / count / width : null;
    }""")
    assert bank is not None, 'the coral flag should still be visible'
    if wind != 'puff':
        assert (bank > .5 if right else bank < .5), (wind, right, bank)
    return bank if right else 1 - bank


def gestures(page):
    cdp = page.context.new_cdp_session(page)
    touch = walk['touch']
    text = page.locator('#day-text')
    before = text.inner_text()
    preview = page.locator('#wind-preview')
    expect(preview).to_be_hidden()
    for gesture in ('cancel', 'outside', 'vertical', 'two fingers', 'release'):
        box = page.locator('#paper-boat canvas').bounding_box()

        def point(x, y=.45, finger=0):
            return finger, box['x'] + x * box['width'], box['y'] + y * box['height']

        touch(cdp, 'touchStart', point(.2))
        end = point(.24, .88) if gesture == 'vertical' else point(.8)
        touch(cdp, 'touchMove', end)
        if gesture != 'vertical':
            expect(preview).to_be_visible()
        if gesture == 'outside':
            touch(cdp, 'touchMove', point(1.04))
        elif gesture == 'two fingers':
            touch(cdp, 'touchStart', end, point(.4, finger=1))
        touch(cdp, 'touchCancel' if gesture == 'cancel' else 'touchEnd')
        expect(preview).to_be_hidden()
        if gesture != 'release':
            expect(text).to_have_text(before)
            selected(page, None)
    cdp.detach()
    finish(page, 'gust', right=True)
    page.locator('#paper-boat').tap()
    expect(text).to_contain_text('breakfast')
    selected(page, None)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    morning['make_day'](page, 'Blue', 'Coral')
    tap(page, 'Sleep until morning')
    boat = page.locator('button#paper-boat')
    text = page.locator('#day-text')
    boat.tap()
    expect(text).to_contain_text('wins by a beak')
    boat.focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')  # A held key must not send the boat right back out.
    page.keyboard.up('Enter')
    expect(text).to_contain_text('breakfast')
    selected(page, None)
    gestures(page)
    assert rows(page) == [], 'wind play cannot create a farm'
    kept = morning['create_here'](page, 'Bee', 'Keep walking')
    assert kept['progress']['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}

    # Three winds in the same order twice gives each a turn from each bank.
    distance = {}
    for i, wind in enumerate(list(RESULTS) * 2):
        choice = page.locator('button#wind-' + wind)
        if i < 3:
            choice.tap()
        else:
            choice.press('Enter')
        right = i % 2 == 0
        distance[wind, right] = finish(page, wind, right)
    for right in (True, False):
        assert distance['puff', right] < distance['gust', right], distance
    assert rows(page) == [kept]

    page.set_viewport_size({'width': 568, 'height': 320})
    for control in (boat, *(page.locator('#wind-' + wind) for wind in RESULTS)):
        expect(control).to_be_in_viewport(ratio=.99)
        box = control.bounding_box()
        assert min(box['width'], box['height']) >= 44, box
    expect(text).to_be_in_viewport(ratio=.99)
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#wind-puff').tap()
    page.locator('#wind-gust').tap()
    page.emulate_media(reduced_motion='reduce')
    finish(page, 'gust', right=False)

    page.emulate_media(reduced_motion='no-preference')
    page.locator('#wind-breeze').tap()
    tap(page, 'Keep walking')
    expect(page.locator('#valley')).to_be_hidden()
    page.emulate_media(reduced_motion='reduce')
    tap(page, 'Open valley map')
    tap(page, 'Read Rabbit’s note')
    selected(page, None)
    boat.tap()
    expect(text).to_contain_text('wins by a beak')
    tap(page, 'Keep walking')
    assert rows(page) == [kept], 'wind, interrupted races and replay belong only to this visit'


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                              viewport={'width': 390, 'height': 844})
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Regatta: both banks, touch cancellation, keyboard, interruption, replay and unchanged farm passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
