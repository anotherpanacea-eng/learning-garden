"""Find a show earned on an earlier release after an update, in Chromium and WebKit.

The 13 December release rehearsal made permanent. One origin and one browser
profile serve two real builds: the earlier release installs its offline world,
keeps two farms and earns Page 1, two offers and the first show on Sunflower.
The updater waits behind the open game tab, the server stops, then the tab closes
and the new worker reopens the world offline. Sunflower keeps its offers, the magpie plays both
bows without writing the farm, Page 2, the letter, sleep and reload follow, and
an imported copy still finds the magpie. Bee never changes.

LG_UPGRADE_FROM names another earlier release; LG_UPGRADE_BROWSERS=chromium or
webkit runs one engine. CHROME_PATH works as in the other suites; WebKit needs
`python -m playwright install webkit` once. WebKit here is Playwright's build,
not physical Safari.
"""
from contextlib import contextmanager
import http.server
import io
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
    """The earlier release installs offline, keeps two farms and earns the first show."""
    farm['begin'](page, origin)
    farm['explore'](page)
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=25000)
    farm['create'](page, 'Sunflower')
    page.reload()
    farm['explore'](page)
    farm['panel'](page)
    farm['create'](page, 'Bee')
    farm['reload_farm'](page, 'Sunflower')
    # Page 1 (parcel, six tables, the old map), two other offers and the first show.
    # The prior release predates today's supper directions and feedback.
    # Use Fill all plates here. The current first-page journey checks manual service.
    first['parcel_first'](page, manual_first_table=False)
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    page.locator('#page-garden').tap()
    page.locator('#garden-plans [data-plan=both]').tap()
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    page.locator('#page-show').tap()
    tap(page, 'Stage')
    page.locator('#loft-share').tap()
    page.locator('#loft-close').tap()
    kept = row(page)['progress']['story']
    assert kept == {'parcel': True, 'tables': 6, 'page': True, 'market': True, 'garden': 'both', 'show': True}, kept
    first['close_story'](page)
    saved = records(page)
    assert sorted(item['picture'] for item in saved) == ['0', '1']
    return saved, kept


def update(context, old, origin, fingerprints, server, browser_type):
    """Wait behind the open game tab, close it, and reopen under the new worker."""
    helper = context.new_page()
    helper.set_default_timeout(20000)
    helper.goto(origin + '/update.html')
    helper.get_by_role('button', name='Update and reopen').tap()
    expect(helper.get_by_role('status')).to_contain_text('Waiting')
    assert helper.evaluate("""async () => {
      const registration = await navigator.serviceWorker.getRegistration('/world/');
      return !!registration.waiting && !!registration.active;
    }""")
    assert generation(old) == {'ready': True, 'fingerprint': fingerprints['prior']}
    go_offline(context, server, browser_type)
    old.close()
    helper.wait_for_url(origin + '/world/')
    helper.wait_for_function('() => window.__worldWalk?.()')
    assert generation(helper) == {'ready': True, 'fingerprint': fingerprints['current']}
    return helper


def go_offline(context, server, browser_type):
    """Lose the network for good: the server stops, and Chromium also reports offline.

    Playwright's WebKit offline switch fails page fetches before the service
    worker sees them, so the cached film would look missing there. A stopped
    server is the same loss for the worker in both engines.
    """
    server.shutdown()
    server.server_close()
    if browser_type.name == 'chromium':
        context.set_offline(True)


