"""Play with Lucie’s cat offline and find a seventh envelope after six different letters."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-bookstall-browser.py')))
farm, walk, tap = book['farm'], book['walking'], book['tap']
saved, stamp = book['saved'], book['stamp']


def arrival(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    trigger = page.locator('#arrival-cat')
    trigger.tap()
    cat = page.locator('#letter-cat')
    expect(cat).to_be_visible()
    page.locator('#cat-sound').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    reply = cat.locator('#cat-reply[role=status]')
    for move in ('pet', 'open', 'on', 'behind', 'high', 'nap'):
        before = reply.inner_text()
        button = cat.locator('#cat-' + move)
        if move in ('pet', 'open'):
            button.tap()
        else:
            button.press('Enter')
        expect(reply).not_to_have_text(before)
    # Lift the fish out of the nap. A cancelled drag must leave the pair asleep.
    toy = page.locator('#cat-toy')
    fish, area = toy.bounding_box(), page.locator('#cat-counter').bounding_box()
    start = (0, fish['x'] + fish['width'] / 2, fish['y'] + fish['height'] / 2)
    end = (0, area['x'] + area['width'] / 2, area['y'] + area['height'] / 5)
    cdp = page.context.new_cdp_session(page)
    asleep = reply.inner_text()
    for release in ('touchCancel', 'touchEnd'):
        walk['touch'](cdp, 'touchStart', start)
        walk['touch'](cdp, 'touchMove', end)
        expect(reply).not_to_have_text(asleep)
        walk['touch'](cdp, release)
        if release == 'touchCancel':
            expect(reply).to_have_text(asleep)
            assert toy.bounding_box() == fish
    expect(reply).to_contain_text('Above')
    # Brush the kitten's back. Petting once earlier means one more stroke
    # should get the second response, even on a browser that sends a click too.
    back = page.locator('#cat-pet').bounding_box()
    y = back['y'] + back['height'] / 2
    walk['touch'](cdp, 'touchStart', (0, back['x'] + back['width'] * .4, y))
    walk['touch'](cdp, 'touchMove', (0, back['x'] + back['width'] * .7, y))
    walk['touch'](cdp, 'touchEnd')
    expect(reply).to_contain_text('Prrrr')
    cdp.detach()
    page.keyboard.press('Escape')
    expect(cat).to_be_hidden()
    expect(trigger).to_be_focused()


def letters(page):
    page.locator('#book-open').tap()
    stall = page.locator('#book-stall')
    stall.tap()
    page.locator('#cat-close').tap()
    expect(stall).to_be_focused()
    header = page.locator('#book-cat')
    note = header.get_by_text('The cat claims one!', exact=True)
    questions = page.locator('#book-questions')
    questions.tap()
    # Go backwards from 1 to 6, 5, 4 and 3. Every real stamp misses, including the retry.
    stamp(page, 'dates', 'try')
    stamp(page, 'neither', 'try')
    for choice in ('photo', 'dates', 'photo', 'photo'):
        page.locator('#book-prev').tap()
        stamp(page, choice, 'try')
    expect(note).to_be_hidden()
    page.locator('#book-help').tap()
    stamp(page, 'photo', 'fit')
    page.locator('#book-back').tap()
    expect(note).to_be_hidden()
    questions.tap()
    questions.tap()
    page.locator('#book-prev').tap()
    expect(note).to_be_hidden()
    stamp(page, 'photo', 'try')
    expect(note).to_be_in_viewport()
    question, response = page.locator('#book-question'), page.locator('#book-response')
    slip, reason = question.inner_text(), response.inner_text()
    expect(response).to_be_in_viewport()
    header.press('Enter')
    expect(page.locator('#letter-cat')).to_be_visible()
    page.keyboard.press('Escape')
    expect(header).to_be_focused()
    expect(question).to_have_text(slip)
    expect(response).to_have_text(reason)
    expect(page.locator('#book-stamps [data-stamp=photo]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#book-close').tap()
    page.locator('#book-open').tap()
    expect(header).to_be_visible()
    expect(note).to_be_hidden()
    page.locator('#book-close').tap()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 390, 'height': 780})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
                farm['create'](page, 'Sunflower')
                before = saved(page)
                page.context.set_offline(True)
                farm['reload_farm'](page, 'Sunflower')
                arrival(page)
                letters(page)
                assert saved(page) == before
                assert not errors, errors
                print('Letter cat: offline play, six distinct stamps, return and desk reset passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
