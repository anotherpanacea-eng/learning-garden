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


def short_arrival(page, *actions):
    # Check before tapping. Playwright would otherwise scroll clipped buttons into view.
    normal = page.viewport_size
    page.set_viewport_size({'width': 568, 'height': 320})
    panel = page.locator('#valley')
    expect(panel).to_have_attribute('data-view', 'caption')
    assert panel.evaluate('el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth')
    for name in ('Map', 'Back to the path', *actions):
        button = panel.get_by_role('button', name=name, exact=True)
        expect(button).to_be_in_viewport(ratio=.99)
        assert button.bounding_box()['height'] >= 44, name
    page.set_viewport_size(normal)


def call_frog(page, level, keyboard=False):
    frog = page.locator('#call-frog')
    if keyboard:
        frog.press('Enter')
    else:
        frog.tap()
    expect(page.locator('#frog-level')).to_contain_text(f'Water at {level}')
    expect(page.locator('#reed-detail')).to_contain_text(f'water is at {level}')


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
    if cancel:
        # A competing keyboard activation cannot pin or replace a held clip.
        page.locator('#reed-main').press('Enter')
        expect(page.locator('#reed-marker')).to_have_value(str(end))
        expect(page.locator('#reed-feedback')).to_be_empty()
    walking['touch'](cdp, 'touchCancel' if cancel else 'touchEnd')
    cdp.detach()


