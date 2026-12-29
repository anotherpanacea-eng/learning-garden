"""Direct entry, stage evidence, alternate readings and transfer in a muted, offline world."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

scenery = runpy.run_path(str(Path(__file__).with_name('world-sliding-scenery-browser.py')))
travel, first, plan, farm = (scenery[k] for k in ('travel', 'first', 'plan', 'farm'))


def choose(box, label, index=0):
    box.get_by_role('button', name=label, exact=True).nth(index).tap()


def fits(fold):
    assert fold.evaluate("""e => [e,e.closest('dialog')].every(n => n.scrollWidth <= n.clientWidth + 1)
        && [...e.querySelectorAll('button')].filter(b => b.offsetWidth)
        .every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)""")


def open_study(page, name):
    loft = name == 'under-floor'
    travel(page, 'Willowbank' if loft else 'Paris archive')
    page.locator('#loft-open' if loft else '#book-open').tap()
    fold = page.locator('#' + name)
    fold.locator(':scope > summary').press('Enter')
    expect(fold.locator('.uf-reading')).to_be_visible()
    expect(fold.locator('button[aria-pressed=true]:visible:not(.uf-reading button)')).to_have_count(1 if loft else 0)
    fits(fold)
    return fold


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    scenery['tap'](page, 'Close grown-up panel')
    plan['seed'](page, 'Sunflower', 'work')
    plan['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    fold = open_study(page, 'under-floor')
    pane = fold.locator('.uf-pane:visible')
    expect(pane).to_have_attribute('aria-label', 'Find the cues')
    choose(fold, 'Get ready')
    expect(pane.get_by_role('button', name='Hear it')).to_be_hidden()
    for text in ('Drip, drop', 'read it yourself', 'no evidence of listening'):
        expect(pane).to_contain_text(text)
    choose(pane, 'drip, drop')
    expect(pane).to_contain_text('starts both lines')

    choose(fold, 'One word changed')
    expect(pane).to_contain_text('tickled')
    choose(pane, 'Swap tickled for caught')
    expect(pane).to_contain_text('scritch, scritch')
    choose(pane, 'Jump back')
    expect(pane).to_contain_text('tap a word in the line above')
    expect(pane.get_by_text('Which word changed how it feels?')).to_be_hidden()
    choose(pane, 'caught')
    expect(pane).to_contain_text('Jump back when your toes get caught!')
    choose(pane, 'Scritch', 2)
    expect(pane.get_by_text('in both lines')).to_be_in_viewport(ratio=.99)
    choose(pane, 'caught', 1)
    expect(pane).to_contain_text('took the place of tickled')
    pane.locator('summary').press('Enter')
    choose(pane, 'stood')
    expect(pane).to_contain_text('what Pip did')
    choose(pane, 'no word here does')
    expect(pane).to_contain_text('Nothing says how his feet felt.')
    fits(fold)

    choose(fold, 'Find the cues')
    choose(pane, 'floorboards')
    choose(pane, 'Drummer · sound')
    expect(pane).to_contain_text('Floorboards tells us where')
    expect(pane.get_by_role('button', name='floorboards')).to_have_attribute('aria-pressed', 'true')
    choose(pane, 'Scritch', 1)
    choose(pane, 'Drummer · sound')
    choose(pane, 'tickled')
    choose(pane, 'Pip · feet')
    choose(pane, 'Freeze')
    choose(pane, 'toes')
    expect(pane).to_contain_text('“toes” doesn’t tell you what Pip hears or feels.')
    choose(pane, 'Scritch')
    expect(pane).to_contain_text('Freeze at the scritch!')
    choose(pane, 'tickled')
    choose(pane, 'Giggle and wiggle')
    help_button = fold.locator('.uf-help > summary')
    help_button.press('Enter')
    for cue in ('Cold', 'shiver'):
        choose(fold, 'Next')
        expect(fold.locator('.uf-help [role=status]')).to_contain_text(cue)
    help_button.press('Enter')
    expect(help_button).to_be_focused()
    for reading in ('Short', 'Longer', 'Original'):
        choose(fold, reading)
        expect(pane).to_contain_text('Giggle and wiggle when it tickles!')
        expect(pane).to_contain_text('Drummer · sound · Scritch')
        expect(pane).to_contain_text('Pip · feet · tickled')
        fits(fold)

    choose(fold, 'Where is the sound?')
    for unsupported in ('under the floor', 'inside a boot'):
        choose(pane, unsupported)
        expect(pane).to_contain_text('Can you find words')
    choose(pane, 'can’t tell')
    expect(pane).to_contain_text('No words tell us where')
    for direction in ('softer', 'same', 'louder'):
        choose(pane, direction)
        expect(pane).to_contain_text('(' + direction + ')')
    fits(fold)
    scenery['leave'](page)

    room = open_study(page, 'crowded-room')
    choose(room, 'Elbows and hat brims')
    expect(room).to_contain_text('elbows and hats are all you see')
    expect(room.get_by_role('button', name='were painted blue')).to_be_visible()
    choose(room, 'Six chairs')
    expect(room).to_contain_text('“Six chairs” tells us how many. Which words show how little space')
    expect(room.get_by_role('button', name='were painted blue')).to_be_hidden()
    choose(room, 'pressed in from every side')
    choose(room, 'were painted blue')
    expect(room).to_contain_text('How close')
    choose(room, 'were squeezed together')
    choose(room, 'Longer')
    expect(room).to_contain_text('Six chairs were squeezed together')
    fits(room)
    page.locator('#book-nile').tap()
    expect(room).to_be_hidden()
    page.locator('#book-nile').tap()
    expect(room).to_be_visible()
    expect(room).to_contain_text('Six chairs were squeezed together')
    page.locator('#book-close').tap()
    page.locator('#book-open').tap()
    room.locator(':scope > summary').press('Enter')
    expect(room.locator('.uf-page [aria-pressed=true]')).to_have_count(0)
    expect(room.get_by_role('button', name='were painted blue')).to_be_hidden()
    scenery['leave'](page)
    assert before == first['records'](page)
    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    open_study(page, 'under-floor')
    scenery['leave'](page)
    page.add_init_script(runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE'])
    page.reload()
    page.wait_for_function("() => window.__worldWalk?.()")
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') == 'true':
        page.locator('#mute-world').tap()
    fold = open_study(page, 'under-floor')
    choose(fold, 'Get ready')
    hear = fold.get_by_role('button', name='Hear it')
    expect(hear).to_be_hidden()
    page.evaluate("__voiceProbe.voices = [{name:'Local',lang:'en-US',localService:true}]")
    choose(fold, 'Where is the sound?')
    choose(fold, 'can’t tell')
    choose(fold, 'Get ready')
    for move in ('case', 'fold', 'leave'):
        hear.tap()
        assert page.evaluate('__voiceProbe.spoken.at(-1).text') == 'Drip, drop, on the barn roof top.\nDrip, drop, will it ever stop?'
        cancels = page.evaluate('__voiceProbe.cancels')
        if move == 'case':
            choose(fold, 'Find the cues')
            choose(fold, 'Get ready')
        elif move == 'fold':
            fold.locator(':scope > summary').press('Enter')
        else:
            scenery['leave'](page)
        page.wait_for_function('n => __voiceProbe.cancels > n', arg=cancels, timeout=5000)
        if move == 'fold':
            fold.locator(':scope > summary').press('Enter')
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
    print('Floor rehearsal and silent room passed offline with two farms and temporary play.')
