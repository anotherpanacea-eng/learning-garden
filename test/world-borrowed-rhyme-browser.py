"""Play Mira's rehearsal at phone width with no saved offers or sound."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
farm, tap = opening['farm'], opening['tap']


def visit(page, level='short'):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').tap()
    fold = page.locator('#borrowed-rhyme')
    expect(fold.locator('.wb-study')).to_be_empty()
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('[data-reading][aria-pressed=true]')).to_have_attribute('data-reading', level)
    expect(fold.locator('.br-verse')).to_have_text('Duck in a bucket, duck in a hat, quack went the teapot and that was that.',
                                                  use_inner_text=True)
    return fold


def leave(page):
    page.keyboard.press('Escape')
    opening['story']['back_to_path'](page)


def fits(fold):
    assert fold.evaluate('''e => [e,e.closest('dialog')].every(n => n.scrollWidth <= n.clientWidth + 1)''')
    assert fold.locator('button:visible, summary:visible').evaluate_all(
        'xs => xs.every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)')


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    mute = page.locator('#mute-world')
    if mute.get_attribute('aria-pressed') != 'true':
        mute.tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    opening['seed'](page, {'0': {'reading': 'original'}, '1': {'reading': 'longer'}})
    before = farm['get_farms'](page)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(mute).to_have_attribute('aria-pressed', 'true')
    fold = visit(page, 'original')
    loc = fold.locator
    line = loc('[data-pick]')
    step = loc('[data-step]')
    beat = loc('[data-beat]')
    fits(fold)
    expect(beat).to_have_text('Press Step to start line one.')
    for word in ['Duck in a', 'bucket,', 'duck in a', 'hat,', 'quack went the']:
        step.tap()
        expect(loc('.br-feet [aria-current=step]')).to_have_text(word)
    loc('summary').filter(has_text='Get ready').tap()
    for i, word in enumerate(['Boots by the', 'door,', 'boots on the', 'floor.'], 1):
        loc('[data-demo]').press('Enter')
        expect(loc('[data-demo-beat]')).to_have_text(f'Beat {i} · {word}')
    loc('summary').filter(has_text='Try another').tap()
    sample = loc('[data-preview="1"]')
    for _ in range(5):
        sample.tap()
    expect(sample.locator('..').get_by_role('status')).to_contain_text('Beat 5 · was that. · Splash!')
    expect(beat).to_have_text('Line two · Beat 1 · quack went the')
    expect(line).to_have_count(4)
    fits(fold)

    loc('[data-add]').filter(has_text='(rest)').tap()
    expect(loc('.br-feet li')).to_have_text(['1', '2', '3', '4'])
    expect(beat).to_have_text('Press Step to start line one.')
    line.last.press('Enter')
    expect(line.last).to_be_focused()
    for action in ('earlier', 'double', 'remove'):
        tool = loc(f'[data-edit={action}]')
        tool.press('Space')
        expect(tool).to_be_focused()
    draft = ['quack went the', 'teapot', 'and that', '(rest)', 'was that.']
    expect(line).to_have_text(draft)
    for _ in range(8):
        step.press('Enter')
    expect(beat).to_contain_text('silent rest')
    loc('[data-cover]').tap()
    for mood in ('farewell', 'march'):
        loc(f'[data-mood={mood}]').tap()
        for _ in range(9):
            step.press('Enter')
        expect(beat).to_have_text('Line two · Beat 5 · Puddle · End')
        for content in (fold.inner_text(), fold.aria_snapshot()):
            for clue in ('teapot', 'quack', 'rest', 'was that', 'quiet,', 'wings', 'Remove'):
                assert clue not in content, content
    loc('[data-cover]').tap()
    expect(loc('.br-pond')).to_contain_text('was that.')
    expect(beat).to_contain_text('Splash!')
    expect(line).to_have_text(draft)
    loc('[data-mood=farewell]').tap()
    expect(line).to_have_text(draft)
    loc('[data-use="3"]').tap()
    expect(loc('.br-verse')).to_contain_text('quiet, the teapot left where you sat.')
    loc('[data-edit=earlier]').tap()
    expect(loc('[data-picked]')).to_contain_text('Pick a beat')
    loc('[data-add]').filter(has_text='splat!').tap()
    for _ in range(6):
        step.tap()
    for reading in ('longer', 'short', 'original'):
        loc(f'[data-reading={reading}]').tap()
        expect(beat).to_have_text('Line two · Beat 2 · teapot')
        expect(line.last).to_have_text('splat!')
    for _ in range(2):
        loc(':scope > summary').press('Enter')
    expect(beat).to_have_text('Line two · Beat 2 · teapot')
    loc('[data-mood=march]').tap()
    expect(line).to_have_text(draft)
    loc('[data-use="2"]').tap()
    expect(line).to_have_text(['wings up,', 'wings down,', 'wings up,', 'wings down.'])
    loc('[data-mood=farewell]').tap()
    expect(line.last).to_have_text('splat!')
    fits(fold)
    leave(page)
    visit(page, 'original')
    expect(line).to_have_count(4)
    leave(page)
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    visit(page, 'longer')
    loc('summary').filter(has_text='Try another').tap()
    loc('[data-use="1"]').tap()
    expect(line).to_have_count(5)
    leave(page)
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    visit(page)
    line.first.tap()
    for _ in range(4):
        loc('[data-edit=remove]').tap()
    expect(line).to_have_count(0)
    for _ in range(4):
        step.tap()
    expect(beat).to_have_text('Line one · Beat 4 · hat, · End')
    loc('[data-rewind]').tap()
    expect(loc('.br-feet li')).to_have_text(['1', '2', '3', '4'])
    expect(beat).to_have_text('Press Step to start line one.')
    leave(page)
    assert before == farm['get_farms'](page)


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Borrowed rhyme passed offline rehearsal, cover, two drafts, two farms and temporary play.')
