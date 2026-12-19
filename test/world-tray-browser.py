"""Look closely at Bramble's tray, stamp, hang the tag, offer a sign and see it again that visit (spec 676)."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

orchard = runpy.run_path(str(Path(__file__).with_name('world-orchard-browser.py')))
first, farm, walking, tap, row = orchard['first'], orchard['farm'], orchard['walking'], orchard['tap'], orchard['row']
status = '#tray-status'
REPLIES = {
    ('scale', 'story'): 'I am in a story', ('scale', 'real'): 'dragon in this story', ('scale', 'cant'): 'I’m a story dragon',
    ('tooth', 'real'): 'read the card', ('tooth', 'story'): 'a museum looks after it', ('tooth', 'cant'): 'Looking alone',
    ('stone', 'cant'): 'beside the museum tooth', ('stone', 'real'): 'Is it a tooth at all?', ('stone', 'story'): 'Is it a tooth at all?',
}


def ribbon_stall(page):
    orchard['open_market'](page)
    expect(page.locator('#tray-open')).to_be_hidden()
    page.locator('#market-ribbon').tap()
    expect(page.locator('#tray-open')).to_be_visible()


def open_tray(page):
    page.locator('#tray-open').tap()
    expect(page.locator('#tray')).to_be_visible()


def thing(page, name):
    page.locator(f'[data-thing="{name}"]').tap()
    expect(page.locator('#tray-photo')).to_be_visible()
    page.wait_for_function("() => { const i = document.querySelector('#tray-photo'); return i.complete && i.naturalWidth > 0; }")


def stamp(page, name, mark):
    thing(page, name)
    page.locator(f'#tray-stamps [data-stamp="{mark}"]').tap()
    expect(page.locator(status)).to_contain_text(REPLIES[name, mark])
    expect(page.locator(status)).not_to_contain_text(re.compile('wrong|correct', re.I))


def ribbon_purchase(page):
    orchard['coins'](page, [1, 1, 1, 1, 1])
    orchard['offer'](page, 'exact')


def replies_and_looks(page):
    expect(page.locator('#tray-sign')).to_contain_text('Dragon bones, 2¢')
    expect(page.locator(status)).to_contain_text('Is it a dragon bone? Have a close look.')
    for name, look, words in (('tooth', 'row', 'Tiny bumps run in a row.'), ('tooth', 'crack', 'A dark crack cuts across'),
                              ('scale', 'scorch', 'scorch mark'), ('stone', 'pits', 'Little pits')):
        thing(page, name)
        page.locator(f'[data-look="{look}"]').press('Enter')
        expect(page.locator(status)).to_contain_text(words)
    # Arrow keys move the glass on the frame, as at Lucie's desk.
    thing(page, 'tooth')
    page.locator('#tray-frame').focus()
    page.keyboard.press('ArrowRight')
    expect(page.locator('#tray-frame .book-glass')).to_be_visible()
    for (name, mark) in REPLIES:
        if name == 'stone':
            continue
        stamp(page, name, mark)
    expect(page.locator('#tray-card')).to_contain_text('Part of a T. rex tooth, found in Montana in the United States.')
    expect(page.locator('#tray-card > p')).not_to_contain_text(re.compile(r'\d'))  # the number lives in the grown-up note
    expect(page.locator('#tray-card details')).not_to_have_attribute('open', '')
    expect(page.locator('#tray-credit')).to_contain_text('CC0')
    # A stamp can change; the stone takes the player to the side-by-side every time.
    for mark in ('real', 'story', 'cant'):
        stamp(page, 'stone', mark)
        expect(page.locator('#tray-side')).to_be_visible()
        page.locator('#tray-side-done').tap()
    stamp(page, 'stone', 'cant')
    page.locator('[data-pair="edges"]').press('Enter')
    expect(page.locator(status)).to_contain_text('lovely stone for now')
    for frame in ('#tray-side-tooth', '#tray-side-stone'):
        expect(page.locator(frame + ' .book-glass')).to_be_visible()
    page.locator('#tray-side-done').tap()


def ribbon(page, keyboard_slots, expected):
    tag = page.locator('#tray-tag')
    expect(tag).to_be_visible()
    for _ in range(keyboard_slots):
        tag.press('ArrowRight')
        tag = page.locator('#tray-tag')
    page.locator('#tray-unroll').tap()
    expect(page.locator(status)).to_have_text('Bramble: “' + expected + '”')
    expect(page.locator('#tray-tags li').last.locator('#tray-tag')).to_be_visible()


def ribbon_both(page):
    expect(page.locator('#tray-ribbon')).to_be_visible()
    expect(page.locator('#tray-ribbon')).to_contain_text('Not to scale')
    ribbon(page, 3, 'Further. Much further. Long before any people.')  # beside the first people
    page.locator('#tray-leave').tap()
    expect(page.locator('#tray')).to_have_count(0)
    expect(page.locator('#tray-open')).to_be_focused()
    open_tray(page)
    expect(page.locator('[data-stamp][aria-pressed=true]')).to_have_count(0)
    thing(page, 'tooth')
    page.locator('#tray-read').tap()
    # By drag: hang the tag in the last slot, beyond all three folds.
    page.locator('#tray-tags').scroll_into_view_if_needed()
    page.locator('#tray-tag').drag_to(page.locator('#tray-tags li').last)
    expect(page.locator('#tray-tags li').last.locator('#tray-tag')).to_be_visible()
    page.locator('#tray-unroll').tap()
    expect(page.locator(status)).to_have_text('Bramble: “Yes, before any people. Now see how far back it really goes: way out there.”')
    expect(page.locator(status)).not_to_contain_text('Further')


def show_me(page):
    stamp(page, 'scale', 'story')
    before = page.locator('#tray').evaluate(
        't => [...t.querySelectorAll("[data-stamp]")].map(b => b.getAttribute("aria-pressed")).join() + "|" + t.querySelector("#tray-photo").src')
    page.locator('#tray-show').tap()
    text = page.locator('#tray-demo-text')
    expect(text).to_contain_text('A heron')
    page.wait_for_function("() => { const i = document.querySelector('#tray-demo-frame img'); return i.complete && i.naturalWidth === 768; }")
    page.locator('#tray-next').tap()
    expect(text).to_contain_text('dragon egg')
    page.locator('#tray-next').tap()
    expect(text).to_contain_text('find out who knows')
    shown = page.locator('#tray-demo-frame img')
    expect(shown).to_have_attribute('src', re.compile('museum-tooth'))
    expect(shown).to_have_attribute('alt', re.compile('^The museum card'))
    expect(text).not_to_contain_text('T. rex lived')
    page.locator('#tray-back').tap()
    expect(page.locator('#tray-demo')).to_be_hidden()
    expect(page.locator('#tray-show')).to_be_focused()
    after = page.locator('#tray').evaluate(
        't => [...t.querySelectorAll("[data-stamp]")].map(b => b.getAttribute("aria-pressed")).join() + "|" + t.querySelector("#tray-photo").src')
    assert before == after, 'Show me leaves the tray as it was'


def in_view(page, selector):
    box = page.locator(selector).bounding_box()
    height = page.viewport_size['height']
    assert box and box['y'] >= 0 and box['y'] + box['height'] <= height, (selector, box, height)


def phone_replies(page):
    # At 320 x 568 the reply appears by the controls just tapped, in the same single status line.
    page.set_viewport_size({'width': 320, 'height': 568})
    thing(page, 'scale')
    page.locator('#tray-stamps [data-stamp="story"]').tap()
    expect(page.locator(status)).to_contain_text(REPLIES['scale', 'story'])
    in_view(page, status)
    in_view(page, '#tray-stamps [data-stamp="story"]')
    thing(page, 'tooth')
    page.locator('#tray-read').tap()
    page.locator('#tray-unroll').tap()
    expect(page.locator(status)).to_contain_text('Bramble:')
    in_view(page, status)
    in_view(page, '#tray-tag')
    assert page.locator('[role=status]#tray-status').count() == 1


def sizes(page):
    for width, height in [(320, 568), (568, 320), (1024, 768)]:
        page.set_viewport_size({'width': width, 'height': height})
        tray = page.locator('#tray')
        assert tray.evaluate('t => t.scrollWidth <= t.clientWidth + 1'), (width, height)
        small = tray.locator('button:visible').evaluate_all(
            'bs => bs.filter(b => b.offsetHeight < 44 || b.offsetWidth < 44).map(b => b.textContent)')
        assert not small, small


def offer_sign(page, code, words):
    page.locator('#tray-signs-open').tap()
    page.locator(f'[data-sign="{code}"]').tap()
    expect(page.locator('#tray-sign')).to_have_text(words)


def returning(page):
    # Same visit: the sign hangs on the tray, Bramble reacts, and the Library's footprint waits.
    ribbon_stall(page)
    open_tray(page)
    expect(page.locator('#tray-sign')).to_have_text('Real tooth? Ask at the Library.')
    expect(page.locator(status)).to_contain_text('left another card')
    thing(page, 'footprint')
    expect(page.locator('#tray-stamps')).to_contain_text('What was left behind?')
    page.locator('[data-choice="did"]').tap()
    expect(page.locator(status)).to_contain_text('something an animal did')
    page.locator('[data-look="toes"]').tap()
    expect(page.locator(status)).to_contain_text('Three toes')
    expect(page.locator('#tray-credit')).to_contain_text('United States Geological Survey')
    orchard['close_market'](page)


def marsh(page, sign):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Old marsh')
    text = page.locator('#valley').inner_text()
    assert 'Look for the waterline in the reeds.' in text, text
    assert ('Bramble is looking for more stones by the bank.' in text) == sign, text
    if sign:
        assert text.index('Look for the waterline') < text.index('Bramble is looking'), 'the water text comes first'


def first_visit_tray(page):
    ribbon_stall(page)
    open_tray(page)
    expect(page.locator('#tray-sign')).to_contain_text('Dragon bones')
    expect(page.locator('[data-thing]')).to_have_count(3)
    orchard['close_market'](page)


def grown_up(page):
    first['back_to_path'](page)
    farm['panel'](page)


def switches(page):
    # Cancelling the farm picker keeps this visit's sign.
    grown_up(page)
    tap(page, 'Choose a farm')
    tap(page, 'Back to this visit')
    ribbon_stall(page)
    open_tray(page)
    expect(page.locator('#tray-sign')).to_have_text('Real tooth? Ask at the Library.')
    orchard['close_market'](page)
    # A new farm, without a reload, starts a new visit: no footprint and no marsh line.
    grown_up(page)
    tap(page, 'Choose a farm')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    marsh(page, False)
    first_visit_tray(page)
    # Straight from one saved farm to another.
    ribbon_stall(page)
    open_tray(page)
    offer_sign(page, 'ask-library', 'Real tooth? Ask at the Library.')
    orchard['close_market'](page)
    grown_up(page)
    tap(page, 'Choose a farm')
    farm['pick_farm'](page, 'Sunflower')
    marsh(page, False)
    first_visit_tray(page)


HOLD = """() => {
  const real = window.fetch;
  window.trayHeld = [];
  window.fetch = (url, ...rest) => String(url).includes('content/tray.json')
    ? new Promise((ok, fail) => window.trayHeld.push(good => good ? real(url, ...rest).then(ok, fail) : fail(new Error('held'))))
    : real(url, ...rest);
}"""


def late_open(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 390, 'height': 740})
    for case in ('double', 'switch', 'fail'):
        page = context.new_page()
        page.set_default_timeout(15000)
        farm['begin'](page, origin)
        farm['explore'](page)
        page.evaluate(HOLD)
        ribbon_stall(page)
        opener = page.locator('#tray-open')
        opener.tap()
        if case == 'double':
            opener.tap()
            page.evaluate('() => window.trayHeld.forEach(go => go(true))')
            expect(page.locator('#tray')).to_have_count(1)
        else:
            page.locator('#market-apples').tap()
            page.evaluate(f'() => window.trayHeld.forEach(go => go({str(case == "switch").lower()}))')
            page.wait_for_timeout(300)
            expect(page.locator('#tray')).to_have_count(0)
            expect(opener).to_be_hidden()
            expect(opener).to_have_text('Bramble’s curiosity tray')
        page.close()
    context.close()


def temporary(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 390, 'height': 740})
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    ribbon_stall(page)
    open_tray(page)
    offer_sign(page, 'lovely-stones', 'Lovely stones, 2¢. Dragon scales not for sale.')
    orchard['close_market'](page)
    ribbon_stall(page)
    open_tray(page)
    expect(page.locator('#tray-sign')).to_have_text('Lovely stones, 2¢. Dragon scales not for sale.')
    expect(page.locator(status)).to_contain_text('Ember stopped by')
    expect(page.locator('[data-thing="footprint"]')).to_have_count(0)
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    ribbon_stall(page)
    open_tray(page)
    expect(page.locator('#tray-sign')).to_contain_text('Dragon bones')
    context.close()


def sign_change(browser, origin):
    # A footprint offered by one sign stays usable after another sign goes up, until the player leaves.
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    farm['begin'](page, origin)
    farm['explore'](page)
    ribbon_stall(page)
    open_tray(page)
    offer_sign(page, 'ask-library', 'Real tooth? Ask at the Library.')
    page.locator('#tray-leave').tap()
    open_tray(page)
    offer_sign(page, 'lovely-stones', 'Lovely stones, 2¢. Dragon scales not for sale.')
    thing(page, 'footprint')
    expect(page.locator('#tray-stamps')).to_contain_text('What was left behind?')
    page.locator('[data-look="toes"]').tap()
    expect(page.locator(status)).to_contain_text('Three toes')
    page.locator('[data-choice="did"]').tap()
    expect(page.locator(status)).to_contain_text('something an animal did')
    page.locator('#tray-read').tap()
    expect(page.locator('#tray-card')).to_contain_text('Footprints in rock')
    page.locator('#tray-leave').tap()
    open_tray(page)
    expect(page.locator('[data-thing="footprint"]')).to_have_count(0)
    expect(page.locator('[data-thing]')).to_have_count(3)
    assert not errors, errors
    context.close()


HOLD_EGG = """() => {
  const real = HTMLImageElement.prototype.decode;
  window.eggHeld = [];
  HTMLImageElement.prototype.decode = function () {
    if (!this.src.includes('art/willowbank.png')) return real.call(this);
    return new Promise(go => window.eggHeld.push(go)).then(() => real.call(this));
  };
}"""


def late_egg(browser, origin):
    # The real willowbank.png decode finishes only after Show me is dismissed, or after the tray is closed and reopened.
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    for case in ('dismiss', 'close'):
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        farm['begin'](page, origin)
        farm['explore'](page)
        ribbon_stall(page)
        page.evaluate(HOLD_EGG)
        open_tray(page)
        glass = page.locator('#tray-demo .book-glass')
        page.locator('#tray-show').tap()
        page.wait_for_function('() => window.eggHeld.length > 0')
        if case == 'dismiss':
            page.locator('#tray-show').tap()
            expect(page.locator('#tray-demo')).to_be_hidden()
        else:
            page.locator('#tray-leave').tap()
            expect(page.locator('#tray')).to_have_count(0)
            open_tray(page)
        page.evaluate('() => window.eggHeld.splice(0).forEach(go => go())')
        page.wait_for_timeout(500)
        expect(glass).to_have_count(0)
        expect(page.locator('#tray-demo')).to_be_hidden()
        expect(page.locator('#tray-demo-text')).to_have_text('')
        page.locator('#tray-show').tap()
        expect(page.locator('#tray-demo-text')).to_contain_text('A heron')
        page.locator('#tray-next').tap()
        expect(page.locator('#tray-demo-text')).to_contain_text('dragon egg')
        page.wait_for_timeout(300)
        expect(glass).to_have_count(1)
        assert not errors, (case, errors)
        page.close()
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
                farm['create'](page, 'Sunflower')
                before = row(page)['progress']
                ribbon_stall(page)
                ribbon_purchase(page)
                page.locator('#market-sound').tap()  # sound off: every look and reply is still readable
                open_tray(page)
                replies_and_looks(page)
                ribbon_both(page)
                show_me(page)
                sizes(page)
                phone_replies(page)
                page.set_viewport_size({'width': 1024, 'height': 768})
                ribbon_purchase(page)  # the stall still works with the tray open
                offer_sign(page, 'ask-library', 'Real tooth? Ask at the Library.')
                page.locator('#market-sound').tap()
                orchard['close_market'](page)
                after = row(page)['progress']
                assert 'sign' not in str(after.get('story', {})), 'the sign is not saved'
                assert after.get('story') == before.get('story')
                returning(page)
                marsh(page, True)
                ribbon_stall(page)
                ribbon_purchase(page)
                orchard['close_market'](page)
                switches(page)
                # Offline reopen: the sign was for that visit only; the photographs come from the worker.
                context.set_offline(True)
                farm['reload_farm'](page, 'Sunflower')
                marsh(page, False)
                ribbon_stall(page)
                open_tray(page)
                expect(page.locator('#tray-sign')).to_contain_text('Dragon bones')
                thing(page, 'tooth')
                orchard['close_market'](page)
                assert not errors, errors
                context.close()
                temporary(browser, origin)
                late_open(browser, origin)
                sign_change(browser, origin)
                late_egg(browser, origin)
                print('Tray: looks with sound off, nine replies, side-by-side, both ribbon outcomes by key and drag, '
                      'Show me untouched with the museum card, 320 and wide with replies in view, delayed and stale openings, sign change mid-visit, late egg after dismiss and close, '
                      'farm switch without reload, unchanged stall, visit-only sign with footprint and marsh line, '
                      'offline reopen and temporary visit passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
