"""Reach four optional commissions offline, switch cases, then visit a different farm."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

six = runpy.run_path(str(Path(__file__).with_name('world-act-six-browser.py')))
first, farm, tap = (six[k] for k in ('first', 'farm', 'tap'))


def seed(page, picture, math):
    # A route to Act VI without any of the optional Act III offers.
    story = six['bound']('wall')
    story['reading'] = 'short'
    story['acts']['VI'] = {'started': True}
    data = {'format': 'learning-garden-world-farm', 'version': 1,
            'progress': {'story': story, 'mathChoice': math}}
    first['valley']['import_copy'](page, json.dumps(data).encode(), picture)


def visit(page, name):
    if name == 'clock':
        first['open_story'](page)
        page.locator('#page-act6').tap()
        page.locator('#a6-routes').tap()
        page.locator('#a6-hour-15').tap()
    else:
        stop, door = {'bun': ('Willowbank', '#loft-open'), 'boats': ('Lake ferry', '#boats-open'),
                      'trays': ('Old marsh', '#a4-open-orchard')}[name]
        tap(page, 'Open valley map')
        if page.locator('#valley').get_attribute('data-view') != 'map':
            tap(page, 'Map')
        tap(page, 'Travel to ' + stop)
        page.locator(door).tap()
        if name == 'bun':
            tap(page, 'Tickets')
    box = page.locator(f'details#plan-{name}')
    expect(box.locator(':scope > summary')).to_be_visible()
    return box


def leave(page, name):
    if name == 'clock':
        expect(page.locator('#a6-hour-15')).to_have_attribute('aria-pressed', 'true')
    if name == 'boats':
        expect(page.locator('#boats-bank')).to_have_text('9 on the bank')
    page.keyboard.press('Escape')
    first['back_to_path'](page)


def draft(case):
    return case.locator('select:visible, input:visible').evaluate_all(
        'xs => xs.map(x => [x.name, x.type === "checkbox" ? x.checked : x.value])')


def try_case(case, guess=None, **amounts):
    for name, value in amounts.items():
        case.locator(f'select[name={name}]').select_option(str(value))
    action = f'[data-guess={guess}]' if guess else '[data-check]'
    case.locator(action).press('Enter')
    result = case.locator('[role=status]')
    expect(result).to_be_visible()
    expect(result).not_to_be_empty()
    return result.inner_text().lower()


def bun(case, hard):
    expect(case.locator('select[name=pennies]')).to_be_hidden()
    case.locator('[data-guess=same]').tap()
    expect(case).to_contain_text('3¢ too much' if hard else '1¢ more')
    if hard:
        excess = try_case(case, pennies=0, nickels=3)
        assert 'give back 3¢' in excess, excess
        assert 'exact change' in try_case(case, pennies=12, nickels=0)
        assert 'same dish' in try_case(case)
        for pennies, nickels in ((2, 2), (7, 1)):
            reply = try_case(case, pennies=pennies, nickels=nickels)
            assert 'two different ways' in reply, reply
            expect(case).to_contain_text('pennies 12, nickels 0')
    else:
        short = try_case(case, pennies=3, nickels=0)
        assert 'needs 1¢ more' in short, short
        assert '4¢' in try_case(case, pennies=4, nickels=0)


def boats(case, hard):
    if hard:
        over = try_case(case, a=0, b=2)
        assert 'over by 1' in over and 'supper' in over, over
        best = try_case(case, a=1, b=1)
        assert '5 bundles for 7 baskets' in best and 'fewest' in best, best
    else:
        costly = try_case(case, a=3, b=0)
        best = try_case(case, a=0, b=2)
        assert '6 bundles for 9 baskets' in costly and 'spend less' in costly, costly
        assert '6 bundles for 8 baskets' in best and 'fewest' in best, best


def trays(case, hard):
    if hard:
        expect(case.locator('select[name=bareRain], select[name=reedsRain]')).to_have_count(0)
        full = try_case(case, 'same', bare=8, reeds=8)
        boundary = try_case(case, 'same', bare=4, reeds=4)
        least = try_case(case, 'more', bare=5, reeds=5)
        assert 'tie' in full and full.count('6 spilled') == 2, full
        assert '3 spilled' in boundary and '2 spilled' in boundary and 'tie' not in boundary, boundary
        assert 'lowest tie' in least and least.count('3 spilled') == 2, least
        expect(case.locator('select[name=bare]')).to_have_value('5')
    else:
        reverse = try_case(case, 'less', bare=0, reeds=8, bareRain=1, reedsRain=6)
        fair = try_case(case, 'same', bare=2, reeds=2, bareRain=5, reedsRain=5)
        assert 'as you predicted' in reverse and 'uneven test' in reverse, reverse
        assert 'look again' in fair and 'fair test' in fair, fair


def clock(case, hard):
    delay = case.locator('[name=delay]')
    assert delay.is_checked() == hard
    for held in (hard, not hard):
        delay.set_checked(held)
        latest = (9 if hard else 10) - int(held)
        deadline = 3 if hard else 4
        for start in range(8, 13):
            reply = try_case(case, start=start)
            assert f'home at {deadline + start - latest} pm' in reply, (start, held, reply)
            result = 'latest start' if start == latest else 'late ·' if start > latest else 'to spare'
            assert result in reply, reply


def active(box, number):
    case = box.locator(f'div[data-round="{number}"]')
    expect(case).to_be_visible()
    expect(box.locator(f'div[data-round="{1-number}"]')).to_be_hidden()
    return case


def challenge(box, play):
    expect(box).to_have_js_property('open', True)
    hard = active(box, 1)
    play(hard, True)
    status = hard.locator('[role=status]')
    before = draft(hard), status.inner_text()
    hint = hard.locator('details > summary')
    hint.tap()
    expect(hard.locator('details')).to_have_js_property('open', True)
    hint.tap()
    assert (draft(hard), status.inner_text()) == before
    pictures = box.locator('[data-option=pictures]')
    words = box.locator('[data-option=words]')
    expect(pictures).not_to_be_checked()
    expect(words).not_to_be_checked()
    for images, detail in ((True, False), (True, True), (False, True), (False, False)):
        pictures.set_checked(images)
        words.set_checked(detail)
        assert hard.locator('.pa-picture').first.is_visible() == images
        assert hard.locator('.pa-words').first.is_visible() == detail
        assert (draft(hard), status.inner_text()) == before
    box.locator('[data-case="0"]').tap()
    quick = active(box, 0)
    play(quick, False)
    after = draft(quick), quick.locator('[role=status]').inner_text()
    for i, saved in ((1, before), (0, after)):
        box.locator(f'[data-case="{i}"]').tap()
        case = active(box, i)
        summary = box.locator(':scope > summary')
        summary.press('Enter')
        expect(case).to_be_hidden()
        summary.press('Enter')
        expect(case).to_be_visible()
        assert (draft(case), case.locator('[role=status]').inner_text()) == saved
        assert box.evaluate("""b => [b, b.closest('dialog')].every(x => x.scrollWidth <= x.clientWidth + 1)""")


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    # Leaving a song for a study must stop its pending notes, even before muting.
    song = runpy.run_path(str(Path(__file__).with_name('world-storm-song-browser.py')))
    ember = song['open_song'](page)['ember']
    ember.tap()
    page.wait_for_function('heard.length > 0')
    page.locator('#sound-paths-open').tap()
    expect(page.locator('#workshop .sp-lab')).to_be_visible()
    assert 0 < len(page.evaluate('heard.splice(0)')) < 5
    page.wait_for_timeout(1600)  # Allow the other four beats to sound if still scheduled.
    assert not page.evaluate('heard')
    page.keyboard.press('Escape')
    expect(page.locator('#sound-paths-open')).to_be_focused()
    ember.tap()
    song['heard'](page, song['EXAMPLE'])
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    seed(page, 'Sunflower', 'plan')
    seed(page, 'Bee', 'pictures')
    seed(page, 'Snail', 'work')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    records = first['records'](page)
    stops = {'bun': bun, 'boats': boats, 'trays': trays, 'clock': clock}
    for name, exercise in stops.items():
        challenge(visit(page, name), exercise)
        leave(page, name)
        assert first['records'](page) == records, name

    # Change farms without a reload. Neither the harder case nor its answers follow.
    six['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    for name in stops:
        box = visit(page, name)
        expect(box).to_have_js_property('open', False)
        box.locator(':scope > summary').tap()
        quick = active(box, 0)
        expect(box.locator('[data-option=pictures]')).to_be_checked()
        expect(box.locator('[data-option=words]')).not_to_be_checked()
        expect(quick.locator('[role=status]')).to_be_empty()
        expect(quick.locator('.pa-picture').first).to_be_visible()
        leave(page, name)
    assert first['records'](page) == records

    six['opening']['choose'](page)
    farm['pick_farm'](page, 'Snail')
    for name in stops:
        box = visit(page, name)
        expect(box).to_have_js_property('open', False)
        box.locator(':scope > summary').tap()
        expect(box.locator('[data-option=work]')).to_be_checked()
        for i in (0, 1):
            if i:
                box.locator('[data-case="1"]').tap()
            written = active(box, i).locator('.pa-work')
            expect(written).to_be_visible()
            expect(written).to_contain_text('?')
            if name == 'bun':
                expect(written).to_have_text('8¢ + ? = 20¢' if i else '6¢ + ? = 10¢')
            if name == 'boats':
                active(box, i).locator('select[name=b]').select_option('2')
                expect(written).to_contain_text('0 × 2 + 2 × 5' if i else '0 × 3 + 2 × 4')
        leave(page, name)
    assert first['records'](page) == records


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(8000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Plan ahead passed offline at 320 px on three isolated farms.')
