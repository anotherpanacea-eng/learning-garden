"""Reach the second page in play, keep it overnight and carry it to another farm offline."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = first['farm'], first['tap'], first['row']


def fits(page, selector):
    panel = page.locator(selector)
    expect(panel).to_be_visible()
    assert panel.evaluate('p => p.scrollWidth <= p.clientWidth + 1'), selector


def offers(page):
    first['parcel_first'](page)
    kept = row(page)['progress']['story']
    # Even an empty dish can be offered. Changing a view is not an offer.
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    page.locator('#page-garden').tap()
    page.locator('#garden-plans [data-plan=both]').tap()
    assert row(page)['progress']['story'] == {**kept, 'market': True}
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    kept.update(market=True, garden='both')
    assert row(page)['progress']['story'] == kept
    assert page.locator('#page-celebrate:visible:enabled').count() == 0

    page.locator('#page-show').tap()
    tap(page, 'Audience')
    expect(page.locator('#loft [data-plan-id="2"]')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Stage')
    cues = page.locator('#loft-cues button')
    expect(cues).to_have_count(3)
    original = cues.all_inner_texts()
    cues.first.tap()
    cues.last.tap()
    changed = cues.all_inner_texts()
    assert changed != original
    page.locator('#loft-demo').press('Enter')
    page.locator('#loft-skip').tap()
    expect(cues).to_have_text(changed)
    assert row(page)['progress']['story'] == kept
    # No rehearsal or spoken line is required to offer this draft.
    page.locator('#loft-share').tap()
    kept['show'] = True
    assert row(page)['progress']['story'] == kept
    page.locator('#loft-close').tap()
    expect(page.locator('#page-show')).to_be_focused()
    expect(page.locator('#page-celebrate')).to_be_enabled()
    first['close_story'](page)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page)
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#page-ledger')).to_be_hidden()
    return kept


def ending(page, kept):
    page.locator('#page-celebrate').press('Enter')
    expect(page.locator('#celebration')).to_contain_text('I already unpacked')
    kept['celebrated'] = True
    assert row(page)['progress']['story'] == kept
    before = first['records'](page)
    video = page.locator('#celebration video')
    expect(video).to_have_js_property('paused', True)
    page.locator('[data-town-watch]').tap()
    page.wait_for_function("""() => {
      const v = document.querySelector('#celebration video');
      return !v.paused && v.currentTime > 0 && v.textTracks[0]?.cues?.length;
    }""")
    page.locator('[data-town-play]').tap()
    expect(video).to_have_js_property('paused', True)
    page.locator('[data-town-hide]').tap()
    page.locator('[data-town-transcript] summary').tap()
    expect(page.locator('[data-town-transcript] li')).to_have_count(8)
    page.set_viewport_size({'width': 320, 'height': 568})
    fits(page, '#celebration')
    page.locator('#celebration-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    expect(page.locator('#celebration video')).to_have_count(0)
    expect(page.locator('#celebration tbody th')).to_have_text(['4', '15', '27', '31', '34', '36', '38'])
    expect(page.locator('#celebration tbody td')).to_have_text(['40', '60', '120', '80', '120', '140', '100'])
    for mode, detail in [('longer', 'closer together'), ('original', 'smudged word'), ('short', 'Ask upstream')]:
        page.locator('#celebration-' + mode).tap()
        expect(page.locator('#celebration-reading')).to_contain_text(detail)
        fits(page, '#celebration')
    page.set_viewport_size({'width': 568, 'height': 320})
    page.locator('#celebration-letter').tap()
    fits(page, '#celebration')
    for line in ['Nuria', 'Upstream asked first', 'To be continued…']:
        expect(page.locator('#celebration')).to_contain_text(line)
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_be_hidden()
    assert first['records'](page) == before
    page.set_viewport_size({'width': 1024, 'height': 768})
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()
    kept['birthday'] = True
    assert row(page)['progress']['story'] == kept
    first['close_story'](page)


def morning(page, kept):
    first['back_to_path'](page)
    for label in ('Open valley map', 'Blue', 'Light the lantern', 'Go to Willowbank',
                  'Hang the lantern', 'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    farm['reload_farm'](page, 'Sunflower')
    assert row(page)['progress']['story'] == kept
    first['open_story'](page)
    page.locator('#page-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    page.locator('#celebration-close').tap()
    expect(page.locator('#page-ledger')).to_be_focused()
    page.locator('#page-show').tap()
    expect(page.locator('#loft-magpie')).to_be_visible()
    page.locator('#loft-close').tap()
    first['close_story'](page)
    first['back_to_path'](page)
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['story'] == kept
    tap(page, 'Close grown-up panel')
    first['valley']['import_copy'](page, copy, 'Snail')
    assert row(page, '2')['progress']['story'] == kept
    before = first['records'](page)
    first['open_story'](page)
    page.locator('#page-letter').tap()
    expect(page.locator('#celebration-title')).to_have_text('A letter from Vadoalto')
    page.locator('#celebration-close').tap()
    assert first['records'](page) == before


def early_play(browser, origin):
    page = browser.new_page(has_touch=True, viewport={'width': 480, 'height': 320},
                            service_workers='block', reduced_motion='reduce')
    page.set_default_timeout(10000)
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    before = first['records'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').tap()
    fits(page, '#loft')
    expect(page.locator('#loft-share')).to_be_hidden()
    page.locator('#loft-lines button').last.press('Enter')
    page.locator('#loft-play').tap()
    expect(page.locator('#loft-caption')).to_contain_text('Encore!')
    page.set_viewport_size({'width': 320, 'height': 568})
    for door in ('Tickets', 'Audience', 'Drinks'):
        tap(page, door)
        fits(page, '#loft')
        if door == 'Tickets':
            page.locator('[data-coin="5"]').tap()
            page.locator('#loft summary:visible').tap()
            expect(page.locator('#loft-dish')).to_contain_text('11¢')
            page.locator('#loft-undo').tap()
            for _ in range(4):
                page.locator('[data-coin="1"]').tap()
            expect(page.locator('#loft-dish')).to_contain_text('Just right')
        if door == 'Audience':
            expect(page.locator('#loft tbody td')).to_have_text([
                '0 seen', '– No check', '– No check', '? Lost', '– No check', '– No check'])
            tap(page, 'All day')
            expect(page.locator('#loft tbody td')).to_have_text([
                '0 seen', '2 seen', '6 seen', '? Lost', '3 seen', '4 seen'])
        if door == 'Drinks':
            for _ in range(4):
                tap(page, 'Add a cup')
            expect(page.locator('#loft-tray')).to_contain_text('late pair')
            for _ in range(2):
                tap(page, 'Add a cup')
            expect(page.locator('#loft-tray')).to_contain_text('All six')
    page.keyboard.press('Escape')
    expect(page.locator('#loft-open')).to_be_focused()
    assert first['records'](page) == before
    page.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                early_play(browser, f'http://127.0.0.1:{server.server_port}')
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=25000)
                farm['create'](page, 'Sunflower')
                kept = offers(page)
                ending(page, kept)
                morning(page, kept)
                assert not errors, errors
                context.close()
                print('Loft: draft, three offers, offline film and Page 2, fourth offer, morning and copy passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
