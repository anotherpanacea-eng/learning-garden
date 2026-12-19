"""A muted walk at Bramble’s gate, with a pending ferry task and an offline return."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm = valley['farm']
tap = farm['tap']


def portable(page):
    farm['panel'](page)
    data = json.loads(farm['download'](page, 'Save a copy'))['progress']
    tap(page, 'Close grown-up panel')
    return data


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    old = {'format': 'learning-garden-world-farm', 'version': 1,
           'progress': {'day': {'phase': 'fly', 'lantern': 'blue', 'colour': 'coral'},
                        'bag': {'petal': 1, 'acorn': 2}, 'job': 'barn', 'story': {'bow': 'red'},
                        'mail': {'delivered': 'leaf', 'carried': 'shell'}}}
    valley['import_copy'](page, json.dumps(old).encode(), 'Sunflower')
    before = portable(page)
    assert before['story']['bow'] == 'red' and before['day']['phase'] == 'fly'
    assert before['mail']['carried'] == 'shell'
    saved = farm['get_farms'](page)
    page.locator('#mute-world').tap()
    tap(page, 'Open valley map')
    expect(page.locator('#ford-open')).to_be_hidden()
    tap(page, 'Travel to Bramble’s gate')
    hero = page.evaluate('() => window.__worldWalk().hero')
    flight = page.locator('#broom-mode').get_attribute('aria-pressed')
    enter = page.locator('#ford-open')
    dlg = page.locator('#high-ford')
    scene = dlg.locator('canvas')
    def check():
        expect(dlg.locator('#ford-note')).to_be_focused()
        assert dlg.evaluate('''d => d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1
          && [...d.querySelectorAll('button')].every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)''')
    def move(action):
        dlg.locator(f'[data-ford="{action}"]').press('Enter')
        check()
    enter.press('Enter')
    check()
    expect(scene).to_have_attribute('aria-label', 'Blue bow on the left. The long tail and notch point left.')
    move('right')
    move('back')
    move('left')
    move('right')
    expect(dlg.locator('[data-ford=cross]')).to_have_count(0)
    move('cairn')
    move('cross')
    expect(scene).to_have_attribute('aria-label', 'Boat on the near bank. Willow across the ford.')
    page.set_viewport_size({'width': 390, 'height': 844})
    move('return')
    expect(dlg.locator('[data-ford=cairn]')).to_have_attribute('aria-pressed', 'true')
    dlg.locator('#ford-broom').tap()
    check()
    dlg.locator('#ford-broom').tap()
    move('cross')
    move('left')
    move('right')
    move('again')
    move('guide')
    move('guide')
    move('ribbon')
    move('cross')
    move('ferry')
    page.keyboard.press('Escape')
    expect(enter).to_be_focused()
    enter.tap()
    move('left')
    move('right')
    expect(dlg.locator('[data-ford=cross]')).to_have_count(0)
    dlg.locator('#ford-close').tap()
    expect(enter).to_be_focused()
    expect(page.locator('#valley-title')).to_have_text('Bramble’s gate')
    assert page.evaluate('() => window.__worldWalk().hero') == hero
    assert page.locator('#broom-mode').get_attribute('aria-pressed') == flight
    tap(page, 'Back to the path')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    assert portable(page) == before
    assert farm['get_farms'](page) == saved
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    tap(page, 'Open valley map')
    tap(page, 'Travel to Bramble’s gate')
    enter.tap()
    move('left')
    move('right')
    move('guide')
    move('cross')
    dlg.locator('#ford-close').tap()
    tap(page, 'Go to Lake ferry')
    expect(page.locator('#valley-title')).to_have_text('Lake ferry')
    expect(enter).to_be_hidden()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
                page = context.new_page()
                page.set_default_timeout(10000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, context, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('High Ford browser: muted 320 and 390 px, mirrored return, ferry, keyboard, temporary mark, unchanged farm and offline passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
