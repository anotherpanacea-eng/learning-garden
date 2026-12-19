"""Spec 683 browser verification: ungated free play, earned & inherited Act III entry, ending, offline reload before Page 3, 4th offer, focus, reading toggle, duplicate-offer idempotency, and cross-farm isolation."""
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
        ('Travel to Lake ferry', '#boats-open', '#boats', '[data-move=place]', '#act3-market-offer', '#boats-leave'),
        ('Travel to Old marsh', '#act3-seeds-open', '#act-three-seeds', '#act3-seeds-check', '#act3-seeds-offer', '#act3-seeds-close'),
        ('Travel to Bramble’s gate', '#act3-route-open', '#act-three-route', '#act3-route-check', '#act3-route-offer', '#act3-route-close'),
        ('Travel to Les Saules', '#act3-letters-open', '#act-three-letters', '#act3-letters-check', '#act3-letters-offer', '#act3-letters-close'),
        ('Travel to Vadoalto', '#act3-letters-open', '#act-three-letters', '#act3-letters-check', '#act3-letters-offer', '#act3-letters-close'),
    ]
    for go_label, open_sel, dlg_sel, check_sel, offer_sel, close_sel in stops:
        tap(page, 'Open valley map')
        tap(page, go_label)
        page.locator(open_sel).tap()
        check_responsive(page, dlg_sel)
        if dlg_sel == '#act-three-route':
            expect(page.locator('#act-three-route')).to_contain_text('When do you reach the high ford?')
        page.locator(check_sel).tap()
        assert page.evaluate("(sel) => { const d = document.querySelector(sel); return Boolean(d && d.contains(document.activeElement) && document.activeElement !== document.body); }", dlg_sel)
        expect(page.locator(offer_sel)).to_be_hidden()
        expect(page.locator(offer_sel)).to_be_disabled()
        page.locator(close_sel).tap()
        expect(page.locator(open_sel)).to_be_focused()
        expect(page.locator(dlg_sel)).to_be_hidden()
        first['back_to_path'](page)
    assert row(page, '0')['progress'].get('story') is None


