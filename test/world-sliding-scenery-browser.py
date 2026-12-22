"""Pip's sliding scenery: animated runs, every reply path and a fresh mill fold, at 320 px.

The shared journey plays with reduced motion on a saved farm. This walk starts in
temporary play with motion on, takes the other reply paths, checks the written
lines and the help focus, then saves nothing. It ends on a plan farm whose reading
changes mid-case.
"""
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


def open_fold(page):
    travel(page, 'Willowbank')
    page.locator('#loft-open').tap()
    fold = page.locator('#loft-stage details#sliding-scenery')
    fold.locator(':scope > summary').press('Enter')
    return fold


def fits(fold):
    assert fold.evaluate("el => [el, el.closest('dialog')].every(n => n.scrollWidth <= n.clientWidth + 1)")
    small = fold.locator('button:visible,summary:visible').evaluate_all(
        'xs => xs.filter(x => x.offsetWidth < 44 || x.offsetHeight < 44).map(x => x.outerHTML.slice(0, 80))')
    assert not small, small


def markers(pane):
    return pane.locator('[data-marker]').evaluate_all(
        'xs => xs.map(x => [x.dataset.mat, x.dataset.mark, x.dataset.tile, x.textContent.trim()])')


def status(pane):
    return pane.locator('[role=status]')


def run(pane, mat, mark=None, moving=True):
    before = pane.locator('[data-marker]').count()
    pane.locator(f'button[data-mat={mat}]').press('Enter')
    if mark:
        pane.locator(f'button[data-mark={mark}]').press('Enter')
    release = pane.locator('[data-release]')
    release.press('Enter')
    if moving:
        # With motion on, the sled is still sliding: no marker yet, and no second release.
        expect(release).to_be_disabled()
    expect(pane.locator('[data-marker]')).to_have_count(before + 1, timeout=5000)
    expect(release).to_be_enabled()
    return status(pane).inner_text()


def show(fold, name):
    fold.locator(f'[data-case={name}]').press('Enter')
    expect(fold.locator(f'[data-case={name}]')).to_have_attribute('aria-pressed', 'true')
    return fold.locator(f'[data-pane={name}]')


