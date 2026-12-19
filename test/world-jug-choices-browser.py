"""Two farms. Preserve the jug, comparison and flask trials through independent changes."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

jug = runpy.run_path(str(Path(__file__).with_name('world-jug-browser.py')))
farm, story, tap, row = jug['farm'], jug['story'], jug['tap'], jug['row']


def choose(page, *values, setup=False):
    if setup:
        tap(page, 'How I like to play')
    else:
        page.locator('#jug-settings').press('Enter')
    editor = page.locator('#play-preferences[open]')
    for value in values:
        editor.locator(f'input[value="{value}"]').press('Space')
    editor.get_by_role('button', name='Done').press('Enter')
    expect(editor).to_be_hidden()


def measure(page):
    for area in ('#jug-scroll', '#jug-dialog'):
        assert page.locator(area).evaluate('e => e.scrollWidth <= e.clientWidth')
    assert page.locator('#jug-dialog button:visible').evaluate_all(
        'list => list.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44 && b.scrollWidth <= b.clientWidth)')
    expect(page.locator('#jug-story')).to_be_in_viewport(ratio=.99)


def plan(page):
    proof = page.locator('#jug-proof')
    pour = page.locator('#jug-try')
    amounts = page.locator('#jug-portions > div')
    expect(pour).to_be_disabled()
    expect(amounts).to_have_text(['Magpie 3/4 · 9 of 12', 'Baker 1/3 · 4 of 12'])
    expect(page.locator('#jug-whole')).to_contain_text('600 mL')
    expect(page.locator('#jug-whole')).to_contain_text('50 mL')
    measure(page)
    tap(page, '25 mL')
    page.locator('#jug-plan-help summary').tap()
    expect(page.locator('#jug-plan-help')).to_contain_text('400 mL')
    expect(proof).to_be_empty()
    page.locator('#jug-plan-help summary').tap()
    choose(page, 'longer')
    expect(page.locator('#jug-flasks [aria-pressed=true]')).to_have_text('25 mL')
    choose(page, 'work')
    jug['guess'](page, 'higher').press('Space')
    choose(page, 'pictures')
    jug['order'](page, 'barn').tap()
    choose(page, 'work')
    jug['hidden_second'](page, 'Baker')
    expect(jug['pressed'](page)).to_have_text('Higher')
    page.locator('#jug-vs-pour').press('Enter')
    expect(page.locator('#jug-status')).to_contain_text('You said higher')
    expect(page.locator('#jug-vs-line')).to_have_attribute('data-result', 'level')
    choose(page, 'plan', 'short')
    expect(page.locator('#jug-flasks [aria-pressed=true]')).to_have_text('25 mL')
    expect(proof).to_be_empty()
    pour.tap()
    expect(proof).to_contain_text('13 marks')
    expect(proof).to_contain_text('25 mL spill')
    page.locator('#jug-units').tap()
    for pick, feedback in [('Just the jug', '50 mL spill'), ('100 mL', '50 mL to spare'),
                           ('Two trips', 'Two trips work'), ('50 mL', 'smallest flask')]:
        tap(page, pick)
        expect(proof).to_be_empty()
        pour.press('Enter')
        expect(proof).to_contain_text('450 + 200 = 650 mL')
        expect(proof).to_contain_text(feedback)
        expect(amounts).to_have_text(['Magpie 3/4 · 450 mL', 'Baker 1/3 · 200 mL'])
    tap(page, 'Changed order')
    expect(page.locator('#jug-whole')).to_contain_text('Magpie 3/4, Baker 1/3')
    expect(pour).to_be_disabled()
    tap(page, 'Just the jug')
    pour.tap()
    expect(proof).to_contain_text('450 + 150 = 600 mL')
    expect(proof).to_contain_text('Leave the flask')
    tap(page, 'First order')
    expect(proof).to_contain_text('smallest flask')
    for math, area in [('plan', '#jug-plan'), ('work', '#jug-vs'), ('pictures', '#jug-orders')]:
        choose(page, math)
        notes = set()
        for reading in ('short', 'longer', 'original'):
            choose(page, reading)
            expect(page.locator(area)).to_be_visible()
            notes.add(page.locator('#jug-note').text_content())
            if math == 'work':
                expect(jug['pressed'](page)).to_have_text('Higher')
                expect(page.locator('#jug-vs-line')).to_have_attribute('data-result', 'level')
            elif math == 'plan':
                expect(proof).to_contain_text('smallest flask')
            else:
                expect(page.locator('#jug-stack button')).to_have_text('Barn ×')
        assert len(notes) == 3
    choose(page, 'plan', 'short')
    assert 'trip' not in row(page)['progress']
    page.locator('#jug-story').press('Enter')
    expect(page.locator('#keeper-title')).to_be_visible()
    story['close_story'](page)


def morning(page):
    # No delivery or neighbour commitment. The changed order is available again after sleep.
    jug['from_farm'](page)
    expect(page.locator('#jug-try')).to_be_disabled()
    page.locator('#jug-close').tap()
    for label in ('Blue', 'Light the lantern', 'Go to Willowbank', 'Hang the lantern',
                  'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    expect(page.locator('#morning-save')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Sunflower')
    jug['from_farm'](page)
    before = row(page)
    tap(page, 'Changed order')
    expect(page.locator('#jug-try')).to_be_disabled()
    tap(page, 'Just the jug')
    page.locator('#jug-try').press('Enter')
    expect(page.locator('#jug-proof')).to_contain_text('Leave the flask')
    assert row(page) == before
    page.locator('#jug-map').press('Enter')
    story['back_to_path'](page)


def pictures(page):
    first = row(page)
    farm['panel'](page)
    tap(page, 'Choose a farm')
    tap(page, 'Start a new farm')
    tap(page, 'Choose Bee')
    choose(page, 'original', setup=True)
    tap(page, 'Create farm')
    tap(page, 'Enter the valley')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    jug['from_farm'](page)
    settings = page.locator('#jug-settings')
    expect(settings).to_contain_text('Pictures · Original clues')
    page.locator('#jug-flask').tap()
    expect(settings).to_contain_text('Plan ahead · Original clues')
    choose(page, 'pictures')
    expect(page.locator('#jug-orders')).to_be_visible()
    expect(settings).to_contain_text('Pictures · Original clues')
    expect(page.locator('#jug-note')).to_contain_text('delivery slip')
    expect(page.locator('#jug-stack button')).to_have_count(0)
    measure(page)
    for site in ['barn', 'shopA']:
        jug['order'](page, site).press('Enter')
    page.locator('#jug-pour').press('Enter')
    before = page.locator('#jug-status').inner_text()
    assert 'brim' in before
    choose(page, 'short')
    expect(page.locator('#jug-status')).to_have_text(before)
    choose(page, 'plan')
    expect(page.locator('#jug-try')).to_be_disabled()
    page.locator('#jug-return').press('Enter')
    expect(page.locator('#jug-stack button')).to_have_count(2)
    expect(page.locator('#jug-status')).to_have_text(before)
    page.locator('#jug-carry').press('Enter')
    choose(page, 'work')
    page.locator('#jug-help').press('Enter')
    page.locator('#jug-yes').press('Enter')
    choose(page, 'pictures', 'original')
    expect(page.locator('#jug-choice')).to_be_visible()
    page.locator('#jug-first [data-site=barn]').press('Enter')
    assert row(page, '1')['progress']['trip'] == {'site': 'barn', 'morning': False}
    assert row(page) == first


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce',
                                        viewport={'width': 320, 'height': 568})
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.set_default_timeout(10000)
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
                tap(page, 'Keep this farm')
                tap(page, 'Choose Sunflower')
                choose(page, 'plan', setup=True)
                tap(page, 'Create farm')
                expect(page.get_by_role('dialog')).to_have_count(0)
                if page.locator('#mute-world').get_attribute('aria-pressed') == 'false':
                    page.locator('#mute-world').tap()
                expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
                farm['reach'](page, 264, 408, 'Talk to the neighbour')
                page.locator('#pip-jug').tap()
                plan(page)
                page.context.set_offline(True)
                farm['reload_farm'](page, 'Sunflower')
                morning(page)
                page.set_viewport_size({'width': 820, 'height': 1180})
                pictures(page)
                assert not errors, errors
                print('Jug choices: nine pairs, independent drafts, two farms and offline changed order passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
