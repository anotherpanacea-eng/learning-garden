"""Lose the network after the first download, before opening Pip’s parcel."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = story['farm']
action = story['story_action']
tap = story['tap']


def journey(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    page = context.new_page()
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    expect(page.locator('#offline-first')).to_be_visible()
    # The worker downloads its own copies. Only the page's requests count here.
    page.wait_for_function("""() => ['content/first-page.json', 'content/supper.json', 'supper-scene.mjs']
      .every(path => performance.getEntriesByName(new URL(path, location.href).href, 'resource')
        .some(entry => entry.responseStatus === 200 && entry.decodedBodySize > 0))""")
    assert page.evaluate('navigator.serviceWorker.controller === null')
    context.set_offline(True)
    farm['create'](page, 'Sunflower')

    story['open_story'](page)
    expect(page.locator('#keeper-title')).to_have_text('The night the dragons ran')
    # A full spoken-text fallback used to push every choice off a short screen.
    page.evaluate("window.speechSynthesis.getVoices = () => []")
    page.set_viewport_size({'width': 420, 'height': 320})
    page.locator('#keeper-hear').tap()
    expect(page.locator('#voice-keeper-status')).to_contain_text('Try Hear again')
    turn = page.locator('#keeper-turn')
    for _ in range(5):
        if turn.get_attribute('aria-label') == 'Back to picture':
            break
        turn.press('Enter')
    expect(page.locator('#keeper-buttons button').first).to_be_in_viewport(ratio=1)
    page.set_viewport_size({'width': 1024, 'height': 768})
    for step in ('Morning at the farm', 'Read the label', 'Keep it safe', 'Ask around'):
        action(page, step)
    tap(page, 'Mill · Ask the miller')
    expect(page.locator('#keeper-copy')).to_contain_text('I never knew their name')
    for step in ('Back to the book', 'Welcome-back supper', 'Serve supper'):
        action(page, step)
    for number in range(1, 7):
        story['table'](page, number)
        page.locator('#counter-next').tap()
    action(page, 'Follow Dot')
    action(page, 'Read the old map')
    story['read_map'](page)

    # Come back for ordinary free play with the same supper pack.
    for step in ('Open valley map', 'Travel to Willowbank', 'Serve Ember'):
        tap(page, step)
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 2 puffs each')
    expect(page.locator('#supper-gathering')).to_be_hidden()
    tap(page, 'Back to Willowbank')
    assert page.evaluate('navigator.serviceWorker.controller === null')
    saved = story['records'](page)
    assert saved[0]['progress']['story'] == {
        'parcel': True, 'asked': ['mill'], 'tables': 6, 'page': True, 'reading': 'short',
    }

    page.close()
    page = context.new_page()
    farm['begin'](page, origin)
    farm['pick_farm'](page, 'Sunflower')
    story['open_story'](page)
    expect(page.locator('#keeper-copy')).to_contain_text('Sponge')
    assert story['records'](page) == saved
    assert not errors, errors
    context.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                journey(browser, f'http://127.0.0.1:{server.server_port}')
                print('First tab offline: parcel, miller, six tables, readings, orchard, café and saved return passed.')
        finally:
            server.shutdown()
