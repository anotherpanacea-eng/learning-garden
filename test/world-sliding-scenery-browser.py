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
    for direction, force in [('away', 'push'), ('toward', 'pull')]:
        ready.locator(f'[data-nudge={direction}] [data-force={force}]').tap()
        check(ready, force)
    ready.locator('[data-arrow=against]').tap()
    check(ready, 'Friction')
    mats = show('mats')
    expect(mats.locator('[data-release]')).to_be_hidden()
    mats.locator('[data-predict=board]').tap()
    for mat, tile in [('felt', 4), ('board', 6), ('rug', 2), ('board', 6)]:
        run(mats, mat, tile)
    expect(mats).to_contain_text('past the window')
    markers = mats.locator('[data-marker]').all_inner_texts()
    assert len(markers) == 3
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
    check(mats, 'Felt cloth')
    pip = show('pip')
    pip.locator('[data-reply=agree]').tap()
    check(pip, 'Shall we check')
    pip.locator('[data-check]').tap()
    expect(pip.locator('[data-marker]').last).to_contain_text('low')
    pip.locator('[data-reply=unfair]').tap()
    pip.locator('[data-changed=mark]').tap()
    check(pip, 'Two things changed')
    run(pip, 'felt', 4)
    check(pip, '6 and 4')
    close = show('close')
    close.locator('[data-answer=unsure]').tap()
    run(close, 'felt', 2, 'low')
    run(close, 'felt', 4, 'high')
    expect(close).to_contain_text('either mark')
    run(close, 'board', 3, 'low')
    check(close, 'mat and the mark together')
    close.locator('[data-use]').tap()
    check(close, 'from low')
    assert markers == show('mats').locator('[data-marker]').all_inner_texts()
    leave(page)
    fold = loft(page)
    expect(fold.locator('[data-marker]')).to_have_count(0)
    leave(page)

    travel(page, 'Brook mill')
    tap(page, 'Build a bridge')
    mill = page.locator('#stop-the-crate')
    mill.locator(':scope > summary').press('Enter')
    run(mill, 'b', 2, 'middle')
    check(mill, 'crate changed')
    for name in ('crate', 'mat', 'mark'):
        mill.locator(f'[data-toggle={name}]').tap()
    run(mill, 'a', 5, 'top')
    run(mill, 'b', 3, 'top')
    mill.locator('[data-reason=rough]').tap()
    check(mill, 'What did the fair test show?')
    mill.locator('[data-reason=before]').tap()
    check(mill, 'before the flour')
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
