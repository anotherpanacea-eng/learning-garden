"""Turn Dot's globe, place cards, keep a postcard and find it again offline (spec 677)."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = story['farm'], story['tap'], story['row']
walking = farm['walking']


def to_ferry(page):
    story['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    expect(page.locator('#globe-open')).to_be_visible()


def open_globe(page):
    page.locator('#globe-open').tap()
    expect(page.locator('#globe-canvas')).to_be_visible()


def label(page):
    return page.locator('#globe-canvas').get_attribute('aria-label')


def card(page, name):
    page.locator(f'#globe-cards [data-card="{name}"]').tap()


def pin(page, name):
    page.locator(f'#globe-pins [data-pin="{name}"]').tap()


def turning(page):
    line = page.locator('#globe-line')
    expect(page.locator('#globe-pip')).to_contain_text('Do fish do that?')
    assert 'North is up.' in label(page)
    north = page.locator('#globe-canvas').evaluate('c => c.dataset.tip')
    page.locator('[data-turn="spin-right"]').tap()
    page.locator('[data-turn="spin-right"]').tap()
    assert page.locator('#globe-canvas').evaluate('c => c.dataset.tip') == north, 'spinning keeps the tip'
    page.locator('#globe-canvas').focus()
    page.keyboard.press('ArrowLeft')
    for _ in range(3):
        page.locator('[data-turn="tip-toward"]').tap()
    expect(line).to_contain_text('North Pole faces you')
    for _ in range(3):
        page.locator('[data-turn="tip-toward"]').tap()
    expect(line).to_contain_text('North is down, below the South Pole.')
    box = page.locator('#globe-canvas').bounding_box()
    cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx + 60, cy + 40, steps=6)
    page.mouse.up()
    expect(line).to_contain_text('North')
    page.locator('[data-turn="whole"]').tap()
    expect(line).to_contain_text('North is up.')


REAR = """async name => {
  const g = await import('./globe-core.mjs');
  const c = document.querySelector('#globe-canvas'), r = c.getBoundingClientRect();
  const pins = {ocean: [15, -155], arctic: [62, -58], antarctic: [-72, 15], canopy: [-4, -62]};
  const [lat, lon] = pins[name], v = g.view(+c.dataset.spin, +c.dataset.tip), p = g.project({lat, lon}, v);
  return {x: r.left + (.5 + .34 * p.x) * r.width, y: r.top + (.5 - .34 * p.y) * r.height, z: p.z};
}"""


def placing(page):
    line = page.locator('#globe-line')
    labels = {p: page.locator(f'[data-pin="{p}"]').inner_text() for p in ('ocean', 'arctic', 'antarctic', 'canopy')}
    pin(page, 'arctic')
    expect(line).to_contain_text(labels['arctic'] + ':')
    # A direct tap on a pin behind the globe is turned away; the Pins list brings it round.
    page.locator('[data-turn="whole"]').tap()
    for _ in range(6):
        page.locator('[data-turn="spin-left"]').tap()
    card(page, 'humpback')
    expect(page.locator('[data-card="humpback"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#globe-canvas').scroll_into_view_if_needed()
    rear = page.evaluate(REAR, 'arctic')
    assert rear['z'] < .2, rear
    page.mouse.click(rear['x'], rear['y'])
    expect(line).to_contain_text('far side')
    expect(page.locator('#globe-placed button')).to_have_count(0)
    for place, season in (('ocean', 'winter'), ('arctic', 'summer'), ('antarctic', 'southern summer')):
        pin(page, place)
        expect(line).to_contain_text(season)
        expect(line).not_to_contain_text(re.compile('wrong|correct', re.I))
    placed = page.locator('#globe-placed button')
    expect(placed).to_have_count(3)
    placed.nth(2).tap()
    expect(placed.nth(2)).to_have_attribute('aria-pressed', 'true')
    page.locator('#globe-off').tap()
    expect(placed).to_have_text([f'Humpback whale at {labels["ocean"]}', f'Humpback whale at {labels["arctic"]}'])
    # By keyboard: choose the sloth and put it at the Arctic; the whale only asks.
    page.locator('[data-card="sloth"]').press('Enter')
    page.locator('[data-pin="arctic"]').press('Enter')
    expect(line).to_contain_text('The whale asks:')
    assert line.inner_text().endswith('?”'), line.inner_text()
    placed.nth(2).press('Enter')
    page.locator('#globe-off').press('Enter')
    expect(placed).to_have_count(2)


def columns(page):
    page.locator('#globe-fish').tap()
    expect(page.locator('#globe-columns')).to_be_visible()
    cell = page.locator('[data-cell="humpback:breathes"]')
    expect(cell).to_have_count(2)
    cell.first.tap()
    expect(cell.first).to_have_attribute('aria-pressed', 'true')
    cell.last.tap()
    expect(cell.first).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#globe-columns')).to_contain_text('Dot:')
    page.locator('#globe-columns-close').tap()
    expect(page.locator('#globe-fish')).to_be_focused()


def show_me(page):
    before = label(page)
    page.locator('#globe-show').tap()
    text = page.locator('#globe-demo-text')
    expect(text).to_be_visible()
    seen = [text.inner_text()]
    spare = page.locator('#globe-spare')
    assert spare.evaluate('c => c.dataset.tip') == '90', 'step 1 tips the north end at Dot'
    while page.locator('#globe-next').is_visible():
        page.locator('#globe-next').tap()
        seen.append(text.inner_text())
        if len(seen) == 2:
            assert spare.evaluate('c => c.dataset.tip') in ('180', '-180'), 'step 2: north below south'
    assert len(set(seen)) == 3, seen
    page.locator('#globe-back').tap()
    expect(page.locator('#globe-demo')).to_be_hidden()
    expect(page.locator('#globe-show')).to_be_focused()
    assert label(page) == before, 'Show me leaves the player’s globe alone'
    expect(page.locator('#globe-placed button')).to_have_count(2)


def fits(page):
    dialog = page.locator('#globe')
    for width, height in [(320, 568), (820, 940), (1024, 768)]:
        page.set_viewport_size({'width': width, 'height': height})
        expect(page.locator('#globe-close')).to_be_in_viewport(ratio=.99)
        assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('.globe-scroll').evaluate('d => d.scrollWidth <= d.clientWidth + 1')
        small = dialog.locator('button:visible').evaluate_all(
            'items => items.filter(b => b.offsetHeight < 44 || b.offsetWidth < 44).map(b => b.textContent)')
        assert not small, small


def postcard(page):
    page.locator('#globe-postcard').tap()
    page.locator('[data-postcard="antarctic"]').tap()
    expect(page.locator('#globe-note')).to_contain_text('Dot pins it')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    assert row(page)['progress']['story']['globe'] == 'antarctic'
    page.keyboard.press('Escape')
    expect(page.locator('#globe')).to_have_count(0)
    expect(page.locator('#globe-open')).to_be_focused()


def returning(page):
    open_globe(page)
    expect(page.locator('#globe-return')).to_contain_text('The whale asks:')
    expect(page.locator('#globe-line')).to_contain_text('lit')
    assert 'South Pole' in label(page) or 'Antarctic' in label(page), label(page)
    page.locator('#globe-evidence-open').tap()
    expect(page.locator('#globe-evidence')).to_be_visible()
    expect(page.locator('#globe-placed button')).to_have_count(0)
    page.locator('#globe-leave').tap()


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
                to_ferry(page)
                open_globe(page)
                turning(page)
                placing(page)
                columns(page)
                show_me(page)
                fits(page)
                page.set_viewport_size({'width': 1024, 'height': 768})
                postcard(page)
                assert 'placed' not in str(row(page)['progress']), 'placements are not saved'
                context.set_offline(True)
                farm['reload_farm'](page, 'Sunflower')
                to_ferry(page)
                returning(page)
                # A second farm on the same device has no postcard: the first-visit globe.
                page.reload()
                farm['explore'](page)
                farm['panel'](page)
                farm['create'](page, 'Bee')
                to_ferry(page)
                open_globe(page)
                expect(page.locator('#globe-return')).to_have_count(0)
                expect(page.locator('#globe-placed button')).to_have_count(0)
                assert 'North is up.' in label(page)
                page.locator('#globe-leave').tap()
                assert 'globe' not in row(page, '1')['progress'].get('story', {})
                farm['reload_farm'](page, 'Sunflower')
                to_ferry(page)
                open_globe(page)
                expect(page.locator('#globe-return')).to_be_visible()
                assert not errors, errors
                context.close()
                print('Globe: turning, pin and poles, 24-reply placements, Fish or whale?, Show me, sizes, postcard and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
