"""Browser tests for Pip's sliding scenery (Loft) and Stop the crate (Brook mill)."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

plan = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plan[name] for name in ('first', 'farm', 'tap'))


def travel(page, stop):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to ' + stop)


def open_scenery(page):
    travel(page, 'Willowbank')
    page.locator('#loft-open').tap()
    fold = page.locator('#loft-stage details#sliding-scenery')
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('[data-case=mats]')).to_be_visible()
    return fold


def check_layout(fold):
    assert fold.evaluate(
        "el => [el, el.closest('dialog')].every(n => n.scrollWidth <= n.clientWidth + 1)"
    ), 'horizontal overflow at 320 px'
    too_small = fold.locator('button:visible, summary:visible').evaluate_all(
        'xs => xs.filter(x => x.offsetWidth < 44 || x.offsetHeight < 44).map(x => x.textContent.trim())'
    )
    assert not too_small, f'controls below 44x44: {too_small}'


def marker_rows(scope):
    return scope.locator('[data-marker]').evaluate_all(
        'xs => xs.map(x => [x.dataset.mat, x.dataset.mark, x.dataset.tile, x.innerText.trim()])'
    )


def toggle_mill(fold, name, wanted):
    btn = fold.locator(f'[data-toggle={name}]')
    active = btn.get_attribute('aria-pressed') == 'true'
    if active != wanted:
        btn.tap()


def play_scenery(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    plan['seed'](page, 'Sunflower', 'pictures')
    plan['seed'](page, 'Bee', 'plan')
    plan['seed'](page, 'Snail', 'work')
    page.context.set_offline(True)

    # 1. Kept farm (pictures) starts on Three mats
    farm['reload_farm'](page, 'Sunflower')
    saved_before = first['records'](page)
    fold = open_scenery(page)
    expect(fold.locator('[data-case=mats]')).to_have_attribute('aria-pressed', 'true')
    check_layout(fold)

    # Get ready: 3 steps + restart, both nudges, friction arrow
    fold.locator('[data-case=ready]').tap()
    ready_pane = fold.locator('[data-pane=ready]')
    expect(ready_pane.locator('[role=status]')).to_contain_text(re.compile('push', re.I))
    ready_pane.locator('[data-next]').press('Enter')
    expect(ready_pane.locator('[role=status]')).to_contain_text(re.compile('pull', re.I))
    ready_pane.locator('[data-next]').press('Enter')
    expect(ready_pane.locator('[role=status]')).to_contain_text('The cloth rubs against the sled')
    ready_pane.locator('[data-next]').press('Enter')
    ready_pane.locator('[data-nudge=away] [data-force=pull]').tap()
    wrong_nudge = ready_pane.locator('[role=status]').inner_text()
    ready_pane.locator('[data-nudge=away] [data-force=push]').tap()
    assert ready_pane.locator('[role=status]').inner_text() != wrong_nudge
    ready_pane.locator('[data-nudge=toward] [data-force=push]').tap()
    wrong_toward = ready_pane.locator('[role=status]').inner_text()
    ready_pane.locator('[data-nudge=toward] [data-force=pull]').tap()
    assert ready_pane.locator('[role=status]').inner_text() != wrong_toward
    ready_pane.locator('[data-arrow=along]').tap()
    wrong_arrow = ready_pane.locator('[role=status]').inner_text()
    ready_pane.locator('[data-arrow=against]').tap()
    assert ready_pane.locator('[role=status]').inner_text() != wrong_arrow
    assert ready_pane.locator('details[data-help]').count() == 0
    check_layout(fold)

    # Three mats: predict board, run all 3 mats, check help & focus return, switch all readings
    fold.locator('[data-case=mats]').tap()
    mats_pane = fold.locator('[data-pane=mats]')
    mats_pane.locator('[data-predict=board]').tap()
    for mat, tile in (('board', 6), ('felt', 4), ('rug', 2)):
        mats_pane.locator(f'[data-mat={mat}]:not([data-marker])').tap()
        mats_pane.locator('[data-release]').press('Enter')
        expect(mats_pane.locator('[role=status]')).to_contain_text(str(tile))
    expect(mats_pane.locator('[role=status]')).to_contain_text('More rubbing between sled and mat')
    expect(mats_pane.locator('[role=status]')).to_contain_text('You picked the polished board')
    before_help = marker_rows(mats_pane)

    help_fold = mats_pane.locator('details[data-help]')
    help_opener = help_fold.locator(':scope > summary')
    help_opener.press('Enter')
    for _ in range(3):
        help_fold.locator('[data-help-next]').press('Enter')
    assert marker_rows(mats_pane) == before_help
    help_opener.press('Enter')
    expect(help_opener).to_be_focused()

    short_intro = fold.locator('.ss-lead').inner_text()
    fold.locator('[data-reading=longer]').tap()
    longer_intro = fold.locator('.ss-lead').inner_text()
    fold.locator('[data-reading=original]').tap()
    original_intro = fold.locator('.ss-lead').inner_text()
    assert len({short_intro, longer_intro, original_intro}) == 3
    assert marker_rows(mats_pane) == before_help
    expect(mats_pane.locator('[data-predict=board]')).to_have_attribute('aria-pressed', 'true')
    mats_pane.locator('[data-use]').tap()
    check_layout(fold)

    # Pip's longer run: verify agree path -> reveal, then unfair + mark + rerun felt
    fold.locator('[data-case=pip]').tap()
    pip_pane = fold.locator('[data-pane=pip]')
    initial_pip = marker_rows(pip_pane)
    assert [(r[0], r[1], r[2]) for r in initial_pip] == [('board', 'high', '6'), ('felt', 'low', '2')]
    assert 'high mark' not in initial_pip[0][3].lower()
    pip_pane.locator('[data-reply=agree]').tap()
    expect(pip_pane.locator('[role=status]')).to_contain_text('Shall we check where I let go?')
    pip_pane.get_by_role('button', name='Check where Pip let go').tap()
    expect(pip_pane.locator('[data-changed=mark]')).to_be_visible()
    pip_pane.locator('[data-changed=sled]').tap()
    pip_pane.locator('[data-changed=mark]').tap()
    expect(pip_pane.locator('[role=status]')).to_contain_text('Two things changed')
    pip_pane.locator('[data-mat=felt]:not([data-marker])').tap()
    pip_pane.locator('[data-release]').press('Enter')
    expect(pip_pane.locator('[role=status]')).to_contain_text('6 and 4')
    check_layout(fold)

    # A close entrance: two-change note, felt both marks note, board-low tile 3
    fold.locator('[data-case=close]').tap()
    close_pane = fold.locator('[data-pane=close]')
    close_pane.locator('[data-answer=no]').tap()
    close_pane.locator('[data-mat=felt]:not([data-marker])').tap()
    close_pane.locator('[data-mark=high]:not([data-marker])').tap()
    close_pane.locator('[data-release]').press('Enter')
    close_pane.locator('[data-mark=low]:not([data-marker])').tap()
    close_pane.locator('[data-release]').press('Enter')
    expect(close_pane.locator('[role=status]')).to_contain_text('Felt cloth can’t stop at 3')
    close_pane.locator('[data-mat=board]:not([data-marker])').tap()
    close_pane.locator('[data-mark=high]:not([data-marker])').tap()
    close_pane.locator('[data-release]').press('Enter')
    expect(close_pane.locator('[role=status]')).to_contain_text('That changed the mat and the mark together')
    close_pane.locator('[data-mark=low]:not([data-marker])').tap()
    close_pane.locator('[data-release]').press('Enter')
    expect(close_pane.locator('[role=status]')).to_contain_text('tile 3')
    close_pane.locator('[data-use]').tap()
    check_layout(fold)

    # Existing Loft stage still works alongside the fold
    page.locator('#loft-play').tap()
    expect(page.locator('#loft-caption')).to_contain_text('Keep the joke')

    # Reopening Loft starts fresh
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    fold = open_scenery(page)
    expect(fold.locator('[data-pane=mats] [data-marker]')).to_have_count(0)
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    # 2. Mill transfer: unfair runs, both marks, wrong & right reasons, Loft-free copy
    travel(page, 'Brook mill')
    tap(page, 'Build a bridge')
    mill_fold = page.locator('#mill details#stop-the-crate')
    mill_fold.locator(':scope > summary').press('Enter')
    expect(mill_fold.locator('[data-release]')).to_be_visible()
    mill_text = mill_fold.inner_text().lower()
    for forbidden in ('loft', 'mira', 'pip', 'moon', 'window'):
        assert forbidden not in mill_text, f'mill fold referred to {forbidden}'

    toggle_mill(mill_fold, 'crate', False)
    toggle_mill(mill_fold, 'mark', True)
    toggle_mill(mill_fold, 'mat', True)
    mill_fold.locator('[data-mat=a]:not([data-marker])').tap()
    mill_fold.locator('[data-mark=top]:not([data-marker])').tap()
    mill_fold.locator('[data-release]').press('Enter')
    expect(mill_fold.locator('[data-marker]').last).to_contain_text('crate changed')

    for name in ('crate', 'mark', 'mat'):
        toggle_mill(mill_fold, name, True)
    for mat, mark, tile in (('a', 'top', 5), ('b', 'top', 3), ('a', 'middle', 3), ('b', 'middle', 2)):
        mill_fold.locator(f'[data-mat={mat}]:not([data-marker])').tap()
        mill_fold.locator(f'[data-mark={mark}]:not([data-marker])').tap()
        mill_fold.locator('[data-release]').press('Enter')
        expect(mill_fold.locator('[data-marker]').last).to_have_attribute('data-tile', str(tile))
        expect(mill_fold.locator('[data-marker]').last).to_contain_text('fair test')

    mill_fold.locator('[data-mat=b]:not([data-marker])').tap()
    for wrong in ('farthest', 'rough'):
        mill_fold.locator(f'[data-reason={wrong}]').tap()
        expect(mill_fold.locator('[role=status]')).to_contain_text('What did the fair test show?')
    mill_fold.locator('[data-reason=before]').tap()
    expect(mill_fold.locator('[role=status]')).to_contain_text('Mat B')
    check_layout(mill_fold)

    # Reopening mill starts fresh
    page.keyboard.press('Escape')
    tap(page, 'Build a bridge')
    mill_fold = page.locator('#mill details#stop-the-crate')
    expect(mill_fold).to_have_js_property('open', False)
    mill_fold.locator(':scope > summary').press('Enter')
    expect(mill_fold.locator('[data-marker]')).to_have_count(0)
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    # 3. Second farm (plan -> starts on close) & third farm (work -> starts on mats)
    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    fold = open_scenery(page)
    expect(fold.locator('[data-case=close]')).to_have_attribute('aria-pressed', 'true')
    expect(fold.locator('[data-pane=close] [data-marker]')).to_have_count(0)
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Snail')
    fold = open_scenery(page)
    expect(fold.locator('[data-case=mats]')).to_have_attribute('aria-pressed', 'true')
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    assert saved_before == first['records'](page), 'saved farm data changed'

    # 4. Temporary farm ("Just explore") opens fresh and leaves saved data byte-identical
    plan['six']['opening']['choose'](page)
    farm['explore'](page)
    # Also exercise non-reduced-motion animation smoothly
    page.emulate_media(reduced_motion='no-preference')
    fold = open_scenery(page)
    expect(fold.locator('[data-case=mats]')).to_have_attribute('aria-pressed', 'true')
    expect(fold.locator('[data-pane=mats] [data-marker]')).to_have_count(0)
    fold.locator('[data-pane=mats] [data-mat=felt]:not([data-marker])').tap()
    fold.locator('[data-pane=mats] [data-release]').press('Enter')
    expect(fold.locator('[data-pane=mats] [data-marker]')).to_have_count(1, timeout=4000)
    expect(fold.locator('[data-pane=mats] [role=status]')).to_contain_text('tile 4', timeout=4000)
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    assert saved_before == farm['get_farms'](page), 'saved farm data changed'


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play_scenery(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Sliding scenery browser suite passed: Loft cases, mill transfer, motion, kept & temporary farms.')
