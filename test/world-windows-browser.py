"""Find both people in the Paris print offline without losing the reader’s place."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-bookstall-browser.py')))
farm, walk, saved = book['farm'], book['walking'], book['saved']
touch = walk['touch']


def shutters(page, high=False, low=False):
    for name, opened in (('high', high), ('low', low)):
        expect(page.locator('#window-' + name)).to_have_attribute('aria-expanded', 'true' if opened else 'false')


def search(page):
    photo = page.locator('#window-photo')
    expect(photo).to_be_visible()
    box = photo.bounding_box()

    def point(x, y):
        return box['x'] + box['width'] * x / 2769, box['y'] + box['height'] * y / 2160

    high, low = point(595, 145), point(878, 645)
    river = (0, *point(1400, 1830))
    cdp = page.context.new_cdp_session(page)
    touch(cdp, 'touchStart', river)
    touch(cdp, 'touchMove', (0, *high))
    touch(cdp, 'touchCancel')
    shutters(page)
    touch(cdp, 'touchStart', (0, *high), (1, *low))
    touch(cdp, 'touchEnd')
    shutters(page)
    touch(cdp, 'touchStart', river)
    touch(cdp, 'touchMove', (0, *high))
    shutters(page)
    touch(cdp, 'touchEnd')
    cdp.detach()
    shutters(page, high=True)
    page.touchscreen.tap(*high)
    shutters(page, high=True)
    page.touchscreen.tap(*low)
    shutters(page, high=True, low=True)


def visit(page):
    book['open_book'](page)
    expect(page.locator('#book-rail')).to_have_attribute('aria-pressed', 'true')
    page.locator('#book-windows').tap()
    seek = page.locator('#book-seek')
    seek.press('Enter')
    game = page.locator('#paris-windows')
    expect(game).to_be_visible()
    page.locator('#window-sound').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    reply = page.locator('#window-reply')
    start = reply.inner_text()
    for key in ('ArrowRight', 'ArrowDown', 'Enter'):
        page.locator('#window-frame').press(key)
    expect(reply).not_to_have_text(start)
    expect(reply).not_to_be_empty()
    shutters(page)
    page.locator('#window-low').press('Space')
    shutters(page, low=True)
    page.locator('#window-again').tap()
    shutters(page)
    page.keyboard.press('Escape')
    expect(game).to_be_hidden()
    expect(seek).to_be_focused()
    expect(page.locator('#book-windows')).to_have_attribute('aria-pressed', 'true')

    page.locator('#book-questions').tap()
    find = page.locator('#book-find')
    for _ in range(4):
        expect(find).to_be_hidden()
        page.locator('#book-next').tap()
    expect(find).to_be_visible()
    page.locator('#book-dates').tap()
    page.locator('#book-last').tap()
    book['stamp'](page, 'dates', 'try')
    fields = [page.locator('#book-' + name) for name in ('question', 'response', 'fact')]
    before = [field.inner_text() for field in fields]
    find.tap()
    expect(game).to_be_visible()
    search(page)
    page.locator('#window-close').tap()
    expect(game).to_be_hidden()
    expect(find).to_be_focused()
    for field, words in zip(fields, before):
        expect(field).to_be_visible()
        expect(field).to_have_text(words)
    expect(page.locator('#book-stamps [data-stamp=dates]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#book-last')).to_have_attribute('aria-pressed', 'true')
    page.locator('#book-close').tap()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 390, 'height': 780})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                copy = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {'bookmark': 'rail'}}
                book['quay']['valley']['import_copy'](page, json.dumps(copy).encode(), 'Sunflower')
                before = saved(page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
                page.context.set_offline(True)
                farm['reload_farm'](page, 'Sunflower')
                visit(page)
                assert saved(page) == before
                assert not errors, errors
                print('Paris windows: offline search, interrupted touches, both shutters and letter return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
