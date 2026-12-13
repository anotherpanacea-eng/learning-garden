"""Opening artwork and Start, including the read-only replay and older arrivals."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']


def opening(page, url):
    page.goto(url)
    dialog = page.get_by_role('dialog', name='After the Storm')
    expect(dialog).to_be_visible()
    start = dialog.get_by_role('button', name='Start a farm', exact=True)
    expect(start).to_be_focused()
    expect(start).to_be_in_viewport(ratio=.99)
    expect(dialog.get_by_role('button', name='Just explore')).to_be_in_viewport(ratio=.99)
    expect(start).to_have_accessible_description('Only farms save your progress.')
    assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth')
    assert farm['get_farms'](page) == []
    return start


def check(browser, url):
    page = browser.new_page(has_touch=True, viewport={'width': 320, 'height': 480}, service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(10000)
    opening(page, url)
    canvas = page.locator('#welcome canvas')
    sample = 'c => c.toDataURL()'
    first = canvas.evaluate(sample)
    page.wait_for_timeout(250)
    assert first != canvas.evaluate(sample)
    page.keyboard.press('Escape')
    expect(page.locator('#guide-line')).to_contain_text('barn')
    expect(page.locator('#welcome')).to_be_hidden()
    assert not farm['get_farms'](page)

    page.set_viewport_size({'width': 480, 'height': 320})
    page.emulate_media(reduced_motion='reduce')
    start = opening(page, url)
    still = canvas.evaluate(sample)
    page.wait_for_timeout(200)
    assert still == canvas.evaluate(sample)
    start.tap()
    page.get_by_role('button', name='Choose Sunflower').tap()
    assert not farm['get_farms'](page)
    page.keyboard.press('Escape')
    expect(page.locator('#story-tag')).to_be_visible()
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    page.set_viewport_size({'width': 1024, 'height': 768})
    start = opening(page, url)
    start.press('Enter')
    page.get_by_role('button', name='Choose Sunflower').tap()
    page.get_by_role('button', name='Create farm').tap()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    saved = farm['get_farms'](page)
    page.reload()
    expect(page.locator('#farm-picker')).to_be_visible()
    expect(page.locator('#welcome')).to_be_hidden()
    farm['pick_farm'](page, 'Sunflower')
    page.locator('#header-buttons summary').click()
    page.locator('#replay-welcome').click()
    expect(page.locator('#welcome')).to_be_visible()
    before = walking['position'](page)
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Enter')
    expect(page.locator('#welcome')).to_be_hidden()
    assert walking['position'](page) == before
    assert farm['get_farms'](page) == saved
    assert not errors, errors
    page.close()

    old = browser.new_page(service_workers='block')
    old.add_init_script("localStorage.setItem('lg-world-prototype-v1', '{}')")
    old.goto(url)
    expect(old.locator('body')).to_have_attribute('data-visit', 'playing')
    expect(old.locator('#welcome')).to_be_hidden()
    old.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                check(browser, f'http://127.0.0.1:{server.server_port}/world/')
        finally:
            server.shutdown()
    print('Welcome: motion, small screens, Start, Escape, replay, farm picker and legacy town passed.')


if __name__ == '__main__':
    main()
