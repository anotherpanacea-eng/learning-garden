"""Turn Dot's globe, place cards, keep a postcard and find it again offline (spec 677)."""
import json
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
    # From the opening, spin right twice and tip away twice: 40 degrees south, open sea.
    # The words and the sea cup read the same point.
    for turn in ('spin-right', 'spin-right', 'tip-away', 'tip-away'):
        page.locator(f'[data-turn="{turn}"]').tap()
    expect(line).to_contain_text('You are looking at the open ocean.')
    assert 'Africa' not in label(page), label(page)
    expect(page.locator('#globe-cup')).to_be_visible()
    page.locator('[data-turn="whole"]').tap()


MARKER = """async ([pin, i]) => {
  const g = await import('./globe-core.mjs');
  const c = document.querySelector('#globe-canvas'), r = c.getBoundingClientRect();
  const pins = {ocean: [15, -155], arctic: [62, -58], antarctic: [-72, 15], canopy: [-4, -62]};
  const [lat, lon] = pins[pin], p = g.project({lat, lon}, g.view(+c.dataset.spin, +c.dataset.tip));
  return {x: r.left + (.5 + .34 * p.x - 1 / 14 + i / 22) * r.width, y: r.top + (.5 - .34 * p.y + 1 / 14) * r.height};
}"""


def stacked(page):
    # Two animals at one pin on a phone: tapping the second chooses the second.
    page.set_viewport_size({'width': 390, 'height': 844})
    line = page.locator('#globe-line')
    placed = page.locator('#globe-placed button')
    expect(placed.first).to_have_text(re.compile('^Humpback whale at'))  # the humpback is already at Ocean
    start = placed.count()
    card(page, 'bear')
    pin(page, 'ocean')
    expect(placed).to_have_count(start + 1)
    page.locator('#globe-canvas').scroll_into_view_if_needed()
    bear = page.evaluate(MARKER, ['ocean', 1])
    page.mouse.click(bear['x'], bear['y'])
    expect(line).to_contain_text('Polar bear at')
    page.locator('#globe-off').tap()
    texts = placed.all_inner_texts()
    assert not any(t.startswith('Polar bear') for t in texts), texts
    assert sum(t.startswith('Humpback whale at') for t in texts) == 2, texts  # both whales stay
    expect(placed).to_have_count(start)
    page.set_viewport_size({'width': 1024, 'height': 768})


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
    expect(placed.nth(2)).to_be_focused()
    expect(placed.nth(2)).to_have_attribute('aria-pressed', 'true')
    page.locator('#globe-off').press('Enter')
    expect(placed).to_have_count(2)
    expect(placed.first).to_be_focused()
    # The northern extent can be read before anything is placed.
    arctic = page.locator('[data-pin="arctic"]')
    extent = page.locator('#' + arctic.get_attribute('aria-describedby'))
    expect(extent).to_have_text(re.compile('.+'))


def columns(page):
    page.locator('#globe-fish').tap()
    expect(page.locator('#globe-columns')).to_be_visible()
    cell = page.locator('[data-cell="humpback:breathes"]')
    expect(cell).to_have_count(2)
    cell.first.tap()
    expect(cell.first).to_have_attribute('aria-pressed', 'true')
    cell.last.tap()
    expect(cell.first).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#globe-clues')).to_contain_text('oxygen from the air')
    expect(page.locator('#globe-clues')).to_contain_text('oxygen from the water')
    expect(page.locator('#globe-columns-dot')).to_be_hidden()
    for cell, choice in (('humpback:breathes', 'air'), ('humpback:babies', 'fed milk'),
                         ('flyingfish:breathes', 'water'), ('flyingfish:babies', 'from eggs')):
        page.locator(f'[data-cell="{cell}"][data-choice="{choice}"]').press('Enter')
    expect(page.locator('#globe-columns-dot')).to_be_visible()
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
        if len(seen) >= 2:
            assert spare.evaluate('c => c.dataset.tip') in ('180', '-180'), 'north below south'
            walrus = spare.evaluate("""async c => {
              const g = await import('./globe-core.mjs'), v = g.view(+c.dataset.spin, +c.dataset.tip);
              return {z: g.project({lat: 62, lon: -58}, v).z, north: g.poles(v).north.y};
            }""")
            assert walrus['z'] > .2 and walrus['north'] < -.2, ('the walrus stays in view, north down', walrus)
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


