"""Ember’s second table uses only the puffs in sight, even after Help."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

counter = runpy.run_path(str(Path(__file__).with_name('world-counter-browser.py')))
farm, walking = counter['farm'], counter['walking']
tap, row = counter['tap'], counter['check_row']


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    for name in ('Open valley map', 'Travel to Willowbank', 'Serve Ember'):
        tap(page, name)
    get = page.locator
    spots = get('#counter-spots button')
    offer, tray = get('#ember-offer'), get('#ember-tray')
    oven, reply = get('#ember-oven'), get('#counter-reply')
    left, right = spots.nth(0), spots.nth(1)

    def serve(count, bites):
        tap(page, 'Scoop two')
        for i in range(count):
            spots.nth(i).tap()
        if bites == 3:
            tap(page, 'Scoop one')
            for i in range(count):
                spots.nth(i).tap()
        row(page, *([bites] * count))
        tap(page, 'Ring')
        expect(reply).to_have_attribute('data-result', 'served')

    def check(*counts):
        row(page, *counts[:-1])
        n = counts[-1]
        expect(tray).to_have_accessible_name(f'Ember’s tray, {n} puff' + ('' if n == 1 else 's'))
        expect(get('#ember-total')).to_have_text(f'{sum(counts)} in all')

    def ring(result):
        get('#ember-ring').tap()
        expect(reply).to_have_attribute('data-result', result)

    def buttons():
        return oven.locator('button').all_text_contents()

    serve(2, 2)
    expect(offer).to_be_hidden()
    tap(page, 'Next')
    serve(3, 2)
    expect(offer).to_be_visible()
    left.tap()
    expect(offer).to_be_hidden()
    tap(page, 'Take one back')
    left.tap()
    left.tap()
    tap(page, 'Ring')
    before = counter['saved'](page)
    faces = get('#counter-faces button')
    original = faces.evaluate_all('items => items.map(b => b.getAttribute("aria-label"))')
    tap(page, 'Help')
    expect(offer).to_be_hidden()
    tap(page, 'Back')
    offer.tap()
    check(2, 2, 2)
    expect(get('#counter-memory')).to_be_hidden()
    expect(get('#counter-compare')).to_be_hidden()
    expect(get('#counter-title')).to_have_text('3 puffs each')
    expect(get('#counter-directions')).to_contain_text('2 plates, 3 puffs on each plate. Move puffs from the tray')
    assert buttons() == ['We have enough', 'Light the oven']
    for w, h in [(820, 1180), (320, 568), (390, 844)]:
        page.set_viewport_size({'width': w, 'height': h})
        assert get('#counter').evaluate('e => e.scrollWidth <= e.clientWidth')
        assert get('#counter button:visible').evaluate_all(
            'buttons => buttons.every(b=>b.offsetHeight>=44 && b.offsetWidth>=44)')
    tap(page, 'Scoop two')
    tray.tap()
    old = reply.inner_text()
    tap(page, 'Help')
    expect(get('#ember-practice')).to_be_visible()
    page.keyboard.press('Escape')
    expect(get('#counter-help')).to_be_focused()
    expect(tray).to_have_attribute('aria-pressed', 'true')
    expect(reply).to_have_text(old)
    expect(oven).to_be_visible()
    check(2, 2, 2)
    tap(page, 'We have enough')
    left.tap()
    check(3, 2, 1)
    right.tap()
    check(3, 2, 1)  # double cannot split
    tray.press('Enter')
    right.press('Space')
    check(3, 3, 0)
    ring('served')
    expect(reply).not_to_contain_text('spare')
    tap(page, 'Share a puff')
    left.tap()
    right.tap()
    ring('uneven')
    old = reply.inner_text()
    tap(page, 'Help')
    tap(page, 'Back')
    expect(oven).to_be_hidden()
    expect(reply).to_have_text(old)
    tap(page, 'Leave it')
    row(page, 2, 2, 2)
    assert faces.evaluate_all('items => items.map(b => b.getAttribute("aria-label"))') == original
    expect(offer).to_be_focused()
    expect(reply).to_contain_text('Toasty!')
    offer.tap()
    get('#ember-bake').evaluate('b=>{b.click(); b.click()}')
    check(2, 2, 3)
    tap(page, 'Fill plates')
    check(3, 3, 1)
    ring('served')
    expect(reply).to_contain_text('A spare! “I know a dragon who’d like that.”')
    tray.tap()
    left.tap()
    ring('over')
    assert counter['saved'](page) == before
    for action in ['Ring', 'Fill plates', 'Scoop one']:
        tap(page, 'Leave it')
        offer.tap()
        check(2, 2, 2)
        tap(page, action)
        if action == 'Scoop one':
            expect(oven).to_be_visible()
            right.tap()
        expect(oven).to_be_hidden()
    tap(page, 'Next')
    serve(2, 3)
    expect(offer).to_be_hidden()
    tap(page, 'Next')
    serve(4, 3)
    before = counter['saved'](page)
    offer.tap()
    expect(get('#counter-title')).to_have_text('4 puffs each')
    tap(page, 'Help')
    tap(page, 'Back')
    assert buttons() == ['Light the oven', 'We have enough']
    check(3, 3, 3, 3)
    tray.tap()
    left.tap()
    tray.drag_to(right)
    tray.press('Space')
    spots.nth(2).press('Enter')
    check(4, 4, 4, 0)
    ring('served')
    left.drag_to(tray)
    check(3, 4, 4, 1)
    tray.drag_to(left)
    check(4, 4, 4, 0)
    for correction in ['pass', 'return', 'bake']:
        tap(page, 'Leave it')
        offer.tap()
        if correction == 'bake':
            tap(page, 'Light the oven')
        tap(page, 'Scoop two')
        left.tap()
        tap(page, 'Fill plates')
        ring('over' if correction == 'bake' else 'uneven')
        if correction == 'pass':
            left.drag_to(spots.nth(2))
        else:
            tap(page, 'Take one back')
            left.tap()
            if correction == 'return':
                tap(page, 'Fill plates')
        check(4, 4, 4, int(correction == 'bake'))
        ring('served')
    tap(page, 'Back to Willowbank')
    tap(page, 'Serve Ember')
    row(page, 0, 0)
    expect(tray).to_be_hidden()
    expect(offer).to_be_hidden()
    assert counter['saved'](page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, service_workers='block', viewport={'width': 390, 'height': 844})
                page.set_default_timeout(10000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Both of Ember’s table puzzles passed without changing the saved supper.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