def temporary_visit(page):
    fold = open_fold(page)
    # No farm, no math choice: Three mats first.
    expect(fold.locator('[data-case=mats]')).to_have_attribute('aria-pressed', 'true')
    fits(fold)

    pane = show(fold, 'ready')
    pane.locator('[data-nudge=toward] [data-force=push]').press('Enter')
    expect(status(pane)).to_contain_text('coming toward Pip')
    pane.locator('[data-nudge=toward] [data-force=pull]').press('Enter')
    expect(status(pane)).to_contain_text('Pull')
    pane.locator('[data-arrow=along]').press('Enter')
    expect(status(pane)).to_contain_text('shows moving')
    pane.locator('[data-arrow=against]').press('Enter')
    expect(status(pane)).to_contain_text('back against')

    pane = show(fold, 'mats')
    expect(pane.locator('[data-window]')).to_have_text(re.compile('tile 4'))
    pane.locator('[data-predict=unsure]').press('Enter')
    assert 'past the window' in run(pane, 'board')
    expect(pane.locator('[data-predict=felt]')).to_be_disabled()
    run(pane, 'felt')
    done = run(pane, 'rug')
    assert 'More rubbing between sled and mat stopped the moving sled sooner here' in done, done
    assert 'You picked' not in done
    # Running a mat again keeps one marker for it.
    run_again = pane.locator('[data-marker]').count()
    pane.locator('[data-release]').press('Enter')
    expect(pane.locator('[data-marker]').last).to_have_attribute('data-mat', 'rug', timeout=5000)
    expect(pane.locator('[data-marker]')).to_have_count(run_again)
    expect(pane.locator('[data-release]')).to_be_enabled()
    pane.locator('button[data-mat=felt]').press('Enter')
    expect(pane.locator('[data-use]')).to_have_text('Use the felt cloth for the show')
    pane.locator('[data-use]').press('Enter')
    expect(status(pane)).to_contain_text('at the window')

    pane = show(fold, 'pip')
    expect(pane.locator('[data-changed=mark]')).to_be_hidden()
    pane.locator('[data-reply=agree]').press('Enter')
    expect(status(pane)).to_have_text('Pip grins. “Shall we check where I let go?”')
    pane.get_by_role('button', name='Yes, let’s check').press('Enter')
    expect(status(pane)).to_contain_text('The cloth went from the low mark')
    pane.locator('[data-changed=sled]').press('Enter')
    expect(status(pane)).to_contain_text('same sled')
    pane.locator('[data-changed=mark]').press('Enter')
    expect(status(pane)).to_have_text(re.compile('^Two things changed. We can’t tell which one made the difference.'))
    kept = markers(pane)
    help_ = pane.locator('details[data-help]')
    opener = help_.locator(':scope > summary')
    opener.press('Enter')
    for _ in range(3):
        help_.locator('[data-help-next]').press('Enter')
    expect(help_).to_contain_text('Rough rug: tile 1')
    assert markers(pane) == kept
    fits(fold)
    help_.locator('[data-help-next]').focus()
    opener.press('Enter')
    expect(opener).to_be_focused()
    line = run(pane, 'felt')
    assert 'The board still went farther, but 6 and 4. Three times as far came from changing two things.' in line, line

    pane = show(fold, 'close')
    pane.locator('[data-answer=yes]').press('Enter')
    expect(status(pane)).to_contain_text('You said yes')
    assert 'past the window' in run(pane, 'felt', 'high')
    line = run(pane, 'felt', 'low')
    assert 'together' not in line and 'Felt cloth can’t stop at 3 from either mark (4 or 2).' in line, line
    line = run(pane, 'board', 'high')
    assert 'together' in line, line
    assert 'stops at Mira’s window' in run(pane, 'board', 'low')
    pane.locator('[data-use]').press('Enter')
    expect(status(pane)).to_contain_text('Mira keeps the polished board from the low mark')

    # Every pane says something in plain words, and every marker names its mat and tile.
    for name in ('ready', 'mats', 'pip', 'close'):
        pane = show(fold, name)
        assert status(pane).inner_text().strip()
        for mat, mark, tile, text in markers(pane):
            assert f'tile {tile}' in text and mark in text, text
    fits(fold)
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    fold = open_fold(page)
    for name in ('mats', 'pip', 'close'):
        assert len(markers(show(fold, name))) == (2 if name == 'pip' else 0), 'the fold kept a run'
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    travel(page, 'Brook mill')
    tap(page, 'Build a bridge')
    box = page.locator('#mill details#stop-the-crate')
    box.locator(':scope > summary').press('Enter')
    expect(box.locator('.ss-test')).to_contain_text('Not a fair test')
    box.locator('[data-toggle=crate]').check()
    box.locator('button[data-mark=middle]').press('Enter')
    box.locator('[data-release]').press('Enter')
    expect(box.locator('[data-marker]').last).to_contain_text(
        'not a fair comparison · changed: the chute mark, more than the mat', timeout=5000)
    expect(box.locator('[data-marker]').last).to_have_attribute('data-tile', '3')
    box.locator('[data-toggle=mark]').check()
    box.locator('[data-toggle=mat]').check()
    expect(box.locator('.ss-test')).to_have_text('This setup is a fair test.')
    expect(box.locator('button[data-mark=top]')).to_have_attribute('aria-pressed', 'true')
    expect(box.locator('button[data-mark=middle]')).to_be_disabled()
    box.locator('button[data-mat=a]').press('Enter')
    box.locator('[data-reason=before]').press('Enter')
    expect(box.locator('[role=status]')).to_contain_text('past the flour marker')
    box.locator('[data-reason=rough]').press('Enter')
    expect(box.locator('[role=status]')).to_have_text('What did the fair test show?')
    fits(box)
    page.keyboard.press('Escape')
    tap(page, 'Build a bridge')
    box = page.locator('#mill details#stop-the-crate')
    expect(box).to_have_count(1)
    assert not box.evaluate('d => d.open'), 'the crate fold stayed open'
    box.locator(':scope > summary').press('Enter')
    expect(box.locator('[data-marker]')).to_have_count(0)
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    assert farm['get_farms'](page) == [], 'temporary play saved a farm'


def plan_farm(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plan['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    before = first['records'](page)
    fold = open_fold(page)
    expect(fold.locator('[data-case=close]')).to_have_attribute('aria-pressed', 'true')
    pane = fold.locator('[data-pane=close]')
    expect(fold.locator('[data-reading=short]')).to_have_attribute('aria-pressed', 'true')
    pane.locator('[data-answer=unsure]').press('Enter')
    run(pane, 'board', 'low', moving=False)
    kept = markers(pane)
    fold.locator('[data-reading=original]').press('Enter')
    expect(pane).to_contain_text('Mira’s stage note')
    assert markers(pane) == kept
    expect(pane.locator('[data-answer=unsure]')).to_have_attribute('aria-pressed', 'true')
    expect(pane.locator('button[data-mark=low]')).to_have_attribute('aria-pressed', 'true')
    fits(fold)
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    assert before == first['records'](page), 'saved farm data changed'


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, viewport=dict(width=320, height=640))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            origin = f'http://127.0.0.1:{server.server_port}'
            farm['begin'](page, origin)
            farm['explore'](page)
            if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
                page.locator('#mute-world').tap()
            temporary_visit(page)
            page.emulate_media(reduced_motion='reduce')
            plan_farm(page)
            assert not errors, errors
    print('Sliding scenery passed: animated runs, every reply path, help focus, fresh folds, '
          'temporary play and a plan farm switching reading mid-case, at 320 px.')
