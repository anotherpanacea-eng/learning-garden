"""Serve Ember, mend the ribbon gate and recover a personal tune in a second farm."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm = valley['farm']
walking = farm['walking']
tap = farm['tap']
drag = farm['cauldron']['drag_to_pot']
GATE = 'Bramble’s gate'
TUNE = {'part': ['gold', 'blue', 'red'], 'repeats': 2}


def walk_in(page, x, y, name):
    label = 'Explore ' + name
    valley['parity']['move_close'](page, x, y, label)
    tap(page, label)
    expect(page.locator('#valley-title')).to_have_text(name)


def check_row(page, *values):
    spots = page.locator('#counter-spots button')
    expect(spots).to_have_count(len(values))
    for i, value in enumerate(values):
        label = f'Bar {i + 1}, {value}'
        if isinstance(value, int):
            label = f'Plate {i + 1}, {value} puff' + ('' if value == 1 else 's')
        expect(spots.nth(i)).to_have_accessible_name(label)


def submit(page, action, result, message):
    tap(page, action)
    reply = page.locator('#counter-reply[role=status]')
    expect(reply).to_have_attribute('data-result', result, timeout=1000)
    expect(reply).to_contain_text(message)
    if action == 'Ring' and result != 'served':
        expect(reply).not_to_contain_text('×')


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def kitchen(page, cdp):
    before = saved(page)
    walk_in(page, 1896, 504, 'Willowbank')
    tap(page, 'Serve Ember')
    check_row(page, 0, 0)
    guide = page.locator('#counter-directions')
    expect(guide).to_be_visible()
    expect(guide).to_contain_text('2 equal groups. Put 2 puffs on each plate')
    page.locator('#counter-hear').tap()
    spoken = page.evaluate('__voiceProbe.spoken.at(-1)')
    assert spoken['name'] == 'Siri test'
    assert guide.inner_text() in spoken['text'] and '2 puffs on each plate' in spoken['text']
    expect(page.locator('#counter-tools button span')).to_have_text(['Scoop one', 'Scoop two', 'Take one', 'Share'])
    compare = page.locator('#counter-compare')
    reply = page.locator('#counter-reply')
    expect(compare).to_be_hidden()
    faces = page.locator('#counter-faces')
    ember = faces.get_by_role('button', name='Ember')
    expect(ember).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 2 puffs each')
    expect(page.locator('#play-part')).to_be_hidden()
    submit(page, 'Ring', 'empty', 'Air soup')
    two = page.get_by_role('button', name='Scoop two')
    left, right = page.locator('#counter-spots button').all()
    drag(cdp, two, left, cancel=True)
    check_row(page, 0, 0)
    drag(cdp, two, left)
    submit(page, 'Ring', 'short', '2 + 0 = 2')
    left.tap()
    expect(guide).to_contain_text('Ring to check')
    submit(page, 'Ring', 'uneven', '4 + 0 = 4')
    left.tap()  # A double scoop cannot split to fill just the fifth space.
    check_row(page, 4, 0)
    tap(page, 'Help')
    expect(guide).to_contain_text('Move one')
    expect(page.locator('#counter-title')).to_contain_text('Practice')
    expect(compare).to_be_hidden()
    expect(faces.locator('button:visible')).to_have_count(0)
    check_row(page, 2, 0)
    tap(page, 'Move one')
    check_row(page, 1, 1)
    page.keyboard.press('Escape')
    check_row(page, 4, 0)
    expect(page.locator('#counter-title')).not_to_contain_text('Practice')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 2 puffs each')

    # Dragging from the plate shares one even with the double scoop selected.
    expect(two).to_have_attribute('aria-pressed', 'true')
    drag(cdp, left, right, cancel=True)
    check_row(page, 4, 0)
    drag(cdp, left, right)
    check_row(page, 3, 1)
    expect(page.locator('#counter-reply')).to_contain_text('3 + 1 = 4')
    tap(page, 'Share a puff')
    left.tap()
    expect(left).to_have_attribute('aria-pressed', 'true')
    check_row(page, 3, 1)
    left.tap()
    expect(left).not_to_have_attribute('aria-pressed', 'true')
    left.press('Space')
    ember.tap()  # Whiskers must not cancel a pass waiting for its destination.
    expect(ember).to_have_attribute('aria-pressed', 'true')
    expect(left).to_have_attribute('aria-pressed', 'true')
    right.press('Enter')
    check_row(page, 2, 2)
    expect(page.locator('#counter-reply')).to_contain_text('2 + 2 = 4')
    assert saved(page) == before  # Equal helpings still need the bell.

    # A mouse button held across a touch drag must not ring on release.
    centre = farm['cauldron']['centre']
    x, y = centre(left)
    walking['touch'](cdp, 'touchStart', (0, x, y))
    walking['touch'](cdp, 'touchMove', (0, x + 18, y))
    page.mouse.move(*centre(page.locator('#counter-go')))
    page.mouse.down()
    walking['touch'](cdp, 'touchEnd')
    page.mouse.up()
    expect(page.locator('#counter-memory')).to_be_hidden()
    assert saved(page) == before

    right.tap()
    left.tap()
    check_row(page, 3, 1)
    drag(cdp, right, left)
    check_row(page, 4, 0)
    two.tap()
    right.tap()
    submit(page, 'Ring', 'over', '4 + 2 = 6')
    assert saved(page) == before
    page.get_by_role('button', name='Take one back').press('Enter')
    left.press('Space')
    left.press('Enter')
    submit(page, 'Ring', 'served', '2 × 2 = 2 + 2 = 4')
    expect(compare).to_be_hidden()
    placed = saved(page)
    assert placed[0]['progress'] == {**before[0]['progress'], 'supper': {'guests': 2, 'bites': 2}}
    pip = faces.get_by_role('button', name='Pip')
    pip.press('Enter')
    expect(pip).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#counter-reply')).to_have_attribute('data-result', 'served')
    expect(page.locator('#counter-reply')).to_contain_text('2 + 2 = 4')
    submit(page, 'Ring', 'served', '2 + 2 = 4')
    tap(page, 'Last table, 2 plates of 2')
    tap(page, 'Try 4 plates')
    check_row(page, 1, 1, 1, 1)
    expect(reply).to_contain_text('4 × 1 = 1 + 1 + 1 + 1 = 4')
    page.keyboard.press('Escape')
    check_row(page, 2, 2)
    expect(compare).to_be_hidden()
    assert saved(page) == placed

    # Two six-puff orders use different groups. Only the one actually served survives.
    tap(page, 'Next')
    check_row(page, 0, 0, 0)
    expect(pip).to_have_attribute('aria-pressed', 'false')
    tap(page, 'Scoop two')
    for plate in page.locator('#counter-spots button').all():
        plate.tap()
    drag(cdp, left, right)
    submit(page, 'Ring', 'uneven', '1 + 3 + 2 = 6')
    assert saved(page) == placed
    drag(cdp, right, left)
    submit(page, 'Ring', 'served', '3 × 2 = 2 + 2 + 2 = 6')
    table = saved(page)
    assert table[0]['progress']['supper'] == {'guests': 3, 'bites': 2}
    tap(page, 'Next')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 3 puffs each')
    check_row(page, 0, 0)
    left.tap()
    tap(page, 'Last table, 3 plates of 2')
    check_row(page, 2, 2, 2)
    expect(faces.locator('button:visible')).to_have_count(0)
    expect(reply).to_contain_text('3 × 2 = 2 + 2 + 2 = 6')
    expect(compare).to_have_accessible_name('Try 2 plates')
    expect(compare).to_have_text('Try 2 plates')
    compare.press('Enter')
    check_row(page, 3, 3)
    expect(page.locator('#counter-title')).to_have_text('What if? · 3 puffs each')
    expect(page.locator('#order-sample')).to_have_accessible_name('2 plates, 3 puffs each')
    expect(reply).to_contain_text('2 × 3 = 3 + 3 = 6')
    assert saved(page) == table
    tap(page, 'My 3 plates')
    check_row(page, 2, 2, 2)
    expect(page.locator('#counter-title')).to_contain_text('Last table')
    expect(page.locator('#order-sample')).to_have_accessible_name('3 plates, 2 puffs each')
    expect(reply).to_contain_text('3 × 2 = 2 + 2 + 2 = 6')
    tap(page, 'Try 2 plates')
    tap(page, 'Done')
    check_row(page, 1, 0)
    expect(compare).to_be_hidden()
    expect(reply).to_contain_text('1 + 0 = 1')
    expect(page.locator('#counter-title')).not_to_contain_text('What if?')
    expect(page.locator('#counter-memory')).to_have_accessible_name('Last table, 3 plates of 2')
    expect(ember).to_be_visible()
    tap(page, 'Back to Willowbank')
    tap(page, 'Back to the path')
    assert saved(page) == table
    print('Willowbank served equal groups and kept the table through a new draft and replay.')


def play_sample(page, *notes, keyboard=False):
    sample = page.locator('#play-part')
    expect(sample).to_have_accessible_name('Play sample, ' + ', '.join(notes))
    reply = page.locator('#counter-reply')
    before = reply.text_content()
    if keyboard:
        sample.press('Enter')
    else:
        sample.tap()
    expect(reply).to_have_text(before)


def gate(page, cdp):
    before = saved(page)
    walk_in(page, 1512, 456, GATE)
    tap(page, 'Tie ribbons')
    expect(page.locator('#counter-directions')).to_be_visible()
    expect(page.locator('#counter-directions')).to_contain_text('Repeat red, blue. Pick a ribbon, then tap a bar.')
    submit(page, 'Play', 'tangle', 'Bar 5.')
    expect(page.locator('#counter-faces button:visible')).to_have_count(0)
    play_sample(page, 'red', 'blue')
    expect(page.locator('#counter-spots .tangled')).to_have_accessible_name('Bar 5, blue')
    check_row(page, 'red', 'blue', 'red', 'blue', 'blue', 'blue', 'red', 'blue')
    assert saved(page) == before
    tap(page, 'Replay saved ribbons')
    expect(page.locator('#counter-compare')).to_be_hidden()
    play_sample(page, 'gold', keyboard=True)
    check_row(page, 'gold', 'gold', 'gold')
    tap(page, 'Back')
    red = page.get_by_role('button', name='red ribbon', exact=True)
    fifth = page.locator('#counter-spots button').nth(4)
    drag(cdp, red, fifth, cancel=True)
    expect(fifth).to_have_accessible_name('Bar 5, blue')
    drag(cdp, red, fifth)
    expect(fifth).to_have_accessible_name('Bar 5, red')
    assert saved(page) == before
    submit(page, 'Play', 'tied', 'Every bow')
    placed = saved(page)
    assert placed[0]['progress'] == {**before[0]['progress'], 'ribbons': {'part': ['red', 'blue'], 'repeats': 4}}
    submit(page, 'Play', 'tied', 'Every bow')
    tap(page, 'Help')
    play_sample(page, 'blue', 'gold')
    check_row(page, 'blue', 'gold', 'blue', 'gold')
    expect(page.locator('#counter-directions')).to_contain_text('Swap the last two')
    tap(page, 'Swap')
    expect(page.locator('#counter-directions')).to_contain_text('Swap them back')
    check_row(page, 'blue', 'gold', 'gold', 'blue')
    tap(page, 'Back')
    check_row(page, *(['red', 'blue'] * 4))
    tap(page, 'Next')
    expect(page.locator('#counter-spots button')).to_have_count(9)
    submit(page, 'Play', 'tangle', 'Bar 3.')
    tap(page, 'Next')
    check_row(page, 'red', 'gold', 'blue', 'empty', 'empty', 'empty')
    submit(page, 'Play', 'tangle', 'Bar 4.')
    assert saved(page) == placed
    tap(page, 'My tune')
    for colour, bar in [('gold', 4), ('blue', 2)]:
        page.get_by_role('button', name=colour + ' ribbon').press('Enter')
        page.get_by_role('button', name=f'Bar {bar}, empty').press('Space')
    submit(page, 'Play', 'tangle', 'Bar 3.')
    expect(page.locator('#counter-directions')).to_contain_text('gold, blue, empty')
    play_sample(page, 'gold', 'blue', 'empty')
    expect(page.locator('#counter-spots .tangled')).to_have_accessible_name('Bar 3, empty')
    check_row(page, 'gold', 'blue', 'empty', 'gold', 'blue', 'empty')
    tap(page, 'red ribbon')
    tap(page, 'Bar 6, empty')
    play_sample(page, *TUNE['part'], keyboard=True)
    check_row(page, *(TUNE['part'] * 2))
    assert saved(page) == placed
    return placed


def recover_tune(page, placed):
    # The put succeeds, then its transaction fails. Keep the old gate on disk.
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    submit(page, 'Play', 'song', 'Bramble')
    tap(page, 'Back to ' + GATE)
    tap(page, 'Back to the path')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert farm['get_farms'](page) == placed
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    restored = {**placed[0]['progress'], 'ribbons': TUNE}
    assert json.loads(copy)['progress'] == restored
    tap(page, 'Close grown-up panel')
    valley['import_copy'](page, copy, 'Bee')
    print('An aborted write kept the old gate. The exported copy recovered the new tune.')
    return restored


def play_outside(page, label, lowest, pitches, control='#counter-open'):
    # At 568 × 320 the old caption covered the whole table. Wait for the
    # resized camera and test that the decoration fits above the real panel.
    expect(page.locator(control)).to_be_focused()
    page.wait_for_function("""y => {
      const {camera} = window.__worldWalk();
      const canvas = document.querySelector('#game canvas');
      const screen = canvas.getBoundingClientRect();
      // Léon’s landing zooms out to show the boat below the walker.
      const foot = screen.y + (y - camera.y) * screen.height / camera.height;
      return screen.height === 320 && Math.abs(camera.height * camera.zoom - canvas.height) < 1 &&
        foot > 0 && foot < document.querySelector('#valley').getBoundingClientRect().top;
    }""", arg=lowest)
    # Record the notes scheduled through Web Audio, including repeated pitches.
    page.evaluate("""() => {
      window.notes = [];
      const set = AudioParam.prototype.setValueAtTime;
      window.releaseAudio = () => { AudioParam.prototype.setValueAtTime = set; };
      AudioParam.prototype.setValueAtTime = function(value, ...args) {
        if (value > 20) window.notes.push(value);
        return set.call(this, value, ...args);
      };
    }""")
    try:
        play = page.get_by_role('button', name=label, exact=True)
        play.press('Enter')
        expect(page.locator('#craft .counting')).to_be_visible()
        expect(page.locator('#craft .counting')).to_have_count(0)
        assert page.evaluate('window.notes') == pitches
    finally:
        page.evaluate('window.releaseAudio()')


def morning(page, placed, restored):
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    tap(page, 'Open valley map')
    tap(page, 'Sleep until morning')
    tap(page, 'Back to the path')
    both = saved(page)
    assert len(both) == 2 and placed[0] in both
    bee = next(row for row in both if row['picture'] == '1')
    assert bee['progress'] == {**restored, 'day': {**restored['day'], 'phase': 'paper'}}
    farm['reload_farm'](page, 'Bee')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.set_viewport_size({'width': 568, 'height': 320})
    play_outside(page, 'Count 3 plates of 2 puffs, 6 in all', 504 + 56, [392, 493.88] * 3)
    tap(page, 'Serve Ember')
    check_row(page, 0, 0)
    tap(page, 'Last table, 3 plates of 2')
    check_row(page, 2, 2, 2)
    tap(page, 'Try 2 plates')
    check_row(page, 3, 3)
    tap(page, 'Back to Willowbank')
    tap(page, 'Map')
    tap(page, 'Travel to ' + GATE)
    play_outside(page, 'Play gold, blue, red 2 times', 456 + 44, [659.25, 523.25, 392] * 2)
    page.set_viewport_size({'width': 1024, 'height': 768})
    tap(page, 'Tie ribbons')
    submit(page, 'Play', 'tangle', 'Bar 5.')
    tap(page, 'Replay saved ribbons')
    check_row(page, *(TUNE['part'] * 2))
    tap(page, 'Play')
    expect(page.locator('#counter-spots .playing').last).to_be_visible()
    tap(page, 'Back')
    tap(page, 'Back to ' + GATE)
    assert saved(page) == both
    print('Both farms survived offline sleep. The table and personal tune replayed without a save.')


def temporary_visits(page):
    before = farm['get_farms'](page)
    # Each placement alone warrants a backup, even with no day, pickups or repairs.
    for place, field, value, actions in (
        ('Willowbank', 'supper', {'guests': 2, 'bites': 2},
         ('Serve Ember', 'Scoop two', 'Plate 1, 0 puffs', 'Plate 2, 0 puffs', 'Ring')),
        (GATE, 'ribbons', {'part': ['red', 'blue'], 'repeats': 4},
         ('Tie ribbons', 'red ribbon', 'Bar 5, blue', 'Play')),
    ):
        page.reload()
        farm['explore'](page)
        for action in ('Open valley map', 'Travel to ' + place, *actions, 'Back to ' + place):
            tap(page, action)
        expect(page.locator('#craft button')).to_be_visible()
        expect(page.locator('#counter-open')).to_be_focused()
        page.locator('#visit-room').tap()
        page.locator('#library-grown-up summary').tap()
        expect(page.locator('#library-backup-note')).to_be_visible()
        progress = json.loads(farm['download'](page, 'Save a copy'))['progress']
        assert progress[field] == value and not progress['places'] and not progress['picked']
        assert not ({'day', 'bridge', 'supper', 'ribbons'} - {field}).intersection(progress)
    assert farm['get_farms'](page) == before
    print('Each temporary placement alone offered a backup at the Library door.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 1024, 'height': 768})
                probe = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE']
                page.add_init_script(probe + '''
                  window.__voiceProbe.voices = [
                    {name: 'Basic', lang: 'en-US', localService: true, default: true},
                    {name: 'Siri test', lang: 'en-US', localService: true}
                  ];
                ''')
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                tap(page, 'Close grown-up panel')
                old = {'format': 'learning-garden-world-farm', 'version': 1,
                       'progress': {'day': {'phase': 'dusk', 'lantern': 'blue', 'pennant': 'coral'},
                                    'bag': {'petal': 2, 'acorn': 1}, 'job': 'barn', 'bridge': {'span': 2, 'length': 3},
                                    'ribbons': {'part': ['gold'], 'repeats': 3}}}
                valley['import_copy'](page, json.dumps(old).encode(), 'Sunflower')
                cdp = page.context.new_cdp_session(page)
                kitchen(page, cdp)
                placed = gate(page, cdp)
                cdp.detach()
                restored = recover_tune(page, placed)
                morning(page, placed, restored)
                temporary_visits(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
