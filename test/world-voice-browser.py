"""Tap real world Hear controls, decode bundled speech and revisit it offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']
reach = farm['reach']
tap = farm['tap']

# Observe real Web Audio without replacing decoding, buffers, output or playback.
# SpeechSynthesis alone is controlled so fallback never depends on the host OS.
PROBE = r"""(() => {
  const p = window.__voiceProbe = {
    starts: [], stops: [], spoken: [], cancels: 0, voices: [], fail: false, delay: false, pending: []
  };
  const ids = new WeakMap();
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    const b = this.buffer;
    let peak = 0;
    if (b) for (let c = 0; c < b.numberOfChannels; c++) {
      for (const sample of b.getChannelData(c)) peak = Math.max(peak, Math.abs(sample));
    }
    const id = p.starts.length;
    ids.set(this, id);
    p.starts.push({id, length: b?.length ?? 0, duration: b?.duration ?? 0, peak,
      channels: b?.numberOfChannels ?? 0, state: this.context.state});
    return start.apply(this, args);
  };
  const stop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.stop = function(...args) {
    p.stops.push(ids.get(this));
    return stop.apply(this, args);
  };
  const decode = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function(...args) {
    if (p.fail) return Promise.reject(new Error('Synthetic undecodable clip'));
    const actual = decode.apply(this, args);
    if (!p.delay) return actual;
    return actual.then(buffer => new Promise((resolve, reject) => {
      p.pending.push({resolve: () => resolve(buffer), reject: () => reject(new Error('Synthetic late decode failure'))});
    }));
  };
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: {
    getVoices: () => p.voices,
    cancel: () => { p.cancels++; },
    speak: utterance => p.spoken.push({text: utterance.text, name: utterance.voice?.name,
      local: utterance.voice?.localService, lang: utterance.voice?.lang}),
    addEventListener() {}, removeEventListener() {}
  }});
})();"""


def start_visit(page, origin):
    farm['begin'](page, origin)
    if page.locator('#farm-picker').is_visible():
        tap(page, 'Just explore')
    expect(page.locator('#farm-picker')).to_be_hidden()
    expect(page.locator('#mute-world')).to_be_visible()


def starts(page):
    return page.evaluate('__voiceProbe.starts.length')


def hear(page, selector):
    before = starts(page)
    expect(page.locator(selector)).to_be_visible()
    page.locator(selector).tap()
    page.wait_for_function('n => __voiceProbe.starts.length > n', arg=before)
    clip = page.evaluate('__voiceProbe.starts.at(-1)')
    assert clip['length'] > 1000 and clip['duration'] > .5 and clip['channels'] > 0, clip
    assert clip['peak'] > .001 and clip['state'] == 'running', clip
    return clip['id']


def stopped(page, source_id):
    page.wait_for_function('id => __voiceProbe.stops.includes(id)', arg=source_id)


def no_late_audio(page, count, spoken):
    # Let resolved/rejected decode promises and their playback continuations settle.
    page.wait_for_timeout(150)
    assert starts(page) == count
    assert page.evaluate('__voiceProbe.spoken.length') == spoken


def bundled_offline(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    context.add_init_script(PROBE)
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    start_visit(page, origin)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=20000)
    farm['create'](page, 'Sunflower')
    original = farm['get_farms'](page)
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    assert page.evaluate('speechSynthesis.getVoices().length') == 0
    reach(page, 264, 408, 'Talk to the neighbour')
    first = hear(page, '#hear-request')
    second = hear(page, '#hear-request')
    stopped(page, first)
    assert second != first
    tap(page, 'Close request')
    stopped(page, second)
    reach(page, 360, 408, 'Open the cauldron')
    page.locator('#cauldron-help summary').tap()
    helped = hear(page, '#hear-help')
    mute = page.locator('#cauldron-panel').get_by_role('button', name='Mute world sounds', exact=True)
    mute.tap()
    stopped(page, helped)
    muted_count = starts(page)
    page.locator('#hear-help').tap()
    no_late_audio(page, muted_count, 0)
    mute.tap()
    no_late_audio(page, muted_count, 0)
    helped = hear(page, '#hear-help')
    page.locator('#cauldron-help summary').tap()
    stopped(page, helped)
    page.locator('#cauldron-help summary').tap()
    helped = hear(page, '#hear-help')
    tap(page, 'Close cauldron')
    stopped(page, helped)
    assert farm['get_farms'](page) == original
    assert not errors, errors
    context.close()


def failures_and_stale_decode(browser, origin):
    context = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 1024, 'height': 768})
    context.add_init_script(PROBE)
    page = context.new_page()
    page.set_default_timeout(15000)
    start_visit(page, origin)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    original = farm['get_farms'](page)
    reach(page, 264, 408, 'Talk to the neighbour')
    page.evaluate("""() => {
      __voiceProbe.fail = true;
      __voiceProbe.voices = [
        {name: 'Synthetic remote English', lang: 'en-US', localService: false, default: true},
        {name: 'Synthetic local English', lang: 'en-GB', localService: true}
      ];
    }""")
    page.locator('#hear-request').tap()
    page.wait_for_function('__voiceProbe.spoken.length === 1')
    fallback = page.evaluate('__voiceProbe.spoken[0]')
    assert fallback['name'] == 'Synthetic local English' and fallback['local'], fallback
    assert 'two moon petals' in fallback['text'].lower() and 'half a jug' in fallback['text'].lower(), fallback
    assert starts(page) == 0
    page.evaluate('__voiceProbe.voices = []')
    page.locator('#hear-request').tap()
    status = page.locator('#voice-request-status')
    expect(status).to_be_visible()
    expect(status).not_to_be_empty()
    expect(page.locator('#barn-pictures')).to_be_visible()
    expect(page.locator('#hear-request')).to_be_enabled()
    # Retry after failure still reaches the real bundled samples.
    page.evaluate('__voiceProbe.fail = false')
    active = hear(page, '#hear-request')
    tap(page, 'Close request')
    stopped(page, active)

    # Hold a real help decode after decoding succeeds, then close its owning view.
    reach(page, 360, 408, 'Open the cauldron')
    page.locator('#cauldron-help summary').tap()
    page.evaluate('__voiceProbe.delay = true')
    page.locator('#hear-help').tap()
    page.wait_for_function('__voiceProbe.pending.length === 1')
    count = starts(page)
    spoken = page.evaluate('__voiceProbe.spoken.length')
    tap(page, 'Close cauldron')
    page.evaluate('__voiceProbe.pending.splice(0).forEach(item => item.resolve())')
    no_late_audio(page, count, spoken)

    # Reload clears any in-memory decoded-clip cache before the independent error case.
    farm['reload_farm'](page, 'Sunflower')
    page.evaluate('__voiceProbe.delay = true')
    count = starts(page)
    spoken = page.evaluate('__voiceProbe.spoken.length')
    # A superseded decode error must not start fallback after the request is closed.
    reach(page, 264, 408, 'Talk to the neighbour')
    page.locator('#hear-request').tap()
    page.wait_for_function('__voiceProbe.pending.length === 1')
    tap(page, 'Close request')
    page.evaluate("""() => {
      __voiceProbe.voices = [{name: 'Synthetic local English', lang: 'en-US', localService: true}];
      __voiceProbe.pending.splice(0).forEach(item => item.reject());
    }""")
    no_late_audio(page, count, spoken)
    assert farm['get_farms'](page) == original
    context.close()


def stir_during_hint(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    context.add_init_script(PROBE)
    page = context.new_page()
    page.set_default_timeout(15000)
    start_visit(page, origin)
    reach(page, 264, 408, 'Talk to the neighbour')
    tap(page, 'Close request')
    reach(page, 312, 312, 'Pick a moonpetal')
    reach(page, 456, 408, 'Pick an acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    reach(page, 360, 408, 'Open the cauldron')
    for label in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway', 'Pour'):
        tap(page, label)
    page.locator('#cauldron-help summary').tap()
    page.evaluate('__voiceProbe.delay = true')
    page.locator('#hear-help').tap()
    page.wait_for_function('__voiceProbe.pending.length === 1')
    count = starts(page)
    tap(page, 'Stir')
    expect(page.locator('#mix-done')).to_be_visible()
    expect(page.locator('#hear-help')).to_be_hidden()
    page.evaluate('__voiceProbe.pending.splice(0).forEach(item => item.resolve())')
    no_late_audio(page, count, 0)
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                stir_during_hint(browser, origin)
                bundled_offline(browser, origin)
                failures_and_stale_decode(browser, origin)
                print('World voices: real decoded speech offline, repeat, mute/close, local fallback, retry and stale decode cancellation passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
