"""Hear the changing guide and the parcel book without device speech."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

voice = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))
farm = voice['farm']
walking = voice['walking']
reach = voice['reach']
tap = voice['tap']


def count(page):
    return page.evaluate('__voiceProbe.starts.length')


def reading(page, selector, sources=1):
    before = count(page)
    expect(page.locator(selector)).to_be_visible()
    page.locator(selector).tap()
    page.wait_for_function('n => __voiceProbe.starts.length >= n', arg=before + sources)
    assert count(page) == before + sources
    clips = page.evaluate('(n) => __voiceProbe.starts.slice(n)', before)
    for clip in clips:
        assert clip['length'] > 1000 and clip['duration'] > .5, clip
        assert clip['peak'] > .001 and clip['state'] == 'running', clip
    return [clip['id'] for clip in clips]


def stopped(page, sources):
    for source in sources:
        voice['stopped'](page, source)


def silent_return(page, before):
    page.wait_for_timeout(150)
    assert count(page) == before
    assert page.evaluate('__voiceProbe.spoken.length') == 0


def journey(browser, origin):
    context = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 1024, 'height': 768})
    context.add_init_script(voice['PROBE'])
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    voice['start_visit'](page, origin)
    assert page.evaluate('speechSynthesis.getVoices().length') == 0
    farm['panel'](page)
    # Only the full parcel text matches the offline recording. The other
    # readings use device speech, which this rehearsal deliberately disables.
    tap(page, 'Keep this farm')
    tap(page, 'Choose Sunflower')
    tap(page, 'How I like to play')
    page.locator('#play-preferences input[value=longer]').check()
    tap(page, 'Done')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    baseline = farm['get_farms'](page)
    expect(page.locator('#guide')).to_have_attribute('data-step', 'first-visit')
    page.locator('#mute-world').tap()
    page.locator('#hear-guide').tap()
    expect(page.locator('#voice-guide-status')).to_have_text('Sound is off.')
    page.locator('#mute-world').tap()
    expect(page.locator('#voice-guide-status')).to_be_empty()
    silent_return(page, 0)
    first = reading(page, '#hear-guide')
    farm['panel'](page)
    stopped(page, first)
    tap(page, 'Close grown-up panel')
    silent_return(page, count(page))
    first = reading(page, '#hear-guide')
    reach(page, 264, 408, 'Talk to the neighbour')
    stopped(page, first)
    tap(page, 'Close request')
    expect(page.locator('#guide')).to_have_attribute('data-step', 'gather')
    # Barn lead plus two whole amount-and-noun phrases, without checking cue offsets.
    gathering = reading(page, '#hear-guide', sources=3)
    repeated = reading(page, '#hear-guide', sources=3)
    stopped(page, gathering)
    assert farm['get_farms'](page) == baseline
    reach(page, 312, 312, 'Pick a moonpetal')
    stopped(page, repeated)
    expect(page.locator('#bag-petal')).to_have_text('1')
    # Picking changes the quantity even when the destination stays the same.
    silent_return(page, count(page))
    changed = farm['get_farms'](page)
    assert changed != baseline
    # One moonpetal is now outstanding; still just lead, flower amount and acorn amount.
    page.evaluate('__voiceProbe.fail = true')
    page.locator('#hear-guide').press('Enter')
    status = page.locator('#voice-guide-status')
    expect(status).to_contain_text('One moon petal. One acorn.')
    expect(status).to_contain_text('Try Hear again.')
    page.evaluate('__voiceProbe.fail = false')
    gathering = reading(page, '#hear-guide', sources=3)
    expect(status).to_be_empty()
    page.locator('#story-tag').tap()
    expect(page.locator('#keeper-title')).to_be_visible()
    stopped(page, gathering)
    storm = reading(page, '#keeper-hear')
    page.locator('#keeper-buttons').get_by_role('button', name='Morning at the farm', exact=True).tap()
    stopped(page, storm)
    silent_return(page, count(page))
    expect(page.locator('#keeper-copy')).to_contain_text('Everything drips.')
    morning = reading(page, '#keeper-hear')
    repeat = reading(page, '#keeper-hear')
    stopped(page, morning)
    page.locator('#keeper-sound').tap()
    stopped(page, repeat)
    muted = count(page)
    page.locator('#keeper-hear').tap()
    expect(page.locator('#voice-keeper-status')).to_have_text('Sound is off.')
    silent_return(page, muted)
    page.locator('#keeper-sound').tap()
    expect(page.locator('#voice-keeper-status')).to_be_empty()
    silent_return(page, muted)
    morning = reading(page, '#keeper-hear')
    page.locator('#keeper-close').tap()
    stopped(page, morning)
    expect(page.locator('#keeper-title')).to_be_hidden()
    assert farm['get_farms'](page) == changed
    assert page.evaluate('__voiceProbe.spoken.length') == 0
    assert not errors, errors
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                journey(browser, origin)
                print('World narration: no-device-voice guide, changing quantities, book playback, repeat, mute, cancellation and unchanged saves passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