def test_earned_route_and_full_act3_arc(page, origin):
    loft['offers'](page)
    # Persist Page 1 'longer' preference to verify Page 3 switching works cleanly when 'longer' is saved.
    page.locator('#keeper-readings').get_by_role('button', name='Longer', exact=True).tap()
    kept = row(page, '0')['progress']['story']
    assert kept['reading'] == 'longer'
    expect(page.locator('#page-celebrate')).to_be_visible()
    page.locator('#page-celebrate').tap()
    page.locator('#celebration-ledger').tap()
    # Snapshot BEFORE opening the letter to verify passive view makes zero writes.
    before_upstream = first['records'](page)
    page.locator('#celebration-letter').tap()
    expect(page.locator('#celebration .town-pause')).to_have_text('Act III · Go upstream with Nuria’s letter.')
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_be_hidden()
    assert first['records'](page) == before_upstream, 'passive letter view must not write to the save'

    # Re-open and click explicit Go upstream to start Act III.
    page.locator('#page-letter').tap()
    page.locator('#celebration-go-upstream').tap()
    check_responsive(page, '#act-three-panel')
    expect(page.locator('#act-three-panel')).to_contain_text('When I was small.')
    story_started = row(page, '0')['progress']['story']
    assert story_started['celebrated'] is True
    assert story_started['acts']['III'] == {'letterOpened': True, 'started': True}

    # Offer 3 chapters at narrow 320x568 viewport to verify restored opener focus stays visible onscreen even after #act3-end-btn inserts above.
    page.set_viewport_size({'width': 320, 'height': 568})
    for chapter, offer_sel, close_sel in (
        ('market', '#act3-market-offer', '#boats-leave'),
        ('seeds', '#act3-seeds-offer', '#act3-seeds-close'),
        ('route', '#act3-route-offer', '#act3-route-close'),
    ):
        page.locator(f'[data-open-chapter="{chapter}"]').tap()
        expect(page.locator(offer_sel)).to_be_visible()
        expect(page.locator(offer_sel)).to_be_disabled()
        before_plan = row(page, '0')['revision']
        if chapter == 'market':
            expect(page.locator('#boats-call')).to_contain_text('¡Pan, cestas, miel!')
            page.locator('#boats-demo').tap()
            expect(page.locator(offer_sel)).to_be_hidden()
            page.locator('#boats-back').tap()
            expect(page.locator(offer_sel)).to_be_disabled()
            page.locator('[data-move=place]').tap()
            page.locator('[data-move=lift]').tap()
            expect(page.locator(offer_sel)).to_be_disabled()
            page.locator('[data-move=place]').tap()
        elif chapter == 'seeds':
            expect(page.locator('[data-bundles][aria-pressed=true]')).to_have_count(0)
            page.locator('[data-bundles="4"]').tap()
            expect(page.locator(offer_sel)).to_be_disabled()
            page.locator('[data-per="3"]').tap()
            page.locator('#act3-seeds-check').tap()
            expect(page.locator('#act3-seeds-status')).to_contain_text('space left')
            expect(page.locator(offer_sel)).to_be_enabled()
            page.locator('[data-bundles="3"]').tap()
            page.locator('[data-per="4"]').tap()
            page.locator('#act3-seeds-check').tap()
            expect(page.locator('#act3-seeds-status')).to_contain_text('Packed 3')
        else:
            expect(page.locator('[data-guess][aria-pressed=true]')).to_have_count(0)
            expect(page.locator('#act3-route-mark')).to_have_attribute('aria-pressed','false')
            page.locator('#act3-route-low').tap()
            page.locator('[data-guess="520"]').tap()
            page.locator('#act3-route-check').tap()
            expect(page.locator('#act3-route-status')).to_contain_text('cannot reach')
            expect(page.locator(offer_sel)).to_be_enabled()
            page.locator('#act3-route-ribbon').tap()
            expect(page.locator('#act3-route-status')).to_have_text('')
            page.locator('#act3-route-check').tap()
            expect(page.locator('#act3-route-status')).to_contain_text('5 minutes early')
            page.locator('[data-guess="525"]').tap()
            page.locator('#act3-route-check').tap()
            expect(page.locator('#act3-route-status')).to_contain_text('stuck at the fork')
            page.locator('#act3-route-mark').tap()
            page.locator('#act3-route-check').tap()
            expect(page.locator('#act3-route-status')).to_contain_text('follows your ribbon')
        assert row(page, '0')['revision'] == before_plan
        expect(page.locator(offer_sel)).to_be_enabled()
        page.locator(offer_sel).tap()
        if chapter == 'market':
            rev_before_dup = row(page, '0')['revision']
            page.locator(offer_sel).tap()
            assert row(page, '0')['revision'] == rev_before_dup, 'duplicate market offer wrote unnecessarily'
        assert page.evaluate("(id) => { const d = document.querySelector(id === 'market' ? '#boats' : '#act-three-' + id); return Boolean(d && d.contains(document.activeElement)); }", chapter)
        page.locator(close_sel).tap()
        expect(page.locator(f'[data-open-chapter="{chapter}"]')).to_be_focused()
        in_view = page.evaluate("""(ch) => {
            const panel = document.querySelector('#act-three-panel');
            const btn = document.querySelector(`[data-open-chapter="${ch}"]`);
            if (!panel || !btn) return false;
            const p = panel.getBoundingClientRect();
            const b = btn.getBoundingClientRect();
            return b.top >= p.top - 1 && b.bottom <= p.bottom + 1;
        }""", chapter)
        assert in_view, f'restored opener {chapter} fell outside visible dialog rect'
    page.set_viewport_size({'width': 1024, 'height': 768})

    # Ending: Both Ways Across Willow Bridge + season line, using Enter at 320x568 so #act3-panel-title stays visibly in view.
    page.set_viewport_size({'width': 320, 'height': 568})
    expect(page.locator('#act3-end-btn')).to_be_visible()
    page.locator('#act3-end-btn').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#act-three-panel')).to_contain_text('Both Ways Across Willow Bridge')
    expect(page.locator('#act3-panel-title')).to_be_focused()
    assert page.evaluate("""() => {
        const panel = document.querySelector('#act-three-panel');
        const h = document.querySelector('#act3-panel-title');
        const p = panel.getBoundingClientRect();
        const b = h.getBoundingClientRect();
        return b.top >= p.top - 1 && b.bottom <= p.bottom + 1;
    }"""), '#act3-panel-title offscreen after #act3-end-btn'
    expect(page.locator('#act3-season-line')).to_be_visible()
    story_ended = row(page, '0')['progress']['story']['acts']['III']
    assert story_ended['offers'] == ['market', 'seeds', 'route']
    assert story_ended['ended'] is True
    assert 'page' not in story_ended
    page.locator('#act3-panel-close').tap()
    page.set_viewport_size({'width': 1024, 'height': 768})
    first['close_story'](page)

    # Offline reload BEFORE Page 3 reveal.
    page.context.set_offline(True)
    try:
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button', name='Open Sunflower farm').tap()
        expect(page.locator('#visit-status')).to_have_text('Farm saved.')
        first['open_story'](page)
        page.locator('#page-act3').tap()
        page.set_viewport_size({'width': 320, 'height': 568})
        expect(page.locator('#act3-page3-btn')).to_be_visible()
        page.locator('#act3-page3-btn').focus()
        page.keyboard.press('Enter')
        expect(page.locator('#act-three-panel')).to_contain_text('Page 3 · The Ways')
        expect(page.locator('#act3-panel-title')).to_be_focused()
        assert page.evaluate("""() => {
            const panel = document.querySelector('#act-three-panel');
            const h = document.querySelector('#act3-panel-title');
            const p = panel.getBoundingClientRect();
            const b = h.getBoundingClientRect();
            return b.top >= p.top - 1 && b.bottom <= p.bottom + 1;
        }"""), '#act3-panel-title offscreen after #act3-page3-btn'
        page.set_viewport_size({'width': 1024, 'height': 768})
        # Saved 'longer' was initialized; switching to 'short' and 'original' must update #act3-page3-copy.
        expect(page.locator('#act3-page3-copy')).to_contain_text('Hollis taught me to read our flood post')
        page.locator('[data-act3-reading="short"]').tap()
        expect(page.locator('[data-act3-reading="short"]')).to_be_focused()
        expect(page.locator('#act3-page3-copy')).to_contain_text('Nuria names the writer: Hollis')
        page.locator('#act3-tab-ending').tap()
        expect(page.locator('#act-three-panel')).to_contain_text('She knows the handwriting.')
        page.locator('#act3-tab-page3').tap()
        # Switching to 'original' updates both Page 3 and underlying Page 1 controls when panel closes.
        page.locator('[data-act3-reading="original"]').tap()
        expect(page.locator('#act3-page3-copy')).to_contain_text('Those need keeping too')

        expect(page.locator('#act3-next')).to_have_text('Continue · Page 4')
        expect(page.locator('#act-three-panel').get_by_role('img', name='Hollis’s damp letter')).to_be_visible()
        # 4th offer (letters): check non-preselected assembly, cross-visit & intra-visit slot order variation, offer & Escape focus visibility.
        page.locator('#act3-tab-story').tap()
        page.locator('[data-open-chapter="letters"]').tap()
        expect(page.locator('#act3-letters-offer')).to_be_disabled()
        letters = page.locator('#act-three-letters')
        expect(letters).to_contain_text('Nuria drew her flood post')
        expect(letters).to_contain_text('yesterday’s weather from downstream')
        expect(letters).to_contain_text('The water touched the bridge')
        expect(page.locator('[data-slot="greeting"][aria-pressed="true"]')).to_have_count(0)
        visit1_orders = page.evaluate("""() => ['greeting', 'topic', 'question'].map(
            slot => [...document.querySelectorAll(`[data-slot="${slot}"]`)].map(b => b.dataset.value)
        )""")
        indices = page.evaluate("""() => ['greeting', 'topic', 'question'].map((slot, i) => {
            const buttons = [...document.querySelectorAll(`[data-slot="${slot}"]`)];
            const ans = ['hola-nuria', 'storm-post', 'how-high-vadoalto'][i];
            return buttons.findIndex(b => b.dataset.value === ans);
        })""")
        assert len(set(indices)) > 1, f'letter answer positions must vary across slots: {indices}'
        page.locator('#act3-letters-close').tap()
        page.locator('[data-open-chapter="letters"]').tap()
        visit2_orders = page.evaluate("""() => ['greeting', 'topic', 'question'].map(
            slot => [...document.querySelectorAll(`[data-slot="${slot}"]`)].map(b => b.dataset.value)
        )""")
        assert visit1_orders != visit2_orders, 'letter slot options must vary across consecutive visits'
        page.locator('[data-slot="greeting"][data-value="bonjour-leon"]').tap()
        expect(page.locator('#act3-letter-draft')).to_contain_text('Bonjour')
        expect(page.locator('#act3-letters-offer')).to_be_enabled()
        page.locator('[data-slot="topic"][data-value="storm-post"]').tap()
        page.locator('[data-slot="question"][data-value="weather-yesterday"]').tap()
        page.locator('#act3-letters-check').tap()
        expect(page.locator('#act3-letters-status')).to_contain_text('Léon wrote about the bridge')
        page.locator('[data-value="bridge"]').tap()
        page.locator('#act3-letters-check').tap()
        expect(page.locator('#act3-letters-status')).to_contain_text('letter for Léon downstream')
        page.locator('[data-value="hola-nuria"]').tap()
        page.locator('[data-value="storm-post"]').tap()
        page.locator('[data-value="how-high-vadoalto"]').tap()
        page.locator('#act3-letters-check').tap()
        expect(page.locator('#act3-letters-status')).to_contain_text('letter for Nuria upstream')
        page.locator('[data-value="weather-yesterday"]').tap()
        page.locator('#act3-letters-check').tap()
        expect(page.locator('#act3-letters-status')).to_contain_text('Dot still needs the height.')
        expect(page.locator('#act3-letters-status')).not_to_contain_text('instead')
        expect(page.locator('#act3-letters-offer')).to_be_enabled()
        page.locator('#act3-letters-offer').tap()
        page.keyboard.press('Escape')
        expect(page.locator('[data-open-chapter="letters"]')).to_be_focused()
        in_view = page.evaluate("""() => {
            const panel = document.querySelector('#act-three-panel');
            const btn = document.querySelector('[data-open-chapter="letters"]');
            const p = panel.getBoundingClientRect();
            const b = btn.getBoundingClientRect();
            return b.top >= p.top - 1 && b.bottom <= p.bottom + 1;
        }""")
        assert in_view, 'restored opener letters fell outside visible dialog rect'

        final_act3 = row(page, '0')['progress']['story']['acts']['III']
        assert final_act3['offers'] == ['market', 'seeds', 'route', 'letters']
        assert final_act3['ended'] is True
        assert final_act3['page'] is True
        page.locator('#act3-panel-close').tap()
        # The closed book rebuilds its controls on open. Verify the farm and the visible Page.
        expect(page.locator('#keeper')).to_be_hidden()
        assert row(page, '0')['progress']['story']['reading'] == 'original'
        expect(page.locator('#story-direction')).to_contain_text('Page 3')
        first['open_story'](page)
        expect(page.locator('#keeper-readings button[aria-pressed="true"]')).to_contain_text('Water-stained original')
        page.locator('#keeper-readings').get_by_role('button', name='Short', exact=True).tap()
        expect(page.locator('#keeper-readings button[aria-pressed="true"]')).to_contain_text('Short')
        first['close_story'](page)
        # Verify #story-map -> Keeper -> #page-act3 -> open chapter works cleanly with #valley open underneath.
        tap(page, 'Open valley map')
        page.locator('#story-map').tap()
        expect(page.locator('#keeper')).to_be_visible()
        page.locator('#page-act3').tap()
        expect(page.locator('#act-three-panel')).to_be_visible()
        page.locator('[data-open-chapter="market"]').tap()
        expect(page.locator('#boats')).to_be_visible()
        page.locator('#boats-leave').tap()
        page.locator('#act3-panel-close').tap()
        expect(page.locator('#act-three-panel')).to_be_hidden()
        page.keyboard.press('Escape')
        expect(page.locator('#valley')).to_be_hidden()
    finally:
        page.context.set_offline(False)

    # Old marsh -> Heron -> Keeper -> Act III (#valley and #herons both open underneath, all 4 chapters + focus).
    tap(page, 'Open valley map')
    tap(page, 'Travel to Old marsh')
    page.locator('#heron-open').tap()
    expect(page.locator('#herons')).to_be_visible()
    page.locator('#heron-page').tap()
    expect(page.locator('#keeper')).to_be_visible()
    page.locator('#page-act3').tap()
    expect(page.locator('#act-three-panel')).to_be_visible()
    for chapter, dlg_sel, close_sel in (
        ('market', '#boats', '#boats-leave'),
        ('seeds', '#act-three-seeds', '#act3-seeds-close'),
        ('route', '#act-three-route', '#act3-route-close'),
        ('letters', '#act-three-letters', '#act3-letters-close'),
    ):
        page.locator(f'[data-open-chapter="{chapter}"]').tap()
        expect(page.locator(dlg_sel)).to_be_visible()
        page.locator(close_sel).tap()
        expect(page.locator(f'[data-open-chapter="{chapter}"]')).to_be_focused()
    page.locator('#act3-panel-close').tap()
    expect(page.locator('#act-three-panel')).to_be_hidden()
    page.locator('#heron-close').tap()
    expect(page.locator('#herons')).to_be_hidden()
    page.keyboard.press('Escape')
    expect(page.locator('#valley')).to_be_hidden()


