"""Try both orders on the same mat, with a separate practice cargo in Act V."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

market = runpy.run_path(str(Path(__file__).with_name('world-market-rate-browser.py')))
farm, tap, walking = market['farm'], market['tap'], market['walking']


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    market['load'](page, 'Sunflower')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    before = farm['get_farms'](page)
    box = page.locator('dialog[open] .reed-job')
    count = box.locator('.reed-count')
    reply = box.locator('.reed-reply')

    def hit(key, times=1):
        for _ in range(times):
            box.locator(f'[data-reed="{key}"]').press('Enter')

    def fits():
        for width, height in [(320, 568), (568, 320), (820, 1180), (320, 568)]:
            page.set_viewport_size(dict(width=width, height=height))
            assert box.evaluate("el => el.closest('dialog').scrollWidth <= el.closest('dialog').clientWidth")
            assert box.locator('button:visible').evaluate_all(
                'xs => xs.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')

    # Standalone return with no previous trade. Solve both branches.
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a5-open').tap()
    page.locator('[data-a5-path=sponge-again]').tap()
    hit('open')
    expect(box).to_contain_text('at least seven')
    hit('try')
    for _ in range(3):
        box.locator('[data-reed=fill]').tap()
    expect(reply).to_contain_text('One basket left')
    expect(reply).to_be_in_viewport(ratio=1)
    fits()
    hit('reduce')
    expect(reply).to_contain_text('short fence')
    hit('ask')
    expect(count).to_contain_text('Bank · 3')
    hit('fill')
    hit('send')
    expect(reply).to_contain_text('Eight bundles')
    page.locator('#a5-close').tap()
    tap(page, 'Back to the path')
    assert farm['get_farms'](page) == before

    market['ferry'](page)
    market['visit'](page)
    market['place'](page, 1)
    quick = page.locator('#boats-tally').inner_text()
    box.locator('[data-reed=open]').tap()
    expect(box.locator('.reed-practice details')).to_be_hidden()
    expect(reply).to_be_empty()
    expect(count).to_contain_text('Bank · 12')
    hit('try')
    expect(box.locator('.reed-supper .apple')).to_have_count(3)
    expect(box.locator('.reed-bank .apple')).to_have_count(9)
    hit('fill', 2)
    hit('one', 2)
    expect(count).to_contain_text('8 to market')
    expect(count).to_contain_text('Bundles · 4')
    hit('past')
    expect(reply).to_contain_text('Four, then six')
    work = count.inner_text()
    box.locator('.reed-practice summary').tap()
    hit('words')
    hit('pictures')
    expect(box).to_contain_text('Exactly means')
    expect(reply).to_contain_text('Four, then six')
    expect(count).to_have_text(work)
    hit('pictures')
    fits()
    box.locator('[data-reed=one]').tap()
    box.locator('[data-reed=send]').tap()
    expect(reply).to_contain_text('one too many')
    expect(reply).to_be_in_viewport(ratio=1)
    hit('undo')
    expect(reply).to_contain_text('Four, then six')
    hit('minimum')
    expect(reply).to_be_empty()
    hit('send')
    expect(reply).to_contain_text('Only 4')
    hit('fill')
    hit('send')
    expect(reply).to_contain_text('Five would do. Six works too.')
    hit('open')
    expect(page.locator('#boats-tally')).to_have_text(quick)
    tap(page, 'Leave it')
    market['visit'](page)
    hit('open')
    expect(count).to_contain_text('Bank · 12')
    expect(reply).to_be_empty()
    hit('open')
    market['spare'](page)
    tap(page, 'Leave it at the landing')
    hit('open')
    hit('try')
    hit('fill')
    tap(page, 'Leave it')
    expect(page.locator('#boats-take')).to_be_visible()
    assert farm['get_farms'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 320, 'height': 568},
                                        reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.set_default_timeout(8000)
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Reed trade: unseen return, shortage, two orders, undo, support, offline and save isolation passed.')
        finally:
            server.shutdown()
