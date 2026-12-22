"""Journey for Pip's sliding scenery (spec 707, as revised at 02adce5c).

Written from spec 707 and factory/orders/bakeoff-sliding-scenery/hook-contract.md.
The bake-off froze an earlier copy on PR 778; this one follows the revision:
the flour marker on tile 4, one marker per mat and mark, Pip's cards hiding the
release mark until a reply, and a separate step to give the miller a mat. It
plays the whole encounter muted, offline, at 320 px with reduced motion, then
the mill transfer, and checks two farms stay isolated and saved data is unchanged.
"""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

plan = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plan[name] for name in ('first', 'farm', 'tap'))
RUN = 5000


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
    expect(fold.locator('[data-case=mats]')).to_be_visible()
    return fold


def fits(fold):
    assert fold.evaluate("""el => [el, el.closest('dialog')].every(n => n.scrollWidth <= n.clientWidth + 1)"""), \
        'fold scrolls sideways at 320 px'
    small = fold.locator('button:visible,summary:visible').evaluate_all(
        'xs => xs.filter(x => x.offsetWidth < 44 || x.offsetHeight < 44).map(x => x.outerHTML.slice(0, 80))')
    assert not small, small


def markers(pane):
    return pane.locator('[data-marker]').evaluate_all(
        'xs => xs.map(x => [x.dataset.mat, x.dataset.mark, x.dataset.tile])')


def said(pane):
    text = pane.locator('[role=status]').inner_text().strip()
    assert text, 'status is empty'
    return text


def case(fold, name):
    fold.locator(f'[data-case={name}]').tap()
    expect(fold.locator(f'[data-case={name}]')).to_have_attribute('aria-pressed', 'true')
    pane = fold.locator(f'[data-pane={name}]')
    expect(pane).to_be_visible()
    return pane


def choose(pane, hook, value):
    el = pane.locator(f'[data-{hook}={value}]:not([data-marker])')
    if el.count() and el.is_visible() and el.is_enabled():
        el.tap()


def run(pane, mat, mark=None, tile=None):
    shown = markers(pane)
    again = any(m[0] == mat and (mark is None or m[1] == mark) for m in shown)
    choose(pane, 'mat', mat)
    if mark:
        choose(pane, 'mark', mark)
    pane.locator('[data-release]').press('Enter')
    # One marker per mat and mark: a repeat replaces its marker (707 §3).
    expect(pane.locator('[data-marker]')).to_have_count(len(shown) + (0 if again else 1), timeout=RUN)
    made = markers(pane)[-1]
    if tile is not None:
        assert made[0] == mat and made[2] == str(tile), made
        expect(pane.locator('[role=status]')).to_contain_text(str(tile), timeout=RUN)
        assert pane.locator('[data-marker]').last.inner_text().strip(), 'marker has no visible text'
    return made


def ready(fold):
    pane = case(fold, 'ready')
    for _ in range(3):
        pane.locator('[data-next]').press('Enter')
    said(pane)
    away = pane.locator('[data-nudge=away]')
    away.locator('[data-force=pull]').tap()
    wrong = said(pane)
    away.locator('[data-force=push]').tap()
    assert said(pane) != wrong
    pane.locator('[data-nudge=toward] [data-force=pull]').tap()
    pane.locator('[data-arrow=along]').tap()
    wrong = said(pane)
    pane.locator('[data-arrow=against]').tap()
    assert said(pane) != wrong
    fits(fold)


def three_mats(page, fold):
    pane = case(fold, 'mats')
    expect(pane.locator('[data-window]')).to_have_attribute('data-tile', '4')
    pane.locator('[data-predict=rug]').tap()
    expect(pane.locator('[data-predict=rug]')).to_have_attribute('aria-pressed', 'true')
    for mat, tile in (('board', 6), ('rug', 2), ('felt', 4)):
        assert run(pane, mat, tile=tile)[1] == 'high'
    expect(pane.locator('[role=status]')).to_contain_text(re.compile('felt', re.I))
    kept = markers(pane)
    help_ = pane.locator('details[data-help]')
    opener = help_.locator(':scope > summary')
    opener.press('Enter')
    for _ in range(3):
        help_.locator('[data-help-next]').press('Enter')
    assert markers(pane) == kept, 'help changed the runway'
    opener.press('Enter')
    expect(opener).to_be_focused()
    fits(fold)
    reading = fold.locator('[data-reading]:not([aria-pressed=true]):not(:checked)').first
    reading.tap()
    assert markers(pane) == kept, 'reading change lost markers'
    expect(pane.locator('[data-predict=rug]')).to_have_attribute('aria-pressed', 'true')
    pane.locator('[data-use]').tap()
    return kept


