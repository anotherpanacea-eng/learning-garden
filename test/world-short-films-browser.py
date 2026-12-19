"""Watch the three optional shorts from their stops, including after an offline reload."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']
tap = farm['tap']
films = [
    ('Willowbank', 'Welcome Back, Neighbors', 34, 10, 'Still six.'),
    ('Paris archive', 'A Postcard Home', 32, 8, 'Below them is Paris.'),
    ('Bramble’s gate', 'Through the Ribbon Gate', 31, 10.5, 'Three rows of four.'),
]


def watch(page, case):
    stop, title, seconds, moment, phrase = case
    tap(page, 'Open valley map')
    tap(page, 'Travel to ' + stop)
    entry = page.locator('#short-watch')
    expect(entry).to_have_text(f'Watch {title} · 0:{seconds}')
    # Every visible activity must still have its own tappable space on a phone.
    assert page.locator('#local-stop button:visible').evaluate_all("""buttons => buttons.every(b => {
      const r = b.getBoundingClientRect();
      return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    })""")
    entry.tap()
    panel = page.get_by_role('dialog', name=title, exact=True)
    expect(panel).to_be_visible()
    page.wait_for_function("document.querySelector('#short-film video').currentTime > 0")
    assert panel.locator('video').evaluate('v => v.muted && v.playsInline && v.duration === ' + str(seconds))
    assert panel.evaluate('p => p.scrollWidth <= p.clientWidth')
    panel.get_by_role('button', name='Pause').tap()
    panel.locator('video').evaluate('(v,t) => v.currentTime = t', moment)
    expect(panel.locator('#short-line')).to_contain_text(phrase)
    panel.get_by_role('button', name='Turn sound on').tap()
    assert not panel.locator('video').evaluate('v => v.muted')
    panel.get_by_role('button', name='Play', exact=True).tap()
    panel.locator('summary').tap()
    expect(panel.locator('details')).to_contain_text(phrase)
    expect(panel.locator('video')).to_have_js_property('paused', True)
    panel.get_by_role('button', name='Back', exact=True).tap()
    expect(entry).to_be_focused()
    expect(page.locator('#short-film')).to_have_count(0)
    tap(page, 'Back to the path')


def run(browser, origin):
    page = browser.new_page(has_touch=True, viewport={'width': 320, 'height': 568})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    farm['begin'](page, origin)
    farm['explore'](page)
    for case in films:
        watch(page, case)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=65000)
    tap(page, 'Close grown-up panel')
    page.context.set_offline(True)
    page.reload()
    farm['explore'](page)
    page.set_viewport_size({'width': 568, 'height': 320})
    for case in films:
        watch(page, case)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    entry = page.locator('#short-watch')
    entry.press('Enter')
    page.keyboard.press('Escape')
    expect(entry).to_be_focused()
    expect(page.locator('#short-film')).to_have_count(0)
    assert not errors, errors
    page.context.close()

    # Losing the media must leave a complete story and a way back.
    page = browser.new_page(has_touch=True, service_workers='block')
    page.route('**/art/ribbon-gate.mp4', lambda route: route.abort())
    farm['begin'](page, origin)
    farm['explore'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Bramble’s gate')
    page.locator('#short-watch').tap()
    expect(page.locator('#short-film details p').last).to_be_visible()
    expect(page.locator('#short-film details')).to_contain_text('Three rows of four.')
    page.keyboard.press('Escape')
    expect(page.locator('#short-watch')).to_be_focused()
    page.context.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                run(browser, f'http://127.0.0.1:{server.server_port}')
                print('Three valley films passed online and offline.')
        finally:
            server.shutdown()
