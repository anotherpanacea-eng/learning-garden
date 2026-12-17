"""Spec 675 (Bobbin's parcel): card-row mode, mode switch, Show me, pinning, farms, access and offline."""
import json
import os
from pathlib import Path
import re
import runpy
from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm, walking, tap, use = (parity[key] for key in ('farm', 'walking', 'tap', 'use'))


def seed_shop_farm(page, name):
    seed = json.dumps({'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'bag': {'petal': 2}, 'picked': [], 'potion': False, 'job': 'shopA',
        'places': {'barn': {'state': 'mended', 'colour': 2}, 'shopA': {'state': 'mended', 'colour': 3, 'business': 'toys'}},
    }}).encode()
    page.locator('#farm-file').set_input_files({'name': f'{name}.json', 'mimeType': 'application/json', 'buffer': seed})
    tap(page, f'Choose {name}')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')


def open_shop_box(page):
    use(page, 1656, 552, 'Visit the first shop')
    invitation = page.locator('#clockwork-open')
    expect(invitation).to_be_visible()
    invitation.tap()
    toy = page.locator('#clockwork')
    expect(toy).to_be_visible()
    return invitation, toy


def play(page, context, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)

    # 1. Temporary farm: Pin stays visit-only and never promises persistence across reload
    page.keyboard.press('Escape')
    expect(page.locator('#farm-panel')).to_be_hidden()
    invitation, toy = open_shop_box(page)
    tap(page, 'Lay the cards')
    directions = page.locator('#clockwork-status > span').last
    expect(page.locator('#clockwork-status')).to_contain_text('Pick up the parcel and take it to Bear.')
    expect(directions).to_have_text('Bobbin faces right. Parcel 1 step right. Bear 3 steps right.')
    assert directions.bounding_box()['height'] >= 16
    pin = page.locator('#clockwork-card-pin')
    expect(pin).to_have_attribute('aria-disabled', 'true')
    # Empty row -> Bobbin snoozes with card-mode line, Pin stays disabled
    page.locator('#clockwork-card-go').tap()
    expect(page.locator('#clockwork-status')).to_contain_text('Lay a card to wake him')
    expect(pin).to_have_attribute('aria-disabled', 'true')
    # Add 1 card, run -> Pin enables -> temp farm honest message
    page.locator('[data-add-card="forward"]').tap()
    expect(pin).to_have_attribute('aria-disabled', 'true')
    page.locator('#clockwork-card-go').tap()
    expect(pin).to_have_attribute('aria-disabled', 'false')
    pin.tap()
    expect(page.locator('#clockwork-status')).to_contain_text('for this visit')
    tap(page, 'Close toy')
    tap(page, 'Close request')

    # 2. Two saved farms: Farm A (Sunflower, picture '0') pins a non-delivering row; Farm B (Bee, picture '1') pins nothing
    farm['panel'](page)
    seed_shop_farm(page, 'Sunflower')
    farm['panel'](page)
    seed_shop_farm(page, 'Bee')
    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Sunflower')

    invitation, toy = open_shop_box(page)
    # Wind once, switch to card mode, verify rail drag disabled in card mode and wind kept
    toy.get_by_role('button', name='Wind', exact=True).tap()
    expect(page.locator('#clockwork-count')).to_have_text('1')
    tap(page, 'Lay the cards')
    track = page.locator('#clockwork-track').bounding_box()
    client = context.new_cdp_session(page)
    for event, pos in [('Start', .1), ('Move', .4), ('Move', .74), ('End', None)]:
        points = [] if pos is None else [{'x': track['x'] + pos * track['width'],
                                          'y': track['y'] + .7 * track['height']}]
        client.send('Input.dispatchTouchEvent', {'type': 'touch' + event, 'touchPoints': points})
    client.detach()
    tap(page, 'Wind the key')
    expect(page.locator('#clockwork-count')).to_have_text('1')

    # Switch back to card mode: build a row, test 8-card limit, reorder, take out, Show me, run & Pin
    tap(page, 'Lay the cards')
    for _ in range(8):
        page.locator('[data-add-card="forward"]').tap()
    expect(page.locator('#clockwork-cards-full')).to_be_visible()
    expect(page.locator('[data-add-card="forward"]')).to_have_attribute('aria-disabled', 'true')
    page.locator('#clockwork-card-clear').tap()
    expect(page.locator('#clockwork-cards-full')).to_be_hidden()

    # Build give, forward (non-delivering on round A) and test Move earlier / Show me preservation
    page.locator('[data-add-card="forward"]').tap()
    page.locator('[data-add-card="give"]').tap()
    page.locator('#clockwork-move-earlier').tap()
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards: 1 give, 2 forward')

    # Mode-aware Show me leaves player's row untouched (test exit at step 1 and step 2)
    help_btn = page.locator('#clockwork-help')
    help_btn.tap()
    expect(help_btn).to_have_text('Back to my cards')
    expect(page.locator('#clockwork-status')).to_contain_text('gave it before he got there')
    help_btn.tap()
    expect(help_btn).to_be_focused()
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards: 1 give, 2 forward')
    help_btn.tap()
    page.locator('#clockwork-card-demo-next').press('Enter')
    expect(help_btn).to_be_focused()
    expect(page.locator('#clockwork-status')).to_contain_text('Same cards. Different order.')
    help_btn.tap()
    expect(help_btn).to_be_focused()
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards: 1 give, 2 forward')

    # Reduced motion manual stepping: Next card announces step 1, final Next card includes BOTH final card outcome & settled summary + VISIBLE contrast line
    page.locator('#clockwork-card-go').tap()
    expect(page.locator('#clockwork-card-next')).to_be_visible()
    expect(page.locator('#clockwork-status')).to_contain_text('Card 1')
    page.locator('#clockwork-card-next').tap()
    visible_status = page.locator('#clockwork-status > span').first
    expect(visible_status).to_contain_text('Card 2')
    expect(visible_status).to_contain_text('clockwork with no computer inside')
    expect(pin).to_have_attribute('aria-disabled', 'false')

    # Returning from Help restores the current position, never the starting distances.
    help_btn.tap()
    help_btn.tap()
    expect(visible_status).to_contain_text('Card 2')
    expect(directions).to_have_text('Bobbin faces right. Parcel here. Bear 2 steps right.')

    # Editing disables Pin until Go is pressed again, and resets status to match reset picture
    page.locator('[data-add-card="turn"]').tap()
    expect(pin).to_have_attribute('aria-disabled', 'true')
    expect(visible_status).to_contain_text('Lay the cards')
    page.locator('#clockwork-take-out').tap()
    expect(pin).to_have_attribute('aria-disabled', 'true')
    # Animated run (no-preference): announces final state with no zero-based stop numbers
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#clockwork-card-go').tap()
    expect(pin).to_have_attribute('aria-disabled', 'false', timeout=10000)
    status_text = page.locator('#clockwork-status').inner_text()
    assert 'stop 0' not in status_text.lower() and 'stop 1' not in status_text.lower(), status_text
    page.emulate_media(reduced_motion='reduce')
    pin.tap()
    expect(page.locator('#clockwork-status')).to_contain_text('Pinned in the window!')

    # Another parcel cycles to Round B: single Turn card reports "2 steps from Bear" (never "past Bear")
    page.locator('#clockwork-card-another').tap()
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards: 1 give, 2 forward')
    page.locator('#clockwork-card-clear').tap()
    page.locator('[data-add-card="turn"]').tap()
    page.locator('#clockwork-card-go').tap()
    expect(visible_status).to_contain_text('Card 1')
    expect(visible_status).to_contain_text('2 steps from Bear')
    expect(directions).to_have_text('Bobbin faces left. Parcel on Bobbin’s back. Bear 2 steps left.')
    page.locator('#clockwork-card-another').tap()
    page.locator('#clockwork-card-another').tap()
    tap(page, 'Close toy')

    # Verify saved farm A ('0' Sunflower) holds story.cards and farm B ('1' Bee) does not
    farms_data = {f['picture']: f for f in farm['get_farms'](page)}
    assert farms_data['0']['progress']['story']['cards'] == ['give', 'forward']
    assert 'story' not in farms_data['1']['progress'] or 'cards' not in farms_data['1']['progress'].get('story', {})

    # 3. Offline reload: Farm A opens in wind mode unchanged, switching to cards pre-loads pinned row on round A
    context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    invitation, toy = open_shop_box(page)
    expect(toy.get_by_role('button', name='Wind', exact=True)).to_be_focused()
    tap(page, 'Lay the cards')
    expect(page.locator('#clockwork-status')).to_contain_text('still pinned up')
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards: 1 give, 2 forward')

    # Re-pinning with a winning row replaces cleanly (Round A: forward, pickup, forward, forward, give)
    page.locator('#clockwork-card-clear').tap()
    for code in ['forward', 'pickup', 'forward', 'forward', 'give']:
        page.locator(f'[data-add-card="{code}"]').tap()
    page.locator('#clockwork-card-go').tap()
    page.locator('#clockwork-card-all').tap()
    expect(toy).to_have_attribute('data-result', 'delivered')
    delivered_text = page.locator('#clockwork-status > span').first.inner_text()
    assert delivered_text.count('A duck parade!') == 1, f'duplicated delivery flourish: {delivered_text}'
    expect(directions).to_have_text('Bobbin faces right. Bear has the parcel. Bear here.')
    pin.tap()
    farms_data = {f['picture']: f for f in farm['get_farms'](page)}
    assert farms_data['0']['progress']['story']['cards'] == ['forward', 'pickup', 'forward', 'forward', 'give']

    # 4. Responsive checks: 320 px portrait & short landscape with 44px controls and no overflow
    for vw, vh in [(320, 568), (568, 320)]:
        page.set_viewport_size({'width': vw, 'height': vh})
        overflow = page.evaluate('() => { const d = document.getElementById("clockwork"); return d.scrollWidth > d.clientWidth + 2; }')
        assert not overflow, f'clockwork dialog overflowed at {vw}x{vh}'
        min_h = page.evaluate('() => Math.min(...[...document.querySelectorAll("#clockwork-cards-panel button:not([hidden])")].map(b => b.getBoundingClientRect().height))')
        assert min_h >= 43.5, f'button height {min_h} < 44px at {vw}x{vh}'
    page.set_viewport_size({'width': 1024, 'height': 768})
    tap(page, 'Close toy')
    tap(page, 'Close request')

    # Farm B (Bee) opens offline with no pinned row
    farm['panel'](page)
    page.locator('#choose-farm').tap()
    farm['pick_farm'](page, 'Bee')
    invitation, toy = open_shop_box(page)
    tap(page, 'Lay the cards')
    expect(page.locator('#clockwork-row')).to_have_attribute('aria-label', 'Your cards')
    tap(page, 'Close toy')
    context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, context, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Clockwork cards browser journey: mode switch, rail drag lock, row edit, Show me, reduced motion, animated run, two farms + temp farm pinning, offline reload, 320px/landscape passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
