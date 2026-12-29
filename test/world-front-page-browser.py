"""Compare the Gazette's two runs and rotate a bookstall slot in a silent, offline visit."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

plans = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plans[key] for key in ('first', 'farm', 'tap'))


def visit(page, door, study):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Paris archive')
    page.locator(door).tap()
    fold = page.locator(study)
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('.fp')).to_be_visible()
    return fold


def fit(fold):
    assert fold.evaluate('''el => [el, el.closest("dialog")].every(e => e.scrollWidth <= e.clientWidth + 1)''')
    assert fold.locator('button:visible, select:visible, summary:visible').evaluate_all(
        'buttons => buttons.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')


def choose(box, name):
    box.get_by_role('button', name=name, exact=True).tap()


def titles(box):
    return box.locator('[data-story]').evaluate_all('items => items.map(item => item.dataset.story)')


GREEN = 'rgb(33, 87, 76)'


def outcome(box, name, expected):
    btn = box.get_by_role('button', name=name, exact=True)
    if expected is None:
        expect(btn).not_to_have_attribute('data-outcome', 'held')
        expect(btn).not_to_have_attribute('data-outcome', 'missed')
    else:
        expect(btn).to_have_attribute('data-outcome', expected)
    filled = btn.evaluate('b => getComputedStyle(b).backgroundColor')
    assert (filled == GREEN) == (expected == 'held'), (name, expected, filled)


def bramble(pane):
    assert titles(pane) == ['S1', 'W1']
    choose(pane, 'Open the miller’s story for Bramble')
    expect(pane.get_by_text('Next day')).to_be_hidden()
    choose(pane, 'Both sides')
    fold = pane.locator('xpath=ancestor::details[1]')
    fold.locator('select').select_option('longer')
    expect(pane.get_by_text('Both sides', exact=True)).to_have_attribute('aria-pressed', 'true')
    choose(pane, 'Next day')
    assert titles(pane) == ['S1', 'W1', 'S2']
    outcome(pane, 'Both sides', None)
    choose(pane, 'Next day')
    assert titles(pane) == ['S1', 'S2', 'S3']
    # The reveal comes back to the prediction, and a miss no longer looks like a right answer.
    expect(pane.get_by_role('status')).to_contain_text('You predicted both sides')
    expect(pane.locator('.fp-verdict')).to_contain_text('pushed the librarian’s story off the front')
    outcome(pane, 'Both sides', 'missed')
    choose(pane, 'The board hid it')
    expect(pane.get_by_text('Nothing at all')).to_be_hidden()
    choose(pane, 'The Gazette stopped printing it')
    expect(pane.get_by_role('status')).to_contain_text('still in print')
    choose(pane, 'Turn the board over')
    assert titles(pane) == ['W1', 'W2', 'W3']
    expect(pane.locator('.fp-story small').filter(has_text='still in print')).to_have_count(3)
    expect(pane.get_by_text('Nothing at all')).to_be_visible()
    choose(pane, 'The board hid it')
    choose(pane, 'Nothing at all')
    expect(pane.get_by_role('status')).to_contain_text('clue')
    choose(pane, 'She disagrees with the librarian')
    expect(pane.get_by_role('status')).to_contain_text('never asked')
    choose(pane, 'She opened the miller’s story first')
    expect(pane.get_by_role('status')).to_contain_text('can’t tell')
    choose(pane, 'Try the librarian first')
    choose(pane, 'Next day')
    assert titles(pane) == ['S1','W1','W2']
    choose(pane, 'Next day')
    assert titles(pane) == ['W1', 'W2', 'W3']
    choose(pane, 'Turn the board over')
    assert titles(pane) == ['S1', 'S2', 'S3']

    # A second miller-first run must offer the librarian again.
    choose(pane, 'Try the miller first again')
    choose(pane, 'Open the miller’s story for Bramble')
    expect(pane.locator('.fp-verdict')).to_be_hidden()
    outcome(pane, 'Both sides', None)
    choose(pane, 'Only storm stories')
    choose(pane, 'Next day')
    choose(pane, 'Next day')
    expect(pane.get_by_role('status')).to_contain_text('that’s the day 3 front')
    outcome(pane, 'Only storm stories', 'held')
    choose(pane, 'The board hid it')
    expect(pane.get_by_text('Nothing at all')).to_be_hidden()
    choose(pane, 'Turn the board over')
    choose(pane, 'She opened the miller’s story first')
    expect(pane.get_by_role('button', name='Try the librarian first', exact=True)).to_be_visible()


def pair(fold):
    two = fold.locator('[data-reader=two]')
    panes = two.locator('.fp-paper')
    expect(two.get_by_text('Run both weeks', exact=True)).to_be_hidden()
    choose(two, 'Different')
    choose(two, 'Run both weeks')
    storm, worse = ['S1', 'S2', 'S3'], ['W1', 'W2', 'W3']
    assert titles(panes.first) == titles(panes.last) == storm
    first_run = 'First run: you predicted different fronts. Both showed the same three storm stories'
    verdict = two.locator('.fp-verdict')
    expect(two.get_by_role('status')).to_contain_text(first_run)
    expect(two.get_by_role('status')).to_be_in_viewport(ratio=0.99)
    expect(verdict).to_contain_text(first_run)
    outcome(two, 'Different', 'missed')
    choose(two, 'Baker')
    expect(two.get_by_role('status')).to_have_text('Only one reader changed the first story. Now the fronts are different.')
    expect(two.get_by_role('status')).to_be_in_viewport(ratio=0.99)
    # The kept sentence names the first run, so it never says the swapped boards match.
    expect(verdict).to_contain_text(first_run)
    expect(verdict).not_to_contain_text('match')
    outcome(two, 'Different', 'missed')
    assert titles(panes.first) == worse and titles(panes.last) == storm
    choose(two, 'Both reason and opening')
    expect(two.get_by_role('status')).to_contain_text('Different reasons, same front')
    expect(two.get_by_role('status')).to_be_in_viewport(ratio=0.99)
    expect(two.get_by_role('button', name='The first story opened')).to_be_in_viewport(ratio=0.99)
    assert titles(two.locator('.fp-duo').last) == storm + storm
    fit(fold)
    choose(two, 'Orchard keeper')
    assert titles(panes.first) == storm and titles(panes.last) == worse
    expect(verdict).to_contain_text(first_run)
    expect(two.get_by_text('First run · Day 5')).to_be_hidden()
    choose(two, 'The first story opened')
    expect(two.get_by_role('status')).to_contain_text('can’t tell why')
    before = two.inner_text()
    opener = fold.get_by_text('Look under the first card')
    opener.press('Enter')
    for step in ('Next', 'Next', 'Close example'):
        choose(fold, step)
    expect(opener).to_be_focused()
    assert two.inner_text() == before
    choose(two, 'Replay both original weeks')
    assert titles(panes.first) == titles(panes.last) == storm
    expect(two.get_by_role('status')).to_contain_text(first_run)
    expect(verdict).to_contain_text(first_run)
    outcome(two, 'Different', 'missed')


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plans['seed'](page, 'Sunflower', 'work')
    plans['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    fold = visit(page, '#a4-open-gazette', '#front-page')
    one = fold.locator('[data-reader=one]')
    expect(one).to_be_visible()
    fit(fold)
    choose(fold, 'Get ready')
    ready = fold.locator('[data-reader=ready]')
    headings = [ready.locator('.fp-task:visible').inner_text()]
    expect(ready.locator('.fp-tile small:visible')).to_have_count(0)
    choose(ready, '★ Card')
    expect(ready.locator('.fp-tile small:visible')).to_have_text(['Input'])
    expect(ready.get_by_role('status')).to_contain_text('Now tap where it comes out')
    choose(ready, 'Left tray')
    expect(ready.locator('.fp-tile small:visible')).to_have_text(['Input', 'Output'])
    expect(ready.get_by_role('status')).to_contain_text('The card is the input. The left tray is the output.')
    choose(ready, 'Next')
    headings.append(ready.locator('.fp-task:visible').inner_text())
    for result in ('left', 'right'):
        if result == 'right':
            choose(ready, 'Swap the first two lines')
        for _ in range(4):
            ready.get_by_role('button', name='Scan').press('Enter')
        expect(ready).to_contain_text('Striped star → ' + result)
    choose(ready, 'Next')
    headings.append(ready.locator('.fp-task:visible').inner_text())
    assert len(set(headings)) == 3, headings
    choose(ready, 'Both')
    expect(ready).to_contain_text('can’t tell what Bobbin was thinking')
    choose(fold, 'One reader’s week')
    bramble(one)
    choose(fold, 'Two readers, two reasons')
    pair(fold)
    choose(fold, 'One reader’s week')
    expect(one).to_contain_text('Only the miller’s story could have started this week')
    page.locator('#a4-close').tap()
    first['back_to_path'](page)
    rack = visit(page, '#book-open', '#repeating-rack')
    expect(rack.locator('.fp-turned')).to_have_count(0)
    choose(rack, 'Slot 3')
    choose(rack, 'Run two weeks')
    expect(rack.locator('.fp-turned strong')).to_have_text(['Poems', 'Maps'])
    page.locator('#book-help').tap()
    expect(rack).to_be_hidden()
    page.locator('#book-back').tap()
    expect(rack.locator('.fp-turned strong')).to_have_text(['Poems', 'Maps'])
    choose(rack, 'Both weeks')
    for wrong in ('Two', 'All three'):
        choose(rack, wrong)
        expect(rack.get_by_role('status')).to_have_text(
            'Look at each week’s shelf. How many slots show something besides dragons?')
        expect(rack.get_by_role('status')).not_to_contain_text('dragons still there')
    choose(rack, 'One')
    expect(rack.get_by_role('status')).to_contain_text('Two dragons stayed')
    fit(rack)
    page.locator('#book-close').tap()
    first['back_to_path'](page)
    rack = visit(page, '#book-open', '#repeating-rack')
    expect(rack.locator('.fp-turned')).to_have_count(0)
    page.locator('#book-close').tap()
    first['back_to_path'](page)
    assert first['records'](page) == before

    plans['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    fold = visit(page, '#a4-open-gazette', '#front-page')
    expect(fold.locator('[data-reader=two]')).to_be_visible()
    expect(fold.get_by_text('Run both weeks', exact=True)).to_be_hidden()
    page.locator('#a4-close').tap()
    page.reload()
    page.wait_for_function("() => window.__worldWalk?.()")
    farm['explore'](page)
    fold = visit(page, '#a4-open-gazette', '#front-page')
    expect(fold.locator('[data-reader=one]')).to_be_visible()
    expect(fold.get_by_text('Next day')).to_be_hidden()
    assert farm['get_farms'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Front page, paired boards, bookstall visits and offline isolation passed.')
