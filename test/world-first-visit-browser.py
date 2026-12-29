"""Lose the network after the first download, before opening Pip’s parcel."""
from contextlib import ExitStack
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
    # The three preloads now arrive after Chromium's default 250 timing entries.
    page.add_init_script("performance.setResourceTimingBufferSize(1000)")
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
    # The music box follows the choices. Stop on the page that shows the action.
    morning = page.get_by_role('button', name='Morning at the farm', exact=True)
    for _ in range(5):
        if morning.evaluate("""button => {
            const r = button.getBoundingClientRect(), book = button.closest('#keeper-book').getBoundingClientRect();
            return r.top >= book.top && r.bottom <= book.bottom;
        }""") or turn.get_attribute('aria-label') == 'Back to picture':
            break
        turn.press('Enter')
    expect(morning).to_be_in_viewport(ratio=1)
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


def retries(browser, origin):
    # Fail the three page requests independently of any installed worker.
    context = browser.new_context(has_touch=True, service_workers='block')
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    with ExitStack() as aborted:
        for name in ('first-page.json', 'supper.json', 'supper-scene.mjs'):
            page.route('**/' + name, lambda route: route.abort(), times=1)
            aborted.enter_context(page.expect_event('requestfailed',
                                  predicate=lambda request, path=name: request.url.endswith('/' + path)))
        farm['begin'](page, origin)
    farm['explore'](page)
    tag = page.locator('#story-tag')
    context.set_offline(True)
    tag.tap()
    wait = page.locator('#keeper-wait')
    expect(wait).to_have_text('The pages are still drying. Try again soon.')
    page.keyboard.press('Escape')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    tap(page, 'Serve Ember')
    away = page.locator('#counter-away')
    expect(away).to_have_text('The neighbors are out. Try again soon.')
    tap(page, 'Back to Willowbank')
    tap(page, 'Back to the path')

    # Leave two slow retries. Let the book arrive after closing, and the
    # café failure after a successful re-entry. Neither may change the panel.
    context.set_offline(False)
    held = []
    page.route('**/first-page.json', lambda route: held.append(route), times=1)
    page.route('**/supper.json', lambda route: held.append(route), times=1)
    with page.expect_request('**/first-page.json'):
        tag.tap()
    expect(wait).to_have_text('Opening…')
    page.keyboard.press('Escape')
    with page.expect_event('requestfinished', predicate=lambda r: r.url.endswith('first-page.json')):
        held.pop().continue_()
    expect(page.locator('#keeper')).to_be_hidden()
    expect(wait).to_have_text('Opening…')
    assert page.locator('#keeper-book').evaluate('book => book.hidden')
    context.set_offline(True)
    tag.tap()
    expect(page.locator('#keeper-copy')).to_contain_text('Ember')
    page.keyboard.press('Escape')
    context.set_offline(False)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    with page.expect_request('**/supper.json'):
        tap(page, 'Serve Ember')
    expect(page.locator('#counter')).to_be_visible()
    tap(page, 'Back to Willowbank')
    tap(page, 'Serve Ember')
    plates = page.locator('#counter-spots button')
    expect(plates).to_have_count(2)
    with page.expect_event('requestfailed', predicate=lambda r: r.url.endswith('supper.json')):
        held.pop().abort()
    expect(away).to_be_empty()
    expect(page.locator('#counter-play')).to_be_visible()
    tap(page, 'Back to Willowbank')
    tap(page, 'Back to the path')

    # A cold ribbon gate cannot borrow supper. Supper still works afterwards.
    context.set_offline(True)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Bramble’s gate')
    tap(page, 'Tie ribbons')
    expect(away).to_have_text('The neighbors are out. Try again soon.')
    tap(page, 'Back to Bramble’s gate')
    tap(page, 'Back to the path')
    tag.tap()
    expect(page.locator('#keeper-copy')).to_contain_text('Ember')
    page.keyboard.press('Escape')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    tap(page, 'Serve Ember')
    expect(plates).to_have_count(2)
    expect(page.locator('#counter-play')).to_be_visible()
    assert not errors, errors
    context.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                journey(browser, f'http://127.0.0.1:{server.server_port}')
                retries(browser, f'http://127.0.0.1:{server.server_port}')
                print('First tab offline: retry, interruption, gate separation, parcel, miller, six tables, readings, orchard, café and saved return passed.')
        finally:
            server.shutdown()
