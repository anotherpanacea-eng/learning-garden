"""Ember’s second table uses only the puffs in sight, even after Help."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

counter = runpy.run_path(str(Path(__file__).with_name('world-counter-browser.py')))
book = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
PROBE = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE']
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


def serve_free(page, count, bites):
    spots = page.locator('#counter-spots button')
    for scoop in ('Scoop two', 'Scoop one')[:bites - 1]:
        tap(page, scoop)
        for i in range(count):
            spots.nth(i).tap()
    row(page, *([bites] * count))
    tap(page, 'Ring')
    expect(page.locator('#counter-reply')).to_have_attribute('data-result', 'served')


def puff_orders(page):
    """Ember’s order: card A then B with six puffs, beside the guided plate puzzle."""
    get = page.locator
    offer, puzzle, card = get('#ember-order-open'), get('#ember-order'), get('#ember-order-card')
    pile, plates = get('#ember-order-pile'), get('#ember-order-plates button')
    add, remove, bell = get('#ember-order-add'), get('#ember-order-remove'), get('#ember-order-ring')
    reply, demo, later = get('#ember-order-reply[role=status]'), get('#ember-order-demo'), get('#ember-order-next')
    spots = get('#counter-spots button')
    puffs = lambda n: f'{n} puff' + ('' if n == 1 else 's')

    def table(waiting, *counts):
        expect(pile).to_have_accessible_name(f'Pile, {puffs(waiting)}')
        expect(plates).to_have_count(len(counts))
        for i, n in enumerate(counts):
            expect(plates.nth(i)).to_have_accessible_name(f'Plate {i + 1}, {puffs(n)}')

    def move(source, target, times=1):
        for _ in range(times):
            source.tap()
            target.tap()

    def ring(result, words):
        bell.tap()
        expect(reply).to_have_attribute('data-result', result)
        expect(reply).to_have_text(words)  # on screen, so silence loses nothing

    def heard():
        get('#counter-hear').tap()
        return page.evaluate('__voiceProbe.spoken.at(-1).text')

    def show_me(*counts):
        get('#ember-order-show').tap()
        expect(demo).to_contain_text('8 puffs')
        names = demo.locator('li').evaluate_all('items => items.map(i => i.getAttribute("aria-label"))')
        assert names == [f'Plate {i + 1}, {puffs(n)}' for i, n in enumerate(counts)], names
        get('#ember-order-demo-close').tap()
        expect(demo).to_be_hidden()

    serve_free(page, 2, 2)
    expect(offer).to_be_hidden()
    tap(page, 'Next')
    serve_free(page, 3, 2)
    expect(offer).to_be_visible()
    expect(offer).to_have_accessible_name('Ember’s order')
    expect(get('#ember-offer')).to_be_visible()  # the guided puzzle stays beside it
    expect(puzzle).to_be_hidden()
    spots.nth(0).tap()  # any later edit hides the offer
    expect(offer).to_be_hidden()
    tap(page, 'Take one back')
    spots.nth(0).tap()
    spots.nth(0).tap()
    tap(page, 'Ring')
    before = counter['saved'](page)
    offer.tap()
    expect(card).to_have_text('Two each. How many plates?')
    table(6, 0)
    expect(later).to_be_hidden()
    said = heard()
    assert 'Two each. How many plates?' in said and not re.search(r'3|three', said, re.I), said
    ring('waiting', 'Some puffs are still waiting on the pile.')

    # A swapped plan stays as built until the player changes it.
    move(pile, plates.nth(0), 3)
    add.tap()
    move(pile, plates.nth(1), 3)
    ring('swapped', 'You gave more than two to a plate.')
    table(0, 3, 3)
    expect(later).to_be_hidden()
    move(plates.nth(0), plates.nth(1))
    ring('uneven', 'These plates don’t match. Plate 2 has more than plate 1.')
    expect(plates.nth(1)).to_have_attribute('data-fuller', 'true')
    expect(plates.nth(0)).not_to_have_attribute('data-fuller', 'true')
    table(0, 2, 4)

    old = reply.inner_text()
    tap(page, 'Help')
    expect(puzzle).to_be_hidden()
    row(page, 2, 0)
    tap(page, 'Move one')
    row(page, 1, 1)
    tap(page, 'Back')
    expect(get('#counter-go')).to_be_hidden()
    expect(card).to_have_text('Two each. How many plates?')
    table(0, 2, 4)
    expect(reply).to_have_text(old)
    for w, h in [(320, 568), (568, 320)]:
        page.set_viewport_size({'width': w, 'height': h})
        assert get('#counter').evaluate('e => e.scrollWidth <= e.clientWidth')
        expect(bell).to_be_in_viewport(ratio=1)
        assert puzzle.locator('button:visible').evaluate_all(
            'buttons => buttons.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
    page.set_viewport_size({'width': 390, 'height': 844})
    show_me(2, 2, 2, 2)
    table(0, 2, 4)

    # Correction: removing a plate returns its puffs, then Enter moves by keyboard.
    remove.tap()
    table(4, 2)
    add.tap()
    add.tap()
    move(pile, plates.nth(1), 2)
    for _ in range(2):
        pile.press('Enter')
        plates.nth(2).press('Enter')
    table(0, 2, 2, 2)
    assert 'Three plates. Two, two, two.' in heard()
    ring('served', 'Toasty!')
    for control in (add, remove, pile, plates.nth(0)):
        expect(control).to_be_disabled()

    later.tap()
    expect(card).to_have_text('Two guests. How many each?')
    expect(get('#counter-title')).to_have_text('6 puffs')
    expect(get('#order-sample')).to_be_hidden()
    table(6, 0)
    said = heard()
    assert 'Two guests. How many each?' in said and not re.search(r'3|three', said, re.I), said
    show_me(4, 4)
    add.tap()
    add.tap()
    for i in range(3):
        move(pile, plates.nth(i), 2)
    ring('swapped', 'There’s a plate with no guest.')
    table(0, 2, 2, 2)
    remove.tap()
    move(pile, plates.nth(0))
    move(pile, plates.nth(1))
    ring('served', 'Toasty!')
    both = get('#ember-order-tables figure')
    expect(both).to_have_count(2)
    expect(both.nth(0)).to_have_accessible_name('3 plates, 2 puffs each')
    expect(both.nth(1)).to_have_accessible_name('2 plates, 3 puffs each')
    expect(get('#ember-order-total')).to_have_text('6 puffs')

    # One spare from the existing oven, offered once, given once.
    oven = get('#ember-order-bake')
    oven.evaluate('b => { b.click(); b.click(); }')
    expect(oven).to_be_hidden()
    table(1, 3, 3)
    get('#ember-order-gift').get_by_role('button', name='Pip', exact=True).tap()
    thanks = get('#ember-order-thanks')
    expect(thanks).to_have_attribute('data-who', 'pip')
    expect(thanks).to_contain_text('puff')
    expect(thanks.locator('canvas')).to_be_visible()
    expect(get('#ember-order-gift')).to_be_hidden()
    expect(oven).to_be_hidden()
    table(0, 3, 3)

    get('#ember-order-close').tap()
    expect(puzzle).to_be_hidden()
    row(page, 2, 2, 2)
    expect(get('#counter-reply')).to_have_attribute('data-result', 'served')
    expect(offer).to_be_focused()
    expect(get('#counter-title')).to_have_text('2 puffs each')
    assert counter['saved'](page) == before
    offer.tap()  # closing discarded everything
    expect(card).to_have_text('Two each. How many plates?')
    table(6, 0)
    move(pile, plates.nth(0))
    tap(page, 'Next')  # Next leaves it behind too
    expect(puzzle).to_be_hidden()
    row(page, 0, 0)
    expect(offer).to_be_hidden()
    get('#counter-memory').tap()  # the locked Last table replay never offers it
    expect(spots).to_have_count(3)
    expect(offer).to_be_hidden()
    page.keyboard.press('Escape')
    row(page, 0, 0)
    serve_free(page, 2, 3)
    expect(offer).to_be_hidden()


def welcome_orders(page):
    """The welcome supper offers Ember’s order on tables 2 and 5 without moving Next or credit."""
    get = page.locator
    offer, puzzle, nxt, bell = get('#ember-order-open'), get('#ember-order'), get('#counter-next'), get('#counter-go')
    tap(page, 'Back to Willowbank')
    book['open_story'](page)
    book['story_action'](page, 'Welcome-back supper')
    book['story_action'](page, 'Serve supper')
    for number in range(1, 7):
        expect(puzzle).to_be_hidden()
        tap(page, 'Fill all plates')
        bell.tap()
        expect(get('#supper-tables [data-state=served]')).to_have_count(number)
        kept = counter['saved'](page)
        if number not in (2, 5):
            expect(offer).to_be_hidden()
        else:
            expect(nxt).to_be_focused()
            expect(puzzle).to_be_hidden()
            offer.tap()
            expect(bell).to_be_disabled()
            get('#ember-order-pile').tap()
            get('#ember-order-plates button').first.tap()
            if number == 2:
                get('#ember-order-close').tap()
                expect(puzzle).to_be_hidden()
                row(page, 2, 2, 2)
                expect(bell).to_be_disabled()
                for plate in get('#counter-spots button').all():
                    expect(plate).to_be_disabled()
                expect(nxt).to_be_visible()
        assert counter['saved'](page) == kept
        nxt.tap()  # on table 5 this leaves the open order behind
    assert book['row'](page)['progress']['story'] == {'tables': 6}
    expect(get('#keeper-buttons').get_by_role('button', name='Find the parcel', exact=True)).to_be_visible()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, service_workers='block', viewport={'width': 390, 'height': 844})
                page.add_init_script(PROBE + '''
                  window.__voiceProbe.voices = [
                    {name: 'Basic', lang: 'en-US', localService: true, default: true},
                    {name: 'Siri test', lang: 'en-US', localService: true}
                  ];
                ''')
                page.set_default_timeout(10000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                puff_orders(page)
                welcome_orders(page)
                assert not errors, errors
                print('Ember’s table puzzles and her order passed without changing the saved supper.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
