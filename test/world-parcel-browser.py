"""Follow Pip’s parcel from a guest repair, then keep the whole visit on Page 1."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, walk, tap, action = (book[key] for key in ('farm', 'walking', 'tap', 'story_action'))
reach = farm['reach']


def barn_first(page):
    # Read the pot before meeting Pip. No leak scene has explained his paper.
    reach(page, 360, 408, 'Open the cauldron')
    tap(page, 'Close cauldron')
    reach(page, 312, 312, 'Pick a moonpetal')
    reach(page, 456, 408, 'Pick an acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    reach(page, 360, 408, 'Open the cauldron')
    for label in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway', 'Pour', 'Stir', 'Carry the potion'):
        tap(page, label)
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.locator('#pip-leak')).to_be_hidden()
    for label in ('Offer potion', 'Colour 4', 'Finish repair'):
        tap(page, label)
    expect(page.locator('#pip-thanks')).to_contain_text(re.compile('lantern paper', re.I))
    parcel = page.locator('#pip-story')
    expect(parcel).to_have_accessible_name('Pip’s parcel')
    parcel.tap()
    action(page, 'Morning at the farm')
    action(page, 'Read the label')
    page.keyboard.press('Escape')
    expect(parcel).to_be_focused()
    expect(page.locator('#barn-reveal')).to_be_visible()
    expect(page.get_by_role('button', name='Make a lantern with Pip')).to_be_visible()
    parcel.press('Enter')
    for label in ('Morning at the farm', 'Read the label', 'Keep it safe'):
        action(page, label)
    book['close_story'](page)
    expect(parcel).to_have_accessible_name('Pip’s pages')
    parcel.tap()
    expect(page.locator('#keeper-copy')).to_contain_text('bakery windowsill')
    action(page, 'Welcome-back supper')
    action(page, 'Serve supper')
    expect(page.locator('#counter')).to_be_visible()
    expect(page.locator('#barn-request')).to_be_hidden()
    for number in range(1, 7):
        tap(page, 'Fill all plates')
        page.locator('#counter-go').tap()
        expect(page.locator('#supper-tables [data-state=served]')).to_have_count(number)
        page.locator('#counter-next').tap()
    action(page, 'Follow Dot')
    action(page, 'Read the old map')
    expect(page.locator('#keeper-chapter')).to_contain_text('Page 1')


def keep_page(page, other):
    original = page.viewport_size
    page.set_viewport_size({'width': 390, 'height': 740})
    offer = page.locator('#keeper-buttons').get_by_role('button', name='Keep this farm', exact=True)
    longer = page.locator('#keeper-readings').get_by_role('button', name='Longer', exact=True)
    orchard = page.locator('#keeper-orchard')
    longer.tap()
    orchard.tap()
    words = page.locator('#keeper-words details')
    summary = words.locator('summary')
    # Start at the lower edge. Playwright would otherwise centre the tap for us.
    summary.evaluate("s => s.scrollIntoView({block: 'end'})")
    summary.tap()
    expect(words.locator('p:visible')).to_have_count(2)
    expect(words).to_be_in_viewport(ratio=1)
    here = walk['position'](page)
    offer.tap()
    tap(page, 'Choose Bee')
    page.keyboard.press('Escape')
    expect(offer).to_be_focused()
    expect(longer).to_have_attribute('aria-pressed', 'true')
    expect(orchard).to_have_attribute('aria-pressed', 'true')
    expect(words).to_have_js_property('open', True)
    expect(words).to_be_in_viewport(ratio=1)
    assert farm['get_farms'](page) == [other]
    page.set_viewport_size(original)

    offer.press('Enter')
    tap(page, 'Choose Bee')
    assert farm['get_farms'](page) == [other], 'only confirmation should keep the visit'
    tap(page, 'Create farm')
    kept = book['row'](page, '1')
    expect(offer).to_be_hidden()
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    assert walk['position'](page) == here
    progress = kept['progress']
    assert progress['story'] == {'parcel': True, 'tables': 6, 'page': True, 'reading': 'longer'}
    assert progress['supper'] == {'guests': 4, 'bites': 3}
    assert progress['places']['barn']['colour'] == 3 and progress['job'] == 'shopA'
    assert progress['picked'] == ['petal-farm', 'acorn-path', 'petal-path']
    assert progress['bag'] == {'petal': 0, 'acorn': 0} and not progress['potion']
    assert not progress.get('day')

    tap(page, 'Water-stained original · story')
    updated = book['row'](page, '1')
    assert updated['id'] == kept['id']
    assert updated['progress'] == {**progress, 'story': {**progress['story'], 'reading': 'original'}}
    action(page, 'Put the map away')
    expect(page.locator('#barn-request')).to_be_hidden()
    book['back_to_path'](page)
    expect(page.get_by_role('dialog')).to_have_count(0)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    book['open_story'](page)
    expect(page.locator('#keeper-copy')).to_contain_text('one of them me')
    expect(offer).to_be_hidden()
    rows = book['records'](page)
    assert len(rows) == 2 and other in rows and updated in rows


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')
                other = book['row'](page)
                farm['panel'](page)
                tap(page, 'Choose a farm')
                farm['explore'](page)
                barn_first(page)
                keep_page(page, other)
                assert not errors, errors
                print('Parcel: guest repair, barn return, supper, Page 1 cancellation, keep and offline reading passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
