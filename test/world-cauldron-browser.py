"""Play one first cauldron round with browser input, including interrupted gestures."""
import math
import os
from pathlib import Path
import runpy
import time
from urllib.parse import urlsplit

from playwright.sync_api import TimeoutError, expect, sync_playwright

walking = runpy.run_path(str(Path(__file__).with_name('world-engine-browser.py')))
tap_world = walking['tap_world']
touch = walking['touch']


def reach(page, x, y, label):
    """Perform the named action, using the nearby button only if the tap did not already do it."""
    item = {'Pick a moonpetal': 'petal', 'Pick an acorn': 'acorn',
            'Pick a mushroom': 'mushroom', 'Pick a shell': 'shell'}.get(label)
    if item:
        # Consecutive flowers share a message. Wait for this tap's own increment.
        count = page.locator('#bag-' + item)
        before = int(count.text_content())
        tap_world(page, x, y)
        expect(count).to_have_text(str(before + 1))
        return
    tap_world(page, x, y)
    action = page.get_by_role('button', name=label, exact=True)
    if page.locator('dialog[open]').count():
        return
    try:
        action.tap()
    except TimeoutError as error:
        raise AssertionError((x, y, label, walking['state'](page), page.locator('#farm-action').text_content())) from error


def centre(locator):
    box = locator.bounding_box()
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def drag_to_pot(cdp, source, pot, cancel=False):
    x, y = centre(source)
    end_x, end_y = centre(pot)
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchMove', (0, end_x, end_y))
    touch(cdp, 'touchCancel' if cancel else 'touchEnd')


def sweep(cdp, picture, direction, end='touchEnd'):
    box = picture.bounding_box()
    scale = max(box['width'] / 720, box['height'] / 236)
    x, y = centre(picture)
    for i in range(12):  # A loose, incomplete circle on the rim.
        angle = direction * i * math.pi / 6
        point = (0, x + scale * 66 * math.cos(angle), y + scale * (24 * math.sin(angle) - 29))
        touch(cdp, 'touchMove' if i else 'touchStart', point)
    touch(cdp, end)


def tap(page, label):
    page.get_by_role('button', name=label, exact=True).tap()


def pot_still(picture):
    # Compare this visit's reduced-motion drawings independently of the dialog's position.
    expect(picture).to_be_visible()
    return picture.evaluate('canvas => canvas.toDataURL()')


