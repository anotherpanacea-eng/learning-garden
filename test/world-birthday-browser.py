"""Visit Ember's party without serving a plate; keep a blank idea and return offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = first['farm']
walking = first['walking']
tap, row, records = first['tap'], first['row'], first['records']


def amounts(page, cloud, star):
    expect(page.locator('#birthday-cloud-ml')).to_have_text(f'{cloud} mL')
    expect(page.locator('#birthday-star-ml')).to_have_text(f'{star} mL')


def close_party(page, opener):
    page.locator('#birthday-close').tap()
    expect(page.locator('#birthday')).to_be_hidden()
    expect(page.locator('#' + opener)).to_be_focused()


def free_party(page):
    before = records(page)
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    tap(page, 'Serve Ember')
    # Opening the detour must preserve an unfinished plate, not serve it.
    page.get_by_role('button', name='Scoop one', exact=True).tap()
    plate = page.locator('#counter-spots button').first
    plate.tap()
    expect(plate).to_have_accessible_name('Plate 1, 1 puff')
    page.locator('#birthday-open').tap()
    expect(page.locator('#birthday')).to_be_visible()
    expect(page.locator('#birthday-share')).to_be_hidden()
    expect(page.locator('#birthday-guests button[value="4"]')).to_have_attribute('aria-pressed', 'true')
    amounts(page, 0, 0)
    page.locator('#birthday-jump').press('Enter')
    expect(page.locator('#birthday-cloud')).to_be_focused()
    expect(page.locator('#birthday-cloud')).to_be_in_viewport(ratio=.98)
    expect(page.locator('#birthday-portions')).to_be_in_viewport(ratio=.98)
    # The joke and the knots never wait for a fitting tray.
    page.locator('#birthday-bell').tap()
    expect(page.locator('#birthday-words')).to_contain_text('flame')
    page.locator('#birthday-wish').tap()
    expect(page.locator('#birthday-words')).not_to_be_empty()
    page.locator('#birthday-story').tap()
    expect(page.locator('#birthday-tale')).to_be_visible()
    expect(page.locator('#birthday-tale')).to_contain_text('grandmother')
    page.locator('#birthday-gold').press('Enter')
    expect(page.locator('#birthday-gold')).to_have_attribute('aria-pressed', 'true')
    page.locator('#birthday-blue').tap()
    expect(page.locator('#birthday-blue')).to_have_attribute('aria-pressed', 'true')
    sound = page.locator('#birthday-sound')
    muted = sound.get_attribute('aria-pressed')
    sound.tap()
    expect(sound).to_have_attribute('aria-pressed', 'false' if muted == 'true' else 'true')
    sound.tap()

    # Change the party around a real unfinished draft; no contents disappear.
    for _ in range(3):
        page.locator('#birthday-cloud').tap()
    for _ in range(5):
        page.locator('#birthday-star').tap()
    amounts(page, 150, 250)
    for guests in (2, 6, 4):
        page.locator(f'#birthday-guests button[value="{guests}"]').tap()
        amounts(page, 150, 250)
    page.locator('#birthday-check').tap()
    expect(page.locator('#birthday-reply')).to_have_attribute('data-state', 'adjust')
    expect(page.locator('#birthday-reply')).not_to_be_empty()

    # Every example step remains explicit; returning restores the live draft.
    page.locator('#birthday-help').tap()
    expect(page.locator('#birthday-example')).to_be_visible()
    example_steps(page)
    page.locator('#birthday-back').tap()
    expect(page.locator('#birthday-example')).to_be_hidden()
    amounts(page, 150, 250)
    expect(page.locator('#birthday-guests button[value="4"]')).to_have_attribute('aria-pressed', 'true')

    # One successful whole-batch relationship, followed by an editable result.
    page.locator('#birthday-empty').tap()
    page.locator('#birthday-add').tap()
    page.locator('#birthday-add').tap()
    amounts(page, 200, 300)
    page.locator('#birthday-check').tap()
    expect(page.locator('#birthday-reply')).to_have_attribute('data-state', 'match')
    page.locator('#birthday-less-star').press('Enter')
    amounts(page, 200, 250)
    expect(page.locator('#birthday-reply')).not_to_have_attribute('data-state', 'match')
    cloud, less = page.locator('#birthday-cloud'), page.locator('#birthday-less-cloud')
    for _ in range(6):
        cloud.press('Enter')
    amounts(page, 500, 250)
    expect(less).to_be_focused()
    page.locator('#birthday-add').tap()
    expect(page.locator('#birthday-reply')).to_contain_text('nothing went in')
    amounts(page, 500, 250)
    for _ in range(10):
        less.press('Enter')
    amounts(page, 0, 250)
    expect(cloud).to_be_focused()
    page.locator('#birthday-empty').press('Enter')
    amounts(page, 0, 0)
    expect(cloud).to_be_focused()
    assert records(page) == before, 'play, checks and worked help do not offer an idea'
    close_party(page, 'birthday-open')
    expect(plate).to_have_accessible_name('Plate 1, 1 puff')
    expect(page.locator('#counter-spots button').nth(1)).to_have_accessible_name('Plate 2, 0 puffs')
    assert records(page) == before, 'the birthday never serves or clears a supper table'
    page.locator('#counter-close').tap()
    first['back_to_path'](page)


def example_steps(page):
    # The separate example starts empty, builds one complete batch, then
    # contrasts equal additions with copying both portions of a second batch.
    amounts(page, 0, 0)
    for cloud, star in ((50, 0), (100, 0), (100, 50), (100, 100),
                        (100, 150), (200, 250), (200, 300)):
        page.locator('#birthday-next').tap()
        amounts(page, cloud, star)
        expect(page.locator('#birthday-step')).not_to_be_empty()


def page_offer(page, context):
    # Reach the page through the real parcel and welcome-back supper helpers.
    first['parcel_first'](page)
    saved = row(page)
    page.locator('#page-birthday').tap()
    amounts(page, 0, 0)
    page.locator('#birthday-check').tap()
    expect(page.locator('#birthday-reply')).to_have_attribute('data-state', 'adjust')
    page.locator('#birthday-share').tap()
    expected = {**saved['progress'], 'story': {**saved['progress']['story'], 'birthday': True}}
    assert row(page)['progress'] == expected, 'even an empty tray may be explicitly offered'
    expect(page.locator('#birthday-kept')).to_be_visible()
    close_party(page, 'page-birthday')
    first['close_story'](page)
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page)
    page.locator('#page-birthday').tap()
    expect(page.locator('#birthday-kept')).to_be_visible()
    amounts(page, 0, 0)  # The portable idea is a boolean, not a saved tray.
    page.locator('#birthday-wish').tap()
    assert row(page)['progress'] == expected
    close_party(page, 'page-birthday')
    first['close_story'](page)
    context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=20000)
                farm['create'](page, 'Sunflower')
                free_party(page)
                page_offer(page, context)
                assert not errors, errors
                context.close()
                print('Birthday: unfinished café plate, open play, preserved draft/help, editable tray, explicit blank idea and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
