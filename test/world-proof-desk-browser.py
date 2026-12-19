"""Act V writing privacy. LG_PROOF_BROWSERS=chromium,firefox,webkit runs all engines."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
farm, tap = opening['farm'], opening['tap']
canary = 'Kiteberry524'
draft = '<b>x</b> &amp; ' + canary
revision = canary + ' <img src=x> “a bump”'


def project(page, path):
    tap(page, 'Open valley map')
    tap(page, 'Travel to Paris archive')
    page.locator('#a5-open').tap()
    page.locator(f'[data-a5-path="{path}"]').tap()


def fits(page, desk):
    for width, height in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert desk.evaluate('el => el.scrollWidth <= el.clientWidth')
        assert desk.locator(':is(button,summary,textarea):visible').evaluate_all(
            'xs => xs.every(el => el.offsetWidth >= 44 && el.offsetHeight >= 44)')


def write(page, desk):
    expect(desk.locator('textarea')).to_have_count(0)
    expect(desk.locator('#proof-warning')).to_contain_text('keyboard')
    desk.locator('[data-type]').tap()
    fields = desk.locator('textarea')
    expect(fields).to_have_count(2)
    assert fields.evaluate_all("""xs => xs.every(x =>
        !x.form && !x.name && !x.spellcheck && x.autocomplete === 'off' &&
        x.getAttribute('autocorrect') === 'off' && x.getAttribute('autocapitalize') === 'off')""")
    first, second = fields.all()
    for field in [first, second]:
        field.press('ControlOrMeta+z')
        expect(field).to_have_value('')
    for field, words in [(first, draft), (second, revision)]:
        field.press_sequentially(words)
        expect(field).to_have_value(words)
    desk.locator('[data-read]').press('Enter')
    expect(first).to_have_js_property('readOnly', True)
    expect(desk.locator('svg')).to_be_hidden()
    expect(first).to_have_value(draft)
    expect(second).to_have_value(revision)
    expect(desk.locator('b, img')).to_have_count(0)
    assert page.evaluate("""word => ![location.href, history.state, localStorage, sessionStorage,
        document.body.textContent].some(x => JSON.stringify(x).includes(word))""", canary)
    assert not page.evaluate('window.keyLeak')
    return [el.element_handle() for el in [first, second]]


def forgotten(fields):
    for field in fields:
        assert field.evaluate('e => !e.isConnected && e.value === ""')


def visit(page, origin, engine):
    farm['begin'](page, origin)
    farm['explore'](page)
    page.locator('#mute-world').tap()
    if engine == 'chromium':
        farm['panel'](page)
        expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
        tap(page, 'Close grown-up panel')
    project(page, 'gazette')
    desk = page.locator('#proof-desk')
    opener = page.locator('#proof-open')
    opener.press('Enter')
    expect(desk.locator('svg')).to_have_accessible_name('Two apples on the stall. A third is under the stool with a star.')
    desk.locator('[data-cover]').tap()
    expect(desk.locator('svg')).to_be_hidden()
    desk.locator('[data-try]').tap()
    expect(desk.locator('svg')).to_be_visible()
    expect(desk.locator('[data-reading]')).to_contain_text('Which stool')
    desk.locator('[data-pick=neither]').tap()
    expect(desk.locator('[data-result]')).to_contain_text('quiet')
    expect(desk.locator('textarea')).to_have_count(0)
    # The world listens for keys at window, and reads Act V text aloud.
    page.evaluate("""() => {
        window.keyLeak = false;
        for (const event of ['keydown', 'keyup', 'input'])
            window.addEventListener(event, e => { if (e.target.tagName === 'TEXTAREA') window.keyLeak = true; });
    }""")
    fields = write(page, desk)
    for summary in desk.locator('summary').all():
        summary.press('Enter')
        expect(summary).to_be_focused()
    desk.locator('[data-long]').tap()
    desk.locator('[data-pick=revision]').tap()
    expect(desk.locator('[data-result]')).to_contain_text('revision')
    expect(desk.locator('textarea').first).to_have_value(draft)
    expect(desk.locator('textarea').last).to_have_value(revision)
    fits(page, desk)
    assert not farm['get_farms'](page)
    desk.locator('[data-clear]').tap()
    forgotten(fields)
    fields = write(page, desk)
    page.keyboard.press('Escape')
    expect(desk).to_have_count(0)
    forgotten(fields)
    expect(opener).to_be_focused()
    opener.tap()
    fields = write(page, desk)
    # Moving to another project replaces the entire practice table.
    page.locator('#a5-back').evaluate('button => button.click()')
    expect(desk).to_have_count(0)
    forgotten(fields)
    page.locator('[data-a5-path=gazette]').tap()
    opener.tap()
    write(page, desk)
    page.goto('about:blank')
    page.go_back()
    page.wait_for_function('() => window.__worldWalk?.()')
    expect(desk).to_have_count(0)
    assert canary not in page.locator('body').inner_text()
    opening['seed'](page, {'0': {'acts': {'V': {'started': True, 'page': True}}}})
    if engine == 'chromium':
        page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = farm['get_farms'](page)
    project(page, 'travelling-show')
    page.locator('#cue-open').tap()
    for beat, word in [(1, 'boards'), (2, 'Duckling steps'), (0, 'beside the drum')]:
        desk.locator(f'[data-try="{beat}"]').tap()
        expect(desk.locator('[data-reading]')).to_contain_text(word)
    fields = write(page, desk)
    assert farm['get_farms'](page) == before
    desk.locator('[data-close]').tap()
    forgotten(fields)
    page.locator('#cue-open').tap()
    fields = write(page, desk)
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true}))")
    expect(desk).to_have_count(0)
    forgotten(fields)
    assert farm['get_farms'](page) == before


if __name__ == '__main__':
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        for engine in os.environ.get('LG_PROOF_BROWSERS', 'chromium').split(','):
            options = {}
            if engine == 'chromium':
                chrome = os.environ.get('CHROME_PATH')
                options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
                options['args'] = ['--enable-unsafe-swiftshader']
            with getattr(pw, engine).launch(**options) as browser:
                page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
                page.set_default_timeout(12000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda e: errors.append('console leak') if canary in e.text else None)
                page.on('request', lambda r: errors.append('request leak') if canary.encode() in
                        (r.url.encode() + (r.post_data_buffer or b'')) else None)
                visit(page, f'http://127.0.0.1:{server.server_port}', engine)
                assert not errors, errors
                print(engine, 'Act V proof desk: literal reread, optional typing, undo, Back and saves passed.')
