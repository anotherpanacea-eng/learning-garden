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
voice = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))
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


def fits(page, box, nxt, name, line):
    """Each size, as two observations: first the line itself in view (screenshot), then
    the next action scrolled to, in the viewport, at least 44 px and the top element at its centre."""
    for size, (width, height) in SIZES.items():
        page.set_viewport_size({'width': width, 'height': height})
        assert box.evaluate('d => d.scrollWidth <= d.clientWidth + 1'), (name, size, 'sideways scroll')
        line.scroll_into_view_if_needed()
        expect(line).to_be_in_viewport()
        shot(page, f'{name}-{size}')
        if nxt is not None:
            button = nxt.first
            # Nearest-edge scrolling can leave a fractional pixel behind the dialog edge.
            button.evaluate("b => b.scrollIntoView({block: 'center', behavior: 'instant'})")
            expect(button).to_be_in_viewport(ratio=1)
            b = button.bounding_box()
            assert b and b['width'] >= 43.5 and b['height'] >= 43.5, (name, size, b)
            assert button.evaluate("""b => { const r = b.getBoundingClientRect();
                const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
                return top === b || b.contains(top); }"""), (name, size, 'next action is covered')
    page.set_viewport_size({'width': 390, 'height': 844})


def paris(page, reading):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#stop-talk').tap()
    line = page.locator('#stop-dialogue-text')
    expect(line).to_have_text(expected(reading, dialogue_short['paris.page_1'], catalog['paris.page_1']))
    fits(page, page.locator('#stop-chat'), page.locator('#stop-dialogue-next'), f'paris-page1-{reading}', line)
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
    fits(page, page.locator('#garden'), page.locator('#garden-plans button'), f'garden-spring-{reading}', page.locator('#garden-line'))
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
    fits(page, page.locator('#globe'), page.locator('#globe-cards button'), f'globe-humpback-{reading}', page.locator('#globe-line'))
    page.keyboard.press('Escape')


def storm_and_drying(page, reading):
    first['open_story'](page, from_map=True)
    copy = page.locator('#keeper-copy')
    storm = first_page['storm']['lines'][2]
    expect(copy).to_contain_text(expected(reading, first_page['atShort']['storm.lines.2'], storm))
    fits(page, page.locator('#keeper'), page.locator('#keeper-buttons button'), f'first-page-storm-{reading}', copy.locator('p').nth(2))
    first['story_action'](page, 'Morning at the farm')
    first['story_action'](page, 'Read the label')
    first['story_action'](page, 'Keep it safe')
    drying = first_page['drying']['lines'][0]
    expect(copy).to_contain_text(expected(reading, first_page['atShort']['drying.lines.0'], drying))
    fits(page, page.locator('#keeper'), page.locator('#keeper-buttons button'), f'first-page-drying-{reading}', copy.locator('p').first)
    first['close_story'](page)


def ferry_sign(page, reading):
    owl, fold = boxes['open_boxes'](page)
    boxes['click'](fold, 'The ferry sign')
    ferry = fold.get_by_role('region', name='The ferry sign')
    ferry.locator('.tb-feed').tap()
    boxes['click'](ferry, 'landing')
    boxes['click'](ferry, 'The word list')
    expect(ferry).to_contain_text('“planting”')
    expect(ferry).to_contain_text(expected(reading, 'It saw that ending most in farm sentences.',
                                          'This new sentence is about the ferry, so it guessed its most common ending'))
    fits(page, fold, ferry.get_by_role('button', name='The word list', exact=True), f'two-boxes-ferry-{reading}', ferry.get_by_text('The list has “landing”.'))
    page.keyboard.press('Escape')


def loft(page, reading):
    first['open_story'](page)
    page.locator('#page-show').tap()
    note = page.locator('#loft-sketch-note')
    expect(note).to_contain_text(expected(reading, 'check your order with Dot', 'look over your running order with Dot'))
    fits(page, page.locator('#loft'), page.locator('#loft-check'), f'loft-sketch-note-{reading}', note)
    page.locator('#loft-magpie').press('Enter')
    expect(page.locator('#loft-magpie')).to_have_attribute('aria-pressed', 'true')
    page.locator('#loft-goal-toggle').tap()
    page.locator('#loft-goals [data-goal-id="surprise-bow"]').tap()
    page.locator('#loft-check').tap()
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text(
        expected(reading, 'put Bow before Hat. Then the magpie ducks early', 'moving Bow ahead of Hat makes the magpie duck early'))
    fits(page, page.locator('#loft'), page.locator('#loft-check'), f'loft-magpie-clue-{reading}', page.locator('#loft-dot-note'))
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
    fits(page, page.locator('#act-six'), page.locator('#a6-routes'), f'act6-nuria-{reading}', nuria.locator('p').nth(1))
    page.locator('#a6-routes').tap()
    page.locator('#a6-full').tap()
    page.locator('#a6-warn').tap()
    expect(page.locator('#act-six')).to_contain_text(expected(reading, six_text['atShort']['rain.wall'], six_text['rain']['wall']))
    fits(page, page.locator('#act-six'), page.locator('#a6-journey'), f'act6-rain-wall-{reading}', page.locator('#act-six').get_by_text('The water climbs the new wall'))
    page.locator('#a6-journey').tap()
    page.locator('#a6-send').tap()
    page.locator('#a6-letter').tap()
    expect(page.locator('#a6-page6')).to_contain_text(expected(reading, six_text['atShort']['letter6.2'], six_text['letter6'][2]))
    fits(page, page.locator('#act-six'), page.locator('#a6-play'), f'act6-hollis-{reading}', page.locator('#a6-page6 p').nth(2))
    page.locator('#a6-play').tap()


