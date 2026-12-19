"""Act IV: only the supplied trays and a factual label can be offered."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']


def fits(page):
    for width, height in ((820, 1180), (390, 844), (320, 568)):
        page.set_viewport_size({'width': width, 'height': height})
        assert page.locator('#act-four').evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('#act-four :is(button,summary):visible').evaluate_all(
            'xs => xs.every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)')


def evidence(page, origin):
    el = lambda part: page.locator('#a4-' + part)
    offer = el('offer')
    farm['begin'](page, origin)
    farm['explore'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Old marsh')
    el('open-orchard').tap()
    expect(el('nuria')).not_to_contain_text('seed bundles')
    expect(offer).to_have_count(0)
    el('close').tap()

    opening['seed'](page, {'0': {'acts': {
        'III': {'started': True, 'ended': True, 'page': True, 'offers': ['seeds', 'market', 'route']},
        'IV': {'started': True, 'page': True}}}})
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Old marsh')
    el('open-orchard').tap()
    expect(el('nuria')).to_contain_text('seed bundles')
    el('full summary').tap()
    for guess in ('different', 'same'):
        el('full-' + guess).press('Enter')
        expect(el('full-note')).to_contain_text('spills 6')
    el('notes summary').tap()
    groups = el('notes').get_by_role('group')
    for group in groups.all():
        group.get_by_role('button', name='Saw').tap()
    groups.nth(1).get_by_role('button', name='Guessed').tap()
    expect(el('notes')).to_contain_text('what grew there')
    fits(page)
    for _ in range(4):
        el('drop').press('Enter')
    el('example summary').press('Enter')
    expect(el('bare')).to_contain_text('1 ran off')
    expect(el('sponge')).to_contain_text('0 ran off')
    expect(offer).to_be_disabled()
    el('rain').tap()
    expect(el('bare')).to_contain_text('3 empty')
    expect(el('bare')).to_contain_text('3 ran off')
    expect(el('sponge')).to_contain_text('0 empty')
    expect(offer).to_be_enabled()
    el('close').tap()

    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    el('open-gazette').tap()
    el('photo').evaluate('img => img.decode()')
    strip = lambda name: page.locator(f'[data-a4-strip="{name}"]')
    strip('boats').tap()
    el('example summary').press('Enter')
    fits(page)
    for guess in ('dry', 'week'):
        strip(guess).tap()
        el('hang').press('Enter')
        expect(offer).to_be_disabled()
        expect(strip('boats')).to_have_attribute('aria-pressed', 'true')
        strip(guess).tap()
    strip('boards').tap()
    el('hang').press('Enter')
    expect(el('label')).to_have_text('Paris, 1910 · Boats sit beside buildings. Wooden boards cross on the left.')
    expect(offer).to_be_enabled()
    assert first['records'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    opts = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **opts) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce')
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            evidence(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
            print('Act IV evidence, separate examples, revisions and no automatic offers passed.')
