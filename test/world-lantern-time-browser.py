"""Read the Gazette's lantern strip without changing the archive exhibit or farm."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

plans = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plans[k] for k in ('first', 'farm', 'tap'))


def open_table(page, start_label=False):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a4-open-gazette').tap()
    if start_label:
        page.locator('[data-a4-strip=boats]').tap()
    table = page.locator('#lantern-time')
    table.locator(':scope > summary').press('Enter')
    expect(table.locator('.lt-edition:visible')).to_have_count(1)
    return table


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    table = open_table(page)
    bell = table.locator('[data-edition=bell]')
    bell.locator('[data-mark=apple]').tap()
    expect(bell.locator('[role=status]')).to_contain_text('Find')
    bell.locator('[data-mark=bell]').press('Enter')
    expect(bell.locator('[role=status]')).to_contain_text('before')
    page.locator('#a4-close').tap()
    first['back_to_path'](page)
    assert not farm['get_farms'](page)

    plans['seed'](page, 'Sunflower', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    table = open_table(page, start_label=True)
    expect(table.locator('[data-edition=stamp]')).to_be_visible()
    case = table.locator('.lt-edition:visible')
    for width, height in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert table.evaluate('d => [d, d.closest("dialog")].every(x => x.scrollWidth <= x.clientWidth + 1)')
        assert table.locator('button:visible, summary:visible, select:visible').evaluate_all(
            'buttons => buttons.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')

    def mark(*ids):
        for key in ids:
            case.locator('[data-mark=' + key + ']').tap()

    def choose(key):
        case.locator('[data-pick=' + key + ']').press('Enter')

    def check(text):
        case.locator('[data-print]').tap()
        expect(case.locator('[role=status]')).to_contain_text(text)

    choose('subject')
    mark('apple', 'bell')
    choose('apple')
    check('Underline')
    choose('clue')
    check('same time')
    for label in ('report', 'log'):
        case.get_by_text('Cover ' + label, exact=True).tap()
        case.get_by_text('Uncover ' + label, exact=True).tap()
    table.get_by_label('Reading').select_option('original')
    table.get_by_label('Start with').select_option('work')
    expect(case).to_have_attribute('data-edition', 'first')
    table.locator('[data-issue=stamp]').tap()
    for index, expected in enumerate(['sprout', 'plums']):
        demo = table.locator('details').nth(index)
        opener = demo.locator('summary')
        opener.press('Enter')
        for label in (['Seed packet', 'A sprout'] if index == 0 else ['Find the telling word', 'Compare times']):
            demo.get_by_text(label, exact=True).tap()
        expect(demo.locator('[role=status]')).to_contain_text(expected)
        opener.press('Enter')
        expect(opener).to_be_focused()
    check('same time')
    mark('apple', 'reed')
    choose('reed')
    check('Reed boat takes')
    table.locator('[data-issue=first]').tap()
    choose('clue')
    mark('reed', 'bell')
    choose('reed')
    check('before')
    mark('reed', 'apple')
    choose('apple')
    check('Apple boat takes')
    table.locator('[data-issue=late]').tap()
    choose('clue')
    mark('apple', 'bell')
    choose('apple')
    check('noon')
    choose('blank')
    check('______')
    table.locator('[data-issue=ducks]').tap()
    choose('clue')
    mark('Wed', 'Tue')
    choose('Tue')
    check('nobody checked')
    choose('Wed')
    check('Wednesday')
    expect(page.locator('[data-a4-strip=boats]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#a4-hang')).to_be_disabled()
    page.locator('#a4-close').tap()
    first['back_to_path'](page)
    assert first['records'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Gazette lanterns: five editions, covered sources, help, keyboard and offline isolation passed.')
