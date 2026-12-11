"""Visit the woods, Willowbank and the island in a completely fresh farm visit."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

walking = runpy.run_path(str(Path(__file__).with_name('world-engine-browser.py')))


def go(page, x, y):
    walking['tap_world'](page, x, y)
    walking['wait_for_position'](page, x, y)


def visit(browser, origin):
    page = browser.new_page(viewport={'width': 1024, 'height': 768}, has_touch=True, service_workers='block')
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(origin + '/world/')
    walking['start_visit'](page)
    for destination in [(840, 360), (1224, 360), (1608, 360), (1752, 216), (1896, 504), (1512, 648), (1272, 840)]:
        go(page, *destination)

    walking['tap_world'](page, 1272, 936)
    page.wait_for_function('() => window.__worldWalk().routeSteps > 0')
    page.keyboard.press('ArrowUp')
    walking['assert_still'](page)
    assert walking['position'](page)[1] < 936

    walking['tap_world'](page, 1272, 936)
    page.get_by_role('button', name='Sail to the island').tap()
    walking['wait_for_position'](page, 1320, 1128)
    expect(page.locator('#round-world-message')).to_contain_text('You reached the island.')
    expect(page.get_by_role('button', name='Sail to the mainland')).to_have_count(0)
    walking['tap_world'](page, 1272, 1080)
    page.get_by_role('button', name='Sail to the mainland').press('Enter')
    walking['wait_for_position'](page, 1320, 888)
    expect(page.locator('#farm')).to_be_focused()
    expect(page.locator('#round-world-message')).to_contain_text('You reached the mainland.')
    expect(page.locator('#bag-petal')).to_have_text('0')
    expect(page.locator('#potion-bag')).to_be_hidden()
    page.reload()
    walking['start_visit'](page)
    assert walking['position'](page) == (216, 360)
    assert not errors, errors
    print('Valley travel: woods and town reached; interrupted approach, open ferry both ways, and reload passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                visit(browser, origin)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
