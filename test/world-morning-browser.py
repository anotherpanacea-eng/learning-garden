"""Keep an anonymous day at the boat or sunrise, then replay Rabbit's little note."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm = valley['farm']
walking = farm['walking']
tap = farm['tap']


def rows(page):
    return farm['get_farms'](page)


def keep_offer(page):
    return page.locator('#valley').get_by_role('button', name='Keep this farm', exact=True)


def make_day(page, lantern='Blue', pennant='Coral'):
    tap(page, 'Open valley map')
    # The ordinary paper chooser remains a craft, without a retention prompt.
    expect(keep_offer(page)).to_be_hidden()
    for label in (lantern, 'Light the lantern', 'Go to Willowbank', 'Hang the lantern',
                  'Go to Brook mill', pennant, 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat'):
        tap(page, label)
    expect(page.locator('#valley')).to_be_visible()
    expect(page.locator('#valley-title')).to_have_text('The last boat')
    expect(page.get_by_role('button', name='Sleep until morning', exact=True)).to_be_visible()


def picture_choice(page):
    keep_offer(page).tap()
    expect(page.locator('#grown-up-panel')).to_be_visible()
    expect(page.locator('#valley')).to_be_visible()
    pictures = page.locator('#new-farm-pictures button:enabled')
    expect(pictures.first).to_be_visible()
    expect(pictures.first).to_be_focused()
    expect(page.locator('#choose-farm')).to_be_hidden()
    expect(page.locator('#load-farm-copy')).to_be_hidden()
    expect(page.locator('#save-farm-copy')).to_be_visible()


def cancelled_choices(page):
    before = rows(page)
    text = page.locator('#day-text').inner_text()
    picture_choice(page)
    page.keyboard.press('Escape')
    expect(page.locator('#grown-up-panel')).to_be_hidden()
    expect(keep_offer(page)).to_be_focused()
    expect(page.locator('#day-text')).to_have_text(text)
    assert rows(page) == before
    picture_choice(page)
    page.locator('#new-farm-pictures').get_by_role('button', name='Choose Sunflower', exact=True).tap()
    expect(page.locator('#confirm-farm')).to_be_enabled()
    assert rows(page) == before, 'choosing a picture alone never creates a farm'
    page.locator('#cancel-farm').tap()
    expect(page.locator('#grown-up-panel')).to_be_hidden()
    expect(keep_offer(page)).to_be_focused()
    expect(page.locator('#day-text')).to_have_text(text)
    assert rows(page) == before


def create_here(page, picture, next_action):
    # Creation must retain this very scene and position rather than enter a
    # freshly loaded round, which would close the boat or morning invitation.
    hero = walking['state'](page)['hero']
    position = (hero['x'], hero['y'])
    picture_choice(page)
    choice = page.locator('#new-farm-pictures').get_by_role('button', name='Choose ' + picture, exact=True)
    choice.focus()
    page.keyboard.press('Enter')
    assert rows(page) == []
    page.locator('#confirm-farm').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(page.locator('#grown-up-panel')).to_be_hidden()
    expect(page.locator('#valley')).to_be_visible()
    expect(page.get_by_role('button', name=next_action, exact=True)).to_be_focused()
    expect(keep_offer(page)).to_be_hidden()
    current = walking['state'](page)['hero']
    assert (current['x'], current['y']) == position
    kept = rows(page)
    assert len(kept) == 1
    return kept[0]


def sail_twice(page, lantern, pennant):
    boat = page.locator('#paper-boat')
    expect(boat).to_be_visible()
    text = page.locator('#day-text')
    for colour in (lantern, pennant):
        expect(text).to_contain_text(re.compile(colour, re.I))
    before = rows(page)
    previous = text.inner_text()
    boat.tap()
    expect(text).not_to_have_text(previous)
    previous = text.inner_text()
    boat.focus()
    page.keyboard.press('Enter')
    expect(text).not_to_have_text(previous)
    expect(boat).to_be_visible()
    assert rows(page) == before, 'playing the souvenir does not save or advance the day'


def read_note(page, lantern, pennant):
    tap(page, 'Open valley map')
    # A completed day returns to the Farm's paper stage; only a deliberate
    # replay reopens the note. The two remembered colours belong to this farm.
    tap(page, 'Read Rabbit’s note')
    sail_twice(page, lantern, pennant)
    tap(page, 'Keep walking')
    expect(page.locator('#valley')).to_be_hidden()


def kept_at_dusk(browser, origin):
    context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    farm['begin'](page, origin)
    farm['explore'](page)
    assert rows(page) == []
    make_day(page)
    assert rows(page) == [], 'a whole anonymous day must remain voluntary'
    cancelled_choices(page)
    kept = create_here(page, 'Sunflower', 'Sleep until morning')
    assert kept['progress']['day'] == {'phase': 'dusk', 'lantern': 'blue', 'pennant': 'coral'}
    # No detour, map operation or reload is needed after the confirmed create.
    tap(page, 'Sleep until morning')
    expect(page.get_by_role('button', name='Keep walking', exact=True)).to_be_visible()
    expect(keep_offer(page)).to_be_hidden()
    expect(page.locator('#grown-up-panel')).to_be_hidden()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    morning = rows(page)[0]
    assert morning['id'] == kept['id']
    assert morning['progress']['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}
    sail_twice(page, 'blue', 'coral')
    tap(page, 'Keep walking')
    expect(page.locator('#valley')).to_be_hidden()
    read_note(page, 'blue', 'coral')

    # Offline reload uses the normal farm picker and same saved day.
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    tap(page, 'Close grown-up panel')
    before = rows(page)
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    assert rows(page) == before
    read_note(page, 'blue', 'coral')
    # Replacements, not the previous pair, colour the next morning's miniature.
    make_day(page, 'Leaf', 'Blue')
    tap(page, 'Sleep until morning')
    sail_twice(page, 'leaf', 'blue')
    assert rows(page)[0]['progress']['day'] == {'phase': 'paper', 'lantern': 'leaf', 'pennant': 'blue'}
    tap(page, 'Keep walking')
    read_note(page, 'leaf', 'blue')

    # Keep both favourites for another night; neither choice is a journey.
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Keep the blue pennant', exact=True)).to_be_hidden()
    hero = walking['state'](page)['hero']
    tap(page, 'Keep the leaf lantern')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    assert walking['state'](page)['hero'] == hero
    assert rows(page)[0]['progress']['day'] == {'phase': 'cloth', 'lantern': 'leaf', 'pennant': 'blue'}
    expect(page.get_by_role('button', name='Keep the leaf lantern', exact=True)).to_be_hidden()
    before = rows(page)
    farm['reload_farm'](page, 'Sunflower')
    assert rows(page) == before, 'offline reload must preserve the keep without a new write'
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Keep the blue pennant', exact=True)).to_be_hidden()
    tap(page, 'Go to Brook mill')
    expect(page.get_by_role('button', name='Keep the leaf lantern', exact=True)).to_be_hidden()
    hero = walking['state'](page)['hero']
    tap(page, 'Keep the blue pennant')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    assert walking['state'](page)['hero'] == hero
    assert rows(page)[0]['progress']['day'] == {'phase': 'dusk', 'lantern': 'leaf', 'pennant': 'blue'}
    expect(page.get_by_role('button', name='Keep the blue pennant', exact=True)).to_be_hidden()
    expect(page.locator('#valley-title')).not_to_have_text('The last boat')
    tap(page, 'Watch the boat')
    tap(page, 'Sleep until morning')
    sail_twice(page, 'leaf', 'blue')
    tap(page, 'Keep walking')

    # A new paper choice replaces just the light; the old flag can still stay.
    tap(page, 'Open valley map')
    tap(page, 'Coral')
    expect(page.get_by_role('button', name='Keep the leaf lantern', exact=True)).to_be_hidden()
    expect(page.locator('#day-placements')).to_contain_text('leaf lantern')
    for label in ('Light the lantern', 'Go to Willowbank', 'Hang the lantern', 'Go to Brook mill'):
        tap(page, label)
    expect(page.locator('#day-placements')).to_contain_text('coral lantern')
    tap(page, 'Keep the blue pennant')
    tap(page, 'Watch the boat')
    tap(page, 'Sleep until morning')
    sail_twice(page, 'coral', 'blue')
    assert rows(page)[0]['progress']['day'] == {'phase': 'paper', 'lantern': 'coral', 'pennant': 'blue'}
    tap(page, 'Keep walking')
    read_note(page, 'coral', 'blue')
    assert len(rows(page)) == 1
    assert not errors, errors
    context.close()


def temporary_then_kept_morning(browser, origin):
    context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    make_day(page, 'Coral', 'Leaf')
    tap(page, 'Sleep until morning')
    expect(keep_offer(page)).to_be_visible()
    assert rows(page) == [], 'sleep does not create a farm'
    page.emulate_media(reduced_motion='no-preference')
    boat = page.locator('#paper-boat')
    start = boat.screenshot()
    boat.tap()
    expect(page.locator('#day-text')).to_contain_text('wins by a beak', timeout=7000)
    assert boat.screenshot() != start, 'sailing changes the painting'
    page.emulate_media(reduced_motion='reduce')
    tap(page, 'Keep walking')
    # Temporary progress ends on reload; there is no note or saved owner to infer.
    page.reload()
    farm['explore'](page)
    assert rows(page) == []
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Read Rabbit’s note', exact=True)).to_be_hidden()
    expect(keep_offer(page)).to_be_hidden()
    tap(page, 'Back to the path')
    make_day(page, 'Coral', 'Leaf')
    tap(page, 'Sleep until morning')
    cancelled_choices(page)
    kept = create_here(page, 'Bee', 'Keep walking')
    assert kept['progress']['day'] == {'phase': 'paper', 'lantern': 'coral', 'pennant': 'leaf'}
    sail_twice(page, 'coral', 'leaf')
    tap(page, 'Keep walking')
    expect(page.locator('#valley')).to_be_hidden()
    farm['reload_farm'](page, 'Bee')
    assert rows(page)[0]['id'] == kept['id']
    read_note(page, 'coral', 'leaf')
    assert len(rows(page)) == 1
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                kept_at_dusk(browser, origin)
                temporary_then_kept_morning(browser, origin)
                print('Morning: anonymous day, voluntary dusk/morning saves, cancel/Escape, same-visit ownership, immediate sleep, repeatable note and remembered colours offline passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
