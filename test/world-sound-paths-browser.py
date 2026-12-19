"""Illustrated shelter, rain and cloud sorts, fixed-listener paths and clear-day knocks."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import expect, sync_playwright

book = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = book['farm']
tap = farm['tap']


def visit(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    lab = page.locator('#workshop .sp-lab')

    def button(label, root=lab):
        return root.get_by_role('button', name=label, exact=True)

    def fits():
        for width, height in [(820, 1180), (320, 568)]:
            page.set_viewport_size({'width': width, 'height': height})
            assert lab.evaluate('''el => [el, el.closest('dialog')].every(x => x.scrollWidth <= x.clientWidth)
                && [...el.querySelectorAll('button,select,summary')].every(x =>
                    !x.offsetWidth || (x.offsetWidth >= 44 && x.offsetHeight >= 44))''')

    def forward(label):
        button('Next · ' + label).press('Enter')
        expect(lab.get_by_role('heading', name=label, exact=True)).to_be_focused()

    def start():
        book['open_story'](page)
        page.locator('#sound-paths-open').tap()
        expect(lab.get_by_text('Shelter at school', exact=True)).to_be_visible()
        expect(lab.get_by_role('status')).to_be_empty()
        expect(button('Move both')).to_be_hidden()

    # The immediate guidance precedes all choices, even with shorter reading.
    start()
    sheet = lab.locator('section:visible')
    expect(sheet).to_contain_text('at least 30 minutes after the last thunder')
    expect(sheet).to_contain_text('windows, doors, plumbing and corded devices')
    button('Pot outside').tap()
    expect(lab.get_by_role('status')).to_contain_text('still outside')
    button('Inner room at school').tap()
    expect(lab.get_by_role('status')).to_contain_text('This fully enclosed school gives shelter')
    fits()
    page.keyboard.press('Escape')
    expect(page.locator('#sound-paths-open')).to_be_focused()
    book['close_story'](page)

    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    farm['create'](page, 'Sunflower')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    saved = book['records'](page)

    # The farm transfer needs no previous encounter. Neither worker gets a head start.
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    page.locator('#knocks-open').tap()
    for near, far in [('Pip', 'Bear'), ('Bear', 'Pip')]:
        expect(lab.locator('.sp-workers')).to_contain_text('Contact')
        expect(button(near + ' is farther')).to_be_disabled()
        button('One step').tap()
        expect(lab.get_by_role('status')).to_contain_text(near + ' · Knock at 1')
        for _ in range(3):
            button('One step').press('Enter')
        expect(lab.locator('.sp-valley')).to_be_hidden()
        button(near + ' is farther').tap()
        expect(lab.get_by_role('status').last).to_contain_text('arrived first')
        expect(lab.locator('.sp-valley span')).to_have_text([far, near, 'Dot'])
        button(far + ' is farther').tap()
        expect(lab.get_by_role('status').last).to_contain_text('longer wait')
        fits()
        button('Swap workers').tap()
    page.locator('#workshop-close').tap()
    expect(page.locator('#knocks-open')).to_be_focused()
    book['back_to_path'](page)

    start()
    # Proceed with no school answer. No correctness gate.
    forward('Shelter at home')
    button('Seat by a window').tap()
    expect(lab.get_by_role('status')).to_contain_text('away from windows')
    button('Inner room at home').tap()
    expect(lab.get_by_role('status')).to_contain_text('This fully enclosed house gives shelter')
    forward('From cloud to puddle')
    button('Water gathers').tap()
    button('Take one back').tap()
    for label in ['Drops join', 'Rain falls', 'Water gathers']:
        button(label).tap()
    expect(lab.get_by_role('status')).to_contain_text('Water from the cloud reached the dip')
    fits()
    forward('Cloud shapes')
    for controls in [('Puffy heaps', 'Low blanket'), ('Low blanket', 'Too little', 'Puffy heaps')]:
        for i, control in enumerate(controls):
            box = sheet.get_by_role('group').nth(i)
            button(control, box).tap()
            expect(box.get_by_role('status')).to_contain_text(
                {'Puffy heaps': 'cumulus', 'Low blanket': 'stratus', 'Too little': 'Either shape'}[control])
        fits()
        if len(controls) == 2:
            forward('Another sky')
    forward('Sound paths')
    button('Move both').tap()
    expect(sheet.locator('.sp-board').first).to_contain_text('A · Arrived at 1 · First')
    lab.get_by_text('Show me two and four', exact=True).tap()
    expect(sheet.locator('details[open]')).to_contain_text('Four · 2 left')
    lab.get_by_role('checkbox').tap()
    expect(sheet.locator('.sp-board').first).to_contain_text('B · 2 left')
    button('Reset').tap()
    sheet.get_by_role('combobox').last.select_option('1')
    button('Move both').tap()
    expect(lab.get_by_role('status')).to_contain_text('longer path')
    sheet.get_by_role('combobox').last.select_option('3')
    sheet.get_by_role('combobox').first.select_option('3')
    for _ in range(3):
        button('Move both').tap()
    expect(lab.get_by_role('status')).to_contain_text('together')
    sheet.get_by_role('combobox').last.select_option('1')
    button('Move both').tap()
    expect(sheet.locator('.sp-board').first).to_contain_text('B · Arrived at 1 · First')
    fits()
    forward('Dot’s second guess')
    button('Longer than 3').tap()
    expect(sheet.locator('.sp-history:visible')).to_have_count(0)
    button('Open both endings').tap()
    expect(sheet.locator('.sp-history b')).to_have_text(['1 → 3 → 5', '1 → 3 → 2', '1 → 4 → 2'])
    expect(sheet.get_by_role('heading', name='Two endings and another try')).to_be_visible()
    for _ in range(2):
        lab.get_by_role('checkbox').tap()
        expect(sheet.get_by_text('Up to 4, then down to 2.', exact=True)).to_be_visible()
    button('Back').tap()
    expect(sheet.locator('.sp-board').first).to_contain_text('B · Arrived at 1 · First')
    forward('Dot’s second guess')
    expect(lab.get_by_role('status')).to_contain_text('Your guess · Longer than 3')
    fits()
    page.locator('#workshop-close').tap()
    expect(page.locator('#storm-song')).to_be_visible()
    book['close_story'](page)
    assert book['records'](page) == saved


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with book['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
                errors = []
                page.on('pageerror', lambda err: errors.append(str(err)))
                page.set_default_timeout(10000)
                visit(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors, errors
                print('Shelter, rain, clouds, paths, changed endings and clear-day knocks passed offline.')
        finally:
            server.shutdown()
