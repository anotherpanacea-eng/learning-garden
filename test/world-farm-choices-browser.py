"""Farm choices, isolated drafts, stale writes and offline return in Chromium."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
tap = farm['tap']
records = farm['get_farms']
settings = 'How I like to play'


def check(page, math, reading):
    picked = page.locator('#play-preferences input:checked')
    assert picked.evaluate_all('items => items.map(i => i.value)') == [math, reading]


def select(page, choice):
    page.locator(f'#play-preferences label:has(input[value="{choice}"])').tap()


def combinations(page):
    farm['panel'](page)
    tap(page, settings)
    assert page.locator('#play-preferences').evaluate('d => d.scrollWidth <= d.clientWidth')
    for math in ('pictures', 'work', 'plan'):
        select(page, math)
        for reading in ('short', 'longer', 'original'):
            select(page, reading)
            check(page, math, reading)
    tap(page, 'Done')


def verify(page, math, reading):
    tap(page, settings)
    check(page, math, reading)
    page.keyboard.press('Escape')
    expect(page.get_by_role('button', name=settings)).to_be_focused()


def exercise(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
    page = ctx.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin + '/world/')
    tap(page, 'Start a farm')
    tap(page, 'Choose Sunflower')
    tap(page, settings)
    check(page, 'pictures', 'short')
    for key in ['Tab', 'Tab', 'ArrowUp', 'Shift+Tab']:
        page.keyboard.press(key)
    # The sticky Done row must not cover a radio when moving back up.
    assert page.locator('#play-preferences').evaluate('''d =>
      d.querySelector(':focus').getBoundingClientRect().top >=
      d.querySelector('.dialog-heading').getBoundingClientRect().bottom''')
    page.keyboard.press('ArrowDown')
    select(page, 'short')
    check(page, 'work', 'short')
    tap(page, 'Done')
    assert not records(page)
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    original = records(page)[0]['progress']
    assert original['mathChoice'] == 'work'
    combinations(page)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    copy = farm['download'](page, 'Save a copy')
    before = records(page)
    assert before[0]['progress'] == {**original, 'mathChoice': 'plan', 'story': {'reading': 'original'}}

    # Returning chooser starts empty. A failed create and Cancel both leave home intact.
    tap(page, 'Choose a farm')
    tap(page, 'Start a new farm')
    tap(page, 'Choose Bee')
    tap(page, settings)
    check(page, 'pictures', 'short')
    select(page, 'longer')
    tap(page, 'Done')
    page.evaluate("""() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function(...args) {
        IDBObjectStore.prototype.add = add;
        const request = add.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    tap(page, 'Create farm')
    expect(page.locator('#farm-preview')).to_contain_text('could not be saved')
    tap(page, 'Cancel')
    tap(page, 'Back to this visit')
    assert records(page) == before
    farm['panel'](page)
    verify(page, 'plan', 'original')
    tap(page, 'Choose a farm')
    tap(page, 'Start a new farm')
    tap(page, 'Choose Bee')
    verify(page, 'pictures', 'short')
    tap(page, 'Create farm')
    tap(page, 'Enter the valley')
    assert next(f for f in records(page) if f['picture'] == '0') == before[0]

    # Temporary choices stay in memory. Keep takes them only after confirmation.
    page.reload()
    tap(page, 'Just explore')
    saved = records(page)
    combinations(page)
    tap(page, 'Close grown-up panel')
    assert records(page) == saved
    page.locator('#visit-keep').tap()
    tap(page, 'Choose Snail')
    tap(page, settings)
    check(page, 'plan', 'original')
    select(page, 'longer')
    tap(page, 'Done')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['panel'](page)
    verify(page, 'plan', 'longer')
    page.locator('#farm-file').set_input_files({'name': 'farm.json', 'mimeType': 'application/json', 'buffer': copy})
    tap(page, 'Choose Frog')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')

    expect(page.locator('#grown-up-panel')).to_be_hidden()
    assert len(records(page)) == 4
    ctx.set_offline(True)
    for name, math, reading in [('Sunflower', 'plan', 'original'), ('Bee', 'pictures', 'short'),
                                ('Snail', 'plan', 'longer'), ('Frog', 'plan', 'original')]:
        farm['reload_farm'](page, name)
        farm['panel'](page)
        verify(page, math, reading)

    # A stale settings edit is recoverable without overwriting a newer farm.
    other = ctx.new_page()
    other.goto(origin + '/world/')
    farm['pick_farm'](other, 'Frog')
    tap(page, settings)
    select(page, 'pictures')
    tap(page, 'Done')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    current = records(page)
    farm['panel'](other)
    tap(other, settings)
    select(other, 'short')
    tap(other, 'Done')
    expect(other.locator('#farm-message')).to_contain_text('Save a copy of this visit')
    recovery = json.loads(farm['download'](other, 'Save a copy'))['progress']
    assert recovery['mathChoice'] == 'plan' and recovery['story']['reading'] == 'short'
    assert records(page) == current
    farm['reload_farm'](page, 'Frog')
    farm['panel'](page)
    verify(page, 'pictures', 'original')
    # A farm that predates the math setting already owns its reading.
    older = {'reading': 'original', 'parcel': True, 'unfamiliar': {'ink': 3}}
    opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
    opening['seed'](page, {'4': older})
    farm['reload_farm'](page, 'Moon')
    farm['panel'](page)
    tap(page, settings)
    check(page, 'pictures', 'original')
    select(page, 'work')
    tap(page, 'Done')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    progress = next(f for f in records(page) if f['picture'] == '4')['progress']
    assert progress['mathChoice'] == 'work' and progress['story'] == older
    assert not errors, errors
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            exercise(browser, f'http://127.0.0.1:{server.server_port}')
            print('Independent farm settings, draft isolation, copy, offline and stale recovery passed.')
