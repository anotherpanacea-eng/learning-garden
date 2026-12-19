"""Change Ember's sample mid-order. Leave the real plates and story alone."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright, expect

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm = first['farm']


def journey(browser, origin):
    p = browser.new_page(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
    p.set_default_timeout(8000)
    p.on('pageerror', lambda e: print(e, flush=True))
    farm['begin'](p, origin)
    farm['explore'](p)
    farm['panel'](p)
    farm['create'](p, 'Sunflower')
    first['open_story'](p)
    first['story_action'](p, 'Welcome-back supper')
    first['story_action'](p, 'Serve supper')
    get = p.locator

    def hit(name):
        get('#' + name).tap()

    def choose(button, key, choice):
        hit(button)
        prefs = get('#play-preferences[open]')
        prefs.locator(f'[name={key}][value={choice}]').check()
        prefs.get_by_text('Done').click()

    real = get('#counter-spots button').first
    real.tap()
    expect(real).to_have_accessible_name('Plate 1, 1 puff')
    hit('try-tray')
    plate = get('#little-tray div button').first
    plate.tap()
    choose('little-edit', 'math', 'work')
    hit('ember-order-pile')
    get('#ember-order-plates button').first.tap()
    expect(get('#ember-order-pile')).to_contain_text('5')
    choose('try-tray', 'math', 'plan')
    status = get('#bp-status').element_handle()
    hit('bp-more')
    assert status.evaluate('s => s.isConnected && s.innerText.includes("2 batches")')
    hit('bp-bake')
    expect(get('#bp-status')).to_contain_text('2 short')
    expect(get('#bp-status')).to_contain_text('14 spaces left on the plates')
    hit('bp-more')
    hit('bp-bake')
    hit('bp-deal')
    hit('bp-deal')
    for dest in ('tin', 'tin', 'basket', 'rack'):
        hit('bp-aside-' + dest)
    expect(get('#bp-status')).to_contain_text('4 aside')
    expect(get('#bp-status')).to_contain_text('All shared')
    choose('bp-prefs', 'reading', 'original')
    expect(get('#bp-prompt')).to_contain_text('slate')
    hit('bp-tab-example')
    expect(get('#bp-status')).to_contain_text('4 × 2')
    hit('bp-tab-nine')
    hit('bp-more')
    hit('bp-more')
    hit('bp-bake')
    expect(get('#bp-status')).to_contain_text('Exactly enough')
    expect(get('#bp-status')).to_contain_text('18 spaces left on the plates')
    hit('bp-tab-seven')
    expect(get('#bp-status')).to_contain_text('All shared')
    choose('bp-prefs', 'math', 'work')
    expect(get('#ember-order-pile')).to_contain_text('5')
    choose('try-tray', 'math', 'pictures')
    expect(plate).to_contain_text('1 / 2')
    choose('little-edit', 'math', 'plan')
    expect(get('#bp-status')).to_contain_text('4 aside')
    hit('bp-more')
    hit('bp-bake')
    expect(get('#bp-status')).to_contain_text('more than needed')
    assert get('#batch-planner').evaluate('(d) => d.scrollWidth <= d.clientWidth')
    p.keyboard.press('Escape')
    expect(real).to_have_accessible_name('Plate 1, 1 puff')
    assert not first['row'](p)['progress'].get('story', {}).get('tables')
    hit('counter-together')
    hit('counter-go')
    expect(get('#counter-next')).to_be_visible()
    assert first['row'](p)['progress']['story']['tables'] == 1
    hit('counter-close')
    first['open_story'](p)
    first['story_action'](p, 'Serve supper')
    hit('try-tray')
    expect(get('#bp-guess')).to_have_text('1 batch')
    hit('bp-back')
    assert first['row'](p)['progress']['story']['tables'] == 1
    hit('counter-close')
    first['back_to_path'](p)
    for label in ('Open valley map', 'Travel to Willowbank', 'Serve Ember'):
        farm['tap'](p, label)
    hit('try-tray')
    expect(get('#bp-guess')).to_have_text('1 batch')
    hit('bp-back')
    expect(real).to_have_accessible_name('Plate 1, 0 puffs')
    assert first['row'](p)['progress']['story']['tables'] == 1
    p.context.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    opts = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **opts) as browser:
            journey(browser, f'http://127.0.0.1:{server.server_port}')
            print('Independent trays, switched orders, examples, leftovers and a single real bell passed.')