def play_round(browser, server, origin):
    context = browser.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block', has_touch=True, device_scale_factor=2)
    page = context.new_page()
    page.set_default_timeout(9000)
    world_key = walking['WORLD_SAVE']
    saved_town = walking['SAVED_TOWN']
    server.prototype = True
    page.goto(origin + '/world/')
    page.evaluate('([key, data]) => { localStorage.setItem(key, data); localStorage.setItem("number-garden-v1:explorer-1", "{fixture}"); }', [world_key, saved_town])
    saved_bytes = page.evaluate('() => Object.entries(localStorage).sort()')
    server.prototype = False
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: requests.append(request.url))
    page.reload()
    walking['start_visit'](page)
    assert len(page.locator('body').inner_text().split()) - len(page.locator('#guide').inner_text().split()) <= 12
    # The first frame points at the barn; the arrow hands over to the action once it is in reach.
    page.wait_for_function('() => window.__worldWalk().pointer?.x === 264')
    began = time.monotonic()
    tap_world(page, 264, 408)
    expect(page.locator('#farm-action')).to_have_text('Talk to the neighbour')
    page.wait_for_function('() => window.__worldWalk().pointer === null')
    reach(page, 264, 408, 'Talk to the neighbour')
    request = page.get_by_role('dialog', name='Can you mend my barn?')
    expect(request.get_by_role('img', name='One half jug')).to_be_visible()
    assert time.monotonic() - began < 5
    expect(request.locator('#barn-pictures b')).to_have_text(['2 moonpetals', '1 acorn', 'Half a jug'])
    tap(page, 'Close request')

    reach(page, 312, 312, 'Pick a moonpetal')
    expect(page.locator('#guide-line')).to_contain_text('1 moonpetal')
    expect(page.locator('#guide-line')).to_contain_text('1 acorn')
    # A petal and an acorn are still missing; the nearer acorn gets the arrow.
    page.wait_for_function('() => window.__worldWalk().pointer?.x === 456')
    expect(page.locator('#round-world-message')).to_contain_text('Picked a moonpetal')
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.locator('#round-world-message')).not_to_contain_text('Picked')
    tap(page, 'Close request')
    reach(page, 456, 408, 'Pick an acorn')
    expect(page.locator('#guide-line')).not_to_contain_text('acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    expect(page.locator('#round-world-message')).to_contain_text('Picked a moonpetal')
    page.emulate_media(reduced_motion='reduce')
    reach(page, 360, 408, 'Open the cauldron')
    panel = page.get_by_role('dialog', name='Cauldron')
    expect(panel).to_be_visible()
    expect(panel.locator('#recipe-pictures b')).to_have_text(['2 moonpetals', '1 acorn', 'Half a jug'])
    expect(page.locator('#round-world-message')).not_to_contain_text('Picked')
    mute = panel.get_by_role('button', name='Mute world sounds')
    mute.tap()
    expect(mute).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Pour')
    expect(page.locator('#round-message')).to_have_text('💧Fill the jug first.')
    picture = panel.locator('#pot-picture')
    empty = pot_still(picture)
    tap(page, 'Fill halfway')
    expect(page.locator('#mix-jug .filled')).to_have_count(1)
    expect(page.locator('#poured-jug .filled')).to_have_count(0)
    assert pot_still(picture) == empty, 'selecting a jug fill changed the painted pot'
    cdp = context.new_cdp_session(page)
    jug = panel.locator('#mix-jug')
    touch(cdp, 'touchStart', (0, *centre(jug)))
    touch(cdp, 'touchMove', (0, *centre(picture)))
    expect(panel.locator('#held-jug .filled')).to_have_count(1)
    panel.locator('#stir').press('Enter')
    expect(panel.locator('#poured-jug .filled')).to_have_count(0)
    touch(cdp, 'touchCancel')
    expect(panel.locator('#held-jug')).to_have_count(0)
    expect(jug.locator('.filled')).to_have_count(1)
    drag_to_pot(cdp, jug, picture)
    expect(page.locator('#round-message')).to_contain_text('Water in the pot.')
    expect(page.locator('#mix-jug .filled')).to_have_count(0)
    expect(page.locator('#poured-jug .filled')).to_have_count(1)
    assert pot_still(picture) != empty, 'pouring left the painted pot empty'
    page.emulate_media(reduced_motion='no-preference')
    tap(page, 'Fill halfway')
    panel.locator('#poured-jug').tap()
    expect(jug.locator('.filled')).to_have_count(1)
    jug.tap()
    expect(page.locator('#poured-jug .filled')).to_have_count(2)
    tap(page, 'Fill halfway')
    tap(page, 'Pour')
    expect(page.locator('#poured-jug .jug-picture')).to_have_count(2)
    expect(page.locator('#poured-jug .filled')).to_have_count(3)
    acorn = panel.get_by_role('button', name='Add an acorn')
    in_pot = panel.locator('#remove-acorn [data-count]')
    drag_to_pot(cdp, acorn, picture, cancel=True)
    expect(in_pot).to_have_text('0')
    expect(page.locator('#bag-acorn')).to_have_text('1')
    drag_to_pot(cdp, acorn, picture)
    expect(in_pot).to_have_text('1')
    expect(page.locator('#bag-acorn')).to_have_text('0')
    # Taps, straight strokes, wobbles and cancelled turns cannot spend a mix.
    picture.tap()
    x, y = centre(picture)
    for dx in (4, 65):
        touch(cdp, 'touchStart', (0, x - dx, y))
        touch(cdp, 'touchMove', (0, x + dx, y))
        touch(cdp, 'touchEnd')
    sweep(cdp, picture, 1, 'touchCancel')
    expect(in_pot).to_have_text('1')
    sweep(cdp, picture, 1)
    expect(page.locator('#round-message')).to_contain_text('Too much water', timeout=1000)
    expect(page.locator('#poured-label')).to_have_text('You poured')
    expect(page.locator('#poured-jug .filled')).to_have_count(3)
    expect(page.locator('#recipe-jug .filled')).to_have_count(1)
    expect(in_pot).to_have_text('0')
    expect(page.locator('#bag-acorn')).to_have_text('1')

    add_petal = panel.get_by_role('button', name='Add a moonpetal')
    pot = page.locator('#pot-drop')
    drag_to_pot(cdp, add_petal, pot, cancel=True)
    expect(page.locator('#bag-petal')).to_have_text('2')
    drag_to_pot(cdp, add_petal, pot)
    expect(page.locator('#bag-petal')).to_have_text('1')
    expect(page.locator('#poured-label')).to_have_text('In the pot')
    expect(page.locator('#poured-jug .filled')).to_have_count(0)
    add_petal.press('Enter')
    expect(page.locator('#remove-petal [data-items]')).to_have_text('🌸🌸')
    tap(page, 'Add an acorn')
    tap(page, 'Fill halfway')
    page.locator('#cauldron-help summary').tap()
    expect(page.locator('#help-jug .filled')).to_have_count(1)
    page.locator('#cauldron-help summary').tap()
    expect(page.locator('#remove-petal [data-count]')).to_have_text('2')
    expect(page.locator('#mix-jug .filled')).to_have_count(1)
    panel.get_by_role('button', name='Pour', exact=True).press('Enter')
    page.emulate_media(reduced_motion='reduce')
    sweep(cdp, picture, -1)
    cdp.detach()
    expect(page.locator('#round-message')).to_contain_text('A mending potion!', timeout=1000)
    bottle = pot_still(picture)
    tap(page, 'Choose Fire magic')
    fire = pot_still(picture)
    assert fire != bottle, 'choosing Fire did not change the bottle'
    page.keyboard.press('Escape')
    expect(panel).to_have_count(0)
    expect(page.get_by_role('button', name='Mute world sounds')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#potion-bag')).to_be_visible()
    expect(page.locator('#bag-petal')).to_have_text('0')
    tap(page, 'Open the cauldron')
    expect(page.locator('#mix-done')).to_contain_text('neighbour')
    assert pot_still(picture) == fire, 'the carried bottle changed on reopening'
    tap(page, 'Close cauldron')
    page.emulate_media(reduced_motion='no-preference')

    expect(page.locator('#guide-line')).to_contain_text('neighbour')
    tap_world(page, 264, 408)
    neighbour = page.get_by_role('button', name='Talk to the neighbour')
    expect(neighbour).to_be_visible()
    walking['wait_for_position'](page, 264, 408)
    camera = walking['state'](page)['camera']
    canvas = page.locator('#game canvas').bounding_box()
    scale = canvas['width'] / camera['width']
    # Check the repaired roof and hayloft beside Pip, clear of the guide and traveller.
    barn_view = {'x': canvas['x'] + (155 - camera['x']) * scale, 'y': canvas['y'] + (399 - camera['y']) * scale,
                 'width': 68 * scale, 'height': 60 * scale}
    broken_barn = page.screenshot(clip=barn_view)
    neighbour.tap()
    tap(page, 'Offer potion')
    tap(page, 'Colour 1')
    tap(page, 'Finish repair')
    expect(page.locator('#barn-result')).to_contain_text('The barn is mended!')
    expect(page.locator('#guide')).to_be_hidden()
    expect(page.locator('#potion-bag')).to_be_hidden()
    tap(page, 'Close request')
    assert page.screenshot(clip=barn_view) != broken_barn, 'barn pixels did not change'
    tap(page, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='The barn is mended!')).to_be_visible()
    expect(page.get_by_role('button', name='Offer potion')).to_have_count(0)
    elapsed = time.monotonic() - began
    assert elapsed < 120, elapsed
    page.reload()
    walking['start_visit'](page)
    expect(page.locator('#bag-petal')).to_have_text('0')
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='Can you mend my barn?')).to_be_visible()
    assert page.evaluate('() => Object.entries(localStorage).sort()') == saved_bytes
    assert page.evaluate('async () => (await navigator.serviceWorker.getRegistrations()).length') == 0
    assert all(urlsplit(url.removeprefix('blob:')).netloc == urlsplit(origin).netloc for url in requests), requests
    assert not errors, errors
    print(f'Tablet touch and keyboard: complete repair, cancellation, feedback, Help, reload, and saves passed ({elapsed:.1f}s).')
    context.close()


