"""Draw from Dot's bag, then challenge Pip's story at the Gazette."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
market = runpy.run_path(str(Path(__file__).with_name('world-market-rate-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']


def fits(page, section):
    for width, height in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert section.evaluate("""el => [el, el.closest('dialog')].every(x => x.scrollWidth <= x.clientWidth)""")
        small = section.locator(':is(button, summary, select):visible').evaluate_all(
            'xs => xs.filter(x => x.offsetWidth < 44 || x.offsetHeight < 44).map(x => x.outerHTML)')
        assert not small, (width, small)


def report(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a4-open-gazette').tap()
    log = page.locator('#wind-log')
    log.locator(':scope > summary').press('Enter')
    expect(log.locator("fieldset")).to_have_count(2)
    race, inventory = log.locator('fieldset').all()
    expect(inventory).to_be_hidden()
    race.get_by_role('button', name='Yes').tap()
    expect(race.get_by_role('status')).to_contain_text('could')
    race.get_by_role('button', name='No').press('Enter')
    expect(race.get_by_role('status')).to_contain_text('only know')
    log.locator('.wind-files summary').tap()
    inventory.get_by_role('button', name='No').tap()
    expect(inventory.get_by_role('status')).to_contain_text('four')
    inventory.get_by_role('button', name='Yes').tap()
    expect(inventory.get_by_role('status')).to_contain_text('no Breeze')
    log.locator('.wind-long').tap()
    expect(race.get_by_role('button', name='No')).to_have_attribute('aria-pressed', 'true')
    fits(page, log.locator('.wind-study'))
    page.locator('#a4-close').tap()
    first['back_to_path'](page)


def draw_four(study, values):
    # Supply four deterministic quarter-interval samples for this single
    # synchronous click. Do not affect Phaser or the rest of the visit.
    study.locator('[data-draw="4"]').evaluate("""(button, values) => {
      const random = Math.random;
      try {
        Math.random = () => values.shift();
        button.click();
        if (values.length) throw Error('Expected four draws');
      } finally { Math.random = random; }
    }""", values)
    expect(study.locator('li')).to_have_count(4)


def sail(page):
    market['ferry'](page)
    page.locator('#wind-open').tap()
    study = page.locator('#workshop .wind-study')
    tiles = study.locator('.wind-grid button')
    expect(tiles).to_have_count(4)
    total = study.locator('.wind-total')
    for tile, finish in zip(tiles.all(), ['Duckling wins', 'tie', 'tie', 'boat wins']):
        tile.tap()
        expect(study.locator('.wind-preview')).to_contain_text(finish)
    expect(total).to_contain_text('0 races')
    draw_four(study, [0, 0, 0, 0])
    expect(total).to_contain_text('Duckling 4')
    first_log = study.locator('.wind-log').inner_text()
    study.locator('.wind-change > summary').press('Enter')
    study.locator('[name=wind]').select_option('3')
    study.locator('[data-swap]').tap()
    result = study.locator('.wind-change [role=status]')
    expect(result).to_contain_text('same chance')
    study.locator('[name=slot]').select_option('1')
    study.locator('[data-swap]').tap()
    expect(result).to_contain_text('win is more likely')
    expect(total).to_contain_text('0 races')
    draw_four(study, [.1, .3, .6, .8])
    expect(total).to_contain_text('Ties 1')
    expect(total).to_contain_text('Boat 2')
    assert study.locator('li small').all_text_contents() == ['Duckling', 'Boat', 'Tie', 'Boat']
    expected = study.locator('.wind-log').inner_text()
    study.locator('.wind-pics').tap()
    study.locator('.wind-long').tap()
    example = study.locator('details > summary').last
    example.tap()
    example.tap()
    expect(example).to_be_focused()
    expect(study.locator('[name=slot]')).to_have_value('1')
    assert study.locator('.wind-log').inner_text() == expected
    fits(page, study)
    study.locator('[data-reset]').tap()
    assert study.locator('.wind-log').inner_text() == first_log
    study.locator('[data-swap]').tap()
    assert study.locator('.wind-log').inner_text() == expected
    study.locator('[data-draw="1"]').press('Enter')
    expect(total).to_contain_text('5 races')
    expect(study.locator('li')).to_have_count(4)
    page.locator('#workshop-close').tap()
    page.locator('#wind-open').tap()
    expect(total).to_contain_text('0 races')
    page.locator('#workshop-close').tap()
    first['back_to_path'](page)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    # A skipped morning race or earlier story chapter must not lock the evidence.
    report(page)
    assert not farm['get_farms'](page)
    opening['seed'](page, {'0': {'reading': 'short', 'acts': {'IV': {'started': True, 'page': True}}}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    before = first['records'](page)
    sail(page)
    report(page)
    assert first['records'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(8000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Wind bag: preview, replacement, retained tallies, log and inventory, offline and saves passed.')
