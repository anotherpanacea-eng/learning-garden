"""Exercise the real worker against two server-side generations and offline farm play."""
from contextlib import contextmanager
import hashlib
import http.server
import json
import os
import re
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from threading import Event, Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']
MAP = 'maps/farm.json'
TILES = 'maps/farm-tiles.png'


explore = farm['explore']


def synthetic_tree(name, marker, spawn):
    files = {
        'index.html': b'<!doctype html><title>Offline world fixture</title><main>The world</main>',
        MAP: json.dumps({'tileset': name, 'spawn': spawn}).encode(),
        TILES: json.dumps({'id': name, 'marker': marker}).encode(),
    }
    template = (ROOT / 'scripts/world-offline-worker.template.js').read_text(encoding='utf-8')
    assets = [[path, hashlib.sha256(data).hexdigest()] for path, data in sorted(files.items())]
    fingerprint = hashlib.sha256((template + '\n' + json.dumps(assets, separators=(',', ':'))).encode()).hexdigest()
    generation = json.dumps({'fingerprint': fingerprint, 'assets': assets})
    files['offline-worker.js'] = template.replace('/* Insert the generated generation here. */ null', generation).encode()
    return fingerprint, files


AMBER, amber = synthetic_tree('amber', 'gold', [2, 4])
BLUE, blue = synthetic_tree('blue', 'teal', [6, 2])


@contextmanager
def fixture_server():
    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            generation = self.server.generation
            self.server.requests.append((generation, path))
            if path == '/world/index.html':
                self.send_response(307)
                self.send_header('Location', '/world/')
                self.end_headers()
                return
            file = 'index.html' if path == '/world/' else path.removeprefix('/world/')
            tree = amber if generation == 'amber' else blue
            if generation == 'blue' and file == TILES:
                if self.server.fault == 'hold':
                    self.server.held.set()
                    self.server.unblock.wait(20)
                elif self.server.fault == 'wrong':
                    tree = amber
                elif self.server.fault == 'missing':
                    self.send_error(503)
                    return
            data = tree.get(file)
            if path == '/update.html':
                data = (ROOT / 'dist/update.html').read_bytes()
            if path == '/play/':
                data = b'<title>Play shelf</title>'
            if data is None:
                self.send_error(404)
                return
            content_type = 'text/javascript' if file.endswith('.js') else 'text/html' if file.endswith('.html') or path == '/play/' else 'application/json'
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                pass

        def log_message(self, *_):
            pass

    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        server.generation, server.fault, server.requests = 'amber', None, []
        server.held, server.unblock = Event(), Event()
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield server, f'http://127.0.0.1:{server.server_port}'
        finally:
            server.unblock.set()
            server.shutdown()


def worker_info(page, target='controller', action='status'):
    return page.evaluate('''async ([target,action]) => {
      const registry = await navigator.serviceWorker.getRegistration();
      const worker = target === 'controller' ? navigator.serviceWorker.controller : registry[target];
      const channel = new MessageChannel();
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(Error('worker did not reply')), 6000);
        channel.port1.onmessage = event => { clearTimeout(timeout); resolve(event.data); };
        worker.postMessage({action}, [channel.port2]);
      });
    }''', [target, action])


def open_amber(context, origin):
    page = context.new_page()
    page.goto(origin + '/world/')
    page.evaluate('''async () => {
      const registration = await navigator.serviceWorker.register('./offline-worker.js', {scope:'./', updateViaCache:'none'});
      await navigator.serviceWorker.ready;
      return registration.scope;
    }''')
    assert worker_info(page, 'active') == {'ready': True, 'fingerprint': AMBER}
    page.reload()
    page.wait_for_function('() => !!navigator.serviceWorker.controller')
    assert_pair(page, AMBER, 'amber', 'gold', [2, 4])
    return page


def assert_pair(page, fingerprint, name, marker, spawn):
    assert worker_info(page) == {'ready': True, 'fingerprint': fingerprint}
    observed_map, observed_tiles = page.evaluate('''() => Promise.all(['./maps/farm.json','./maps/farm-tiles.png']
      .map(path => fetch(path).then(response => response.json())))''')
    assert observed_map == {'tileset': name, 'spawn': spawn}
    assert observed_tiles == {'id': name, 'marker': marker}


def check_update(page, expected=None):
    page.evaluate('''async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      window.updateOutcome = null;
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        const observe = () => {
          if (['installed','redundant'].includes(worker.state)) window.updateOutcome = worker.state;
        };
        worker.addEventListener('statechange', observe);
        observe();
      }, {once:true});
      void registration.update().catch(() => {});
    }''')
    if expected:
        page.wait_for_function('state => window.updateOutcome === state', arg=expected)