def short_sound(browser, origin):
    """Storm and drying offline at Short. No device voice: Hear plays the recorded full
    telling, stops a playing tune, and says so. A device voice: Hear speaks the Short text."""
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    ctx.add_init_script(voice['PROBE'])
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    status = page.locator('#voice-keeper-status')
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    opening['seed'](page, {'0': {'reading': 'short'}, '1': {'reading': 'short'}})
    ctx.set_offline(True)
    storm_short = first_page['storm']['caption'] + ' ' + ' '.join(
        first_page['atShort']['storm.lines.2'] if i == 2 else line for i, line in enumerate(first_page['storm']['lines']))
    drying_short = ' '.join(
        first_page['atShort']['drying.lines.0'] if i == 0 else line for i, line in enumerate(first_page['drying']['lines']))

    # No local voice (the probe's default): recorded full telling on both pages.
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page, from_map=True)
    expect(page.locator('#keeper-copy')).to_contain_text(first_page['atShort']['storm.lines.2'])
    box = page.locator('#music-box')
    box.locator('summary').tap()
    tune = voice['hear'](page, '#music-box button:first-of-type')
    voice['hear'](page, '#keeper-hear')
    voice['stopped'](page, tune)
    expect(status).to_contain_text('full story')
    for action in ('Morning at the farm', 'Read the label', 'Keep it safe'):
        first['story_action'](page, action)
    expect(page.locator('#keeper-copy')).to_contain_text(first_page['atShort']['drying.lines.0'])
    voice['hear'](page, '#keeper-hear')
    expect(status).to_contain_text('full story')
    assert page.evaluate('__voiceProbe.spoken.length') == 0
    # Muted: the reader's own message stands, and nothing plays or is spoken.
    page.locator('#keeper-hear').tap()  # stop the recording first
    page.locator('#keeper-sound').tap()
    clips = voice['starts'](page)
    page.locator('#keeper-hear').tap()
    expect(status).to_have_text('Sound is off.')
    voice['no_late_audio'](page, clips, 0)
    expect(status).to_have_text('Sound is off.')
    page.locator('#keeper-sound').tap()
    # Mute while the recording is still loading: no notice afterwards, whether the decode
    # then finishes or fails, and no late audio.
    for settle in ('resolve', 'reject'):
        clips = voice['starts'](page)
        page.evaluate('() => { __voiceProbe.delay = true; __voiceProbe.pending.length = 0; }')
        page.locator('#keeper-hear').tap()
        page.wait_for_function('() => __voiceProbe.pending.length > 0')
        page.locator('#keeper-sound').tap()
        page.evaluate(f'() => {{ for (const p of __voiceProbe.pending.splice(0)) p.{settle}(); }}')
        voice['no_late_audio'](page, clips, 0)
        expect(status).not_to_contain_text('full story')
        page.evaluate('() => { __voiceProbe.delay = false; }')
        page.locator('#keeper-sound').tap()
    first['close_story'](page)

    # A local English voice: the Short text is spoken and no recording plays.
    farm['reload_farm'](page, 'Bee')
    page.evaluate("""() => { __voiceProbe.voices = [{name: 'Probe voice', voiceURI: 'probe', lang: 'en-US',
        localService: true, default: true}]; }""")
    first['open_story'](page, from_map=True)
    for page_text, actions in ((storm_short, ()), (drying_short, ('Morning at the farm', 'Read the label', 'Keep it safe'))):
        for action in actions:
            first['story_action'](page, action)
        clips = voice['starts'](page)
        said = page.evaluate('__voiceProbe.spoken.length')
        page.locator('#keeper-hear').tap()
        page.wait_for_function('n => __voiceProbe.spoken.length > n', arg=said)
        assert page.evaluate('__voiceProbe.spoken.at(-1).text') == page_text
        voice['no_late_audio'](page, clips, said + 1)
        expect(status).not_to_contain_text('full story')
    # A device voice may fail before speak(), at speak(), or later in the utterance.
    page.evaluate('''() => {
        const synth = speechSynthesis;
        const {speak, getVoices} = synth;
        __voiceProbe.restore = () => Object.assign(synth, {speak, getVoices});
    }''')
    for failure in (
        "speechSynthesis.speak = line => setTimeout(() => line.onerror({error: 'synthesis-failed'}))",
        "speechSynthesis.speak = () => { throw Error('cannot speak') }",
        "speechSynthesis.getVoices = () => { throw Error('no voice list') }",
    ):
        page.evaluate('() => { __voiceProbe.restore(); ' + failure + ' }')
        page.locator('#keeper-hear').tap()  # stop the previous reading
        voice['hear'](page, '#keeper-hear')
        expect(status).to_contain_text('full story')
    page.evaluate('() => { __voiceProbe.restore(); }')
    assert not errors, errors
    ctx.close()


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
                short_sound(browser, f'http://127.0.0.1:{server.server_port}')
                print('ok   Short storm and drying sound offline, with and without a device voice')
                print('Short reading versions shown in their scenes at Short and Full story passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    sys.exit(main())
