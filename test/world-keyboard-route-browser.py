"""One keyboard route: Keeper's Page, Story Loft and a nested example, reduced motion, sound off.

Temporary play runs beside a saved farm and must leave it alone.
"""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap = first['farm'], first['tap']

# Count tones started, so "sound off" means no oscillator ever starts.
TONES = '''window.__tones = 0;
const start = OscillatorNode.prototype.start;
OscillatorNode.prototype.start = function(...args) { window.__tones++; return start.apply(this, args); };'''


def repainted(page):
    page.evaluate('() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')


def still(page, selector):
    """Reduced motion paints the final frame at once: the canvas never changes afterwards."""
    canvas = page.locator(selector)
    before = canvas.evaluate('c => c.toDataURL()')
    page.wait_for_timeout(700)
    assert canvas.evaluate('c => c.toDataURL()') == before, selector


def returns_to(page, opener):
    expect(page.locator(opener)).to_be_focused()
    expect(page.locator(opener)).to_be_enabled()


def route(browser, origin):
    context = browser.new_context(has_touch=True, service_workers='block', reduced_motion='reduce',
                                  viewport={'width': 1024, 'height': 768})
    context.add_init_script(TONES)
    voice = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))
    context.add_init_script(voice['PROBE'])
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    saved = farm['get_farms'](page)
    assert len(saved) == 1

    # A temporary visit in the same browser.
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    mute = page.locator('#mute-world')
    mute.press('Enter')
    expect(mute).to_have_attribute('aria-pressed', 'true')

    # Keeper's Page by keyboard. Escape hands focus back to the story tag.
    first['back_to_path'](page)
    page.locator('#story-tag').press('Enter')
    expect(page.locator('#keeper-title')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#keeper')).not_to_be_visible()
    returns_to(page, '#story-tag')

    # Story Loft by keyboard.
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').press('Enter')
    expect(page.locator('#loft-title')).to_be_focused()
    page.locator('#loft-play').press('Enter')
    expect(page.locator('#loft-caption')).to_contain_text('Keep the joke or try a new order?')
    still(page, '#loft-stage canvas')

    # A nested example: Pip checks his change, two steps in, then Escape.
    page.locator('#loft-doors [data-door="1"]').press('Enter')
    page.locator('#loft-bun').press('Enter')
    expect(page.locator('#loft-buns-title')).to_be_focused()
    page.locator('#loft-bun-show').press('Enter')
    step = page.locator('#loft-bun-step-next')
    expect(step).to_be_focused()
    step.press('Enter')
    repainted(page)
    expect(step).to_be_focused()
    still(page, '#loft-bun-dish')
    page.keyboard.press('Escape')
    expect(page.locator('#loft')).to_have_count(0)
    returns_to(page, '#loft-open')

    # Reopening starts clean: no example or bun dish left over.
    page.locator('#loft-open').press('Enter')
    page.locator('#loft-doors [data-door="1"]').press('Enter')
    expect(page.locator('#loft-buns')).to_be_hidden()
    expect(page.locator('#loft-bun')).to_be_visible()
    page.keyboard.press('Escape')
    returns_to(page, '#loft-open')
    assert page.evaluate('() => window.__tones') == 0

    # The saved farm is untouched by the whole temporary visit.
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['walking']['start_opening'](page)
    assert farm['get_farms'](page) == saved
    expect(mute).to_have_attribute('aria-pressed', 'true')
    assert page.locator('[data-mute-world][aria-pressed=false]').count() == 0
    farm['explore'](page)
    page.locator('#hear-guide').press('Enter')
    expect(page.locator('#voice-guide-status')).to_have_text('Sound is off.')
    assert page.evaluate('!__tones && !__voiceProbe.starts.length && !__voiceProbe.spoken.length')
    mute.press('Enter')
    expect(mute).to_have_attribute('aria-pressed', 'false')
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    expect(mute).to_have_attribute('aria-pressed', 'false')
    assert farm['get_farms'](page) == saved
    # Safari may deny access to the tab preference. In-memory controls still work.
    page.add_init_script("""Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Unavailable', 'SecurityError'); }
    })""")
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    for state in ('true', 'false'):
        mute.press('Enter')
        expect(mute).to_have_attribute('aria-pressed', state)
    assert farm['get_farms'](page) == saved
    assert not errors, errors
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                route(browser, f'http://127.0.0.1:{server.server_port}')
                print('Keyboard route: Keeper’s Page, Loft and nested example with reduced motion, '
                      'sound off and a separate saved farm passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
