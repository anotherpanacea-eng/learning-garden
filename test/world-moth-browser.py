"""A lantern calls Wick; repairs stay available and walking never hands it over."""
import math
import os
from pathlib import Path
import re
import runpy
from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walk, tap = farm['walking'], farm['tap']


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    expect(page.locator('#wick-toggle')).to_be_hidden()
    expect(page.locator('#hear-guide')).to_be_visible()
    tap(page, 'Open valley map')
    tap(page, 'Blue')
    tap(page, 'Light the lantern')
    tap(page, 'Back to the path')
    toggle, go, bell = (page.locator('#wick-' + key) for key in ('toggle', 'go', 'bell'))
    expect(toggle).to_have_text('Repairs')
    expect(go).to_have_text('Walk to café')
    expect(bell).to_be_visible()
    expect(page.locator('#hear-guide')).to_be_hidden()
    expect(page.locator('#guide-line')).to_be_hidden()
    before = saved(page)
    assert before[0]['progress']['day'] == {'phase': 'hang', 'colour': 'blue'}

    toggle.tap()
    expect(toggle).to_have_text('Wick')
    expect(page.locator('#guide-line')).to_be_visible()
    expect(page.locator('#guide-line')).to_contain_text('barn')
    expect(page.locator('#hear-guide')).to_be_visible()
    expect(go).to_be_hidden()
    expect(bell).to_be_hidden()
    toggle.focus()
    page.keyboard.press('Enter')
    expect(toggle).to_have_text('Repairs')
    expect(page.locator('#hear-guide')).to_be_hidden()
    expect(page.locator('#guide-line')).to_be_hidden()
    expect(go).to_have_text('Walk to café')

    # All three distinct landings answer even with reduced motion. The last
    # answer replaces the previous one; no bell tap counts as saved progress.
    answer = page.locator('#wick-answer')
    for index, words in enumerate(('above', 'beside', 'on your hat')):
        if index == 1:
            bell.focus()
            page.keyboard.press('Enter')
        else:
            bell.tap()
        expect(answer).to_contain_text(words)
    assert saved(page) == before

    go.tap()
    expect(go).to_have_text('Stop')
    page.wait_for_function('() => window.__worldWalk().routeSteps > 1', timeout=30000)
    page.keyboard.down('ArrowLeft')
    page.wait_for_function('() => window.__worldWalk().routeSteps === 0', timeout=30000)
    page.keyboard.up('ArrowLeft')
    expect(go).to_have_text('Walk to café')
    expect(page.locator('#valley')).to_be_hidden()
    interrupted = walk['state'](page)['hero']
    assert math.hypot(interrupted['x'] - 1896, interrupted['y'] - 504) > 40
    assert saved(page) == before, 'manual steering cancels the trip without a save'

    # Resume from the actual interrupted feet. Finishing a route only offers
    # the place; a fresh press must open it, then a separate press hangs the light.
    go.focus()
    page.keyboard.press('Enter')
    page.wait_for_function('() => window.__worldWalk().routeSteps > 1', timeout=30000)
    page.wait_for_function('() => window.__worldWalk().routeSteps === 0', timeout=30000)
    arrived = walk['state'](page)['hero']
    assert math.hypot(arrived['x'] - 1896, arrived['y'] - 504) < 40
    expect(go).to_have_text('Open café')
    expect(page.locator('#valley')).to_be_hidden()
    assert saved(page) == before, 'arrival does not deliver or save the lantern'
    go.tap()
    expect(page.locator('#valley')).to_be_visible()
    expect(page.locator('#valley-title')).to_have_text('Willowbank')
    expect(page.get_by_role('button', name='Hang the lantern', exact=True)).to_be_visible()
    assert saved(page) == before
    tap(page, 'Hang the lantern')
    expect(page.locator('#day-text')).to_contain_text('blue')
    day = saved(page)[0]['progress']['day']
    assert day['phase'] == 'cloth' and day['lantern'] == 'blue' and not day.get('pennant')
    tap(page, 'Back to the path')
    expect(toggle).to_have_text('Repairs')
    expect(go).to_contain_text(re.compile('mill', re.I))
    expect(page.locator('#guide-line')).to_be_hidden()
    expect(page.locator('#hear-guide')).to_be_hidden()
    toggle.tap()
    expect(page.locator('#guide-line')).to_be_visible()
    expect(page.locator('#guide-line')).to_contain_text('barn')
    expect(page.locator('#hear-guide')).to_be_visible()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Wick: two guides, three still bell answers, interrupted/resumed walk, no travel writes, explicit café opening/handoff and onward mill guide passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