def test_delayed_free_play_cancellation(browser, origin):
    # Delayed ensureContent after closing #valley OR switching stops must never open orphaned/stacked chapter dialogs.
    ctx2 = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    try:
        p2 = ctx2.new_page()
        p2.set_default_timeout(30000)
        pending = []

        def hold_act3(route):
            pending.append(route)

        p2.route('**/content/act-three.json', hold_act3)
        farm['begin'](p2, origin)
        farm['explore'](p2)
        tap(p2, 'Open valley map')
        tap(p2, 'Travel to Vadoalto')
        p2.locator('#act3-letters-open').tap()
        p2.keyboard.press('Escape')
        expect(p2.locator('#valley')).to_be_hidden()

        # Unfolding map must hide free-play chapter buttons cleanly, and stop-change cancels pending chapter opens.
        tap(p2, 'Open valley map')
        tap(p2, 'Travel to Vadoalto')
        expect(p2.locator('#act3-letters-open')).to_be_visible()
        p2.locator('#unfold').tap()
        expect(p2.locator('#act3-letters-open')).to_be_hidden()

        tap(p2, 'Travel to Vadoalto')
        p2.locator('#act3-letters-open').tap()
        p2.locator('#unfold').tap()
        expect(p2.locator('#act3-letters-open')).to_be_hidden()
        tap(p2, 'Travel to Old marsh')
        p2.locator('#act3-seeds-open').tap()

        for r in pending:
            r.continue_()
        p2.wait_for_timeout(300)
        expect(p2.locator('#act-three-letters')).to_be_hidden()
        expect(p2.locator('#act-three-seeds')).to_be_visible()
        p2.locator('#act3-seeds-close').tap()
    finally:
        ctx2.close()

    # Intervening activity launch (#heron-open) must cancel held chapter request instead of stacking.
    ctx3 = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    try:
        p3 = ctx3.new_page()
        p3.set_default_timeout(30000)
        p3_errors = []
        ctx3.on('weberror', lambda ev: p3_errors.append(str(ev.error)))
        p3_pending = []
        p3.route('**/content/act-three.json', lambda route: p3_pending.append(route))
        farm['begin'](p3, origin)
        farm['explore'](p3)
        tap(p3, 'Open valley map')
        tap(p3, 'Travel to Old marsh')
        p3.locator('#act3-seeds-open').tap()
        p3.locator('#heron-open').tap()
        expect(p3.locator('#herons')).to_be_visible()
        for r in p3_pending:
            r.continue_()
        p3.wait_for_timeout(300)
        expect(p3.locator('#act-three-seeds')).to_be_hidden()
        p3.keyboard.press('Escape')
        expect(p3.locator('#herons')).to_be_hidden()
        p3.keyboard.press('Escape')
        expect(p3.locator('#valley')).to_be_hidden()
        assert not p3_errors
    finally:
        ctx3.close()

    # Failed free-play content fetch (503) renders visible fallback dialog instead of unhandled rejection.
    ctx4 = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    try:
        p4 = ctx4.new_page()
        p4.set_default_timeout(30000)
        p4_errors = []
        ctx4.on('weberror', lambda ev: p4_errors.append(str(ev.error)))
        p4.route('**/content/act-three.json', lambda route: route.fulfill(status=503, body='busy'))
        farm['begin'](p4, origin)
        farm['explore'](p4)
        tap(p4, 'Open valley map')
        tap(p4, 'Travel to Vadoalto')
        p4.locator('#act3-letters-open').tap()
        expect(p4.locator('#act-three-letters')).to_contain_text('This chapter is still drying. Try again soon.')
        p4.locator('#act3-letters-close').tap()
        expect(p4.locator('#act-three-letters')).to_be_hidden()
        expect(p4.locator('#act3-letters-open')).to_be_focused()
        assert not p4_errors
    finally:
        ctx4.close()

    # Reversed-order retry: stale HTTP 503 response resolving AFTER a newer success must not wipe module content.
    ctx5 = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    try:
        p5 = ctx5.new_page()
        p5.set_default_timeout(30000)
        p5_errors = []
        ctx5.on('weberror', lambda ev: p5_errors.append(str(ev.error)))
        p5_reqs = []

        def intercept_race(route):
            p5_reqs.append(route)
            if len(p5_reqs) == 1:
                route.fulfill(status=503, body='preload failed')
            elif len(p5_reqs) == 3:
                route.continue_()

        p5.route('**/content/act-three.json', intercept_race)
        farm['begin'](p5, origin)
        farm['explore'](p5)
        tap(p5, 'Open valley map')
        tap(p5, 'Travel to Vadoalto')
        p5.locator('#act3-letters-open').tap()
        p5.locator('#unfold').tap()
        tap(p5, 'Travel to Vadoalto')
        p5.locator('#act3-letters-open').tap()
        expect(p5.locator('#act-three-letters')).to_be_visible()
        # Now fail the older pending request (#2) with 503 and verify the active chapter still works interactively.
        p5_reqs[1].fulfill(status=503, body='stale fail')
        p5.wait_for_timeout(200)
        p5.locator('[data-value="hola-nuria"]').tap()
        p5.locator('#act3-letters-check').tap()
        expect(p5.locator('#act3-letters-status')).to_contain_text('Choose a card')
        p5.locator('#act3-letters-close').tap()
        expect(p5.locator('#act-three-letters')).to_be_hidden()
        assert not p5_errors
    finally:
        ctx5.close()


