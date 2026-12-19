"""Play Pip's two tabletop questions without publishing a label or choosing a route."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

end = runpy.run_path(str(Path(__file__).with_name('world-act-six-browser.py')))
first, farm, opening, tap = (end[k] for k in ('first', 'farm', 'opening', 'tap'))


def reveal(page, selector):
    details = page.locator(selector)
    if not details.evaluate('d => d.open'):
        details.locator(':scope > summary').press('Enter')
    expect(details.locator('.deck-bench')).to_be_visible()
    for size in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(zip(('width', 'height'), size)))
        assert details.evaluate('d => d.scrollWidth <= d.clientWidth && d.closest("dialog").scrollWidth <= d.closest("dialog").clientWidth')
        assert details.locator(':is(button,summary,select):visible').evaluate_all(
            'buttons => buttons.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')
    return details


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a4-open-gazette').tap()
    page.locator('[data-a4-strip=boats]').tap()
    bench = reveal(page, '#bridge-test')
    pine = bench.locator('[data-sample=pine]')
    reed = bench.locator('[data-sample=reed]')
    bench.locator('[data-span="2"]').tap()
    expect(reed.locator('[data-add]')).to_be_disabled()
    expect(reed.locator('[data-card]')).to_have_text('—')
    bench.locator('[data-buy=reed]').tap()
    expect(bench.locator('[data-verdict]')).to_contain_text('gaps differ')
    bench.locator('[data-span="4"]').press('Enter')
    for strip, last in [(reed, 3), (pine, 4)]:
        for _ in range(last):
            strip.locator('[data-add]').press('Enter')
        expect(strip.locator('[data-test]')).to_contain_text(f'{last} held')
        name = strip.get_attribute('data-sample')
        strip.get_by_role('button', name='Add one to ' + name, exact=True).tap()
        expect(strip.locator('[data-test]')).to_contain_text(f'{last + 1} made it sag')
        mark = strip.get_by_role('button', name='Mark last held, ' + name, exact=True)
        expect(mark).to_be_disabled()
        expect(strip.locator('[data-card]')).to_have_text('—')
        strip.get_by_role('button', name='Take one off ' + name, exact=True).tap()
        mark.tap()
        expect(strip.locator('[data-card]')).to_contain_text(str(last))
    example = bench.get_by_text('Show me on paper', exact=True)
    example.press('Enter')
    expect(bench.locator('.deck-paper svg')).to_be_visible()
    example.press('Enter')
    expect(example).to_be_focused()
    bench.locator('[data-words]').tap()
    bench.locator('[data-dots]').tap()
    expect(reed.locator('[data-test]')).to_contain_text('3 counters')
    expect(pine.locator('[data-card]')).to_contain_text('4')
    for case, strip, result in [(0, 'pine', 'only has 4'), (0, 'reed', 'Reed holds 3'),
                                (1, 'pine', 'Both strips'), (1, 'reed', 'Both strips'),
                                (2, 'reed', 'sag'), (2, 'pine', 'Pine holds 4')]:
        bench.locator('[data-order]').select_option(index=case)
        bench.locator('[data-buy=' + strip + ']').press('Enter')
        expect(bench.locator('[data-verdict]')).to_contain_text(result)
    expect(page.locator('[data-a4-strip=boats]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#a4-close').tap()

    opening['seed'](page, {'0': end['bound']('sponge'), '1': end['bound']('wall')})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    first['open_story'](page)
    page.locator('#page-act5').tap()
    page.locator('#a5-next').press('Enter')
    page.locator('#a6-routes').tap()
    page.locator('#a6-way-bridge-road').tap()
    before = first['records'](page)
    trips = reveal(page, '#bridge-trips')
    for cargo in [4, 1, 3, 0, 2]:
        trips.locator('[data-cargo]').select_option(str(cargo))
        trips.locator('[data-cross]').tap()
        expect(trips.locator('[data-trip-note]')).to_contain_text('sags' if cargo in (0, 4) else 'Both loads')
    trips.locator('[data-reed]').select_option('load')
    trips.locator('[data-pine]').select_option('works')
    trips.locator('[data-limit]').tap()
    expect(trips.locator('[data-reason]')).to_contain_text('tokens')
    trips.locator('[data-pine]').select_option('price')
    trips.locator('[data-limit]').tap()
    expect(trips.locator('[data-reason]')).to_contain_text('Neither fits')
    expect(page.locator('#a6-way-bridge-road')).to_have_attribute('aria-pressed', 'true')
    page.locator('#a6-close').tap()
    assert first['records'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                page.set_default_timeout(12000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Deck test, competing choices, offline crossings, help and farm isolation passed.')
        finally:
            server.shutdown()
