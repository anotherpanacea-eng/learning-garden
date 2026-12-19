"""Keep the storm parcel, serve six real tables and carry the first page offline."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm = valley['farm']
walking = farm['walking']
tap = farm['tap']
ORDERS = ((2, 2), (3, 2), (2, 3), (2, 2), (3, 2), (4, 3))


def records(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def row(page, picture='0'):
    return next(item for item in records(page) if item['picture'] == picture)


def story_action(page, label):
    page.locator('#keeper-buttons').get_by_role('button', name=label, exact=True).tap()


def story_on_path(page, served=0):
    back_to_path(page)
    tag = page.locator('#story-tag')
    expect(tag).to_be_visible()
    expect(tag).to_contain_text('Story', use_inner_text=True)
    expect(tag).to_have_accessible_name(re.compile('Story'))
    if served:
        expect(tag).to_contain_text(f'{served}/6', use_inner_text=True)
        expect(tag).to_have_accessible_name(re.compile(f'{served} of 6 tables served'))
    else:
        expect(tag).not_to_contain_text('/6', use_inner_text=True)
        expect(tag).not_to_have_accessible_name(re.compile('of 6 tables? served'))


def back_to_path(page):
    if page.locator('#valley').is_visible():
        tap(page, 'Back to the path')
    expect(page.locator('#valley')).to_be_hidden()


def open_story(page, from_map=False):
    back_to_path(page)
    if from_map:
        tap(page, 'Open valley map')
        expect(page.locator('#story-map')).to_be_visible()
        page.locator('#story-map').tap()
    else:
        # The global story entrance must never be clicked through the valley panel.
        expect(page.locator('#valley')).to_be_hidden()
        page.locator('#story-tag').tap()
    expect(page.locator('#keeper-title')).to_be_visible()


def close_story(page):
    page.locator('#keeper-close').tap()
    expect(page.locator('#keeper-title')).to_be_hidden()


def first_helpings(page):
    place = page.locator('#supper-table-title')
    sitting = place.inner_text()
    expect(page.locator('#counter-directions')).to_contain_text('2 equal groups. Put 2 puffs on each plate')
    left, right = page.locator('#counter-spots button').all()
    two = page.get_by_role('button', name='Scoop two', exact=True)
    two.tap()
    left.tap()
    tap(page, 'Help')
    expect(page.locator('#supper-gathering')).to_be_hidden()
    expect(page.locator('#counter-title')).to_contain_text('Practice')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 1 puff each')
    expect(page.locator('#counter-faces button:visible')).to_have_count(0)
    expect(page.locator('#counter-together')).to_be_hidden()
    tap(page, 'Move one')
    tap(page, 'Back')
    expect(place).to_be_visible()
    expect(place).to_have_text(sitting)
    expect(page.locator('#counter-title')).not_to_contain_text('Practice')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 2 puffs each')
    expect(two).to_have_attribute('aria-pressed', 'true')
    expect(left).to_have_accessible_name('Plate 1, 2 puffs')
    expect(right).to_have_accessible_name('Plate 2, 0 puffs')

    # One each worked in Practice. The same split here leaves both guests hungry.
    tap(page, 'Share a puff')
    left.tap()
    right.tap()
    tap(page, 'Ring')
    pip = page.locator('#counter-faces').get_by_role('button', name='Pip')
    pip.tap()
    expect(pip).to_have_attribute('aria-pressed', 'true')
    reply = page.locator('#counter-reply')
    expect(reply).to_have_attribute('data-result', 'short')
    expect(reply).to_contain_text('1 each so far. We need 2 each.')
    expect(reply).to_contain_text('1 + 1 = 2')
    expect(reply).not_to_contain_text('×')
    expect(page.locator('#story-tag')).not_to_contain_text('/6')
    expect(page.locator('#counter-next')).to_be_hidden()
    tap(page, 'Scoop one')
    left.tap()
    expect(reply).to_contain_text('2 + 1 = 3')
    expect(reply).not_to_contain_text('2 each')
    right.tap()


def table(page, number, manual=False, picture='0'):
    guests, bites = ORDERS[number - 1]
    expect(page.locator('#counter')).to_be_visible()
    expect(page.locator('#counter-spots button')).to_have_count(guests)
    expect(page.locator('#order-sample')).to_have_accessible_name(f'{guests} plates, {bites} puffs each')
    expect(page.locator('#counter-next')).to_be_hidden()
    before = records(page)
    faces = page.locator('#counter-faces')
    expect(faces.locator('button[aria-pressed]:visible')).to_have_count(guests)
    if number == 4:
        pip = faces.get_by_role('button', name='Pip')
        expect(pip).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('#counter-reply')).to_contain_text('whiskers')
        pip.press('Space')
        expect(pip).to_have_attribute('aria-pressed', 'false')
        expect(page.locator('#counter-reply')).to_have_text('Tap a plate.')
    if manual:
        first_helpings(page)
    else:
        # Support replaces even an unfinished, uneven arrangement without serving it.
        page.locator('#counter-spots button').first.tap()
        expect(page.locator('#counter-together')).to_have_accessible_name('Fill all plates')
        page.locator('#counter-together').tap()
        for i, plate in enumerate(page.locator('#counter-spots button').all(), 1):
            expect(plate).to_have_accessible_name(f'Plate {i}, {bites} puffs')
    assert records(page) == before
    reply = page.locator('#counter-reply')
    expect(reply).not_to_contain_text('×')
    expect(page.locator('#counter-compare')).to_be_hidden()
    bell = page.locator('#counter-go')
    bell.focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(reply).to_have_attribute('data-result', 'served')
    addends = ' + '.join([str(bites)] * guests)
    expect(reply).to_contain_text(f'{guests} × {bites} = {addends} = {guests * bites}')
    expect(page.locator('#counter-compare')).to_be_hidden()
    expect(bell).to_be_disabled()
    for plate in page.locator('#counter-spots button').all():
        expect(plate).to_be_disabled()
    assert row(page, picture)['progress']['story']['tables'] == number
    # The path is hidden while serving. Check the text now and its visibility on return.
    expect(page.locator('#story-tag')).to_contain_text(f'{number}/6')
    kept = records(page)
    if number == 6:
        ember = faces.get_by_role('button', name='Ember')
        ember.tap()
        expect(ember).to_have_attribute('aria-pressed', 'true')
        tap(page, 'Help')
        page.keyboard.press('Escape')
        expect(reply).to_have_attribute('data-result', 'served')
        expect(reply).to_contain_text('4 × 3 = 3 + 3 + 3 + 3 = 12')
        expect(bell).to_be_disabled()
    # A retained control cannot count this sitting twice, even with a synthetic late click.
    bell.evaluate("button => button.dispatchEvent(new MouseEvent('click', {bubbles: true}))")
    assert records(page) == kept
    expect(page.locator('#supper-tables [data-state=served]')).to_have_count(number)
    expect(page.locator('#counter-next')).to_have_text('See the supper' if number == 6 else 'Next table')


def phone_opening(page):
    original = page.viewport_size
    page.set_viewport_size({'width': 390, 'height': 740})
    open_story(page)
    choices = page.locator('#keeper-buttons button')
    expect(choices).to_have_count(2)
    for choice in choices.all():
        expect(choice).to_be_in_viewport(ratio=1)

    page.set_viewport_size({'width': 320, 'height': 568})
    turn = page.locator('button#keeper-turn')
    expect(turn).to_have_accessible_name('Read on')
    expect(turn).to_be_in_viewport(ratio=1)
    book = page.locator('#keeper-book')
    while book.evaluate('b => b.scrollTop + b.clientHeight < b.scrollHeight - 1'):
        previous = book.evaluate('b => b.scrollTop')
        turn.press('Enter')
        page.wait_for_function("y => document.querySelector('#keeper-book').scrollTop > y", arg=previous)
    expect(turn).to_have_accessible_name('Back to picture')
    for control in ('hear', 'sound', 'close', 'buttons'):
        expect(page.locator('#keeper-' + control)).to_be_in_viewport(ratio=1)
    turn.press('Space')
    expect(book).to_have_js_property('scrollTop', 0)
    expect(page.locator('#keeper-scene')).to_be_in_viewport(ratio=1)
    page.set_viewport_size(original)


def parcel_first(page, *, manual_first_table=True):
    before = records(page)
    story_on_path(page)
    open_story(page, from_map=True)
    story_action(page, 'Morning at the farm')
    story_action(page, 'Read the label')
    expect(page.locator('#keeper-chapter')).not_to_contain_text('To be continued')
    expect(page.locator('#keeper-copy')).to_contain_text('Keeper of the Ways')
    close_story(page)
    assert records(page) == before
    phone_opening(page)
    assert records(page) == before
    story_action(page, 'Morning at the farm')
    story_action(page, 'Read the label')
    story_action(page, 'Keep it safe')
    assert row(page)['progress']['story'] == {'parcel': True}
    expect(page.locator('#keeper-copy')).to_contain_text('bakery windowsill')
    story_action(page, 'Welcome-back supper')
    story_action(page, 'Serve supper')
    original = page.viewport_size
    page.set_viewport_size({'width': 568, 'height': 320})
    expect(page.locator('#counter-go')).to_be_in_viewport(ratio=1)
    table(page, 1, manual=manual_first_table)
    expect(page.locator('#counter-next')).to_be_in_viewport(ratio=1)
    page.set_viewport_size(original)
    page.locator('#counter-next').tap()
    table(page, 2)
    page.locator('#counter-close').tap()
    expect(page.locator('#counter')).to_be_hidden()
    story_on_path(page, 2)
    kept = records(page)
    open_story(page)
    story_action(page, 'Serve supper')
    assert records(page) == kept
    for number in range(3, 7):
        if number > 3:
            page.locator('#counter-next').tap()
        table(page, number)
    page.locator('#counter-next').tap()
    expect(page.locator('#counter')).to_be_hidden()
    assert row(page)['progress']['story'] == {'parcel': True, 'tables': 6}
    story_action(page, 'Follow Dot')
    before_read = records(page)
    expect(page.locator('#keeper-copy')).to_contain_text('map')
    close_story(page)
    assert records(page) == before_read
    story_on_path(page, 6)
    # A closed invitation has not read the map; the supper remains finished.
    open_story(page)
    story_action(page, 'Follow Dot')
    story_action(page, 'Read the old map')
    assert row(page)['progress']['story'] == {'parcel': True, 'tables': 6, 'page': True}


def check_invitations(page):
    expect(page.locator('#keeper-title')).to_have_accessible_description(re.compile('Page 1'))
    expect(page.locator('#keeper-chapter')).to_be_in_viewport(ratio=1)
    expect(page.locator('#keeper')).not_to_contain_text('To be continued')
    for activity in ('market', 'garden', 'birthday', 'show'):
        expect(page.locator('#page-' + activity)).to_be_visible()


def read_map(page):
    check_invitations(page)
    story_action(page, 'Ask around')
    expect(page.locator('#keeper-chapter')).not_to_contain_text('To be continued')
    expect(page.locator('#keeper-words')).to_be_hidden()
    story_action(page, 'Back to the book')
    check_invitations(page)
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    expect(page.locator('#keeper-copy')).to_contain_text('Sponge')
    for name, code, excerpt in (
        ('Longer', 'longer', 'orchard'),
        ('Water-stained original · story', 'original', 'one of them me'),
        ('Short', 'short', 'Sponge'),
    ):
        page.locator('#keeper-readings').get_by_role('button', name=name, exact=True).tap()
        expect(page.locator('#keeper-copy')).to_contain_text(excerpt)
        assert row(page)['progress']['story']['reading'] == code
    before = records(page)
    original = page.viewport_size
    page.set_viewport_size({'width': 320, 'height': 568})
    check_invitations(page)
    page.set_viewport_size({'width': 568, 'height': 320})
    page.locator('#keeper-river').tap()
    expect(page.locator('#keeper-caption')).to_be_in_viewport(ratio=1)
    expect(page.locator('#keeper-scene')).to_be_in_viewport(ratio=1)
    page.locator('#keeper-words summary').tap()
    expect(page.locator('#keeper-words details')).to_be_in_viewport(ratio=1)
    expect(page.locator('#keeper-scene')).to_be_in_viewport(ratio=1)
    page.locator('#keeper-orchard').tap()
    expect(page.locator('#keeper-caption')).to_be_in_viewport(ratio=1)
    page.set_viewport_size(original)
    expect(page.locator('#keeper-orchard')).to_have_attribute('aria-pressed', 'true')
    page.locator('#keeper-orchard').tap()
    expect(page.locator('#keeper-orchard')).to_have_attribute('aria-pressed', 'false')
    assert records(page) == before
    story_action(page, 'Read the parcel scene again')
    expect(page.locator('#keeper-chapter')).not_to_contain_text('To be continued')
    expect(page.locator('#keeper-words')).to_be_hidden()
    close_story(page)
    story_on_path(page)
    open_story(page)
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    assert records(page) == before
    close_story(page)


def sleep_and_copy(page, other, library):
    # Ordinary errands still lead to the last boat; no real calendar wait.
    back_to_path(page)
    tap(page, 'Open valley map')
    for label in ('Go to Farm', 'Blue', 'Light the lantern', 'Go to Willowbank'):
        tap(page, label)
    # The final sitting can be regrouped at the café without rewriting the story.
    after_supper = records(page)
    tap(page, 'Serve Ember')
    tap(page, 'Last table, 4 plates of 3')
    expect(page.locator('#counter-reply')).to_contain_text('4 × 3 = 3 + 3 + 3 + 3 = 12')
    tap(page, 'Try 3 plates')
    expect(page.locator('#order-sample')).to_have_accessible_name('3 plates, 4 puffs each')
    expect(page.locator('#counter-reply')).to_contain_text('3 × 4 = 4 + 4 + 4 = 12')
    tap(page, 'Back')
    tap(page, 'Back to Willowbank')
    assert records(page) == after_supper
    for label in ('Hang the lantern', 'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    before = records(page)
    assert other in before
    kept_story = row(page)['progress']['story']
    assert row(page)['progress']['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    open_story(page)
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    check_invitations(page)
    page.locator('#keeper-river').tap()
    page.locator('#keeper-orchard').tap()
    assert records(page) == before
    close_story(page)
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['story'] == kept_story
    tap(page, 'Close grown-up panel')
    valley['import_copy'](page, copy, 'Snail')
    restored = row(page, '2')
    assert restored['progress']['story'] == kept_story
    assert all(item in records(page) for item in before)
    open_story(page)
    page.locator('#keeper-readings').get_by_role('button', name='Longer', exact=True).tap()
    assert row(page, '2')['progress']['story']['reading'] == 'longer'
    assert next(item for item in records(page) if item['picture'] == '0') in before
    assert other in records(page)
    assert page.evaluate("localStorage.getItem('number-garden-v1')") == library
    close_story(page)
    farm['reload_farm'](page, 'Bee')
    assert 'story' not in row(page, '1')['progress']
    story_on_path(page)
    farm['reload_farm'](page, 'Snail')
    open_story(page)
    expect(page.locator('#keeper-copy')).to_contain_text('orchard')
    assert row(page, '2')['progress']['story']['reading'] == 'longer'
    close_story(page)
    page.context.set_offline(False)


def check_tray_offer(page, number):
    # The upgrade rehearsal also uses parcel_first on an earlier release.
    # Exercise the new tray only in the current build's supper-first journey.
    kept = records(page)
    bell = page.locator('#counter-go')
    offer = page.locator('#ember-offer')
    if number in (2, 5):
        expect(offer).to_be_visible()
        expect(page.locator('#counter-next')).to_be_focused()
        if number == 2:
            offer.tap()
            page.locator('#ember-fill').tap()
            page.locator('#ember-ring').tap()
            assert records(page) == kept
            page.locator('#ember-leave').tap()
            expect(bell).to_be_disabled()
            expect(page.locator('#counter-next')).to_be_visible()
            for plate in page.locator('#counter-spots button').all():
                expect(plate).to_be_disabled()
    else:
        expect(offer).to_be_hidden()
    assert records(page) == kept


def supper_first(browser, origin):
    context = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    open_story(page)
    story_action(page, 'Welcome-back supper')
    story_action(page, 'Serve supper')
    table(page, 1)
    check_tray_offer(page, 1)
    page.locator('#counter-close').tap()
    story_on_path(page, 1)
    open_story(page)
    story_action(page, 'Serve supper')
    for number in range(2, 7):
        if number > 2:
            page.locator('#counter-next').tap()
        if number == 3:
            expect(page.locator('#counter-faces [aria-pressed=true]')).to_have_count(0)
            expect(page.locator('#counter-reply')).to_have_text('Tap a plate.')
        table(page, number)
        check_tray_offer(page, number)
        if number == 2:
            # Next can leave the optional puzzle directly. The new sitting
            # must use its own guests, with no cream carried from the tray.
            page.locator('#ember-offer').tap()
            face = page.locator('#counter-faces button').first
            face.tap()
            expect(face).to_have_attribute('aria-pressed', 'true')
    page.locator('#counter-next').tap()
    assert row(page)['progress']['story'] == {'tables': 6}
    story_action(page, 'Find the parcel')
    story_action(page, 'Read the label')
    story_action(page, 'Keep it safe')
    story_action(page, 'Back to supper')
    expect(page.locator('#story-tag')).to_contain_text('6/6')
    story_action(page, 'Follow Dot')
    story_action(page, 'Read the old map')
    assert row(page)['progress']['story'] == {'parcel': True, 'tables': 6, 'page': True}
    expect(page.locator('#story-tag')).not_to_contain_text('/6')
    context.close()



def interrupted_write(browser, origin):
    context = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    before = records(page)
    open_story(page)
    story_action(page, 'Morning at the farm')
    story_action(page, 'Read the label')
    # Abort only the next ordinary farm write, preserving the recoverable visit.
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    story_action(page, 'Keep it safe')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == before
    close_story(page)
    open_story(page)
    expect(page.locator('#keeper-buttons').get_by_role('button', name='Welcome-back supper', exact=True)).to_be_visible()
    close_story(page)
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['story'] == {'parcel': True}
    assert farm['get_farms'](page) == before
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                # A synthetic Library notebook must survive every world story operation unchanged.
                library = page.evaluate("""async () => {
                  const {freshState} = await import('../core.mjs');
                  const state = freshState();
                  state.story = {version: 1, opening: 'returning', acts: {}, seenScenes: ['synthetic-library-scene']};
                  const text = JSON.stringify(state);
                  localStorage.setItem('number-garden-v1', text);
                  return text;
                }""")
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')
                page.reload()
                farm['explore'](page)
                farm['panel'](page)
                farm['create'](page, 'Bee')
                other = row(page, '1')
                farm['reload_farm'](page, 'Sunflower')
                parcel_first(page)
                read_map(page)
                sleep_and_copy(page, other, library)
                assert not errors, errors
                context.close()
                supper_first(browser, origin)
                interrupted_write(browser, origin)
                print('First page: parcel, six separate services, support, interruption, supper-first, map, offline morning, copy, aborted write and isolated farms passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
