"""Finish Act II without the first show and without playing the celebration film.

Spec 666: Act II ends when the child chooses Celebrate after any three of its four
offers. No single chapter is a gate, so the market, garden book and birthday are
enough, the Loft is never opened, and closing the celebration before the film
plays still leaves the farm celebrated with Page 2 and the letter to read.
"""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = first['farm'], first['tap'], first['row']


def three_offers_without_show(page):
    first['parcel_first'](page)
    kept = row(page)['progress']['story']
    assert 'show' not in kept and 'celebrated' not in kept, kept
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    page.locator('#page-garden').tap()
    page.locator('#garden-plans [data-plan=both]').tap()
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    kept.update(market=True, garden='both')
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#page-celebrate')).to_be_hidden()
    expect(page.locator('#page-offers')).to_contain_text('So far you’ve offered 2.')
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()
    kept['birthday'] = True
    assert row(page)['progress']['story'] == kept
    # The show was never offered, and the Loft was never even opened.
    expect(page.locator('#page-show')).to_have_attribute('data-offered', 'false')
    expect(page.locator('#loft')).to_have_count(0)
    expect(page.locator('#page-celebrate')).to_be_visible()
    expect(page.locator('#page-celebrate')).to_have_text('Celebrate')
    expect(page.locator('#page-offers')).to_contain_text('The gathering is ready!')
    expect(page.locator('#page-ledger')).to_be_hidden()
    expect(page.locator('#page-letter')).to_be_hidden()
    return kept


def celebrate_and_leave(page, kept):
    page.locator('#page-celebrate').tap()
    expect(page.locator('#celebration')).to_be_visible()
    kept['celebrated'] = True
    assert row(page)['progress']['story'] == kept
    # The film is offered, not started. Leave before it ever plays.
    video = page.locator('#celebration video')
    expect(video).to_have_js_property('paused', True)
    assert video.evaluate('v => v.currentTime') == 0
    page.locator('#celebration-close').tap()
    expect(page.locator('#celebration')).to_have_count(0)
    expect(page.locator('#page-celebrate')).to_be_focused()
    assert row(page)['progress']['story'] == kept
    ended(page)
    # A replay closed with Escape changes nothing either.
    page.locator('#page-celebrate').tap()
    expect(page.locator('#celebration video')).to_have_js_property('paused', True)
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_have_count(0)
    assert row(page)['progress']['story'] == kept


def ended(page):
    expect(page.locator('#page-celebrate')).to_have_text('Replay celebration')
    expect(page.locator('#page-offers')).to_have_text('The lanterns are still lit. Come back and play any time.')
    expect(page.locator('#page-ledger')).to_be_visible()
    expect(page.locator('#page-letter')).to_be_visible()


def second_page_and_letter(page, kept):
    before = first['records'](page)
    page.locator('#page-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    expect(page.locator('#celebration video')).to_have_count(0)
    expect(page.locator('#celebration tbody th')).to_have_count(7)
    page.locator('#celebration-close').tap()
    expect(page.locator('#page-ledger')).to_be_focused()
    page.locator('#page-letter').tap()
    expect(page.locator('#celebration-title')).to_have_text('A letter from Vadoalto')
    expect(page.locator('#celebration')).to_contain_text('To be continued…')
    page.locator('#celebration-close').tap()
    assert first['records'](page) == before
    assert row(page)['progress']['story'] == kept


def next_day(page, kept):
    """The farm keeps the ending without the show, and the show stays open to play."""
    first['close_story'](page)
    farm['reload_farm'](page, 'Sunflower')
    assert row(page)['progress']['story'] == kept
    first['open_story'](page)
    ended(page)
    second_page_and_letter(page, kept)
    # The first show is still there to try later, and looking does not offer it.
    page.locator('#page-show').tap()
    expect(page.locator('#loft')).to_be_visible()
    expect(page.locator('#loft-share')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#page-show')).to_be_focused()
    assert row(page)['progress']['story'] == kept
    first['close_story'](page)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768},
                                              service_workers='block')
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                farm['create'](page, 'Sunflower')
                kept = three_offers_without_show(page)
                celebrate_and_leave(page, kept)
                second_page_and_letter(page, kept)
                next_day(page, kept)
                # Independent of the steps above: what the farm must hold at the end.
                story = row(page)['progress']['story']
                assert {k: story.get(k) for k in ('market', 'garden', 'birthday', 'celebrated', 'show')} == {
                    'market': True, 'garden': 'both', 'birthday': True, 'celebrated': True, 'show': None}, story
                assert not errors, errors
                context.close()
                print('Act II: three offers without the show, celebrated, film never played, Page 2 and letter kept overnight passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
