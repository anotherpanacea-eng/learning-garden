"""Play the shared barn round and a Willowbank day with saved and interrupted farms."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm = parity['farm']
walking = farm['walking']
tap = farm['tap']
reach = farm['reach']


def import_copy(page, data, picture):
    farm['panel'](page)
    page.locator('#farm-file').set_input_files({'name': 'farm.json', 'mimeType': 'application/json', 'buffer': data})
    tap(page, f'Choose {picture}')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(page.get_by_role('dialog')).to_have_count(0)


def saved_barn(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    farm['create'](page, 'Sunflower')
    reach(page, 264, 408, 'Talk to the neighbour')
    tap(page, 'Close request')
    reach(page, 312, 312, 'Pick a moonpetal')
    reach(page, 456, 408, 'Pick an acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    reach(page, 360, 408, 'Open the cauldron')
    for level in ('Fill to the top', 'Fill halfway'):
        for action in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', level, 'Pour', 'Stir'):
            tap(page, action)
        if level == 'Fill to the top':
            expect(page.locator('#round-message')).to_contain_text('Too much water')
            expect(page.locator('#bag-petal')).to_have_text('2')
            expect(page.locator('#bag-acorn')).to_have_text('1')
    tap(page, 'Close cauldron')
    reach(page, 264, 408, 'Talk to the neighbour')
    parity['finish_building'](page, 1)
    farm['reload_farm'](page, 'Sunflower')
    progress = farm['get_farms'](page)[0]['progress']
    assert progress['picked'] == ['petal-farm', 'acorn-path', 'petal-path']
    assert progress['bag']['petal'] == progress['bag']['acorn'] == 0
    assert progress['potion'] is False and progress['job'] == 'shopA'
    assert set(progress['places']) == {'barn'}
    barn = progress['places']['barn']
    assert barn['state'] == 'mended' and barn['colour'] == 0
    expect(page.locator('#guide-line')).to_contain_text('first shop')
    expect(page.locator('#delivery-destination')).to_have_text('Farm')
    reach(page, 264, 408, 'Talk to the neighbour')
    page.emulate_media(reduced_motion='reduce')
    reveal = page.locator('#barn-reveal canvas')
    expect(reveal).to_be_visible()
    original = reveal.screenshot()
    for text in ('Paint it', 'Colour 4', 'Finish repair'):
        tap(page, text)
    assert reveal.screenshot() != original
    expect(page.locator('#barn-result')).to_contain_text('new colour')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Sunflower')
    assert farm['get_farms'](page)[0]['progress']['places']['barn']['colour'] == 3
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(reveal).to_be_visible()
    tap(page, 'Make a lantern with Pip')
    expect(page.locator('#craft canvas')).to_be_visible()
    expect(page.get_by_role('button', name='Coral', exact=True)).to_be_focused()
    expect(page.locator('#barn-request')).to_be_hidden()
    tap(page, 'Back to the path')
    expect(page.locator('#round-world-message')).to_be_hidden()
    expect(page.locator('#guide-line')).to_contain_text('first shop')
    page.emulate_media(reduced_motion='no-preference')
    print('Barn in Phaser: refund, paint, repaint, return to Pip and next job ready.')


def offline_day(page):
    # A pre-day farm with no pending repairs must still offer both errands.
    places = {key: {'state': 'mended', 'version': 1, 'colour': index}
              for index, key in enumerate(('barn', 'shopA', 'cottage', 'shopB', 'boat'))}
    places['shopA']['business'] = 'books'
    places['shopB']['business'] = 'flowers'
    old = {'format': 'learning-garden-world-farm', 'version': 1,
           'progress': {'places': places, 'bag': {'petal': 3, 'acorn': 2}, 'broom': True, 'egg': True}}
    import_copy(page, json.dumps(old).encode(), 'Bee')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    tap(page, 'Fly on the broom')
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Open valley map')
    mute = page.locator('#valley').get_by_role('button', name='Mute world sounds', exact=True)
    mute.tap()
    expect(page.locator('#map-sound')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Blue')
    tap(page, 'Light the lantern')
    tap(page, 'Go to Willowbank')
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    mute.tap()
    for control in (mute, page.locator('#mute-world')):
        expect(control).to_have_attribute('aria-pressed', 'false')
    tap(page, 'Hang the lantern')
    expect(page.locator('#day-text')).to_contain_text('blue')
    tap(page, 'Go to Brook mill')
    tap(page, 'Coral')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Bee')
    tap(page, 'Open valley map')
    tap(page, 'Go to Brook mill')
    tap(page, 'Add gold trim')
    tap(page, 'Go to Lake ferry')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    before = farm['get_farms'](page)

    # Abort just the delivery write. The in-memory visit must remain recoverable.
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    tap(page, 'Raise the pennant')
    expect(page.locator('#day-text')).to_contain_text('coral')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == before
    tap(page, 'Visit Ferry online')
    page.locator('#library-grown-up summary').tap()
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['day'] == {'phase': 'dusk', 'lantern': 'blue', 'pennant': 'coral'}
    tap(page, 'Leave for the Library')
    expect(page.locator('#library-door-status')).to_contain_text('needs a connection')
    tap(page, 'Stay')
    import_copy(page, copy, 'Snail')
    tap(page, 'Open valley map')
    tap(page, 'Sleep until morning')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['reload_farm'](page, 'Snail')
    after = farm['get_farms'](page)
    assert [row for row in after if row['picture'] != '2'] == before
    progress = next(row['progress'] for row in after if row['picture'] == '2')
    assert progress['day'] == {'phase': 'paper', 'lantern': 'blue', 'pennant': 'coral'}
    assert progress['places'] == places and progress['bag'] == old['progress']['bag']
    assert progress['broom'] and progress['egg'] and progress['job'] is None
    tap(page, 'Open valley map')
    expect(page.locator('#day-placements')).to_contain_text('blue lantern')
    expect(page.locator('#day-placements')).to_contain_text('coral pennant')
    expect(page.get_by_role('button', name='Leaf', exact=True)).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#valley')).to_be_hidden()
    page.context.set_offline(False)
    print('Offline day: five prior repairs, interrupted craft, aborted delivery, backup and morning restored.')


def cafe_return(page, origin):
    frozen = farm['get_farms'](page)
    page.get_by_role('button', name='Open valley map').press('Enter')
    page.get_by_role('button', name='Travel to Willowbank').press('Enter')
    tap(page, 'Visit Café online')
    page.locator('#library-grown-up summary').tap()
    tap(page, 'Open After the Storm')
    expect(page).to_have_url(origin + '/library.html?from=world#cafe')
    expect(page.locator('[data-cafe-view]').first).to_be_visible(timeout=15000)
    # On a first visit the historical app offers its opening film above the café.
    skip = page.locator('dialog.welcome-film[open] [data-film-skip]')
    if skip.is_visible():
        skip.tap()
    page.get_by_role('link', name='Return to the world').tap()
    expect(page).to_have_url(origin + '/world/')
    farm['pick_farm'](page, 'Sunflower')
    assert farm['get_farms'](page) == frozen
    expect(page.locator('#guide-line')).to_contain_text('first shop')
    print('Café: keyboard travel, real activity and explicit return with independent farms.')


def map_targets(page):
    # Inspect without focusing or tapping anything that could scroll the panel.
    targets = page.locator('#valley-stops button').evaluate_all('''buttons => {
      const panel = document.querySelector('#valley').getBoundingClientRect();
      return buttons.map(button => {
        const r = button.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
        return {name: button.getAttribute('aria-label'), x: r.x, y: r.y, width: r.width, height: r.height,
          inside: r.x >= Math.max(0, panel.x) && r.y >= Math.max(0, panel.y)
            && r.right <= Math.min(innerWidth, panel.right) && r.bottom <= Math.min(innerHeight, panel.bottom),
          clickable: button.contains(hit)};
      });
    }''')
    assert len(targets) == 10, targets
    assert all(t['inside'] and t['clickable'] and t['width'] >= 44 and t['height'] >= 44 for t in targets), targets
    return targets


def temporary_visit(page):
    # A day-only change must trigger the backup offer even without a pickup or a repair.
    farm['panel'](page)
    tap(page, 'Choose a farm')
    farm['explore'](page)
    page.set_viewport_size({'width': 844, 'height': 390})
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Travel to Farm', exact=True)).to_be_focused()
    morning_targets = map_targets(page)
    tap(page, 'Back to the path')
    page.set_viewport_size({'width': 390, 'height': 650})
    tap(page, 'Open valley map')
    expect(page.locator('#day-placements')).to_be_empty()
    assert page.locator('#valley').evaluate('el => el.scrollWidth <= el.clientWidth')
    tap(page, 'Leaf')
    tap(page, 'Visit Seedlings online')
    page.locator('#library-grown-up summary').tap()
    data = json.loads(farm['download'](page, 'Save a copy'))['progress']
    assert data['day'] == {'phase': 'candle', 'colour': 'leaf'}
    assert not data['places'] and not data['picked']
    tap(page, 'Stay')
    tap(page, 'Open valley map')
    tap(page, 'Light the lantern')
    tap(page, 'Back to the path')
    # Between landmarks there is no current stop, even with a delivery in hand.
    near = page.locator('#nearby-place')
    expect(near).to_be_visible()
    page.keyboard.down('ArrowDown')
    expect(near).to_be_hidden()
    page.keyboard.up('ArrowDown')
    page.set_viewport_size({'width': 844, 'height': 390})
    tap(page, 'Open valley map')
    expect(page.locator('#valley-stops [aria-current=true]')).to_have_count(0)
    expect(page.get_by_role('button', name='Travel to Willowbank', exact=True)).to_be_focused()
    street_targets = map_targets(page)
    for first, later in zip(morning_targets, street_targets):
        assert first['name'] == later['name']
        assert all(abs(first[k] - later[k]) <= 1 for k in ('x', 'y', 'width', 'height')), (first, later)
    page.set_viewport_size({'width': 390, 'height': 650})
    tap(page, 'Go to Willowbank')
    tap(page, 'Hang the lantern')
    expect(page.locator('#day-text')).to_contain_text('leaf')
    print('Phone portrait: a temporary craft survives the activity door, backup and a detour on foot.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 1024, 'height': 768})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                saved_barn(page)
                offline_day(page)
                cafe_return(page, origin)
                temporary_visit(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
