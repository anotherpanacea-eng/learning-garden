"""Try alternative bow cuts and an apple claim without spending market baskets."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

market = runpy.run_path(str(Path(__file__).with_name('world-market-rate-browser.py')))
plans = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
farm, tap = market['farm'], market['tap']


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plans['seed'](page, 'Sunflower', 'pictures')
    plans['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = farm['get_farms'](page)
    market['ferry'](page)
    market['visit'](page)
    market['place'](page, 1)
    quick = page.locator('#boats-tally').inner_text()
    fold = page.locator('#ribbon-cut')
    fold.locator(':scope > summary').press('Enter')
    case = fold.locator('[data-cut]:visible')
    expect(case).to_have_attribute('data-cut', 'roll')
    expect(case.locator('.rc-detail')).to_be_hidden()
    expect(case.locator('.rc-key')).to_be_visible()

    def choose(order):
        fold.locator(f'[data-order={order}]').tap()
        expect(case).to_have_attribute('data-cut', order)

    def try_cut(a, b, size):
        for key, value in [('left', a), ('right', b), ('size', size)]:
            case.locator(f'[name={key}]').select_option(str(value))
        case.locator('.rc-check').press('Enter')
        expect(case.locator('.rc-strip > *')).to_have_count(a + b)
        return case.locator('[role=status]').inner_text()

    assert 'swapped' in try_cut(3, 2, 3)
    assert 'twice' in try_cut(2, 1, 5)
    assert 'leaves ribbon' in try_cut(2, 3, 2)
    assert 'past the roll' in try_cut(2, 3, 4)
    assert 'Both bows fit' in try_cut(2, 3, 3)
    reply = try_cut(4, 6, 1.5)
    assert 'Pip gets 6 and Dot gets 9' in reply
    fold.get_by_label('Work it out').check()
    fold.get_by_label('More words').check()
    fold.get_by_label('Pictures').uncheck()
    expect(case.locator('.rc-key')).to_be_hidden()
    expect(case.locator('.rc-detail')).to_be_visible()
    expect(case.locator('.rc-sums')).to_contain_text('4 × 1½ = 6')
    hint = fold.locator('details summary')
    hint.press('Enter')
    for _ in range(3):
        fold.locator('details button').tap()
    expect(fold.locator('details')).to_contain_text('sash gets 3 × 2 = 6')
    hint.press('Enter')
    expect(hint).to_be_focused()
    expect(case.locator('[role=status]')).to_have_text(reply)
    choose('pip')
    assert 'falls short' in try_cut(2, 3, 3)
    assert '20 handspans' in try_cut(2, 3, 4)
    assert 'Pip gets 8 and Dot gets 12' in try_cut(4, 6, 2)
    choose('long')
    assert 'Both bows fit' in try_cut(2, 3, 5)
    assert 'Pip gets 10 and Dot gets 15' in try_cut(4, 6, 2.5)
    choose('apples')
    assert case.locator('[name=size]').evaluate('el => [...el.options].every(o=>Number.isInteger(+o.value))')
    assert 'swapped' in try_cut(2, 3, 3)
    assert '3 apples' in try_cut(3, 2, 3)
    for width, height in [(320, 568), (568, 320), (820, 1180)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert fold.evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        assert fold.locator('button:visible,select:visible,summary:visible').evaluate_all(
            'xs=>xs.every(el=>el.offsetWidth>=44 && el.offsetHeight>=44)')
    choose('roll')
    expect(case.locator('[role=status]')).to_have_text(reply)
    expect(case.locator('[name=size]')).to_have_value('1.5')
    expect(page.locator('#boats-tally')).to_have_text(quick)
    tap(page, 'Leave it')
    assert farm['get_farms'](page) == before

    # Revisit within this session before switching farms. The old drawing must be gone.
    page.locator('#boats-open').tap()
    expect(fold).to_have_count(1)
    fold.locator(':scope > summary').tap()
    expect(case.locator('[role=status]')).to_be_empty()
    tap(page, 'Leave it')
    farm['reload_farm'](page, 'Bee')
    market['ferry'](page)
    market['visit'](page)
    fold.locator(':scope > summary').tap()
    expect(case).to_have_attribute('data-cut', 'pip')
    expect(case.locator('[role=status]')).to_be_empty()
    choose('apples')
    assert '3 apples' in try_cut(3, 2, 3)
    tap(page, 'Leave it')
    assert farm['get_farms'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with market['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.set_default_timeout(8000)
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Ribbon cut passed all four orders, help, supports, quick market and offline isolation.')