def pips_run(fold):
    pane = case(fold, 'pip')
    # Before a reply the cards name only the mat and the tile.
    assert sorted(markers(pane)) == sorted([['board', None, '6'], ['felt', None, '2']]), markers(pane)
    cards = ' '.join(pane.locator('[data-marker]').all_inner_texts()).lower()
    assert 'high' not in cards and 'low' not in cards, cards
    replies = pane.locator('[data-reply]').evaluate_all('xs => xs.map(x => x.dataset.reply)')
    assert replies == ['agree', 'see', 'unfair'], replies
    pane.locator('[data-reply=unfair]').tap()
    assert sorted(markers(pane)) == sorted([['board', 'high', '6'], ['felt', 'low', '2']]), markers(pane)
    pane.locator('[data-changed=mark]').tap()
    said(pane)
    run(pane, 'felt', 'high', tile=4)
    fits(fold)


def close_entrance(fold):
    pane = case(fold, 'close')
    expect(pane.locator('[data-window]')).to_have_attribute('data-tile', '3')
    pane.locator('[data-answer=no]').tap()
    assert '6, 4 and 2' not in said(pane), 'the reply gave away the stops'
    run(pane, 'felt', 'high', tile=4)
    assert run(pane, 'board', 'low', tile=3)[1] == 'low'
    pane.locator('[data-use]').tap()
    fits(fold)


def mill(page):
    travel(page, 'Brook mill')
    tap(page, 'Build a bridge')
    fold = page.locator('#mill details#stop-the-crate')
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('[data-release]')).to_be_visible()
    expect(fold.locator('[data-window]')).to_have_attribute('data-tile', '4')

    def toggle(name, on):
        el = fold.locator(f'[data-toggle={name}]')
        state = el.evaluate("e => e.type === 'checkbox' ? e.checked : e.getAttribute('aria-pressed') === 'true'")
        if state != on:
            el.tap()

    for name, on in (('crate', True), ('mark', False), ('mat', True)):
        toggle(name, on)
    run(fold, 'a', 'top')
    expect(fold.locator('[data-marker]').last).to_contain_text(re.compile('not a fair', re.I))
    for name in ('crate', 'mark', 'mat'):
        toggle(name, True)
    run(fold, 'a', 'top', tile=5)
    expect(fold.locator('[data-marker]')).to_have_count(1)

    def give(mat, reason):
        fold.locator(f'[data-give-mat={mat}]').tap()
        fold.locator(f'[data-reason={reason}]').tap()
        fold.locator('[data-give]').tap()
        return said(fold)

    early = give('b', 'before')
    run(fold, 'b', 'top', tile=3)
    expect(fold.locator('[data-marker]').last).to_contain_text(re.compile('fair test', re.I))
    reasons = fold.locator('[data-reason]').evaluate_all('xs => xs.map(x => x.dataset.reason)')
    assert reasons == ['farthest', 'rough', 'before'], reasons
    nudge = give('b', 'farthest')
    wrong = give('a', 'before')
    given = give('b', 'before')
    assert len({early, nudge, wrong, given}) == 4, (early, nudge, wrong, given)
    fits(fold)
    page.keyboard.press('Escape')


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plan['seed'](page, 'Sunflower', 'pictures')
    plan['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)

    fold = open_fold(page)
    expect(fold.locator('[data-case=mats]')).to_have_attribute('aria-pressed', 'true')
    fits(fold)
    ready(fold)
    kept = three_mats(page, fold)
    pips_run(fold)
    close_entrance(fold)
    assert markers(case(fold, 'mats')) == kept, 'switching cases lost the three mats'
    page.keyboard.press('Escape')
    first['back_to_path'](page)

    fold = open_fold(page)
    for name in ('mats', 'close'):
        assert not markers(case(fold, name)), 'the fold did not start fresh'
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    mill(page)
    first['back_to_path'](page)
    assert before == first['records'](page), 'saved farm data changed'

    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    fold = open_fold(page)
    expect(fold.locator('[data-case=close]')).to_have_attribute('aria-pressed', 'true')
    assert not markers(fold.locator('[data-pane=close]')), 'second farm saw the first farm\'s runs'
    assert before == first['records'](page), 'saved farm data changed'


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Sliding scenery journey passed: four Loft cases, help, reading switch, mill transfer, two isolated farms, offline at 320 px.')
