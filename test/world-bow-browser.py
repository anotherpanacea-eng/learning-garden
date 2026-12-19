"""Spec 678 (Pip's tail bow): folding, sliding, mirror tie choices, magpie loan, wag/Next square, reactions, farms and offline."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

counter = runpy.run_path(str(Path(__file__).with_name('world-counter-browser.py')))
farm, walking, tap, walk_in = (counter[k] for k in ('farm', 'walking', 'tap', 'walk_in'))


def seed_farm(page, picture_name, ribbons=None, story=None):
    progress = {'bag': {'petal': 2}, 'picked': [], 'potion': False, 'job': 'shopA',
                'places': {'barn': {'state': 'mended', 'colour': 2}}}
    if ribbons is not None:
        progress['ribbons'] = ribbons
    if story is not None:
        progress['story'] = story
    seed = json.dumps({'format': 'learning-garden-world-farm', 'version': 1, 'progress': progress}).encode()
    page.locator('#farm-file').set_input_files({'name': f'{picture_name}.json', 'mimeType': 'application/json', 'buffer': seed})
    tap(page, f'Choose {picture_name}')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')


def open_gate_bow(page):
    walk_in(page, 1512, 456, 'Bramble’s gate')
    tap(page, 'Tie ribbons')
    expect(page.locator('#bow-open')).to_be_visible()
    page.locator('#bow-open').tap()
    dlg = page.locator('#bow-dialog')
    expect(dlg).to_be_visible()
    return dlg


def close_gate(page):
    page.locator('#bow-leave').tap()
    expect(page.locator('#bow-dialog')).to_be_hidden()
    page.locator('#counter-close').tap()
    expect(page.locator('#counter')).to_be_hidden()
    tap(page, 'Back to the path')


def strip_colours(page):
    return page.evaluate('() => [...document.querySelectorAll("#bow-strip .bow-sq")].map(b => b.dataset.colour)')


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    page.keyboard.press('Escape')

    # 1. Temporary farm with no saved tune borrows Bramble's strip; sound button has cloned SVG & toggles cleanly; tying promises a visit-only bow
    dlg = open_gate_bow(page)
    sound_btn = page.locator('#bow-sound')
    expect(sound_btn.locator('svg')).to_have_count(1)
    expect(sound_btn).to_have_attribute('aria-pressed', 'false')
    sound_btn.tap()
    expect(sound_btn).to_have_attribute('aria-pressed', 'true')
    sound_btn.tap()
    expect(sound_btn).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#bow-status')).to_contain_text('Borrow mine.')
    page.locator('#bow-fold').tap()
    expect(page.locator('#bow-status')).to_contain_text('Gold (diamond) meets gold.')
    page.locator('#bow-tie').tap()
    expect(page.locator('#bow-status')).to_contain_text('Just for this visit! I’ll try not to wag.')
    close_gate(page)

    # 2. Seed saved farms:
    #    Sunflower ('0'): red, red, blue x2 (mirror choice: red)
    #    Bee ('1'): no saved tune (never ties)
    #    Snail ('2'): red, red, blue x2 (mirror choice: blue)
    #    Frog ('3'): red, blue x4 (magpie loan + all-the-way-round + magpie reaction)
    #    Moon ('4'): red x6 with red bow (reaction offers Bramble's strip)
    farm['panel'](page)
    seed_farm(page, 'Sunflower', ribbons={'part': ['red', 'red', 'blue'], 'repeats': 2})
    farm['panel'](page)
    seed_farm(page, 'Bee')
    farm['panel'](page)
    seed_farm(page, 'Snail', ribbons={'part': ['red', 'red', 'blue'], 'repeats': 2})
    farm['panel'](page)
    seed_farm(page, 'Frog', ribbons={'part': ['red', 'blue'], 'repeats': 4})
    farm['panel'](page)
    seed_farm(page, 'Moon', ribbons={'part': ['red', 'red', 'red'], 'repeats': 2}, story={'bow': 'red'})

    # 3. Moon ('4'): six reds with red bow -> Bramble offers her strip (reach === null)
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('Try my strip. It has every colour.')
    close_gate(page)

    # 4. Frog ('3'): red, blue x4 -> slide all 8 steps (all the way round explanation), slide 3 times, lend, verify Slide disabled & focus safe, Ask for it back -> exact restoration
    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Frog')
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('Your tune stays on the gate.')
    for _ in range(8):
        page.locator('#bow-slide-next').tap()
    expect(page.locator('#bow-status')).to_contain_text('First square is now')
    expect(page.locator('#bow-status')).to_contain_text('Red and blue take turns, so the fold always meets red with blue.')
    expect(page.locator('#bow-status')).to_contain_text('The magpie might help.')
    for _ in range(3):
        page.locator('#bow-slide-next').tap()
    before_loan = strip_colours(page)
    page.locator('#bow-magpie').tap()
    page.locator('#bow-lend').tap()
    expect(page.locator('#bow-slide-next')).to_be_disabled()
    expect(page.locator('#bow-slide-back')).to_be_disabled()
    # Focus must land on an enabled button inside #bow-dialog, never document.body
    focused_in_dialog = page.evaluate('() => { const a = document.activeElement; return Boolean(a && document.getElementById("bow-dialog").contains(a) && !a.disabled); }')
    assert focused_in_dialog, 'focus escaped or landed on disabled button after lending'
    page.locator('#bow-return').tap()
    assert strip_colours(page) == before_loan, f'return failed: {strip_colours(page)} != {before_loan}'
    expect(page.locator('#bow-slide-next')).to_be_enabled()
    # Fold intact red,blue x4 -> plain tie -> reopen checks magpie reaction
    page.locator('#bow-fold').tap()
    page.locator('#bow-tie').tap()
    close_gate(page)
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('The magpie might help.')
    close_gate(page)

    # 5. Sunflower ('0'): red, red, blue x2 -> guess gold, Show me untouched, slide 1 -> mirror fold -> choose Red, test reduced-motion wag + Next square
    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Sunflower')
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-question')).to_be_visible()
    expect(page.locator('#bow-question')).to_contain_text('Guess, then fold')
    page.locator('[data-aim="gold"]').tap()
    before_help = strip_colours(page)
    help_btn = page.locator('#bow-help')
    help_btn.tap()
    expect(help_btn).to_have_text('Back to my bow')
    expect(page.locator('#bow-status')).to_contain_text('Gold meets gold.')
    page.locator('#bow-demo-next').tap()
    expect(page.locator('#bow-status')).to_contain_text('Now blue meets blue.')
    page.locator('#bow-demo-next').tap()
    expect(page.locator('#bow-status')).to_contain_text('magpie can help')
    expect(help_btn).to_be_focused()
    help_btn.tap()
    expect(help_btn).to_be_focused()
    assert strip_colours(page) == before_help, 'Show me mutated player strip'

    page.locator('#bow-slide-next').tap()
    page.locator('#bow-fold').tap()
    expect(page.locator('#bow-status')).to_contain_text('It’s the same both ways!')
    expect(page.locator('#bow-folded .bow-loop')).to_have_count(1)
    expect(page.locator('#bow-question')).to_contain_text('another guess')
    # Reduced-motion wag takes 1 square, Next square steps the remaining 5 and announces backwards mirror match
    page.locator('#bow-wag').tap()
    expect(page.locator('#bow-status')).to_contain_text('Square 6 unties')
    for _ in range(5):
        page.locator('#bow-next-square').tap()
    expect(page.locator('#bow-status')).to_contain_text('backwards tune sounds just the same')
    # Verify tie choices scroll into visible bounds on short landscape (568x320)
    page.set_viewport_size({'width': 568, 'height': 320})
    page.locator('#bow-tie').tap()
    expect(page.locator('#bow-status')).to_contain_text('Which colour shows?')
    in_bounds = page.evaluate('''() => {
      const d = document.getElementById("bow-dialog").getBoundingClientRect();
      const a = document.activeElement.getBoundingClientRect();
      return a.top >= d.top - 1 && a.bottom <= d.bottom + 1;
    }''')
    assert in_bounds, 'first tie choice focused offscreen at 568x320'
    page.locator('[data-tie-colour="red"]').tap()
    expect(page.locator('#bow-status')).to_contain_text('wearing his red bow')

    # Verify continuous single-row U-bend alignment at 320x568 & zero horizontal overflow
    page.set_viewport_size({'width': 320, 'height': 568})
    loop_geom = page.evaluate('''() => {
      const pairs = [...document.querySelectorAll("#bow-folded .bow-pair")].map(e => e.getBoundingClientRect());
      const bend = document.querySelector("#bow-folded .bow-bend").getBoundingClientRect();
      const sameRow = pairs.every(r => Math.abs(r.top - pairs[0].top) < 2);
      const ordered = pairs.every((r, i) => i === 0 || r.left >= pairs[i - 1].right - 2);
      const bendRight = bend.left >= pairs[pairs.length - 1].right - 2;
      return {sameRow, ordered, bendRight};
    }''')
    assert loop_geom['sameRow'] and loop_geom['ordered'] and loop_geom['bendRight'], f'broken fold geometry at 320px: {loop_geom}'
    help_btn.tap()
    help_btn.tap()
    help_in_bounds = page.evaluate('''() => {
      const d = document.getElementById("bow-dialog").getBoundingClientRect();
      const a = document.activeElement.getBoundingClientRect();
      return a.top >= d.top - 1 && a.bottom <= d.bottom + 1;
    }''')
    assert help_in_bounds, 'Help button focused offscreen at 320x568 after Show me'
    for vw, vh in [(320, 568), (568, 320)]:
        page.set_viewport_size({'width': vw, 'height': vh})
        overflow = page.evaluate('() => { const d = document.getElementById("bow-dialog"); return d.scrollWidth > d.clientWidth + 2; }')
        assert not overflow, f'bow dialog overflowed at {vw}x{vh}'
    page.set_viewport_size({'width': 1024, 'height': 768})
    close_gate(page)

    # 6. Snail ('2'): same mirror fold, no guess, choose Blue
    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Snail')
    dlg = open_gate_bow(page)
    page.locator('#bow-slide-next').tap()
    page.locator('#bow-fold').tap()
    page.locator('#bow-tie').tap()
    page.locator('[data-tie-colour="blue"]').tap()
    close_gate(page)

    # Check stored progress: exact story.bow, no extra keys, ribbons untouched
    farms_data = {f['picture']: f for f in farm['get_farms'](page)}
    assert farms_data['0']['progress']['story'] == {'bow': 'red'}
    assert farms_data['0']['progress']['ribbons'] == {'part': ['red', 'red', 'blue'], 'repeats': 2}
    assert farms_data['2']['progress']['story'] == {'bow': 'blue'}
    assert 'story' not in farms_data['1']['progress']

    # 7. Offline reload: Sunflower sees red bow + reaction; Snail sees blue bow + reaction; Bee borrows Bramble's strip
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('Pip won’t take it off. Can we make him a blue one?')
    close_gate(page)

    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Snail')
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('Pip won’t take it off. Can we make him a red one?')
    close_gate(page)

    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Bee')
    dlg = open_gate_bow(page)
    expect(page.locator('#bow-status')).to_contain_text('Borrow mine.')
    close_gate(page)
    context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, context, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Bow browser journey: temp farm, all-the-way-round, magpie loan/return/focus, Show me, mirror red/blue choices, reduced-motion wag/Next square, reactions, offline reload and 320px/landscape passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
