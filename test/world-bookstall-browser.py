"""Browse Lucie’s sources without writes, keep independent bookmarks and revisit offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

quay = runpy.run_path(str(Path(__file__).with_name('world-quay-browser.py')))
farm = quay['farm']
walking = quay['walking']
tap = quay['tap']
saved = quay['saved']


def open_book(page):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#book-open').tap()
    expect(page.locator('#bookstall')).to_be_visible()
    image = page.locator('#book-photo')
    expect(image).to_be_visible()
    page.wait_for_function("() => {const p = document.querySelector('#book-photo'); return p?.complete && p.naturalWidth > 0;}")


def stamp(page, choice, outcome):
    page.locator(f'#book-stamps [data-stamp={choice}]').tap()
    response = page.locator('#book-response')
    expect(response).to_have_attribute('data-outcome', outcome)
    expect(response).not_to_be_empty()


def browse(page):
    before = saved(page)
    open_book(page)
    for detail in ('boat', 'windows', 'rail'):
        page.locator(f'#book-{detail}').tap()
        expect(page.locator('.book-glass')).to_be_visible()
    page.locator('#book-lens').tap()
    expect(page.locator('.book-glass')).to_be_hidden()
    page.locator('#book-lens').tap()
    expect(page.locator('.book-glass')).to_be_visible()

    page.locator('#book-questions').tap()
    first = page.locator('#book-question').inner_text()
    # A new question is always available, even before an answer.
    page.locator('#book-next').tap()
    expect(page.locator('#book-question')).not_to_have_text(first)
    page.locator('#book-prev').tap()
    expect(page.locator('#book-question')).to_have_text(first)
    stamp(page, 'dates', 'try')
    reply = page.locator('#book-response').inner_text()
    page.locator('#book-dates').tap()
    page.locator('#book-first').tap()
    expect(page.locator('#book-fact')).to_contain_text('Austerlitz')
    page.locator('#book-last').tap()
    expect(page.locator('#book-fact')).to_contain_text('riverbed')
    last_fact = page.locator('#book-fact').inner_text()

    page.locator('#book-help').tap()
    expect(page.locator('#book-seal')).to_be_visible()
    stamp(page, 'photo', 'fit')
    page.locator('#book-next').tap()
    stamp(page, 'photo', 'try')
    stamp(page, 'dates', 'fit')
    page.locator('#book-next').tap()
    stamp(page, 'neither', 'fit')
    page.locator('#book-back').tap()
    expect(page.locator('#book-question')).to_have_text(first)
    expect(page.locator('#book-response')).to_have_text(reply)
    expect(page.locator('#book-response')).to_have_attribute('data-outcome', 'try')
    expect(page.locator('#book-fact')).to_have_text(last_fact)
    page.locator('#book-sources').tap()
    expect(page.locator('#bookstall')).to_contain_text('CC0 Paris Musées')
    expect(page.locator('#bookstall')).to_contain_text('Archives de Paris')
    page.locator('#book-back').tap()
    expect(page.locator('#book-question')).to_have_text(first)
    expect(page.locator('#book-response')).to_have_text(reply)
    expect(page.locator('#book-fact')).to_have_text(last_fact)

    page.locator('#book-print').tap()
    expect(page.locator('#book-photo')).to_be_visible()
    # Independent answers, including returning to a previously missed question.
    for index, answer in enumerate(('photo', 'dates', 'neither', 'dates', 'photo', 'neither')):
        if index:
            page.locator('#book-next').tap()
        stamp(page, answer, 'fit')
    assert saved(page) == before
    page.locator('#book-windows').tap()
    page.locator('#book-keep').tap()
    kept = saved(page)
    assert kept[0]['progress'] == {**before[0]['progress'], 'bookmark': 'windows'}
    page.locator('#book-keep').tap()
    assert saved(page) == kept
    page.locator('#book-close').tap()
    expect(page.locator('#bookstall')).to_be_hidden()
    return kept


def second_farm(page):
    # Begin another unsaved visit; neither farm inherits the other's chosen detail.
    page.reload()
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    before = saved(page)
    open_book(page)
    page.locator('#book-rail').tap()
    page.locator('#book-keep').tap()
    both = saved(page)
    original = next(row for row in before if row['picture'] == '0')
    assert original in both
    bee_before = next(row for row in before if row['picture'] == '1')
    bee = next(row for row in both if row['picture'] == '1')
    assert bee['progress'] == {**bee_before['progress'], 'bookmark': 'rail'}
    page.locator('#book-close').tap()
    return both


def stale_bookmark(page, origin):
    farm['reload_farm'](page, 'Sunflower')
    open_book(page)
    other = page.context.new_page()
    farm['begin'](other, origin)
    farm['pick_farm'](other, 'Sunflower')
    open_book(other)
    other.locator('#book-boat').tap()
    other.locator('#book-keep').tap()
    winner = saved(other)
    other.close()
    page.bring_to_front()
    page.locator('#book-rail').tap()
    page.locator('#book-keep').tap()
    page.locator('#book-close').tap()
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == winner
    return winner


def offline(page, expected):
    page.context.set_offline(True)
    for picture, bookmark in (('Bee', 'rail'), ('Sunflower', 'boat')):
        farm['reload_farm'](page, picture)
        open_book(page)
        expect(page.locator('#book-photo')).to_be_visible()
        page.locator('#book-questions').tap()
        page.locator('#book-next').tap()
        stamp(page, 'dates', 'fit')
        page.keyboard.press('Escape')
        expect(page.locator('#bookstall')).to_be_hidden()
        rows = saved(page)
        assert rows == expected
        row = next(row for row in rows if row['picture'] == ('1' if picture == 'Bee' else '0'))
        assert row['progress']['bookmark'] == bookmark


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')
                browse(page)
                second_farm(page)
                expected = stale_bookmark(page, origin)
                offline(page, expected)
                assert not errors, errors
                print('Bookstall: free browsing, source/practice restoration, no answer writes, separate bookmarks, stale write and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
