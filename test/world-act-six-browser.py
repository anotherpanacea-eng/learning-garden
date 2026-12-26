"""The exchange succeeds with no jobs. Only the farm's own choices survive the rain."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']
content = json.loads((Path(__file__).resolve().parents[1] / 'dist/world/content/act-six.json').read_text(encoding='utf-8'))
# Name, pin at the meeting, answer to Dot if the pin was absent.
cases = [
    ('Sunflower', 'wall', None),
    ('Bee', 'sponge', None),
    ('Snail', 'some-of-each', None),
    ('Frog', None, 'sponge'),
    ('Moon', None, 'plain'),
    ('Owl', 'future', None),
    ('Sprig', 7, None),
]
village = 'Willowbank, by Willow Brook. The Ways are open.'
# These farms keep the default reading, Short, so lines with a Short version show it.
short = content.get('atShort', {})
letter6 = [short.get(f'letter6.{i}', line) for i, line in enumerate(content['letter6'])]


def bound(plan, route=False):
    iv = {'started': True, 'ended': True, 'page': True}
    if plan is not None:
        iv['plan'] = plan
    v = {'started': True, 'page': True, 'ended': True, 'kept': 'night-garden', 'path': 'night-garden',
         'projects': {'night-garden': {'made': True, 'change': 'kept', 'limit': 'one-hedge'}}}
    iii = {'started': True, 'ended': True, 'page': True, 'offers': ['route'] if route else []}
    return {'page': True, 'celebrated': True, 'acts': {'III': iii, 'IV': iv, 'V': v}}


def play(page, origin):
    dialog = page.locator('#act-six')

    def hit(*selectors):
        for selector in selectors:
            page.locator(selector).tap()

    # A player should need more than "pick the middle one" across these three jobs.
    def position(selector):
        return page.locator(selector).evaluate("b => [...b.parentElement.querySelectorAll('button')].indexOf(b)")

    def fits():
        for width, height in ((820, 1180), (390, 844), (320, 568)):
            page.set_viewport_size({'width': width, 'height': height})
            assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth')
            assert dialog.locator('button:visible, summary:visible').evaluate_all(
                'xs => xs.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')

    def saved(i, vi, plan):
        expect(page.locator('#a6-save')).to_have_text('Farm saved.')
        expected = bound(plan, i == 1)
        expected['acts']['VI'] = vi
        actual = first['row'](page, str(i))['progress']['story']
        assert actual == expected, actual

    def begin():
        first['open_story'](page)
        expect(page.locator('#page-act6')).to_be_hidden()
        hit('#page-act5')
        page.locator('#a5-next').press('Enter')
        expect(page.locator('#a6-nuria')).to_be_visible()
        expect(page.locator('#a6-title')).to_be_focused()
        expect(page.locator('#a6-page6')).to_be_hidden()

    def resume(i):
        farm['reload_farm'](page, cases[i][0])
        first['open_story'](page)
        hit('#page-act6')

    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    # The last two meeting pins are present but unreadable to this release.
    opening['seed'](page, {str(i): bound(plan, i == 1) for i, (_, plan, _) in enumerate(cases)})
    page.context.set_offline(True)
    farm['reload_farm'](page, cases[1][0])
    begin()
    started = {'started': True}
    saved(1, started, 'sponge')
    before = first['records'](page)
    hit('#a6-sort summary', '#a6-good-apples-up')
    expect(page.locator('#a6-good-apples-up')).to_have_attribute('aria-pressed', 'true')
    fits()
    hit('#a6-routes')
    expect(page.locator('#a6-route-ribbon')).to_contain_text('route you offered')
    expect(page.locator('#a6-route-ribbon')).not_to_contain_text('you marked')
    hit('#a6-way-bridge-road', '#a6-hour-12', '#a6-hour-15', '#a6-later')
    expect(page.locator('#a6-hour-15')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#a6-way-bridge-road')).to_have_attribute('aria-pressed', 'true')
    fits()
    assert first['records'](page) == before
    hit('#a6-full')
    saved(1, {**started, 'plan': 'full'}, 'sponge')
    hit('#a6-review-routes', '#a6-small')
    small = {**started, 'plan': 'small'}
    saved(1, small, 'sponge')
    before = first['records'](page)
    hit('#a6-prep summary', '#a6-flour', '[data-start="5"]')
    expect(page.locator('#a6-sacks')).to_contain_text('attic')
    expect(page.locator('#a6-deadline')).to_contain_text('one whole hour')
    deadline = position('[data-start="5"]')
    hit('#a6-french summary', '[data-warning=wrongTime]')
    expect(page.locator('#a6-warning-note')).to_contain_text('this evening')
    hit('#a6-hear')
    warning = page.evaluate('window.spoken')
    assert 'Léon' in warning and 'Le ruisseau' not in warning and 'Ce soir' not in warning
    warning_position = position('[data-warning=correct]')
    hit('[data-warning=correct]')
    expect(page.locator('#a6-warning-note')).to_contain_text('tomorrow morning')
    fits()
    assert first['records'](page) == before
    hit('#a6-warn')
    warned = {**small, 'warned': True}
    saved(1, warned, 'sponge')
    expect(page.locator('#a6-water')).to_have_attribute('data-scene', 'sponge')
    before = first['records'](page)
    hit('#a6-journey', '#a6-pack summary', '[data-pack=apples]', '#a6-trace summary', '[data-trace=bridge]')
    expect(page.locator('#a6-box')).to_contain_text('Apples')
    expect(page.locator('#a6-trace-note')).to_contain_text('Vadoalto')
    assert {deadline, warning_position, position('[data-trace=bridge]')} == {0, 1, 2}
    fits()
    hit('#a6-close')
    assert first['records'](page) == before
    opening['choose'](page)
    farm['pick_farm'](page, cases[0][0])

    # On another farm in this tab, no jobs are pre-filled and the ribbon is absent.
    # Both sizes of exchange can finish without even opening a job.
    for i, (name, plan, choice) in enumerate(cases):
        if name == 'Bee':
            continue
        if i:
            farm['reload_farm'](page, name)
        begin()
        hit('#a6-routes')
        expect(page.locator('#a6-route-ribbon')).to_be_hidden()
        for selector in ('#a6-way-bridge-road', '#a6-hour-15'):
            expect(page.locator(selector)).to_have_attribute('aria-pressed', 'false')
        size = 'small' if i == 0 else 'full'
        hit('#a6-' + size, '#a6-warn')
        state = {**started, 'plan': size, 'warned': True}
        saved(i, state, plan)
        if plan is None:
            fits()
            before = first['records'](page)
            for option in ('sponge', 'wall', 'some-of-each', 'plain'):
                expect(page.locator('#a6-use-' + option)).to_be_enabled()
            hit('#a6-use-' + choice)
            if choice != 'plain':
                plan = choice
                saved(i, state, plan)
                resume(i)
                # A restored rain pin is permanent, even when the exchange size changes.
                hit('#a6-review-routes', '#a6-small')
                size = 'small'
                state = {**state, 'plan': size}
                saved(i, state, plan)
            else:
                assert first['records'](page) == before
        scene = plan if plan in ('wall', 'sponge', 'some-of-each') else 'plain'
        expect(page.locator('#a6-water')).to_have_attribute('data-scene', scene)
        expect(dialog.locator('[id^=a6-use-]:enabled')).to_have_count(0)
        expect(dialog).to_contain_text(short.get(f'rain.{scene}', content['rain'][scene]))
        if plan in ('future', 7):
            expect(dialog).to_contain_text('on a page this story')
        if not i:
            fits()
        hit('#a6-journey')
        expect(page.locator('#a6-agreement')).to_contain_text(
            'One Way each week' if size == 'small' else 'The weekly exchange begins')
        expect(page.locator('#a6-box')).to_have_text('The box is empty.')
        hit('#a6-send')
        state = {**state, 'journey': True}
        saved(i, state, plan)
        if choice == 'sponge':
            hit('#a6-review-routes', '#a6-full')
            state = {**state, 'plan': 'full'}
            saved(i, state, plan)
        expect(dialog).to_contain_text('Warned in time.')
        if not i:
            fits()
        expect(page.locator('#a6-page6')).to_be_hidden()
        page.locator('#a6-letter').press('Enter')
        state = {**state, 'ended': True, 'page': True}
        saved(i, state, plan)
        for line in letter6:
            expect(page.locator('#a6-page6')).to_contain_text(line)
        expect(dialog).to_contain_text(village)
        assert page.locator('#a6-season').inner_text() in content['seasons'].values()
        frozen = first['records'](page)
        if not i:
            fits()
            hit('#a6-hear-letter')
            assert ' '.join(page.evaluate('window.spoken').split()) == ' '.join(letter6)
            hit('#a6-keeper')
            expect(page.locator('#keeper')).to_contain_text(village)
        resume(i)
        expect(page.locator('#a6-page6')).to_be_visible()
        expect(page.locator('#a6-bridge').get_by_role('img', name='Blue, gold and red ribbons')).to_be_visible()
        hit('#a6-review-rain')
        expect(page.locator('#a6-water')).to_have_attribute('data-scene', scene)
        expect(dialog.locator('[id^=a6-use-]:enabled')).to_have_count(0)
        if not i:
            hit('#a6-again', '#a6-review-routes')
            expect(page.locator('#a6-way-bridge-road')).to_be_visible()
            expect(dialog.locator('#a6-full:enabled, #a6-small:enabled')).to_have_count(0)
        assert first['records'](page) == frozen
        saved(i, state, plan)
    # No one else's ending wrote a parcel or a Page 6 on Bee.
    resume(1)
    expect(page.locator('#a6-water')).to_have_attribute('data-scene', 'sponge')
    saved(1, warned, 'sponge')


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    opts = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **opts) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce')
            page.set_default_timeout(10000)
            page.add_init_script("""window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
              Object.defineProperty(window, 'speechSynthesis', {value: {
                getVoices: () => [{name:'Local',lang:'en',localService:true}],
                addEventListener:()=>{}, removeEventListener:()=>{}, speak:u=>window.spoken=u.text, cancel:()=>{}
              }});""")
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
            print('Act VI: both zero-job endings, four rain scenes, missing and unreadable pins, farm switching and offline replay passed.')