def named_cache(page, fingerprint):
    return page.evaluate('''async fingerprint => {
      const cache = await caches.open('lg-world-offline-' + fingerprint);
      const entries = [];
      for (const request of await cache.keys()) entries.push([new URL(request.url).pathname, await (await cache.match(request)).text()]);
      return entries.sort();
    }''', fingerprint)


def verify_first_install(browser):
    with fixture_server() as (server, origin):
        context = browser.new_context()
        server.generation, server.fault = 'blue', 'missing'
        page = context.new_page()
        page.goto(origin + '/world/')
        page.evaluate('''async () => {
          const registration = await navigator.serviceWorker.register('./offline-worker.js');
          const worker = registration.installing;
          const observe = () => { window.firstInstallState = worker.state; };
          worker.addEventListener('statechange', observe);
          observe();
        }''')
        page.wait_for_function("() => window.firstInstallState === 'redundant'")
        assert ('blue', '/world/' + TILES) in server.requests
        assert page.title() == 'Offline world fixture'
        assert page.evaluate('() => navigator.serviceWorker.controller') is None
        server.fault = None
        page.evaluate('''async () => {
          await navigator.serviceWorker.register('./offline-worker.js');
          await navigator.serviceWorker.ready;
        }''')
        assert worker_info(page, 'active') == {'ready': True, 'fingerprint': BLUE}
        context.close()
    print('First install: the connected world survived a missing file and retry activated a complete generation.')


def verify_updates(browser):
    with fixture_server() as (server, origin):
        context = browser.new_context()
        page = open_amber(context, origin)
        base = named_cache(page, AMBER)
        page.evaluate('''async () => {
          const other = await caches.open('lg-world-offline-adjacent');
          await other.put('/play/',new Response('other surface'));
          localStorage.setItem('lg-world-prototype-v1','{ "synthetic": true }');
        }''')
        server.generation, server.fault = 'blue', 'wrong'
        check_update(page, 'redundant')
        assert ('blue', '/world/' + TILES) in server.requests
        assert named_cache(page, AMBER) == base
        assert_pair(page, AMBER, 'amber', 'gold', [2, 4])

        server.fault = None
        page.evaluate('''async fingerprint => (await caches.open('lg-world-offline-' + fingerprint)).delete('/world/maps/farm-tiles.png')''', AMBER)
        assert worker_info(page)['ready'] is False
        rejected = len(server.requests)
        assert page.evaluate('() => fetch("./maps/farm-tiles.png").then(response => response.status)') == 503
        assert ('blue', '/world/' + TILES) in server.requests[rejected:]
        assert worker_info(page)['ready'] is False
        server.generation = 'amber'
        assert worker_info(page, 'active', 'retry')['ready'] is True
        assert named_cache(page, AMBER) == base

        server.generation, server.fault = 'blue', None
        check_update(page, 'installed')
        page.wait_for_function('async () => !!(await navigator.serviceWorker.getRegistration()).waiting')
        page.reload()
        assert_pair(page, AMBER, 'amber', 'gold', [2, 4])
        second = context.new_page()
        second.goto(origin + '/world/?entry=fixture')
        assert_pair(second, AMBER, 'amber', 'gold', [2, 4])
        page.close()
        second.close()

        context.set_offline(True)
        before = len(server.requests)
        new = context.new_page()
        new.goto(origin + '/world/index.html?entry=fixture')
        assert_pair(new, BLUE, 'blue', 'teal', [6, 2])
        assert len(server.requests) == before
        assert new.evaluate('''async () => (await (await caches.open('lg-world-offline-adjacent')).match('/play/')).text()''') == 'other surface'
        assert new.evaluate("() => localStorage.getItem('lg-world-prototype-v1')") == '{ "synthetic": true }'
        context.set_offline(False)
        new.goto(origin + '/play/')
        assert new.title() == 'Play shelf'
        assert new.evaluate('() => navigator.serviceWorker.controller') is None
        context.close()
    print('Offline updates: mismatched bytes refused, matching repair, waiting controllers, offline activation and isolated routes passed.')


