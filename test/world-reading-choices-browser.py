"""Read the parcel and compare maps on two farms without committing an answer."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']
action = first['story_action']


def choose(page, choice, panel='keeper'):
    page.locator(f'#{panel}-choices').tap()
    page.locator(f'#play-preferences label:has(input[value="{choice}"])').tap()
    tap(page, 'Done')


def active(page, code):
    expect(page.locator(f'#keeper-readings button[data-code="{code}"]')).to_have_attribute('aria-pressed', 'true')


def ledger(page, code):
    expect(page.locator('#celebration-' + code)).to_have_attribute('aria-pressed', 'true')


def fit(page):
    assert page.locator('#keeper-book').evaluate('e => e.scrollWidth <= e.clientWidth + 1')
    for b in page.locator('#keeper-compare button,#keeper-patch').all():
        assert b.bounding_box()['height'] >= 44


def play(browser, origin):
    ctx = browser.new_context(has_touch=True, reduced_motion='reduce', viewport={'width': 320, 'height': 568})
    ctx.add_init_script("""window.SpeechSynthesisUtterance = class {constructor(t) {this.text=t;}};
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>[{name:'Local',lang:'en',localService:true}],
        addEventListener:()=>{}, removeEventListener:()=>{}, speak: u => window.spoken = u.text, cancel:()=>{}
      }});""")
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin + '/world/')
    tap(page, 'Start a farm')
    tap(page, 'Choose Sunflower')
    tap(page, 'How I like to play')
    page.locator('#play-preferences input[value=plan]').check()
    tap(page, 'Done')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=30000)
    tap(page, 'Close grown-up panel')
    page.locator('#mute-world').tap()
    first['open_story'](page)
    action(page, 'Morning at the farm')
    copy = page.locator('#keeper-copy')
    expect(copy).to_contain_text('Most of it’s water')
    choose(page, 'original')
    expect(copy).to_contain_text('string')
    expect(copy).not_to_contain_text('Keeper of the Ways')
    action(page, 'Read the label')
    expect(copy).to_contain_text('Keeper of the Ways')
    expect(copy).to_contain_text('question mark')
    choose(page, 'longer')
    expect(copy).to_contain_text('peeling')
    choose(page, 'short')
    expect(copy).not_to_contain_text('Sponge')
    assert first['row'](page)['progress']['story'] == {'reading': 'short'}
    for label in ('Keep it safe', 'Welcome-back supper', 'Serve supper'):
        action(page, label)
    for number in range(1, 7):
        page.locator('#counter-together').tap()
        page.locator('#counter-go').tap()
        expect(page.locator('#supper-tables [data-state=served]')).to_have_count(number)
        page.locator('#counter-next').tap()
    action(page, 'Follow Dot')
    action(page, 'Read the old map')
    fit(page)
    active(page, 'short')
    expect(page.locator('#keeper-compare')).to_contain_text('spring water')
    expect(page.locator('#keeper-patch')).to_have_text('')
    page.locator('#keeper-patch').tap()
    expect(page.locator('#keeper-orchard')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'What does the note say?')
    expect(page.locator('#keeper-ink')).to_be_visible()
    tap(page, 'The maps prove it')
    expect(page.locator('#keeper-compare')).to_contain_text('flood heights')
    tap(page, 'I can’t tell')
    choose(page, 'original')
    active(page, 'original')
    expect(copy).to_contain_text('[smudged word]')
    expect(page.locator('#keeper-ink')).to_be_visible()
    expect(page.locator('#keeper-compare')).to_contain_text('Neither map')
    expect(page.locator('#keeper-orchard')).to_have_attribute('aria-pressed', 'true')
    page.locator('#keeper-patch').press('Enter')
    expect(page.locator('#keeper-orchard')).to_have_attribute('aria-pressed', 'false')
    tap(page, 'Show me another spot')
    expect(page.locator('#keeper-compare')).to_contain_text('bridge')
    tap(page, 'It might have')
    expect(page.locator('#keeper-compare')).to_contain_text('How much rain')
    page.locator('#keeper-sound').tap()
    tap(page, 'Hear the clues')
    spoken = page.evaluate('window.spoken')
    assert 'reeds' in spoken and 'spring water' in spoken and 'smudged word' in spoken and 'How much rain' in spoken
    page.locator('#keeper-sound').tap()
    tap(page, 'Longer')
    expect(copy).to_contain_text('Pip puts his paw')
    choose(page, 'short')
    active(page, 'short')
    home = first['row'](page)
    assert home['progress']['mathChoice'] == 'plan'
    assert home['progress']['story'] == {'reading': 'short', 'parcel': True, 'tables': 6, 'page': True}
    page.locator('#page-market').tap()
    page.locator('#market-close').tap()
    expect(page.locator('#keeper-compare')).to_contain_text('spring water')
    first['close_story'](page)

    # An older reading-only farm with an inherited Page. No math preference yet.
    opening['seed'](page, {'1': {'reading': 'original', 'arrival': {'choice': 'letter'}}})
    ctx.set_offline(True)
    page.set_viewport_size({'width': 820, 'height': 1180})
    farm['reload_farm'](page, 'Bee')
    first['open_story'](page)
    page.locator('#inherited-read-page1').tap()
    active(page, 'original')
    fit(page)
    page.locator('#page-ledger').tap()
    ledger(page, 'original')
    page.locator('#celebration-short').tap()
    ledger(page, 'short')
    choose(page, 'work', 'celebration')
    ledger(page, 'short')
    choose(page, 'longer', 'celebration')
    ledger(page, 'longer')
    page.locator('#celebration-original').tap()
    ledger(page, 'original')
    page.locator('#celebration-close').tap()
    active(page, 'longer')
    page.locator('#page-ledger').tap()
    ledger(page, 'longer')
    page.locator('#celebration-close').tap()
    away = first['row'](page, '1')['progress']
    assert away['mathChoice'] == 'work' and away['story'] == {
        'reading': 'longer', 'arrival': {'choice': 'letter', 'pages': ['page1', 'page2']}}
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page)
    active(page, 'short')
    expect(page.locator('#keeper-compare')).to_contain_text('spring water')
    assert first['row'](page) == home
    assert not errors, errors
    ctx.close()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            play(browser, f'http://127.0.0.1:{server.server_port}')
            print('Parcel, six tables, maps, spoken clues, inherited Page 2 and offline farm switches passed.')