def photos(page):
    # Every photo on show has loaded from this server (or the offline worker) and decoded.
    broken = page.locator('#globe img').evaluate_all(
        'imgs => imgs.filter(i => i.offsetParent && !(i.complete && i.naturalWidth > 0)).map(i => i.src)')
    assert not broken, broken
    assert page.locator('#globe img').evaluate_all(
        'imgs => imgs.every(i => new URL(i.src).origin === location.origin)'), 'no third-party image'
    credits = page.locator('#globe-credits li')
    expect(credits).to_have_count(11)
    expect(page.locator('#globe-credits')).to_contain_text('CC BY 4.0')
    expect(page.locator('#globe-credits')).to_contain_text('Steve Taylor')


def decoded_all(page):
    # Decode every one of the 11 bundled photos, not only the ones on screen.
    return page.evaluate('''async () => {
      const g = await (await fetch('./content/globe.json')).json();
      const items = [...g.cards, g.demo.card, ...g.pins.map(p => p.evidence)];
      const sizes = await Promise.all(items.map(async i => {
        const img = new Image(); img.src = i.photo; await img.decode(); return img.naturalWidth;
      }));
      return sizes;
    }''')


def pin_postcard(page, code, saved=True):
    if not page.locator('#globe-postcard').is_visible():
        card(page, 'humpback')
        pin(page, 'ocean')
    page.locator('#globe-postcard').tap()
    page.locator(f'[data-postcard="{code}"]').tap()
    expect(page.locator('#globe-note')).to_contain_text('Dot pins it')
    if saved:
        expect(page.locator('#globe-note')).not_to_contain_text('Just for this visit')
    else:
        expect(page.locator('#globe-note')).to_contain_text('Just for this visit')


def postcard(page):
    photos(page)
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
    assert page.locator('#globe-evidence img').evaluate('i => i.complete && i.naturalWidth > 0')
    expect(page.locator('#globe-evidence')).to_contain_text('Photo:')
    expect(page.locator('#globe-placed button')).to_have_count(0)
    page.locator('#globe-leave').tap()


QUESTIONS = {'ocean': 'How deep', 'arctic': 'ice there all year', 'antarctic': 'Who lives', 'canopy': 'rain there every day'}


def every_postcard(page):
    # Each choice, offline: its question, its lit pin and its card travel together.
    for code, question in QUESTIONS.items():
        open_globe(page)
        pin_postcard(page, code)
        page.locator('#globe-leave').tap()
        assert row(page)['progress']['story']['globe'] == code
        farm['reload_farm'](page, 'Sunflower')
        to_ferry(page)
        open_globe(page)
        expect(page.locator('#globe-return')).to_contain_text(question)
        page.locator('#globe-evidence-open').tap()
        assert page.locator('#globe-evidence img').evaluate('i => i.complete && i.naturalWidth > 0'), code
        page.locator('#globe-leave').tap()


def export_restore(page):
    # Export farm A with its postcard, restore it as a new farm, and the postcard returns.
    story['back_to_path'](page)
    farm['panel'](page)
    data = json.loads(farm['download'](page, 'Save a copy'))
    assert data['progress']['story']['globe'] == 'canopy'
    tap(page, 'Close grown-up panel')
    story['valley']['import_copy'](page, json.dumps(data).encode(), 'Snail')
    to_ferry(page)
    open_globe(page)
    expect(page.locator('#globe-return')).to_contain_text(QUESTIONS['canopy'])
    page.locator('#globe-leave').tap()


