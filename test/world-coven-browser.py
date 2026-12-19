"""Each painted companion leads to the existing lesson and leaves with Plum."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']


def lesson(browser, origin, width, companion_x):
    page = browser.new_page(has_touch=True, viewport={'width': width, 'height': 568},
                            reduced_motion='reduce', service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    farm['begin'](page, origin)
    farm['explore'](page)
    places = {site: dict(version=1, state='mended', colour=3)
              for site in ['barn', 'cottage', 'boat', 'shopA', 'shopB']}
    places['shopA']['business'] = 'books'
    places['shopB']['business'] = 'sweets'
    copy = dict(format='learning-garden-world-farm', version=1,
                progress=dict(bag={}, picked=[], potion=False, places=places))
    farm['panel'](page)
    page.locator('#farm-file').set_input_files(
        dict(name='test.json', mimeType='application/json', buffer=json.dumps(copy).encode()))
    for label in ['Choose Sunflower', 'Create farm', 'Open valley map', 'Travel to Willowbank', 'Back to the path']:
        farm['tap'](page, label)
    walking['assert_still'](page)

    # Tap the companion, first on the plaza and then after the group steps aside.
    walking['tap_visible'](page, companion_x, 644)
    expect(page.get_by_role('button', name='Talk to the coven')).to_be_visible()
    walking['wait_for_position'](page, 1944, 648)
    # The hat is directly in front of the Library after Teal moves.
    walking['tap_visible'](page, companion_x - 58, 632)
    broom = page.get_by_role('button', name='Fly on the broom')
    expect(broom).to_be_visible()
    assert not errors, errors
    page.context.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                lesson(browser, f'http://127.0.0.1:{server.server_port}', 320, 1904)  # Teal
                lesson(browser, f'http://127.0.0.1:{server.server_port}', 390, 1965)  # Rose
                print('Both companions led to the broom lesson.')
        finally:
            server.shutdown()