def check_short_landscape(browser, origin):
    page = browser.new_page(viewport={'width': 568, 'height': 320}, service_workers='block', has_touch=True)
    page.add_init_script("speechSynthesis.getVoices = () => [{localService: true, lang: 'en-US'}]")
    page.goto(origin + '/world/')
    walking['start_visit'](page)
    expect(page.locator('#hear-guide')).to_be_visible()

    # Pip still waits for a conversation. Each painted ingredient takes one tap.
    walking['tap_visible'](page, 264, 408 - 19)
    walking['wait_for_position'](page, 264, 408)
    tap(page, 'Talk to the neighbour')
    tap(page, 'Close request')
    for x, y, item, total in ((312, 312, 'petal', 1), (456, 408, 'acorn', 1), (552, 312, 'petal', 2)):
        walking['tap_visible'](page, x, y - 19)
        walking['wait_for_position'](page, x, y)
        expect(page.locator('#bag-' + item)).to_have_text(str(total))

    # Check the foot before the centre tap moves the camera away from the last flower.
    camera = walking['state'](page)['camera']
    assert page.locator('#game canvas').evaluate("""(canvas, view) => {
        const box = canvas.getBoundingClientRect();
        return document.elementFromPoint(box.x + (360 - view.x) * box.width / view.width,
            box.y + (408 - view.y) * box.height / view.height) === canvas;
    }""", camera), ('a control covers the foot of the pot', camera)
    walking['tap_visible'](page, 360, 388)
    tap(page, 'Open the cauldron')
    expect(page.get_by_role('dialog', name='Cauldron')).to_be_visible()
    page.close()
    print('Short landscape: clear taps on Pip, ingredients and cauldron passed.')


def check_portrait(browser, origin):
    page = browser.new_page(viewport={'width': 390, 'height': 650}, service_workers='block', has_touch=True, reduced_motion='reduce')
    page.goto(origin + '/world/')
    walking['start_visit'](page)
    reach(page, 360, 408, 'Open the cauldron')
    for label in ('Fill halfway', 'Fill to the top', 'Pour', 'Stir'):
        button = page.get_by_role('button', name=label, exact=True)
        box = button.bounding_box()
        assert box['width'] >= 44 and box['height'] >= 44, (label, box)
    tap(page, 'Stir')
    expect(page.locator('#round-message')).to_contain_text('The pot is empty.')
    assert page.locator('#round-message [data-picture]').evaluate('element => element.getAnimations().length') == 0
    assert page.locator('#cauldron-panel').evaluate('dialog => dialog.scrollWidth <= dialog.clientWidth')
    print('Canvas portrait: touch targets, dialog overflow, and still feedback passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                play_round(browser, server, origin)
                check_short_landscape(browser, origin)
            with pw.chromium.launch(args=['--disable-webgl'], **options) as browser:
                check_portrait(browser, origin)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
