"""Start beside another farm and follow the visible Story direction, including offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = story['farm']
tap = farm['tap']


def choose(page):
    farm['panel'](page)
    tap(page, 'Choose a farm')
    expect(page.locator('#start-new-farm')).to_be_visible()


def check(page, words):
    hint = page.locator('#story-direction')
    expect(hint).to_be_in_viewport(ratio=1)
    expect(hint).to_contain_text(words)
    expect(page.locator('#story-tag')).to_be_in_viewport(ratio=1)
    expect(page.locator('#story-tag')).to_have_accessible_description('Story → ' + words)


def seed(page, stories):
    page.evaluate("""async stories => {
      const {openFarmStore} = await import('./farm-store.mjs');
      const {emptyProgress} = await import('./farm-data.mjs');
      const store = await openFarmStore(indexedDB);
      for (const [picture, story] of Object.entries(stories)) {
        const result = await store.create({id: crypto.randomUUID(), picture, progress: {...emptyProgress(), story}});
        if (result.status !== 'saved') throw Error(result.status);
      }
    }""", stories)


def opening(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 820, 'height': 1180})
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['create'](page, 'Sunflower')
    farm['panel'](page)
    page.locator('#hero-name').fill('Clover')
    tap(page, 'Save name')
    page.locator('#close-grown-up').tap()
    page.locator('#mute-world').tap()
    check(page, 'Open parcel')
    page.locator('#story-direction span').tap()
    for action in ('Morning at the farm', 'Read the label', 'Keep it safe'):
        story['story_action'](page, action)
    story['close_story'](page)
    check(page, 'Serve supper at the café')
    before = story['records'](page)
    assert before[0]['heroName'] == 'Clover' and before[0]['progress']['story']['parcel']

    choose(page)
    page.locator('#start-new-farm').focus()
    page.keyboard.down('Enter')
    expect(page.locator('#new-farm-pictures button').first).to_be_focused()
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(page.locator('#confirm-farm')).to_be_disabled()
    tap(page, 'Choose Bee')
    # Simulate the new record failing to commit, after a successful selection.
    page.evaluate("""() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function(...args) {
        IDBObjectStore.prototype.add = add;
        const request = add.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    tap(page, 'Create farm')
    expect(page.locator('#farm-preview')).to_contain_text('could not be saved')
    page.keyboard.press('Escape')
    expect(page.locator('#start-new-farm')).to_be_focused()
    tap(page, 'Back to this visit')
    check(page, 'Serve supper at the café')
    assert story['records'](page) == before

    page.reload()
    page.set_viewport_size({'width': 320, 'height': 568})
    tap(page, 'Start a new farm')
    expect(page.get_by_role('button', name='Choose Sunflower', exact=True)).to_have_count(0)
    tap(page, 'Choose Bee')
    assert farm['get_farms'](page) == before
    tap(page, 'Create farm')
    expect(page.locator('#watch-storm')).to_be_visible()
    tap(page, 'Enter the valley')
    check(page, 'Open parcel')
    expect(page.locator('#farm-hero-name')).to_be_empty()
    assert story['row'](page, '1')['progress'] == {'bag': {}, 'picked': [], 'potion': False, 'places': {}}
    assert story['row'](page) == before[0]
    story['open_story'](page)
    story['story_action'](page, 'Welcome-back supper')
    story['story_action'](page, 'Serve supper')
    story['table'](page, 1, picture='1')
    page.locator('#counter-close').tap()
    check(page, 'Café · Serve table 2')
    both = story['records'](page)
    assert len(both) == 2
    ctx.set_offline(True)
    for picture, words in [('Sunflower', 'Serve supper at the café'), ('Bee', 'Café · Serve table 2')]:
        farm['reload_farm'](page, picture)
        check(page, words)
        assert story['records'](page) == both
    assert not errors, errors
    ctx.close()


def varied_starts(browser, origin):
    ctx = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    farm['begin'](page, origin)
    farm['explore'](page)
    offered = dict(page=True, market=True, garden='morning', birthday=True)
    seed(page, {**{str(i): {} for i in range(12)}, '0': {'tables': 6}, '1': {'tables': 6, 'parcel': True},
                '2': {'page': True}, '3': {'page': True, 'market': True}, '4': offered,
                '5': dict(offered, celebrated=True), '6': {'arrival': {'choice': 'mended'}}})
    for pic, words in [('Sunflower', 'Find the parcel'), ('Bee', 'Follow Dot'),
                       ('Snail', 'Offer an idea · Try Weekly market'), ('Frog', 'Offer an idea · Try Garden book'),
                       ('Moon', 'Celebrate'), ('Owl', 'Read Nuria’s letter'), ('Sprig', 'Read Page 1')]:
        choose(page)
        farm['pick_farm'](page, pic)
        check(page, words)

    choose(page)
    tap(page, 'Just explore')
    story['open_story'](page)
    for action in ('Morning at the farm', 'Read the label', 'Keep it safe'):
        story['story_action'](page, action)
    story['close_story'](page)
    choose(page)
    tap(page, 'Start a new farm')
    expect(page.locator('#farm-preview')).to_contain_text('unsaved visit')
    tap(page, 'Cancel')
    tap(page, 'Back to this visit')
    check(page, 'Serve supper at the café')
    choose(page)
    tap(page, 'Start a new farm')
    expect(page.locator('#new-farm-pictures button')).to_have_count(12)
    tap(page, 'Choose Sunflower 2')
    seed(page, {'12': {'parcel': True}})
    old = farm['get_farms'](page)
    tap(page, 'Create farm')
    expect(page.locator('#farm-preview')).to_contain_text('taken')
    expect(page.locator('#confirm-farm')).to_be_disabled()
    tap(page, 'Choose Bee 2')
    tap(page, 'Create farm')
    tap(page, 'Enter the valley')
    check(page, 'Open parcel')
    assert [r for r in story['records'](page) if r['picture'] != '13'] == old
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            for test in (opening, varied_starts):
                test(browser, f'http://127.0.0.1:{server.server_port}')
                print(test.__name__, 'passed', flush=True)