def test_map_story_entrance(page):
    chapters = (
        ('market', '#boats', '#boats-leave'),
        ('seeds', '#act-three-seeds', '#act3-seeds-close'),
        ('route', '#act-three-route', '#act3-route-close'),
        ('letters', '#act-three-letters', '#act3-letters-close'),
    )
    # Enter Act III directly from the valley map's #story-map -> Keeper (#valley open underneath, upstream letter farm).
    if page.locator('#keeper').is_visible():
        first['close_story'](page)
    tap(page, 'Open valley map')
    page.locator('#story-map').tap()
    expect(page.locator('#keeper')).to_be_visible()
    page.locator('#inherited-act3').tap()
    expect(page.locator('#act-three-panel')).to_be_visible()
    page.locator('[data-open-chapter="market"]').tap()
    expect(page.locator('#boats')).to_be_visible()
    page.locator('#boats-leave').tap()
    page.locator('#act3-panel-close').tap()
    expect(page.locator('#act-three-panel')).to_be_hidden()

    # Travel to Willowbank Farm, mend the barn, then Mended barn -> Pip -> Keeper -> Act III (#barn-request underneath).
    tap(page, 'Travel to Farm')
    page.keyboard.press('Escape')
    expect(page.locator('#valley')).to_be_hidden()
    page.wait_for_function(
        """() => {
            const {camera} = window.__worldWalk?.() ?? {};
            return Boolean(camera && 312 >= camera.x + 8 && 312 <= camera.x + camera.width - 8 && 312 >= camera.y + 8 && 312 <= camera.y + camera.height - 8);
        }"""
    )
    farm['reach'](page, 312, 312, 'Pick a moonpetal')
    farm['reach'](page, 456, 408, 'Pick an acorn')
    farm['reach'](page, 552, 312, 'Pick a moonpetal')
    farm['reach'](page, 360, 408, 'Open the cauldron')
    for label in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway', 'Pour', 'Stir'):
        tap(page, label)
    tap(page, 'Choose Fire magic')
    tap(page, 'Close cauldron')
    farm['reach'](page, 264, 408, 'Talk to the neighbour')
    for label in ('Offer potion', 'Colour 1', 'Finish repair'):
        tap(page, label)
    expect(page.locator('#barn-result')).to_contain_text('The barn is mended!')
    page.locator('#pip-story').tap()
    expect(page.locator('#keeper')).to_be_visible()
    page.locator('#inherited-act3').tap()
    expect(page.locator('#act-three-panel')).to_be_visible()
    for chapter, dlg_sel, close_sel in chapters:
        page.locator(f'[data-open-chapter="{chapter}"]').tap()
        expect(page.locator(dlg_sel)).to_be_visible()
        page.locator(close_sel).tap()
        expect(page.locator(f'[data-open-chapter="{chapter}"]')).to_be_focused()
    page.locator('#act3-panel-close').tap()
    expect(page.locator('#act-three-panel')).to_be_hidden()
    tap(page, 'Close request')
    expect(page.locator('#barn-request')).to_be_hidden()


