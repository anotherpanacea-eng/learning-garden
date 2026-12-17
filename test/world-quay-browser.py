"""Deliver Léon’s cards, rescue two competing farm pictures and visit Pip’s actual postcard."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

reed = runpy.run_path(str(Path(__file__).with_name('world-reed-browser.py')))
counters = reed['counters']
valley = counters['valley']
farm = counters['farm']
walking = counters['walking']
tap = counters['tap']
saved = counters['saved']
centre = farm['cauldron']['centre']
touch = walking['touch']


def result(page, outcome):
    feedback = page.locator('#quay-feedback[role=status]')
    expect(feedback).to_have_attribute('data-outcome', outcome, timeout=1000)
    expect(feedback).not_to_be_empty()


def arrive(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Les Saules')


def compact_inputs(browser, origin):
    page = browser.new_page(viewport={'width': 568, 'height': 320}, is_mobile=True, has_touch=True, service_workers='block')
    probe = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE']
    page.add_init_script(probe + "__voiceProbe.voices = [{name:'Local',lang:'en-US',localService:true}];")
    farm['begin'](page, origin)
    farm['explore'](page)
    arrive(page)
    tap(page, 'Deliver a picture')
    kept = page.locator('#quay-kept')
    title = page.locator('#quay-title')

    # A held Enter follows focus from the boat to the first window.
    tap(page, 'My card')
    page.locator('#quay-card').focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(page.get_by_role('button', name='Above the loaf', exact=True)).to_be_focused()
    expect(kept).to_be_hidden()
    tap(page, 'Requests')

    tap(page, 'Help')
    page.locator('#quay-hear').tap()
    spoken = page.evaluate('__voiceProbe.spoken.at(-1).text')
    assert title.inner_text() in spoken and page.locator('#quay-feedback').inner_text() in spoken
    tap(page, 'Back')

    # A press that began in practice cannot deliver the live request on release.
    cdp = page.context.new_cdp_session(page)
    target = page.get_by_role('button', name='Above the flower', exact=True)
    for finger in (False, True):
        tap(page, 'Help')
        expect(title).to_contain_text('Practice')
        if finger:
            touch(cdp, 'touchStart', (0, *centre(target)))
        else:
            page.mouse.move(*centre(target))
            page.mouse.down()
        page.keyboard.press('Escape')
        expect(title).to_have_text('Above the flower')
        if finger:
            touch(cdp, 'touchEnd')
        else:
            page.mouse.up()
        expect(kept).to_be_hidden()
    cdp.detach()

    next_spot = centre(page.locator('#quay-next'))
    target.tap()
    result(page, 'gift')
    expect(kept).to_be_visible()
    page.touchscreen.tap(*next_spot)
    expect(title).to_have_text('Below the moon')
    expect(page.locator('#quay-feedback')).to_contain_text('Tap the window below the moon')
    page.close()


def competing_inputs(page, cdp, target, before):
    card = page.locator('#quay-card')
    address = page.locator('#quay-address')
    feedback = page.locator('#quay-feedback')
    result(page, 'washing')
    previous = feedback.inner_text()
    for grip in (card, address):
        grip.press('Enter')
        expect(page.get_by_role('button', name='Above the loaf', exact=True)).to_be_focused()
        expect(feedback).to_have_text(previous)

    stage = page.locator('#quay-stage').bounding_box()
    sky = (0, stage['x'] + 24, stage['y'] + 24)
    # A second finger pressing Help cannot take over the first finger's drag.
    touch(cdp, 'touchStart', (0, *centre(card)))
    touch(cdp, 'touchMove', sky)
    touch(cdp, 'touchStart', sky, (1, *centre(page.locator('#quay-help'))))
    touch(cdp, 'touchEnd')
    expect(page.locator('#quay-title')).to_have_text('Above the flower')
    expect(feedback).to_have_text(previous)

    # Even repeated Escape cancellations keep the quay open for another try.
    for _ in range(3):
        page.mouse.move(*centre(card))
        page.mouse.down()
        page.mouse.move(*centre(target))
        expect(page.locator('#quay-pull')).to_be_visible()
        page.keyboard.press('Escape')
        page.mouse.up()
        expect(card).to_be_visible()
        expect(feedback).to_have_text(previous)
    # The mouse starts while the card is held but releases after the finger misses.
    touch(cdp, 'touchStart', (0, *centre(card)))
    touch(cdp, 'touchMove', (0, *centre(target)))
    page.mouse.move(*centre(target))
    page.mouse.down()
    touch(cdp, 'touchMove', sky)
    touch(cdp, 'touchEnd')
    page.mouse.up()
    expect(feedback).to_have_text(previous)
    assert saved(page) == before

    # An idle thumb on the sky leaves the second finger free to pull the printed address.
    x, y = centre(address)
    touch(cdp, 'touchStart', sky)
    touch(cdp, 'touchStart', sky, (1, x, y))
    touch(cdp, 'touchMove', sky, (1, x - 24, y))
    pull = page.locator('#quay-pull')
    expect(pull).to_be_visible()
    for control in ('#quay-next', '#quay-help', '#quay-free'):
        page.locator(control).press('Enter')
        expect(page.locator('#quay-title')).to_have_text('Above the flower')
        expect(pull).to_be_visible()
    touch(cdp, 'touchMove', sky, (1, *centre(target)))
    touch(cdp, 'touchEnd')
    expect(pull).to_be_hidden()
    result(page, 'gift')


def first_round(page):
    before = saved(page)
    counters['walk_in'](page, 168, 840, 'Les Saules')
    expect(page.locator('#stop-story')).to_contain_text('postcard for Léon')
    reed['short_arrival'](page, 'Deliver a picture', 'Visit Pip’s Copy online', 'Take to Dot', 'Go to Lake ferry')
    page.locator('#quay-open').tap()
    expect(page.locator('#quay-windows button')).to_have_count(6)
    page.locator('#quay-card').tap()
    expect(page.get_by_role('button', name='Above the loaf', exact=True)).to_be_focused()
    tap(page, 'Below the moon')  # Both coordinates wrong. The house comes first.
    result(page, 'pigeon')
    expect(page.locator('#quay-feedback')).to_contain_text('Start at the flower')
    page.get_by_role('button', name='Below the flower', exact=True).press('Enter')
    result(page, 'washing')
    card = page.locator('#quay-card')
    target = page.get_by_role('button', name='Above the flower', exact=True)
    cdp = page.context.new_cdp_session(page)
    counters['drag'](cdp, card, target, cancel=True)
    expect(page.locator('#quay-kept')).to_be_hidden()
    assert saved(page) == before
    competing_inputs(page, cdp, target, before)
    assert saved(page)[0]['progress'] == {**before[0]['progress'],
                                          'quay': {'gift': 'pinwheel', 'sign': 'flower', 'level': 'above'}}

    # Request four starts at the flower and moves right. Its practice card ends above the flower.
    for _ in range(3):
        tap(page, 'Next')
    tap(page, 'Above the loaf')
    result(page, 'pigeon')
    expect(page.locator('#quay-feedback')).to_contain_text('Start at the flower')
    tap(page, 'My card')
    tap(page, 'Make flowers')
    placed = saved(page)
    tap(page, 'Help')
    page.locator('#quay-address').tap()
    expect(page.get_by_role('button', name='Above the loaf', exact=True)).to_be_focused()
    tap(page, 'Above the flower')
    result(page, 'gift')
    tap(page, 'Back')
    assert saved(page) == placed
    touch(cdp, 'touchStart', (0, *centre(card)))
    moon = page.get_by_role('button', name='Below the moon', exact=True)
    touch(cdp, 'touchMove', (0, *centre(moon)))
    page.locator('#quay-gifts [data-gift=star]').press('Enter')
    expect(page.locator('#quay-gifts [data-gift=flowers]')).to_have_attribute('aria-pressed', 'true')
    touch(cdp, 'touchEnd')
    cdp.detach()
    result(page, 'gift')
    free = saved(page)
    assert free[0]['progress'] == {**before[0]['progress'],
                                   'quay': {'gift': 'flowers', 'sign': 'moon', 'level': 'below'}}
    tap(page, 'Below the moon')
    result(page, 'gift')
    tap(page, 'Requests')
    expect(page.locator('#quay-title')).to_have_text('One right of the flower, then up')
    assert saved(page) == free
    print('Misses, a cancelled drag and practice left the farm alone. Repeating a free card kept its revision.')


def rescue(page, origin):
    # A second view gets its picture to the farm first. The first view is still on request four.
    other = page.context.new_page()
    farm['begin'](other, origin)
    farm['pick_farm'](other, 'Sunflower')
    arrive(other)
    tap(other, 'Deliver a picture')
    tap(other, 'Next')
    tap(other, 'Below the moon')
    result(other, 'gift')
    original = saved(other)[0]
    assert original['progress']['quay'] == {'gift': 'star', 'sign': 'moon', 'level': 'below'}
    other.close()
    page.bring_to_front()
    tap(page, 'Above the moon')
    result(page, 'gift')
    tap(page, 'Back to Les Saules')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == [original]
    tap(page, 'Visit Pip’s Copy online')
    page.locator('#library-grown-up summary').tap()
    expect(page.locator('#library-backup-note')).to_be_visible()
    copy = farm['download'](page, 'Save a copy')
    rescued = {**original['progress'], 'quay': {'gift': 'pinwheel', 'sign': 'moon', 'level': 'above'}}
    assert json.loads(copy)['progress'] == rescued
    tap(page, 'Stay')
    valley['import_copy'](page, copy, 'Bee')
    assert original in saved(page)
    return original, rescued


def postcard(page, origin):
    before = saved(page)
    arrive(page)
    tap(page, 'Visit Pip’s Copy online')
    page.locator('#library-grown-up summary').tap()
    tap(page, 'Open After the Storm')
    expect(page).to_have_url(origin + '/library.html?from=world#library/copy')
    room = page.locator('[data-pips-copy-root]')
    expect(room).to_be_visible(timeout=15000)
    skip = page.locator('dialog.welcome-film[open] [data-film-skip]')
    if skip.is_visible():
        skip.tap()
    room.locator('[data-pc-table=postcard]').tap()
    expect(room.locator('.pc-current .pc-sentence')).to_be_visible()
    expect(room.locator('.pc-paper').first).to_contain_text('Dear Léon')
    page.get_by_role('link', name='Return to the world').tap()
    expect(page).to_have_url(origin + '/world/')
    farm['pick_farm'](page, 'Bee')
    assert saved(page) == before
    print('The Library door recovered a competing picture. Pip’s postcard opened and returned to both farms.')


def morning(page, original, rescued):
    page.context.set_offline(True)
    for label in ('Open valley map', 'Go to Lake ferry', 'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    both = saved(page)
    assert len(both) == 2 and original in both
    bee = next(row for row in both if row['picture'] == '1')
    assert bee['progress'] == {**rescued, 'day': {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}}
    for picture, gift, address in (('Bee', 'pinwheel', 'Above the moon'), ('Sunflower', 'star', 'Below the moon')):
        farm['reload_farm'](page, picture)
        expect(page.locator('#mail-bag')).to_be_visible()
        arrive(page)
        name = 'pinwheel' if picture == 'Bee' else 'paper star'
        bell = 1176 if picture == 'Bee' else 784
        caption = page.locator('#day-text')
        expect(caption).to_be_visible()
        expect(caption).to_contain_text(f'Your {name} {address.lower()}.')
        expect(caption).to_contain_text('postcard for Léon')
        replay = f'Ring the bell. Your {name} {address.lower()}.'
        normal = page.viewport_size
        page.set_viewport_size({'width': 568, 'height': 320})
        counters['play_outside'](page, replay, 840 + 128, [bell, bell * 2.01], '#quay-open')
        street = page.locator('#paper-quay')
        expect(street).to_be_in_viewport(ratio=.99)
        box = street.bounding_box()
        assert box['y'] + box['height'] <= page.locator('#valley').bounding_box()['y']
        assert saved(page) == both
        page.set_viewport_size(normal)
        tap(page, 'Deliver a picture')
        expect(street).to_have_count(0)
        expect(page.locator('#quay-title')).to_have_text('Above the flower')
        tap(page, 'Last picture')
        expect(page.locator('#quay-address')).to_be_hidden()
        expect(page.locator('#quay-kept-address')).to_be_visible()
        reply = page.locator('#quay-feedback')
        expect(reply).to_contain_text(gift)
        expect(page.locator('#quay-title')).to_have_text(address)
        tap(page, 'Back')
        tap(page, 'Back to Les Saules')
    assert saved(page) == both
    print('Offline morning kept two different pictures, the pennant and Nuria’s letter.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                compact_inputs(browser, origin)
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                tap(page, 'Close grown-up panel')
                old = {'format': 'learning-garden-world-farm', 'version': 1,
                       'progress': {'day': {'phase': 'fly', 'lantern': 'blue', 'colour': 'coral'},
                                    'mail': {'carried': 'shell'}, 'potion': True, 'job': 'barn',
                                    'bag': {'petal': 1, 'acorn': 2}}}
                valley['import_copy'](page, json.dumps(old).encode(), 'Sunflower')
                first_round(page)
                original, rescued = rescue(page, origin)
                postcard(page, origin)
                morning(page, original, rescued)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
