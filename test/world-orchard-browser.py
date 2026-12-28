"""Work three market stalls freely, then share an idea on one farm and return offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = first['farm']
walking = first['walking']
tap = first['tap']
records = first['records']
row = first['row']


def total(page, coins, cents):
    expect(page.locator('#market-total')).to_have_text(f'{coins} coin{"" if coins == 1 else "s"} · {cents}¢')


def open_market(page):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#market-open').tap()
    expect(page.locator('#market')).to_be_visible()
    expect(page.locator('#market-dish')).to_be_visible()
    page.locator('#market-jump').press('Enter')
    expect(page.locator('#market-1')).to_be_focused()
    expect(page.locator('#market-tag')).to_be_in_viewport(ratio=.98)
    expect(page.locator('#market-1')).to_be_in_viewport(ratio=.98)


def close_market(page):
    page.locator('#market-close').tap()
    expect(page.locator('#market')).to_be_hidden()


def clear(page):
    button = page.locator('#market-clear')
    if button.is_enabled():
        button.tap()
    total(page, 0, 0)


def coins(page, values):
    clear(page)
    for value in values:
        page.locator(f'#market-{value}').tap()
    total(page, len(values), sum(values))


def offer(page, result):
    page.locator('#market-offer').tap()
    expect(page.locator('#market-feedback')).to_have_attribute('data-result', result)
    expect(page.locator('#market-feedback')).not_to_be_empty()


def help_keeps_dish(page):
    before = records(page)
    text = page.locator('#market-total').inner_text()
    page.locator('#market-help').tap()
    expect(page.locator('#market-example')).to_be_visible()
    expect(page.locator('#market-example')).not_to_be_empty()
    page.locator('#market-next').tap()
    expect(page.locator('#market-total')).to_have_text(text)
    # Follow the counting example without requiring a timer or touching our coins.
    for _ in range(5):
        next_step = page.locator('#market-next')
        if not next_step.is_visible() or not next_step.is_enabled():
            break
        next_step.tap()
        expect(page.locator('#market-total')).to_have_text(text)
    assert records(page) == before
    page.locator('#market-help').tap()
    expect(page.locator('#market-example')).to_be_hidden()
    expect(page.locator('#market-total')).to_have_text(text)


def early_market(page):
    before = records(page)
    open_market(page)
    expect(page.locator('#market-share')).to_be_hidden()
    expect(page.locator('#market-pin')).to_be_hidden()
    total(page, 0, 0)
    page.locator('#market-apples').tap()
    offer(page, 'empty')
    coins(page, [1])
    offer(page, 'short')
    coins(page, [5])
    offer(page, 'over')
    help_keeps_dish(page)
    coins(page, [1, 1, 1])
    offer(page, 'exact')
    total(page, 3, 3)  # Handover keeps the successful proposal visible.

    page.locator('#market-spoon').tap()
    coins(page, [5])
    offer(page, 'over')
    page.locator('#market-undo').tap()
    total(page, 0, 0)
    # A named coin control and Undo also work from the keyboard.
    page.locator('#market-1').focus()
    page.keyboard.press('Enter')
    total(page, 1, 1)
    page.locator('#market-undo').focus()
    page.keyboard.press('Enter')
    total(page, 0, 0)
    coins(page, [1, 1, 1, 1])
    offer(page, 'exact')
    total(page, 4, 4)

    # Removal picks the actual coin, not its neighbour or a denomination button.
    coins(page, [1, 5, 10])
    canvas = page.locator('#market-dish')
    box = canvas.bounding_box()
    canvas.tap(position={'x': box['width'] * 186 / 480, 'y': box['height'] * 48 / 146})
    total(page, 2, 11)
    clear(page)
    for _ in range(8):
        page.locator('#market-1').tap()
    total(page, 8, 8)
    for value in (1, 5, 10):
        expect(page.locator(f'#market-{value}')).to_be_disabled()
    expect(page.locator('#market-undo')).to_be_enabled()
    expect(page.locator('#market-clear')).to_be_enabled()
    page.locator('#market-undo').tap()
    total(page, 7, 7)
    expect(page.locator('#market-1')).to_be_enabled()
    clear(page)

    page.locator('#market-ribbon').tap()
    coins(page, [5])
    offer(page, 'exact')
    total(page, 1, 5)
    coins(page, [1, 1, 1, 1, 1])
    offer(page, 'exact')
    total(page, 5, 5)
    # The conversation and joke are open even beside an empty, unfitting offer.
    clear(page)
    offer(page, 'empty')
    page.locator('#market-story').tap()
    expect(page.locator('#market-tale')).to_be_visible()
    expect(page.locator('#market-tale')).not_to_be_empty()
    page.locator('#market-story').tap()
    expect(page.locator('#market-tale')).to_be_hidden()
    sound = page.locator('#market-sound')
    previous = sound.get_attribute('aria-pressed')
    sound.tap()
    expect(sound).to_have_attribute('aria-pressed', 'false' if previous == 'true' else 'true')
    sound.tap()
    assert records(page) == before, 'looking, counting, offering and hearing award no story event'
    close_market(page)
    open_market(page)
    total(page, 0, 0)
    expect(page.locator('#market-example')).to_be_hidden()
    expect(page.locator('#market-tale')).to_be_hidden()
    close_market(page)
    assert records(page) == before
    assert 'story' not in row(page)['progress']


def after_page(page, other, library):
    first['parcel_first'](page)
    before = records(page)
    progress = row(page)['progress']
    assert progress['story']['page'] is True
    # The map's entry opens the same playable stall and returns to the map.
    page.locator('#page-market').tap()
    expect(page.locator('#market')).to_be_visible()
    expect(page.locator('#market-share')).to_be_visible()
    clear(page)
    page.locator('#market-story').tap()
    expect(page.locator('#market-tale')).to_be_visible()
    expect(page.locator('#market-tale')).to_contain_text('boggy')
    assert records(page) == before
    page.locator('#market-share').tap()
    expect(page.locator('#market-pin')).to_be_visible()
    expected = {**progress, 'story': {**progress['story'], 'market': True}}
    assert row(page)['progress'] == expected, 'sharing an empty idea records only market: true'
    kept = records(page)
    if page.locator('#market-share').is_visible() and page.locator('#market-share').is_enabled():
        page.locator('#market-share').tap()
    assert records(page) == kept, 'a repeated share adds no write'
    close_market(page)
    expect(page.locator('#keeper-title')).to_contain_text('old map')
    first['close_story'](page)
    open_market(page)
    expect(page.locator('#market-pin')).to_be_visible()
    total(page, 0, 0)
    page.locator('#market-spoon').tap()
    coins(page, [1])
    offer(page, 'short')
    close_market(page)
    assert records(page) == kept
    assert other in records(page)
    assert page.evaluate("localStorage.getItem('number-garden-v1')") == library
    # A cold document load must still supply the market, not only a warm dialog.
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    open_market(page)
    expect(page.locator('#market-pin')).to_be_visible()
    page.locator('#market-apples').tap()
    coins(page, [1, 1, 1])
    offer(page, 'exact')
    close_market(page)
    assert records(page) == kept
    farm['reload_farm'](page, 'Bee')
    open_market(page)
    expect(page.locator('#market-share')).to_be_hidden()
    expect(page.locator('#market-pin')).to_be_hidden()
    page.locator('#market-ribbon').tap()
    coins(page, [5])
    offer(page, 'exact')
    close_market(page)
    assert records(page) == kept
    assert row(page, '1') == other
    assert page.evaluate("localStorage.getItem('number-garden-v1')") == library
    page.context.set_offline(False)


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                context = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 1024, 'height': 768})
                page = context.new_page()
                page.set_default_timeout(15000)
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                farm['begin'](page, origin)
                farm['explore'](page)
                library = page.evaluate("""() => {
                  const text = JSON.stringify({story: {version: 1, acts: {}, seenScenes: ['synthetic-market-library']}});
                  localStorage.setItem('number-garden-v1', text);
                  return text;
                }""")
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](page, 'Sunflower')
                early_market(page)
                page.reload()
                farm['explore'](page)
                farm['panel'](page)
                farm['create'](page, 'Bee')
                other = row(page, '1')
                farm['reload_farm'](page, 'Sunflower')
                after_page(page, other, library)
                assert not errors, errors
                context.close()
                print('Orchard market: early/after-page entries, three stalls, repairable offers, unchanged help, tactile coins, eight-coin limit, explicit empty sharing and isolated offline farms passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