def mail(page):
    # Deliver once before opening the globe, then carry a fresh letter: while the globe is
    # open the parent page is inert; closing it gives the same letter back to hand over.
    give = page.locator('#give-mail')
    for round_ in (1, 2):
        story['back_to_path'](page)
        tap(page, 'Open valley map')
        tap(page, 'Travel to Vadoalto')
        tap(page, 'Pack a parcel')
        for _ in range(4):
            tap(page, 'Move up')
        tap(page, 'Print')
        tap(page, 'Shell' if round_ == 1 else 'Star')
        tap(page, 'Go to Dot')
        expect(give).to_have_text('Hand to Dot')
        seal = 'shell' if round_ == 1 else 'star'
        expect(page.locator('#mail-info')).to_contain_text(seal + ' letter')
        if round_ == 2:
            open_globe(page)
            assert page.evaluate("() => !!document.querySelector('#give-mail').closest('body') && document.querySelector('dialog#globe').matches(':modal')")
            box = give.bounding_box()
            if box:
                top = page.evaluate('([x, y]) => document.elementFromPoint(x, y)?.closest("dialog")?.id', [box['x'] + 5, box['y'] + 5])
                assert top == 'globe', 'the globe covers the parent while open'
            page.keyboard.press('Tab')
            assert page.evaluate("() => document.activeElement.closest('dialog')?.id") == 'globe'
            expect(page.locator('#mail-info')).to_contain_text('star letter')
            page.locator('#globe-close').tap()
            expect(page.locator('#globe-open')).to_be_focused()
            expect(page.locator('#mail-info')).to_contain_text('star letter')
        give.tap()
        expect(page.locator('#mail-info')).to_contain_text(seal + ' seal')
        expect(give).to_be_hidden()


def temporary(browser, origin):
    # Without keeping a farm, a postcard lasts for this visit only.
    context = browser.new_context(has_touch=True, viewport={'width': 740, 'height': 360})
    page = context.new_page()
    page.set_default_timeout(15000)
    page.add_init_script("window.AudioContext = undefined; window.webkitAudioContext = undefined;")
    farm['begin'](page, origin)
    farm['explore'](page)
    to_ferry(page)
    page.locator('#globe-open').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#globe-canvas')).to_be_visible()
    # Short landscape, keyboard only, sound off.
    expect(page.locator('#globe-close')).to_be_in_viewport(ratio=.99)
    assert page.locator('#globe').evaluate('d => d.scrollWidth <= d.clientWidth')
    page.locator('[data-card="bear"]').press('Enter')
    page.locator('[data-pin="arctic"]').press('Enter')
    expect(page.locator('#globe-line')).to_contain_text('Yes')
    page.locator('#globe-postcard').press('Enter')
    page.locator('[data-postcard="arctic"]').press('Enter')
    expect(page.locator('#globe-note')).to_contain_text('Just for this visit')
    page.keyboard.press('Escape')
    page.locator('#globe-open').press('Enter')
    expect(page.locator('#globe-return')).to_contain_text(QUESTIONS['arctic'])
    page.keyboard.press('Escape')
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    to_ferry(page)
    open_globe(page)
    expect(page.locator('#globe-return')).to_have_count(0)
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
                to_ferry(page)
                open_globe(page)
                turning(page)
                placing(page)
                stacked(page)
                columns(page)
                show_me(page)
                fits(page)
                page.set_viewport_size({'width': 1024, 'height': 768})
                postcard(page)
                sizes = decoded_all(page)
                assert len(sizes) == 11 and all(w >= 400 for w in sizes), sizes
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
                page.locator('#globe-leave').tap()
                every_postcard(page)
                assert sizes == decoded_all(page), 'all 11 photos decode offline'
                context.set_offline(False)
                export_restore(page)
                mail(page)
                assert not errors, errors
                context.close()
                temporary(browser, origin)
                print('Globe: turning, pin and poles, 24-reply placements, Fish or whale?, Show me, sizes, 11 photos and credits, '
                      'all four postcards offline, clean second farm, export and restore, mail with the globe open, '
                      'and a temporary visit in short landscape passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