def test_ask_bramble_cancel(browser, origin):
    # Fresh context at Bramble's gate with Page 1 read: Ask Bramble cancels a pending High Ford chapter open.
    ctx = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    try:
        p = ctx.new_page()
        p.set_default_timeout(30000)
        p_errors = []
        ctx.on('weberror', lambda ev: p_errors.append(str(ev.error)))
        page_pending = []
        p_preload_done = False

        def intercept_ask_bramble(route):
            nonlocal p_preload_done
            if not p_preload_done:
                p_preload_done = True
                route.fulfill(status=503, body='preload hold')
            else:
                page_pending.append(route)

        p.route('**/content/act-three.json', intercept_ask_bramble)
        farm['begin'](p, origin)
        farm['explore'](p)
        farm['panel'](p)
        farm['create'](p, 'Sunflower')
        first['parcel_first'](p)
        first['close_story'](p)
        tap(p, 'Open valley map')
        tap(p, 'Travel to Bramble’s gate')
        p.locator('#act3-route-open').tap()
        p.locator('#story-map').tap()
        expect(p.locator('#keeper')).to_be_visible()
        p.locator('#keeper-close').tap()
        expect(p.locator('#keeper')).to_be_hidden()
        assert page_pending, 'expected held act-three.json fetch from #act3-route-open'
        for r in page_pending:
            r.continue_()
        p.wait_for_timeout(300)
        expect(p.locator('#act-three-route')).to_be_hidden()
        assert not p_errors
    finally:
        ctx.close()


