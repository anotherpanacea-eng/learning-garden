"""Short reading versions in their real scenes: Short shows the Short line, Full story
the full one, at phone and tablet sizes, with the next action still on screen."""
import json
import os
from pathlib import Path
import runpy
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']
six = runpy.run_path(str(Path(__file__).with_name('world-act-six-browser.py')))
boxes = runpy.run_path(str(Path(__file__).with_name('world-two-boxes-browser.py')))
OUT = Path(os.environ.get('SHORT_READING_SHOTS', '')) if os.environ.get('SHORT_READING_SHOTS') else None


def content(name):
    return json.loads((ROOT / 'dist/world/content' / name).read_text(encoding='utf-8'))


dialogue_short = content('dialogue/at-short.en.json')['lines']
catalog = content('strings.en.json')
first_page, six_text, globe, garden = (content(n) for n in ('first-page.json', 'act-six.json', 'globe.json', 'garden-book.json'))
SIZES = {'phone': (390, 844), 'tablet': (820, 1180)}
READINGS = {'short': 'Short', 'longer': 'Full'}


def expected(reading, short, full):
    return short if reading == 'short' else full


def shot(page, name):
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(OUT / f'{name}.png'))


def fits(page, box, nxt, name):
    """Each size: no sideways scroll, the line on screen, the next action reachable."""
    for size, (width, height) in SIZES.items():
        page.set_viewport_size({'width': width, 'height': height})
        assert box.evaluate('d => d.scrollWidth <= d.clientWidth + 1'), (name, size, 'sideways scroll')
        if nxt is not None:
            nxt.first.scroll_into_view_if_needed()
            expect(nxt.first).to_be_visible()
            b = nxt.first.bounding_box()
            assert b and b['width'] >= 43.5 and b['height'] >= 43.5, (name, size, b)
        shot(page, f'{name}-{size}')
    page.set_viewport_size({'width': 390, 'height': 844})


def paris(page, reading):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#stop-talk').tap()
    line = page.locator('#stop-dialogue-text')
    expect(line).to_have_text(expected(reading, dialogue_short['paris.page_1'], catalog['paris.page_1']))
    fits(page, page.locator('#stop-chat'), page.locator('#stop-dialogue-next'), f'paris-page1-{reading}')
    page.locator('#stop-dialogue-next').tap()
    expect(page.locator('#stop-chat')).to_be_hidden()


def garden_book(page, reading):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    page.locator('#garden-open').tap()
    expect(page.locator('#garden-picture')).to_be_visible()
    page.locator('#garden-seasons').get_by_role('button', name='Spring', exact=True).tap()
    spring = garden['spring']
    expect(page.locator('#garden-line')).to_have_text(expected(reading, spring['atShort']['caption'], spring['caption']))
    fits(page, page.locator('#garden'), page.locator('#garden-plans button'), f'garden-spring-{reading}')
    page.keyboard.press('Escape')


def globe_reply(page, reading):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    page.locator('#globe-open').tap()
    expect(page.locator('#globe-canvas')).to_be_visible()
    page.locator('#globe-cards [data-card="humpback"]').tap()
    page.locator('#globe-pins [data-pin="ocean"]').tap()
    reply = globe['replies']['humpback']['ocean']['text']
    expect(page.locator('#globe-line')).to_contain_text(expected(reading, globe['atShort']['replies.humpback.ocean.text'], reply))
    fits(page, page.locator('#globe'), page.locator('#globe-cards button'), f'globe-humpback-{reading}')
    page.keyboard.press('Escape')


def storm_and_drying(page, reading):
    first['open_story'](page, from_map=True)
    copy = page.locator('#keeper-copy')
    storm = first_page['storm']['lines'][2]
    expect(copy).to_contain_text(expected(reading, first_page['atShort']['storm.lines.2'], storm))
    fits(page, page.locator('#keeper'), page.locator('#keeper-buttons button'), f'first-page-storm-{reading}')
    first['story_action'](page, 'Morning at the farm')
    first['story_action'](page, 'Read the label')
    first['story_action'](page, 'Keep it safe')
    drying = first_page['drying']['lines'][0]
    expect(copy).to_contain_text(expected(reading, first_page['atShort']['drying.lines.0'], drying))
    fits(page, page.locator('#keeper'), page.locator('#keeper-buttons button'), f'first-page-drying-{reading}')
    first['close_story'](page)


