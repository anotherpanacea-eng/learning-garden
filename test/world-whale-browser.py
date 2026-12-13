"""Call a whale on the path and on a broom without changing either farm."""
import json
import math
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name('world-valley-browser.py')))
farm, walk, tap = valley['farm'], valley['walking'], valley['tap']
use = valley['parity']['use']


def restore(page, picture, **progress):
    seed = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': progress}
    valley['import_copy'](page, json.dumps(seed).encode(), picture)


def centre(button):
    box = button.bounding_box()
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def wearing(wand, hat=None):
    expect(wand).to_have_accessible_name('Whale spell')
    expect(wand).to_have_accessible_description(re.compile(hat) if hat else '')


def taps(page, cdp):
    crown, flower, bow = (page.locator('#' + hat + '-star') for hat in ('crown', 'flower', 'bow'))
    turn, status, school = (page.locator('#whale-' + name) for name in ('turn', 'status', 'school'))
    expect(turn).to_be_disabled()
    expect(school).to_contain_text('Visions')
    crown.tap()
    expect(status).to_contain_text('crown')
    bow.press('Enter')
    expect(status).to_contain_text('bow')
    turn.focus()
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(status).to_contain_text('Back')
    expect(status).to_contain_text('crown')
    turn.click()
    expect(status).to_contain_text('bow')

    # A separate example and a full circuit of borrowed schools leave this trip intact.
    picture = page.locator('#whale-picture')
    def still():
        return picture.evaluate('canvas => canvas.toDataURL()')
    original = still()
    page.locator('#whale-show').tap()
    expect(page.locator('#whale-hint')).to_be_visible()
    page.locator('#whale-continue').tap()
    assert still() == original
    expect(flower).to_have_attribute('aria-pressed', 'false')
    looks = {}
    for _ in range(7):
        looks[school.inner_text().strip()] = still()
        school.tap()
    assert set(looks) == {'Music', 'Fire', 'Earth', 'Air', 'Water', 'Visions', 'Invisibility'}
    assert len(set(looks.values())) == 7 and still() == original
    turn.tap()
    expect(status).to_contain_text('crown')
    x, y = centre(flower)
    for event, buttons in [('mousePressed', 1), ('mouseReleased', 0)]:
        cdp.send('Input.dispatchMouseEvent', {'type': event, 'pointerType': 'pen', 'button': 'left',
                 'buttons': buttons, 'x': x, 'y': y, 'clickCount': 1})
    expect(status).to_contain_text('All awake')
    expect(status).to_contain_text('flower')
    for star in (crown, flower, bow):
        expect(star).to_have_attribute('aria-pressed', 'true')
    page.locator('#whale-sound').tap()
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')


def strokes(page, cdp):
    fresh, turn, status = (page.locator('#whale-' + name) for name in ('new', 'turn', 'status'))
    fresh.tap()
    stars = page.locator('#whale-field button')
    expect(turn).to_be_disabled()
    left, middle, right = sorted(stars.all(), key=centre)
    start, finish = (0, *centre(left)), (1, *centre(right))
    touch = walk['touch']
    touch(cdp, 'touchStart', start)
    touch(cdp, 'touchMove', (0, *centre(right)))
    touch(cdp, 'touchCancel')
    touch(cdp, 'touchStart', start)
    touch(cdp, 'touchStart', start, finish)
    touch(cdp, 'touchEnd')
    # Ending outside the sky (over a control) leaves the old sky alone.
    page.mouse.move(*centre(left))
    page.mouse.down()
    page.mouse.move(*centre(page.locator('#whale-close')))
    page.mouse.up()
    expect(page.locator('#whale-sky')).to_be_visible()
    expect(turn).to_be_disabled()
    for star in stars.all():
        expect(star).to_have_attribute('aria-pressed', 'false')

    # Begin on a star. Cross the middle star between two widely spaced samples.
    x, y = centre(middle)
    touch(cdp, 'touchStart', start)
    for point in [(x - 100, y), (x + 100, y), centre(right)]:
        touch(cdp, 'touchMove', (0, *point))
    touch(cdp, 'touchEnd')
    for star in stars.all():
        expect(star).to_have_attribute('aria-pressed', 'true')
    expect(status).to_contain_text(right.get_attribute('id').split('-')[0])
    turn.tap()
    expect(status).to_contain_text(left.get_attribute('id').split('-')[0])

    # The first mouse sample is already beyond a star. Only the connector can wake it.
    fresh.tap()
    box = page.locator('#whale-field').bounding_box()
    x0, y0 = box['x'] + box['width'] * .6, box['y'] + box['height'] * .8
    star = min(stars.all(), key=lambda s: math.dist(centre(s), (x0, y0)))
    x, y = centre(star)
    scale = star.bounding_box()['width'] / math.hypot(x - x0, y - y0)
    page.mouse.move(x + (x - x0) * scale, y + (y - y0) * scale)
    page.mouse.down()
    page.mouse.move(x + (x - x0) * scale, y + (y - y0) * scale + 12)
    page.mouse.up()
    expect(star).to_have_attribute('aria-pressed', 'true')
    return star.get_attribute('id').split('-')[0]


