"""Check the actual colours on the ground and the last boat's lifecycle."""
from base64 import b64encode
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

walking = runpy.run_path(str(Path(__file__).with_name('world-engine-browser.py')))


def press(page, label):
    page.get_by_role('button', name=label, exact=True).press('Enter')


def painted(page, point, rgb):
    camera = walking['state'](page)['camera']
    box = page.locator('#game canvas').bounding_box()
    scale = box['width'] / camera['width']
    x, y = point
    clip = dict(x=box['x'] + (x - camera['x'] - 15) * scale,
                y=box['y'] + (y - camera['y'] - 15) * scale, width=30 * scale, height=30 * scale)
    frame = b64encode(page.screenshot(clip=clip)).decode('ascii')
    # Read a screenshot, including any dialog or overlay that might hide the paint.
    pixels = page.evaluate("""async ([frame, rgb]) => {
      const png = new Image();
      png.src = 'data:image/png;base64,' + frame;
      await png.decode();
      const canvas = document.createElement('canvas');
      canvas.width = png.width;
      canvas.height = png.height;
      const c = canvas.getContext('2d');
      c.drawImage(png, 0, 0);
      const data = c.getImageData(0, 0, png.width, png.height).data;
      let total = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (rgb.every((v, channel) => Math.abs(data[i + channel] - v) <= 6)) total++;
      }
      return total;
    }""", [frame, rgb])
    assert pixels >= 38, (point, pixels, rgb)


def traveller(page):
    walking['start_visit'](page)
    assert walking['state'](page)['walkFrame'] is None
    # Real movement, including turns while the container is facing left.
    page.emulate_media(reduced_motion='no-preference')
    for key, first in [('Left', 4), ('Down', 0), ('Up', 12), ('Right', 8)]:
        page.keyboard.down('Arrow' + key)
        page.wait_for_function("""first => {
            const frame = window.__worldWalk().walkFrame;
            return frame !== null && frame >= first && frame < first + 4;
        }""", arg=first)
        if key == 'Left':
            page.wait_for_function('() => window.__worldWalk().walkFrame === 6')
        if key == 'Right':
            page.emulate_media(reduced_motion='reduce')
            page.wait_for_function('() => window.__worldWalk().walkFrame === null')
            walking['wait_for_motion'](page, walking['position'](page))
            assert walking['state'](page)['walkFrame'] is None
        page.keyboard.up('Arrow' + key)
        page.wait_for_function('() => window.__worldWalk().walkFrame === null')
    print('Four walk directions, steps, rest and live reduced motion passed.')


