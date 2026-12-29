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


PRAISE = re.compile(r'great|well done|star|score|correct|wrong|clever', re.I)


def facts(second, units, result):
    return f'Barn stops at 6 of 12. {second} stops at {units} of 12. {result}.'


def guess(page, answer):
    return page.locator(f'#jug-vs-guess [data-guess="{answer}"]')


def pressed(page):
    return page.locator('#jug-vs-guess [aria-pressed="true"]')


def hidden_second(page, name):
    # The second strip shows its marks, never its level, until Pour.
    second = page.locator('#jug-vs-second')
    expect(second.locator('.jug-vs-water')).to_be_hidden()
    expect(page.locator('#jug-vs-line')).not_to_have_attribute('data-result', re.compile('.'))
    words = second.evaluate('e => e.textContent + " " + (e.getAttribute("aria-label") || "")')
    assert 'of 12' not in words, words
    expect(page.locator('#jug-status')).not_to_contain_text(name + ' stops')


def compare_day(page):
    # Day 1, touch, with a draft order and the Bar up: Compare is optional and gives the work back.
    status, task = page.locator('#jug-status'), page.locator('#jug-task')
    draft = status.inner_text()
    page.locator('#jug-compare').tap()
    expect(page.locator('#jug-vs')).to_be_visible()
    expect(page.locator('#jug-orders')).to_be_hidden()
    expect(page.locator('#jug-vs-pairs [data-second]')).to_have_count(1)
    expect(page.locator('#jug-vs-first')).to_have_attribute('data-site', 'barn')
    expect(page.locator('#jug-vs-second')).to_have_attribute('data-site', 'shopA')
    expect(page.locator('#jug-vs-first .jug-vs-water')).to_be_visible()
    expect(task).to_have_text('Lower, level or higher?')
    expect(pressed(page)).to_have_count(0)
    expect(page.locator('#jug-vs-pour')).to_be_enabled()
    hidden_second(page, 'Baker')
    for width, height in [(320, 568), (568, 320)]:
        page.set_viewport_size({'width': width, 'height': height})
        expect(page.locator('#jug-vs-back')).to_be_in_viewport(ratio=.99)
        for part in ('#jug-vs-strips', '#jug-vs-guess', '#jug-vs-pour'):
            page.locator(part).scroll_into_view_if_needed()
            expect(page.locator(part)).to_be_in_viewport(ratio=.99)
        for box in ('#jug-dialog', '#jug-scroll'):
            assert page.locator(box).evaluate('d => d.scrollWidth <= d.clientWidth')
        assert page.locator('#jug-dialog button:visible').evaluate_all(
            'items => items.every(b => b.scrollWidth <= b.clientWidth && b.offsetHeight >= 44 && b.offsetWidth >= 44)')
    page.set_viewport_size({'width': 390, 'height': 740})
    guess(page, 'level').tap()
    expect(pressed(page)).to_have_count(1)
    # Cancelled or closed Help keeps the unpoured prediction and the hidden level.
    page.locator('#jug-help').tap()
    expect(page.locator('#jug-echo')).to_be_hidden()
    page.locator('#jug-no').tap()
    expect(guess(page, 'level')).to_have_attribute('aria-pressed', 'true')
    page.locator('#jug-help').tap()
    page.locator('#jug-yes').tap()
    expect(page.locator('#jug-demo span')).to_have_text(['2 of 3', '2 of 6'])
    expect(status).not_to_contain_text(re.compile('Barn|Baker'))
    page.locator('#jug-back').tap()
    expect(guess(page, 'level')).to_have_attribute('aria-pressed', 'true')
    hidden_second(page, 'Baker')
    page.locator('#jug-vs-pour').tap()
    expect(page.locator('#jug-vs-second .jug-vs-water')).to_be_visible()
    expect(page.locator('#jug-vs-line')).to_have_attribute('data-result', 'level')
    expect(status).to_contain_text(facts('Baker', 6, 'Level'))
    expect(status).not_to_contain_text('quarters')
    expect(status).not_to_contain_text(PRAISE)
    page.locator('#jug-vs-back').tap()
    expect(page.locator('#jug-vs')).to_be_hidden()
    expect(page.locator('#jug-compare')).to_be_focused()
    expect(page.locator('#jug-stack [data-site]')).to_have_count(2)
    expect(status).to_have_text(draft)


