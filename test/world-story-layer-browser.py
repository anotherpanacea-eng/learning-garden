"""Spec 681 browser verification: Spec 249 arrivals, inherited landings, stale-Join refusal, Act II play, and offline reload."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
valley = first['valley']
farm = valley['farm']
walking = farm['walking']
row = first['row']


def fits(page, selector):
    overflow = page.evaluate(
        """(sel) => {
            const el = document.querySelector(sel);
            return el ? Math.max(0, el.scrollWidth - el.clientWidth) : -1;
        }""",
        selector,
    )
    assert overflow == 0, f'{selector} overflowed horizontally by {overflow}px'


def check_target_size(page, selector):
    box = page.locator(selector).bounding_box()
    assert box is not None, f'missing bounding box for {selector}'
    assert box['width'] >= 44 and box['height'] >= 44, f'{selector} too small: {box}'


def new_saved_farm(page, origin, picture_name, first_time=False):
    if first_time:
        farm['begin'](page, origin)
    else:
        page.reload(wait_until='domcontentloaded')
    farm['explore'](page)
    farm['panel'](page)
    if first_time:
        expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    farm['create'](page, picture_name)


def test_chooser_responsive_and_cancel(page):
    first['open_story'](page)
    arrive_btn = page.locator('#story-arrive-open')
    expect(arrive_btn).to_be_visible()
    check_target_size(page, '#story-arrive-open')
    arrive_btn.tap()
    dialog = page.locator('#story-arrivals')
    expect(dialog).to_be_visible()
    expect(page.locator('#story-arrivals-title')).to_be_focused()
    expect(page.locator('#arrival-join')).to_be_disabled()

    # Check zero horizontal overflow at 320, 390, and 820 px.
    for width, height in ((320, 568), (390, 844), (820, 1180)):
        page.set_viewport_size({'width': width, 'height': height})
        fits(page, '#story-arrivals')
    page.set_viewport_size({'width': 390, 'height': 844})
    check_target_size(page, '#arrival-back')
    check_target_size(page, '#arrival-join')

    # Visit-only Short/Longer toggle never mutates story.reading.
    page.locator('#arrival-longer').tap()
    expect(page.locator('#arrival-longer')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-arrival-desc="mended"]')).to_contain_text('Before you came')
    page.locator('#arrival-back').tap()
    expect(dialog).to_be_hidden()
    expect(arrive_btn).to_be_focused()
    assert 'story' not in row(page, '0')['progress']

    # Escape leaves story untouched.
    arrive_btn.tap()
    expect(dialog).to_be_visible()
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    assert 'story' not in row(page, '0')['progress']
    page.set_viewport_size({'width': 1024, 'height': 768})


def test_stale_join_refusal(page):
    # Open arrival chooser, simulate a concurrent persistent revision bump in IndexedDB, then try to join.
    page.locator('#story-arrive-open').tap()
    expect(page.locator('#story-arrivals')).to_be_visible()
    page.locator('label[for="arrival-choice-mended"]').tap()
    expect(page.locator('#arrival-join')).to_be_enabled()
    page.evaluate(
        """() => new Promise((resolve, reject) => {
            const req = indexedDB.open('lg-world-farms', 1);
            req.onsuccess = () => {
                const db = req.result;
                const tx = db.transaction('farms', 'readwrite');
                const store = tx.objectStore('farms');
                const all = store.getAll();
                all.onsuccess = () => {
                    const target = all.result.find(f => f.picture === '0');
                    target.revision += 1;
                    target.progress.story = {parcel: true};
                    store.put(target);
                };
                tx.oncomplete = () => { db.close(); resolve(); };
                tx.onerror = () => reject(tx.error);
            };
            req.onerror = () => reject(req.error);
        })"""
    )
    page.locator('#arrival-join').tap()
    expect(page.locator('#arrival-status')).to_contain_text('already has a story')
    page.locator('#arrival-back').tap()
    first['close_story'](page)


def test_storm_arrival(page, origin):
    new_saved_farm(page, origin, 'Bee')
    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-storm"]').tap()
    page.locator('#arrival-join').tap()
    expect(page.locator('#story-arrivals')).to_be_hidden()
    expect(page.locator('#story-arrive-open')).to_have_count(0)
    assert row(page, '1')['progress']['story'] == {'arrival': {'choice': 'storm'}}
    first['close_story'](page)


def test_mended_full_journey(page, origin):
    # A farm that has only played with the toys may still join the story.
    page.reload(wait_until='domcontentloaded')
    farm['explore'](page)
    farm['panel'](page)
    toys = {'nile': True, 'cards': ['turn', 'forward'], 'bow': 'gold'}
    seed = {'format': 'learning-garden-world-farm', 'version': 1,
            'progress': {'bag': {}, 'picked': [], 'places': {}, 'potion': False, 'story': toys}}
    page.locator('#farm-file').set_input_files({'name': 'Snail.json', 'mimeType': 'application/json',
                                                'buffer': json.dumps(seed).encode()})
    farm['tap'](page, 'Choose Snail')
    farm['tap'](page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-mended"]').tap()
    page.locator('#arrival-join').tap()
    expect(page.locator('#story-arrivals')).to_be_hidden()
    expect(page.locator('#keeper-chapter')).to_have_text('Before you came')
    expect(page.locator('#inherited-read-page1')).to_be_visible()
    assert row(page, '2')['progress']['story'] == {**toys, 'arrival': {'choice': 'mended'}}

    # Reload and verify unread inherited landing persists cleanly.
    farm['reload_farm'](page, 'Snail')
    first['open_story'](page)
    expect(page.locator('#keeper-chapter')).to_have_text('Before you came')
    page.locator('#inherited-read-page1').tap()
    expect(page.locator('#page-offers')).to_contain_text('So far you’ve offered 0.')
    expect(page.locator('#page-celebrate')).to_be_hidden()

    # Make 3 genuine Act II offers (market, garden, birthday). Also verify inherited Page 1 unlocks orchard map passage.
    page.locator('#page-market').tap()
    expect(page.locator('#market-story')).to_have_text('Show the map')
    page.locator('#market-story').tap()
    expect(page.locator('#market-tale')).to_contain_text('Sponge')
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    page.locator('#page-garden').tap()
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()

    expect(page.locator('#page-celebrate')).to_be_visible()
    page.locator('#page-celebrate').tap()
    expect(page.locator('#celebration-title')).to_be_visible()
    page.locator('#celebration-close').tap()
    saved_after = row(page, '2')['progress']['story']
    assert saved_after['celebrated'] is True
    assert toys.items() <= saved_after.items()
    assert saved_after['arrival'] == {'choice': 'mended', 'pages': ['page1']}
    first['close_story'](page)


def test_letter_journey_and_offline(page, origin):
    new_saved_farm(page, origin, 'Frog')
    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-letter"]').tap()
    page.locator('#arrival-join').tap()
    expect(page.locator('#keeper-chapter')).to_have_text('Before you came')
    expect(page.locator('#inherited-read-page2')).to_be_visible()
    expect(page.locator('#inherited-open-letter')).to_be_visible()
    assert row(page, '3')['progress']['story'] == {'arrival': {'choice': 'letter'}}

    # Reload, open Page 2 and Nuria's letter; verify celebrated stays absent.
    farm['reload_farm'](page, 'Frog')
    first['open_story'](page)
    page.locator('#inherited-read-page2').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    expect(page.locator('#celebration-party')).to_have_count(0)
    page.locator('#celebration-letter').tap()
    expect(page.locator('#celebration')).to_contain_text('Nuria')
    page.locator('#celebration-close').tap()

    expect(page.locator('#inherited-open-letter')).to_have_text('Read the letter again')
    expect(page.locator('#keeper-copy')).not_to_contain_text('sealed letter')
    story_after_reads = row(page, '3')['progress']['story']
    assert story_after_reads == {'arrival': {'choice': 'letter', 'pages': ['page2', 'letter']}}, story_after_reads
    assert 'celebrated' not in story_after_reads

    # Read-only discovery replay from storm never fabricates parcel/tables/page.
    page.locator('#inherited-replay').tap()
    expect(page.locator('#keeper-title')).to_be_visible()
    first['story_action'](page, 'Morning at the farm')
    first['story_action'](page, 'Read the label')
    first['story_action'](page, 'Keep it safe')
    assert row(page, '3')['progress']['story'] == {'arrival': {'choice': 'letter', 'pages': ['page2', 'letter']}}
    first['story_action'](page, 'Back to the old map')

    # Read inherited Page 1, make a voluntary Act II offer, confirm arrival stays intact.
    page.locator('#inherited-read-page1').tap()
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    final_story = row(page, '3')['progress']['story']
    assert final_story['market'] is True
    assert final_story['arrival'] == {'choice': 'letter', 'pages': ['page1', 'page2', 'letter']}
    assert 'celebrated' not in final_story
    first['close_story'](page)

    # Offline reload survival check.
    page.context.set_offline(True)
    try:
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button', name='Open Frog farm').tap()
        expect(page.locator('#visit-status')).to_have_text('Farm saved.')
        first['open_story'](page)
        expect(page.locator('#page-letter')).to_be_visible()
        first['close_story'](page)
    finally:
        page.context.set_offline(False)


def test_temp_in_round_stale_join_and_delayed_write(page, origin):
    # 1. Temporary-visit in-round stale-Join refusal: after picking up parcel in-round, arrival chooser disappears / refuses Join.
    page.reload(wait_until='domcontentloaded')
    farm['explore'](page)
    first['open_story'](page)
    expect(page.locator('#story-arrive-open')).to_be_visible()
    first['story_action'](page, 'Morning at the farm')
    first['story_action'](page, 'Read the label')
    first['story_action'](page, 'Keep it safe')
    first['story_action'](page, 'Read the parcel scene again')
    expect(page.locator('#story-arrive-open')).to_have_count(0)
    first['close_story'](page)

    # 2. Delayed persistent Join write: Back and Escape are blocked while saving, and reload matches live UI.
    new_saved_farm(page, origin, 'Moon')
    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-mended"]').tap()
    page.evaluate(
        """() => {
            const origTx = IDBDatabase.prototype.transaction;
            let intercepted = false;
            IDBDatabase.prototype.transaction = function(...args) {
                const tx = origTx.apply(this, args);
                if (!intercepted) {
                    intercepted = true;
                    const desc = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete');
                    let userHandler = null;
                    Object.defineProperty(tx, 'oncomplete', {
                        configurable: true,
                        set(fn) {
                            userHandler = fn;
                            desc.set.call(tx, function(ev) {
                                window.__delayedJoinReady = true;
                                window.__releaseDelayedJoin = () => userHandler && userHandler.call(this, ev);
                            });
                        },
                        get() { return userHandler; },
                    });
                }
                return tx;
            };
        }"""
    )
    page.locator('#arrival-join').tap()
    page.wait_for_function('() => window.__delayedJoinReady === true')
    # While commit is in-flight, Back is disabled and Escape must NOT dismiss the dialog.
    expect(page.locator('#arrival-back')).to_be_disabled()
    expect(page.locator('#arrival-join')).to_be_disabled()
    page.keyboard.press('Escape')
    expect(page.locator('#story-arrivals')).to_be_visible()
    page.evaluate('() => window.__releaseDelayedJoin()')
    expect(page.locator('#story-arrivals')).to_be_hidden()
    expect(page.locator('#keeper-chapter')).to_have_text('Before you came')
    saved_moon = row(page, '4')['progress']['story']
    assert saved_moon == {'arrival': {'choice': 'mended'}}, saved_moon
    farm['reload_farm'](page, 'Moon')
    first['open_story'](page)
    expect(page.locator('#keeper-chapter')).to_have_text('Before you came')
    first['close_story'](page)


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

                new_saved_farm(page, origin, 'Sunflower', first_time=True)
                test_chooser_responsive_and_cancel(page)
                test_stale_join_refusal(page)
                test_storm_arrival(page, origin)
                test_mended_full_journey(page, origin)
                test_letter_journey_and_offline(page, origin)
                test_temp_in_round_stale_join_and_delayed_write(page, origin)

                assert not errors, f'browser errors: {errors}'
                context.close()
        finally:
            server.shutdown()
    print('World story layer browser checks passed: 320/390/820px, stale-Join, delayed-write, storm/mended/letter, replay, and offline reload.')


if __name__ == '__main__':
    main()
