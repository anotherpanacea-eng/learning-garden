"""Spec 683 browser verification: ungated free play, earned & inherited Act III entry, ending, offline reload before Page 3, and 4th offer."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

loft = runpy.run_path(str(Path(__file__).with_name('world-loft-browser.py')))
first = loft['first']
farm = first['farm']
walking = farm['walking']
tap = first['tap']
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


def check_responsive(page, selector):
    expect(page.locator(selector)).to_be_visible()
    for width, height in ((320, 568), (390, 844), (820, 1180)):
        page.set_viewport_size({'width': width, 'height': height})
        fits(page, selector)
    page.set_viewport_size({'width': 1024, 'height': 768})


def test_ungated_free_play(page):
    stops = [
        ('Travel to Lake ferry', '#act3-market-open', '#act-three-market', '#act3-market-check', '#act3-market-offer', '#act3-market-close'),
        ('Travel to Old marsh', '#act3-seeds-open', '#act-three-seeds', '#act3-seeds-check', '#act3-seeds-offer', '#act3-seeds-close'),
        ('Travel to Bramble’s gate', '#act3-route-open', '#act-three-route', '#act3-route-check', '#act3-route-offer', '#act3-route-close'),
        ('Travel to Les Saules', '#act3-letters-open', '#act-three-letters', '#act3-letters-check', '#act3-letters-offer', '#act3-letters-close'),
    ]
    for go_label, open_sel, dlg_sel, check_sel, offer_sel, close_sel in stops:
        tap(page, 'Open valley map')
        tap(page, go_label)
        page.locator(open_sel).tap()
        check_responsive(page, dlg_sel)
        page.locator(check_sel).tap()
        expect(page.locator(offer_sel)).to_be_hidden()
        expect(page.locator(offer_sel)).to_be_disabled()
        page.locator(close_sel).tap()
        expect(page.locator(dlg_sel)).to_be_hidden()
        first['back_to_path'](page)
    assert row(page, '0')['progress'].get('story') is None


def test_earned_route_and_full_act3_arc(page, origin):
    # Reuse loft['offers'] to earn Act II celebration legitimately on Sunflower ('0').
    loft['offers'](page)
    kept = row(page, '0')['progress']['story']
    expect(page.locator('#page-celebrate')).to_be_visible()
    page.locator('#page-celebrate').tap()
    kept['celebrated'] = True
    expect(page.locator('#celebration-title')).to_be_visible()
    page.locator('#celebration-ledger').tap()
    page.locator('#celebration-letter').tap()
    expect(page.locator('#celebration .town-pause')).to_have_text('To be continued…')
    before_upstream = first['records'](page)
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_be_hidden()
    assert first['records'](page) == before_upstream, 'passive letter view must not write to the save'

    # Re-open and click explicit Go upstream to start Act III.
    page.locator('#page-letter').tap()
    page.locator('#celebration-go-upstream').tap()
    check_responsive(page, '#act-three-panel')
    story_started = row(page, '0')['progress']['story']
    assert story_started['celebrated'] is True
    assert story_started['acts']['III'] == {'letterOpened': True, 'started': True}

    # Offer 3 chapters: market, seeds, route.
    for chapter, offer_sel, close_sel in (
        ('market', '#act3-market-offer', '#act3-market-close'),
        ('seeds', '#act3-seeds-offer', '#act3-seeds-close'),
        ('route', '#act3-route-offer', '#act3-route-close'),
    ):
        page.locator(f'[data-open-chapter="{chapter}"]').tap()
        expect(page.locator(offer_sel)).to_be_visible()
        expect(page.locator(offer_sel)).to_be_enabled()
        page.locator(offer_sel).tap()
        page.locator(close_sel).tap()

    # Ending: Both Ways Across Willow Bridge + season line, before Page 3 reveal.
    expect(page.locator('#act3-end-btn')).to_be_visible()
    page.locator('#act3-end-btn').tap()
    expect(page.locator('#act-three-panel')).to_contain_text('Both Ways Across Willow Bridge')
    expect(page.locator('#act3-season-line')).to_be_visible()
    story_ended = row(page, '0')['progress']['story']['acts']['III']
    assert story_ended['offers'] == ['market', 'seeds', 'route']
    assert story_ended['ended'] is True
    assert 'page' not in story_ended
    page.locator('#act3-panel-close').tap()
    first['close_story'](page)

    # Offline reload BEFORE Page 3 reveal.
    page.context.set_offline(True)
    try:
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button', name='Open Sunflower farm').tap()
        expect(page.locator('#visit-status')).to_have_text('Farm saved.')
        first['open_story'](page)
        page.locator('#page-act3').tap()
        expect(page.locator('#act3-page3-btn')).to_be_visible()
        page.locator('#act3-page3-btn').tap()
        expect(page.locator('#act-three-panel')).to_contain_text('Page 3 · The Ways')
        page.locator('[data-act3-reading="longer"]').tap()
        expect(page.locator('#act3-page3-copy')).to_contain_text('Hollis')

        # 4th offer (letters) with intentionally wrong question still offers cleanly and preserves ended & page.
        page.locator('#act3-tab-story').tap()
        page.locator('[data-open-chapter="letters"]').tap()
        page.locator('[data-slot="question"][data-value="weather-yesterday"]').tap()
        page.locator('#act3-letters-check').tap()
        expect(page.locator('#act3-letters-status')).to_contain_text('question')
        expect(page.locator('#act3-letters-offer')).to_be_enabled()
        page.locator('#act3-letters-offer').tap()
        page.locator('#act3-letters-close').tap()

        final_act3 = row(page, '0')['progress']['story']['acts']['III']
        assert final_act3['offers'] == ['market', 'seeds', 'route', 'letters']
        assert final_act3['ended'] is True
        assert final_act3['page'] is True
        page.locator('#act3-panel-close').tap()
    finally:
        page.context.set_offline(False)


def test_inherited_letter_entry(page, origin):
    page.reload(wait_until='domcontentloaded')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Frog')
    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-letter"]').tap()
    page.locator('#arrival-join').tap()
    page.locator('#inherited-open-letter').tap()
    expect(page.locator('#celebration .town-pause')).to_have_text('To be continued…')
    page.locator('#celebration-go-upstream').tap()
    expect(page.locator('#act-three-panel')).to_be_visible()
    saved = next(
        item['progress']['story']
        for item in first['records'](page)
        if item['progress'].get('story', {}).get('arrival', {}).get('choice') == 'letter'
    )
    assert 'celebrated' not in saved
    assert saved['arrival'] == {'choice': 'letter', 'pages': ['letter']}
    assert saved['acts']['III']['started'] is True
    page.locator('#act3-panel-close').tap()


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
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')

                test_ungated_free_play(page)
                test_earned_route_and_full_act3_arc(page, origin)
                test_inherited_letter_entry(page, origin)

                assert not errors, f'browser errors: {errors}'
                context.close()
        finally:
            server.shutdown()
    print('World Act III browser checks passed: 320/390/820px, free play, earned/inherited routes, ending, offline reload, Page 3, and 4th offer.')


if __name__ == '__main__':
    main()