def play(page):
    walking['start_visit'](page)
    help_menu = page.locator('#header-buttons details')
    help_menu.locator('summary').tap()
    expect(help_menu.locator('p')).to_be_visible()
    press(page, 'Open valley map')
    assert not help_menu.evaluate('d => d.open')
    expect(page.locator('#valley-stops button')).to_have_count(10)
    press(page, 'Blue')
    craft = page.locator('#craft canvas')
    expect(craft).to_be_visible()
    dark = craft.screenshot()
    press(page, 'Light the lantern')
    assert craft.screenshot() != dark
    press(page, 'Back to the path')
    expect(craft).to_have_count(0)
    expect(page.locator('#delivery-destination')).to_have_text('Café')
    press(page, 'Open valley map')
    press(page, 'Travel to Old marsh')
    expect(page.locator('#day-text')).to_contain_text('reeds')
    press(page, 'Go to Willowbank')
    press(page, 'Hang the lantern')
    expect(page.get_by_role('button', name='Go to Brook mill')).to_be_focused()
    walking['assert_still'](page)
    painted(page, (1830, 453), [59, 119, 182])
    for label in ('Go to Brook mill', 'Leaf', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat'):
        press(page, label)
    boat = page.locator('#evening canvas')
    expect(boat).to_be_visible()
    expect(page.locator('#guide')).to_be_hidden()
    still = boat.screenshot()
    page.wait_for_timeout(220)
    assert boat.screenshot() == still
    page.keyboard.press('Escape')
    expect(boat).to_have_count(0)
    expect(page.locator('#guide')).to_be_visible()
    expect(page.get_by_role('button', name='Open valley map')).to_be_focused()
    press(page, 'Open valley map')
    page.emulate_media(reduced_motion='no-preference')
    first = boat.screenshot()
    page.wait_for_timeout(350)
    assert boat.screenshot() != first
    press(page, 'Map')
    expect(boat).to_have_count(0)
    expect(page.locator('#stop-story')).not_to_contain_text('paper')
    press(page, 'Watch the boat')
    press(page, 'Sleep until morning')
    expect(boat).to_have_count(0)
    expect(page.locator('#day-text')).to_contain_text('morning')
    # Both markers used to move their buttons out of the phone grid,
    # covering other stops. Exercise taps, which fail on obscured buttons.
    page.set_viewport_size({'width': 320, 'height': 568})
    for stop in ('Farm', 'North woods', 'Willowbank', 'Brook mill', 'Bramble’s gate',
                 'Lake ferry', 'Old marsh', 'Vadoalto', 'Les Saules', 'Paris archive'):
        press(page, 'Map')
        assert page.locator('#valley').evaluate('d => d.scrollWidth <= d.clientWidth')
        page.get_by_role('button', name='Travel to ' + stop, exact=True).tap()
        expect(page.locator('#valley-title')).to_have_text(stop)
    page.set_viewport_size({'width': 390, 'height': 680})
    for label, point, colour in [('Lake ferry', (1255, 869), [66, 147, 101]),
                                  ('Willowbank', (1830, 453), [59, 119, 182])]:
        press(page, 'Map')
        press(page, 'Travel to ' + label)
        walking['assert_still'](page)
        painted(page, point, colour)
    press(page, 'Back to the path')
    expect(page.locator('#valley')).to_be_hidden()
    print('Visible blue lantern and green flag, still and moving boat, keyboard focus and morning passed.')


def by_hand(page):
    """One day on the pictures, the same day by button. Compare real stored progress."""
    farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
    page.set_viewport_size({'width': 568, 'height': 320})
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    cdp = page.context.new_cdp_session(page)
    touch = walking['touch']
    picture = page.locator('#craft canvas')
    dialog = page.locator('#valley')

    def point(x, y):
        box = picture.bounding_box()
        return box['x'] + x * box['width'] / 520, box['y'] + y * box['height'] / 240

    def sweep(start, end, cancel=False):
        x, y = point(*start)
        u, v = point(*end)
        touch(cdp, 'touchStart', (0, x, y))
        for i in range(1, 6):
            touch(cdp, 'touchMove', (0, x + (u - x) * i / 5, y + (v - y) * i / 5))
        touch(cdp, 'touchCancel' if cancel else 'touchEnd')

    def here(label):
        expect(page.get_by_role('button', name=label, exact=True)).to_be_visible()
        assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight')

    press(page, 'Open valley map')
    press(page, 'Travel to Farm')
    paper, neighbour = (181, 125), (419, 116)
    sweep(paper, (64, 185))
    sweep(paper, neighbour, cancel=True)
    here('Blue')
    # A reversal, two fingers, Escape and a focus loss each leave the paper on the table.
    x, y = point(*paper)
    u, v = point(*neighbour)
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchMove', (0, u, v))
    touch(cdp, 'touchMove', (0, x, y))
    touch(cdp, 'touchEnd')
    here('Blue')
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchStart', (0, x, y), (1, u, v))
    touch(cdp, 'touchEnd')
    here('Blue')
    # A touch and a mouse can each report themselves as the primary pointer.
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(u, v)
    page.get_by_role('button', name='Coral', exact=True).tap()
    page.mouse.up()
    here('Blue')
    for reason in ('Escape', 'blur'):
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(u, v)
        if reason == 'Escape':
            page.keyboard.press('Escape')
        else:
            page.evaluate("window.dispatchEvent(new Event('blur'))")
        page.mouse.up()
        here('Blue')

    # A thumb already resting on the backdrop leaves the other hand free.
    thumb = (0, 12, 24)
    touch(cdp, 'touchStart', thumb)
    touch(cdp, 'touchStart', thumb, (1, x, y))
    touch(cdp, 'touchMove', thumb, (1, u, v))
    touch(cdp, 'touchEnd')
    here('Light the lantern')
    press(page, 'Back to the path')
    press(page, 'Open valley map')
    sweep((304, 123), (174, 114))
    here('Go to Willowbank')
    page.touchscreen.tap(*point(184, 143))
    here('Go to Willowbank')
    press(page, 'Go to Willowbank')
    sweep((186, 143), (186, 41))
    expect(page.locator('#delivery-destination')).to_have_text('Mill')
    here('Go to Brook mill')
    press(page, 'Go to Brook mill')
    page.touchscreen.tap(*point(76, 125))
    here('Add gold trim')
    sweep((89, 174), (290, 140))
    here('Go to Lake ferry')
    press(page, 'Go to Lake ferry')
    sweep((300, 78), (300, 201))
    here('Watch the boat')
    expect(page.locator('#delivery-destination')).to_be_empty()
    press(page, 'Watch the boat')
    press(page, 'Sleep until morning')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    made = farm['get_farms'](page)[0]['progress']
    assert made['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}
    press(page, 'Back to the path')
    farm['panel'](page)
    press(page, 'Choose a farm')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    press(page, 'Open valley map')
    page.get_by_role('button', name='Blue', exact=True).focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    here('Light the lantern')
    for label in ('Light the lantern', 'Go to Willowbank', 'Hang the lantern', 'Go to Brook mill',
                  'Coral', 'Add gold trim', 'Go to Lake ferry', 'Raise the pennant', 'Watch the boat',
                  'Sleep until morning'):
        press(page, label)
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    saved = farm['get_farms'](page)
    assert len(saved) == 2 and all(row['progress'] == made for row in saved)
    print('Matching picture and button days, missed drops, cancellation and held keys passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
                page.set_default_timeout(9500)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(f'http://127.0.0.1:{server.server_port}/world/')
                traveller(page)
                page.reload()
                play(page)
                page.reload()
                walking['start_visit'](page)
                by_hand(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
