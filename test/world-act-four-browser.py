"""From Page 3 to a town plan. Synthetic farms, including unknown plans."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']


def investigate(page, chapter, offer=True):
    click = lambda sel: page.locator(sel).tap()
    click('#a4-visit-' + chapter)
    expect(page.locator('#a4-offer')).to_be_disabled()
    if chapter == 'account':
        for event in ('map', 'harvest', 'flood'):
            click('[data-page-event=' + event + ']')
        click('[data-ledger-year="36"]')
        click('[data-account-side=question]')
    elif chapter == 'orchard':
        click('#a4-rain')
    else:
        click('[data-a4-strip=boats]')
        click('[data-a4-strip=boards]')
        click('#a4-hang')
    expect(page.locator('#a4-offer')).to_be_enabled()
    click('#a4-offer' if offer else '#a4-back')


def play(page, origin):
    def click(sel):
        page.locator(sel).tap()

    def saved():
        expect(page.locator('#a4-save')).to_have_text('Farm saved.')

    def resume(name):
        saved()
        farm['reload_farm'](page, name)
        first['open_story'](page)
        click('#page-act4')

    def record(i):
        return first['row'](page, str(i))['progress']['story']['acts']['IV']

    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    for door in ['account', 'meeting']:
        tap(page, 'Open valley map')
        tap(page, 'Travel to Willowbank')
        click('#a4-open-' + door)
        if door == 'meeting':
            click('#a4-plan-sponge')
            expect(page.locator('#a4-keep-plan')).to_be_disabled()
        else:
            expect(page.locator('#a4-offer')).to_have_count(0)
        page.keyboard.press('Escape')
        expect(page.locator('#a4-open-' + door)).to_be_focused()
        first['back_to_path'](page)

    river = {'started': True, 'offers': ['market', 'route', 'letters'], 'ended': True, 'page': True}
    stories = {}
    for i, plan in enumerate([None, None, None, 'future', 7]):
        acts = {'III': river}
        if i:
            acts['IV'] = {'started': True, 'page': True}
            if plan is not None:
                acts['IV']['plan'] = plan
        stories[str(i)] = {'page': True, 'celebrated': True, 'acts': acts}
    opening['seed'](page, stories)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page)
    expect(page.locator('#page-act4')).to_have_count(0)
    click('#page-ways')
    page.locator('#act3-next').press('Enter')
    expect(page.locator('#a4-pin')).to_contain_text('Mostly the rain')
    for reading in ('longer', 'original', 'short'):
        click('#a4-read-' + reading)
        expect(page.locator('#a4-page-copy')).to_contain_text('Sponge')
    investigate(page, 'account')
    expect(page.locator('#a4-pin')).to_contain_text('Still my guess')
    click('#a4-visit-meeting')
    click('#a4-plan-sponge')
    click('#a4-worry-0')
    click('#a4-keep-plan')
    expect(page.locator('#a4-worry-0')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#a4-end')).to_be_disabled()
    click('#a4-back')
    investigate(page, 'orchard')
    click('#a4-visit-meeting')
    expect(page.locator('#a4-worry-none')).to_have_attribute('aria-pressed', 'true')
    for width, height in ((320, 568), (390, 844), (820, 1180)):
        page.set_viewport_size({'width': width, 'height': height})
        for plan in ('sponge', 'some-of-each', 'wall'):
            click('#a4-plan-' + plan)
            assert page.locator('#act-four').evaluate('el => el.scrollWidth <= el.clientWidth')
    click('#a4-keep-plan')
    click('#a4-end')
    expect(page.locator('#act-four')).to_contain_text('orchard keeper says')
    expect(page.get_by_role('img', name='The Wall. Keep the trees.')).to_be_visible()
    expect(page.locator('#a4-pin')).to_contain_text('changed my mind')
    saved()
    assert record(0).get('ended'), record(0)
    resume('Sunflower')
    click('#a4-visit-meeting')
    click('#a4-plan-sponge')
    expect(page.locator('#a4-keep-plan')).to_be_disabled()
    expect(page.locator('#a4-plan-status')).to_contain_text('The Wall')
    assert record(0)['plan'] == 'wall' and record(0)['ended']
    # Looking at another plan must never substitute its art for the saved one.
    click('#a4-end')
    expect(page.get_by_role('img', name='The Wall. Keep the trees.')).to_be_visible()
    expect(page.locator('.a4-signed-map')).to_contain_text('Orchard')
    click('#a4-back')
    investigate(page, 'gazette')
    saved()
    assert record(0)['ended'] and len(record(0)['offers']) == 3
    for i, name, chapter, plan in [(1, 'Bee', 'account', 'sponge'), (2, 'Snail', 'orchard', 'some-of-each')]:
        resume(name)
        investigate(page, chapter)
        investigate(page, 'gazette')
        if i == 2:
            resume(name)
            investigate(page, 'orchard', offer=False)
        click('#a4-visit-meeting')
        click('#a4-plan-' + plan)
        click('#a4-keep-plan')
        click('#a4-end')
        expect(page.locator('#act-four')).to_contain_text('Pip says' if i == 1 else 'librarian says')
        expect(page.locator('.a4-signed-map')).to_contain_text('Marsh' if i == 1 else 'Trees + reeds')
        if i == 1:
            # A later tray offer cannot change who spoke at the meeting.
            click('#a4-back')
            investigate(page, 'orchard')
            click('#a4-replay')
            expect(page.locator('#act-four')).to_contain_text('Pip says')
        resume(name)
        assert record(i)['ended'] and record(i)['plan'] == plan
    for i, name, value in [(3, 'Frog', 'future'), (4, 'Moon', 7)]:
        resume(name)
        investigate(page, 'account')
        click('#a4-visit-meeting')
        click('#a4-plan-wall')
        expect(page.locator('#a4-keep-plan')).to_be_disabled()
        resume(name)
        assert record(i)['plan'] == value and record(i)['offers'] == ['account']


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    opts = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **opts) as browser:
                ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                errors = []
                ctx.on('weberror', lambda event: errors.append(str(event.error)))
                p = ctx.new_page()
                p.set_default_timeout(10000)
                play(p, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
        finally:
            server.shutdown()
    print('Page 4, both trays, archive, all pairs, plan freeze, offline return and protected plans passed.')
