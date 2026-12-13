"""Find Duckling at a broken shop and revisit a plain sign with a potion in hand."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm, walk, tap = valley['farm'], valley['walking'], valley['tap']


def visit_shop(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    tap(page, 'Back to the path')
    valley['parity']['use'](page, 1656, 552, 'Visit the first shop')
    expect(page.locator('#barn-request')).to_be_visible()


def interrupted_peeks(page, bowl, hat, words):
    before = words.inner_text()
    cdp = page.context.new_cdp_session(page)
    start = (0, *farm['cauldron']['centre'](bowl))
    end = (0, *farm['cauldron']['centre'](hat))
    walk['touch'](cdp, 'touchStart', start)
    walk['touch'](cdp, 'touchCancel')
    expect(words).to_have_text(before)
    walk['touch'](cdp, 'touchStart', start)
    walk['touch'](cdp, 'touchMove', end)
    walk['touch'](cdp, 'touchEnd')
    expect(words).to_have_text(before)
    cdp.detach()


def play(page):
    mended = {'state': 'mended', 'version': 1, 'colour': 2}
    seed = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'job': 'shopA', 'places': {'barn': mended}, 'bag': {'petal': 2, 'acorn': 1}}}
    valley['import_copy'](page, json.dumps(seed).encode(), 'Sunflower')
    original = farm['get_farms'](page)
    guide, trail = page.locator('#guide-line'), page.locator('#duck-trail')
    expect(guide).to_have_text('Someone at the first shop needs help. Go and talk to them.')
    expect(trail).to_be_visible()
    for name in ('baker', 'Duckling'):
        expect(trail).to_contain_text(re.compile(name, re.I))
    visit_shop(page)
    invite = page.get_by_role('button', name='Find Duckling', exact=True)
    invite.tap()
    game, words = page.locator('#breakfast'), page.locator('#breakfast-words')
    expect(game).to_be_visible()
    expect(words).to_have_attribute('role', 'status')
    game.get_by_role('button', name='Mute world sounds').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    again = game.get_by_role('button', name='Hide again', exact=True)
    bowl, tin, hat = [game.get_by_role('button', name='Look ' + where, exact=True)
                      for where in ('under the bowl', 'behind the tin', 'in the hat')]
    expect(bowl).to_have_accessible_description(re.compile('feet', re.I))
    interrupted_peeks(page, bowl, hat, words)
    expect(again).to_be_hidden()
    # An empty peek gives its own answer and leaves the first clue in place.
    tin.tap()
    expect(words).to_contain_text(re.compile(r'\bbehind\b', re.I))
    expect(again).to_be_hidden()
    expect(bowl).to_have_accessible_description(re.compile('feet', re.I))
    bowl.focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')  # A held key must not skip straight to the next hide.
    page.keyboard.up('Enter')
    expect(words).to_contain_text(re.compile(r'\bunder\b', re.I))
    expect(again).to_be_visible()
    for button, clue, word in ((tin, 'wing', 'behind'), (hat, 'beak', 'in')):
        again.tap()
        expect(again).to_be_hidden()
        expect(button).to_have_accessible_description(re.compile(clue, re.I))
        button.tap()
        expect(words).to_contain_text(re.compile(r'\b' + word + r'\b', re.I))
        expect(again).to_be_visible()
    tap(page, 'Close breakfast')
    expect(game).to_be_hidden()
    expect(invite).to_be_focused()
    expect(page.get_by_role('button', name='I’ll help', exact=True)).to_be_visible()
    tap(page, 'Close request')
    expect(trail).to_be_hidden()
    assert farm['get_farms'](page) == original

    # An old repaired shop can have no business. The potion belongs to the cottage.
    seed['progress'].update(job='cottage', potion=True, places={'barn': mended, 'shopA': mended})
    valley['import_copy'](page, json.dumps(seed).encode(), 'Bee')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    before = farm['get_farms'](page)
    assert len(before) == 2 and original[0] in before
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    expect(trail).to_be_hidden()
    expect(guide).to_contain_text('cottage')
    visit_shop(page)
    invite.press('Enter')
    expect(game).to_be_visible()
    page.keyboard.press('Escape')
    expect(game).to_be_hidden()
    expect(invite).to_be_focused()
    expect(page.get_by_role('button', name='Paint it', exact=True)).to_be_visible()
    tap(page, 'Close request')
    expect(page.locator('#potion-bag')).to_be_visible()
    expect(guide).to_contain_text('cottage')
    assert farm['get_farms'](page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                play(page)
                assert not errors, errors
                print('Breakfast: guide, three hides, interrupted peeks, empty tin and offline plain sign passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
