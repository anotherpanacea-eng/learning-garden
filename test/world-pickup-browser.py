"""A directed tap picks one ingredient. Ordinary walks and interruptions pick none."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walk, tap = farm['walking'], farm['tap']
point, arrive = walk['tap_visible'], walk['wait_for_position']


def set_out(page, x, y):
    start = walk['position'](page)
    point(page, x, y)
    walk['wait_for_motion'](page, start)
    assert walk['state'](page)['routeSteps'] > 0


def play(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    farm['create'](page, 'Sunflower')
    records = farm['get_farms']
    empty = records(page)
    petals, acorns = page.locator('#bag-petal'), page.locator('#bag-acorn')

    # Change direction to bare ground just below the flower, still on its tile.
    set_out(page, 744, 312)
    point(page, 312, 332)
    arrive(page, 312, 312)
    expect(petals).to_have_text('0')
    assert records(page) == empty
    page.get_by_role('button', name='Pick a moonpetal', exact=True).press('Enter')
    expect(page.locator('.just-picked #bag-petal')).to_have_text('1')
    assert not page.locator('.just-picked').evaluate('el => el.getAnimations().length')
    expect(petals).to_have_text('1')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    first = records(page)
    assert first[0]['progress']['picked'] == ['petal-farm']

    # Watch the whole approach, including the flower at 552, the other acorn
    # at 648 and the last few frames before the automatic pick at 744.
    page.evaluate("""() => {
        const action = document.getElementById('farm-action');
        window.pickPrompts = [];
        window.watchPicks = new MutationObserver(() => {
            if (!action.hidden && action.textContent.startsWith('Pick ')) {
                window.pickPrompts.push(action.textContent);
            }
        });
        window.watchPicks.observe(action, {attributes: true, childList: true});
    }""")
    set_out(page, 744, 312)
    assert records(page) == first, 'starting a walk must not save a pickup'
    expect(acorns).to_have_text('1')
    prompts = page.evaluate('() => { watchPicks.disconnect(); return pickPrompts; }')
    assert not prompts, prompts
    expect(petals).to_have_text('1')
    expect(page.locator('.just-picked #bag-acorn')).to_have_text('1')
    expect(page.locator('.just-picked')).to_have_count(1)
    expect(page.locator('#round-world-message')).to_contain_text('Picked an acorn.')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    picked = records(page)
    assert picked[0]['progress']['picked'] == ['petal-farm', 'acorn-meadow']

    # After a map interruption, walking to that same tile must not revive the pick.
    set_out(page, 456, 408)
    tap(page, 'Open valley map')
    tap(page, 'Back to the path')
    assert not walk['state'](page)['routeSteps']
    point(page, 456, 428)
    arrive(page, 456, 408)
    expect(page.get_by_role('button', name='Pick an acorn', exact=True)).to_be_visible()
    assert records(page) == picked
    point(page, 456, 408)
    expect(acorns).to_have_text('2')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    kept = records(page)[0]
    assert kept['progress']['picked'] == ['petal-farm', 'acorn-meadow', 'acorn-path']
    assert kept['progress']['bag'] == {'petal': 1, 'acorn': 2}
    assert kept['revision'] == empty[0]['revision'] + 3

    set_out(page, 792, 408)
    farm['panel'](page)
    tap(page, 'Choose a farm')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    point(page, 312, 332)
    arrive(page, 312, 312)
    expect(acorns).to_have_text('0')
    expect(petals).to_have_text('0')
    both = records(page)
    assert len(both) == 2 and kept in both
    other = next(row for row in both if row['id'] != kept['id'])
    assert other['progress']['picked'] == [] and other['progress']['bag'] == {'petal': 0, 'acorn': 0}

    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(petals).to_have_text('1')
    expect(acorns).to_have_text('2')
    assert records(page) == both
    assert not walk['state'](page)['routeSteps']


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion='reduce',
                                        viewport={'width': 844, 'height': 390})
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                play(page)
                assert not errors, errors
                print('Pickup: directed walk, ground, keyboard, redirects, map, separate farms and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
