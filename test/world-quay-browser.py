"""Deliver Léon’s cards, rescue two competing farm pictures and visit Pip’s actual postcard."""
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


def result(page, outcome):
    feedback = page.locator('#quay-feedback[role=status]')
    expect(feedback).to_have_attribute('data-outcome', outcome, timeout=1000)
    expect(feedback).not_to_be_empty()


def arrive(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Les Saules')


def first_round(page):
    before = saved(page)
    counters['walk_in'](page, 168, 840, 'Les Saules')
    expect(page.locator('#stop-story')).to_contain_text('postcard for Léon')
    tap(page, 'Deliver a picture')
    expect(page.locator('#quay-windows button')).to_have_count(6)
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
    counters['drag'](cdp, card, target)
    cdp.detach()
    result(page, 'gift')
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
    tap(page, 'Above the flower')
    result(page, 'gift')
    tap(page, 'Back')
    assert saved(page) == placed
    tap(page, 'Below the moon')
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
    for label in ('Open valley map', 'Go to Lake ferry', 'Raise the pennant', 'Go to Farm', 'Sleep until morning'):
        tap(page, label)
    both = saved(page)
    assert len(both) == 2 and original in both
    bee = next(row for row in both if row['picture'] == '1')
    assert bee['progress'] == {**rescued, 'day': {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}}
    for picture, gift, address in (('Bee', 'pinwheel', 'Above the moon'), ('Sunflower', 'star', 'Below the moon')):
        farm['reload_farm'](page, picture)
        expect(page.locator('#mail-bag')).to_be_visible()
        arrive(page)
        tap(page, 'Deliver a picture')
        expect(page.locator('#quay-title')).to_have_text('Above the flower')
        tap(page, 'Last picture')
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
