"""Knock with Pip in a saved farm, visit again from the valley and hear it offline."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

prior = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
voice = runpy.run_path(str(Path(__file__).with_name('world-narration-browser.py')))
farm = prior['farm']
tap = prior['tap']
records = prior['records']
action = prior['story_action']


def journey(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
    context.add_init_script(voice['voice']['PROBE'])
    page = context.new_page()
    page.set_default_timeout(18000)
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    voice['voice']['start_visit'](page, origin)
    prior['open_story'](page)
    action(page, 'Morning at the farm')
    action(page, 'Read the label')
    expect(page.get_by_role('button', name='Ask around')).to_have_count(0)
    prior['close_story'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['create'](page, 'Sunflower')
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    prior['open_story'](page)
    for step in ('Morning at the farm', 'Read the label', 'Keep it safe'):
        action(page, step)
    before = records(page)
    action(page, 'Ask around')
    doors = page.locator('#keeper-doors button')
    expect(doors).to_have_count(6)
    assert records(page) == before
    # Touch the illustrated buildings, not just the little signs.
    old_door = doors.first.element_handle()
    box = page.locator('#keeper-scene').bounding_box()
    page.touchscreen.tap(box['x'] + box['width'] * 5/6, box['y'] + box['height'] * 3/4)
    expect(page.locator('#keeper-title')).to_have_text('The miller')
    expect(page.locator('#keeper-copy')).to_contain_text('I never knew their name')
    kept = records(page)
    assert kept[0]['progress']['story'] == {'parcel': True, 'asked': ['mill']}
    old_door.evaluate('door => door.click()')
    assert records(page) == kept
    starts = voice['reading'](page, '#keeper-hear', 2)
    page.locator('.pip-thought summary').tap()
    expect(page.locator('.pip-thought p')).to_be_visible()

    def still():
        return page.locator('#keeper-scene').evaluate('c => c.toDataURL()')

    end = still()
    tap(page, 'Watch again')
    assert still() != end
    tap(page, 'Watch again')
    assert still() == end
    assert records(page) == kept
    action(page, 'Back to the street')
    voice['stopped'](page, starts)
    expect(page.locator('#keeper-doors [aria-description]')).to_have_count(1)
    prior['close_story'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Brook mill')
    tap(page, 'Ask the miller')
    expect(page.locator('#keeper-title')).to_have_text('The miller')
    assert records(page) == kept
    action(page, 'Back to the street')
    page.set_viewport_size({'width': 320, 'height': 568})
    for i, line in enumerate(('I’d want one', 'I keep bread', 'somewhere', 'Mrs Keeping', 'Probably')):
        doors.nth(i).press('Enter')
        expect(page.locator('#keeper-copy')).to_contain_text(line)
        if i == 1:
            page.evaluate('__voiceProbe.fail = true')
            page.locator('#keeper-hear').press('Space')
            expect(page.locator('#voice-keeper-status')).to_contain_text('Your pages are drying nicely.')
            page.evaluate('__voiceProbe.fail = false')
        assert page.locator('#keeper').evaluate('d => d.scrollWidth <= d.clientWidth')
        action(page, 'Back to the street')
    expect(page.locator('#keeper-doors [aria-description]')).to_have_count(6)
    full = records(page)
    assert full[0]['progress']['story']['asked'] == ['mill', 'cafe', 'bakery', 'library', 'post', 'gate']
    action(page, 'Back to the book')
    action(page, 'Welcome-back supper')
    expect(page.get_by_role('button', name='Serve supper', exact=True)).to_be_visible()
    assert records(page) == full
    prior['close_story'](page)
    farm['reload_farm'](page, 'Sunflower')
    prior['open_story'](page)
    action(page, 'Ask around')
    expect(page.locator('#keeper-doors [aria-description]')).to_have_count(6)
    prior['close_story'](page)
    farm['panel'](page)
    copied = json.loads(farm['download'](page, 'Save a copy'))
    assert copied['progress']['story'] == full[0]['progress']['story']
    assert not errors, errors
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with prior['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                journey(browser, f'http://127.0.0.1:{server.server_port}')
                print('Pip’s visits: picture and keyboard, local doors, fallback, cancellation, offline return and export passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
