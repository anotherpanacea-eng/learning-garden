"""Three optional Ink conversations. Use the real valley, offline, on a saved farm."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap = story['farm'], story['tap']


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['create'](page, 'Sunflower')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = story['row'](page)
    chat, talk = page.locator('#stop-chat'), page.locator('#stop-talk')
    line = chat.locator('#stop-dialogue-text')
    for stop, name, opening, reply, ending in [
        ('Bramble’s gate', 'Bramble', 'crimson ribbons', 'ribbon.choice.why', 'Never mind who'),
        ('Old marsh', 'Dot', 'ripples', 'marsh.choice.post', 'Willow Brook'),
        ('Paris archive', 'Lucie', 'ledger', 'paris.choice.where', '1910'),
    ]:
        story['back_to_path'](page)
        tap(page, 'Open valley map')
        tap(page, 'Travel to ' + stop)
        expect(talk).to_have_text('Talk to ' + name)
        talk.tap()
        expect(line).to_contain_text(opening)
        expect(chat.locator('#stop-dialogue-speaker')).to_have_text(name)
        expect(line).to_be_focused()
        page.keyboard.press('Escape')
        expect(talk).to_be_focused()
        talk.press('Enter')
        expect(line).to_contain_text(opening)
        line.press('Enter')
        expect(chat.locator('.dialogue-choices button')).to_have_count(2)
        for width, height in [(320, 568), (568, 320), (820, 1100)]:
            page.set_viewport_size({'width': width, 'height': height})
            assert chat.evaluate('d => d.scrollWidth <= d.clientWidth')
            assert chat.locator('button:visible').evaluate_all(
                'bs => bs.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)')
        chat.locator('[data-line-id="' + reply + '"]').tap()
        expect(line).to_contain_text(ending)
        chat.locator('#stop-dialogue-next').tap()
        expect(chat).to_be_hidden()
        expect(talk).to_be_focused()
        page.set_viewport_size({'width': 390, 'height': 760})
    assert story['row'](page) == before
    # Flush any stray in-memory dialogue changes with an unrelated save.
    story['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    page.locator('#seed-owl-open').tap()
    page.locator('#owl-pin').tap()
    page.keyboard.press('Escape')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Sunflower')
    saved = story['row'](page)['progress']
    assert saved == {**before['progress'], 'worldMarks': {'windowRule': True}}, saved

def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce',
                                        viewport={'width': 390, 'height': 760})
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.set_default_timeout(10000)
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Offline stop conversations and farm isolation passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
