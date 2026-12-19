"""Finish Act II without the first show and without the celebration film.

Spec 666 (as merged) ends Act II when the child chooses Celebrate after any three
of its four offers; spec 670 adds the first show in the Loft. No single chapter is
a gate: market, garden book and birthday are enough, a repeated offer is not a
new one, a film that cannot load leaves the transcript, Page 2 and the letter to
read, and the ending survives a reload with no show mark. Offering the show later
brings the magpie on return without replaying the ending.
"""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = first['farm'], first['tap'], first['row']
FILM = '**/assets/town-film-take2.mp4'
CAPTIONS = 8


def new_farm(browser, origin, block_film=False):
    # Service workers are blocked so a cached film can never hide a failed request.
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768},
                                  service_workers='block')
    errors, films = [], []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    context.on('request', lambda request: films.append(request.url) if request.url.endswith('.mp4') else None)
    if block_film:
        context.route(FILM, lambda route: route.abort())
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    first['parcel_first'](page)
    return context, page, errors, films


def locked(page, count):
    expect(page.locator('#page-celebrate')).to_be_hidden()
    expect(page.locator('#page-offers')).to_contain_text(f'So far you’ve offered {count}.')
    expect(page.locator('#page-ledger')).to_be_hidden()
    expect(page.locator('#page-letter')).to_be_hidden()


def three_offers(page, repeat=False):
    """Market, garden book and birthday. The show is never offered."""
    kept = row(page)['progress']['story']
    assert not {'market', 'garden', 'birthday', 'show', 'celebrated'} & kept.keys(), kept
    locked(page, 0)
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    kept['market'] = True
    assert row(page)['progress']['story'] == kept
    locked(page, 1)
    page.locator('#page-garden').tap()
    page.locator('#garden-plans [data-plan=both]').tap()
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    kept['garden'] = 'both'
    assert row(page)['progress']['story'] == kept
    locked(page, 2)
    if repeat:
        # A second garden plan replaces the first; it is still one place offered.
        page.locator('#page-garden').tap()
        page.locator('#garden-plans [data-plan=tea]').tap()
        expect(page.locator('#garden-share')).to_have_text('Replace my plan')
        page.locator('#garden-share').tap()
        page.locator('#garden-close').tap()
        kept['garden'] = 'tea'
        assert row(page)['progress']['story'] == kept
        # The market cannot be offered twice.
        page.locator('#page-market').tap()
        expect(page.locator('#market-share')).to_be_hidden()
        page.locator('#market-close').tap()
        locked(page, 2)
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()
    kept['birthday'] = True
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#page-show')).to_have_attribute('data-offered', 'false')
    expect(page.locator('#loft')).to_have_count(0)
    expect(page.locator('#page-celebrate')).to_be_visible()
    expect(page.locator('#page-celebrate')).to_have_text('Celebrate')
    expect(page.locator('#page-offers')).to_contain_text('The gathering is ready!')
    return kept


def celebrate(page, kept):
    page.locator('#page-celebrate').tap()
    expect(page.locator('#celebration')).to_be_visible()
    kept['celebrated'] = True
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#celebration video')).to_have_js_property('paused', True)


def ended(page):
    expect(page.locator('#page-celebrate')).to_have_text('Replay celebration')
    expect(page.locator('#page-offers')).to_have_text('The lanterns are still lit. Come back and play any time.')
    expect(page.locator('#page-ledger')).to_be_visible()
    expect(page.locator('#page-letter')).to_be_visible()


def leave_unplayed(page, kept, films):
    """The film is offered, never started. Leaving keeps the ending."""
    celebrate(page, kept)
    assert page.locator('#celebration video').evaluate('v => v.currentTime') == 0
    page.locator('#celebration-close').tap()
    expect(page.locator('#celebration')).to_have_count(0)
    expect(page.locator('#page-celebrate')).to_be_focused()
    ended(page)
    page.locator('#page-celebrate').tap()
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_have_count(0)
    assert row(page)['progress']['story'] == kept
    assert films == [], films


def film_fails(page, kept, films):
    """The film request really fails; everything the film carries is still readable."""
    celebrate(page, kept)
    page.locator('[data-town-watch]').tap()
    expect(page.locator('[data-town-status]')).to_have_text(
        'The film could not play here. You can read its transcript and continue the story.')
    assert films and all(url.endswith('/assets/town-film-take2.mp4') for url in films), films
    video = page.locator('#celebration video')
    expect(video).to_have_js_property('paused', True)
    assert video.evaluate('v => !v.currentSrc && v.readyState === 0')
    expect(page.locator('[data-town-play]')).to_be_disabled()
    page.locator('[data-town-transcript] summary').tap()
    expect(page.locator('[data-town-transcript] li')).to_have_count(CAPTIONS)
    expect(page.locator('[data-town-transcript] li').last).to_have_text(
        'There is more than one way to make a place your own.')
    read_pages(page, kept, inside=True)


