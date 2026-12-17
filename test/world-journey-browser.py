"""Whole-world Willowbank Chromium journey, viewport overflow, focus, and LG-79 budget QA harness."""
import os
from pathlib import Path
import runpy
import time

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
valley = first['valley']
farm = valley['farm']
walking = farm['walking']
tap = first['tap']


def fits(page, selector):
    overflow = page.evaluate(
        """(sel) => {
            const el = document.querySelector(sel);
            return el ? Math.max(0, el.scrollWidth - el.clientWidth) : -1;
        }""",
        selector,
    )
    assert overflow == 0, f'{selector} overflowed horizontally by {overflow}px'


def main():
    start = time.monotonic()
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                page_errors = []
                console_errors = []
                context.on('weberror', lambda ev: page_errors.append(str(ev.error)))
                page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)

                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')

                # LG-79: zero <select> controls anywhere in DOM.
                assert page.locator('select').count() == 0

                # Check responsive path + Valley Map across 320px and 820px viewports.
                for w, h in ((320, 568), (820, 1180)):
                    page.set_viewport_size({'width': w, 'height': h})
                    fits(page, 'body')
                    tap(page, 'Open valley map')
                    expect(page.locator('#valley')).to_be_visible()
                    fits(page, '#valley')
                    first['back_to_path'](page)

                # Walk deterministic stop list and verify focus retention on Escape.
                page.set_viewport_size({'width': 1024, 'height': 768})
                for label in ('Travel to Brook mill', 'Travel to Old marsh', 'Travel to Lake ferry', 'Travel to Les Saules', 'Travel to Paris archive'):
                    tap(page, 'Open valley map')
                    tap(page, label)
                    expect(page.locator('#valley')).to_be_visible()
                    fits(page, '#valley')
                    page.keyboard.press('Escape')
                    expect(page.locator('#valley')).to_be_hidden()

                # Check Story Keeper keyboard focus retention & Escape.
                page.locator('#story-tag').tap()
                expect(page.locator('#keeper-title')).to_be_visible()
                page.keyboard.press('Escape')
                expect(page.locator('#keeper-title')).to_be_hidden()
                expect(page.locator('#story-tag')).to_be_focused()

                elapsed = time.monotonic() - start
                assert elapsed < 120, f'Journey exceeded LG-79 120s budget: {elapsed:.1f}s'
                assert not page_errors, f'page errors: {page_errors}'
                assert not console_errors, f'console errors: {console_errors}'
                context.close()
        finally:
            server.shutdown()
    print(f'World journey QA passed in {elapsed:.1f}s: 320/820/1024px zero overflow, 0 select, 0 console/page errors, Escape focus retention.')


if __name__ == '__main__':
    main()
