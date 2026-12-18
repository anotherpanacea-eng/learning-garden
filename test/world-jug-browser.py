"""Carry water with Pip. Sleep offline and compare the two boards on a synthetic farm."""
import json
import os
from pathlib import Path
import re
import runpy

from playwright.sync_api import expect, sync_playwright

story = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = story['farm'], story['tap'], story['row']


def from_farm(page):
    story['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    page.locator('#jug-open').press('Enter')
    expect(page.locator('#jug-orders [data-site]')).to_have_count(5)


def order(page, site):
    return page.locator(f'#jug-orders [data-site="{site}"]')


def solo(page, site):
    order(page, site).press('Space')
    page.locator('#jug-alone').press('Enter')
    page.locator('#jug-another').press('Enter')
    page.locator(f'#jug-first [data-site="{site}"]').press('Enter')


def opening(page):
    farm['reach'](page, 264, 408, 'Talk to the neighbour')
    page.locator('#pip-jug').tap()
    task = page.locator('#jug-task')
    expect(task).to_have_text('Pick two. Will they fit? Pour to check.')
    expect(order(page, 'shopA')).to_have_text('Baker 2/4')
    expect(order(page, 'boat')).to_have_text('Otter 2/6')
    expect(order(page, 'boat')).to_have_accessible_name('Otter, 2 of 6')
    page.locator('#jug-ticks').tap()
    expect(order(page, 'boat')).to_have_accessible_name('Otter, 2 of 6, 4 of 12 high')
    page.locator('#jug-ticks').tap()
    for button in ('pour', 'carry', 'alone'):
        expect(page.locator('#jug-' + button)).to_be_disabled()
    dialog = page.locator('#jug-dialog')
    stack = page.locator('#jug-stack [data-site]')
    status = page.locator('#jug-status')
    for width, height in [(320, 568), (820, 940), (390, 740)]:
        page.set_viewport_size({'width': width, 'height': height})
        for exit_id in ('close', 'story', 'map', 'mend'):
            expect(page.locator('#jug-' + exit_id)).to_be_in_viewport(ratio=.99)
        assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('#jug-scroll').evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('#jug-orders [data-site]').evaluate_all(
            'items => items.every(b => b.scrollWidth <= b.clientWidth)')
        assert dialog.locator('button:visible').evaluate_all(
            'items => items.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
    page.locator('#jug-bar').tap()
    page.locator('#jug-level').press('ArrowUp')
    order(page, 'barn').tap()
    expect(order(page, 'barn')).to_have_attribute('aria-disabled', 'true')
    order(page, 'barn').tap(force=True)
    order(page, 'barn').press('Enter')
    order(page, 'barn').drag_to(page.locator('#jug-stack'), force=True)
    expect(stack).to_have_count(1)
    order(page, 'boat').press('Space')
    expect(stack).to_have_count(2)
    expect(status).not_to_contain_text(re.compile('10 of 12|room for|over the rim', re.I))
    page.locator('#jug-pour').tap()
    expect(status).to_contain_text(re.compile('room|space', re.I))
    expect(page.locator('#jug-carry')).to_be_enabled()
    before = status.inner_text()
    expect(page.locator('#jug-level')).to_have_attribute('aria-valuenow', '7')
    page.locator('#jug-help').tap()
    page.locator('#jug-yes').tap()
    expect(page.locator('#jug-demo')).to_be_visible()
    expect(page.locator('#jug-demo span')).to_have_text(['2 of 8', '3 of 4'])
    expect(status).to_be_visible()
    expect(status).to_contain_text(re.compile(r'two eighths.*(a|one) quarter', re.I))
    page.evaluate("__voiceProbe.voices = [{name: 'Local', lang: 'en-US', localService: true}]")
    page.locator('#jug-hear').tap()
    page.wait_for_function('__voiceProbe.spoken.length > 0')
    assert page.evaluate('__voiceProbe.spoken.at(-1).text') == status.inner_text()
    page.locator('#jug-back').tap()
    expect(page.locator('#jug-help')).to_be_focused()
    expect(status).to_have_text(before)
    expect(task).to_contain_text('Carry')
    page.locator('#jug-hear').tap()
    page.wait_for_function("__voiceProbe.spoken.at(-1).text.includes('Otter, 2 of 6')")
    assert 'Spare' not in page.evaluate('__voiceProbe.spoken.at(-1).text')
    expect(page.locator('#jug-level')).to_have_attribute('aria-valuenow', '7')
    expect(stack).to_have_count(2)
    page.locator('#jug-stack button').last.tap()
    expect(page.locator('#jug-carry')).to_be_disabled()
    order(page, 'shopA').drag_to(page.locator('#jug-stack'))
    expect(stack).to_have_count(2)
    page.locator('#jug-pour').tap()
    expect(status).to_contain_text(re.compile('brim', re.I))
    page.locator('#jug-carry').tap()
    page.locator('#jug-hear').tap()
    page.wait_for_function("__voiceProbe.spoken.at(-1).text.includes('first tomorrow?')")
    assert 'Otter, 2 of 6' not in page.evaluate('__voiceProbe.spoken.at(-1).text')
    page.locator('#jug-later').tap()
    page.locator('#jug-story').tap()
    expect(dialog).to_be_hidden()
    expect(page.locator('#keeper-title')).to_be_visible()
    story['close_story'](page)
    page.locator('#pip-jug').press('Enter')
    page.locator('#jug-mend').press('Enter')
    expect(page.locator('#pip-jug')).to_be_focused()
    page.locator('#pip-jug').tap()
    page.locator('#jug-map').tap()
    expect(page.locator('#barn-request')).to_be_hidden()
    expect(page.locator('#valley')).to_have_attribute('data-view', 'map')
    tap(page, 'Travel to Farm')
    page.locator('#jug-open').tap()
    page.keyboard.press('Escape')
    expect(page.locator('#jug-open')).to_be_focused()
    page.locator('#jug-open').tap()
    for _ in range(10):
        order(page, 'shopB').press('Enter')
        page.locator('#jug-stack button').press('Enter')
    expect(page.locator('#jug-steps')).to_be_hidden()
    expect(page.locator('#jug-example')).to_be_hidden()
    solo(page, 'shopB')
    page.locator('#jug-close').tap()
    tap(page, 'Visit Seedlings online')
    page.locator('#library-grown-up summary').tap()
    data = json.loads(farm['download'](page, 'Save a copy'))
    assert data['progress']['trip'] == {'site': 'shopB', 'morning': False}
    tap(page, 'Stay')
    assert not farm['get_farms'](page)


def offline(page):
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    farm['create'](page, 'Sunflower')
    assert row(page)['progress']['trip'] == {'site': 'shopB', 'morning': False}
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    from_farm(page)
    switch = page.locator('#jug-switch')
    expect(switch).to_be_hidden()
    page.locator('#jug-close').tap()
    for label in ('Blue', 'Light the lantern', 'Go to Willowbank', 'Hang the lantern',
                  'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    expect(page.locator('#morning-save')).to_be_visible()
    expect(page.locator('#morning-save')).to_have_text('Farm saved.')
    assert row(page)['progress']['trip'] == {'site': 'shopB', 'morning': True}
    farm['reload_farm'](page, 'Sunflower')
    from_farm(page)
    expect(page.locator('#jug-status')).to_contain_text('Still three of four')
    expect(page.locator('#jug-task')).to_contain_text('Pour to check')
    for yesterday in (False, True):
        expect(order(page, 'boat')).to_have_text('Otter 2/6' if yesterday else 'Otter 3/6')
        order(page, 'cottage').tap()
        order(page, 'boat').tap()
        page.locator('#jug-pour').tap()
        if yesterday:
            expect(page.locator('#jug-carry')).to_be_enabled()
        else:
            expect(page.locator('#jug-carry')).to_be_disabled()
        switch.tap()
    page.locator('#jug-close').tap()
    page.locator('#jug-open').tap()
    expect(page.locator('#jug-status')).to_contain_text('Still three of four')
    solo(page, 'boat')
    expect(page.locator('#jug-save')).to_be_visible()
    expect(page.locator('#jug-save')).to_have_text('Farm saved.')
    expect(switch).to_be_hidden()
    assert row(page)['progress']['trip'] == {'site': 'boat', 'morning': False}
    farm['reload_farm'](page, 'Sunflower')
    from_farm(page)
    expect(switch).to_be_hidden()


def failed_save(page):
    # Fail the first write on a farm that has not yet chosen a neighbour.
    # The jug must still warn about the earlier failure, even though saving
    # further changes has stopped for the rest of the visit.
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    page.evaluate('''() => {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function(...args) {
            IDBObjectStore.prototype.put = put;
            const request = put.apply(this, args);
            request.addEventListener('success', () => this.transaction.abort(), {once:true});
            return request;
        };
    }''')
    tap(page, 'Open valley map')
    tap(page, 'Travel to Farm')
    tap(page, 'Blue')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    page.locator('#jug-open').tap()
    solo(page, 'boat')
    expect(page.locator('#jug-save')).to_have_text('This visit isn’t saved.')
    assert 'trip' not in farm['get_farms'](page)[0]['progress']


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with story['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce',
                                        viewport={'width': 390, 'height': 740})
                page.add_init_script(runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE'])
                page.set_default_timeout(10000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                opening(page)
                offline(page)
                page.close()
                page = browser.new_page(has_touch=True, service_workers='block')
                page.on('pageerror', lambda e: errors.append(str(e)))
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                failed_save(page)
                assert not errors, errors
                print('Jug: two entrances, reversible help, temporary backup and offline morning passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
