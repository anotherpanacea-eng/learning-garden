"""Exercise the score with real Web Audio, then return to six offline farms."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

voice = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))
opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
story, farm = opening['story'], opening['farm']

PROBE = voice['PROBE'] + r"""
(() => {
  const p = __voiceProbe;
  p.cues = [];
  const get = window.fetch;
  window.fetch = function(url, ...args) {
    if (String(url).includes('/music/')) p.cues.push(String(url).split('/').pop());
    return get.call(this, url, ...args);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    p.last = this;
    return start.apply(this, args);
  };
})();
"""


def visit(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
    ctx.add_init_script(PROBE)
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    help_button = page.locator('#header-buttons summary[aria-label=Help]')
    toggle = page.locator('#header-buttons [data-score]')
    stick = page.locator('#thumbstick')

    def played(number, cue):
        page.wait_for_function('n => __voiceProbe.starts.length >= n', arg=number)
        event = page.evaluate('__voiceProbe.starts.at(-1)')
        assert event['state'] == 'running' and event['peak'] > .001, event
        assert event['id'] == number - 1
        assert page.evaluate('__voiceProbe.cues.at(-1)') == cue + '.mp3'
        assert page.evaluate('__voiceProbe.last.loop') == cue.endswith('Place')

    page.goto(origin + '/world/')
    welcome = page.locator('#welcome [data-score]')
    expect(welcome).not_to_be_checked()
    welcome.tap()
    page.locator('#welcome-explore').tap()
    expect(stick).to_be_visible()
    voice['no_late_audio'](page, 0, 0)
    stick.tap()
    played(1, '01-Theme')
    page.locator('#mute-world').tap()
    voice['stopped'](page, 0)
    page.locator('#mute-world').tap()
    voice['no_late_audio'](page, 1, 0)
    stick.tap()
    played(2, '01-Place')
    help_button.tap()
    expect(toggle).to_be_checked()
    expect(page.locator('#score-replay')).to_be_in_viewport(ratio=1)
    toggle.tap()
    voice['stopped'](page, 1)
    expect(page.locator('#score-replay')).to_be_hidden()
    toggle.tap()
    page.locator('#score-replay').tap()
    played(3, '01-Theme')
    story['open_story'](page)
    voice['stopped'](page, 2)
    story['close_story'](page)
    page.evaluate('__voiceProbe.delay = true')
    stick.tap()
    page.wait_for_function('__voiceProbe.pending.length === 1')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    farm['tap'](page, 'Close grown-up panel')
    page.evaluate('__voiceProbe.pending.pop().resolve()')
    voice['no_late_audio'](page, 3, 0)

    opening['seed'](page, {
        '0': {'parcel': True, 'tables': 6},
        '1': {'arrival': {'choice': 'mended'}},
        '2': {'parcel': True, 'tables': 6, 'page': True, 'garden': 'tea',
              'market': True, 'birthday': True, 'celebrated': True,
              'acts': {'III': {'started': True, 'offers': ['market', 'route', 'letters']}}},
        '3': {'acts': {'III': {'started': True, 'ended': True}}},
        '4': {'acts': {'IV': {'started': True, 'ended': True}}},
        '5': {'acts': {'V': {'started': True, 'ended': True}}},
    })
    saved = farm['get_farms'](page)
    ctx.set_offline(True)
    for act, picture in enumerate(['Sunflower', 'Bee', 'Snail', 'Frog', 'Moon', 'Owl'], 1):
        farm['reload_farm'](page, picture)
        voice['no_late_audio'](page, 0, 0)
        page.keyboard.press('ArrowRight')
        played(1, f'0{act}-Theme')
        # Exercise the real ended event without waiting for the entire piece.
        page.evaluate('__voiceProbe.last.stop()')
        played(2, f'0{act}-Place')
        story['open_story'](page)
        voice['stopped'](page, 1)
        story['close_story'](page)
        voice['no_late_audio'](page, 2, 0)
    assert farm['get_farms'](page) == saved
    # Page 1 advances the act. The result still gets the first act's music.
    farm['reload_farm'](page, 'Sunflower')
    story['open_story'](page)
    farm['tap'](page, 'Follow Dot')
    farm['tap'](page, 'Read the old map')
    played(1, '01-Moment')
    story['close_story'](page)
    voice['stopped'](page, 0)
    story['open_story'](page)
    voice['no_late_audio'](page, 1, 0)
    # Force a pending guide reading at send time. Keep the original boat chime
    # without starting another tune over the voice.
    farm['reload_farm'](page, 'Snail')
    story['open_story'](page)
    page.locator('#page-act3').tap()
    expect(page.locator('#act3-end-btn')).to_be_enabled()
    page.evaluate('''() => {
      const proto = BaseAudioContext.prototype;
      const create = proto.createOscillator;
      window.tones = [];
      proto.createOscillator = function() {
        const tone = create.call(this);
        const set = tone.frequency.setValueAtTime;
        tone.frequency.setValueAtTime = function(hz, time) {
          tones.push(hz);
          return set.call(this, hz, time);
        };
        return tone;
      };
      __voiceProbe.delay = true;
      document.querySelector('#hear-guide').click();
    }''')
    page.wait_for_function('__voiceProbe.pending.length > 0')
    page.locator('#act3-end-btn').tap()
    expect(page.locator('#act3-page3-btn')).to_be_visible()
    assert page.evaluate('tones.filter(x => x === 740).length') == 1
    assert not page.evaluate('__voiceProbe.cues')
    assert not errors, errors
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with voice['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                visit(browser, f'http://127.0.0.1:{server.server_port}')
                print('Chapter music, looping, controls, offline visits and delayed cancellation passed.')
        finally:
            server.shutdown()
