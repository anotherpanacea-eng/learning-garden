"""Visit the island through the ferry on both sides of the long rain, offline."""
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

nest = runpy.run_path(str(Path(__file__).with_name('world-nest-browser.py')))
farm, walk, tap = nest['farm'], nest['walk'], nest['tap']
dragon = 'Meet the little dragon'
pictures = ['Sunflower', 'Bee', 'Snail', 'Frog', 'Moon', 'Owl', 'Sprig', 'Mushroom', 'Strawberry']
plans = ['wall', 'sponge', 'some-of-each', None]


def seed(page):
    # Load real farm records. The island itself is reached exclusively through play.
    farms = []
    for i in range(len(pictures)):
        plan = plans[i // 2] if i < 8 else None
        iv = {'started': True, 'ended': True, 'page': True}
        if plan:
            iv['plan'] = plan
        vi = {'started': True, 'plan': 'small'}
        if i < 8:
            vi['warned'] = True
        story = {'page': True, 'celebrated': True, 'acts': {
            'III': {'started': True, 'page': True, 'ended': True}, 'IV': iv,
            'V': {'started': True, 'page': True, 'ended': True}, 'VI': vi}}
        farms.append({'story': story, 'egg': bool(i % 2)})
    page.evaluate("""async farms => {
      const {openFarmStore} = await import('./farm-store.mjs');
      const {emptyProgress} = await import('./farm-data.mjs');
      const store = await openFarmStore(indexedDB);
      for (const [picture, state] of Object.entries(farms)) {
        const progress = {...emptyProgress(), ...state, job:'barn', broom:false, school:null,
          bag:{petal:1, acorn:1}, day:{phase:'cloth', lantern:'coral'}};
        const result = await store.create({id: crypto.randomUUID(), picture, progress});
        if (result.status !== 'saved') throw Error(result.status);
      }
    }""", farms)


def island(page, label):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Lake ferry')
    if label == dragon:
        expect(page.locator('#day-text')).to_contain_text(re.compile('dragon', re.I))
        expect(page.locator('#day-text')).not_to_contain_text(re.compile('hum to the egg|look for an egg', re.I))
    tap(page, 'Back to the path')
    tap(page, 'Sail to the island')
    walk['wait_for_position'](page, 1320, 1128)
    nest['move_close'](page, 1368, 1176, label)
    expect(page.locator('#farm-action')).to_have_text(label)
    expect(page.locator('#island-nest')).to_be_hidden()


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    seed(page)
    page.context.set_offline(True)
    dialog = page.locator('#island-nest')
    field = page.locator('#nest-song')
    reply = page.locator('#nest-reply')

    def drawing():
        return field.evaluate('canvas => canvas.toDataURL()')

    def records():
        expect(page.locator('#visit-status')).to_have_text('Farm saved.')
        return {row['picture']: row for row in farm['get_farms'](page)}

    def switch(i):
        farm['panel'](page)
        tap(page, 'Choose a farm')
        farm['pick_farm'](page, pictures[i])

    for i in range(8):
        farm['reload_farm'](page, pictures[i])
        before = records()
        original = before[str(i)]
        assert original['progress']['egg'] == bool(i % 2)
        iv = original['progress']['story']['acts']['IV']
        assert iv.get('plan') == plans[i // 2]
        island(page, dragon)
        expect(page.locator('#farm-action canvas.stamp')).to_be_visible()
        tap(page, dragon)
        expect(dialog).to_be_visible()
        expect(dialog).to_have_attribute('data-hatched', 'true')
        expect(page.locator('#nest-hint')).to_contain_text('hatched')
        expect(page.locator('#round-world-message')).not_to_contain_text('warm dragon egg')
        expect(reply).not_to_contain_text('hic')
        assert dialog.evaluate('el => el.scrollWidth <= el.clientWidth')
        awake = drawing()
        tap(page, 'High hum')
        expect(reply).to_contain_text('high')
        assert drawing() != awake
        tap(page, 'Close nest')
        expect(page.locator('#farm-action')).to_be_focused()
        current = records()
        updated = current[str(i)]
        assert updated['progress'] == {**original['progress'], 'egg': True}
        assert updated['revision'] == original['revision'] + int(i % 2 == 0)
        assert current == {**before, str(i): updated}
        tap(page, dragon)
        expect(dialog).to_be_visible()
        assert drawing() == awake
        tap(page, 'Close nest')
        assert records() == current

    # No reload between these switches. Restore the intact shell and the old
    # two-tap discovery flow, then the awake dragon on the original farm.
    switch(8)
    island(page, 'Look at the egg')
    tap(page, 'Look at the egg')
    expect(dialog).to_be_hidden()
    expect(page.locator('#round-world-message')).to_contain_text('warm dragon egg')
    tap(page, 'Hum to the egg')
    expect(dialog).to_have_attribute('data-hatched', 'false')
    expect(page.locator('#nest-hint')).to_contain_text('on the egg')
    assert drawing() != awake
    tap(page, 'Low hum')
    expect(reply).to_contain_text('low')
    tap(page, 'Close nest')
    switch(0)
    island(page, dragon)
    tap(page, dragon)
    expect(dialog).to_be_visible()
    assert drawing() == awake
    expect(reply).not_to_contain_text('low')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 320, 'height': 568})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                play(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Island hatch: all four rain outcomes, both discoveries, offline replay and farm switching passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