def verify_interruption(chromium, options):
    with fixture_server() as (server, origin), TemporaryDirectory() as profile:
        context = chromium.launch_persistent_context(profile, **options)
        page = open_amber(context, origin)
        base = named_cache(page, AMBER)
        server.generation, server.fault = 'blue', 'hold'
        check_update(page)
        assert server.held.wait(15), 'blue never fetched the held asset'
        context.close()
        server.unblock.set()

        context = chromium.launch_persistent_context(profile, **options)
        context.set_offline(True)
        before = len(server.requests)
        page = context.new_page()
        page.goto(origin + '/world/')
        assert_pair(page, AMBER, 'amber', 'gold', [2, 4])
        assert len(server.requests) == before
        assert named_cache(page, AMBER) == base

        server.fault = None
        context.set_offline(False)
        check_update(page, 'installed')
        assert worker_info(page, 'waiting') == {'ready': True, 'fingerprint': BLUE}
        context.close()
    print('Offline interruption: an abandoned partial install never served; verified retry completed.')


def verify_update_link(browser):
    with fixture_server() as (server, origin):
        context = browser.new_context(viewport={'width': 320, 'height': 480}, has_touch=True)
        helper = context.new_page()
        helper.goto(origin + '/update.html')
        status = helper.get_by_role('status')
        again = helper.get_by_role('button', name='Check again')
        expect(status).to_contain_text('no offline world')
        page = open_amber(context, origin)
        server.generation, server.fault = 'blue', 'missing'
        again.tap()
        expect(status).to_contain_text('Couldn’t confirm', timeout=15000)
        expect(helper.locator('a[href="/world/"]')).to_be_hidden()
        assert worker_info(page)['fingerprint'] == AMBER
        server.fault = None
        again.tap()
        expect(status).to_contain_text('Farm saved.', timeout=15000)
        assert worker_info(page)['fingerprint'] == AMBER
        expect(helper.locator('a[href="/world/"]')).to_be_hidden()
        helper.get_by_role('button', name='Update and reopen').tap()
        expect(status).to_contain_text('Waiting')
        # Losing a tile while waiting must prevent automatic navigation after activation.
        assert helper.evaluate("""async name =>
            (await caches.open(name)).delete('/world/maps/farm-tiles.png')""", 'lg-world-offline-' + BLUE)
        page.close()
        expect(status).to_contain_text('Couldn’t confirm', timeout=15000)
        expect(helper).to_have_url(origin + '/update.html')
        server.fault = 'missing'
        again.tap()
        expect(status).to_contain_text('Couldn’t confirm', timeout=15000)
        expect(helper.locator('a[href="/world/"]')).to_be_hidden()
        server.fault = None
        again.tap()
        expect(status).to_contain_text('up to date', timeout=15000)
        context.set_offline(True)
        helper.get_by_role('link', name='Open Willowbank').tap()
        helper.wait_for_url(origin + '/world/')
        assert_pair(helper, BLUE, 'blue', 'teal', [6, 2])
        context.close()
    print('Update link: fresh, incomplete, waiting, close and offline return passed.')


def verify_reopen(browser):
    with fixture_server() as (server, origin):
        context = browser.new_context(viewport={'width': 320, 'height': 480}, has_touch=True)
        first = open_amber(context, origin)
        second = context.new_page()
        second.goto(origin + '/world/')
        assert_pair(second, AMBER, 'amber', 'gold', [2, 4])
        server.generation, server.fault = 'blue', None
        helper = context.new_page()
        helper.goto(origin + '/update.html')
        reopen = helper.get_by_role('button', name='Update and reopen')
        expect(reopen).to_be_visible(timeout=15000)
        expect(helper.locator('a[href="/world/"]')).to_be_hidden()
        assert helper.evaluate('document.documentElement.scrollWidth <= innerWidth')
        reopen.tap()
        expect(helper.get_by_role('status')).to_contain_text('Waiting')
        first.close()
        assert_pair(second, AMBER, 'amber', 'gold', [2, 4])
        helper.get_by_role('button', name='Cancel').tap()
        second.close()
        helper.wait_for_function("""async () => {
          const r = await navigator.serviceWorker.getRegistration('/world/');
          return !r.waiting && r.active?.state === 'activated';
        }""")
        expect(helper.get_by_role('status')).to_contain_text('cancelled')
        expect(helper).to_have_url(origin + '/update.html')
        context.set_offline(True)
        reopen.tap()
        helper.wait_for_url(origin + '/world/', timeout=12000)
        assert_pair(helper, BLUE, 'blue', 'teal', [6, 2])
        context.close()
    print('Update and reopen: two old tabs, cancel, offline activation and verified return passed.')


