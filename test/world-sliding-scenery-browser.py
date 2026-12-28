"""Check the rehearsal, comparison evidence and visit boundaries in a narrow offline world."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

plan = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plan[key] for key in ('first', 'farm', 'tap'))


def travel(page, name):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to ' + name)


def loft(page):
    travel(page, 'Willowbank')
    page.locator('#loft-open').tap()
    fold = page.locator('#costume-rack + #sliding-scenery')
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('[data-case]:visible')).to_have_count(4)
    return fold


def leave(page):
    page.keyboard.press('Escape')
    first['back_to_path'](page)


def check(box, words):
    status = box.locator('[role=status]')
    expect(status).to_be_visible()
    expect(status).to_contain_text(words)
    assert status.inner_text().strip()
    assert box.evaluate("""e => [e,e.closest('details.wb-fold'),e.closest('dialog')].every(
        n => n.scrollWidth <= n.clientWidth + 1)""")


def run(box, mat, tile, mark=None):
    box.locator(f'button[data-mat={mat}]').tap()
    if mark:
        box.locator(f'button[data-mark={mark}]').tap()
    box.locator('[data-release]').press('Enter')
    check(box, 'tile ' + str(tile))
    expect(box.locator('[data-window] + div')).to_be_in_viewport(ratio=.99)
    expect(box.locator('[role=status]')).to_be_in_viewport(ratio=.99)
    expect(box.locator('[data-marker]').last).to_have_attribute('data-tile', str(tile))


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plan['seed'](page, 'Sunflower', 'work')
    plan['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    fold = loft(page)

    def show(key):
        fold.locator(f'[data-case={key}]').press('Enter')
        return fold.locator(f'[data-pane={key}]')

    expect(fold.locator('[data-pane=mats]')).to_be_visible()
    ready = show('ready')
    for cue in ['Pull', 'rubbing', 'nudge']:
        ready.locator('[data-next]').press('Enter')
        check(ready, cue)
        if cue == 'rubbing':
            for level in ('original', 'longer', 'short'):
                fold.locator(f'[data-reading={level}]').tap()
                check(ready, 'friction')
    expect(ready.locator('[data-arrow=along]')).to_have_accessible_name('Arrow 1, right')
    expect(ready.locator('[data-arrow=against]')).to_have_accessible_name('Arrow 2, left')
    for direction, force in [('away', 'push'), ('toward', 'pull')]:
        ready.locator(f'[data-nudge={direction}] [data-force={force}]').tap()
        check(ready, force)
    ready.locator('[data-arrow=along]').press('Enter')
    expect(ready.locator('[role=status]')).to_be_in_viewport(ratio=.99)
    ready.locator('[data-arrow=against]').tap()
    check(ready, 'Friction')
    mats = show('mats')
    expect(mats.locator('[data-release]')).to_be_hidden()
    mats.locator('[data-predict=board]').tap()
    run(mats, 'felt', 4)
    check(mats, 'Right at the window!')
    expect(mats.locator('[data-prediction-reply]')).to_be_empty()
    run(mats, 'board', 6)
    check(mats, 'Past the window. That was your prediction.')
    run(mats, 'rug', 2)
    check(mats, 'Short of the window.')
    run(mats, 'board', 6)
    expect(mats.locator('[role=status]')).not_to_contain_text('your prediction')
    expect(mats.locator('[data-prediction-reply]')).to_have_text(
        'You picked the polished board. It stopped on tile 6, past the window.')
    markers = mats.locator('[data-marker]').all_inner_texts()
    assert len(markers) == 3
    for door, content in [('Tickets', '#loft-dish'), ('Audience', '#loft-garden'), ('Drinks', '#loft-tray')]:
        tap(page, door)
        expect(page.locator(content)).to_be_visible()
    tap(page, 'Stage')
    expect(mats).to_be_visible()
    assert markers == mats.locator('[data-marker]').all_inner_texts()
    opener = mats.locator('[data-help] summary')
    opener.press('Enter')
    for _ in range(3):
        mats.locator('[data-help-next]').press('Enter')
    opener.press('Enter')
    expect(opener).to_be_focused()
    fold.locator('[data-reading=original]').tap()
    expect(mats).to_contain_text('painted moon')
    assert markers == mats.locator('[data-marker]').all_inner_texts()
    mats.locator('[data-use]').tap()
    check(mats, 'felt cloth')
    pip = show('pip')
    expect(pip.locator('[data-marker]')).to_have_count(2)
    expect(pip.locator('[data-marker][data-mark]')).to_have_count(0)
    shown = ' '.join(pip.locator('svg:visible text, [data-marker], [role=status]').all_text_contents()).lower()
    assert 'low' not in shown and 'high' not in shown, shown
    pip.locator('[data-reply=agree]').tap()
    check(pip, 'Shall we check')
    pip.locator('[data-check]').press('Enter')
    expect(pip.locator('[data-changed=mat]')).to_be_focused()
    expect(pip.locator('[data-marker]').last).to_contain_text('low')
    expect(pip.locator('[data-marker][data-mark]')).to_have_count(2)
    pip.locator('[data-changed=mark]').tap()
    check(pip, 'Two things changed')
    for _ in range(2):
        pip.locator('[data-release]').press('Enter')
        expect(pip.locator('[data-window] + div')).to_be_in_viewport(ratio=.99)
        check(pip, 'tile 4')
        check(pip, '6 and 4')
    expect(pip.locator('[data-marker]')).to_have_count(3)
    close = show('close')
    close.locator('[data-answer=yes]').tap()
    check(close, 'Try it and see')
    assert '6, 4 and 2' not in close.inner_text()
    run(close, 'felt', 2, 'low')
    run(close, 'felt', 4, 'high')
    expect(close).to_contain_text('either mark')
    run(close, 'board', 3, 'low')
    check(close, 'mat and the mark together')
    run(close, 'board', 6, 'high')
    run(close, 'board', 3, 'low')
    expect(close.locator('[role=status]')).not_to_contain_text('together')
    expect(close.locator('[data-marker]')).to_have_count(4)
    expect(close.locator('[data-prediction-reply]')).to_be_empty()
    close.locator('[data-use]').tap()
    check(close, 'from the low mark for the rehearsal. It stops on tile 3, right at the window.')
    expect(close.locator('[data-prediction-reply]')).to_be_empty()
    run(close, 'rug', 2, 'high')
    expect(close.locator('[data-prediction-reply]')).to_have_text(
        'You said yes. The runs show none can from the high mark. The low mark is what made tile 3 possible.')
    close.locator('[data-use]').tap()
    check(close, 'It stops on tile 2, short of the window. The polished board from the low mark stopped right at it.')
    assert markers == show('mats').locator('[data-marker]').all_inner_texts()
    leave(page)
    fold = loft(page)
    expect(fold.locator('[data-marker]')).to_have_count(0)
    pip = show('pip')
    pip.locator('[data-reply=see]').press('Enter')
    expect(pip.locator('[data-marker][data-mark]')).to_have_count(2)
    expect(pip.locator('[data-changed=mark]')).to_be_visible()
    leave(page)

    travel(page, 'Brook mill')
    tap(page, 'Build a bridge')
    mill = page.locator('#stop-the-crate')
    mill.locator(':scope > summary').press('Enter')
    expect(mill.locator('[data-window]')).to_have_attribute('data-tile', '4')
    run(mill, 'b', 2, 'middle')
    check(mill, 'not a fair comparison')
    check(mill, 'Same crate')

    def give(mat, reason, words):
        mill.locator(f'[data-give-mat={mat}]').tap()
        mill.locator(f'[data-reason={reason}]').tap()
        mill.locator('[data-give]').tap()
        check(mill, words)

    give('b', 'before', 'top mark')
    run(mill, 'a', 5, 'top')
    run(mill, 'b', 3, 'top')
    give('b', 'before', 'top mark')
    for name in ('crate', 'mat', 'mark'):
        mill.locator(f'[data-toggle={name}]').tap()
    run(mill, 'a', 5, 'top')
    give('b', 'before', 'top mark')
    run(mill, 'b', 2, 'middle')
    check(mill, 'not a fair comparison')
    assert 'fair test' not in ' '.join(mill.locator('[data-marker]').all_inner_texts())
    run(mill, 'a', 3, 'middle')
    check(mill, 'fair test')
    give('b', 'before', 'Both mats stopped the crate in time from the middle')
    check(mill, 'top mark')
    expect(mill.locator('[data-marker]').filter(has_text='fair test')).to_have_count(2)
    run(mill, 'b', 3, 'top')
    expect(mill.locator('[data-marker]')).to_have_count(4)
    expect(mill.locator('[data-marker]').filter(has_text='fair test')).to_have_count(4)
    give('b', 'rough', 'Where did the crate stop from the top mark?')
    give('a', 'before', 'Look again')
    give('b', 'before', 'before the flour marker')
    leave(page)
    assert before == first['records'](page)
    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    fold = loft(page)
    expect(fold.locator('[data-pane=close]')).to_be_visible()
    expect(fold.locator('[data-marker]')).to_have_count(0)
    leave(page)
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    fold = loft(page)
    expect(fold.locator('[data-marker]')).to_have_count(0)
    show('mats').locator('[data-predict=unsure]').tap()
    run(show('mats'), 'rug', 2)
    leave(page)
    assert before == farm['get_farms'](page)


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Sliding scenery passed offline rehearsal, fair comparisons and saved and temporary visits.')