def visit(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    wand, sky = page.locator('#whale-wand'), page.locator('#whale-sky')
    expect(wand).to_be_hidden()
    restore(page, 'Sunflower', bag={'petal': 3}, picked=[], potion=True, job='barn', places={})
    expect(wand).to_be_hidden()
    use(page, 360, 408, 'Open the cauldron')
    tap(page, 'Choose Visions magic')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(page.get_by_role('button', name='Cast shadows · Visions')).to_be_visible()
    tap(page, 'Carry the potion')
    before = farm['get_farms'](page)
    assert before[0]['progress']['potion']
    here = walk['position'](page)
    wand.tap()
    expect(sky).to_be_visible()
    cdp = page.context.new_cdp_session(page)
    taps(page, cdp)
    page.locator('#whale-close').tap()
    wearing(wand, 'flower')

    # A return to an already awake star replaces the last loan.
    wand.tap()
    page.locator('#crown-star').tap()
    page.locator('#bow-star').press('Enter')
    page.locator('#whale-turn').press('Enter')
    page.keyboard.press('Escape')
    expect(wand).to_be_focused()
    wearing(wand, 'crown')

    # A miss after reaching the bow leaves it on the whale.
    wand.tap()
    page.locator('#bow-star').tap()
    field = page.locator('#whale-field')
    box = field.bounding_box()
    field.tap(position={'x': box['width'] * .9, 'y': box['height'] * .85})
    page.locator('#whale-close').tap()
    wearing(wand, 'bow')

    # The demonstration can't put a hat back on a fresh sky.
    wand.tap()
    page.locator('#flower-star').tap()
    expect(page.locator('#whale-status')).to_contain_text('flower')
    page.locator('#whale-new').tap()
    page.locator('#whale-show').tap()
    page.locator('#whale-continue').tap()
    page.locator('#whale-close').tap()
    wearing(wand)

    wand.tap()
    hat = strokes(page, cdp)
    cdp.detach()
    page.locator('#whale-close').tap()
    expect(wand).to_be_focused()
    wearing(wand, hat)
    expect(page.locator('#potion-bag')).to_be_visible()
    assert walk['position'](page) == here
    assert farm['get_farms'](page) == before
    use(page, 264, 408, 'Talk to the neighbour')
    valley['parity']['finish_building'](page, 3)
    wearing(wand, hat)


def broom(page):
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size({'width': 390, 'height': 680})
    restore(page, 'Bee', school='fire', broom=True, mail={'carried': 'shell'}, job='shopA',
            places={'barn': {'state': 'mended', 'version': 1, 'colour': 0}})
    before = farm['get_farms'](page)
    wand, sky, turn, status = (page.locator('#whale-' + name) for name in ('wand', 'sky', 'turn', 'status'))
    wearing(wand)
    tap(page, 'Fly on the broom')
    origin = walk['position'](page)
    page.keyboard.down('ArrowRight')
    walk['wait_for_motion'](page, origin)
    wand.tap()
    page.keyboard.up('ArrowRight')
    expect(page.locator('#whale-school')).to_contain_text('Fire')
    expect(page.locator('#whale-sound')).to_have_attribute('aria-pressed', 'true')
    here = walk['position'](page)

    # Turn as soon as the first star wakes. Only a second turn can reach the far end.
    left, _, right = sorted(page.locator('#whale-field button').all(), key=centre)
    page.mouse.move(*centre(left))
    page.mouse.down()
    page.mouse.move(*centre(right))
    page.mouse.up()
    expect(left).to_have_attribute('aria-pressed', 'true')
    page.set_viewport_size({'width': 680, 'height': 390})
    expect(status).to_contain_text('…')
    turn.tap()
    expect(status).to_contain_text('Back')
    expect(status).not_to_contain_text('…', timeout=10000)
    expect(right).to_have_attribute('aria-pressed', 'false')
    turn.tap()
    expect(right).to_have_attribute('aria-pressed', 'true', timeout=10000)
    # Escape mid-swim lends the last star reached, never the new destination.
    reached = right.get_attribute('id').split('-')[0]
    left.tap()
    expect(status).to_contain_text('…')
    page.keyboard.press('Escape')
    expect(sky).to_be_hidden()
    expect(wand).to_be_focused()
    wearing(wand, reached)
    expect(page.locator('#broom-mode')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#mail-bag')).to_be_visible()
    assert walk['position'](page) == here
    assert farm['get_farms'](page) == before


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walk['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(viewport={'width': 1024, 'height': 768}, has_touch=True,
                                        reduced_motion='reduce', service_workers='block')
                page.set_default_timeout(12000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                visit(page, f'http://127.0.0.1:{server.server_port}')
                broom(page)
                assert not errors, errors
                print('Whale trails, star hats, returns, borrowed magic, interruptions and both farms passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
