"""Bobbin is free play before and after a repair, with no farm progress of its own."""
import json
import os
from pathlib import Path
import re
import runpy
from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm, walking, tap, use = (parity[key] for key in ('farm', 'walking', 'tap', 'use'))


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    seed = json.dumps({'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'bag': {'petal': 3, 'mushroom': 1}, 'picked': [], 'potion': True, 'job': 'shopA',
        'places': {'barn': {'state': 'mended', 'colour': 2}},
    }}).encode()
    page.locator('#farm-file').set_input_files({'name': 'shop-potion.json', 'mimeType': 'application/json', 'buffer': seed})
    tap(page, 'Choose Sunflower')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    before = farm['get_farms'](page)
    use(page, 1656, 552, 'Visit the first shop')
    invitation = page.locator('#clockwork-open')
    expect(invitation).to_have_accessible_name('Wind up the mouse')
    expect(invitation).to_have_accessible_description('')
    expect(invitation).to_have_js_property('tagName', 'BUTTON')
    invitation.tap()
    toy = page.locator('#clockwork')
    status, count = page.locator('#clockwork-status'), page.locator('#clockwork-count')
    wind = toy.get_by_role('button', name='Wind', exact=True)
    expect(wind).to_be_focused()
    expect(status).to_have_attribute('role', 'status')
    expect(status).to_contain_text('3 steps right')
    expect(count).to_have_text('0')
    wind.tap()
    track = page.locator('#clockwork-track').bounding_box()
    client = context.new_cdp_session(page)

    def drag(end):
        for event, pos in [('Start', .1), ('Move', .4), ('Move', .74), (end, None)]:
            points = [] if pos is None else [{'x': track['x'] + pos * track['width'],
                                              'y': track['y'] + .7 * track['height']}]
            client.send('Input.dispatchTouchEvent', {'type': 'touch' + event, 'touchPoints': points})

    drag('Cancel')
    expect(count).to_have_text('1')
    drag('End')
    client.detach()
    expect(count).to_have_text('4')
    page.emulate_media(reduced_motion='no-preference')
    toy.get_by_role('button', name='Go', exact=True).dblclick()
    expect(toy).to_have_attribute('data-result', 'past')
    page.emulate_media(reduced_motion='reduce')
    expect(status).to_contain_text('1 step left')
    expect(toy.get_by_role('button', name='Again', exact=True)).to_have_count(0)
    page.keyboard.press('Escape')
    expect(toy).to_be_hidden()
    expect(invitation).to_be_focused()
    assert farm['get_farms'](page) == before, 'sample must preserve the held potion and farm revision'

    tap(page, 'Offer potion')
    expect(invitation).to_be_hidden()
    tap(page, 'Colour 3')
    tap(page, 'Toy shop')
    farm['reload_farm'](page, 'Sunflower')
    expect(toy).to_be_hidden()
    expect(page.locator('#potion-bag')).to_be_visible()
    assert farm['get_farms'](page) == before, 'an interrupted business decision must not spend the potion'
    use(page, 1656, 552, 'Visit the first shop')
    parity['finish_building'](page, 3, 'Toy shop')
    # Walk away and return to the actual repaired business.
    use(page, 264, 408, 'Talk to the neighbour')
    tap(page, 'Close request')
    use(page, 1656, 552, 'Visit the first shop')
    expect(page.get_by_role('button', name='Paint it', exact=True)).to_be_visible()
    before = farm['get_farms'](page)
    expect(invitation).to_have_accessible_description('Toy shop')
    invitation.tap()
    expect(page.locator('#clockwork-title')).to_contain_text(re.compile('Toy shop', re.I))
    expect(wind).to_be_focused()
    expect(count).to_have_text('0')
    toy.get_by_role('button', name='Go', exact=True).press('Enter')
    expect(toy).to_have_attribute('data-result', 'sleep')
    expect(count).to_have_text('0')
    for _ in range(2):
        wind.tap()
    tap(page, 'Undo')
    expect(count).to_have_text('1')
    wind.press('Space')
    expect(count).to_have_text('2')
    tap(page, 'Go')
    expect(toy).to_have_attribute('data-result', 'short')
    expect(status).to_contain_text('1 step right')
    expect(count).to_have_text('0')
    expect(toy.get_by_role('button', name='Again', exact=True)).to_have_count(0)
    wind.tap()
    tap(page, 'Show me')
    tap(page, 'Back to Bobbin')
    expect(count).to_have_text('1')
    expect(status).to_contain_text('1 step right')
    tap(page, 'Go')
    expect(toy).to_have_attribute('data-result', 'catch')
    expect(toy.get_by_role('button', name='Go', exact=True)).to_have_count(0)
    tap(page, 'Again')
    expect(status).to_contain_text('4 steps left')
    expect(count).to_have_text('0')
    for _ in range(4):
        wind.tap()
    page.emulate_media(reduced_motion='no-preference')
    toy.get_by_role('button', name='Go', exact=True).press('Enter')
    page.keyboard.press('Shift+Tab')
    expect(wind).to_be_focused()
    expect(toy).to_have_attribute('data-result', 'catch')
    expect(toy.get_by_role('button', name='Again', exact=True)).to_be_focused()
    tap(page, 'Close toy')
    expect(invitation).to_be_focused()
    assert farm['get_farms'](page) == before, 'toy outcomes, help and replay must not write the farm'

    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    use(page, 1656, 552, 'Visit the first shop')
    invitation.tap()
    expect(page.locator('#clockwork-title')).to_contain_text(re.compile('Toy shop', re.I))
    expect(count).to_have_text('0')
    expect(status).to_contain_text('3 steps right')
    expect(wind).to_be_focused()
    tap(page, 'Close toy')
    expect(invitation).to_be_focused()
    assert farm['get_farms'](page) == before, 'offline return drops the toy but preserves the repaired shop'
    context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, context, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Clockwork: free sample, interrupted repair, Toy shop return, overshoot, zero/short/exact/reverse trips, undo, help, keyboard, focus, no farm writes and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
