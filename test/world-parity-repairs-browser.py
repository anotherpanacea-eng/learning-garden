"""Play the five repaired places, school, ferry, broom and egg through real controls."""
import json
import math
import os
from pathlib import Path
import runpy
import time

from playwright.sync_api import TimeoutError, expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']
tap = farm['tap']
route_help = '''async target => {
  if (!window.testMap) {
    const {farmFromTiled, routeTo, canStand} = await import('./walk-core.mjs');
    const map = farmFromTiled(await (await fetch('./maps/farm.json')).json());
    window.testMap = {map, routeTo, canStand};
  }
  const {map, routeTo} = window.testMap;
  const {pickups} = await import('./cauldron-core.mjs');
  const {hero, camera} = window.__worldWalk();
  const route = routeTo(map, hero, {x:target[0],y:target[1]}) ?? [];
  // Travel needs bare ground. A tap on the flower halfway to the Library
  // would gather it and correctly trigger the unsaved-visit warning.
  const canvas = document.querySelector('#game canvas');
  const box = canvas.getBoundingClientRect();
  const open = point => document.elementFromPoint(box.x + (point.x - camera.x) * box.width / camera.width,
    box.y + (point.y - camera.y) * box.height / camera.height) === canvas;
  return route.filter(point => !pickups.some(p => p.x === point.x && p.y === point.y) &&
    Math.hypot(point.x - hero.x, point.y - hero.y) > 39 &&
    point.x > camera.x + 4 && point.x < camera.x + camera.width - 4 &&
    point.y > camera.y + 4 && point.y < camera.y + camera.height - 4 && open(point)).at(-1);
}'''


def explore(page):
    # A first visit opens straight into the world; the picker appears only with saved farms.
    page.wait_for_function('() => document.body.dataset.visit')
    if page.evaluate('() => document.body.dataset.visit') == 'picking':
        page.get_by_role('button', name='Just explore', exact=True).tap()
    page.wait_for_function("() => document.body.dataset.visit === 'playing'")


def move_close(page, x, y, label=None):
    action = page.get_by_role('button', name=label, exact=True) if label else None
    # A ferry moves the hero immediately. Phaser follows on its next rendered frame.
    page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
    for _ in range(12):
        if action and action.is_visible():
            return
        pos = walking['position'](page)
        if not action and math.dist(pos, (x, y)) < 1:
            return
        next_point = page.evaluate(route_help, [x, y])
        if not next_point:
            if action and math.dist(pos, (x, y)) < 39:
                walking['tap_world'](page, x, y)
                return
            raise AssertionError(('No visible next step', pos, (x, y), label))
        destination = next_point['x'], next_point['y']
        walking['tap_world'](page, *destination)
        if action and destination == (x, y):
            return
        walking['wait_for_position'](page, *destination)
    raise AssertionError(('Too many steps to move', x, y, label))


def use(page, x, y, label):
    move_close(page, x, y, label)
    action = page.get_by_role('button', name=label, exact=True)
    dialog = page.locator('dialog[open]')
    confirmations = {'Sail to the island': 'You reached the island.', 'Sail to the mainland': 'You reached the mainland.',
                     'Look at the egg': 'You found a warm dragon egg!', 'Talk to the coven': 'The coven taught you to fly.'}
    if label in confirmations:
        result = page.locator('#round-world-message [data-message]').filter(has_text=confirmations[label])
    else:
        result = dialog
    try:
        action.or_(dialog).or_(result).first.wait_for()
    except TimeoutError as error:
        raise AssertionError((label, walking['state'](page), page.locator('#farm-action').text_content(),
                              page.locator('#round-world-message [data-message]').text_content())) from error
    if action.is_visible() and not dialog.count() and not result.is_visible():
        tap(page, label)


def open_shop_door(page, x, y):
    # Start on the street, outside keeper reach; the boards must route to them.
    move_close(page, x, y + 96)
    assert math.dist(walking['position'](page), (x, y)) > 39
    walking['tap_visible'](page, x + 41, y - 64)
    walking['wait_for_position'](page, x, y)
    expect(page.locator('#barn-request')).to_be_hidden()
    expect(page.locator('#walk-message')).not_to_have_text('Can’t walk there.')
    walking['tap_visible'](page, x + 41, y - 64)
    expect(page.locator('#barn-request')).to_be_visible()


