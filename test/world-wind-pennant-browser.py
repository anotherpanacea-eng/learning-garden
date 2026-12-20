"""Carry a spare bag to the Gazette without turning the race into a farm record."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

wind = runpy.run_path(str(Path(__file__).with_name('world-wind-bag-browser.py')))
opening, farm, market, first, tap = (wind[k] for k in ('opening', 'farm', 'market', 'first', 'tap'))


def dock(page):
    market['ferry'](page)
    page.locator('#wind-open').tap()
    panel = page.locator('#ferry-pennant')
    panel.locator('summary').press('Enter')
    return panel


def leave(page):
    page.keyboard.press('Escape')
    first['back_to_path'](page)


def paper(page, key):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a4-open-gazette').tap()
    news = page.locator('#pennant-news')
    title = news.locator(':scope > summary')
    expect(title).to_contain_text(f'Your {key.title()} pennant' if key else 'spare bag')
    title.press('Enter')
    if key:
        expect(news.locator('[data-bag]:visible')).to_have_attribute('data-bag', key)
    else:
        expect(news.locator('[data-bag]:visible, [data-pennant][aria-pressed=true]')).to_have_count(0)
    for choice, win, impossible in [('puff', 'duck', 'boat'), ('gust', 'boat', 'duck')]:
        news.locator(f'[data-pennant={choice}]').tap()
        case = news.locator('[data-bag]:visible')
        tiles = case.locator('.pennant-tiles span').all_text_contents()
        assert sorted(tiles) == sorted(['Breeze', choice.title()] * 2)
        wrong = case.locator(f'[data-finish={impossible}]')
        wrong.tap()
        case.locator('[data-print]').tap()
        expect(case.get_by_role('status')).to_contain_text('No Gust' if choice == 'puff' else 'No Puff')
        wrong.tap()
        for outcome in [win, 'tie']:
            case.locator(f'[data-finish={outcome}]').press('Enter')
        case.locator('[data-print]').tap()
        expect(case.get_by_role('status')).to_contain_text('Ready to print')
    # Change both existing reading controls while the marked bag stays open.
    # The farm settings are outside this modal. Page reading is on the book.
    report = page.locator('#wind-log')
    report.locator(':scope > summary').tap()
    report.locator('.wind-long').check()
    expect(report.locator('.wind-more')).to_be_visible()
    caption = page.locator('#a4-photo-desk .headline')
    caption.locator(':scope > summary').tap()
    caption.locator('[data-reading=full]').press('Enter')
    expect(caption.locator('[data-reading=full]')).to_have_attribute('aria-pressed', 'true')
    news.locator('details summary').tap()
    news.locator('details summary').tap()
    expect(news.locator('[data-bag]:visible')).to_have_attribute('data-bag', 'gust')
    expect(news.locator('[data-bag=gust] [aria-pressed=true]')).to_have_count(2)
    news.locator('[data-pennant=puff]').tap()
    title.press('Enter')
    title.press('Enter')
    expect(news.locator('[data-bag=puff] [role=status]')).to_contain_text('Ready to print')
    wind['fits'](page, news)
    leave(page)


def saved(page):
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    return {f['picture']: f for f in farm['get_farms'](page)}


def send(page, key):
    panel = dock(page)
    panel.locator(f'[data-pennant={key}]' if key else '#pennant-remove').tap()
    leave(page)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=60000)
    tap(page, 'Close grown-up panel')
    paper(page, None)
    panel = dock(page)
    expect(panel.get_by_role('status')).to_contain_text('Just for this visit')
    panel.locator('[data-pennant=puff]').tap()
    wind['fits'](page, panel)
    leave(page)
    paper(page, 'puff')
    assert not farm['get_farms'](page)
    opening['seed'](page, {'0': {'page': True}, '1': {}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    initial = saved(page)
    paper(page, None)
    dock(page)
    leave(page)
    assert saved(page) == initial
    send(page, 'gust')
    kept = saved(page)
    assert kept['0']['progress']['worldMarks'] == {'windBag': 'gust'}
    assert kept['0']['progress']['story'] == initial['0']['progress']['story']
    farm['reload_farm'](page, 'Sunflower')
    paper(page, 'gust')
    paper(page, 'gust')
    send(page, 'gust')
    assert saved(page) == kept
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['worldMarks'] == {'windBag': 'gust'}
    tap(page, 'Close grown-up panel')
    other = page.context.new_page()
    farm['begin'](other, origin)
    farm['pick_farm'](other, 'Sunflower')
    page.bring_to_front()
    panel = dock(page)
    # Queue writes and retain the closing panel's callback to fire on another farm.
    assert panel.evaluate("""p => {
      window.latePick = p.querySelector('[data-pennant=puff]').onclick;
      for (const s of ['[data-pennant=puff]', '#pennant-remove', '[data-pennant=gust]', '#pennant-remove'])
        p.querySelector(s).click();
      return document.querySelector('#choose-farm').disabled;
    }""")
    leave(page)
    cleared = saved(page)
    assert 'worldMarks' not in cleared['0']['progress']
    assert cleared['1'] == initial['1']
    other.bring_to_front()
    send(other, 'puff')
    expect(other.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    other.get_by_role('button', name='Save help', exact=True).tap()
    recovery = farm['download'](other, 'Save a copy')
    assert json.loads(recovery)['progress']['worldMarks'] == {'windBag': 'puff'}
    other.close()
    page.bring_to_front()
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    page.evaluate('latePick()')
    assert saved(page) == cleared
    opening['choose'](page)
    tap(page, 'Start a new farm')
    tap(page, 'Choose Moon')
    tap(page, 'Create farm')
    tap(page, 'Enter the valley')
    page.evaluate('latePick()')
    assert 'worldMarks' not in saved(page)['4']['progress']
    paper(page, None)
    farm['reload_farm'](page, 'Sunflower')
    assert saved(page)['0'] == cleared['0']
    paper(page, None)
    market['reed']['valley']['import_copy'](page, copy, 'Snail')
    paper(page, 'gust')
    market['reed']['valley']['import_copy'](page, recovery, 'Frog')
    paper(page, 'puff')
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    paper(page, None)
    assert saved(page)['1'] == initial['1']
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    send(page, 'puff')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    assert {f['picture']: f for f in farm['get_farms'](page)}['1'] == initial['1']


if __name__ == '__main__':
    options = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
            page = context.new_page()
            page.set_default_timeout(12000)
            errors = []
            page.context.on('page', lambda tab: tab.on('pageerror', lambda error: errors.append(str(error))))
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Pennant: both bags, visit, farm isolation, offline, removal, restore, stale tab and write failure passed.')
