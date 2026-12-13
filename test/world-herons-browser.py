"""Meet the herons from the path, return through Old marsh and follow Pip’s clue offline."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, walk, tap = book['farm'], book['walking'], book['tap']


def marsh(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Old marsh')
    expect(page.locator('#herons')).to_be_hidden()
    expect(page.locator('#heron-open')).to_have_accessible_name('Watch the heron')


def play(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['create'](page, 'Sunflower')
    before = book['records'](page)
    marsh(page)
    tap(page, 'Back to the path')
    walk['assert_still'](page)
    landing = walk['position'](page)
    # From a distance, touching the head only walks to Old marsh.
    walk['tap_visible'](page, 691, 792)
    walk['wait_for_position'](page, 696, 792)
    walk['tap_visible'](page, 826, 740)
    walk['wait_for_position'](page, *landing)
    expect(page.locator('#herons')).to_be_hidden()
    walk['tap_visible'](page, 838, 760)
    pool = page.locator('#herons')
    memory, link = page.locator('#heron-memory'), page.locator('#heron-page')
    expect(pool).to_be_visible()
    expect(memory).to_be_hidden()
    expect(link).to_be_hidden()
    birds = pool.locator('#heron-birds button:visible')
    reply = pool.locator('#heron-reply[role=status]')
    expect(birds).to_have_count(1)
    for leader, count in ((0, 2), (1, 3), (2, 3)):
        previous = reply.inner_text()
        birds.nth(leader).tap()
        expect(reply).not_to_have_text(previous)
        expect(birds).to_have_count(count)
    # With motion off, a finger can break a reflection and leave it
    # that way. Still water should put the same picture back.
    def image():
        return pool.locator('canvas').evaluate('c => c.toDataURL()')
    still = image()
    pool.locator('#heron-water').tap()
    assert still != image()
    tap(page, 'Still water')
    assert still == image()
    pool.get_by_role('button', name='Start again', exact=True).press('Space')
    expect(birds).to_have_count(1)
    page.locator('#heron-close').tap()
    expect(pool).to_be_hidden()
    expect(page.locator('#valley')).to_be_hidden()
    assert walk['position'](page) == landing

    tap(page, 'Explore Old marsh')
    invite = page.locator('#heron-open')
    invite.press('Enter')
    expect(pool).to_be_visible()
    expect(birds).to_have_count(1)
    pool.get_by_role('button', name='Bow', exact=True).focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')  # Holding one pose must not summon both friends.
    page.keyboard.up('Enter')
    expect(birds).to_have_count(2)
    for move in ('One leg', 'Wings', 'Splash'):
        previous = reply.inner_text()
        pool.get_by_role('button', name=move, exact=True).press('Enter')
        expect(reply).not_to_have_text(previous)
        expect(birds).to_have_count(3)
    page.keyboard.press('Escape')
    expect(pool).to_be_hidden()
    expect(invite).to_be_focused()
    tap(page, 'Find the hat')
    expect(page.locator('#call-frog')).to_be_visible()
    page.locator('#call-frog').press('Enter')
    expect(page.locator('#frog-level')).to_contain_text('Water at 1')
    tap(page, 'Back to Old marsh')
    tap(page, 'Back to the path')
    assert book['records'](page) == before

    story = {'parcel': True, 'asked': ['mill']}
    copy = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {'story': story}}
    book['valley']['import_copy'](page, json.dumps(copy).encode(), 'Bee')
    before = book['records'](page)
    marsh(page)
    invite.tap()
    expect(memory).to_be_visible()
    expect(memory).to_contain_text(re.compile('post', re.I))
    expect(link).to_be_hidden()
    page.locator('#heron-close').tap()
    tap(page, 'Back to the path')
    assert book['records'](page) == before

    story.update(tables=6, page=True, reading='original')
    copy['progress'].update(marsh={'morning': 1, 'later': 4}, mail={'carried': 'shell'},
                            day={'phase': 'fly', 'lantern': 'blue', 'colour': 'coral'})
    book['valley']['import_copy'](page, json.dumps(copy).encode(), 'Snail')
    before = book['records'](page)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Snail')
    marsh(page)
    tap(page, 'Back to the path')
    walk['assert_still'](page)
    walk['tap_visible'](page, 778, 813)
    expect(page.locator('#mail-info')).to_contain_text('shell')
    portrait = page.get_by_role('button', name='Play frog calls, morning 1, later 4')
    expect(portrait).to_have_class(re.compile('counting'))
    invite.tap()
    expect(portrait).not_to_have_class(re.compile('counting'))
    tap(page, 'Wings')
    expect(birds).to_have_count(2)
    link.press('Enter')
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    expect(page.locator('#keeper-copy')).to_contain_text('one of them me')
    book['close_story'](page)
    expect(pool).to_be_visible()
    page.locator('#heron-close').tap()
    expect(invite).to_be_focused()
    assert book['records'](page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 844, 'height': 390})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                play(page)
                assert not errors, errors
                print('Herons: direct tap, three leaders, keyboard play, frog and offline Page 1 passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