def test_inherited_letter_and_cross_farm_isolation(page, origin):
    # Same-page in-memory farm switch (without page.reload) must reset Act III dialog state via valley.mjs reset().
    tap(page, 'Open valley map')
    tap(page, 'Travel to Les Saules')
    page.locator('#act3-letters-open').tap()
    page.locator('[data-slot="greeting"][data-value="hola-nuria"]').tap()
    expect(page.locator('[data-slot="greeting"][aria-pressed="true"]')).to_have_count(1)
    page.locator('#act3-letters-close').tap()
    first['back_to_path'](page)

    farm['panel'](page)
    tap(page, 'Choose a farm')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Frog')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Les Saules')
    page.locator('#act3-letters-open').tap()
    expect(page.locator('[data-slot="greeting"][aria-pressed="true"]')).to_have_count(0)
    expect(page.locator('[data-slot="topic"][aria-pressed="true"]')).to_have_count(0)
    expect(page.locator('[data-slot="question"][aria-pressed="true"]')).to_have_count(0)
    page.locator('#act3-letters-close').tap()
    first['back_to_path'](page)

    first['open_story'](page)
    page.locator('#story-arrive-open').tap()
    page.locator('label[for="arrival-choice-letter"]').tap()
    page.locator('#arrival-join').tap()
    page.locator('#inherited-open-letter').tap()
    expect(page.locator('#celebration .town-pause')).to_have_text('Act III · Go upstream with Nuria’s letter.')
    page.locator('#celebration-go-upstream').tap()
    expect(page.locator('#act-three-panel')).to_be_visible()
    expect(page.locator('#act-three-panel')).to_contain_text('The knots match Bramble’s bow.')
    expect(page.locator('#act-three-panel')).not_to_contain_text('When I was small.')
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
                test_inherited_letter_and_cross_farm_isolation(page, origin)
                test_map_story_entrance(page)

                assert not errors, f'browser errors: {errors}'
                context.close()

                test_delayed_free_play_cancellation(browser, origin)
                test_ask_bramble_cancel(browser, origin)
        finally:
            server.shutdown()
    print('World Act III browser checks passed: 320/390/820px, free play (incl Vadoalto), earned/inherited routes, reading switch, dedup offer, focus retention, cross-farm isolation, ending, offline reload, Page 3, and 4th offer.')


if __name__ == '__main__':
    main()
