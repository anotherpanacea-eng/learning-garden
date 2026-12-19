"""Debug two deliveries and compare printed seed rules without touching the farm."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
farm, first = opening['farm'], opening['story']
tap = farm['tap']


def fits(page, box):
    for width, height in [(820, 1180), (320, 568)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert box.evaluate('''b => [b, b.closest('dialog')].every(el => el.scrollWidth <= el.clientWidth)''')
        assert box.locator('button:visible, summary:visible, select:visible').evaluate_all(
            'xs => xs.every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)')


def visit(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    def travel(place):
        tap(page, 'Open valley map')
        tap(page, 'Travel to ' + place)

    def button(box, name):
        return box.get_by_role('button', name=name, exact=True)

    # Direct entry without previous work. No answer is available before a choice.
    travel('Farm')
    page.locator('#debug-open').tap()
    bench = page.locator('#workshop .debug-lab')
    message = bench.get_by_role('status')
    button(bench, 'Test both rows').tap()
    expect(button(bench, 'Run both')).to_be_disabled()
    for stop, result in [(2, 'B · Bear gets it'), (1, 'A · Bear gets it'), (4, 'Both miss')]:
        button(bench, f'Parcel at {stop}').tap()
        expect(message).to_be_empty()
        button(bench, 'Run both').press('Enter')
        expect(message).to_contain_text(result)
    fits(page, bench)
    page.locator('#workshop-close').tap()
    expect(page.locator('#debug-open')).to_be_focused()
    first['back_to_path'](page)

    opening['seed'](page, {'0': {'cards': ['turn', 'forward']}, '1': {'reading': 'original'}})
    saved = farm['get_farms'](page)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    travel('Farm')
    page.locator('#debug-open').tap()
    picks = bench.locator('select:visible')
    picks.select_option(label='With Bear')
    button(bench, 'Step').press('Enter')
    expect(message).to_contain_text('Empty paws')
    expect(bench.locator('.debug-caption:visible')).to_contain_text('Parcel at 1')
    bench.get_by_text('Show me a spare rail', exact=True).tap()
    demo = bench.locator('details[open]').last
    for label in ('Turn', 'Forward', 'Give'):
        button(demo, label).tap()
    expect(demo.locator('.debug-caption')).to_contain_text('Parcel with Bear')
    bench.get_by_text('Show me a spare rail', exact=True).tap()
    bench.get_by_role('checkbox').tap()
    expect(message).to_contain_text('Empty paws')
    expect(picks).to_have_value('With Bear')
    button(bench, 'Card 1, Pick up').press('Enter')
    button(bench, 'Card 2, Forward').tap()
    expect(button(bench, 'Card 2, Pick up')).to_be_focused()
    picks.select_option(label='Still at 1')
    button(bench, 'Run').tap()
    expect(message).to_contain_text('Delivered!')
    expect(message).to_contain_text('Your guess · Still at 1. End · With Bear.')
    bench.get_by_text('Add a card · up to eight', exact=True).tap()
    turn = button(bench, 'Turn')
    for _ in range(4):
        turn.tap()
    expect(turn).to_be_disabled()
    button(bench, 'Run').tap()
    expect(message).to_contain_text('Delivered!')
    fits(page, bench)
    page.keyboard.press('Escape')
    expect(bench).to_be_hidden()
    first['back_to_path'](page)
    assert farm['get_farms'](page) == saved

    farm['reload_farm'](page, 'Bee')
    travel('Old marsh')
    page.locator('#act3-seeds-open').tap()
    page.locator('#seed-debug > summary').press('Enter')
    seeds = page.locator('#seed-debug .debug-lab')
    test = button(seeds, 'Test this packet')
    result = seeds.get_by_role('status')
    for rule, packet, line in [('Color or water', 'red beans', 'Color → orchard. Water → marsh. Printed plan → marsh.'),
                               ('Shape or water', 'striped hull', 'Shape → marsh. Water → orchard. Printed plan → orchard.')]:
        button(seeds, rule).tap()
        expect(test).to_be_disabled()
        seeds.get_by_role('button', name='apple').tap()
        test.tap()
        expect(result).to_contain_text('Both match')
        seeds.get_by_role('button', name=packet).tap()
        expect(result).to_be_empty()
        test.press('Enter')
        expect(result).to_contain_text(line)
        seeds.get_by_role('checkbox').tap()
        expect(result).to_contain_text(line)
    fits(page, seeds)
    expect(page.locator('#act3-seeds-offer')).to_be_hidden()
    page.locator('#act3-seeds-close').tap()
    assert farm['get_farms'](page) == saved


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
                errors = []
                page.on('pageerror', lambda err: errors.append(str(err)))
                page.set_default_timeout(10000)
                visit(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Debug rail, spare row, seed comparisons, silent offline farms and keyboard passed.')
        finally:
            server.shutdown()