def webkit_ending(page, kept):
    """Require the cached film even where WebKit cannot play MP4 blob URLs."""
    page.locator('#page-celebrate').press('Enter')
    expect(page.locator('#celebration')).to_contain_text('I already unpacked')
    kept['celebrated'] = True
    assert row(page)['progress']['story'] == kept
    before = records(page)
    page.locator('[data-town-watch]').tap()
    expect(page.locator('[data-town-play]')).to_be_enabled()
    video = page.locator('#celebration video')
    assert video.evaluate("v => v.src.startsWith('blob:')")
    size = video.evaluate("async v => (await (await fetch(v.src)).blob()).size")
    assert size == (ROOT / 'dist/assets/town-film-take2.mp4').stat().st_size, size
    page.wait_for_function("""() => {
      const v = document.querySelector('#celebration video');
      return v.error || (!v.paused && v.currentTime > 0);
    }""")
    error = video.evaluate('v => v.error?.code')
    if error is not None:
        assert error == 4, error  # MEDIA_ERR_SRC_NOT_SUPPORTED
        expect(page.locator('[data-town-status]')).to_contain_text('read its transcript and continue the story')
        print('WebKit retrieved the offline film but needed the transcript.')
    else:
        print('WebKit played the offline film.')
    page.locator('[data-town-hide]').tap()
    expect(video).to_have_js_property('paused', True)
    page.locator('[data-town-transcript] summary').tap()
    expect(page.locator('[data-town-transcript] li')).to_have_count(8)
    page.locator('#celebration-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    page.locator('#celebration-letter').tap()
    for line in ['Nuria', 'Upstream asked first', 'Act III · Go upstream with Nuria’s letter.']:
        expect(page.locator('#celebration')).to_contain_text(line)
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_be_hidden()
    assert records(page) == before
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()
    kept['birthday'] = True
    assert row(page)['progress']['story'] == kept
    first['close_story'](page)


def rehearse(browser_type, launch):
    with two_releases() as (server, origin, fingerprints), browser_type.launch(**launch) as browser:
        assert fingerprints['prior'] != fingerprints['current'], 'LG_UPGRADE_FROM has the same offline generation'
        context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
        errors = []
        context.on('weberror', lambda event: errors.append(str(event.error)))
        old = context.new_page()
        old.set_default_timeout(20000)
        saved, kept = keep_with_prior(old, origin)
        bee = next(item for item in saved if item['picture'] == '1')

        server.release = 'current'
        page = update(context, old, origin, fingerprints, server, browser_type)
        walking['start_opening'](page)
        assert farm['get_farms'](page) == saved
        farm['pick_farm'](page, 'Sunflower')
        assert row(page)['progress']['story'] == kept
        first['open_story'](page)
        page.locator('#page-show').tap()
        expect(page.locator('#loft-invite')).to_contain_text('Bramble’s magpie wants Pip’s part.')
        page.locator('#loft-close').tap()
        # Both bows in every order; playing never writes the farm.
        loft['magpie'](page, kept)
        assert records(page) == saved
        # Celebrate, Page 2 and the letter, the fourth offer, sleep, reload, copy and import as Snail.
        if browser_type.name == 'webkit':
            webkit_ending(page, kept)
        else:
            loft['ending'](page, kept)
        loft['morning'](page, kept)
        farm['reload_farm'](page, 'Snail')
        assert row(page, '2')['progress']['story'] == kept
        first['open_story'](page)
        page.locator('#page-show').tap()
        expect(page.locator('#loft-invite')).to_contain_text('Bramble’s magpie wants Pip’s part.')
        expect(page.locator('#loft-magpie')).to_be_visible()
        page.locator('#loft-close').tap()
        assert bee in records(page)
        assert generation(page) == {'ready': True, 'fingerprint': fingerprints['current']}
        assert not errors, errors
        context.close()
    print(f'Story upgrade ({browser_type.name}): {PRIOR[:7]} kept Page 1, two offers and the show on Sunflower; '
          'the new worker reopened it offline with the magpie, Page 2, sleep, reload and an imported copy; Bee unchanged.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    engines = {name.strip() for name in os.environ.get('LG_UPGRADE_BROWSERS', 'chromium,webkit').split(',')}
    if not engines <= {'chromium', 'webkit'}:
        raise SystemExit('LG_UPGRADE_BROWSERS must list chromium, webkit or both')
    with sync_playwright() as pw:
        if 'chromium' in engines:
            rehearse(pw.chromium, {'args': ['--enable-unsafe-swiftshader'],
                                   **({'executable_path': chrome} if chrome else {'channel': 'chromium'})})
        if 'webkit' in engines:
            rehearse(pw.webkit, {})


if __name__ == '__main__':
    main()
