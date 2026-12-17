"""Walk to Brook mill, play three loads, and carry the last crossing through farm recovery."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm = valley['farm']
walking = farm['walking']
tap = farm['tap']


def roll(page, outcome):
    tap(page, 'Roll')
    result(page, outcome)


def result(page, outcome):
    expect(page.locator('#push-cart')).to_be_hidden()
    reply = page.locator('#mill-reply[role=status]')
    expect(reply).to_have_attribute('data-outcome', outcome)
    expect(reply).not_to_be_empty()


def next_load(page):
    tap(page, 'Next load')
    expect(page.locator('#board-length')).to_have_value('0')


def push_bridge(page, cdp, cart, cut, before):
    # Hold a winning cut. With the mill wheel still, only hand movement changes the picture.
    touch = walking['touch']
    canvas = page.locator('#mill-stage canvas')
    x, y = farm['cauldron']['centre'](cart)

    def pose():
        # Compare the painting independently of the keyboard focus ring.
        return canvas.evaluate('node => node.toDataURL()')

    # Below the wheels, sample the three cut spaces and two still empty.
    # The exposed faces run from y=345 to 388 on the 1000 by 560 picture.
    faces = """() => {
        const node = document.querySelector('#mill-stage canvas');
        const c = node.getContext('2d'), unit = node.width / 1000;
        return [0, 1, 2, 3, 4].map(i => {
            const pixels = c.getImageData((230 + 110 * i) * unit, 361 * unit, 90 * unit, 20 * unit).data;
            return pixels.reduce((sum, channel) => sum + channel, 0);
        });
    }"""
    unlit = page.evaluate(faces)

    def expect_light(active):
        # Touch moves can be coalesced until the next frame.
        page.wait_for_function('([base, active]) => (' + faces + ')().every((v, i) => (v !== base[i]) === (i === active))',
                               arg=[unlit, active], timeout=1200)

    parked = pose()
    for gesture in ('reverse', 'cancel', 'release'):
        # A resting thumb on the backdrop has not claimed either control.
        other = [(0, 6, 620)] if gesture == 'release' else []
        if other:
            touch(cdp, 'touchStart', *other)
        start = (len(other), x, y)
        ahead = (len(other), x + canvas.bounding_box()['width'] * .25, y)
        touch(cdp, 'touchStart', *other, start)
        touch(cdp, 'touchMove', *other, ahead)
        assert pose() != parked, 'the held cart did not move'
        if gesture == 'reverse':
            # The blocked mouse press ends after the finger reverses.
            page.mouse.move(*farm['cauldron']['centre'](page.locator('#roll-cart')))
            page.mouse.down()
            # The wheel starts 54 short of zero. Push into space two,
            # then onto the overhang and back to the first space.
            for distance, active in [(250, 1), (330, 2), (109, 0)]:
                touch(cdp, 'touchMove', (0, x + canvas.bounding_box()['width'] * distance / 1000, y))
                expect_light(active)
            touch(cdp, 'touchMove', start)
            expect_light(None)
        elif gesture == 'cancel':
            # A second finger tries a different cut. Roll cannot steal the first finger's turn.
            ruler = cut.bounding_box()
            touch(cdp, 'touchStart', ahead, (1, ruler['x'] + 5, ruler['y'] + ruler['height'] / 2))
            page.locator('#roll-cart').evaluate('button => button.click()')
        expect(cut).to_have_value('3')
        expect(page.locator('#mill-reply')).to_be_empty()
        assert farm['get_farms'](page) == before
        touch(cdp, 'touchCancel' if gesture == 'cancel' else 'touchEnd')
        if gesture == 'reverse':
            page.mouse.up()
        if gesture != 'release':
            expect(cart).to_be_visible()
            expect(cut).to_have_value('3')
            assert pose() == parked, gesture
            assert farm['get_farms'](page) == before
    result(page, 'long')


def walk_to_mill(page):
    # An imported five-repair farm has reached Dot's cloth request. Only its bridge is invalid.
    places = {key: {'state': 'mended', 'version': 1, 'colour': i}
              for i, key in enumerate(('barn', 'shopA', 'cottage', 'shopB', 'boat'))}
    places['shopA']['business'] = 'books'
    places['shopB']['business'] = 'flowers'
    old = {'format': 'learning-garden-world-farm', 'version': 1,
           'progress': {'places': places, 'bag': {'petal': 2, 'acorn': 1}, 'egg': True,
                        'day': {'phase': 'cloth', 'lantern': 'blue'}, 'bridge': {'span': 4, 'length': 3}}}
    valley['import_copy'](page, json.dumps(old).encode(), 'Sunflower')
    before = farm['get_farms'](page)
    assert before[0]['progress'].get('bridge') is None
    assert before[0]['progress']['places'] == places
    expect(page.locator('#nearby-place')).to_have_accessible_name('Explore Farm')
    valley['parity']['move_close'](page, 1032, 648, 'Explore Brook mill')
    tap(page, 'Explore Brook mill')
    walking['assert_still'](page)
    expect(page.locator('#valley-title')).to_have_text('Brook mill')
    tap(page, 'Build a bridge')
    expect(page.locator('#mill')).to_be_visible()
    cut = page.locator('#board-length')
    expect(cut).to_have_value('0')
    cart = page.get_by_role('button', name='Push the cart', exact=True)
    cart.tap()
    result(page, 'short')
    roll(page, 'short')
    cut.press('ArrowRight')
    expect(cut).to_have_value('1')
    help_button = page.locator('#mill-help')
    help_button.tap()
    example = page.locator('#example-board')
    expect(example).to_be_visible()
    expect(page.locator('#push-cart')).to_be_hidden()
    reading = page.locator('#mill-reading')
    expect(reading).to_have_text('Practice plank · 1 space')
    example.tap()
    expect(reading).to_have_text('Practice plank · 2 spaces')
    help_button.tap()
    expect(reading).to_contain_text('My plank · 1 space')
    expect(example).to_be_hidden()
    expect(cut).to_have_value('1')
    cart.press('Enter')
    expect(page.locator('#roll-cart')).to_be_focused()
    result(page, 'short')
    roll(page, 'short')
    assert farm['get_farms'](page) == before

    # Three spaces cross a two-space gap. A fresh cut interrupts the replay.
    page.emulate_media(reduced_motion='reduce')
    cut.press('ArrowRight')
    cut.press('ArrowRight')
    cdp = page.context.new_cdp_session(page)
    # The ruler owns a held cut too, including against keyboard input.
    ruler = cut.bounding_box()
    walking['touch'](cdp, 'touchStart', (0, ruler['x'] + ruler['width'] * .4, ruler['y'] + ruler['height'] / 2))
    expect(cut).to_have_value('2')
    page.keyboard.press('ArrowRight')
    page.locator('#roll-cart').evaluate('button => button.click()')
    expect(cut).to_have_value('2')
    expect(page.locator('#mill-reply')).to_be_empty()
    walking['touch'](cdp, 'touchCancel')
    expect(cut).to_have_value('3')
    push_bridge(page, cdp, cart, cut, before)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    placed = farm['get_farms'](page)
    assert placed[0]['revision'] == before[0]['revision'] + 1
    assert placed[0]['progress'] == {**before[0]['progress'], 'bridge': {'span': 2, 'length': 3}}
    page.emulate_media(reduced_motion='no-preference')
    roll(page, 'long')
    cut.press('ArrowLeft')
    expect(cut).to_have_value('2')
    cut.press('ArrowRight')
    roll(page, 'long')
    next_load(page)
    # The same three spaces now fall short of the four-space bank.
    box = cut.bounding_box()
    cut.tap(position={'x': box['width'] * .6, 'y': box['height'] / 2})
    expect(cut).to_have_value('3')
    roll(page, 'short')
    box = cut.bounding_box()
    y = box['y'] + box['height'] / 2
    walking['touch'](cdp, 'touchStart', (0, box['x'] + .6 * box['width'], y))
    walking['touch'](cdp, 'touchMove', (0, box['x'] + box['width'] - 2, y))
    expect(cut).to_have_value('5')
    page.keyboard.press('Escape')
    expect(page.locator('#mill')).to_be_hidden()
    walking['touch'](cdp, 'touchCancel')
    cdp.detach()
    assert farm['get_farms'](page) == placed
    tap(page, 'Back to the path')
    print('Walked to the mill. Help, replay, a short load and an interrupted drag preserved the longer bridge.')
    return placed


def failed_roll_save(page, placed):
    tap(page, 'Open valley map')
    tap(page, 'Build a bridge')
    cut = page.locator('#board-length')
    next_load(page)
    next_load(page)
    page.locator('#kept-board').tap()
    expect(cut).to_have_value('3')

    # Abort the put after success but before commit. Export must reflect the in-memory roll.
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    roll(page, 'fit')
    tap(page, 'Back to Brook mill')
    tap(page, 'Back to the path')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == placed
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress'] == {**placed[0]['progress'], 'bridge': {'span': 3, 'length': 3}}
    tap(page, 'Close grown-up panel')
    valley['import_copy'](page, copy, 'Bee')


def morning(page, placed):
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    for label in ('Open valley map', 'Go to Brook mill', 'Coral', 'Add gold trim',
                  'Go to Lake ferry', 'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Bee')
    farms = farm['get_farms'](page)
    assert placed[0] in farms
    restored = next(row for row in farms if row['picture'] == '1')
    assert restored['progress'] == {**placed[0]['progress'], 'bridge': {'span': 3, 'length': 3},
                                    'day': {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}}
    tap(page, 'Open valley map')
    tap(page, 'Travel to Brook mill')
    tap(page, 'Build a bridge')
    expect(page.locator('#kept-board')).to_be_visible()
    expect(page.locator('#kept-board')).to_have_text('Last plank · 3')
    tap(page, 'Back to Brook mill')
    tap(page, 'Back to the path')
    assert farm['get_farms'](page) == farms
    print('Restored an exact crossing from a failed write. Both farms survived an offline night.')


def temporary_visit(page):
    before = farm['get_farms'](page)
    farm['panel'](page)
    tap(page, 'Choose a farm')
    farm['explore'](page)
    page.set_viewport_size({'width': 390, 'height': 650})
    page.emulate_media(reduced_motion='reduce')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Brook mill')
    expect(page.locator('#mill-open')).to_be_focused()
    expect(page.locator('#craft svg')).to_be_visible()
    page.set_viewport_size({'width': 568, 'height': 320})
    assert page.locator('#valley').evaluate('el => el.scrollHeight <= el.clientHeight')
    page.set_viewport_size({'width': 390, 'height': 650})
    tap(page, 'Build a bridge')
    assert page.locator('#mill').evaluate('el => el.scrollWidth <= el.clientWidth')
    expect(page.locator('#kept-board')).to_be_hidden()
    cut = page.locator('#board-length')
    expect(cut).to_be_visible()
    expect(cut).to_have_value('0')
    reading = page.locator('#mill-reading')
    expect(reading).to_be_in_viewport(ratio=.99)
    expect(reading).to_have_text('Start at 0. Count the spaces. My plank · 0 spaces')
    tap(page, 'One space longer')
    expect(reading).to_contain_text('My plank · 1 space')
    expect(cut).to_have_value('1')
    tap(page, 'One space shorter')
    expect(cut).to_have_value('0')
    cut.press('End')
    expect(cut).to_have_value('5')
    roll(page, 'long')
    for w, h in ((667, 375), (568, 320), (320, 568), (375, 667)):
        page.set_viewport_size({'width': w, 'height': h})
        expect(reading).to_contain_text('My plank · 5 spaces')
        expect(reading).to_be_in_viewport(ratio=.99)
        assert page.locator('#mill').evaluate('el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight')
    tap(page, 'Back to Brook mill')
    page.locator('#visit-room').tap()
    page.locator('#library-grown-up summary').tap()
    expect(page.locator('#library-backup-note')).to_be_visible()
    progress = json.loads(farm['download'](page, 'Save a copy'))['progress']
    assert progress['bridge'] == {'span': 2, 'length': 5}
    assert 'day' not in progress and not progress['places'] and not progress['picked']
    assert farm['get_farms'](page) == before
    print('Phone portrait: a temporary bridge alone triggered the backup offer.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 1024, 'height': 768})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                tap(page, 'Close grown-up panel')
                placed = walk_to_mill(page)
                failed_roll_save(page, placed)
                morning(page, placed)
                temporary_visit(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
