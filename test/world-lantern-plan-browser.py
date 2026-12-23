"""Predict, draw, copy and mark Wick’s lantern plans offline at Les Saules."""
import os
import re
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

plans = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plans[k] for k in ('first', 'farm', 'tap'))


def visit(page):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Les Saules')
    page.locator('#lantern-plan-open').press('Enter')
    lab = page.locator('#workshop .lp-lab')
    expect(lab).to_be_visible()
    expect(lab.locator('textarea,input')).to_have_count(0)
    expect(lab.get_by_role('button', name='Test plan')).to_be_disabled()
    expect(lab.get_by_role('img')).to_have_count(1)
    expect(lab.get_by_role('img')).to_have_accessible_name(re.compile(r'Switch closed.*Wires: P–S\.$'))
    return lab


def leave(page):
    page.keyboard.press('Escape')
    expect(page.locator('#lantern-plan-open')).to_be_focused()
    expect(page.locator('#quay-open')).to_be_visible()
    first['back_to_path'](page)


def fit(lab):
    assert lab.evaluate('e => [e, e.closest("dialog")].every(x => x.scrollWidth <= x.clientWidth + 1)')
    assert lab.locator('button:visible, select:visible').evaluate_all(
        'items => items.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    lab = visit(page)
    tap(page, 'A stranger’s plan')
    tap(page, 'Join P–T')
    leave(page)
    assert not farm['get_farms'](page)

    for picture in ['Sunflower', 'Bee']:
        plans['seed'](page, picture, 'work')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    before = first['records'](page)
    lab = visit(page)
    for width, height in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(width=width, height=height))
        fit(lab)

    def button(name):
        return lab.get_by_role('button', name=name, exact=True)

    def key(*names):
        for name in names:
            button(name).press('Enter')

    result = lab.get_by_role('status')
    key('Glow', 'Test plan')
    expect(result).to_contain_text('from T to N is missing')
    tap(page, 'Join N–T')
    expect(result).to_be_empty()
    expect(button('Test plan')).to_be_disabled()
    key('Glow', 'Wick’s example')
    expect(result.first).to_contain_text('bar is lifted')
    tap(page, 'Close the switch')
    expect(result.first).to_contain_text('joins both dots')
    key('Open the switch')
    for index, name in [(2, 'cell'), (1, 'wire'), (3, 'switch'), (0, 'lamp')]:
        shapes = lab.get_by_role('button').filter(has=page.locator('svg'))
        shapes.nth((index + 1) % 4).press('Enter')
        expect(result.last).to_contain_text('Try another')
        shapes.nth(index).tap()
        expect(result.last).to_contain_text('Yes! That’s the ' + name)
        key('Next symbol')
    fit(lab)
    key('My drawing')
    reading = lab.get_by_label('Reading')
    expect(reading).to_have_value('short')
    reading.select_option('longer')
    expect(lab.get_by_text('Wick peers', exact=False)).to_be_visible()
    reading.select_option('original')
    expect(lab.get_by_text('A filament', exact=False)).to_be_visible()
    expect(button('Glow')).to_have_attribute('aria-pressed', 'true')
    key('Test plan')
    expect(result).to_contain_text('to S, through the lamp to T')
    expect(lab.get_by_role('img')).to_have_accessible_name(re.compile('Lamp glowing'))
    key('Switch closed · Open it')
    expect(button('Test plan')).to_be_disabled()
    expect(result).to_be_empty()
    key('Stay off', 'Test plan')
    expect(result).to_contain_text('switch leaves a gap')
    key('Join P–T', 'Join N–S')
    expect(result).to_contain_text('P–S and N–S')
    expect(result).to_contain_text('P–T and N–T')
    expect(button('Test plan')).to_be_hidden()
    key('Switch open · Close it')
    expect(result).to_contain_text('Paused')
    key('Rub out N–T', 'Rub out P–S')
    expect(button('Test plan')).to_be_disabled()
    key('Stay off', 'Test plan')
    expect(result).to_contain_text('to T, through the lamp to S')
    expect(lab).to_contain_text('They don’t meet')
    fit(lab)
    key('A stranger’s plan', 'Join P–S', 'Join N–T', 'Glow', 'Test plan')
    expect(result).to_contain_text('different lamp contact')
    key('Rub out P–S', 'Rub out N–T', 'Join P–T', 'Join N–S', 'Glow', 'Test plan')
    expect(result).to_contain_text('copied')
    key('Find the gap')
    expect(button('Near N')).to_be_hidden()
    key('Both', 'Test both plans')
    expect(result.first).to_contain_text('Only B glows')
    key('At the switch')
    expect(result.last).to_contain_text('both dots')
    tap(page, 'Near N')
    expect(result.last).to_contain_text('one mark short')
    expect(lab.locator('ellipse:visible')).to_have_count(1)
    fit(lab)
    key('B only', 'Test both plans')
    expect(result.last).to_be_empty()
    expect(lab.locator('ellipse:visible')).to_have_count(0)
    key('My drawing')
    expect(result).to_contain_text('to T, through the lamp to S')
    leave(page)
    assert first['records'](page) == before
    plans['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    visit(page)
    key('A stranger’s plan')
    expect(button('Join P–T')).to_have_attribute('aria-pressed', 'false')
    expect(result).to_be_empty()
    leave(page)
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
    print('Wick’s plans passed touch, keyboard, comparison, offline return and farm isolation.')
