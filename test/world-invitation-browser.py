"""Pip's leak is optional play; the barn potion can be carried without a school."""
import os
from pathlib import Path
import re
import runpy
from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm, walking, tap = parity['farm'], parity['walking'], parity['tap']
use = parity['use']


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    farm['create'](page, 'Sunflower')
    use(page, 264, 408, 'Talk to the neighbour')
    request = page.locator('#barn-request')
    expect(request.get_by_role('img', name='One half jug', exact=True)).to_be_visible()
    for control in ('#pip-nose', '#pip-bucket'):
        expect(page.locator(control)).to_be_visible()
        expect(page.locator(control)).to_have_js_property('tagName', 'BUTTON')
    before = saved(page)
    aside = page.locator('#pip-aside')
    previous = aside.inner_text()
    page.locator('#pip-nose').tap()
    expect(aside).not_to_have_text(previous)
    expect(aside).not_to_be_empty()
    previous = aside.inner_text()
    page.locator('#pip-bucket').focus()
    page.keyboard.press('Enter')
    expect(aside).not_to_have_text(previous)
    mute = request.get_by_role('button', name='Mute world sounds', exact=True)
    mute.tap()
    expect(mute).to_have_attribute('aria-pressed', 'true')
    previous = aside.inner_text()
    page.locator('#pip-nose').focus()
    page.keyboard.press('Space')
    expect(aside).not_to_have_text(previous)
    assert saved(page) == before, 'jokes, keyboard play and mute never write progress'
    mute.tap()
    tap(page, 'I’ll help')
    for x, y, action in ((312, 312, 'Pick a moonpetal'), (456, 408, 'Pick an acorn'), (552, 312, 'Pick a moonpetal')):
        farm['reach'](page, x, y, action)
    use(page, 360, 408, 'Open the cauldron')
    for action in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway'):
        tap(page, action)
    before_help = saved(page)
    page.locator('#cauldron-help summary').tap()
    expect(page.locator('#help-jug .filled')).to_have_count(1)
    page.locator('#cauldron-help summary').tap()
    expect(page.locator('#mix-jug .filled')).to_have_count(1)
    assert saved(page) == before_help
    tap(page, 'Pour')
    tap(page, 'Stir')
    expect(page.locator('#round-message')).to_contain_text('A mending potion!')
    ready = saved(page)[0]
    assert ready['progress']['potion'] is True
    assert not ready['progress'].get('school')
    assert 'barn' not in ready['progress']['places']
    expect(page.locator('#carry-potion')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#cauldron-panel')).to_be_hidden()
    expect(page.locator('#potion-bag')).to_be_visible()
    assert saved(page)[0] == ready, 'carrying neither delivers nor chooses a school'
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#potion-bag')).to_be_visible()
    assert saved(page)[0] == ready
    use(page, 264, 408, 'Talk to the neighbour')
    expect(request.get_by_role('button', name='Offer potion', exact=True)).to_be_visible()
    for action in ('Offer potion', 'Colour 2', 'Finish repair'):
        tap(page, action)
    expect(page.locator('#pip-nose')).to_be_hidden()
    expect(page.locator('#pip-bucket')).to_be_hidden()
    expect(page.locator('#potion-bag')).to_be_hidden()
    expect(page.locator('#pip-thanks')).to_contain_text(re.compile('last boat', re.I))
    tap(page, 'Paint it')
    tap(page, 'Colour 4')
    tap(page, 'Finish repair')
    progress = saved(page)[0]['progress']
    assert progress['places']['barn']['colour'] == 3
    assert progress['potion'] is False and not progress.get('school')
    expect(page.locator('#pip-thanks')).to_contain_text(re.compile('last boat', re.I))
    tap(page, 'Make a lantern with Pip')
    expect(page.locator('#valley')).to_be_visible()
    expect(page.locator('#day-text')).to_contain_text(re.compile('last boat', re.I))
    expect(page.get_by_role('button', name='Blue', exact=True)).to_be_visible()
    context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                play(page, context, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Pip invitation: native leak play, silent keyboard, no joke writes, jug help, optional school, carry/offline return, painted repair and last-boat invitation passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