def marsh(page):
    before = saved(page)
    counters['walk_in'](page, 792, 792, 'Old marsh')
    short_arrival(page, 'Find the hat', 'Watch the heron', 'Visit Water Evidence Shelf online', 'Take to Dot', 'Go to Lake ferry')
    tap(page, 'Find the hat')
    marker = page.locator('#reed-marker')
    reply = page.locator('#reed-feedback[role=status]')
    value = page.locator('#reed-value')
    expect(value).to_have_text('My clip · 0')
    expect(reply).to_be_empty()
    call_frog(page, 1)
    call_frog(page, 1, keyboard=True)
    expect(marker).to_have_value('0')
    assert saved(page) == before
    tap(page, 'Pin')
    expect(reply).to_contain_text('Fish bubbles', timeout=1000)
    # On a narrow screen the disappearing reply used to re-centre the
    # post while tapping and release on the neighbouring mark.
    page.set_viewport_size({'width': 320, 'height': 568})
    expect(reply).to_contain_text('Water at 1.')
    expect(value).to_be_in_viewport(ratio=.99)
    box = page.locator('#reed-picture canvas').bounding_box()
    page.touchscreen.tap(box['x'] + box['width'] * .31, box['y'] + box['height'] * 444 / 620)
    expect(marker).to_have_value('1')
    expect(value).to_have_text('My clip · 1')
    page.set_viewport_size({'width': 1024, 'height': 768})
    drag(page, 1, 2)
    expect(marker).to_have_value('2')
    tap(page, 'Pin')
    expect(reply).to_contain_text('dragonfly', timeout=1000)
    tap(page, 'Help')
    tap(page, 'Later')
    call_frog(page, 3)
    expect(reply).to_contain_text('one mark')
    expect(reply).to_contain_text('Morning 2 · Later 3')
    tap(page, 'Back')
    expect(marker).to_have_value('2')
    expect(reply).to_contain_text('dragonfly')
    tap(page, 'Move down')
    tap(page, 'Pin')
    tap(page, 'Morning')
    tap(page, 'Later')
    expect(reply).not_to_contain_text('Later 4')
    tap(page, 'Same')
    expect(reply).to_contain_text('Morning 1 · Later 4')
    expect(reply).to_contain_text('You chose same', timeout=1000)
    call_frog(page, 4, keyboard=True)
    expect(reply).to_contain_text('You chose same')
    assert saved(page) == before

    for morning, later, choice in ((1, 4, 'Higher'), (4, 2, 'Lower'), (3, 3, 'Same')):
        if morning != 1:
            tap(page, 'Next')
            marker.press('End')
            for _ in range(5 - morning):
                marker.press('ArrowDown')
            expect(marker).to_have_value(str(morning))
            tap(page, 'Pin')
            call_frog(page, later)
        # A second tap on Higher used to hit Help and skip the rescue.
        normal = page.viewport_size
        width, height = {1: (844, 390), 4: (568, 320), 3: (320, 568)}[morning]
        page.set_viewport_size({'width': width, 'height': height})
        answer = page.get_by_role('button', name=choice, exact=True)
        answer.scroll_into_view_if_needed()
        box = answer.bounding_box()
        point = (box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        page.touchscreen.tap(*point)
        expect(page.locator('#reed-next')).to_be_focused()
        page.touchscreen.tap(*point)
        expect(reply).to_contain_text('hat is back')
        expect(reply).to_contain_text(f'Morning {morning} · Later {later}')
        expect(answer).to_be_disabled()
        expect(answer).to_have_attribute('aria-pressed', 'true')
        page.set_viewport_size(normal)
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


def scroll_while_holding(page):
    # The expanded slip can move the letter while a stamp is above it.
    normal = page.viewport_size
    page.set_viewport_size({'width': 360, 'height': 380})
    dialog = page.locator('#reed')
    dialog.evaluate('d => d.scrollTop = d.scrollHeight')
    assert dialog.evaluate('d => d.scrollTop > 0')
    star = page.locator('#wax button[data-seal=star]')
    page.mouse.move(*farm['cauldron']['centre'](star))
    page.mouse.down()
    expect(page.locator('#held-seal svg')).to_have_count(1)
    dialog.evaluate('d => d.scrollTop = 0')
    expect(page.locator('#held-seal svg')).to_have_count(0)
    page.mouse.up()
    expect(star).to_be_visible()
    page.set_viewport_size(normal)


def compact_seals(browser, origin):
    page = browser.new_page(viewport={'width': 568, 'height': 320}, is_mobile=True, has_touch=True, service_workers='block')
    farm['begin'](page, origin)
    farm['explore'](page)
    # On the smallest illustrated map, the heron used to intercept taps
    # at the left of Bramble’s label even though the pictures were clear.
    page.set_viewport_size({'width': 661, 'height': 480})
    tap(page, 'Open valley map')
    gate = page.get_by_role('button', name='Travel to Bramble’s gate', exact=True)
    label = gate.locator('span').last
    label.scroll_into_view_if_needed()
    box = label.bounding_box()
    page.touchscreen.tap(box['x'] + 12, box['y'] + box['height'] * .68)
    expect(page.locator('#valley-title')).to_have_text('Bramble’s gate')
    page.set_viewport_size({'width': 568, 'height': 320})
    for action in ('Map', 'Travel to Vadoalto', 'Pack a parcel'):
        tap(page, action)
    reply = page.locator('#reed-feedback')
    travel = page.get_by_role('button', name='Go to Dot', exact=True)
    for seal, width in (('Star', 568), ('Shell', 568), ('Star', 390), ('Leaf', 568)):
        page.set_viewport_size({'width': width, 'height': 844 if width == 390 else 320})
        for _ in range(4):
            tap(page, 'Move up')
        tap(page, 'Print')
        tap(page, seal)
        expect(travel).to_be_visible()
        expect(reply).to_contain_text(seal.lower() + ' seal')
        tap(page, 'Again')

    # A repeated keydown must not activate the button that just received focus.
    def hold_enter():
        page.keyboard.down('Enter')
        page.keyboard.down('Enter')
        page.keyboard.up('Enter')

    page.locator('#reed-marker').press('End')
    page.get_by_role('button', name='Print', exact=True).focus()
    hold_enter()
    expect(page.get_by_role('button', name='Shell', exact=True)).to_be_focused()
    expect(page.locator('#mail-info')).to_contain_text('leaf letter')
    hold_enter()
    expect(travel).to_be_focused()
    expect(reply).to_contain_text('shell seal')
    page.keyboard.press('Enter')
    expect(page.locator('#give-mail')).to_have_text('Hand to Dot')
    expect(page.locator('#mail-info')).to_contain_text('shell letter')
    page.close()


def stamp_letter(page, placed):
    star = page.locator('#wax button[data-seal=star]')
    cdp = page.context.new_cdp_session(page)
    touch = walking['touch']
    for gesture in ('cancel', 'reverse', 'miss', 'seal'):
        box = page.locator('#reed-stage').bounding_box()
        start = (0, *farm['cauldron']['centre'](star))
        envelope = (0, box['x'] + .665 * box['width'], box['y'] + .755 * box['height'])
        touch(cdp, 'touchStart', start)
        touch(cdp, 'touchMove', envelope)
        assert saved(page) == placed
        if gesture == 'reverse':
            touch(cdp, 'touchMove', start)
        elif gesture == 'miss':
            touch(cdp, 'touchMove', (0, box['x'] + 25, box['y'] + 25))
        touch(cdp, 'touchCancel' if gesture == 'cancel' else 'touchEnd')
        if gesture != 'seal':
            expect(star).to_be_visible()
            expect(page.locator('#reed-note')).to_be_visible()
            assert saved(page) == placed
    cdp.detach()


def post(page, placed):
    counters['walk_in'](page, 408, 888, 'Vadoalto')
    short_arrival(page, 'Pack a parcel', 'Visit River Market online', 'Take to Dot', 'Go to Lake ferry')
    tap(page, 'Pack a parcel')
    marker = page.locator('#reed-marker')
    expect(marker).to_have_value('0')
    expect(page.locator('#reed-feedback')).to_have_text(
        'The dash marks a past storm. Each step is 50 cm. Is the dash inside your frame?')
    expect(page.locator('#reed-value')).to_have_text('0–50 cm')
    tap(page, 'Print')
    expect(page.locator('#reed-feedback')).to_contain_text('Move up', timeout=1000)
    tap(page, 'Move up')
    tap(page, 'Help')
    expect(marker).to_have_value('0')
    tap(page, 'Move up')
    expect(marker).to_have_value('1')
    tap(page, 'Try')
    expect(page.locator('#reed-feedback')).to_contain_text('between 50 and 100 cm')
    expect(page.locator('#reed-feedback')).not_to_contain_text('past storm')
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
    scroll_while_holding(page)
    page.locator('#reed-note summary').tap()
    assert saved(page) == placed
    stamp_letter(page, placed)
    mailed = saved(page)
    assert mailed[0]['revision'] == placed[0]['revision'] + 1
    assert mailed[0]['progress'] == {**placed[0]['progress'], 'mail': {'delivered': 'leaf', 'carried': 'star'}}
    star = page.get_by_role('button', name='Star', exact=True)
    for keyboard in (False, True):
        tap(page, 'Again')
        marker.press('End')
        tap(page, 'Print')
        if keyboard:
            star.press('Enter')
        else:
            star.tap()
        expect(page.locator('#reed-main')).to_have_text('Go to Dot')
        assert saved(page) == mailed  # The same seal leaves the revision alone.
    tap(page, 'Go to Dot')
    expect(page.locator('#valley-title')).to_have_text('Lake ferry')
    expect(page.locator('#give-mail')).to_have_text('Hand to Dot')
    short_arrival(page, 'Hand to Dot', 'Raise the pennant', 'Visit Ferry online')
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
    for action in ('Open valley map', 'Go to Lake ferry', 'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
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
    normal = page.viewport_size
    page.set_viewport_size({'width': 568, 'height': 320})
    counters['play_outside'](page, 'Play frog calls, morning 3, later 3', 792 + 44, [419, 419], '#reed-open')
    page.set_viewport_size(normal)
    tap(page, 'Find the hat')
    expect(page.locator('#reed-marker')).to_have_value('0')
    page.locator('#reed-kept').tap()
    call_frog(page, 3, keyboard=True)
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
                origin = f'http://127.0.0.1:{server.server_port}'
                compact_seals(browser, origin)
                farm['begin'](page, origin)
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
