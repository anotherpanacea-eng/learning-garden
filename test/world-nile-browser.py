"""Spec 672. Nile cards at Lucie's desk: bounded glass, Pip's label, return strips and one farm fact."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row, records = first['farm'], first['tap'], first['row'], first['records']
REVISED = 'This picture shows what the people who buried Nauny hoped would happen after she died.'
LABEL = 'Nauny’s heart balances with Maat on the scales.'
# Spec 672: sampled square at most 110 px, inside x 1100–2520 and y 1060–2380 of the original.
BOUNDS = (1100, 1060, 2520, 2380)

# Record what the glass samples, and count tones.
SPY = '''window.__tones = 0;
const start = OscillatorNode.prototype.start;
OscillatorNode.prototype.start = function(...a) { window.__tones++; return start.apply(this, a); };
const draw = CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage = function(image, ...a) {
  if (a.length === 8 && this.canvas.classList.contains('book-glass-view')) {
    window.__sample = {w: image.naturalWidth, x: a[0], y: a[1], side: a[2]};
  }
  return draw.call(this, image, ...a);
};'''


def context_for(browser, **options):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, **options)
    context.add_init_script(SPY)
    return context


def open_book(page):
    first['back_to_path'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#book-open').tap()
    page.wait_for_function("() => document.querySelector('#book-photo')?.naturalWidth > 0")


def to_nile(page, keyboard=True):
    nile = page.locator('#book-nile')
    nile.press('Enter') if keyboard else nile.tap()
    expect(nile).to_have_text('Back to Paris')
    expect(nile).to_be_focused()
    card(page, 'papyrus')


def card(page, name):
    width = {'papyrus': 3811, 'boat': 3927}[name]
    page.locator(f'#book-cards [data-card={name}]').tap()
    expect(page.locator(f'#book-cards [data-card={name}]')).to_have_attribute('aria-pressed', 'true')
    page.wait_for_function('w => document.querySelector("#book-photo")?.naturalWidth === w && window.__sample?.w === w', arg=width)


def sample(page):
    page.evaluate('() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
    return page.evaluate('() => window.__sample')


def inside(page, edge=None):
    s = sample(page)
    left, top, right, bottom = BOUNDS
    assert s['w'] == 3811 and s['side'] <= 110.001, s
    assert s['x'] >= left - .01 and s['y'] >= top - .01, s
    assert s['x'] + s['side'] <= right + .01 and s['y'] + s['side'] <= bottom + .01, s
    if edge:
        at = {'left': s['x'] - left, 'top': s['y'] - top,
              'right': right - s['x'] - s['side'], 'bottom': bottom - s['y'] - s['side']}
        for side in edge:
            assert abs(at[side]) < .5, (edge, s)
    return s


def bounds(page):
    """Every edge and corner by keys, touch, a target and resizes."""
    plate = page.locator('#book-plate')
    for keys, edge in ((('ArrowLeft', 'ArrowUp'), ('left', 'top')), (('ArrowRight',), ('right', 'top')),
                       (('ArrowDown',), ('right', 'bottom')), (('ArrowLeft',), ('left', 'bottom'))):
        for key in keys:
            plate.press('Shift+' + key)
            for _ in range(60):
                page.keyboard.press('Shift+' + key)
        inside(page, edge)
    box = page.locator('#book-photo').bounding_box()
    for fx, fy, edge in ((.02, .02, 'lt'), (.98, .02, 'rt'), (.98, .98, 'rb'), (.02, .98, 'lb'), (.5, .5, '')):
        page.touchscreen.tap(box['x'] + box['width'] * fx, box['y'] + box['height'] * fy)
        named = {'l': 'left', 'r': 'right', 't': 'top', 'b': 'bottom'}
        inside(page, [named[c] for c in edge])
    # Nearby is not the same as inside the glass. The heart is at (1213, 2240).
    page.touchscreen.tap(box['x'] + box['width'] * 1400 / 3811, box['y'] + box['height'] * 2240 / 2828)
    assert inside(page)['x'] > 1213
    expect(page.locator('#book-detail')).not_to_contain_text('heart')
    # Each named target is in view: both pans and the baboon are reachable.
    for name, x, y in (('Maat', 2461, 2215), ('Baboon', 1769, 1223), ('Heart', 1213, 2240)):
        page.locator('#book-targets').get_by_role('button', name=name).tap()
        expect(page.locator('#book-detail')).to_contain_text(name if name == 'Maat' else name.lower())
        s = inside(page)
        assert s['x'] <= x <= s['x'] + s['side'] and s['y'] <= y <= s['y'] + s['side'], (name, s)
    page.locator('#book-plate').focus()
    for _ in range(40):
        page.keyboard.press('Shift+ArrowDown')
    for size in ({'width': 390, 'height': 740}, {'width': 568, 'height': 320}, {'width': 1024, 'height': 768}):
        page.set_viewport_size(size)
        inside(page, ['bottom'])
        lens = page.locator('.book-glass').bounding_box()
        photo = page.locator('#book-photo').bounding_box()
        assert lens['x'] >= photo['x'] - 1 and lens['x'] + lens['width'] <= photo['x'] + photo['width'] + 1, size


def listeners(page):
    cdp = page.context.new_cdp_session(page)
    counts = []
    for expression in ("document.getElementById('book-plate')", 'window'):
        handle = cdp.send('Runtime.evaluate', {'expression': expression})['result']['objectId']
        counts.append(len(cdp.send('DOMDebugger.getEventListeners', {'objectId': handle})['listeners']))
    cdp.detach()
    return counts


def heard(page):
    page.locator('#book-hear').tap()
    return page.evaluate('__voiceProbe.spoken.at(-1).text')


def first_visit(page):
    """Paris bookmark, leaving early, readings kept across cards, Pip's label and back to Paris."""
    open_book(page)
    page.locator('#book-windows').tap()
    page.locator('#book-keep').tap()
    before = row(page)
    assert before['progress']['bookmark'] == 'windows'
    paris = listeners(page)
    to_nile(page)
    expect(page.locator('#book-nile-text')).to_have_text(LABEL)
    expect(page.locator('#book-nile-pip')).to_contain_text('Who saw it happen?')
    expect(page.locator('#book-nile-strips')).to_be_hidden()
    expect(page.locator('#book-photo')).to_have_attribute('alt', __import__('re').compile('scales'))
    spoken = heard(page)
    assert 'Nauny’s papyrus' in spoken and 'What can these two cards tell us?' in spoken
    assert 'Life, Belief, Both' in spoken and 'Who saw it happen?' in spoken
    assert REVISED not in spoken and 'Here are two strips' not in spoken
    # Leaving before the change keeps nothing.
    page.keyboard.press('Escape')
    expect(page.locator('#book-open')).to_be_focused()
    assert row(page) == before
    open_book(page)
    expect(page.locator('#book-nile')).to_have_text('Nile cards')
    to_nile(page, keyboard=False)
    bounds(page)
    # Readings are free and stay put when the cards change.
    life = page.locator('#book-nile-readings [data-reading=life]')
    life.tap()
    life.press('Enter')
    expect(life).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#book-nile-reply')).to_be_empty()
    life.tap()
    expect(page.locator('#book-nile-reply')).to_contain_text('belief too?')
    card(page, 'boat')
    expect(page.locator('#book-nile-lucie')).to_contain_text('Who’s doing the work?')
    page.locator('#book-nile-readings [data-reading=both]').tap()
    expect(page.locator('#book-nile-reply')).to_contain_text('A fishing scene is different from a choice to bury the model.')
    expect(page.locator('#book-nile-lucie')).to_contain_text('Why put a little boat in a tomb?')
    spoken = heard(page)
    assert 'Model boat' in spoken and page.locator('#book-nile-reply').inner_text() in spoken
    assert LABEL not in spoken and 'Who saw it happen?' not in spoken
    # The boat has no bounds: the glass samples past the papyrus limit.
    assert sample(page)['side'] > 110
    card(page, 'papyrus')
    expect(page.locator('#book-nile-readings [data-reading=life]')).to_have_attribute('aria-pressed', 'true')
    assert row(page) == before
    # Pip asks without anyone stamping Both on this card. The stamps stay.
    page.locator('#book-nile-revise').press('Enter')
    expect(page.locator('#book-nile-text')).to_have_text(REVISED)
    expect(page.locator('#book-nile-old')).to_contain_text(LABEL)
    expect(page.locator('#book-nile-happened')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#book-nile-answer')).to_have_text('“The picture alone can’t tell us,” says Lucie.')
    expect(page.locator('#book-nile-readings [data-reading=life]')).to_have_attribute('aria-pressed', 'true')
    kept = row(page)
    assert kept['progress'] == {**before['progress'], 'story': {**before['progress'].get('story', {}), 'nile': True}}
    # Back to Paris: same bookmark, no papyrus bounds and no leftover listeners.
    page.locator('#book-nile').press('Enter')
    expect(page.locator('#book-nile')).to_be_focused()
    expect(page.locator('#book-caption')).to_have_text('Quai des Grands-Augustins · Paris, 1910')
    expect(page.locator('#book-windows')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#book-keep')).to_have_text('Bookmarked')
    page.wait_for_function('() => window.__sample?.w === 2769')
    assert sample(page)['side'] > 110
    assert listeners(page) == paris
    page.locator('#book-close').tap()
    assert row(page) == kept
    return kept


def returns(page, kept):
    """Offline reload: the new label and both strips at once. A copy carries it; a fresh farm does not."""
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    open_book(page)
    to_nile(page)
    expect(page.locator('#book-nile-text')).to_have_text(REVISED)
    expect(page.locator('#book-nile-old')).to_be_hidden()
    expect(page.locator('#book-nile-pip')).to_be_hidden()
    expect(page.locator('#book-nile-strips')).to_be_visible()
    strips = page.locator('#book-nile-strip-row button')
    choices = heard(page)
    assert 'Something people did' in choices and 'Something people hoped for' in choices
    assert 'They hoped her heart would balance.' not in choices
    strips.nth(1).tap()
    expect(page.locator('#book-nile-reasons')).to_contain_text('They hoped her heart would balance.')
    spoken = heard(page)
    assert REVISED in spoken and LABEL not in spoken
    assert 'Here are two strips' in spoken and 'They hoped her heart would balance.' in spoken
    assert 'Something people did' not in spoken
    card(page, 'boat')
    for i in range(2):
        strips.nth(i).tap()
    expect(page.locator('#book-nile-reasons li')).to_have_count(2)
    expect(page.locator('#book-nile-reasons')).to_contain_text('People fished from boats like this one.')
    spoken = heard(page)
    assert all(line in spoken for line in page.locator('#book-nile-reasons li').all_inner_texts())
    assert 'They hoped her heart would balance.' not in spoken
    card(page, 'papyrus')
    expect(strips.nth(1)).to_have_attribute('aria-pressed', 'true')
    expect(strips.nth(0)).to_have_attribute('aria-pressed', 'false')
    page.locator('#book-close').tap()
    assert row(page) == kept
    first['back_to_path'](page)
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['story']['nile'] is True
    tap(page, 'Close grown-up panel')
    first['valley']['import_copy'](page, copy, 'Bee')
    assert row(page, '1')['progress']['story'] == kept['progress']['story']
    open_book(page)
    to_nile(page)
    expect(page.locator('#book-nile-strips')).to_be_visible()
    page.locator('#book-close').tap()
    # A fresh farm still meets Pip's label.
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Snail')
    open_book(page)
    to_nile(page)
    expect(page.locator('#book-nile-text')).to_have_text(LABEL)
    expect(page.locator('#book-nile-strips')).to_be_hidden()
    page.keyboard.press('Escape')
    assert 'story' not in row(page, '2')['progress']
    assert row(page) == kept


def failed_save(browser, origin):
    """A refused write: the label still changes, the farm keeps nothing and nothing is promised."""
    context = context_for(browser, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    before = records(page)
    open_book(page)
    to_nile(page)
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        IDBObjectStore.prototype.put = put;
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }""")
    page.locator('#book-nile-revise').tap()
    expect(page.locator('#book-nile-text')).to_have_text(REVISED)
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    page.keyboard.press('Escape')
    open_book(page)
    to_nile(page)
    expect(page.locator('#book-nile-text')).to_have_text(LABEL)
    expect(page.locator('#book-nile-strips')).to_be_hidden()
    assert farm['get_farms'](page) == before
    context.close()


def slow_desk(page):
    """A late response must not close a newer desk. Exercise the narrow letter layout too."""
    page.set_viewport_size({'width': 320, 'height': 740})
    switch = page.locator('#book-nile')
    questions = page.locator('#book-questions')
    questions.tap()
    expect(switch).to_be_hidden()
    questions.tap()
    page.evaluate("""() => {
      const fetch = window.fetch;
      window.fetch = (url, ...args) => {
        if (!String(url).endsWith('/nile-cards.json')) return fetch(url, ...args);
        window.fetch = fetch;
        return new Promise(resolve => {
          window.finishFirst = () => resolve(new Response('unavailable', {status: 503}));
        });
      };
    }""")
    switch.press('Enter')
    # No local voice is required to exercise Hear while there is no card yet.
    page.locator('#book-hear').evaluate('button => button.click()')
    switch.press('Enter')
    to_nile(page)
    page.evaluate('() => window.finishFirst()')
    inside(page)
    expect(switch).to_have_text('Back to Paris')
    expect(page.locator('#book-nile-post')).to_be_visible()
    for width in (320, 390):
        page.set_viewport_size({'width': width, 'height': 740})
        assert page.locator('#bookstall').evaluate('e => e.scrollWidth <= e.clientWidth + 1')
    page.set_viewport_size({'width': 1024, 'height': 768})


def still_and_temporary(browser, origin):
    """Reduced motion, sound off and temporary play beside a saved farm."""
    context = context_for(browser, service_workers='block', reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    saved = farm['get_farms'](page)
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    farm['explore'](page)
    page.locator('#mute-world').press('Enter')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_book(page)
    slow_desk(page)
    assert not errors, errors
    page.locator('#book-nile-revise').press('Enter')
    # The finished label, with no fade in progress.
    expect(page.locator('#book-nile-text')).to_have_text(REVISED)
    assert page.evaluate("() => document.getElementById('book-nile-text').getAnimations().length") == 0
    page.locator('#book-nile-readings [data-reading=belief]').press('Enter')
    assert page.evaluate('() => window.__tones') == 0
    page.keyboard.press('Escape')
    expect(page.locator('#book-open')).to_be_focused()
    # The temporary desk forgets the label when it closes.
    open_book(page)
    to_nile(page)
    expect(page.locator('#book-nile-text')).to_have_text(LABEL)
    page.keyboard.press('Escape')
    assert farm['get_farms'](page) == saved
    context.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                still_and_temporary(browser, origin)
                failed_save(browser, origin)
                context = context_for(browser)
                probe = runpy.run_path(str(Path(__file__).with_name('world-voice-browser.py')))['PROBE']
                context.add_init_script(probe + "__voiceProbe.voices = [{name:'Local',lang:'en-US',localService:true}];")
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, origin)
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=25000)
                farm['create'](page, 'Sunflower')
                kept = first_visit(page)
                returns(page, kept)
                assert not errors, errors
                context.close()
                print('Nile cards: bounded glass at every edge, readings, Pip’s label, Paris and back, '
                      'offline return, copy, fresh farm, failed save, still route and temporary play passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
