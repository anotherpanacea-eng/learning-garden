"""Play both market days, carry a single basket, and check visit boundaries."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

reed = runpy.run_path(str(Path(__file__).with_name('world-reed-browser.py')))
farm, walking, tap = reed['farm'], reed['walking'], reed['tap']


def load(page, picture):
    progress = {'day': {'phase': 'fly', 'lantern': 'blue', 'colour': 'coral'}, 'job': 'barn', 'story': {'page': True},
                'mail': {'delivered': 'leaf', 'carried': 'shell'}}
    data = {'format': 'learning-garden-world-farm', 'version': 1, 'progress': progress}
    reed['valley']['import_copy'](page, json.dumps(data).encode(), picture)


def ferry(page):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Lake ferry')
    expect(page.locator('#boats-open')).to_be_visible()


def place(page, n):
    for _ in range(n):
        page.locator('[data-move=place]').press('Enter')


def visit(page):
    tap(page, 'Floating market')
    expect(page.locator('#boats-bank')).to_have_text('9 on the bank')
    expect(page.locator('[data-move=lift]')).to_be_disabled()
    expect(page.locator('[data-move=pull]')).to_be_disabled()


def spare(page):
    place(page, 9)
    tap(page, 'Add one more basket')
    place(page, 1)
    expect(page.locator('#boats-tally')).to_have_text('10 baskets · 3 lots · 6 bundles · 1 basket waiting')


def play(page):
    load(page, 'Sunflower')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = reed['saved'](page)
    ferry(page)
    visit(page)
    for width, height in [(320, 568), (390, 844), (568, 320)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert page.locator('#boats').evaluate('el => el.scrollWidth <= el.clientWidth')
        for box in page.locator('#boats button:visible').all():
            size = box.bounding_box()
            assert min(size['height'], size['width']) >= 44, size
    page.set_viewport_size({'width': 320, 'height': 568})
    place(page, 6)
    tap(page, 'Set these aside for supper')
    expect(page.locator('#boats-bank')).to_have_text('3 in the skiff')
    expect(page.locator('#boats-edits')).to_be_hidden()
    tap(page, 'Put them back')
    place(page, 3)
    tap(page, 'Pull a lot apart')
    expect(page.locator('[data-move=keeper]')).to_be_hidden()
    place(page, 3)
    tap(page, 'Add one more basket')
    place(page, 1)
    tap(page, 'Take one back')
    place(page, 1)
    tally = page.locator('#boats-tally')
    old = tally.inner_text()
    tap(page, 'A hint')
    tap(page, 'Show me')
    tap(page, 'Next')
    expect(tally).to_contain_text('2 bundles')
    tap(page, 'Next')
    expect(tally).to_contain_text('4 bundles')
    tap(page, 'Back to my baskets')
    expect(page.locator('#boats-demo')).to_be_focused()
    expect(tally).to_have_text(old)
    tap(page, 'Leave it at the landing')
    expect(page.locator('#boats-edits')).to_be_hidden()
    tap(page, 'Fresh market day')
    place(page, 9)
    expect(page.locator('[data-move=keeper]')).to_be_hidden()
    expect(page.locator('#boats-note')).to_contain_text('Three more bundles?')
    tap(page, "Bring Pip's three more")
    place(page, 3)
    expect(tally).to_contain_text('8 bundles')
    tap(page, 'Pull a lot apart')
    expect(page.locator('[data-move=pip]')).to_be_disabled()
    tap(page, 'Leave it')
    expect(page.locator('#boats-open')).to_be_focused()
    page.set_viewport_size({'width': 820, 'height': 1180})
    tap(page, 'Back to the path')
    ferry(page)
    reed['short_arrival'](page, 'Raise the pennant', 'Hand to Dot', 'Take the basket',
                          'Floating market', 'Visit Ferry online')
    assert reed['saved'](page) == before
    tap(page, 'Hand to Dot')
    tap(page, 'Raise the pennant')
    expect(page.locator('#mail-info')).to_contain_text('shell seal')
    tap(page, 'Take the basket')
    expect(page.locator('#boats-take')).to_be_hidden()
    visit(page)
    spare(page)
    tap(page, 'Bring it back to the orchard')
    tap(page, 'Leave it')
    visit(page)
    spare(page)
    expect(page.locator('[data-move=landing]')).to_be_hidden()
    tap(page, 'Decide later')
    tap(page, 'Leave it')
    tap(page, 'Map')
    tap(page, 'Travel to Willowbank')
    page.locator('#market-open').tap()
    tap(page, 'Take the basket')
    expect(page.locator('#market-take')).to_be_hidden()
    page.locator('#market-close').tap()
    tap(page, 'Back to the path')


def boundaries(page):
    # Both entrances to Weekly market consume the same handback.
    ferry(page)
    visit(page)
    spare(page)
    tap(page, 'Bring it back to the orchard')
    tap(page, 'Leave it')
    tap(page, 'Map')
    page.locator('#story-map').tap()
    page.locator('#page-market').tap()
    expect(page.locator('#market-take')).to_be_visible()
    tap(page, 'Take the basket')
    page.locator('#market-close').tap()
    page.locator('#keeper-close').tap()
    tap(page, 'Back to the path')

    def leave_basket():
        ferry(page)
        visit(page)
        spare(page)
        tap(page, 'Leave it at the landing')
        tap(page, 'Leave it')
        tap(page, 'Back to the path')

    def switch(picture):
        farm['panel'](page)
        page.locator('#choose-farm').tap()
        if picture:
            farm['pick_farm'](page, picture)
        else:
            tap(page, 'Just explore')

    leave_basket()
    load(page, 'Bee')
    ferry(page)
    expect(page.locator('#boats-take')).to_be_hidden()
    tap(page, 'Back to the path')
    leave_basket()
    for picture in ['Sunflower', 'Bee']:
        switch(picture)
        ferry(page)
        expect(page.locator('#boats-take')).to_be_hidden()
        tap(page, 'Back to the path')
    for shortcut in (False, True):
        switch(None)
        leave_basket()
        if shortcut:
            page.locator('#visit-keep').tap()
            page.locator('#new-farm-pictures button:enabled').first.tap()
            tap(page, 'Create farm')
        else:
            farm['panel'](page)
            farm['create'](page, 'Frog')
        ferry(page)
        expect(page.locator('#boats-take')).to_be_visible()
        tap(page, 'Back to the path')
        page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        ferry(page)
        expect(page.locator('#boats-take')).to_be_hidden()
        tap(page, 'Back to the path')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, viewport={'width': 820, 'height': 1180},
                                        reduced_motion='reduce')
                page.set_default_timeout(6000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
                tap(page, 'Close grown-up panel')
                play(page)
                boundaries(page)
                assert not errors, errors
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
