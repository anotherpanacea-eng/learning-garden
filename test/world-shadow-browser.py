"""Cast a borrowed shadow trick without spending a potion or changing the pot."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm, walking, tap, use = (parity[key] for key in ('farm', 'walking', 'tap', 'use'))


def pot_state(page):
    return page.locator('#cauldron-panel').evaluate('''panel => ({
      amounts: [...panel.querySelectorAll('#pot-ingredients [data-count], #mix-ingredients [data-count]')]
        .map(el => el.textContent),
      jug: panel.querySelector('#mix-jug').getAttribute('aria-label'),
      poured: panel.querySelector('#poured-jug').getAttribute('aria-label'),
      label: panel.querySelector('#poured-label').textContent,
      message: panel.querySelector('#round-message').textContent,
      picture: panel.querySelector('#pot-picture').toDataURL()
    })''')


def lamp_drag(page, cdp, start, end, cancel=False):
    box = page.locator('#shadow-stage').bounding_box()
    def point(p):
        return (0, box['x'] + p[0] * box['width'] / 960, box['y'] + p[1] * box['height'] / 580)
    walking['touch'](cdp, 'touchStart', point(start))
    walking['touch'](cdp, 'touchMove', point(end))
    walking['touch'](cdp, 'touchCancel' if cancel else 'touchEnd')


def choose_school(page, picture, school):
    farm['panel'](page)
    seed = json.dumps({'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'bag': {'petal': 3, 'mushroom': 1}, 'picked': [], 'potion': True, 'job': 'barn', 'places': {},
    }}).encode()
    page.locator('#farm-file').set_input_files({'name': 'first-potion.json', 'mimeType': 'application/json', 'buffer': seed})
    tap(page, f'Choose {picture}')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    use(page, 360, 408, 'Open the cauldron')
    tap(page, f'Choose {school} magic')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')


def portrait(page):
    page.set_viewport_size({'width': 390, 'height': 650})
    choose_school(page, 'Bee', 'Visions')
    before = farm['get_farms'](page)
    tap(page, 'Cast shadows · Visions')
    stage, status, cast = (page.locator('#shadow-' + key) for key in ('stage', 'status', 'cast'))
    tap(page, 'Lamp middle')
    expect(status).to_contain_text('Duck sees a teapot')
    friends = cast.text_content()
    tap(page, 'Lift Wick')
    visions = stage.screenshot()
    tap(page, 'Borrow Invisibility')
    expect(status).to_contain_text('Put Wick back')
    expect(cast).to_have_text(friends)
    borrowed = stage.screenshot()
    assert borrowed != visions, 'the lamp must visibly change even with Wick lifted'
    tap(page, 'Show me')
    tap(page, 'Back')
    expect(status).to_contain_text('Put Wick back')
    assert stage.screenshot() == borrowed
    tap(page, 'Put Wick back')
    expect(status).to_contain_text('Shadow on Duck. Tap the lamp!')
    expect(cast).to_have_text(friends)
    box = stage.bounding_box()
    for joke in ('Where’s Duck?', 'Peekaboo, Duck!'):
        stage.tap(position={'x': box['width'] / 2, 'y': box['height'] * 505 / 580})
        expect(status).to_contain_text(joke)
    tap(page, 'Back to the cauldron')
    expect(page.get_by_role('button', name='Cast shadows · Visions')).to_be_focused()
    assert farm['get_farms'](page) == before


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    choose_school(page, 'Sunflower', 'Invisibility')
    before = farm['get_farms'](page)
    assert before[0]['progress']['potion'] is True
    own_school = before[0]['progress']['school']
    pot_before = pot_state(page)
    cast = page.get_by_role('button', name='Cast shadows · Invisibility', exact=True)
    expect(cast).to_be_visible()
    cast.tap()
    theatre, stage = page.locator('#shadow-theatre'), page.locator('#shadow-stage')
    status = page.locator('#shadow-status')
    expect(theatre).to_have_js_property('tagName', 'DIALOG')
    expect(page.locator('#cauldron-panel')).to_have_js_property('open', True)
    expect(status).to_have_attribute('role', 'status')
    middle = page.locator('#shadow-middle')
    middle.focus()
    page.keyboard.down('Enter')
    expect(status).to_contain_text('Duck')
    first = status.inner_text()
    page.keyboard.down('Enter')  # Native key repeat must not cast the second joke.
    page.keyboard.up('Enter')
    expect(status).to_have_text(first)
    middle.tap()
    expect(status).to_contain_text('Peekaboo')
    expect(status).to_contain_text('Duck')
    cdp = context.new_cdp_session(page)
    before_drag = stage.evaluate('canvas => canvas.toDataURL()')
    before_message = status.inner_text()
    lamp_drag(page, cdp, (480, 505), (208, 505), cancel=True)
    expect(status).to_have_text(before_message)
    assert stage.evaluate('canvas => canvas.toDataURL()') == before_drag, 'cancel must restore the lamp and hats'
    # A second finger on the opposite stop must not cast either trick.
    rect = stage.bounding_box()
    left = (0, rect['x'] + rect['width'] * 208 / 960, rect['y'] + rect['height'] * 505 / 580)
    right = (1, rect['x'] + rect['width'] * 752 / 960, left[2])
    walking['touch'](cdp, 'touchStart', left)
    walking['touch'](cdp, 'touchStart', left, right)
    walking['touch'](cdp, 'touchEnd')
    assert stage.evaluate('canvas => canvas.toDataURL()') == before_drag
    lamp_drag(page, cdp, (480, 505), (752, 505))
    expect(status).to_contain_text('Frog')
    page.locator('#shadow-left').tap()
    expect(status).to_contain_text('Bear')
    # Removing the blocker must leave existing friends and hats available on return.
    hats_before = stage.evaluate('canvas => canvas.toDataURL()')
    page.locator('#shadow-wick').tap()
    unblocked = stage.evaluate('canvas => canvas.toDataURL()')
    page.locator('#shadow-left').tap()
    assert stage.evaluate('canvas => canvas.toDataURL()') == unblocked, 'no cutout must mean no new trick'
    page.locator('#shadow-wick').tap()
    assert stage.evaluate('canvas => canvas.toDataURL()') == hats_before, 'putting Wick back restores the exact show'
    middle.tap()
    expect(status).to_have_text(first)  # The third cast starts the disappearing act over.
    hint_before = stage.evaluate('canvas => canvas.toDataURL()')
    page.locator('#shadow-help').tap()
    page.locator('#shadow-help').tap()
    assert stage.evaluate('canvas => canvas.toDataURL()') == hint_before, 'hint must return the existing performance'
    page.locator('#shadow-sound').tap()
    expect(page.locator('#shadow-sound')).to_have_attribute('aria-pressed', 'true')
    page.locator('#shadow-loan').tap()
    page.locator('#shadow-right').tap()
    expect(status).to_contain_text('Frog')
    page.keyboard.press('Escape')
    expect(theatre).to_be_hidden()
    expect(cast).to_be_focused()
    assert pot_state(page) == pot_before
    assert farm['get_farms'](page) == before, 'theatre play and borrowing must not write or spend the potion'
    cdp.detach()
    tap(page, 'Carry the potion')
    use(page, 264, 408, 'Talk to the neighbour')
    parity['finish_building'](page, 3)

    # The same theatre must also return to a partially measured, unfinished recipe.
    use(page, 360, 408, 'Open the cauldron')
    for action in ('Add a moonpetal', 'Add a moonpetal', 'Add a mushroom', 'Fill to mark 1 of 4', 'Pour', 'Fill halfway'):
        tap(page, action)
    pot_before, before = pot_state(page), farm['get_farms'](page)
    expect(cast).to_have_text('Cast shadows · Invisibility')
    cast.tap()
    page.locator('#shadow-loan').tap()
    page.locator('#shadow-left').tap()
    expect(status).to_contain_text('Bear')
    page.locator('#shadow-close').tap()
    expect(theatre).to_be_hidden()
    expect(cast).to_be_focused()
    assert pot_state(page) == pot_before, 'borrowed magic must preserve all bag, pot and jug amounts'
    assert farm['get_farms'](page) == before
    assert before[0]['progress']['school'] == own_school
    expect(cast).to_have_text('Cast shadows · Invisibility')
    tap(page, 'Close cauldron')
    portrait(page)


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
                print('Shadow theatre: held potion, repeated spell, held key, cancelled and completed touch, cutout, hint, loan, mute and unchanged unfinished pot passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
