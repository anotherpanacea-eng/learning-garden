"""A photograph and a witness call for different edits. Neither editor writes to the farm."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']


def check_layout(page, dialog):
    for width, height in ((820, 1180), (320, 568)):
        page.set_viewport_size(dict(width=width, height=height))
        assert page.locator(dialog).evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('.headline :is(button,summary):visible').evaluate_all(
            'controls => controls.every(c => c.offsetWidth >= 44 && c.offsetHeight >= 44)')


def play(page, origin):
    desk = page.locator('.headline')
    proof = desk.locator('.headline-proof')
    reply = desk.get_by_role('status')

    def swap(slot, word):
        desk.locator(f'[data-{slot}="{word}"]').tap()

    def check(text):
        desk.get_by_role('button', name='Check my draft').press('Enter')
        expect(reply).to_contain_text(text)
        expect(reply).to_be_in_viewport(ratio=1)

    def paris():
        tap(page, 'Open valley map')
        tap(page, 'Travel to Paris archive')

    def open_draft():
        page.locator('.headline > summary').press('Enter')
        expect(desk.locator('[aria-pressed=true][data-reading]')).to_have_count(1)

    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=35000)
    tap(page, 'Close grown-up panel')

    # First contact at the project table. No Paris chapter history required.
    paris()
    page.locator('#a5-open').tap()
    page.locator('[data-a5-path=gazette]').tap()
    open_draft()
    expect(proof).to_contain_text('No reeds')
    swap('lead', 'hold')
    check('Hold the story')
    expect(page.locator('#a5-made')).to_have_count(0)
    page.locator('#a5-close').tap()
    page.locator('#a4-open-gazette').tap()
    open_draft()
    swap('detail', 'boards')
    expect(page.locator('#a4-offer')).to_have_count(0)
    page.locator('#a4-close').tap()
    first['back_to_path'](page)

    meeting = {'started': True, 'page': True}
    opening['seed'](page, {
        '0': {'reading': 'short', 'acts': {'IV': meeting}},
        '1': {'page': True, 'celebrated': True, 'reading': 'original', 'acts': {
            'IV': {**meeting, 'offers': ['account', 'orchard'], 'plan': 'wall', 'ended': True},
            'V': {'started': True, 'page': True}}},
    })
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    paris()
    page.locator('#a4-open-gazette').tap()
    page.locator('#a4-photo').evaluate('photo => photo.decode()')
    open_draft()
    expect(desk.locator('[data-reading=short]')).to_have_attribute('aria-pressed', 'true')
    swap('detail', 'boats')
    check('one moment')
    swap('lead', 'guess')
    check('possible guess')
    swap('reading', 'full')
    desk.locator('details summary').press('Enter')
    check_layout(page, '#act-four')
    expect(proof).to_contain_text('might have rained')
    expect(reply).to_contain_text('possible guess')
    swap('lead', 'ask')
    expect(reply).to_be_empty()
    check('Print the question')
    swap('claim', 'detail')
    check('Look again')
    swap('lead', 'show')
    expect(proof).to_contain_text('boats beside buildings')
    check('Ready for print')
    swap('detail', 'boards')
    expect(proof).to_contain_text('wooden railing')
    check('Ready for print')
    expect(page.locator('#a4-offer')).to_be_disabled()
    for detail in ('boats', 'boards'):
        page.locator(f'[data-a4-strip={detail}]').tap()
    page.locator('#a4-hang').tap()
    expect(page.locator('#a4-offer')).to_be_enabled()
    assert first['records'](page) == before
    page.locator('#a4-close').tap()
    first['back_to_path'](page)

    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    paris()
    page.locator('#a4-open-gazette').tap()
    open_draft()
    expect(desk.locator('[data-reading=full]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#a4-close').tap()
    first['back_to_path'](page)
    first['open_story'](page)
    page.locator('#page-act5').tap()
    page.locator('[data-a5-path=gazette]').tap()
    expect(page.locator('#a5-save')).to_have_text('Farm saved.')
    page.locator('#a5-ask').tap()
    before = first['records'](page)
    open_draft()
    expect(desk.locator('[data-reading=full]')).to_have_attribute('aria-pressed', 'true')
    check('opposite')
    swap('lead', 'keeper')
    check('word “no”')
    desk.locator('details summary').tap()
    swap('reading', 'short')
    check_layout(page, '#act-five')
    expect(proof).to_contain_text('keeper says no reeds')
    expect(reply).to_contain_text('word “no”')
    swap('claim', 'past')
    check('another witness to check it')
    swap('lead', 'hold')
    expect(proof).to_contain_text('Did any reeds')
    check('Hold the story')
    swap('lead', 'plain')
    check('one report')
    assert first['records'](page) == before
    page.locator('#a5-back').tap()
    page.locator('[data-a5-path=gazette]').tap()
    page.locator('#a5-ask').tap()
    open_draft()
    expect(proof).to_contain_text('No reeds')
    expect(reply).to_be_empty()
    page.locator('#a5-made').tap()
    expect(page.locator('#a5-change-kept')).to_be_visible()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(6000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
            print('Gazette: photo edits, skipped visit, witness correction, unchanged offers and offline projects passed.')
