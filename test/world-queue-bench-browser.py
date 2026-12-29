"""Choose, reread and revise a request and a recommendation in a silent offline visit."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
farm, first, tap = (opening[k] for k in ('farm', 'story', 'tap'))


def visit(page, stall=False):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Paris archive' if stall else 'Travel to Willowbank')
    page.locator('#book-open' if stall else '#a4-open-meeting').tap()
    fold = page.locator('#interval-books' if stall else '#queue-bench')
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('.qb')).to_be_visible()
    expect(fold.locator('textarea, input[type=text]')).to_have_count(0)
    expect(fold.locator('[data-qb=slot-what]')).to_have_text('Book' if stall else 'Place')
    return fold


def fit(fold):
    assert fold.evaluate('el => [el, el.closest("dialog")].every(e => e.scrollWidth <= e.clientWidth + 1)')
    assert fold.locator('button:visible, select:visible, summary:visible').evaluate_all(
        'items => items.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')


def key(fold, *ids):
    for item in ids:
        fold.locator(f'[data-qb="{item}"]').press('Enter')


def bench(page):
    fold = visit(page)
    page.locator('#a4-plan-wall').tap()
    meeting = page.locator('#a4-meeting').inner_text()
    reading = fold.locator('select')
    expect(reading).to_have_value('original')
    key(fold, 'change')
    draft = fold.locator('.qb-pair .qb-note').first
    expect(draft).to_contain_text('Put the bench by the door queue because the line is long and slow.')
    key(fold, 'revision')
    expect(fold.get_by_role('status')).to_have_text(
        'The revision still matches the draft word for word. Change a tile for the carter first.')
    expect(fold.get_by_role('status')).to_have_css('clip-path', 'none')
    expect(fold.locator('[data-qb=revision]')).to_have_attribute('aria-pressed', 'false')
    expect(fold).not_to_contain_text('For the hall manager')
    key(fold, 'ready', 'plan', 'card-draft')
    expect(fold.get_by_role('status')).to_contain_text('sketch')
    key(fold, 'card-plan', 'revision', 'card-revision', 'draft', 'card-draft')
    expect(fold.get_by_text('Add label')).to_have_count(0)
    key(fold, 'advance', 'who', 'does')
    expect(fold).to_contain_text('The visitor the bench.')
    key(fold, 'repair')
    expect(fold.get_by_text('The visitor sits down.', exact=True)).to_have_count(2)
    key(fold, 'advance', 'does', 'who')
    expect(fold).to_contain_text('The visitor takes a seat.')
    key(fold, 'first', 'stage', 'slot-why')
    expect(fold.get_by_role('status')).to_have_text('Put this tile in the Place space.')
    prompt = fold.locator('.qb-prompt')
    expect(prompt).to_have_text(fold.get_by_role('status').text_content())
    expect(prompt).to_be_in_viewport(ratio=0.99)
    expect(fold.locator('[data-qb=slot-what]')).to_be_focused()
    expect(fold.locator('[data-qb=stage]')).to_have_attribute('aria-pressed', 'true')
    key(fold, 'slot-what', 'change', 'first')
    expect(fold.locator('[data-qb=slot-what]')).to_have_text('beside the stage')
    expect(fold.locator('[data-qb=slot-why]')).to_have_text('Reason')
    key(fold, 'there', 'slot-why')
    expect(fold.locator('.qb-reply')).to_have_text('The queue is by the door. That says where the queue is. '
                                                   'Which reason tile says how the bench helps the visitor?')
    key(fold, 'watch', 'slot-why', 'read')
    expect(fold.locator('.qb-hall')).to_have_count(0)
    note = 'Put the bench beside the stage because you can see when the line moves.'
    expect(draft).to_have_text(note)
    fit(fold)
    key(fold, 'edit', 'change', 'clear', 'slot-why', 'path', 'slot-what')
    expect(fold.locator('.qb-reply')).to_have_text('A bench in the middle path blocks the barrow’s way. '
                                                   'Which place tile keeps the bench out of the path?')
    expect(fold.locator('.qb-hall')).to_have_accessible_name('Door queue on the left, stage on the right. A wide barrow faces the narrow middle path. Bench in the middle path.')
    key(fold, 'queue', 'slot-what', 'stage')
    reading.select_option('short')
    expect(draft).to_contain_text('by the stage')
    expect(fold.locator('[data-qb=slot-why]')).to_have_text('the path stays clear')
    reading.select_option('longer')
    expect(draft).to_contain_text('at the side of the stage')
    reading.select_option('original')
    expect(draft).to_contain_text(note)
    fit(fold)
    before = fold.locator('.qb-body').inner_text()
    key(fold, 'help', 'next', 'next')
    expect(fold).to_contain_text('beside the sign so late readers can read it')
    key(fold, 'close')
    expect(fold.locator('[data-qb=help]')).to_be_focused()
    assert fold.locator('.qb-body').inner_text() == before
    expect(fold.locator('[data-qb=stage]')).to_have_attribute('aria-pressed', 'true')
    key(fold, 'slot-what', 'read')
    expect(draft).to_contain_text(note)
    expect(fold.locator('.qb-pair .qb-note').last).to_contain_text('beside the stage because it keeps the middle path clear.')
    key(fold, 'revision')
    expect(fold.get_by_role('status')).to_contain_text('the barrow rolls through')
    expect(fold.get_by_role('status')).to_have_css('clip-path', 'none')
    key(fold, 'first', 'queue', 'slot-what', 'change')
    expect(draft).to_contain_text(note)
    expect(fold.locator('[data-qb=slot-why]')).to_have_text('it keeps the middle path clear')
    expect(fold.locator('[data-qb=revision]')).to_have_attribute('aria-pressed', 'true')
    key(fold, 'paper')
    fit(fold)
    expect(fold.get_by_role('heading', name='A bench for the queue')).to_be_in_viewport()
    expect(fold).to_contain_text('For the carter, I would')
    # Some print dialogs return before the browser captures the worksheet.
    page.evaluate('() => {window.print = () => {window.printRequested = true}}')
    key(fold, 'print')
    assert page.evaluate('window.printRequested')
    sheet = page.locator('body > .qb-print')
    expect(sheet).to_have_count(1)
    expect(sheet).to_be_hidden()
    page.emulate_media(media='print')
    expect(sheet).to_be_visible()
    expect(page.locator('#act-four')).to_be_hidden()
    page.emulate_media(media='screen')
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    expect(sheet).to_have_count(0)
    key(fold, 'print', 'print')
    expect(sheet).to_have_count(1)
    key(fold, 'close')
    expect(fold).to_contain_text('For the hall manager')
    key(fold, 'recopy')
    expect(draft).to_contain_text('by the door queue because you can see when the line moves.')
    expect(fold.locator('[data-qb=slot-what]')).to_have_text('by the door queue')
    expect(fold.locator('[data-qb=slot-why]')).to_have_text('you can see when the line moves')
    expect(page.locator('#a4-plan-wall')).to_have_attribute('aria-pressed', 'true')
    assert page.locator('#a4-meeting').inner_text() == meeting
    page.locator('#a4-close').tap()
    expect(sheet).to_have_count(0)
    first['back_to_path'](page)


def books(page):
    fold = visit(page, True)
    fold.locator('[data-qb=poems]').tap()
    expect(fold.locator('[data-qb=slot-what]')).to_be_focused()
    page.keyboard.press('Space')
    key(fold, 'dragon', 'slot-why')
    expect(fold.locator('.qb-reply')).to_contain_text('Which book')
    key(fold, 'quick', 'slot-why')
    expect(fold.locator('.qb-reply')).to_have_text(
        'Each poem is quick to finish, so the performer can read one before the next scene.')
    key(fold, 'slot-what')
    expect(fold.get_by_role('status')).to_have_text('Pick a book tile first.')
    prompt = fold.locator('.qb-prompt')
    expect(prompt).to_have_text(fold.get_by_role('status').text_content())
    expect(prompt).to_be_in_viewport(ratio=0.99)
    expect(fold.locator('[data-qb=poems]')).to_be_focused()
    key(fold, 'change', 'novel', 'slot-what')
    expect(fold.locator('.qb-reply')).to_contain_text('Which book')
    key(fold, 'long', 'slot-why')
    expect(fold.locator('.qb-reply')).to_have_text('One very long story fills the whole evening.')
    key(fold, 'read')
    expect(fold.locator('.qb-pair p')).to_have_text([
        'I recommend a book of short poems because each poem is quick to finish.',
        'I recommend a long adventure novel because it is very long.'])
    fit(fold)
    page.locator('#book-help').tap()
    expect(fold).to_be_hidden()
    page.locator('#book-back').tap()
    expect(fold).to_contain_text('because it is very long.')
    key(fold, 'first', 'dragon', 'slot-why', 'change', 'read')
    expect(fold.locator('.qb-pair p')).to_have_text([
        'I recommend a book of short poems because each poem is quick to finish.',
        'I recommend a long adventure novel because it is very long.'])
    page.locator('#book-close').tap()
    first['back_to_path'](page)
    visit(page, True)
    page.locator('#book-close').tap()
    first['back_to_path'](page)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    active = {'started': True, 'page': True, 'offers': ['account', 'gazette']}
    opening['seed'](page, {'0': {'reading': 'original', 'acts': {'IV': active}}, '1': {'reading': 'short'}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    bench(page)
    books(page)
    assert first['records'](page) == before
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    expect(visit(page).locator('select')).to_have_value('short')
    page.locator('#a4-close').tap()
    page.reload()
    page.wait_for_function("() => window.__worldWalk?.()")
    farm['explore'](page)
    visit(page)
    assert farm['get_farms'](page) == before


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            page.set_default_timeout(8000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Bench notes, paper sheet, interval recommendations and offline farm isolation passed.')