def read_pages(page, kept, inside=False):
    before = first['records'](page)
    if inside:
        page.locator('#celebration-ledger').tap()
    else:
        page.locator('#page-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    expect(page.locator('#celebration video')).to_have_count(0)
    expect(page.locator('#celebration tbody th')).to_have_text(['4', '15', '27', '31', '34', '36', '38'])
    page.locator('#celebration-longer').tap()
    expect(page.locator('#celebration-reading')).to_contain_text('closer together')
    if inside:
        page.locator('#celebration-letter').tap()
    else:
        page.locator('#celebration-close').tap()
        expect(page.locator('#page-ledger')).to_be_focused()
        page.locator('#page-letter').tap()
    expect(page.locator('#celebration-title')).to_have_text('A letter from Vadoalto')
    expect(page.locator('#celebration video')).to_have_count(0)
    for line in ['Nuria', 'Upstream asked first', 'Act III · Go upstream with Nuria’s letter.']:
        expect(page.locator('#celebration')).to_contain_text(line)
    page.locator('#celebration-close').tap()
    expect(page.locator('#celebration')).to_have_count(0)
    # Reading never changes the farm's story or other records.
    assert first['records'](page) == before
    assert row(page)['progress']['story'] == kept


def after_reload(page, kept):
    """The ending stands with no show mark, and the Loft has no magpie yet."""
    first['close_story'](page)
    farm['reload_farm'](page, 'Sunflower')
    story = row(page)['progress']['story']
    assert story == kept and 'show' not in story, story
    first['open_story'](page)
    expect(page.locator('#celebration')).to_have_count(0)
    ended(page)
    expect(page.locator('#page-show')).to_have_attribute('data-offered', 'false')
    read_pages(page, kept)
    page.locator('#page-show').tap()
    expect(page.locator('#loft')).to_be_visible()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    expect(page.locator('#loft-invite')).to_have_text('Even a first try can go to the gathering.')
    expect(page.locator('#loft-share')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#page-show')).to_be_focused()
    assert row(page)['progress']['story'] == kept


def show_later(page, kept):
    """Offer the show after the ending. The magpie comes on return; the ending does not replay."""
    page.locator('#page-show').tap()
    page.locator('#loft-share').tap()
    kept['show'] = True
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#loft-invite')).to_have_text(
        '“Your show’s on the bill! Come back and see who wants Pip’s part.”')
    expect(page.locator('#loft-magpie')).to_be_hidden()
    page.locator('#loft-close').tap()
    expect(page.locator('#page-show')).to_be_focused()
    expect(page.locator('#celebration')).to_have_count(0)
    ended(page)
    page.locator('#page-show').tap()
    expect(page.locator('#loft-invite')).to_have_text(
        '“Your show’s on the bill,” says Dot. “Bramble’s magpie wants Pip’s part. Where should it bow?”')
    expect(page.locator('#loft-magpie')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_have_count(0)
    assert row(page)['progress']['story'] == kept
    first['close_story'](page)
    farm['reload_farm'](page, 'Sunflower')
    assert row(page)['progress']['story'] == kept
    first['open_story'](page)
    expect(page.locator('#celebration')).to_have_count(0)
    ended(page)
    page.locator('#page-show').tap()
    expect(page.locator('#loft-magpie')).to_be_visible()
    page.keyboard.press('Escape')
    first['close_story'](page)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                # 1. Two places plus a repeat stay locked; the third place unlocks.
                #    Leaving before the film plays still ends the act.
                context, page, errors, films = new_farm(browser, origin)
                kept = three_offers(page, repeat=True)
                leave_unplayed(page, kept, films)
                assert not errors, errors
                context.close()

                # 2. A fresh farm whose film request is refused.
                context, page, errors, films = new_farm(browser, origin, block_film=True)
                kept = three_offers(page)
                film_fails(page, kept, films)
                ended(page)
                after_reload(page, kept)
                show_later(page, kept)
                story = row(page)['progress']['story']
                assert {k: story.get(k) for k in ('market', 'garden', 'birthday', 'celebrated', 'show')} == {
                    'market': True, 'garden': 'both', 'birthday': True, 'celebrated': True, 'show': True}, story
                assert not errors, errors
                context.close()
                print('Celebration: repeat stays locked, third place unlocks, ending kept without the film or the show, '
                      'show offered later brings the magpie without replaying the ending passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
