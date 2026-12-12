"""Exercise the Home switch and its rollback on one local origin."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import runpy
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PRIOR = '1687c6c7ebf60bfafc9dcfcd92a80f370018e51b'
MARKER = '<meta name="learning-garden-library" content="1">'
parity = runpy.run_path(str(Path(__file__).with_name('world-parity-repairs-browser.py')))
farm = parity['farm']
tap = farm['tap']


def explore(page):
    # A first visit opens straight into the world; the picker appears only with saved farms.
    page.wait_for_function('() => document.body.dataset.visit')
    if page.evaluate('() => document.body.dataset.visit') == 'picking':
        page.get_by_role('button', name='Just explore', exact=True).tap()
    page.wait_for_function("() => document.body.dataset.visit === 'playing'")


def serve_release(rewrite, rollback):
    earlier_door = check_output(['git', 'show', f'{PRIOR}:dist/world/library-door.mjs'], cwd=ROOT)

    class Host(SimpleHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT / 'dist'), **kwargs)

        def send_content(self, body, kind):
            self.send_response(200)
            self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            self.directory = str(rollback if self.server.rolled_back else ROOT / 'dist')
            url = urlsplit(self.path)
            path = url.path
            query = '?' + url.query if url.query else ''
            if rewrite and path in ('/index.html', '/library.html'):
                self.send_response(307)
                self.send_header('Location', ('/' if path == '/index.html' else '/library') + query)
                self.send_header('Content-Length', '0')
                self.end_headers()
                return
            if self.server.older_door and path == '/world/library-door.mjs':
                self.send_content(earlier_door, 'text/javascript')
                return
            if rewrite and path == '/library':
                self.path = '/library.html' + query
            super().do_GET()

        def log_message(self, *_):
            pass

    class Server(ThreadingHTTPServer):
        request_queue_size = 64

    server = Server(('127.0.0.1', 0), Host)
    server.rolled_back = server.older_door = False
    Thread(target=server.serve_forever, daemon=True).start()
    return server


def open_library(page, origin, expected, keyboard=False):
    if keyboard:
        parity['move_close'](page, 1848, 552)
        page.keyboard.down('ArrowDown')
        try:
            action = page.get_by_role('button', name='Open the Library', exact=True)
            expect(action).to_be_visible(timeout=1800)
        finally:
            page.keyboard.up('ArrowDown')
        action.press('Enter')
    else:
        parity['use'](page, 1848, 600, 'Open the Library')
    page.get_by_role('dialog', name='Library', exact=True).locator('summary').tap()
    tap(page, 'Open After the Storm')
    expect(page).to_have_url(origin + expected + '?from=world')
    expect(page.get_by_role('link', name='Return to the world')).to_be_visible()
    expect(page.locator('[data-home-entry]')).to_be_visible()


def bookmarks(page, origin, entry):
    for path, suffix, selector in (
        ('/#cafe', '#cafe', '[data-cafe-view]'),
        ('/index.html?layout=wide#workshop/scale', '?layout=wide#workshop/scale', '[data-scale-action]'),
        ('/#library/beat', '#library/beat', '[data-beat-bench-root]'),
        ('/#post/ferry', '#post/ferry', '[data-ferry-root]'),
        ('/index.html#unfamiliar', '#unfamiliar', '#main'),
    ):
        page.goto(origin + path, wait_until='domcontentloaded')
        expect(page).to_have_url(origin + entry + suffix)
        expect(page.locator(selector).first).to_be_visible()
    page.goto(origin + '/play/', wait_until='domcontentloaded')
    expect(page.get_by_role('heading', name='Toy shelf')).to_be_visible()


def exercise(browser, server, rewrite):
    origin = f'http://127.0.0.1:{server.server_port}'
    entry = '/library' if rewrite else '/library.html'
    context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    page.set_default_timeout(18000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append((request.url, request.failure)))
    farm['begin'](page, origin)
    registry = json.loads(farm['BEFORE_RESET'])
    registry['activeId'] = 'explorer-2'
    page.evaluate('''([legacy, raw, registry, data, learner]) => {
      localStorage.setItem(legacy, raw);
      localStorage.setItem(registry, data);
      localStorage.setItem(learner, '{ "synthetic": true }');
    }''', [farm['WORLD_SAVE'], farm['LEGACY'], farm['REGISTRY'], json.dumps(registry), farm['LEARNER']])
    explore(page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.')
    farm['create'](page, 'Sunflower')
    farm['panel'](page)
    tap(page, 'Choose a farm')
    explore(page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    page.wait_for_function("async () => (await navigator.serviceWorker.getRegistration('/'))?.active?.state === 'activated'")
    farm['reload_farm'](page, 'Sunflower')
    assert page.evaluate("() => new URL(navigator.serviceWorker.controller.scriptURL).pathname") == '/world/offline-worker.js'
    try:
        open_library(page, origin, entry, keyboard=True)
    except AssertionError as error:
        raise AssertionError((page.url, errors)) from error
    assert page.evaluate('key => localStorage.getItem(key)', farm['WORLD_SAVE']) == farm['LEGACY']
    assert page.evaluate('key => localStorage.getItem(key)', farm['LEARNER']) == '{ "synthetic": true }'
    assert page.evaluate('key => JSON.parse(localStorage.getItem(key)).activeId', farm['REGISTRY']) == 'explorer-2'
    assert page.evaluate('''async () => {
      const keys = (await caches.keys()).filter(name => name.startsWith('lg-home-launcher-'));
      return keys.length && (await Promise.all(keys.map(async name =>
        (await (await caches.open(name)).keys()).map(request => new URL(request.url).pathname)
      ))).flat().every(path => path === '/');
    }''')

    bookmarks(page, origin, entry)
    page.goto(origin + '/?theme=paper', wait_until='commit')
    expect(page).to_have_url(origin + '/world/?theme=paper')
    expect(page.get_by_role('button', name='Open Sunflower farm')).to_be_visible()
    page.goto(origin + '/play/')
    page.goto(origin + '/index.html#cafe', wait_until='domcontentloaded')
    expect(page).to_have_url(origin + entry + '#cafe')
    page.go_back(wait_until='domcontentloaded')
    expect(page).to_have_url(origin + '/play/')

    # Report the behavior of the already cached old doorway with its real JS.
    server.older_door = True
    try:
        with browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768}, service_workers='block') as earlier:
            old = earlier.new_page()
            old.set_default_timeout(18000)
            farm['begin'](old, origin)
            assert MARKER in old.evaluate("async () => (await fetch('/?from=world', {redirect: 'error'})).text()")
            explore(old)
            open_library(old, origin, entry)
    finally:
        server.older_door = False

    library_tab = context.new_page()
    library_tab.goto(origin + entry + '#library/beat', wait_until='domcontentloaded')
    expect(library_tab.locator('[data-beat-bench-root]')).to_be_visible()
    page.bring_to_front()
    context.set_offline(True)
    page.goto(origin + '/', wait_until='domcontentloaded')
    expect(page).to_have_url(origin + '/world/')
    farm['pick_farm'](page, 'Sunflower')
    farm['reach'](page, 312, 312, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expected_farms = farm['get_farms'](page)
    parity['use'](page, 1848, 600, 'Open the Library')
    page.locator('#library-grown-up summary').tap()
    tap(page, 'Open After the Storm')
    expect(page.locator('#library-door-status')).to_contain_text('needs a connection')
    tap(page, 'Stay')

    server.rolled_back = True
    context.set_offline(False)
    try:
        returned = context.new_page()
        returned.goto(origin + '/', wait_until='domcontentloaded')
        expect(returned.locator('[data-home-entry]')).to_be_visible()
        expect(returned).to_have_url(origin + '/')
        returned.goto(origin + '/index.html#cafe', wait_until='domcontentloaded')
        expect(returned.locator('[data-cafe-view]')).to_be_visible()
        expected = '/#cafe' if rewrite else '/index.html#cafe'
        expect(returned).to_have_url(origin + expected)
        returned.evaluate("async () => (await navigator.serviceWorker.getRegistration('/'))?.update()")
        returned.wait_for_function("async () => !(await navigator.serviceWorker.getRegistration('/'))")
        assert page.evaluate("() => new URL(navigator.serviceWorker.controller.scriptURL).pathname") == '/world/offline-worker.js'
        assert farm['get_farms'](page) == expected_farms
        assert returned.evaluate('key => localStorage.getItem(key)', farm['WORLD_SAVE']) == farm['LEGACY']
        assert returned.evaluate('key => localStorage.getItem(key)', farm['LEARNER']) == '{ "synthetic": true }'
        expect(library_tab.locator('[data-beat-bench-root]')).to_be_visible()
    finally:
        server.rolled_back = False
        context.close()
    print(f'Home cutover: {"canonical redirects" if rewrite else "plain static paths"}, retained saves, offline root, older door and rollback passed.')


def main():
    expect.set_options(timeout=18000)
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with TemporaryDirectory(prefix='learning-garden-rollback-') as directory:
        rollback = Path(directory) / 'dist'
        run(['node', 'scripts/build-home-offline.mjs', '--rollback', str(rollback), PRIOR], cwd=ROOT, check=True)
        with sync_playwright() as pw, pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            for rewrite in (False, True):
                with serve_release(rewrite, rollback) as server:
                    try:
                        exercise(browser, server, rewrite)
                    finally:
                        server.shutdown()


if __name__ == '__main__':
    main()