def mix(page, items, marks):
    use(page, 360, 408, 'Open the cauldron')
    for item in items:
        tap(page, item)
    for mark in marks:
        tap(page, mark)
        tap(page, 'Pour')
    tap(page, 'Stir')
    expect(page.locator('#round-message')).to_contain_text('A mending potion!', timeout=1000)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')


def finish_building(page, colour, business=None):
    tap(page, 'Offer potion')
    expect(page.locator('#barn-pictures')).to_be_hidden()
    tap(page, f'Colour {colour}')
    if business:
        tap(page, business)
    tap(page, 'Finish repair')
    expect(page.locator('#barn-result')).to_contain_text('is mended!')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    tap(page, 'Close request')


def journey(browser, origin):
    page = browser.new_page(viewport={'width': 1024, 'height': 768}, has_touch=True, service_workers='block')
    page.set_default_timeout(13000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    farm['begin'](page, origin)
    explore(page)
    farm['panel'](page)
    # A format-1 copy with settled supplies but none of the parity additions.
    seed = json.dumps({'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'bag': {'petal': 7, 'acorn': 5, 'mushroom': 4, 'shell': 5}, 'picked': [], 'potion': False, 'places': {},
    }}).encode()
    page.locator('#farm-file').set_input_files({'name': 'earlier-farm.json', 'mimeType': 'application/json', 'buffer': seed})
    tap(page, 'Choose Sunflower')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')

    started = time.monotonic()
    mix(page, ['Add a moonpetal', 'Add a moonpetal', 'Add an acorn'], ['Fill halfway'])
    expect(page.get_by_role('button', name='Choose Fire magic')).to_be_visible()
    farm['reload_farm'](page, 'Sunflower')
    use(page, 360, 408, 'Open the cauldron')
    tap(page, 'Choose Fire magic')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    tap(page, 'Close cauldron')
    use(page, 264, 408, 'Talk to the neighbour')
    finish_building(page, 3)
    assert time.monotonic() - started < 120
    use(page, 264, 408, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='The barn is mended!')).to_be_visible()
    expect(page.locator('#barn-pictures')).to_be_hidden()
    tap(page, 'Close request')

    # A short stir must let the player finish the same mix with just one more quarter.
    use(page, 360, 408, 'Open the cauldron')
    for item in ['Add a moonpetal'] * 3 + ['Add a mushroom']:
        tap(page, item)
    tap(page, 'Fill to mark 1 of 4')
    tap(page, 'Pour')
    tap(page, 'Stir')
    expect(page.locator('#round-message')).to_contain_text('It needs more water.', timeout=1000)

    def quarter_in_pot():
        expect(page.locator('#poured-label')).to_have_text('In the pot')
        expect(page.locator('#poured-jug .filled')).to_have_count(1)
        # The request shows one half, the pot a single quarter.
        expect(page.locator('#recipe-jug')).to_have_attribute('aria-label', 'One half jug')
        expect(page.locator('#poured-jug')).to_have_attribute('aria-label', '1 section of 4')
        expect(page.locator('#mix-jug .filled')).to_have_count(0)
        for item, count in {'petal': 3, 'mushroom': 1, 'acorn': 0, 'shell': 0}.items():
            expect(page.locator(f'#remove-{item} [data-count]')).to_have_text(str(count))
        expect(page.locator('#bag-petal')).to_have_text('2')
        expect(page.locator('#bag-mushroom')).to_have_text('3')

    quarter_in_pot()
    page.locator('#cauldron-help summary').tap()
    expect(page.locator('#help-jug .filled')).to_have_count(2)
    page.locator('#cauldron-help summary').tap()
    quarter_in_pot()
    tap(page, 'Fill to mark 1 of 4')
    tap(page, 'Pour')
    expect(page.locator('#poured-jug .filled')).to_have_count(2)
    tap(page, 'Stir')
    expect(page.locator('#round-message')).to_contain_text('A mending potion!', timeout=1000)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    tap(page, 'Close cauldron')
    use(page, 1992, 648, 'Visit the cottage')
    expect(page.locator('#potion-target')).to_have_text('Your potion is for the first shop.')
    expect(page.get_by_role('button', name='Offer potion')).to_have_count(0)
    tap(page, 'Close request')
    open_shop_door(page, 1656, 552)
    page.set_viewport_size({'width': 844, 'height': 390})
    tap(page, 'Offer potion')
    # Read the initial viewport before a tap/focus can scroll a clipped choice into view.
    clipped = page.locator('#barn-request').evaluate('''dialog => {
      const controls = [...dialog.querySelectorAll('#paint-panel h2, #paint-colours button, '
        + '#paint-businesses button, #finish-repair, #close-request')];
      const bounds = dialog.getBoundingClientRect();
      return controls.filter(el => {
        const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
        return r.left < bounds.left || r.top < bounds.top || r.right > bounds.right || r.bottom > bounds.bottom
          || !hit || !el.contains(hit)
          || (el.tagName === 'BUTTON' && (r.width < 44 || r.height < 44));
      }).map(el => el.getAttribute('aria-label') || el.textContent.trim());
    }''')
    assert clipped == [], ('repair choices clipped before scrolling at 844×390', clipped)
    expect(page.locator('#paint-colours button')).to_have_count(6)
    expect(page.locator('#paint-businesses button')).to_have_count(5)
    tap(page, 'Colour 2')
    expect(page.get_by_role('button', name='Finish repair')).to_be_disabled()
    page.set_viewport_size({'width': 1024, 'height': 768})
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#potion-bag')).to_be_visible()
    use(page, 1656, 552, 'Visit the first shop')
    finish_building(page, 2, 'Bookshop')
    open_shop_door(page, 1656, 552)
    tap(page, 'Paint it')
    tap(page, 'Colour 5')
    tap(page, 'Finish repair')
    expect(page.locator('#barn-result')).to_contain_text('new colour')
    tap(page, 'Close request')

    mix(page, ['Add a mushroom'] * 2 + ['Add an acorn'] * 2, ['Fill to mark 2 of 3'])
    tap(page, 'Close cauldron')
    use(page, 1992, 648, 'Visit the cottage')
    finish_building(page, 4)

    mix(page, ['Add a shell'] * 2 + ['Add a moonpetal'] * 2 + ['Add a mushroom'], ['Fill to mark 3 of 4'])
    tap(page, 'Close cauldron')
    open_shop_door(page, 1848, 840)
    finish_building(page, 6, 'Flower shop')
    open_shop_door(page, 1848, 840)
    expect(page.get_by_role('button', name='Paint it', exact=True)).to_be_visible()
    tap(page, 'Close request')

    mix(page, ['Add a shell'] * 3 + ['Add an acorn'] * 2, ['Fill to mark 2 of 6'])
    tap(page, 'Close cauldron')
    use(page, 1176, 888, 'Visit the boat')
    tap(page, 'Offer potion')
    expect(page.locator('#barn-result')).to_contain_text('The boat is mended!')
    tap(page, 'Close request')

    use(page, 1272, 936, 'Sail to the island')
    walking['wait_for_position'](page, 1320, 1128)
    use(page, 1368, 1176, 'Look at the egg')
    expect(page.locator('#round-world-message')).to_contain_text('dragon egg')
    use(page, 1272, 1080, 'Sail to the mainland')
    walking['wait_for_position'](page, 1320, 888)
    use(page, 1944, 648, 'Talk to the coven')
    expect(page.get_by_role('button', name='Fly on the broom')).to_be_visible()
    move_close(page, 1320, 888)
    tap(page, 'Fly on the broom')
    walking['tap_world'](page, 1320, 984)
    walking['wait_for_position'](page, 1320, 984)
    tap(page, 'Fly on the broom')
    assert page.evaluate('''() => {
      const {x,y} = window.__worldWalk().hero;
      return window.testMap.canStand(window.testMap.map, x, y);
    }''')

    farm['panel'](page)
    full = farm['download'](page, 'Save a copy')
    state = json.loads(full)['progress']
    assert all(state['places'][place]['state'] == 'mended' for place in ('barn', 'shopA', 'cottage', 'shopB', 'boat'))
    assert state['school'] == 'fire' and state['broom'] and state['egg']
    assert state['places']['shopA']['colour'] == 4 and state['places']['shopA']['business'] == 'books'
    assert 'heroName' not in json.loads(full)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.get_by_role('button', name='Fly on the broom')).to_be_visible()
    assert not errors, errors
    print('Parity browser: five repairs, compatible restore, deferred magic, interrupted shop, repaint, ferry, egg, broom and copy passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                journey(browser, origin)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
