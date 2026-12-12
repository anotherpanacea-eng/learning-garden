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


def play(page):
    walking['start_visit'](page)
    press(page, 'Open valley map')
    expect(page.locator('#valley-stops button')).to_have_count(10)
    for label in ('Blue', 'Light the lantern', 'Go to Willowbank', 'Hang the lantern'):
        press(page, label)
    expect(page.get_by_role('button', name='Go to Brook mill')).to_be_focused()
    walking['assert_still'](page)
    painted(page, (1830, 453), [59, 119, 182])
    for label in ('Go to Brook mill', 'Leaf', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Go to Farm'):
        press(page, label)
    boat = page.locator('#evening canvas')
    expect(boat).to_be_visible()
    still = boat.screenshot()
    page.wait_for_timeout(220)
    assert boat.screenshot() == still
    page.keyboard.press('Escape')
    expect(boat).to_have_count(0)
    expect(page.get_by_role('button', name='Open valley map')).to_be_focused()
    press(page, 'Open valley map')
    page.emulate_media(reduced_motion='no-preference')
    first = boat.screenshot()
    page.wait_for_timeout(350)
    assert boat.screenshot() != first
    press(page, 'Map')
    expect(boat).to_have_count(0)
    press(page, 'Watch the boat')
    press(page, 'Sleep until morning')
    expect(boat).to_have_count(0)
    expect(page.locator('#day-text')).to_contain_text('morning')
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


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
                page.set_default_timeout(9500)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(f'http://127.0.0.1:{server.server_port}/world/')
                play(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
