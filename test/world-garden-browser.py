"""Choose when Dot visits the bean rail, compare schedules, and offer a plan."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = story['farm']
tap, row, records = story['tap'], story['row'], story['records']


def open_garden(page):
    story['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    page.locator('#garden-open').tap()
    expect(page.locator('#garden-picture')).to_be_visible()


def close_garden(page, opener='garden-open'):
    page.locator('#garden-close').tap()
    expect(page.locator('#' + opener)).to_be_focused()


def try_plans(page):
    before = records(page)
    open_garden(page)
    expect(page.locator('#garden-share')).to_be_hidden()
    page.locator('#garden-seasons [data-season=summer]').tap()
    expect(page.locator('#garden-caption')).to_contain_text('Monday morning · 0 sparrows')
    page.locator('.garden-pencil').tap()
    expect(page.locator('#garden-best')).to_contain_text('3 sparrows')
    # In this summer week Friday morning was lost. At teatime there are five.
    friday = page.locator('#garden-table tbody tr').nth(4).locator('button')
    friday.first.tap()
    expect(page.locator('#garden-caption')).to_contain_text('note is missing')
    expect(page.locator('#garden-birds button')).to_have_count(0)
    friday.last.tap()
    expect(page.locator('#garden-caption')).to_contain_text('didn’t plan to look')
    page.locator('[data-plan=both]').tap()
    expect(page.locator('#garden-best')).to_contain_text('5 sparrows')
    expect(page.locator('#garden-best')).to_contain_text('Highest count written down: 3 (one note missing).')
    page.locator('#garden-find').tap()
    expect(page.locator('#garden-caption')).to_contain_text('Friday teatime · 5 sparrows')
    targets = page.locator('#garden-birds button')
    expect(targets).to_have_count(5)
    # Play the pictured birds by location, including both ends of the rail.
    rect = page.locator('#garden-scene').bounding_box()
    for i in (0, 2, 4):
        page.touchscreen.tap(rect['x'] + rect['width'] * (420 + (i - 2) * 146) / 840,
                             rect['y'] + rect['height'] * 242 / 480)
        expect(targets.nth(i)).to_be_focused()
    targets.nth(1).press('Enter')
    expect(page.locator('#garden-hint')).to_contain_text('Sparrow 2 sings')
    expect(friday.last).to_have_text('5')
    page.locator('#garden-sound').tap()
    expect(page.locator('#garden-sound')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-hint')).to_contain_text('watch them hop')
    targets.last.tap()
    expect(page.locator('#garden-hint')).to_contain_text('Sparrow 5 hops.')
    page.locator('#garden-sound').tap()
    expect(page.locator('#garden-hint')).to_contain_text('play their notes')
    page.locator('[data-plan=tea]').tap()
    expect(friday.first).to_have_attribute('data-state', 'skipped')
    page.locator('[data-plan=all]').press('Enter')
    expect(friday.first).to_have_attribute('data-state', 'lost')
    page.locator('#garden-help').tap()
    expect(page.locator('#garden-example')).to_contain_text('Friday morning')
    expect(page.locator('#garden-example')).to_contain_text('planned every check')
    page.locator('#garden-back').tap()
    expect(page.locator('[data-plan=all]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-caption')).to_contain_text('Monday morning · 0 sparrows')
    for season in ('autumn', 'winter', 'spring'):
        page.locator(f'#garden-seasons [data-season={season}]').tap()
        expect(page.locator('#garden-best')).not_to_contain_text('Before')
        expect(page.locator('#garden-table [data-state=lost]')).to_have_count(1)
    page.set_viewport_size({'width': 320, 'height': 568})
    expect(page.locator('#garden')).to_be_visible()
    assert page.locator('#garden').evaluate('d => d.scrollWidth <= d.clientWidth')
    small = page.locator('#garden-table button, #garden-plans button, #garden-seasons button')
    expect(small).to_have_count(29)
    assert small.evaluate_all('buttons => buttons.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
    close_garden(page)
    page.set_viewport_size({'width': 480, 'height': 320})
    expect(page.locator('#visit-room')).to_be_in_viewport()
    assert page.locator('#visit-room').evaluate("""b => {
        const r = b.getBoundingClientRect()
        return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    }""")
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#garden-open').tap()
    page.locator('[data-plan=both]').tap()
    page.locator('#garden-find').tap()
    page.locator('#garden-birds button').first.tap()
    expect(page.locator('#garden-hint')).to_contain_text('Sparrow 1 sings')
    close_garden(page)
    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size({'width': 1024, 'height': 768})
    assert records(page) == before
    story['back_to_path'](page)


def check_dots_claim(page):
    # Optional "Check Dot's claim": hides automatic busiest highlights and readout, runs non-leading
    # Spring -> Autumn steps, fits 320px portrait cleanly, and leaves saved plan untouched.
    before = row(page)['progress']
    open_garden(page)
    # Quick route honestly reports ties and 0-5 lost-note uncertainty.
    page.locator('#garden-seasons [data-season=spring]').tap()
    page.locator('[data-plan=morning]').tap()
    expect(page.locator('#garden-best')).to_contain_text('Tie: Thursday morning, Sunday morning.')
    expect(page.locator('#garden-best')).to_contain_text('could be higher, up to 5')
    page.locator('[data-plan=all]').tap()
    expect(page.locator('#garden-best')).to_contain_text('could tie 5')
    # Start challenge from Summer/tea at Friday teatime so we verify exact restoration (including sighting) on exit.
    page.locator('#garden-seasons [data-season=summer]').tap()
    page.locator('[data-plan=tea]').tap()
    page.locator('#garden-table tbody tr').nth(4).locator('button').last.tap()
    expect(page.locator('#garden-caption')).to_contain_text('Friday teatime · 5 sparrows')
    page.set_viewport_size({'width': 320, 'height': 568})
    page.locator('#garden-sound').tap()
    expect(page.locator('#garden-sound')).to_have_attribute('aria-pressed', 'true')
    page.locator('#garden-claim-open').tap()
    heading = page.locator('#garden-claim-title')
    expect(heading).to_be_focused()
    expect(page.locator('#garden-claim-prompt')).to_be_in_viewport(ratio=1)
    for button in page.locator('#garden-plans button').all():
        expect(button).to_be_in_viewport(ratio=1)
    expect(page.locator('#garden-table [aria-pressed=true]')).to_have_count(0)
    expect(page.locator('#garden-claim')).to_be_visible()
    expect(page.locator('#garden-best')).to_be_hidden()
    expect(page.locator('#garden-find')).to_be_hidden()
    expect(page.locator('#garden-table .busiest')).to_have_count(0)
    expect(page.locator('#garden-claim-prompt')).to_contain_text('only morning when I saw two sparrows')
    # Step 1: Sunday AM tie, Wednesday AM lost, Monday AM zero.
    rows = page.locator('#garden-table tbody tr')
    rows.nth(6).locator('button').first.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Sunday morning also had 2')
    rows.nth(2).locator('button').first.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Missing note')
    rows.nth(0).locator('button').first.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('real check')
    page.locator('[data-plan=tea]').tap()
    rows.nth(1).locator('button').last.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('about mornings')
    # Step 2: Monday zero question -> switch to AM + tea -> scan unhighlighted table for 4; plan change clears stale reply.
    page.locator('#garden-claim-next').tap()
    page.locator('#garden-claim-choices [data-choice="only-morning"]').tap()
    page.locator('[data-plan=tea]').tap()
    expect(page.locator('#garden-claim-choices')).to_be_hidden()
    page.locator('[data-plan=morning]').tap()
    expect(page.locator('#garden-claim-choices [aria-pressed=true]')).to_have_count(0)
    page.locator('[data-plan=both]').tap()
    expect(page.locator('#garden-table .busiest')).to_have_count(0)
    rows.nth(0).locator('button').last.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Monday teatime had 4 sparrows')
    page.locator('[data-plan=all]').tap()
    expect(page.locator('#garden-claim-reply')).to_have_text('')
    rows.nth(5).locator('button').nth(1).tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Saturday at noon had 5 sparrows')
    expect(page.locator('#garden-claim-reply')).not_to_contain_text('tie for the most')
    # Step 3: balanced dash choices + Saturday noon check on All three -> scan for 5.
    page.locator('#garden-claim-next').tap()
    expect(page.locator('#garden-claim-choices [data-choice="dash-is-zero"]')).to_be_visible()
    expect(page.locator('#garden-claim-choices [data-choice="dash-not-zero"]')).to_be_visible()
    page.locator('[data-plan=all]').tap()
    rows.nth(5).locator('button').nth(1).tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Saturday at noon had 5')
    expect(page.locator('#garden-claim-choices')).to_be_hidden()
    expect(page.locator('#garden-claim-prompt')).to_contain_text('used to show a dash')
    page.locator('[data-plan=morning]').tap()
    expect(page.locator('#garden-claim-prompt')).not_to_contain_text('teatime shows 0')
    expect(page.locator('[data-choice="keep-both"]')).to_have_count(0)
    page.locator('[data-plan=all]').tap()
    # Step 4: Autumn deliberately reset to Teatimes only with non-leading initial prompt.
    page.locator('#garden-claim-next').press('Enter')
    expect(heading).to_be_focused()
    expect(heading).to_contain_text('Teatimes')
    expect(page.locator('[data-plan=tea]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-claim-prompt')).not_to_contain_text('change')
    expect(page.locator('#garden-claim-choices')).to_be_hidden()
    # Independent tap on Sun Tea (4) unlocks the separate follow-up choice only afterward.
    rows.nth(6).locator('button').last.tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Sunday teatime')
    expect(page.locator('#garden-claim-choices [data-choice="try-other"]')).to_be_visible()
    # Switch to All three and find Tuesday noon (5) at 320px; reply must scroll into view!
    page.locator('[data-plan=all]').tap()
    expect(heading).to_contain_text('All three times')
    expect(page.locator('#garden-claim-choices')).to_be_hidden()
    expect(page.locator('#garden-claim-reply')).to_have_text('')
    rows.nth(1).locator('button').nth(1).tap()
    expect(page.locator('#garden-claim-reply')).to_contain_text('Tuesday at noon had 5')
    box = page.locator('#garden-claim-reply').bounding_box()
    assert box and box['y'] >= 0 and box['y'] + box['height'] <= 568, box
    assert page.locator('#garden').evaluate('d => d.scrollWidth <= d.clientWidth + 1')
    small = page.locator('#garden-claim button:visible, #garden-plans button:visible, #garden-table button:visible')
    assert small.evaluate_all('bs => bs.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
    page.set_viewport_size({'width': 1024, 'height': 768})
    # Exit restores prior Summer/tea snapshot INCLUDING Friday teatime sighting, highlights, and leaves saved farm untouched.
    page.locator('#garden-claim-close').tap()
    expect(page.locator('#garden-claim')).to_be_hidden()
    expect(page.locator('#garden-claim-open')).to_be_focused()
    expect(page.locator('#garden-seasons [data-season=summer]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-plan=tea]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-caption')).to_contain_text('Friday teatime · 5 sparrows')
    expect(page.locator('#garden-best')).to_be_visible()
    expect(page.locator('#garden-table .busiest')).to_have_count(1)
    # Turning back to the saved season tab (Summer) restores plan AND Friday teatime sighting; turning to another season restores plan!
    page.locator('#garden-claim-open').tap()
    expect(page.locator('[data-plan=morning]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#garden-seasons [data-season=summer]').tap()
    expect(page.locator('#garden-claim')).to_be_hidden()
    expect(page.locator('[data-plan=tea]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-caption')).to_contain_text('Friday teatime · 5 sparrows')
    page.locator('#garden-claim-open').tap()
    page.locator('#garden-seasons [data-season=winter]').tap()
    expect(page.locator('#garden-claim')).to_be_hidden()
    expect(page.locator('[data-plan=tea]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#garden-sound').tap()
    close_garden(page)
    assert row(page)['progress'] == before
    story['back_to_path'](page)


def offer_plan(page, context, origin):
    story['parcel_first'](page)
    saved = row(page)
    page.locator('#page-garden').tap()
    page.locator('[data-plan=both]').tap()
    assert row(page) == saved
    page.locator('#garden-share').tap()
    expected = {**saved['progress'], 'story': {**saved['progress']['story'], 'garden': 'both'}}
    assert row(page)['progress'] == expected
    expect(page.locator('#garden-share')).to_be_disabled()
    page.locator('[data-plan=tea]').tap()
    close_garden(page, 'page-garden')
    story['close_story'](page)
    open_garden(page)
    expect(page.locator('[data-plan=both]')).to_have_attribute('aria-pressed', 'true')
    # A second visit can keep its changes in a copy but cannot overwrite a newer plan.
    other = context.new_page()
    farm['begin'](other, origin)
    farm['pick_farm'](other, 'Sunflower')
    open_garden(other)
    page.bring_to_front()
    page.locator('[data-plan=all]').tap()
    page.locator('#garden-share').tap()
    kept = row(page)
    assert kept['progress']['story'] == {**expected['story'], 'garden': 'all'}
    other.bring_to_front()
    other.locator('[data-plan=tea]').tap()
    other.locator('#garden-share').tap()
    expect(other.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    close_garden(other)
    story['back_to_path'](other)
    farm['panel'](other)
    draft = json.loads(farm['download'](other, 'Save a copy'))
    assert draft['progress']['story']['garden'] == 'tea'
    other.close()
    page.bring_to_front()
    assert row(page) == kept
    close_garden(page)
    story['back_to_path'](page)
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    tap(page, 'Close grown-up panel')
    story['valley']['import_copy'](page, copy, 'Bee')
    assert row(page, '1')['progress']['story'] == kept['progress']['story']
    open_garden(page)
    expect(page.locator('[data-plan=all]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#garden-kept')).to_contain_text('All three times')
    page.locator('[data-plan=morning]').tap()
    page.locator('#garden-share').tap()
    assert row(page, '1')['progress']['story']['garden'] == 'morning'
    assert row(page) == kept


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')
                try_plans(page)
                check_dots_claim(page)
                offer_plan(page, context, origin)
                assert not errors, errors
                context.close()
                print('Garden: four seasons, notes, time plans, played birds, Check Dot claim challenge, farm mark, stale tab and offline copy passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