def ferry_sign(page, reading):
    owl, fold = boxes['open_boxes'](page)
    boxes['click'](fold, 'The ferry sign')
    ferry = fold.get_by_role('region', name='The ferry sign')
    ferry.locator('.tb-feed').tap()
    boxes['click'](ferry, 'landing')
    boxes['click'](ferry, 'The word list')
    expect(ferry).to_contain_text('“planting”')
    short = 'So it guessed the ending it saw most'
    if reading == 'short':
        expect(ferry).to_contain_text(short)
    else:
        expect(ferry).not_to_contain_text(short)
    fits(page, fold, None, f'two-boxes-ferry-{reading}')
    page.keyboard.press('Escape')


def loft(page, reading):
    first['open_story'](page)
    page.locator('#page-show').tap()
    note = page.locator('#loft-sketch-note')
    expect(note).to_contain_text(expected(reading, 'check your order with Dot', 'look over your running order with Dot'))
    fits(page, page.locator('#loft'), page.locator('#loft-check'), f'loft-sketch-note-{reading}')
    page.locator('#loft-magpie').press('Enter')
    expect(page.locator('#loft-magpie')).to_have_attribute('aria-pressed', 'true')
    page.locator('#loft-goal-toggle').tap()
    page.locator('#loft-goals [data-goal-id="surprise-bow"]').tap()
    page.locator('#loft-check').tap()
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text(
        expected(reading, 'put Bow before Hat. The magpie ducks early', 'moving Bow ahead of Hat makes the magpie duck early'))
    fits(page, page.locator('#loft'), page.locator('#loft-check'), f'loft-magpie-clue-{reading}')
    page.keyboard.press('Escape')


def act_six(page, reading, picture):
    """Nuria's letter, the wall in the rain and Hollis's letter, in order."""
    farm['reload_farm'](page, picture)
    first['open_story'](page)
    # As in the Act VI suite: Act V's last page leads on to Act VI.
    page.locator('#page-act5').tap()
    page.locator('#a5-next').press('Enter')
    nuria = page.locator('#a6-nuria')
    expect(nuria).to_contain_text(expected(reading, six_text['atShort']['letter.1'], six_text['letter'][1]))
    fits(page, page.locator('#act-six'), page.locator('#a6-routes'), f'act6-nuria-{reading}')
    page.locator('#a6-routes').tap()
    page.locator('#a6-full').tap()
    page.locator('#a6-warn').tap()
    expect(page.locator('#act-six')).to_contain_text(expected(reading, six_text['atShort']['rain.wall'], six_text['rain']['wall']))
    fits(page, page.locator('#act-six'), page.locator('#a6-journey'), f'act6-rain-wall-{reading}')
    page.locator('#a6-journey').tap()
    page.locator('#a6-send').tap()
    page.locator('#a6-letter').tap()
    expect(page.locator('#a6-page6')).to_contain_text(expected(reading, six_text['atShort']['letter6.2'], six_text['letter6'][2]))
    fits(page, page.locator('#act-six'), page.locator('#a6-play'), f'act6-hollis-{reading}')
    page.locator('#a6-play').tap()


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    after_page = {'parcel': True, 'tables': 6, 'page': True, 'show': True}
    act6 = six['bound']('wall')
    # Seeds are keyed by picture number: 0 Sunflower, 1 Bee, 2 Snail, 3 Frog, 4 Moon, 5 Owl.
    opening['seed'](page, {
        '0': {'reading': 'short'}, '1': {'reading': 'longer'},
        '2': {**after_page, 'reading': 'short'}, '3': {**after_page, 'reading': 'longer'},
        '4': {**act6, 'reading': 'short'}, '5': {**act6, 'reading': 'longer'},
    })
    failures = []
    for reading, fresh, later, final in (('short', 'Sunflower', 'Snail', 'Moon'), ('longer', 'Bee', 'Frog', 'Owl')):
        for name, run, picture in (('first page', storm_and_drying, fresh), ('two boxes', ferry_sign, fresh),
                                   ('Paris', paris, later), ('garden', garden_book, later), ('globe', globe_reply, later), ('Loft', loft, later)):
            try:
                farm['reload_farm'](page, picture)
                run(page, reading)
                print(f'ok   {READINGS[reading]:5} {name}')
            except Exception as error:  # report every scene, then fail
                failures.append(f'{READINGS[reading]} {name}: {str(error).splitlines()[0][:300]}')
                print('FAIL', failures[-1])
        try:
            act_six(page, reading, final)
            print(f'ok   {READINGS[reading]:5} Act VI')
        except Exception as error:
            failures.append(f'{READINGS[reading]} Act VI: {str(error).splitlines()[0][:300]}')
            print('FAIL', failures[-1])
    assert not failures, failures


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.set_default_timeout(10000)
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Short reading versions shown in their scenes at Short and Full story passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    sys.exit(main())
