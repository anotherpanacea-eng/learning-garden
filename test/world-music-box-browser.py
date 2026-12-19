"""Listen from Story without moving the farm forward or carrying sound between visits."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

voice = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))
opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
story, farm = opening['story'], opening['farm']
wind = '#music-box button:first-of-type'
before = '#music-box button:last-of-type'


def visit(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
    ctx.add_init_script(voice['PROBE'])
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    box = page.locator('#music-box')

    def open_box(title, holes):
        story['open_story'](page)
        expect(box.locator('summary')).to_contain_text(title)
        box.locator('summary').tap()
        expect(box.locator('.missing')).to_have_count(holes)
        expect(page.locator(wind)).to_be_in_viewport(ratio=1)
        assert box.evaluate('b => b.scrollWidth <= b.clientWidth')

    def listen(selector, seconds):
        played = voice['hear'](page, selector)
        assert abs(page.evaluate('__voiceProbe.starts.at(-1).duration') - seconds) < .3
        expect(page.locator(selector)).to_have_text('Stop')
        return played

    voice['start_visit'](page, origin)
    open_box('Two missing pins', 2)
    expect(page.locator(before)).to_be_hidden()
    assert voice['starts'](page) == 0
    played = listen(wind, 21)
    page.locator('#keeper-sound').tap()
    voice['stopped'](page, played)
    page.locator(wind).tap()
    expect(box.get_by_role('status')).to_have_text('Sound is off.')
    assert voice['starts'](page) == 1
    page.locator('#keeper-sound').tap()
    page.evaluate('__voiceProbe.fail = true')
    page.locator(wind).tap()
    expect(box.get_by_role('status')).to_contain_text('Try again')
    assert not page.evaluate('__voiceProbe.spoken')
    page.evaluate('__voiceProbe.fail = false')
    played = listen(wind, 21)
    voice['hear'](page, '#keeper-hear')
    voice['stopped'](page, played)
    story['close_story'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['tap'](page, 'Close grown-up panel')
    opening['seed'](page, {
        '0': {'arrival': {'choice': 'letter'}},
        '1': {'page': True, 'celebrated': True, 'acts': {'V': {'started': True, 'ended': True}}},
    })
    saved = farm['get_farms'](page)
    ctx.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    open_box('One pin back', 1)
    played = listen(wind, 10.6)
    old = listen(before, 21)
    voice['stopped'](page, played)
    expect(box.locator('.missing')).to_have_count(2)
    box.locator('summary').tap()
    voice['stopped'](page, old)
    expect(box.locator('.missing')).to_have_count(1)
    story['close_story'](page)
    page.set_viewport_size({'width': 820, 'height': 1180})
    farm['reload_farm'](page, 'Bee')
    open_box('Home again', 0)
    played = listen(wind, 37.7)
    page.locator(wind).tap()
    voice['stopped'](page, played)
    page.evaluate('__voiceProbe.delay = true')
    page.locator(wind).tap()
    page.wait_for_function('__voiceProbe.pending.length === 1')
    story['close_story'](page)
    page.evaluate('__voiceProbe.pending.pop().resolve()')
    voice['no_late_audio'](page, 1, 0)
    assert farm['get_farms'](page) == saved
    assert not errors, errors
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with voice['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                visit(browser, f'http://127.0.0.1:{server.server_port}')
                print('Music box: offline farms, inheritance, repairs, audio interruption and retry passed.')
        finally:
            server.shutdown()
