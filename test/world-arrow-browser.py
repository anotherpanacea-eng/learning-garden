"""Bring one moonpetal back from a lantern detour and finish Pip's repair."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm, walk, tap = valley['farm'], valley['walking'], valley['tap']
talk = 'Talk to the neighbour'


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def arrow(page):
    page.wait_for_function('() => window.__worldWalk().pointer')
    pointer = walk['state'](page)['pointer']
    walk['tap_visible'](page, pointer['x'], pointer['y'])


def arrived(page, label):
    expect(page.get_by_role('button', name=label, exact=True)).to_be_visible(timeout=30000)
    page.wait_for_function('() => !window.__worldWalk().routeSteps')
    expect(page.locator('dialog[open]')).to_have_count(0)


def detour(page):
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    route = page.locator('#repair-walk')
    message = page.locator('#round-world-message')
    walk['tap_visible'](page, 312, 312)
    expect(message).to_contain_text('Picked a moonpetal')
    tap(page, 'Open valley map')
    expect(route).to_contain_text('Walk to Pip')
    expect(page.locator('#where')).to_contain_text('Last boat')
    assert route.bounding_box()['height'] >= 44
    expect(page.locator('#valley-stops button')).to_have_count(10)
    tap(page, 'Travel to Old marsh')
    expect(route).to_be_hidden()
    tap(page, 'Watch the heron')
    tap(page, 'Bow')
    page.locator('#heron-close').tap()
    tap(page, 'Back to the path')
    expect(message).not_to_contain_text('Picked')
    expect(page.locator('#bag-petal')).to_have_text('1')
    for label in ('Open valley map', 'Travel to Farm', 'Leaf', 'Light the lantern',
                  'Go to Willowbank', 'Hang the lantern', 'Back to the path'):
        tap(page, label)
    before = saved(page)
    expect(page.locator('#wick-go')).to_have_text('Walk to mill')
    tap(page, 'Open valley map')
    expect(route).to_be_hidden()
    tap(page, 'Back to the path')
    tap(page, 'Repairs')

    # A far arrow starts a real walk. Manual steering, a panel and changing
    # guides each stop it, including a walk started with the keyboard.
    start = walk['position'](page)
    arrow(page)
    walk['wait_for_motion'](page, start)
    page.keyboard.press('ArrowUp')
    walk['assert_still'](page)
    start = walk['position'](page)
    arrow(page)
    walk['wait_for_motion'](page, start)
    tap(page, 'Open valley map')
    expect(route).to_contain_text('Walk to Pip')
    tap(page, 'Back to the path')
    walk['assert_still'](page)
    start = walk['position'](page)
    tap(page, 'Open valley map')
    route.press('Enter')
    walk['wait_for_motion'](page, start)
    page.get_by_role('button', name='Wick', exact=True).press('Enter')
    walk['assert_still'](page)
    page.wait_for_function('() => !window.__worldWalk().pointer')
    tap(page, 'Repairs')
    arrow(page)
    arrived(page, talk)
    here = walk['position'](page)
    tap(page, 'Open valley map')
    route.press('Space')
    arrived(page, talk)
    expect(page.locator('#farm-action')).to_be_focused()
    assert walk['position'](page) == here
    assert saved(page) == before


def repair(page):
    tap(page, talk)
    tap(page, 'Close request')
    before = saved(page)
    # A cancelled gesture and a second finger must leave both feet and bag alone.
    page.wait_for_function('() => window.__worldWalk().pointer')
    state = walk['state'](page)
    camera, point = state['camera'], state['pointer']
    box = page.locator('#game canvas').bounding_box()
    x, y = (box[k] + (point[k] - camera[k]) * box[size] / camera[size]
            for k, size in [('x', 'width'), ('y', 'height')])
    cdp = page.context.new_cdp_session(page)
    touch = walk['touch']
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchCancel')
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchStart', (0, x, y), (1, x + 60, y))
    touch(cdp, 'touchEnd')
    cdp.detach()
    walk['assert_still'](page)
    assert walk['state'](page)['hero'] == state['hero']

    # The nearest missing ingredient is an acorn. Following its arrow only
    # gets us close. A direct tap on the next flower picks it in one trip.
    arrow(page)
    arrived(page, 'Pick an acorn')
    expect(page.locator('#bag-acorn')).to_have_text('0')
    assert saved(page) == before
    page.locator('#farm-action').press('Enter')
    expect(page.locator('#bag-acorn')).to_have_text('1')
    walk['tap_visible'](page, 552, 312)
    expect(page.locator('#bag-petal')).to_have_text('2')
    before = saved(page)
    tap(page, 'Open valley map')
    route = page.locator('#repair-walk')
    expect(route).to_contain_text('cauldron')
    route.press('Enter')
    arrived(page, 'Open the cauldron')
    assert saved(page) == before
    for label in ('Open the cauldron', 'Add a moonpetal', 'Add a moonpetal', 'Add an acorn',
                  'Fill halfway', 'Pour', 'Stir', 'Carry the potion'):
        tap(page, label)
    carrying = saved(page)
    assert carrying[0]['progress']['potion']
    arrow(page)
    arrived(page, talk)
    assert saved(page) == carrying
    tap(page, talk)
    valley['parity']['finish_building'](page, 1)
    progress = saved(page)[0]['progress']
    assert progress['places']['barn']['state'] == 'mended' and not progress['potion']
    assert progress['day']['phase'] == 'cloth' and progress['day']['lantern'] == 'leaf'


def ferry(page):
    old = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {'broom': True}}
    valley['import_copy'](page, json.dumps(old).encode(), 'Bee')
    before = saved(page)
    tap(page, 'Fly on the broom')
    arrow(page)
    arrived(page, talk)
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'true')
    # An edge arrow at this size used to land on the last shell. Walk
    # far enough to pass it, without picking it or losing the direction.
    for label in ('Open valley map', 'Travel to Lake ferry', 'Back to the path'):
        tap(page, label)
    arrow(page)
    page.wait_for_function('() => window.__worldWalk().hero.x < 1050')
    assert saved(page) == before
    for label in ('Open valley map', 'Travel to Lake ferry', 'Back to the path', 'Sail to the island'):
        tap(page, label)
    walk['wait_for_position'](page, 1320, 1128)
    # The ferry moves the traveller before the camera and arrow reach the new shore.
    page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
    arrow(page)
    expect(page.locator('#walk-message')).to_contain_text('ferry')
    walk['assert_still'](page)
    assert walk['position'](page) == (1320, 1128)
    assert saved(page) == before
    page.set_viewport_size({'width': 320, 'height': 568})
    tap(page, 'Open valley map')
    route = page.locator('#repair-walk')
    expect(route).to_be_visible()
    assert route.bounding_box()['height'] >= 44
    route.tap()
    expect(page.locator('#walk-message')).to_contain_text('ferry')
    walk['assert_still'](page)
    walk['tap_world'](page, 1272, 1080)
    tap(page, 'Sail to the mainland')
    walk['wait_for_position'](page, 1320, 888)
    expect(page.locator('#walk-message')).to_be_empty()
    assert saved(page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        service_workers='block', viewport={'width': 844, 'height': 390})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                detour(page)
                repair(page)
                ferry(page)
                assert not errors, errors
                print('Yellow arrows, map walks, interruptions, first repair, broom, ferry and saved progress passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