def verify_actual_world(browser):
    with walking['serve_world']() as server:
        requests = []
        handler = server.RequestHandlerClass

        # Give the first install its own generation while keeping all real game files.
        prior = True
        worker = (ROOT / 'dist/world/offline-worker.js').read_bytes()
        previous = hashlib.sha256(worker).hexdigest().encode()

        class Observed(handler):
            def do_GET(self):
                path = urlsplit(self.path).path
                requests.append(path)
                if prior and path == '/world/offline-worker.js':
                    data = re.sub(rb'"fingerprint": *"[0-9a-f]{64}"', b'"fingerprint": "' + previous + b'"', worker, count=1)
                    self.send_response(200)
                    self.send_header('Content-Type', 'text/javascript')
                    self.send_header('Cache-Control', 'no-store')
                    self.end_headers()
                    self.wfile.write(data)
                    return
                super().do_GET()

        server.RequestHandlerClass = Observed
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
            page = context.new_page()
            farm['begin'](page, origin)
            explore(page)
            farm['panel'](page)
            status = page.locator('#offline-message')
            expect(status).to_have_text('This world is ready offline.', timeout=15000)
            expect(page.locator('#offline-first')).to_be_visible()
            generation = worker_info(page, 'active')['fingerprint']
            cached = set(page.evaluate('''async fingerprint => (await (await caches.open('lg-world-offline-' + fingerprint)).keys())
              .map(request => new URL(request.url).pathname)''', generation))
            assert {'/world/', '/world/maps/farm.json', '/world/maps/farm-tiles.png', '/world/vendor/phaser.esm.min.js'} <= cached
            assert all(path in cached or path == '/world/offline-worker.js'
                       for path in set(requests) if path.startswith('/world/')), requests
            page.evaluate('''async fingerprint => (await caches.open('lg-world-offline-' + fingerprint)).delete('/world/maps/farm-tiles.png')''', generation)
            farm['tap'](page, 'Close grown-up panel')
            farm['panel'](page)
            expect(status).to_contain_text('Offline play is unavailable')
            expect(page.locator('#offline-first')).to_be_hidden()
            farm['tap'](page, 'Retry offline download')
            expect(status).to_have_text('This world is ready offline.', timeout=15000)
            farm['create'](page, 'Sunflower')
            saved = farm['get_farms'](page)
            page.reload()
            assert worker_info(page)['fingerprint'] == previous.decode()
            prior = False
            helper = context.new_page()
            helper.goto(origin + '/update.html')
            helper.get_by_role('button', name='Update and reopen').tap(timeout=20000)
            expect(helper.get_by_role('status')).to_contain_text('Waiting')
            assert farm['get_farms'](page) == saved
            server.shutdown()
            server.server_close()
            context.set_offline(True)
            before = len(requests)
            page.close()
            page = helper
            page.wait_for_url(origin + '/world/', timeout=15000)
            assert worker_info(page)['fingerprint'] != generation
            page.wait_for_function('() => window.__worldWalk?.()')
            walking['start_opening'](page)
            assert farm['get_farms'](page) == saved
            farm['pick_farm'](page, 'Sunflower')
            for x, y, name in [(312, 312, 'Pick a moonpetal'), (552, 312, 'Pick a moonpetal'), (456, 408, 'Pick an acorn')]:
                farm['reach'](page, x, y, name)
            farm['reach'](page, 360, 408, 'Open the cauldron')
            for action in ('Add a moonpetal', 'Add a moonpetal', 'Add an acorn', 'Fill halfway', 'Pour', 'Stir', 'Close cauldron'):
                farm['tap'](page, action)
            farm['reach'](page, 264, 408, 'Talk to the neighbour')
            farm['tap'](page, 'Offer potion')
            farm['tap'](page, 'Colour 1')
            farm['tap'](page, 'Finish repair')
            expect(page.locator('#visit-status')).to_have_text('Farm saved.')
            farm['reload_farm'](page, 'Sunflower')
            farm['reach'](page, 264, 408, 'Talk to the neighbour')
            expect(page.get_by_role('dialog', name='The barn is mended!')).to_be_visible()
            farm['tap'](page, 'Close request')
            farm['panel'](page)
            expect(page.locator('#offline-message')).to_have_text('This world is ready offline.')
            expect(page.locator('#offline-first')).to_be_hidden()
            assert json.loads(farm['download'](page, 'Save a copy'))['progress']['places']['barn']['state'] == 'mended'
            assert len(requests) == before, requests[before:]
            context.close()
        finally:
            server.shutdown()
    print('Actual world: manifest coverage, panel retry, offline barn repair, reload and backup passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            verify_first_install(browser)
            verify_updates(browser)
            verify_update_link(browser)
            verify_reopen(browser)
            verify_actual_world(browser)
        verify_interruption(pw.chromium, options)


if __name__ == '__main__':
    main()
