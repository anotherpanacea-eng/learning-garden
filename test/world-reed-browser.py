"""Mark the water, carry a letter alongside the pennant and recover Dot’s delivery offline."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

counters = runpy.run_path(str(Path(__file__).with_name('world-counter-browser.py')))
valley = counters['valley']
farm = counters['farm']
walking = counters['walking']
tap = counters['tap']
saved = counters['saved']


def drag(page, start, end, cancel=False):
    # Drive a finger along the painted post, using half steps for the brass frame.
    box = page.locator('#reed-picture canvas').bounding_box()
    x = box['x'] + box['width'] * .31
    cdp = page.context.new_cdp_session(page)
    for action, mark in (('touchStart', start), ('touchMove', end)):
        y = box['y'] + box['height'] * (520 - 76 * mark) / 620
        walking['touch'](cdp, action, (0, x, y))
        # The native slider used to fight the scale while held, then snap back on release.
        expect(page.locator('#reed-marker')).to_have_value(str(int(mark)))
    walking['touch'](cdp, 'touchCancel' if cancel else 'touchEnd')
    cdp.detach()


def marsh(page):
    before = saved(page)
    counters['walk_in'](page, 792, 792, 'Old marsh')
    tap(page, 'Find the hat')
    marker = page.locator('#reed-marker')
    reply = page.locator('#reed-feedback[role=status]')
    expect(marker).to_have_value('0')
    tap(page, 'Pin')
    expect(reply).to_contain_text('Fish bubbles', timeout=1000)
    # On a narrow screen the disappearing reply used to re-centre the
    # post while tapping and release on the neighbouring mark.
    page.set_viewport_size({'width': 320, 'height': 568})
    box = page.locator('#reed-picture canvas').bounding_box()
    page.touchscreen.tap(box['x'] + box['width'] * .31, box['y'] + box['height'] * 444 / 620)
    expect(marker).to_have_value('1')
    page.set_viewport_size({'width': 1024, 'height': 768})
    drag(page, 1, 2)
    expect(marker).to_have_value('2')
    tap(page, 'Pin')
    expect(reply).to_contain_text('dragonfly', timeout=1000)
    tap(page, 'Help')
    tap(page, 'Later')
    expect(reply).to_contain_text('one mark')
    tap(page, 'Back')
    expect(marker).to_have_value('2')
    expect(reply).to_contain_text('dragonfly')
    tap(page, 'Move down')
    tap(page, 'Pin')
    tap(page, 'Morning')
    tap(page, 'Later')
    tap(page, 'Same')
    expect(reply).to_contain_text('You chose same', timeout=1000)
    assert saved(page) == before

    for morning, later, choice in ((1, 4, 'Higher'), (4, 2, 'Lower'), (3, 3, 'Same')):
        if morning != 1:
            tap(page, 'Next')
            marker.press('End')
            for _ in range(5 - morning):
                marker.press('ArrowDown')
            expect(marker).to_have_value(str(morning))
            tap(page, 'Pin')
        tap(page, choice)
        expect(reply).to_contain_text('hat is back')
        placed = saved(page)
        assert placed[0]['progress'] == {**before[0]['progress'], 'marsh': {'morning': morning, 'later': later}}
    tap(page, 'Next')
    expect(marker).to_have_value('0')
    drag(page, 0, 5, cancel=True)
    expect(marker).to_have_value('0')
    page.keyboard.press('Escape')
    expect(page.locator('#reed')).to_be_hidden()
    assert saved(page) == placed
    tap(page, 'Back to the path')
    print('Both misses, a practice detour, three comparisons and a cancelled drag kept the correct readings.')
    return placed


def post(page, placed):
    counters['walk_in'](page, 408, 888, 'Vadoalto')
    tap(page, 'Pack a parcel')
    marker = page.locator('#reed-marker')
    expect(marker).to_have_value('0')
    tap(page, 'Print')
    expect(page.locator('#reed-feedback')).to_contain_text('Move up', timeout=1000)
    tap(page, 'Move up')
    tap(page, 'Help')
    expect(marker).to_have_value('0')
    tap(page, 'Move up')
    expect(marker).to_have_value('1')
    tap(page, 'Try')
    expect(page.locator('#reed-feedback')).to_contain_text('between 50 and 100 cm')
    expect(page.locator('#wax')).to_be_hidden()
    tap(page, 'Back')
    expect(marker).to_have_value('1')
    drag(page, 1.5, 4.5)
    expect(marker).to_have_value('4')
    tap(page, 'Print')
    reply = page.locator('#reed-feedback')
    expect(reply).to_contain_text('about 240 cm above Vadoalto’s fixed ordinary level')
    expect(reply).to_contain_text('replaces the shell letter')
    page.locator('#reed-note summary').tap()
    expect(page.locator('#reed-note p')).to_contain_text('between 200 and 250 cm')
    assert saved(page) == placed
    tap(page, 'Star')
    mailed = saved(page)
    assert mailed[0]['progress'] == {**placed[0]['progress'], 'mail': {'delivered': 'leaf', 'carried': 'star'}}
    tap(page, 'Again')
    marker.press('End')
    tap(page, 'Print')
    tap(page, 'Star')
    assert saved(page) == mailed  # The same seal leaves the revision alone.
    tap(page, 'Go to Dot')
    expect(page.locator('#valley-title')).to_have_text('Lake ferry')
    expect(page.locator('#give-mail')).to_have_text('Hand to Dot')
    assert saved(page) == mailed
    return mailed


def deliver(page, mailed):
    # Reload offline before handing over the letter. Both items should still be carried.
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mail-bag')).to_be_visible()
    tap(page, 'Open valley map')
    expect(page.locator('#mail-info')).to_contain_text('star')
    tap(page, 'Take to Dot')
    expect(page.get_by_role('button', name='Raise the pennant')).to_be_visible()
    assert saved(page) == mailed

    # Abort this delivery after the put, before the transaction commits.
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    tap(page, 'Hand to Dot')
    expect(page.locator('#mail-info')).to_contain_text('star seal')
    expect(page.locator('#give-mail')).to_be_hidden()
    tap(page, 'Back to the path')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == mailed
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    delivered = {**mailed[0]['progress'], 'mail': {'delivered': 'star'}}
    assert json.loads(copy)['progress'] == delivered
    tap(page, 'Close grown-up panel')
    valley['import_copy'](page, copy, 'Bee')
    expect(page.locator('#mail-bag')).to_be_hidden()
    return delivered


def morning(page, mailed, delivered):
    for action in ('Open valley map', 'Go to Lake ferry', 'Raise the pennant', 'Go to Farm', 'Sleep until morning'):
        tap(page, action)
    both = saved(page)
    assert len(both) == 2 and mailed[0] in both
    bee = next(row for row in both if row['picture'] == '1')
    assert bee['progress'] == {**delivered, 'day': {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}}
    farm['reload_farm'](page, 'Bee')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    expect(page.locator('#mail-info')).to_contain_text('star seal')
    expect(page.locator('#give-mail')).to_be_hidden()
    tap(page, 'Map')
    tap(page, 'Travel to Old marsh')
    tap(page, 'Find the hat')
    expect(page.locator('#reed-marker')).to_have_value('0')
    page.locator('#reed-kept').tap()
    expect(page.locator('#reed-detail')).to_contain_text('water is at 3 later')
    expect(page.locator('#reed-detail')).to_contain_text('morning clip is at 3')
    assert saved(page) == both
    print('Offline recovery kept the original satchel and the second farm’s delivery, pennant and marsh.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 1024, 'height': 768})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                tap(page, 'Close grown-up panel')
                old = {'format': 'learning-garden-world-farm', 'version': 1,
                       'progress': {'day': {'phase': 'fly', 'lantern': 'blue', 'colour': 'coral'},
                                    'bag': {'petal': 1, 'acorn': 2}, 'job': 'barn',
                                    'mail': {'delivered': 'leaf', 'carried': 'shell'}}}
                valley['import_copy'](page, json.dumps(old).encode(), 'Sunflower')
                placed = marsh(page)
                mailed = post(page, placed)
                delivered = deliver(page, mailed)
                morning(page, mailed, delivered)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
