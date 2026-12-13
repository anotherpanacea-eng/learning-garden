"""Take the skiff detour during Dot’s errand, then revisit an older farm offline."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm, walk, tap = valley['farm'], valley['walking'], valley['tap']
use = valley['parity']['use']
day = {'phase': 'cloth', 'lantern': 'coral'}
mended = {'state': 'mended', 'version': 1, 'colour': 0}


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return farm['get_farms'](page)


def travel(page, stop):
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Go to Brook mill', exact=True)).to_be_visible()
    tap(page, 'Travel to ' + stop)
    tap(page, 'Back to the path')


def wick(page):
    expect(page.locator('#guide-line')).to_be_hidden()
    expect(page.locator('#wick-go')).to_have_text('Walk to mill')
    expect(page.locator('#wick-go')).to_be_visible()
    page.wait_for_function('() => !window.__worldWalk().pointer')


def missing_shell(page):
    expect(page.locator('#wick-go')).to_be_hidden()
    expect(page.locator('#guide-line')).to_be_visible()
    expect(page.locator('#guide-line')).to_contain_text('boat potion')
    expect(page.locator('#hear-guide')).to_be_visible()
    page.wait_for_function('() => window.__worldWalk().pointer?.x === 1128')


def crossing(page, x, y, shore):
    walk['wait_for_position'](page, x, y)
    expect(page.locator('#round-world-message')).to_contain_text(f'You reached the {shore}.')


def detour(page):
    seed = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'day': day, 'places': {'barn': mended}, 'job': 'shopA', 'bag': {'shell': 2, 'acorn': 2}}}
    valley['import_copy'](page, json.dumps(seed).encode(), 'Sunflower')
    before = saved(page)
    assert before[0]['progress']['job'] == 'shopA'
    travel(page, 'Lake ferry')
    wick(page)
    # The public ferry already works. Its landing is also the skiff's destination.
    tap(page, 'Sail to the island')
    crossing(page, 1320, 1128, 'island')
    use(page, 1272, 1080, 'Sail to the mainland')
    crossing(page, 1320, 888, 'mainland')
    use(page, 1176, 888, 'Visit the boat')
    expect(page.locator('#skiff-board')).to_be_hidden()
    expect(page.locator('#skiff-welcome')).to_be_hidden()
    tap(page, 'Close request')
    wick(page)
    assert saved(page) == before

    # Close without pressing I’ll help so neither acceptance path can mask the other.
    tap(page, 'Visit the boat')
    tap(page, 'Use this recipe')
    tap(page, 'Close request')
    missing_shell(page)
    chosen = saved(page)
    assert chosen[0]['progress']['job'] == 'boat' and chosen[0]['progress']['day'] == day
    tap(page, 'Wick')
    wick(page)
    tap(page, 'Visit the boat')
    tap(page, 'I’ll help')
    missing_shell(page)
    tap(page, 'Wick')
    wick(page)
    tap(page, 'Repairs')
    missing_shell(page)
    assert saved(page) == chosen

    valley['parity']['move_close'](page, 1128, 888, 'Pick a shell')
    tap(page, 'Pick a shell')
    expect(page.locator('#guide-line')).to_contain_text('cauldron')
    travel(page, 'Farm')
    use(page, 360, 408, 'Open the cauldron')
    expect(page.locator('#recipe-jug')).to_have_attribute('aria-label', '1 section of 3')
    for item in ['Add a shell'] * 3 + ['Add an acorn'] * 2:
        tap(page, item)
    for level in (1, 2):
        tap(page, 'Fill to mark 1 of 6')
        tap(page, 'Pour')
        expect(page.locator('#poured-jug .filled')).to_have_count(level)
        tap(page, 'Stir')
        feedback = 'It needs more water.' if level == 1 else 'A mending potion!'
        expect(page.locator('#round-message')).to_contain_text(feedback)
    tap(page, 'Carry the potion')
    carrying = saved(page)
    assert carrying[0]['progress']['potion']
    tap(page, 'Wick')
    travel(page, 'Willowbank')
    use(page, 1656, 552, 'Visit the first shop')
    expect(page.locator('#potion-target')).to_have_text('Your potion is for the boat.')
    expect(page.locator('#select-request')).to_be_hidden()
    expect(page.locator('#skiff-board')).to_be_hidden()
    tap(page, 'Close request')
    wick(page)
    assert saved(page) == carrying

    tap(page, 'Repairs')
    travel(page, 'Lake ferry')
    use(page, 1176, 888, 'Visit the boat')
    shore = walk['position'](page)
    page.get_by_role('button', name='Offer potion').focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')  # repeat across the change of controls
    page.keyboard.up('Enter')
    expect(page.locator('#barn-result')).to_contain_text('The boat is mended!')
    board = invitation(page)
    after = saved(page)
    progress = after[0]['progress']
    assert progress['places']['boat']['state'] == 'mended'
    assert not progress['potion'] and progress['job'] == 'shopA' and progress['day'] == day
    assert progress['bag']['shell'] == progress['bag']['acorn'] == 0

    cdp = page.context.new_cdp_session(page)
    x, y = farm['cauldron']['centre'](board)
    walk['touch'](cdp, 'touchStart', (0, x, y))
    walk['touch'](cdp, 'touchCancel')
    expect(board).to_be_visible()
    walk['touch'](cdp, 'touchStart', (0, x, y))
    walk['touch'](cdp, 'touchMove', (0, x, board.bounding_box()['y'] - 10))
    walk['touch'](cdp, 'touchEnd')
    expect(board).to_be_visible()
    tap(page, 'Stay ashore')
    assert walk['position'](page) == shore
    tap(page, 'Visit the boat')
    invitation(page)
    page.keyboard.press('Escape')
    expect(page.locator('#barn-request')).to_be_hidden()
    assert walk['position'](page) == shore

    tap(page, 'Visit the boat')
    page.locator('#close-request').focus()
    page.keyboard.press('Tab')
    expect(board).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#barn-request')).to_be_hidden()
    crossing(page, 1320, 1128, 'island')
    expect(page.locator('#farm')).to_be_focused()
    expect(page.locator('#guide-line')).to_be_visible()
    use(page, 1272, 1080, 'Sail to the mainland')
    crossing(page, 1320, 888, 'mainland')
    assert saved(page) == after


def invitation(page):
    expect(page.get_by_role('dialog', name='Otter’s skiff')).to_be_visible()
    expect(page.locator('#skiff-welcome')).to_be_visible()
    board = page.locator('#skiff-board')
    expect(board).to_have_accessible_name('Sail to the island')
    for button in (board, page.locator('#skiff-stay'), page.locator('#close-request')):
        expect(button).to_be_visible()
        assert button.evaluate('''el => {
          const r = el.getBoundingClientRect();
          return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.top >= 0 &&
            r.right <= innerWidth && r.bottom <= innerHeight &&
            el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
        }'''), button
    return board


def previous_repair(page):
    old = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': {
        'day': day, 'places': {'barn': mended, 'boat': mended}, 'job': 'shopA', 'potion': True,
        'broom': True, 'school': 'fire', 'mail': {'carried': 'shell'}, 'bag': {'petal': 3}}}
    valley['import_copy'](page, json.dumps(old).encode(), 'Bee')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
    before = saved(page)
    page.context.set_offline(True)
    page.set_viewport_size({'width': 375, 'height': 667})
    farm['reload_farm'](page, 'Bee')
    travel(page, 'Lake ferry')
    tap(page, 'Wick')
    use(page, 1176, 888, 'Visit the boat')
    tap(page, 'Close request')
    tap(page, 'Fly on the broom')
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Visit the boat')
    invitation(page).tap()
    crossing(page, 1320, 1128, 'island')
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#potion-bag')).to_be_visible()
    expect(page.locator('#mail-bag')).to_be_visible()
    wick(page)
    tap(page, 'Open valley map')
    expect(page.get_by_role('button', name='Go to Brook mill', exact=True)).to_be_visible()
    expect(page.locator('#day-placements')).to_contain_text('coral lantern')
    assert saved(page) == before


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
                detour(page)
                previous_repair(page)
                assert not errors, errors
                print('Boatkeeper: repair detour, two sixths, optional passage, ferry and offline return passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