def compare_morning(page):
    # Offline after sleep, keyboard only: explore, predict twice, keep one earlier try, leave no trace.
    saved = row(page)['progress']
    status, task = page.locator('#jug-status'), page.locator('#jug-task')
    previous, line = page.locator('#jug-vs-previous'), page.locator('#jug-vs-line')
    water = page.locator('#jug-vs-second .jug-vs-water')

    def go(selector):
        page.locator(selector).press('Enter')

    def pair(second):
        go(f'#jug-vs-pairs [data-second="{second}"]')

    go('#jug-compare')
    assert page.locator('#jug-vs-pairs [data-second]').evaluate_all(
        'items => items.map(b => b.dataset.second)') == ['boat', 'shopA', 'cottage']
    page.keyboard.press('Tab')
    assert page.evaluate('''() => { const e = document.activeElement;
        return !!e.closest('#jug-dialog') && e.matches(':focus-visible') &&
            getComputedStyle(e).outlineStyle !== 'none'; }''')
    pair('cottage')
    hidden_second(page, 'Cottage')
    go('#jug-vs-pour')
    expect(status).to_have_text(facts('Cottage', 8, 'Higher'))
    expect(line).to_have_attribute('data-result', 'higher')
    expect(previous).to_be_hidden()
    pair('boat')
    expect(pressed(page)).to_have_count(0)
    hidden_second(page, 'Otter')
    guess(page, 'higher').press('Space')
    go('#jug-vs-pour')
    expect(status).to_contain_text(facts('Otter', 6, 'Level'))
    expect(status).to_contain_text(re.compile(r'You said higher\. Otter has more marks, but each one is smaller\. Three of them make one of Barn.s\.'))
    expect(task).to_contain_text(re.compile('more marks', re.I))
    expect(previous).to_be_hidden()
    pair('shopA')
    hidden_second(page, 'Baker')
    for answer in ('higher', 'lower'):
        guess(page, answer).press('Space')
    expect(pressed(page)).to_have_count(1)
    go('#jug-vs-pour')
    expect(status).to_contain_text(facts('Baker', 4, 'Lower'))
    expect(status).not_to_contain_text('is a third')
    expect(status).not_to_contain_text(PRAISE)
    expect(line).to_have_attribute('data-result', 'lower')
    for word in ('Otter', 'higher', 'level'):
        expect(previous).to_contain_text(re.compile(word, re.I))
    kept = [status.inner_text(), previous.inner_text()]
    for answer in ('#jug-no', '#jug-yes'):
        go('#jug-help')
        go(answer)
        if answer == '#jug-yes':
            go('#jug-back')
        expect(status).to_have_text(kept[0])
        expect(previous).to_have_text(kept[1])
        expect(guess(page, 'lower')).to_have_attribute('aria-pressed', 'true')
        expect(line).to_have_attribute('data-result', 'lower')
        expect(water).to_be_visible()
    page.evaluate("__voiceProbe.voices = [{name: 'Local', lang: 'en-US', localService: true}]")
    said = page.evaluate('__voiceProbe.spoken.length')
    go('#jug-hear')
    page.wait_for_function(f'__voiceProbe.spoken.length > {said}')
    assert kept[0] in page.evaluate('__voiceProbe.spoken.at(-1).text')
    pair('cottage')
    guess(page, 'higher').press('Space')
    go('#jug-vs-pour')
    expect(status).to_contain_text(facts('Cottage', 8, 'Higher'))
    expect(status).not_to_contain_text('go past')
    expect(previous).to_contain_text('Baker')
    expect(previous).not_to_contain_text('Otter')
    page.keyboard.press('Escape')
    expect(page.locator('#jug-open')).to_be_focused()
    go('#jug-open')
    expect(page.locator('#jug-vs')).to_be_hidden()
    go('#jug-compare')
    expect(previous).to_be_hidden()
    expect(pressed(page)).to_have_count(0)
    go('#jug-vs-back')
    expect(page.locator('#jug-orders')).to_be_visible()
    assert row(page)['progress'] == saved


def opening(page):
    farm['reach'](page, 264, 408, 'Talk to the neighbor')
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
    compare_day(page)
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
    compare_morning(page)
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
                print('Jug: two entrances, reversible help, temporary backup, offline morning and compare passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
