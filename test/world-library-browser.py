"""The Library connects the world to the current app without moving either save."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm = parity['farm']
walking = farm['walking']
tap = farm['tap']


def explore(page):
    # A first visit opens straight into the world; the picker appears only with saved farms.
    page.wait_for_function('() => document.body.dataset.visit')
    if page.evaluate('() => document.body.dataset.visit') == 'picking':
        page.get_by_role('button', name='Just explore', exact=True).tap()
    page.wait_for_function("() => document.body.dataset.visit === 'playing'")


def doorway(page, keyboard=False):
    action = page.get_by_role('button', name='Open the Library', exact=True)
    dialog = page.get_by_role('dialog', name='Library', exact=True)
    if keyboard:
        parity['move_close'](page, 1848, 552)
        page.keyboard.down('ArrowDown')
        try:
            expect(action).to_be_visible(timeout=1600)
        finally:
            page.keyboard.up('ArrowDown')
        assert action.bounding_box()['height'] >= 44
        action.press('Enter')
    else:
        parity['use'](page, 1848, 600, 'Open the Library')
    expect(dialog).to_be_visible()
    dialog.locator('summary').tap()
    return dialog


def legacy_routes(page, origin):
    for path, selector in (
        ('/library.html', '[data-home-entry]'),
        ('/library.html#cafe', '[data-cafe-view]'),
        ('/library.html#workshop/scale', '[data-scale-action]'),
        ('/library.html#library/beat', '[data-beat-bench-root]'),
        ('/library.html#post/ferry', '[data-ferry-root]'),
        ('/play/', 'main h1'),
    ):
        response = page.goto(origin + path, wait_until='domcontentloaded')
        assert response is None or response.ok, path
        expect(page).to_have_url(origin + path)
        expect(page.locator(selector).first).to_be_visible()
        if path.startswith('/library.html'):
            expect(page.get_by_role('link', name='Return to the world')).to_be_visible()
        else:
            expect(page.get_by_role('link', name='Return to the world')).to_have_count(0)


def saved_return(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    page.set_default_timeout(18000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    farm['begin'](page, origin)
    raw = farm['LEGACY']
    registry = json.loads(farm['BEFORE_RESET'])
    registry['activeId'] = 'explorer-2'
    learner = 'number-garden-v1:explorer-1'
    page.evaluate('''([world,raw,explorers,registry,learner]) => {
      localStorage.setItem(world, raw);
      localStorage.setItem(explorers, JSON.stringify(registry));
      localStorage.setItem(learner, '{ "synthetic": true }');
    }''', [farm['WORLD_SAVE'], raw, farm['REGISTRY'], registry, learner])
    explore(page)
    farm['reach'](page, 312, 312, 'Pick a moonpetal')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.')
    farm['create'](page, 'Sunflower')
    farm['panel'](page)
    tap(page, 'Choose a farm')
    explore(page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    farm['reload_farm'](page, 'Sunflower')
    expect(page.locator('#bag-petal')).to_have_text('1')
    frozen = farm['get_farms'](page)
    doorway(page, keyboard=True)
    expect(page.locator('#library-save-copy')).to_be_hidden()
    page.evaluate('''() => {
      const fetchEntry = window.fetch;
      window.fetch = (path, options) => {
        if (path !== '/library.html?from=world') return fetchEntry(path, options);
        window.fetch = fetchEntry;
        return new Promise(resolve => { window.finishLibraryTestProbe = () => {
          const response = new Response('<meta name="learning-garden-library" content="1">');
          Object.defineProperty(response, 'url', {value: location.origin + path});
          resolve(response);
        }; });
      };
    }''')
    tap(page, 'Open After the Storm')
    page.wait_for_function('() => !!window.finishLibraryTestProbe')
    tap(page, 'Stay')
    page.evaluate('window.finishLibraryTestProbe()')
    expect(page).to_have_url(origin + '/world/')
    tap(page, 'Open the Library')
    page.get_by_role('dialog', name='Library', exact=True).locator('summary').tap()
    stable = walking['position'](page)
    with page.expect_navigation(url=origin + '/library.html?from=world', wait_until='domcontentloaded'):
        tap(page, 'Open After the Storm')
    expect(page.locator('[data-home-entry]')).to_be_visible()
    assert page.evaluate("() => !navigator.serviceWorker.controller || new URL(navigator.serviceWorker.controller.scriptURL).pathname === '/home-worker.js'")
    assert page.evaluate('key => JSON.parse(localStorage.getItem(key)).activeId', farm['REGISTRY']) == 'explorer-2'
    assert page.evaluate('key => localStorage.getItem(key)', learner) == '{ "synthetic": true }'
    assert page.evaluate('key => localStorage.getItem(key)', farm['WORLD_SAVE']) == raw
    page.go_back(wait_until='domcontentloaded')
    page.wait_for_function('() => window.__worldWalk?.()')
    walking['assert_still'](page)
    assert walking['position'](page) in (stable, (216, 360))
    if page.get_by_role('dialog', name='Library', exact=True).is_visible():
        expect(page.locator('#library-door-status')).to_have_text('')
        expect(page.get_by_role('button', name='Stay')).to_be_enabled()
    page.go_forward(wait_until='domcontentloaded')
    expect(page.get_by_role('link', name='Return to the world')).to_be_visible()
    page.evaluate("location.hash = '#workshop/scale'")
    expect(page.locator('[data-scale-action]').first).to_be_visible()
    with page.expect_navigation(url=origin + '/world/', wait_until='domcontentloaded'):
        page.get_by_role('link', name='Return to the world').tap()
    expect(page.get_by_role('button', name='Open Sunflower farm')).to_be_visible()
    farm['pick_farm'](page, 'Sunflower')
    expect(page.locator('#bag-petal')).to_have_text('1')
    assert farm['get_farms'](page) == frozen
    assert page.evaluate('''async () => {
      for (const key of await caches.keys()) {
        const urls = (await (await caches.open(key)).keys()).map(request => new URL(request.url));
        if (key.startsWith('lg-world-offline-') && urls.some(url => !url.pathname.startsWith('/world/'))) return false;
      }
      return true;
    }''')
    legacy_routes(page, origin)
    assert not errors, errors
    context.close()


def temporary_and_offline(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    context.add_init_script("Object.defineProperty(navigator, 'standalone', {value: true})")
    page = context.new_page()
    page.set_default_timeout(18000)
    farm['begin'](page, origin)
    explore(page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.')
    page.evaluate('() => navigator.serviceWorker.ready.then(() => true)')
    page.close()
    context.set_offline(True)
    page = context.new_page()
    page.set_default_timeout(18000)
    farm['begin'](page, origin)
    assert page.evaluate('() => Boolean(navigator.serviceWorker.controller)')
    explore(page)
    farm['reach'](page, 312, 312, 'Pick a moonpetal')
    doorway(page)
    expect(page.get_by_role('textbox', name='Library address')).to_have_value(origin + '/library.html?from=world')
    assert json.loads(farm['download'](page, 'Save a copy'))['progress']['bag']['petal'] == 1
    expect(page).to_have_url(origin + '/world/')
    tap(page, 'Leave for the Library')
    expect(page.locator('#library-door-status')).to_contain_text('needs a connection')
    expect(page).to_have_url(origin + '/world/')
    tap(page, 'Stay')
    expect(page.locator('#bag-petal')).to_have_text('1')
    assert not farm['get_farms'](page)
    context.close()


def failed_save(browser, origin):
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(18000)
    farm['begin'](page, origin)
    explore(page)
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    frozen = farm['get_farms'](page)
    page.evaluate('''() => {
      const onabort = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'onabort');
      Object.defineProperty(IDBTransaction.prototype, 'onabort', {...onabort, set(listener) {
        onabort.set.call(this, event => {
          if (this.mode === 'readwrite') window.releaseLibraryTestAbort = () => listener.call(this, event);
          else listener.call(this, event);
        });
      }});
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...data) {
        const request = put.apply(this, data);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }''')
    farm['reach'](page, 312, 312, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('Saving farm…')
    doorway(page)
    expect(page.locator('#library-save-copy')).to_be_hidden()
    page.evaluate('window.releaseLibraryTestAbort()')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    tap(page, 'Open After the Storm')
    expect(page.locator('#library-door-status')).to_contain_text('copy before you go')
    expect(page).to_have_url(origin + '/world/')
    assert json.loads(farm['download'](page, 'Save a copy'))['progress']['bag']['petal'] == 1
    assert farm['get_farms'](page) == frozen
    with page.expect_navigation(url=origin + '/library.html?from=world', wait_until='domcontentloaded'):
        tap(page, 'Leave for the Library')
    expect(page.get_by_role('link', name='Return to the world')).to_be_visible()
    context.close()


def main():
    expect.set_options(timeout=15000)
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                saved_return(browser, origin)
                temporary_and_offline(browser, origin)
                failed_save(browser, origin)
        finally:
            server.shutdown()
    print('Library browser: touch and keyboard, two farms, Back and return, independent learner, legacy routes, failed save and offline.')


if __name__ == '__main__':
    main()
