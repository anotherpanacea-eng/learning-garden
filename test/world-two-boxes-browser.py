"""Visit Bobbin's spelling helpers and Lucie's sorter with no sound, saves or network."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

def suite(name):
    return runpy.run_path(str(Path(__file__).with_name('world-' + name + '-browser.py')))


field = suite('field-games')
plan = suite('plan-ahead')
book = suite('bookstall')
story, farm, tap = field['story'], field['farm'], field['tap']


def click(scope, name):
    scope.get_by_role('button', name=name, exact=True).tap()


def fits(box):
    assert box.evaluate("""e => [e, e.closest('dialog'), ...e.querySelectorAll('fieldset')]
        .every(n => n.scrollWidth <= n.clientWidth + 1)""")
    assert box.locator('button:visible').evaluate_all("""bs => bs.every(b =>
        b.offsetWidth >= 44 && b.offsetHeight >= 44)""")


def open_boxes(page):
    owl = field['open_game'](page, 'seed-owl')
    fold = owl.locator('#two-boxes')
    expect(fold.locator(':scope > summary')).to_be_visible()
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('.tb-window:visible')).to_have_text(['Waiting', 'Waiting'])
    return owl, fold


def check_boxes(page):
    owl, fold = open_boxes(page)
    owl.locator('#owl-colour').press('Enter')
    owl.locator('#owl-run').tap()
    owl_reply = owl.locator('#owl-result').inner_text()
    assert 'red beans' in owl_reply
    click(fold, 'Get ready')
    for pick in ('Ticket 7 goes in', '“Come in” comes out'):
        click(fold, pick)
    for question, pick in [('first door', 'The reader'), ('next door', 'A person'),
                           ('at six', 'The clock'), ('gets dark', 'The light outside')]:
        click(fold.locator('fieldset').filter(has_text=question), pick)
    fits(fold)

    click(fold, 'Hidden strips')
    hidden = fold.get_by_role('region', name='Hidden strips')
    assert 'Box A' not in hidden.inner_text() and 'orchard' not in hidden.inner_text()
    hidden.locator('.tb-feed').first.press('Enter')
    expect(hidden.locator('.tb-window')).to_have_text(['Beep! orchard', 'Waiting'])
    expect(hidden.locator('.tb-beep')).to_have_css('animation-name', 'none')
    for guess in ('The word list', 'The guesser', 'Can’t tell yet'):
        click(hidden, guess)
        expect(hidden).to_contain_text('Both could suggest')
    click(hidden, 'Listen to how loud the beep is')
    expect(hidden).to_contain_text('Both beeps sound the same')
    click(hidden, 'Try a word missing from the list')
    assert 'left box is the guesser' not in hidden.inner_text()
    hidden.locator('.tb-feed').last.tap()
    expect(hidden.locator('.tb-window')).to_have_text(['No beep.', 'Waiting'])
    expect(hidden).to_contain_text('A list box would beep')
    expect(hidden).to_contain_text('left box is the guesser')
    click(hidden, 'Ask the maker')
    expect(hidden).to_contain_text('I taught the left box')
    click(hidden, 'Turn over the strip')
    expect(hidden.locator('.tb-strip')).to_be_visible()
    fits(fold)

    click(fold, 'Same beep')
    same = fold.get_by_role('region', name='Same beep')
    assert 'bridge' not in same.inner_text()
    same.locator('.tb-feed').tap()
    expect(same.locator('.tb-window')).to_have_text(['Beep! bridge', 'Beep! bridge'])
    assert not same.locator('.tb-strip:visible').count()
    click(same, 'Turn over strip A')
    expect(same.locator('fieldset:visible')).to_have_count(0)
    click(same, 'Turn over strip B')
    first, second = same.locator('fieldset').all()
    click(first, 'Box B')
    expect(same).to_contain_text('Strip B says')
    click(first, 'Box A')
    click(second, 'Box B')
    expect(same).to_contain_text('Two ways')
    signs = same.locator('.tb-sign').inner_text()
    descriptions = set()
    for mode in ('Short', 'Longer', 'Original'):
        click(fold, mode)
        descriptions.add(same.locator('.tb-strip').first.inner_text())
        expect(same.locator('.tb-sign')).to_have_text(signs)
    assert len(descriptions) == 3
    help_fold = fold.locator('details')
    summary = help_fold.locator('summary')
    summary.press('Enter')
    click(help_fold, 'Next')
    expect(help_fold.locator('span')).to_have_text(['10:03'] * 5)
    click(help_fold, 'Next')
    expect(help_fold).to_contain_text('might still arrive on time')
    click(help_fold, 'Close example')
    expect(summary).to_be_focused()
    expect(same.locator('button[aria-pressed=true]')).to_have_text(['Box A', 'Box B'])
    fits(fold)

    click(fold, 'The ferry sign')
    ferry = fold.get_by_role('region', name='The ferry sign')
    expect(ferry.locator('.tb-strip:visible')).to_have_count(2)
    ferry.locator('.tb-feed').tap()
    expect(ferry.locator('.tb-window')).to_have_text(['Beep! landing', 'Beep! planting'])
    click(ferry, 'planting')
    expect(ferry.locator('fieldset:visible')).to_have_count(1)
    click(ferry, 'landing')
    click(ferry, 'The guesser')
    expect(ferry).to_contain_text('other window')
    click(ferry, 'The word list')
    expect(ferry).to_contain_text('A box that learned from examples is not always the better helper.')
    fits(fold)
    expect(owl.locator('#owl-colour')).to_have_attribute('aria-pressed', 'true')
    assert owl.locator('#owl-result').inner_text() == owl_reply
    field['close_game'](page, 'seed-owl')


def sorter(page, fresh=False):
    story['back_to_path'](page)
    book['open_book'](page)
    fold = page.locator('#photo-sorter')
    fold.locator(':scope > summary').press('Enter')
    expect(fold.get_by_role('button', name='Follows a written rule')).to_be_visible()
    expect(fold.get_by_text('Pick a fairer ad')).to_be_hidden()
    if not fresh:
        click(fold, 'Learned from examples')
        expect(fold.get_by_text('Pick a fairer ad')).to_be_hidden()
        click(fold, 'Follows a written rule')
        click(fold, 'Counts blue but leaves the sorting to you')
        expect(fold).to_contain_text('leaves out a job')
        click(fold, 'Learns the color of the sea from examples')
        expect(fold).to_contain_text('saw no examples')
        click(fold, 'Sorts postcards by how much blue is at the top')
        expect(fold).to_contain_text('both jobs')
        fits(fold)
    page.locator('#book-close').tap()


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
    before = story['records'](page)
    check_boxes(page)
    sorter(page)
    sorter(page, fresh=True)
    story['back_to_path'](page)
    assert before == story['records'](page)
    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    open_boxes(page)
    field['close_game'](page, 'seed-owl')
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    open_boxes(page)
    field['close_game'](page, 'seed-owl')
    assert before == farm['get_farms'](page)


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.set_default_timeout(9000)
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Two boxes and photo sorter passed offline, muted, with untouched owl and isolated farms.')
