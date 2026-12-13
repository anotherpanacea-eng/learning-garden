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


def touch_crossing(page):
    canvas = page.locator('#evening canvas')
    page.emulate_media(reduced_motion='no-preference')
    # A warm red hull, surrounded by blue water. Let the boat bob and the
    # light flicker, but distinguish staying offshore from rowing to the dock.
    def offshore():
        return canvas.evaluate("""c => {
          const px = c.getContext('2d').getImageData(60, 428, 140, 46).data;
          let hull = 0;
          for (let i = 0; i < px.length; i += 4) {
            if (px[i] > 125 && px[i] > px[i + 1] * 1.5 && px[i] > px[i + 2] * 1.5) hull++;
          }
          return hull > 200;
        }""")

    assert offshore()
    page.wait_for_timeout(5750)  # The automatic crossing used to finish in 5.4 seconds.
    assert offshore(), 'Rabbit must wait for a reply'
    client = page.context.new_cdp_session(page)
    rect = canvas.bounding_box()

    def touch(action, x=None, y=None):
        points = [] if x is None else [{'x': rect['x'] + x * rect['width'] / 800,
                                        'y': rect['y'] + y * rect['height'] / 400}]
        client.send('Input.dispatchTouchEvent', {'type': 'touch' + action, 'touchPoints': points})

    # Start on the lantern, even when the drag crosses the flag.
    def drag(x, y, ending='End'):
        touch('Start', 540, 165)
        touch('Move', 435, 118)
        touch('Move', x, y)
        touch(ending)

    drag(70, 200, 'Cancel')
    message(page, 'Frog waves')
    drag(820, 290)
    message(page, 'Frog waves')
    drag(560, 333)
    message(page, 'Frog lights')
    message(page, 'lantern')
    drag(70, 200)
    message(page, 'flag')
    # While the oar is in the water, drag the flag to the moving boat.
    touch('Start', 435, 118)
    touch('Move', 110, 208)
    touch('End')
    client.detach()
    message(page, 'your turn')
    page.emulate_media(reduced_motion='reduce')
    picture(page)
    assert not offshore(), 'two strokes should have carried the hull away'


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    morning['make_day'](page)
    assert rows(page) == []
    message(page, 'lantern')
    expect(page.locator('#river-shine')).to_be_focused()
    expect(page.get_by_role('button', name='Sleep until morning', exact=True)).to_be_visible()
    expect(morning['keep_offer'](page)).to_be_visible()

    # Send a flag at the lantern call, then use the painting to cross.
    send(page, 'Wave')
    message(page, 'Frog')
    message(page, 'lantern')
    touch_crossing(page)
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
    send(page, 'Shine')
    message(page, 'Frog lights')
    message(page, 'flag')
    expect(page.locator('#river-wave')).to_be_visible()
    page.locator('#river-wave').focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(page.locator('#river-message')).not_to_contain_text('Frog')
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
    expect(page.locator('#river-shine')).to_be_focused()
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
                print('Evening: held boat in motion, cancelled and missed touch, two drags, both frog replies, swapped calls, two finales, unchanged mid-call frame through cancel/Keep, no signal writes and immediate morning passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
