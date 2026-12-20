"""Pip's photo rack in a muted, offline, narrow Loft."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

plan = runpy.run_path(str(Path(__file__).with_name('world-plan-ahead-browser.py')))
first, farm, tap = (plan[name] for name in ('first', 'farm', 'tap'))


def open_rack(page):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').tap()
    box = page.locator('#costume-rack')
    box.locator(':scope > summary').press('Enter')
    return box


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')
    plan['seed'](page, 'Sunflower', 'pictures')
    plan['seed'](page, 'Bee', 'plan')
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    box = open_rack(page)
    expect(box.locator('[data-rack=one]')).to_be_visible()
    expect(box.locator('[data-rack=one] svg').first).to_be_visible()

    def fit():
        assert box.evaluate("""el => [el,el.closest('dialog')].every(node => node.scrollWidth <= node.clientWidth + 1)""")
        assert box.locator('button:visible,summary:visible').evaluate_all(
            'xs => xs.every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)')

    for job, pairs, gap in [('one', [2, 0, 1], None), ('two', [3, 2, 0, 1, 5, 2], 4),
                            ('torn', [4, 0, 2, 3, 1], 5), ('menu', [2, 4, 5, 1, 3], 0)]:
        box.locator(f'[data-job={job}]').tap()
        body = box.locator(f'[data-rack={job}]')
        status = body.locator('[role=status]')
        fit()
        for i, pair in enumerate(pairs):
            card = body.locator(f'[data-photo="{i}"]')
            card.press('Enter')
            if not i:
                body.locator(f'[data-place="{(pair + 1) % len(pairs)}"]').tap()
                expect(status).to_contain_text('Check the')
                expect(card).to_have_attribute('aria-pressed', 'true')
                body.locator('[data-turn]').tap()
            body.locator(f'[data-place="{pair}"]').press('Enter')
            expect(card).to_have_attribute('aria-disabled', 'true')
        if job == 'one':
            expect(status).to_contain_text('Three photos')
            continue
        if job == 'two':
            expect(body.locator('[data-place="2"]')).to_contain_text('2 + 6')
            expect(status).to_contain_text('Two photos, one outfit')
        body.locator('[data-place="1"]').tap()
        expect(status).to_contain_text('Already here')
        body.locator(f'[data-place="{gap}"]').tap()
        take, cross = body.locator('[data-decision=take]'), body.locator('[data-decision=cross]')
        (cross if job == 'two' else take).tap()
        if job == 'torn':
            expect(status).to_contain_text('won’t reach')
            reply = status.inner_text()
            box.locator('details summary').tap()
            for _ in range(4):
                box.get_by_text('Next picture', exact=True).press('Enter')
            expect(box.locator('details')).to_contain_text('Four pairs!')
            fit()
            box.locator('details summary').tap()
            for label in ('Pictures', 'More words', 'Work it out'):
                box.get_by_label(label, exact=True).tap()
            expect(body.locator('.cr-more')).to_be_visible()
            expect(body.locator('.cr-sum')).to_be_visible()
            expect(body.locator('svg').first).to_be_hidden()
            box.locator('[data-job=one]').tap()
            box.locator('[data-job=torn]').tap()
            expect(status).to_have_text(reply)
        (take if job == 'two' else cross).press('Enter')
        expect(status).to_contain_text({'two': 'Six different', 'torn': 'Five outfits', 'menu': 'Five orders'}[job])
        fit()
    box.locator('[data-job=mira]').tap()
    mira = box.locator('[data-rack=mira]')
    mira.get_by_role('button', name='6', exact=True).press('Enter')
    for i in (7, 6, 8):
        mira.locator(f'[data-place="{i}"]').tap()
    expect(mira.locator('[role=status]')).to_contain_text('You guessed 6. You took 3')
    fit()
    page.locator('#loft-play').tap()
    expect(page.locator('#loft-caption')).to_contain_text('Keep the joke')
    page.keyboard.press('Escape')
    first['back_to_path'](page)
    assert before == first['records'](page)
    plan['six']['opening']['choose'](page)
    farm['pick_farm'](page, 'Bee')
    box = open_rack(page)
    expect(box.locator('[data-rack=torn]')).to_be_visible()
    expect(box.locator('[data-rack=torn] [data-photo][aria-disabled=true]')).to_have_count(0)
    assert before == first['records'](page)


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Costume rack passed five cases offline, both orientations, aids, keyboard and two isolated farms.')
