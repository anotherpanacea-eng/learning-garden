"""Wave 3. Guest copy, reversible help, two independent farms and overnight returns."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = story['farm'], story['tap'], story['row']
MARKS = {'windowRule': True, 'boxPatternRule': True}


def travel(page, stop):
    story['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to ' + stop)


def open_game(page, game):
    travel(page, 'Farm' if game == 'seed-owl' else 'Bramble’s gate')
    page.locator(f'#{game}-open').press('Enter')
    dialog = page.locator('#' + game)
    expect(dialog).to_be_visible()
    assert dialog.evaluate('d => d.contains(document.activeElement)')
    return dialog


def close_game(page, game):
    page.keyboard.press('Escape')
    expect(page.locator('#' + game)).to_be_hidden()
    expect(page.locator(f'#{game}-open')).to_be_focused()


def check_layout(page, dialog):
    for width, height in [(320, 568), (568, 320), (820, 1180), (390, 760)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert dialog.evaluate('''d => [d, ...d.querySelectorAll('.owl-scroll,.rb-scroll')]
            .every(el => el.scrollWidth <= el.clientWidth)'''), (dialog, width)
        small = dialog.locator('button:visible').evaluate_all('''buttons => buttons
            .filter(b => b.offsetWidth < 44 || b.offsetHeight < 44)
            .map(b => [b.id || b.innerText, b.offsetWidth, b.offsetHeight])''')
        assert not small, (width, small)


def owl_draft(page, dialog):
    dialog.locator('#owl-table').tap()
    expect(dialog.locator('#owl-grid')).to_be_visible()
    expect(dialog.locator('#owl-packets')).to_be_hidden()
    rule, result = dialog.locator('#owl-colour'), dialog.locator('#owl-result')
    rule.press('Enter')
    dialog.locator('#owl-run').tap()
    expect(result).to_contain_text(re.compile('red beans', re.I))
    draft = result.text_content()
    for name in ('hint', 'demo'):
        help_button = dialog.locator('#owl-' + name)
        help_button.tap()
        expect(dialog.locator('#owl-support')).to_be_visible()
        if name == 'demo':
            check_layout(page, dialog)
        help_button.tap()
        expect(rule).to_have_attribute('aria-pressed', 'true')
        assert result.text_content() == draft


def plan(dialog):
    dialog.locator('[data-anchor=claps]').tap()
    dialog.locator('[data-plan=trace]').press('Enter')


def ribbon_draft(page, dialog):
    plan(dialog)
    tile, rule = dialog.locator('[data-tile=blue]'), dialog.locator('[data-rule=aab]')
    tile.tap()
    rule.tap()
    dialog.locator('#rb-hint').tap()
    expect(dialog.locator('.rb-strip')).to_have_attribute('aria-label', re.compile('Group 1:.*Group 2:.*Group 3:'))
    check_layout(page, dialog)
    dialog.locator('#rb-demo').tap()
    dialog.locator('#rb-back').tap()
    for selection in (tile, rule):
        expect(selection).to_have_attribute('aria-pressed', 'true')


def guest(page):
    # The warning and exported mark must come from pinning alone.
    travel(page, 'Farm')
    tap(page, 'Visit Seedlings online')
    page.locator('#library-grown-up summary').tap()
    expect(page.locator('#library-save-copy')).to_be_hidden()
    tap(page, 'Stay')
    owl = open_game(page, 'seed-owl')
    owl.locator('#owl-pin').tap()
    close_game(page, 'seed-owl')
    tap(page, 'Visit Seedlings online')
    page.locator('#library-grown-up summary').tap()
    expect(page.locator('#library-backup-note')).to_be_visible()
    progress = json.loads(farm['download'](page, 'Save a copy'))['progress']
    assert progress['worldMarks'] == {'windowRule': True}
    assert not progress['picked'] and not progress['places'] and 'story' not in progress
    tap(page, 'Stay')
    assert not farm['get_farms'](page)


def visit(page, picture, helped):
    initial = row(page, picture)
    assert 'worldMarks' not in initial['progress']
    owl = open_game(page, 'seed-owl')
    expect(owl.locator('#owl-return')).to_be_hidden()
    if helped:
        owl_draft(page, owl)
    assert row(page, picture) == initial
    owl.locator('#owl-pin').press('Enter')
    close_game(page, 'seed-owl')
    with_owl = row(page, picture)
    assert with_owl['progress']['worldMarks'] == {'windowRule': True}
    box = open_game(page, 'ribbon-box')
    expect(box.locator('#rb-bonus')).to_be_hidden()
    if helped:
        ribbon_draft(page, box)
    assert row(page, picture) == with_owl
    box.locator('#rb-pin').tap()
    close_game(page, 'ribbon-box')
    progress = row(page, picture)['progress']
    assert progress['worldMarks'] == MARKS and 'story' not in progress


def next_morning(page, name, picture):
    travel(page, 'Farm')
    for label in ('Blue', 'Light the lantern', 'Go to Willowbank', 'Hang the lantern',
                  'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    assert row(page, picture)['progress']['day']['phase'] == 'paper'
    farm['reload_farm'](page, name)
    before = row(page, picture)
    assert before['progress']['worldMarks'] == MARKS
    owl = open_game(page, 'seed-owl')
    expect(owl.locator('#owl-return')).to_contain_text(re.compile('striped hull', re.I))
    for rule, bed in [('shape', 'marsh'), ('water', 'orchard')]:
        owl.locator('#owl-' + rule).tap()
        owl.locator('#owl-bonus').tap()
        expect(owl.locator('#owl-result')).to_contain_text(re.compile('striped hull.*' + bed, re.I))
    close_game(page, 'seed-owl')
    box = open_game(page, 'ribbon-box')
    expect(box.locator('#rb-bonus')).to_be_visible()
    plan(box)
    box.locator('[data-rule=abc]').tap()
    box.locator('[data-tile=gold]').tap()
    expect(box.locator('#rb-status')).to_contain_text('Pip fastens the ribbon to his bag')
    close_game(page, 'ribbon-box')
    assert row(page, picture) == before


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    guest(page)
    # Start again without keeping the guest. Pin imperfect drafts with help, then
    # pin immediately on another farm. Both farms should get the same new work.
    page.context.set_offline(True)
    page.reload()
    farm['explore'](page)
    for name, picture in [('Sunflower', '0'), ('Bee', '1')]:
        farm['panel'](page)
        farm['create'](page, name)
        visit(page, picture, helped=picture == '0')
        next_morning(page, name, picture)
        if picture == '0':
            first = row(page)
            story['back_to_path'](page)
            farm['panel'](page)
            tap(page, 'Choose a farm')
            farm['explore'](page)
    assert row(page) == first


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce',
                                        viewport={'width': 390, 'height': 760})
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.set_default_timeout(10000)
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Field games: guest copy, two farms, reversible help and offline returns passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
