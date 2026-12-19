"""Compare fictional records alongside the ledger and the Gazette, without making an offer."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

study = runpy.run_path(str(Path(__file__).with_name('world-marsh-ledger-browser.py')))
first, farm, tap = study['first'], study['farm'], study['tap']


def reveal(page, selector):
    file = page.locator(selector)
    file.locator(':scope > summary').press('Enter')
    return file


def account(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#a4-open-account').tap()
    return reveal(page, '#crate-file')


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    # Visit the transfer first, and investigate without filing the two opening cards.
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a5-open').tap()
    page.locator('[data-a5-path=gazette]').tap()
    cast = reveal(page, '#crate-cast')
    cast.locator('[data-file-card=usher]').select_option('finish')
    cast.locator('[data-file-card=list]').select_option('start')
    cast.locator('[data-first-check]').tap()
    expect(cast.locator('[data-first-note]')).to_contain_text('Matching numbers')
    cast.locator('[data-third-card] summary').tap()
    cast.locator('[data-pair-card=artist]').tap()
    cast.locator('[data-pair-card=list]').tap()
    expect(cast.locator('[data-pair-note]')).to_contain_text('rehearsal')
    cast.locator('[data-pair-card=list]').tap()
    cast.locator('[data-pair-card=usher]').press('Enter')
    expect(cast.locator('[data-pair-note]')).to_contain_text('same bell')
    cast.locator('[data-ask=hall]').tap()
    expect(cast.locator('.crate-next [role=status]')).to_contain_text('audience')
    cast.locator('[data-ask=stage]').tap()
    expect(cast.locator('.crate-next [role=status]')).to_contain_text('stage manager')
    study['fits'](page, cast)
    study['close'](page)

    study['opening']['seed'](page, {'0': {'reading': 'original', 'page': True, 'celebrated': True, 'acts': {
        'III': {'started': True, 'ended': True, 'page': True, 'offers': ['seeds', 'market', 'route']},
        'IV': {'started': True, 'page': True}}},
        '1': {'page': True}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    before = first['records'](page)
    file = account(page)
    quay = file.locator('[data-file-card=quay]')
    # WebKit checks native select visibility before scrolling a newly opened fold.
    quay.evaluate("el => el.scrollIntoView({block: 'center'})")
    quay.select_option('finish')
    file.locator('[data-file-card=diary]').select_option('finish')
    file.locator('[data-first-check]').tap()
    expect(file.locator('[data-first-note]')).to_contain_text('Quay tally')
    quay.select_option('start')
    expect(file.locator('[data-first-note]')).to_be_empty()
    file.locator('[data-first-check]').press('Enter')
    expect(file.locator('[data-first-note]')).to_contain_text('could still')
    file.locator('[data-third-card] summary').tap()
    file.locator('[data-file-card=book]').select_option('finish')
    file.locator('[data-pair-card=book]').tap()
    file.locator('[data-pair-card=quay]').tap()
    expect(file.locator('[data-pair-note]')).to_contain_text('Both say two')
    file.locator('[data-pair-card=quay]').tap()
    file.locator('[data-pair-card=diary]').tap()
    expect(file.locator('[data-pair-note]')).to_contain_text('same delivery')
    file.locator('[data-clipping] summary').tap()
    expect(file.locator('[data-copy]')).to_be_hidden()
    file.locator('[data-flip]').press('Enter')
    file.locator('[data-new]').tap()
    expect(file.locator('[data-copy-note]')).to_contain_text('read the diary')
    file.locator('[data-copy]').tap()
    expect(file.locator('[data-copy-note]')).to_contain_text('printed twice')
    for choice, clue in [('exact', 'other diary'), ('wait', 'uncertain'), ('quay', 'arrival count'), ('slip', 'trip number')]:
        file.locator('[data-choice=' + choice + ']').tap()
        expect(file.locator('[data-choice-note]')).to_contain_text(clue)
    for i, clue in [(0, 'different delivery'), (2, 'bakery'), (3, 'bags'), (1, 'signer')]:
        file.locator('[data-pick-slip]').select_option(str(i))
        expect(file.locator('[data-slip-note]')).to_contain_text(clue)
    file.locator('[data-spare-diary] > summary').press('Enter')
    file.locator('[data-swimmer]').press('Enter')
    expect(file.locator('[data-spare-note]')).to_contain_text('guess')
    file.locator('[data-event]').press('Enter')
    expect(file.locator('[data-spare-note]')).to_contain_text('two get off')
    file.locator('[data-spare-diary] details summary').press('Enter')
    file.locator('[data-crate-words]').press('Space')
    expect(quay).to_have_value('start')
    expect(file.locator('[data-pair-card=book]')).to_have_attribute('aria-pressed', 'true')
    expect(file.locator('[data-pair-note]')).to_contain_text('same delivery')
    expect(file.locator('[data-slip-note]')).to_contain_text('signer')
    study['fits'](page, file)
    expect(page.locator('#a4-offer')).to_be_disabled()
    study['close'](page)
    expect(account(page).locator('[data-file-card=quay]')).to_have_value('')
    study['close'](page)
    assert first['records'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(12000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Temporary cast, offline delivery, independent records, responsive controls and unchanged farms passed.')
