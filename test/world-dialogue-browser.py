"""Spec 682 Chromium browser checks: Ink dialogue strip, barn-mended cutscene, focus/Escape/Skip/repaint/revisit, responsive, reduced motion, mute, offline reload."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

walking = runpy.run_path(str(Path(__file__).with_name('world-engine-browser.py')))
tap_world = walking['tap_world']


def reach(page, x, y, label):
    item = {'Pick a moonpetal': 'petal', 'Pick an acorn': 'acorn'}.get(label)
    if item:
        count = page.locator('#bag-' + item)
        before = int(count.text_content())
        tap_world(page, x, y)
        expect(count).to_have_text(str(before + 1))
        return
    tap_world(page, x, y)
    if page.locator('dialog[open]').count():
        return
    page.get_by_role('button', name=label, exact=True).click()


def brew_barn_potion(page):
    # Barn recipe: 2 moonpetals, 1 acorn, 1/2 jug water.
    reach(page, 312, 312, 'Pick a moonpetal')
    reach(page, 456, 408, 'Pick an acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    reach(page, 360, 408, 'Open the cauldron')
    page.locator('#add-petal').click()
    page.locator('#add-petal').click()
    page.locator('#add-acorn').click()
    page.get_by_role('button', name='Fill halfway').click()
    page.locator('#pour').click()
    page.locator('#stir').click()
    expect(page.locator('#carry-potion')).to_be_visible()
    page.locator('#carry-potion').click()
    expect(page.locator('#cauldron-panel')).not_to_be_visible()


def assert_touch_target(locator, label):
    box = locator.bounding_box()
    assert box and box['width'] >= 43.5 and box['height'] >= 43.5, f'{label} target too small: {box}'


def check_responsive_and_dialogue(browser, origin):
    for width, height in [(320, 568), (390, 844), (820, 1180)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, service_workers='block', has_touch=True)
        page = context.new_page()
        page.set_default_timeout(25000)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(origin + '/world/')
        walking['start_visit'](page)
        reach(page, 264, 408, 'Talk to the neighbour')
        expect(page.locator('#barn-request')).to_be_visible()
        expect(page.locator('#barn-pictures')).to_be_visible()
        talk = page.locator('#barn-talk')
        expect(talk).to_be_visible()
        assert_touch_target(talk, f'#barn-talk@{width}')
        talk.click()
        expect(page.locator('#dialogue-strip')).to_be_visible()
        expect(page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
        assert_touch_target(page.locator('#dialogue-next'), f'#dialogue-next@{width}')
        assert_touch_target(page.locator('#dialogue-close'), f'#dialogue-close@{width}')
        overflow = page.evaluate('() => document.documentElement.scrollWidth > window.innerWidth + 1')
        assert not overflow, f'Horizontal overflow at {width}x{height}'
        dialog_overflow = page.evaluate(
            '() => { const d = document.getElementById("barn-request"); return d.scrollWidth > d.clientWidth + 2; }'
        )
        assert not dialog_overflow, f'Dialog overflow at {width}x{height}'
        assert not errors, errors
        context.close()

    # Landscape 568x320 keyboard focus visibility regression: focusing text & first choice scrolls into visible dialog!
    l_ctx = browser.new_context(viewport={'width': 568, 'height': 320}, service_workers='block', has_touch=True)
    l_page = l_ctx.new_page()
    l_page.set_default_timeout(25000)
    l_errors = []
    l_page.on('pageerror', lambda err: l_errors.append(str(err)))
    l_page.goto(origin + '/world/')
    walking['start_visit'](l_page)
    reach(l_page, 264, 408, 'Talk to the neighbour')
    expect(l_page.locator('#barn-request')).to_be_visible()
    l_page.locator('#barn-talk').focus()
    l_page.keyboard.press('Enter')
    expect(l_page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    text_vis = l_page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {id: el.id, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert text_vis['id'] == 'dialogue-text', text_vis
    assert text_vis['top'] >= text_vis['dTop'] - 2 and text_vis['bottom'] <= min(text_vis['dBottom'], text_vis['vh']) + 2, f'Focused dialogue text clipped at 568x320: {text_vis}'
    l_page.keyboard.press('Enter')
    expect(l_page.locator('#dialogue-choices button')).to_have_count(2)
    choice_vis = l_page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {tag: el.tagName, lineId: el.dataset?.lineId, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert choice_vis['tag'] == 'BUTTON' and choice_vis['lineId'], choice_vis
    assert choice_vis['top'] >= choice_vis['dTop'] - 2 and choice_vis['bottom'] <= min(choice_vis['dBottom'], choice_vis['vh']) + 2, f'Focused choice scrolled out of visible dialog at 568x320: {choice_vis}'
    # Rotating viewport during an active conversation preserves both the conversation and keyboard focus!
    l_page.locator('#dialogue-close').click()
    l_page.set_viewport_size({'width': 320, 'height': 568})
    l_page.locator('#barn-talk').focus()
    l_page.keyboard.press('Enter')
    expect(l_page.locator('#dialogue-strip')).to_be_visible()
    expect(l_page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    assert l_page.evaluate('() => document.activeElement?.id') == 'dialogue-text'
    l_page.set_viewport_size({'width': 568, 'height': 320})
    l_page.wait_for_timeout(150)
    expect(l_page.locator('#dialogue-strip')).to_be_visible()
    expect(l_page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    rot_text_vis = l_page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {id: el.id, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert rot_text_vis['id'] == 'dialogue-text', rot_text_vis
    assert rot_text_vis['top'] >= rot_text_vis['dTop'] - 2 and rot_text_vis['bottom'] <= min(rot_text_vis['dBottom'], rot_text_vis['vh']) + 2, f'Rotated dialogue text clipped at 568x320: {rot_text_vis}'
    # Also verify focused choice stays within visible dialog bounds when rotating portrait -> landscape!
    l_page.set_viewport_size({'width': 320, 'height': 568})
    l_page.wait_for_timeout(100)
    l_page.keyboard.press('Enter')
    expect(l_page.locator('#dialogue-choices button')).to_have_count(2)
    l_page.set_viewport_size({'width': 568, 'height': 320})
    l_page.wait_for_timeout(150)
    rot_choice_vis = l_page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {tag: el.tagName, lineId: el.dataset?.lineId, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert rot_choice_vis['tag'] == 'BUTTON' and rot_choice_vis['lineId'], rot_choice_vis
    assert rot_choice_vis['top'] >= rot_choice_vis['dTop'] - 2 and rot_choice_vis['bottom'] <= min(rot_choice_vis['dBottom'], rot_choice_vis['vh']) + 2, f'Rotated choice clipped at 568x320: {rot_choice_vis}'
    # Also verify focusing #close-request outside #dialogue-strip stays visible on rotation (not scrolled offscreen)!
    l_page.set_viewport_size({'width': 320, 'height': 568})
    l_page.wait_for_timeout(100)
    l_page.locator('#close-request').focus()
    l_page.set_viewport_size({'width': 568, 'height': 320})
    l_page.wait_for_timeout(150)
    rot_close_vis = l_page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {id: el.id, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert rot_close_vis['id'] == 'close-request', rot_close_vis
    assert rot_close_vis['top'] >= rot_close_vis['dTop'] - 2 and rot_close_vis['bottom'] <= min(rot_close_vis['dBottom'], rot_close_vis['vh']) + 2, f'Focused #close-request scrolled offscreen on rotation: {rot_close_vis}'
    assert not l_errors, l_errors
    l_ctx.close()


def check_branches_cutscene_and_repaint(browser, origin):
    context = browser.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block', has_touch=True)
    page = context.new_page()
    page.set_default_timeout(25000)
    page.add_init_script("""
        window.__speechLog = {started: 0, cancelled: 0};
        window.SpeechSynthesisUtterance = function(text) { this.text = text; };
        speechSynthesis.getVoices = () => [{localService: true, lang: 'en-US', name: 'Test Local'}];
        speechSynthesis.speak = () => { window.__speechLog.started += 1; };
        speechSynthesis.cancel = () => { window.__speechLog.cancelled += 1; };
    """)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(origin + '/world/')
    walking['start_visit'](page)
    # Keep a real farm in IndexedDB (lg-world-farms) so we can verify dialogue & cutscene leave saved farm records untouched!
    page.locator('#visit-keep').click()
    page.locator('#new-farm-pictures').get_by_role('button', name='Choose Sunflower', exact=True).click()
    page.locator('#confirm-farm').click()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')

    def read_saved_farms():
        return page.evaluate("""async () => {
            const db = await new Promise((resolve, reject) => {
                const req = indexedDB.open('lg-world-farms', 1);
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
            try {
                const rows = await new Promise((resolve, reject) => {
                    const tx = db.transaction('farms', 'readonly');
                    const req = tx.objectStore('farms').getAll();
                    req.onsuccess = () => resolve(req.result);
                    req.onerror = () => reject(req.error);
                });
                return JSON.stringify(rows);
            } finally {
                db.close();
            }
        }""")

    # Open barn dialog and verify resolved display speaker ('Farmer'), keyboard-only progression, Escape, Mute, and Branch B.
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.locator('#barn-request')).to_be_visible()
    saved_before = read_saved_farms()
    assert '"progress"' in saved_before, f'Expected kept farm record in IndexedDB: {saved_before}'
    page.locator('#barn-talk').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#dialogue-strip')).to_be_visible()
    expect(page.locator('#dialogue-speaker')).to_have_text('Farmer')
    expect(page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    assert page.evaluate('() => document.activeElement?.id') == 'dialogue-text'

    # Trigger Hear then verify Mute preserves visible text and invokes speechSynthesis.speak + cancel.
    page.locator('#dialogue-hear').click()
    page.locator('#barn-request [data-mute-world]').click()
    expect(page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    speech_log = page.evaluate('() => window.__speechLog')
    assert speech_log['started'] >= 1, f'Expected Hear to start speechSynthesis.speak: {speech_log}'
    assert speech_log['cancelled'] >= 1, f'Expected Mute to invoke speechSynthesis.cancel: {speech_log}'

    # Escape closes ONLY dialogue strip, returning focus to #barn-talk while #barn-request stays open.
    page.keyboard.press('Escape')
    expect(page.locator('#dialogue-strip')).to_be_hidden()
    expect(page.locator('#barn-request')).to_be_visible()
    assert page.evaluate('() => document.activeElement?.id') == 'barn-talk'

    # Keyboard-only Branch A (Enter on focused dialogue text & choice) -> open.barn_request focuses #barn-pictures.
    page.keyboard.press('Enter')
    expect(page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    page.keyboard.press('Enter')
    choices = page.locator('#dialogue-choices button')
    expect(choices).to_have_count(2)
    assert_touch_target(choices.nth(0), 'choice-0')
    # Held Enter on choice must NOT auto-repeat through subsequent spoken lines before key release!
    page.keyboard.down('Enter')
    expect(page.locator('#dialogue-text')).to_contain_text('dragons knocked our roof loose')
    page.keyboard.down('Enter')
    page.wait_for_timeout(150)
    expect(page.locator('#dialogue-strip')).to_be_visible()
    expect(page.locator('#dialogue-text')).to_contain_text('dragons knocked our roof loose')
    page.keyboard.up('Enter')
    page.keyboard.press('Space')
    expect(page.locator('#dialogue-text')).to_contain_text('quick patch')
    page.keyboard.press('Enter')
    expect(page.locator('#dialogue-strip')).to_be_hidden()
    assert page.evaluate('() => document.activeElement?.id') == 'barn-pictures'

    # Dialogue leaves saved IndexedDB farm record completely untouched.
    assert read_saved_farms() == saved_before

    # Branch B -> open.barn_request focuses #barn-pictures.
    page.locator('#barn-talk').click()
    page.locator('#dialogue-next').click()
    page.locator('#dialogue-choices button').nth(1).click()
    expect(page.locator('#dialogue-text')).to_contain_text('recipe card is right here')
    page.locator('#dialogue-next').click()
    expect(page.locator('#dialogue-strip')).to_be_hidden()
    assert page.evaluate('() => document.activeElement?.id') == 'barn-pictures'

    # Close request, brew potion, deliver barn -> cutscene plays; Skip cancels and focuses #close-request.
    page.locator('#close-request').click()
    brew_barn_potion(page)
    reach(page, 264, 408, 'Talk to the neighbour')
    page.locator('#deliver-potion').click()
    page.get_by_role('button', name='Colour 1', exact=True).click()
    page.locator('#finish-repair').click()
    expect(page.locator('#barn-result')).to_contain_text('The barn is mended!')
    expect(page.locator('#cutscene-strip')).to_be_visible()
    assert_touch_target(page.locator('#cutscene-skip'), '#cutscene-skip')
    # Wait for the post-mend farm save to settle in IndexedDB BEFORE Skip, then assert Skip leaves it byte-for-byte identical!
    page.wait_for_function("""async () => {
        const db = await new Promise((r, j) => { const q = indexedDB.open('lg-world-farms', 1); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
        try {
            const rows = await new Promise((r, j) => { const tx = db.transaction('farms', 'readonly'); const q = tx.objectStore('farms').getAll(); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
            return rows.some(f => f?.progress?.places?.barn?.state === 'mended');
        } finally { db.close(); }
    }""")
    saved_before_skip = read_saved_farms()
    page.locator('#cutscene-skip').click()
    expect(page.locator('#cutscene-strip')).to_be_hidden()
    assert page.evaluate('() => document.activeElement?.id') == 'close-request'
    assert read_saved_farms() == saved_before_skip, 'Skipping cutscene must leave settled post-mend IndexedDB farm record byte-for-byte identical'

    # Repaint MUST NOT replay barn-mended cutscene.
    page.locator('#repaint-site').click()
    page.get_by_role('button', name='Colour 2', exact=True).click()
    page.locator('#finish-repair').click()
    expect(page.locator('#barn-result')).to_contain_text('The new colour is ready!')
    expect(page.locator('#cutscene-strip')).to_be_hidden()

    # Revisit already-mended barn MUST NOT replay cutscene, and #barn-talk plays mended branch.
    page.locator('#close-request').click()
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.locator('#cutscene-strip')).to_be_hidden()
    page.locator('#barn-talk').click()
    expect(page.locator('#dialogue-text')).to_contain_text('holds tight in the wind')
    page.locator('#dialogue-next').click()
    expect(page.locator('#dialogue-strip')).to_be_hidden()
    assert not errors, errors
    context.close()


def check_reduced_motion_and_offline(browser, origin):
    # Reduced motion: cutscene skips straight to line step, waits for Next, survives viewport resize, finishes cleanly.
    rm_ctx = browser.new_context(
        viewport={'width': 320, 'height': 568},
        service_workers='block',
        has_touch=True,
        reduced_motion='reduce',
    )
    page = rm_ctx.new_page()
    page.set_default_timeout(25000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(origin + '/world/')
    walking['start_visit'](page)
    brew_barn_potion(page)
    reach(page, 264, 408, 'Talk to the neighbour')
    page.locator('#deliver-potion').click()
    page.get_by_role('button', name='Colour 1', exact=True).click()
    # Held Enter on Finish Repair must NOT skip the one-time reduced-motion thank-you line before key release!
    page.locator('#finish-repair').focus()
    page.keyboard.down('Enter')
    # Reduced motion: cutscene skips straight to line step with resolved 'Farmer' display name and survives held Enter & resize (320x568 -> 320x580).
    expect(page.locator('#cutscene-strip')).to_be_visible()
    expect(page.locator('#cutscene-speaker')).to_have_text('Farmer')
    expect(page.locator('#cutscene-line')).to_contain_text('The roof holds tight. Thank you!')
    assert page.evaluate('() => document.activeElement?.id') == 'cutscene-line'
    page.keyboard.down('Enter')
    page.wait_for_timeout(150)
    expect(page.locator('#cutscene-strip')).to_be_visible()
    expect(page.locator('#cutscene-line')).to_contain_text('The roof holds tight. Thank you!')
    page.keyboard.up('Enter')
    page.set_viewport_size({'width': 320, 'height': 580})
    page.wait_for_timeout(150)
    expect(page.locator('#cutscene-strip')).to_be_visible()
    expect(page.locator('#cutscene-line')).to_contain_text('The roof holds tight. Thank you!')
    assert page.evaluate('() => document.activeElement?.id') == 'cutscene-line'
    # Focusing #repaint-site during active cutscene must stay visible after rotating to 568x320!
    page.locator('#repaint-site').focus()
    page.set_viewport_size({'width': 568, 'height': 320})
    page.wait_for_timeout(150)
    rot_repaint_vis = page.evaluate("""() => {
        const d = document.getElementById('barn-request').getBoundingClientRect();
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return {id: el.id, top: r.top, bottom: r.bottom, dTop: d.top, dBottom: d.bottom, vh: window.innerHeight};
    }""")
    assert rot_repaint_vis['id'] == 'repaint-site', rot_repaint_vis
    assert rot_repaint_vis['top'] >= rot_repaint_vis['dTop'] - 2 and rot_repaint_vis['bottom'] <= min(rot_repaint_vis['dBottom'], rot_repaint_vis['vh']) + 2, f'Focused #repaint-site clipped during cutscene rotation: {rot_repaint_vis}'
    page.locator('#cutscene-line').focus()
    expect(page.locator('#cutscene-next')).to_be_visible()
    page.keyboard.press('Space')
    expect(page.locator('#cutscene-strip')).to_be_hidden()
    assert not errors, errors
    rm_ctx.close()

    # Offline reload via service worker: dialogue loads and runs completely offline.
    sw_ctx = browser.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True)
    sw_page = sw_ctx.new_page()
    sw_page.set_default_timeout(30000)
    sw_errors = []
    sw_page.on('pageerror', lambda err: sw_errors.append(str(err)))
    sw_page.goto(origin + '/world/')
    sw_page.wait_for_function('async () => Boolean((await navigator.serviceWorker.ready)?.active)')
    sw_page.reload()
    sw_page.wait_for_function('() => Boolean(navigator.serviceWorker.controller)')
    sw_ctx.set_offline(True)
    sw_page.reload()
    walking['start_visit'](sw_page)
    reach(sw_page, 264, 408, 'Talk to the neighbour')
    sw_page.locator('#barn-talk').click()
    expect(sw_page.locator('#dialogue-text')).to_contain_text('Can you help mend my barn roof')
    assert not sw_errors, sw_errors
    sw_ctx.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as p:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with p.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                check_responsive_and_dialogue(browser, origin)
                check_branches_cutscene_and_repaint(browser, origin)
                check_reduced_motion_and_offline(browser, origin)
        finally:
            server.shutdown()
    print('World dialogue & cutscene browser checks passed.')


if __name__ == '__main__':
    main()
