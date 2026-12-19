"""The meeting sketch is a preview. Only the chosen plan belongs to the farm."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
farm, first, tap = opening['farm'], opening['story'], opening['tap']


def check(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', service_workers='block')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    farm['begin'](page, origin)
    farm['explore'](page)
    active = {'started': True, 'page': True, 'offers': ['account', 'gazette']}
    frozen = {**active, 'ended': True}
    cases = [{}, active, frozen, {**frozen, 'plan': 7}, {**frozen, 'plan': 'future'},
             {**active, 'plan': 7}, {**active, 'plan': 'future'}]
    opening['seed'](page, {str(i): {'acts': {'IV': state}} for i, state in enumerate(cases)})

    def find(name):
        return page.locator('#a4-' + name)

    for i, name in enumerate(['Sunflower', 'Bee', 'Snail', 'Frog', 'Moon', 'Owl', 'Sprig']):
        farm['reload_farm'](page, name)
        before = first['records'](page)
        tap(page, 'Open valley map')
        tap(page, 'Travel to Willowbank')
        find('open-meeting').tap()
        expect(find('keep-plan')).to_be_disabled()
        maps = set()
        for width, plan in [(320, 'wall'), (390, 'sponge'), (820, 'some-of-each')]:
            page.set_viewport_size({'width': width, 'height': 568 if width == 320 else 820})
            find('plan-' + plan).press('Space')
            expect(find('plan-' + plan)).to_have_attribute('aria-pressed', 'true')
            expect(find('plan-details')).to_contain_text('dragon')
            maps.add(find('meeting-map').inner_html())
            assert page.locator('#act-four').evaluate('d => d.scrollWidth <= d.clientWidth')
            assert page.locator('#a4-meeting button, #a4-meeting summary').evaluate_all(
                'items => items.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
        assert len(maps) == 3
        find('worry-2').tap()
        find('meeting-example').locator('summary').tap()
        expect(find('plan-some-of-each')).to_have_attribute('aria-pressed', 'true')
        assert first['records'](page) == before
        if i == 1:
            find('keep-plan').tap()
            expect(find('plan-status')).to_be_focused()
            expect(find('worry-2')).to_have_attribute('aria-pressed', 'true')
            expect(find('end')).to_be_enabled()
            find('plan-wall').tap()
            expect(find('end')).to_be_disabled()
            find('keep-plan').tap()
            assert first['row'](page, '1')['progress']['story']['acts']['IV'] == {**active, 'plan': 'wall'}
            find('close').tap()
            find('open-meeting').tap()
            expect(find('worry-none')).to_have_attribute('aria-pressed', 'true')
            expect(find('plan-wall')).to_have_attribute('aria-pressed', 'true')
            find('end').tap()
            expect(page.locator('#act-four')).to_contain_text('The map we changed')
            find('close').tap()
            find('open-meeting').tap()
            find('plan-sponge').tap()
            expect(find('keep-plan')).to_be_disabled()
            find('end').tap()
            expect(page.locator('#act-four')).to_contain_text('The town kept The Wall')
            assert first['row'](page, '1')['progress']['story']['acts']['IV'] == {**frozen, 'plan': 'wall'}
        else:
            expect(find('keep-plan')).to_be_disabled()
            expect(find('plan-status')).not_to_contain_text('undefined')
            if 'plan' in cases[i]:
                expect(find('plan-status')).to_contain_text('stays untouched')
            if cases[i].get('ended'):
                find('end').tap()
                expect(page.locator('#act-four')).to_contain_text('The map we changed')
            assert first['records'](page) == before
        assert not errors, errors
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            check(browser, f'http://127.0.0.1:{server.server_port}')
            print('Meeting passed. Three maps, temporary worry, revision, replay and protected older farms.')
