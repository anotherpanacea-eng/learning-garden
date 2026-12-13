"""Answer Rabbit, wake both frogs and keep the same crossing before morning."""
import os
from pathlib import Path
import re
import runpy
from playwright.sync_api import expect, sync_playwright

morning = runpy.run_path(str(Path(__file__).with_name('world-morning-browser.py')))
farm, walk, tap = morning['farm'], morning['walking'], morning['tap']
rows = morning['rows']


def picture(page):
    # Compare canvas pixels, not screen coordinates: the picture picker can
    # move a panel on a phone without changing Rabbit's position in the painting.
    page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
    return page.locator('#evening canvas').evaluate('canvas => canvas.toDataURL()')


def message(page, words):
    expect(page.locator('#river-message')).to_contain_text(re.compile(words, re.I))


def send(page, signal, keyboard=False):
    button = page.get_by_role('button', name=signal, exact=True)
    if keyboard:
        button.focus()
        page.keyboard.press('Enter')
    else:
        button.tap()


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    morning['make_day'](page)
    assert rows(page) == []
    message(page, 'lantern')
    expect(page.get_by_role('button', name='Sleep until morning', exact=True)).to_be_visible()
    expect(morning['keep_offer'](page)).to_be_visible()
    held = picture(page)
    assert picture(page) == held, 'the reduced-motion boat waits instead of rowing itself home'

    # Wrong flag answers the light request; wrong light answers the flag request.
    send(page, 'Wave')
    message(page, 'Frog')
    message(page, 'lantern')
    # Start at the lantern, cross the other sign and release away from the
    # picture. The next stroke is the same drag, this time dropped by Rabbit.
    rect = page.locator('#evening canvas').bounding_box()

    def point(x, y):
        page.mouse.move(rect['x'] + x * rect['width'] / 800, rect['y'] + y * rect['height'] / 400)

    for destination in [(810, 300), (70, 200)]:
        point(540, 165)
        page.mouse.down()
        point(435, 118)
        point(*destination)
        page.mouse.up()
        if destination[0] > 800:
            message(page, 'Frog waves')
            message(page, 'lantern')
    message(page, 'flag')
    send(page, 'Shine')
    message(page, 'Frog')
    message(page, 'flag')
    page.locator('#river-wave').focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    message(page, 'your turn')
    assert rows(page) == [], 'signals and frog interruptions do not keep a visit'

    # Both dismissal paths and a successful create retain the exact mid-call
    # frame and free choice. Creating owns this visit; it must not restart it.
    mid_call = picture(page)
    morning['cancelled_choices'](page)
    message(page, 'your turn')
    assert picture(page) == mid_call
    kept = morning['create_here'](page, 'Sunflower', 'Sleep until morning')
    message(page, 'your turn')
    assert picture(page) == mid_call
    assert kept['progress']['day'] == {'phase': 'dusk', 'lantern': 'blue', 'pennant': 'coral'}
    frozen = rows(page)

    send(page, 'Shine')
    message(page, 'Wick')
    lantern_end = picture(page)
    expect(page.get_by_role('button', name='Sail again', exact=True)).to_be_visible()
    assert picture(page) == lantern_end
    assert rows(page) == frozen

    # The first replay reverses the calls, then offers the other final reply.
    send(page, 'Sail again', keyboard=True)
    message(page, 'flag')
    send(page, 'Wave')
    message(page, 'lantern')
    send(page, 'Shine', keyboard=True)
    message(page, 'your turn')
    send(page, 'Wave')
    message(page, 'duck')
    duck_end = picture(page)
    assert duck_end != lantern_end, 'the duck procession and Wick lights have distinct final pictures'
    assert picture(page) == duck_end
    assert rows(page) == frozen
    send(page, 'Sail again')
    message(page, 'lantern')
    assert rows(page) == frozen, 'replay order is local play, not farm progress'

    # Sleep remains immediately usable before another call has been answered.
    tap(page, 'Sleep until morning')
    expect(page.get_by_role('button', name='Keep walking', exact=True)).to_be_visible()
    expect(page.locator('#evening')).to_be_hidden()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    assert rows(page)[0]['id'] == kept['id']
    assert rows(page)[0]['progress']['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}
    morning['sail_twice'](page, 'blue', 'coral')
    tap(page, 'Keep walking')
    expect(page.locator('#valley')).to_be_hidden()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, is_mobile=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                context.close()
                print('Evening: held boat, both frog replies, swapped calls, two finales, unchanged mid-call frame through cancel/Keep, no signal writes and immediate morning passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
