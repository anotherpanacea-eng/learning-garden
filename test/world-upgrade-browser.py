"""Upgrade farms kept by an earlier release to this build offline, in Chromium and WebKit.

This is the release rehearsal from the 13 December joint record made permanent:
the earlier release installs its offline world and keeps two farms, the new
generation waits behind the open old tab, the device goes offline before that
tab closes, and the new world then opens, walks and plays the second page from
the farms the old code wrote. Set LG_UPGRADE_FROM to rehearse from another
release; LG_UPGRADE_BROWSERS=chromium or webkit runs one engine.
"""
from contextlib import contextmanager
import http.server
import io
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import tarfile
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# The release before the Loft magpie and painted walks (#628/#629).
PRIOR = os.environ.get('LG_UPGRADE_FROM', 'a37581d5c18db56389df42e5fd411d4753cb2466')
loft = runpy.run_path(str(Path(__file__).with_name('world-loft-browser.py')))
first = loft['first']
farm, tap, row, records = first['farm'], first['tap'], first['row'], first['records']
walking = farm['walking']


def fingerprint(worker):
    return re.search(r'"fingerprint": *"([0-9a-f]{64})"', worker).group(1)


@contextmanager
def two_releases():
    """Serve the prior release's dist/ or the working tree's dist/ at one origin."""
    with TemporaryDirectory() as folder:
        archive = subprocess.check_output(['git', 'archive', '--format=tar', PRIOR, 'dist'], cwd=ROOT)
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            tar.extractall(folder, filter='data')
        roots = {'prior': Path(folder) / 'dist', 'current': ROOT / 'dist'}

        class Handler(http.server.SimpleHTTPRequestHandler):
            def __init__(self, request, address, server):
                super().__init__(request, address, server, directory=str(roots[server.release]))

            def end_headers(self):
                # Neither release may be answered from the browser's HTTP cache.
                self.send_header('Cache-Control', 'no-store')
                super().end_headers()

            def log_message(self, *_):
                pass

        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        server.release = 'prior'
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield server, f'http://127.0.0.1:{server.server_port}', {
                name: fingerprint((root / 'world/offline-worker.js').read_text(encoding='utf-8'))
                for name, root in roots.items()}
        finally:
            server.shutdown()
            server.server_close()


def generation(page):
    return page.evaluate('''async () => {
      const channel = new MessageChannel();
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(Error('worker did not reply')), 6000);
        channel.port1.onmessage = event => { clearTimeout(timeout); resolve(event.data); };
        navigator.serviceWorker.controller.postMessage({action:'status'}, [channel.port2]);
      });
    }''')


def keep_with_prior(page, origin):
    """The earlier release installs offline and writes both farms itself."""
    farm['begin'](page, origin)
    farm['explore'](page)
    library = page.evaluate("""() => {
      const text = JSON.stringify({synthetic: 'library notebook kept beside the world'});
      localStorage.setItem('number-garden-v1', text);
      return text;
    }""")
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=25000)
    farm['create'](page, 'Sunflower')
    page.reload()
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    farm['reload_farm'](page, 'Sunflower')
    # The parcel, six tables and the old map: the first page, as the old code saves it.
    first['parcel_first'](page)
    assert row(page)['progress']['story'] == {'parcel': True, 'tables': 6, 'page': True}
    first['close_story'](page)
    return records(page), library


def upgrade_offline(context, old, origin, fingerprints):
    """Update behind the open old tab, go offline, then close it."""
    helper = context.new_page()
    helper.set_default_timeout(20000)
    helper.goto(origin + '/update.html')
    helper.get_by_role('button', name='Update and reopen').tap()
    expect(helper.get_by_role('status')).to_contain_text('Waiting')
    # The waiting generation leaves the old tab's controller and farms alone.
    assert generation(old) == {'ready': True, 'fingerprint': fingerprints['prior']}
    context.set_offline(True)
    old.close()
    helper.wait_for_url(origin + '/world/')
    helper.wait_for_function('() => window.__worldWalk?.()')
    assert generation(helper) == {'ready': True, 'fingerprint': fingerprints['current']}
    return helper


def walk(page):
    walking['start_opening'](page)
    page.wait_for_function("() => document.body.dataset.visit === 'picking'")
    farm['pick_farm'](page, 'Sunflower')
    before = walking['position'](page)
    walking['tap_world'](page, before[0] + 96, before[1])
    walking['wait_for_motion'](page, before)
    page.wait_for_function('() => !window.__worldWalk().routeSteps')


@contextmanager
def first_page_already_kept():
    """offers() begins with the first page; here the prior release already kept it."""
    kept = first['parcel_first']
    first['parcel_first'] = lambda page: None
    try:
        yield
    finally:
        first['parcel_first'] = kept


def rehearse(browser_type, launch):
    with two_releases() as (server, origin, fingerprints), browser_type.launch(**launch) as browser:
        assert fingerprints['prior'] != fingerprints['current'], 'LG_UPGRADE_FROM has the same offline generation'
        context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
        errors = []
        context.on('weberror', lambda event: errors.append(str(event.error)))
        old = context.new_page()
        old.set_default_timeout(20000)
        saved, library = keep_with_prior(old, origin)
        assert sorted(item['picture'] for item in saved) == ['0', '1']
        assert generation(old) == {'ready': True, 'fingerprint': fingerprints['prior']}

        server.release = 'current'
        page = upgrade_offline(context, old, origin, fingerprints)
        server.shutdown()
        walking['start_opening'](page)
        assert farm['get_farms'](page) == saved
        assert page.evaluate("localStorage.getItem('number-garden-v1')") == library
        walk(page)
        assert records(page) == saved

        # Offline from here on: Mira interrupted, the offers, Page 2 and its film,
        # sleep, reload, and the letter and magpie invitation on an imported copy.
        first['open_story'](page)
        with first_page_already_kept():
            kept = loft['offers'](page)
        loft['ending'](page, kept)
        loft['morning'](page, kept)
        bee = next(item for item in saved if item['picture'] == '1')
        assert bee in records(page)
        farm['reload_farm'](page, 'Snail')
        first['open_story'](page)
        page.locator('#page-show').tap()
        expect(page.locator('#loft-invite')).to_contain_text('Bramble’s magpie wants Pip’s part.')
        expect(page.locator('#loft-magpie')).to_be_visible()
        assert generation(page) == {'ready': True, 'fingerprint': fingerprints['current']}
        assert not errors, errors
        context.close()
    print(f'Upgrade ({browser_type.name}): two farms from {PRIOR[:7]} kept through an offline update, walk, '
          'Mira, Page 2, sleep, reload and the imported copy passed.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    engines = os.environ.get('LG_UPGRADE_BROWSERS', 'chromium,webkit').split(',')
    with sync_playwright() as pw:
        if 'chromium' in engines:
            rehearse(pw.chromium, {'args': ['--enable-unsafe-swiftshader'],
                                   **({'executable_path': chrome} if chrome else {'channel': 'chromium'})})
        if 'webkit' in engines:
            rehearse(pw.webkit, {})


if __name__ == '__main__':
    main()
