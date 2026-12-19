"""Blank Pages stays a playground. Only an explicit binding ends Act V."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']
content = json.loads((Path(__file__).resolve().parents[1] / 'dist/world/content/act-five.json').read_text(encoding='utf-8'))
paths = {path['id']: path for path in content['paths']}
night = 'night-garden'


def fits(page):
    for width, height in ((820, 1180), (390, 844), (320, 568)):
        page.set_viewport_size({'width': width, 'height': height})
        assert page.locator('#act-five').evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('#act-five button:visible').evaluate_all(
            'xs => xs.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')


def visit(page, origin):
    dialog = page.locator('#act-five')

    def hit(selector):
        page.locator(selector).tap()

    def project(name):
        hit(f'[data-a5-path="{name}"]')
        expect(page.locator('#a5-title')).to_be_focused()
        expect(page.locator('#a5-small')).to_have_attribute('aria-pressed', 'false')

    def record(picture='0'):
        expect(page.locator('#a5-save')).to_have_text('Farm saved.')
        return first['row'](page, picture)['progress']['story']['acts']['V']

    def journal():
        first['open_story'](page)
        hit('#page-act5')
        expect(dialog).to_be_visible()

    def paris(invitations):
        before = farm['get_farms'](page)
        tap(page, 'Open valley map')
        tap(page, 'Travel to Paris archive')
        hit('#a5-open')
        for name in invitations:
            project(name)
            prop = page.locator(f'.a5-prop[data-prop="{name}"]')
            status = prop.get_by_role('status')
            image = prop.locator('svg[role=img]')
            old, drawing = status.inner_text(), image.inner_html()
            prop.locator('[data-a5-try]').first.press('Enter')
            expect(status).not_to_have_text(old)
            assert image.inner_html() != drawing
            if name == night:
                hit('[data-a5-try=next]')
                expect(status).to_contain_text('0 moths')
            expect(dialog.locator('#a5-made:visible, [data-a5-bind]:visible')).to_have_count(0)
            fits(page)
            hit('#a5-back')
        hit('#a5-close')
        first['back_to_path'](page)
        assert farm['get_farms'](page) == before

    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    paris(paths)

    # Two ideas ready for the meeting, a missing Page 5 and a portable
    # ending whose older choice codes were omitted in the copy.
    meeting = {'started': True, 'page': True, 'offers': ['account', 'orchard']}
    ended = {**meeting, 'plan': 'wall', 'ended': True}
    filtered = {'started': True, 'page': True, 'kept': night, 'ended': True,
                'path': night, 'projects': {night: {'made': True}}}
    opening['seed'](page, {
        '0': {'page': True, 'celebrated': True, 'acts': {'IV': meeting}},
        '1': {'page': True, 'celebrated': True, 'acts': {'IV': ended, 'V': {'started': True}}},
        '2': {'page': True, 'celebrated': True, 'acts': {'IV': ended, 'V': filtered}},
    })
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    paris([night])
    first['open_story'](page)
    expect(page.locator('#page-act5')).to_have_count(0)
    for selector in ('#page-act4', '#a4-visit-meeting', '#a4-plan-wall', '#a4-keep-plan', '#a4-end'):
        hit(selector)
    page.locator('#a4-next').press('Enter')
    expect(dialog).to_contain_text('For the next Keeper')
    blank = {'started': True, 'page': True}
    assert record() == blank
    fits(page)

    project(night)
    expected = {**blank, 'path': night}
    assert record() == expected
    before = first['records'](page)
    hit('#a5-small')
    expect(dialog).to_contain_text(paths[night]['small'])
    expect(dialog.locator('input,textarea,[contenteditable=true]')).to_have_count(0)
    expect(page.locator('#a5-made')).to_be_hidden()
    page.locator('#a5-ask').press('Enter')
    hit('[data-a5-try=next]')
    hit('[data-a5-try=next]')
    expect(dialog.locator('.a5-prop [role=status]')).to_contain_text('0 moths')
    assert record() == expected and first['records'](page) == before
    hit('#a5-made')
    expect(dialog).to_contain_text(paths[night]['show'])
    expected['projects'] = {night: {'made': True}}
    assert record() == expected
    hit('#a5-close')
    first['back_to_path'](page)
    for label in ('Open valley map', 'Travel to Farm', 'Blue', 'Light the lantern', 'Go to Willowbank',
                  'Hang the lantern', 'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    expect(page.locator('#morning-save')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Sunflower')
    journal()
    project(night)
    expect(dialog).to_contain_text(paths[night]['show'])
    expect(dialog.locator('.a5-prop [role=status]')).to_contain_text('Day 1')
    assert record() == expected
    hit('#a5-close')
    paris(['gazette'])

    # Switch without reloading. A single, deliberately small project is enough.
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    journal()
    assert record('1') == {'started': True}
    hit('#a5-recover')
    assert record('1') == blank
    project(night)
    for selector in ('#a5-small', '#a5-ask', '#a5-made', '#a5-change-kept', '[data-a5-limit=one-hedge]'):
        hit(selector)
    hit('[data-a5-bind=night-garden]')
    expect(page.locator('#a5-ending')).to_be_visible()
    expect(page.locator('#a5-season')).to_be_visible()
    assert record('1') == {**blank, 'kept': night, 'path': night, 'ended': True,
                           'projects': {night: {'made': True, 'change': 'kept', 'limit': 'one-hedge'}}}
    assert record() == expected
    hit('#a5-close')
    opening['choose'](page)
    farm['pick_farm'](page, 'Sunflower')
    journal()

    # Every response and every limit. Changing a limit preserves earlier paths.
    for name, path in paths.items():
        project(name)
        if name != night:
            hit('#a5-ask')
            hit('#a5-made')
        expect(dialog).to_contain_text(path['show'])
        hit('#a5-change-changed')
        assert record()['projects'][name]['change'] == 'changed'
        hit('#a5-change-kept')
        expected['path'] = name
        assert len(path['limits']) == 3
        for card in path['limits']:
            code = card['id']
            limit = page.locator(f'[data-a5-limit="{code}"]')
            expect(limit).to_contain_text(card['text'])
            limit.tap()
            expected['projects'][name] = {'made': True, 'change': 'kept', 'limit': code}
            assert record() == expected
        fits(page)
        hit('#a5-back')
    assert expected['path'] != night
    hit('[data-a5-bind=night-garden]')
    expect(page.locator('#a5-save')).to_have_text('Farm saved.')
    expect(page.locator('#a5-ending')).to_contain_text(paths[night]['limits'][-1]['text'])
    # The last active table was the Sponge. The illustrated binding follows the kept page.
    cover = page.locator('#a5-ending').get_by_role('img', name='Flowers beside a lantern')
    expect(cover).to_be_visible()
    fits(page)
    assert page.locator('#a5-season').inner_text() in content['seasons'].values()
    expected.update(ended=True, kept=night)
    assert record() == expected
    hit('#a5-close')
    farm['panel'](page)
    copy = json.loads(farm['download'](page, 'Save a copy'))
    assert copy['progress']['story']['acts']['V'] == expected
    tap(page, 'Close grown-up panel')

    frozen = first['records'](page)
    farm['reload_farm'](page, 'Sunflower')
    journal()
    expect(page.locator('#a5-ending')).to_be_visible()
    expect(page.locator('#a5-season')).to_be_hidden()
    expect(cover).to_be_visible()
    hit('#a5-back')
    expect(dialog.locator('[data-a5-bind]:enabled')).to_have_count(0)
    hit('#a5-replay')
    expect(page.locator('#a5-season')).to_be_hidden()
    hit('#a5-close')
    paris(['courier-route'])
    farm['reload_farm'](page, 'Snail')
    journal()
    expect(page.locator('#a5-ending')).to_contain_text('Your project is bound')
    expect(page.locator('#a5-season')).to_be_hidden()
    expect(page.locator('#a5-ending')).not_to_contain_text(paths[night]['title'])
    expect(page.locator('#a5-ending').get_by_role('img')).to_have_count(0)
    assert record('2') == filtered and first['records'](page) == frozen


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    opts = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **opts) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce')
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            visit(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
            print('Act V: six props, 18 limits, sleep, switching, recovery, copy and offline ending passed.')
