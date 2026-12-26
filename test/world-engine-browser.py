"""Chromium touch and save-isolation checks for the engine walking candidate."""
import http.server
import math
import os
from pathlib import Path
import subprocess
from threading import Thread
import time
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Serve the old world and engine on the same origin without changing either tree.
PROTOTYPE = 'cd07e5c36cbfcd66b33d7f8ad037f85dd0279558'
WORLD_SAVE = 'lg-world-prototype-v1'
SAVED_TOWN = '{"school":"fire","repaired":{"barn":{"colour":2}},"bag":{"petal":3},"future":{"keep":true}}'


def start_opening(page):
    page.wait_for_function('() => document.body.dataset.visit')
    if page.evaluate('() => document.body.dataset.visit') == 'welcoming':
        page.locator('#welcome-explore').click()


def explore(page):
    start_opening(page)
    if page.evaluate('() => document.body.dataset.visit') == 'picking':
        page.get_by_role('button', name='Just explore', exact=True).tap()
    page.wait_for_function("() => document.body.dataset.visit === 'playing'")


def serve_world():
    assets = {
        '/world/' + name: subprocess.check_output(['git', 'show', f'{PROTOTYPE}:dist/world/{name}'], cwd=ROOT)
        for name in ('index.html', 'core.mjs', 'world.mjs')
    }
    assets['/world/'] = assets['/world/index.html']

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT / 'dist'), **kwargs)

        def do_GET(self):
            path = urlsplit(self.path).path
            if self.server.prototype and path in assets:
                data = assets[path]
                self.send_response(200)
                self.send_header('Content-Type', 'text/javascript' if path.endswith('.mjs') else 'text/html')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                super().do_GET()

        def log_message(self, *_):
            pass

    class Server(http.server.ThreadingHTTPServer):
        def __exit__(self, *_):
            # Stop the polling thread before closing its socket. Closing first
            # makes Windows raise WinError 10038 in serve_forever at teardown.
            self.shutdown()
            self.worker.join()
            self.server_close()

    server = Server(('127.0.0.1', 0), Handler)
    server.prototype = False
    server.worker = Thread(target=server.serve_forever, daemon=True)
    server.worker.start()
    return server


def start_visit(page):
    page.wait_for_function('() => window.__worldWalk?.()')
    explore(page)


def state(page):
    return page.evaluate('window.__worldWalk()')


def position(page):
    return tuple(state(page)['hero'].values())


def wait_for_position(page, x, y):
    page.wait_for_function('([x,y]) => {const s = window.__worldWalk(); return !s.routeSteps && '
                           'Math.hypot(s.hero.x-x,s.hero.y-y) < 1}', arg=[x, y])


def wait_for_motion(page, origin):
    page.wait_for_function('([x,y]) => {const {hero}=window.__worldWalk(); return Math.hypot(hero.x-x,hero.y-y)>8}',
                           arg=origin)


def assert_still(page):
    before = position(page)
    page.wait_for_timeout(180)
    assert math.dist(before, position(page)) < 1, (before, position(page))


def in_view(camera, x, y, margin):
    return (camera['x'] + margin < x < camera['x'] + camera['width'] - margin and
            camera['y'] + margin < y < camera['y'] + camera['height'] - margin)


def tap_world(page, x, y):
    # The camera shows the world closer on large screens, so a far target may be
    # off screen. Walk toward it the way a player would: tap the edge of the
    # view in its direction until it is visible.
    for _ in range(12):
        camera = state(page)['camera']
        if in_view(camera, x, y, 4):
            break
        hx, hy = position(page)
        reach = min(camera['width'], camera['height']) / 2 - 90
        distance = math.dist((hx, hy), (x, y))
        for turn in (0, .5, -.5, 1, -1):
            angle = math.atan2(y - hy, x - hx) + turn
            step_x, step_y = hx + math.cos(angle) * min(reach, distance), hy + math.sin(angle) * min(reach, distance)
            tap_visible(page, step_x, step_y)
            page.wait_for_timeout(60)
            if state(page)['routeSteps'] or page.locator('#walk-message').text_content() != 'Can’t walk there.':
                break
        page.wait_for_function('() => !window.__worldWalk().routeSteps')
    tap_visible(page, x, y)


def tap_visible(page, x, y):
    camera = state(page)['camera']
    canvas = page.locator('#game canvas').bounding_box()
    local_x, local_y = (x - camera['x']) * canvas['width'] / camera['width'], (y - camera['y']) * canvas['height'] / camera['height']
    assert 0 < local_x < canvas['width'] and 0 < local_y < canvas['height'], (x, y, camera)
    hit = page.evaluate('([x, y]) => document.elementFromPoint(x, y)?.tagName', [canvas['x'] + local_x, canvas['y'] + local_y])
    assert hit == 'CANVAS', ('a control covers this map point', x, y, hit)
    page.touchscreen.tap(canvas['x'] + local_x, canvas['y'] + local_y)


def thumb_center(page):
    box = page.locator('#thumbstick').bounding_box()
    assert box['width'] >= 44 and box['height'] >= 44
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def touch(cdp, stage, *points):
    cdp.send('Input.dispatchTouchEvent', {'type': stage,
             'touchPoints': [{'x': x, 'y': y, 'id': identifier} for identifier, x, y in points]})


def recover_touch(browser, origin):
    # A browser gesture can take the contacts away from the walking surface.
    page = browser.new_page(viewport={'width': 820, 'height': 1180}, is_mobile=True,
                            has_touch=True, service_workers='block')
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(origin + '/world/')
    start_visit(page)
    cdp = page.context.new_cdp_session(page)
    x, y = thumb_center(page)
    before = position(page)
    touch(cdp, 'touchStart', (0, x + 24, y))
    wait_for_motion(page, before)
    # Release the real browser capture, but hide the end notifications from the game.
    page.evaluate("""() => {
      window.missingEnd = new AbortController();
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        window.addEventListener(type, e => e.stopImmediatePropagation(),
          {capture: true, signal: missingEnd.signal});
      }
    }""")
    touch(cdp, 'touchCancel')
    page.evaluate('missingEnd.abort()')
    page.wait_for_function("() => !document.querySelector('#knob').style.transform")
    assert_still(page)
    before = position(page)
    touch(cdp, 'touchStart', (0, x - 24, y))
    wait_for_motion(page, before)
    touch(cdp, 'touchEnd')
    assert position(page)[0] < before[0], 'fresh touch did not steer'
    assert_still(page)

    # Lifting two fingers must not turn the first contact into a walk.
    touch(cdp, 'touchStart', (0, 520, 580))
    touch(cdp, 'touchStart', (0, 520, 580), (1, 300, 580))
    touch(cdp, 'touchMove', (0, 520, 580), (1, 200, 580))
    touch(cdp, 'touchEnd')
    assert_still(page)
    assert page.evaluate('visualViewport.scale') == 1

    # Pinching on a reading panel is allowed. If the viewport does zoom
    # during a press, let the player zoom out even over the game.
    def allows_gesture(selector):
        return page.locator(selector).evaluate("""el => el.dispatchEvent(
          new Event('gesturestart', {bubbles: true, cancelable: true}))""")

    assert allows_gesture('#header-buttons details p')
    assert allows_gesture('#grown-up-panel')
    assert not allows_gesture('#field-actions')
    before = position(page)
    touch(cdp, 'touchStart', (0, x + 24, y))
    wait_for_motion(page, before)
    cdp.send('Emulation.setPageScaleFactor', {'pageScaleFactor': 1.5})
    page.wait_for_function("() => !document.querySelector('#knob').style.transform")
    assert_still(page)
    touch(cdp, 'touchEnd')
    assert allows_gesture('#game canvas')
    assert page.locator('#game canvas').evaluate("el => getComputedStyle(el).touchAction !== 'none'")
    cdp.send('Emulation.setPageScaleFactor', {'pageScaleFactor': 1})
    page.wait_for_function("() => getComputedStyle(document.querySelector('#game canvas')).touchAction === 'none'")
    tap_visible(page, 360, 360)
    wait_for_position(page, 360, 360)
    assert not errors, errors
    page.context.close()
    print('Tablet: lost release, two fingers, zoom recovery and fresh controls passed.')


def walk_landscape(page, context, origin, server):
    url = origin + '/world/'
    server.prototype = True
    page.goto(url)
    page.evaluate('([key, data]) => { localStorage.setItem(key,data); localStorage.setItem("number-garden-v1:explorer-1", "{fixture}"); }',
                  [WORLD_SAVE, SAVED_TOWN])
    page.reload()
    page.wait_for_function('() => window.__world?.town.repaired.barn?.colour === 2')
    keys = page.evaluate('() => Object.entries(localStorage).sort()')
    server.prototype = False

    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: requests.append(request.url))
    began = time.monotonic()
    page.reload()
    start_visit(page)
    assert state(page)['renderer'] == 2, state(page)
    assert position(page) == (216, 360)
    # Beyond the guide line, the first screen stays nearly wordless.
    expect(page.locator('#guide-line')).to_contain_text('barn')
    tokens = page.locator('body').inner_text().split()
    assert sum(any(c.isalpha() for c in token) for token in tokens) <= 12, tokens
    assert len(tokens) - len(page.locator('#guide').inner_text().split()) <= 12
    assert page.locator('select').count() == 0
    cdp = context.new_cdp_session(page)
    cx, cy = thumb_center(page)
    touch(cdp, 'touchStart', (0, cx, cy))
    touch(cdp, 'touchMove', (0, cx + 27, cy))
    wait_for_motion(page, (216, 360))
    assert time.monotonic() - began < 5
    touch(cdp, 'touchEnd')
    assert_still(page)

    tap_world(page, 840, 360)
    page.wait_for_function('() => window.__worldWalk().routeSteps > 1')
    page.evaluate('''() => {
      window.dispatchEvent(new Event('resize'));
      visualViewport.dispatchEvent(new Event('resize'));
    }''')
    wait_for_position(page, 840, 360)
    assert state(page)['camera']['x'] > 0
    tap_world(page, 888, 648)
    wait_for_position(page, 888, 648)
    tap_world(page, 888, 936)
    expect(page.locator('#walk-message')).to_have_text('Can’t walk there.', timeout=1000)
    assert_still(page)

    tap_world(page, 552, 432)
    page.wait_for_function('() => window.__worldWalk().routeSteps > 1')
    touch(cdp, 'touchStart', (0, cx + 23, cy))
    assert state(page)['routeSteps'] == 0, state(page)
    touch(cdp, 'touchStart', (0, cx + 23, cy), (1, cx - 12, cy - 16))
    before = position(page)
    touch(cdp, 'touchMove', (0, cx + 26, cy), (1, cx - 29, cy - 25))
    wait_for_motion(page, before)
    assert position(page)[0] > before[0], 'second finger took over the stick'
    touch(cdp, 'touchCancel')
    assert_still(page)
    assert page.locator('#knob').evaluate('knob => knob.style.transform') == ''

    canvas = page.locator('#game canvas').bounding_box()
    x, y = canvas['width'] * .55, canvas['y'] + canvas['height'] * .4
    touch(cdp, 'touchStart', (0, x, y))
    touch(cdp, 'touchMove', (0, x + 42, y + 27))
    touch(cdp, 'touchEnd')
    assert_still(page)

    cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
    before = position(page)
    thumb_x, thumb_y = thumb_center(page)
    touch(cdp, 'touchStart', (0, x, y))
    before = position(page)
    touch(cdp, 'touchStart', (0, x, y), (1, thumb_x + 25, thumb_y))
    wait_for_motion(page, before)
    assert position(page)[0] > before[0], 'resting map finger blocked the stick'
    touch(cdp, 'touchCancel')
    assert_still(page)

    before = position(page)
    page.keyboard.down('ArrowLeft')
    wait_for_motion(page, before)
    other = context.new_page()
    other_cdp = context.new_cdp_session(other)
    other_cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
    other.bring_to_front()
    page.wait_for_function('() => !document.hasFocus()', polling=50)
    other.keyboard.up('ArrowLeft')
    page.bring_to_front()
    page.wait_for_function('() => document.hasFocus()', polling=50)
    assert_still(page)
    other.close()

    tap_world(page, 552, 432)
    page.wait_for_function('() => window.__worldWalk().routeSteps > 1')
    page.set_viewport_size({'width': 820, 'height': 1180})
    page.wait_for_function('''() => {
        const {camera, routeSteps} = window.__worldWalk();
        const canvas = document.querySelector('#game canvas').getBoundingClientRect();
        return canvas.width === 820 && canvas.height === 1180 && Math.abs(camera.width / camera.height - 820 / 1180) < 1e-3 && !routeSteps;
    }''')
    assert math.dist(position(page), (552, 432)) > 1, 'the old route finished instead of stopping'
    assert_still(page)
    # The hero may still be inside the original shore tile after the interruption.
    tap_world(page, 840, 360)
    wait_for_position(page, 840, 360)
    page.reload()
    start_visit(page)
    assert position(page) == (216, 360)
    assert page.evaluate('() => Object.entries(localStorage).sort()') == keys
    assert page.evaluate('async () => (await navigator.serviceWorker.getRegistrations()).length') == 0
    assert all(urlsplit(url.removeprefix('blob:')).netloc == urlsplit(origin).netloc for url in requests), requests
    assert not errors, errors

    server.prototype = True
    page.reload()
    page.wait_for_function('() => window.__world?.town.repaired.barn?.colour === 2')
    assert page.evaluate('(key) => localStorage.getItem(key)', WORLD_SAVE) == SAVED_TOWN
    server.prototype = False
    for route in ('/', '/play/', '/#cafe'):
        assert page.goto(origin + route).ok, route
        if route == '/#cafe':
            expect(page.locator('main')).to_contain_text('Café')
    print('WebGL landscape: gesture, route, collision, interruption, and save preservation passed.')


def interrupted_import(browser, origin):
    # Exercise an interrupted module graph before Phaser creates the first canvas.
    for persistent in (False, True):
        page = browser.new_page(service_workers='block', has_touch=True)
        page.set_default_timeout(15000)
        attempts = []

        def interrupt(route):
            attempts.append(route.request.url)
            if persistent or len(attempts) == 1:
                route.abort('aborted')
            else:
                route.continue_()

        path = '**/world/act-six-rain.mjs'
        page.route(path, interrupt)
        page.goto(origin + '/world/')
        if persistent:
            expect(page.locator('#retry')).to_be_visible()
            page.unroute(path)
            page.locator('#retry').tap()
        page.wait_for_function('() => window.__worldWalk?.()')
        expect(page.locator('#game canvas')).to_have_count(1)
        expect(page.locator('#retry')).to_be_hidden()
        assert len(attempts) == 2, attempts
        page.close()


def walk_small_portrait(browser, origin):
    page = browser.new_page(viewport={'width': 390, 'height': 650}, service_workers='block', has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(6000)
    url = origin + '/world/'
    page.route('**/maps/farm-tiles.png', lambda route: route.abort())
    page.goto(url)
    expect(page.locator('#load-message')).to_have_text('The path didn’t open.')
    page.unroute('**/maps/farm-tiles.png')
    page.get_by_role('button', name='Try again').tap()
    start_visit(page)
    assert state(page)['renderer'] == 1, state(page)
    canvas = page.locator('#game canvas').bounding_box()
    stick = page.locator('#thumbstick').bounding_box()
    # The controls float over a full-screen map: thumbstick bottom-left.
    assert canvas['width'] == 390 and canvas['height'] == 650
    assert stick['x'] < 195 and stick['y'] + stick['height'] <= 650
    cdp = page.context.new_cdp_session(page)
    cx, cy = thumb_center(page)
    start = position(page)
    touch(cdp, 'touchStart', (0, cx + 23, cy))
    wait_for_motion(page, start)
    touch(cdp, 'touchEnd')
    assert_still(page)
    tap_world(page, 360, 360)
    wait_for_position(page, 360, 360)
    # With the barn straight north and off screen, the edge arrow stays below the guide line.
    tap_world(page, 264, 936)
    wait_for_position(page, 264, 936)
    page.wait_for_function('() => window.__worldWalk().pointer')
    walk = state(page)
    canvas = page.locator('#game canvas').bounding_box()
    arrow_top = canvas['y'] + (walk['pointer']['y'] - 16 - walk['camera']['y']) * canvas['height'] / walk['camera']['height']
    guide = page.locator('#guide').bounding_box()
    assert walk['pointer']['y'] - walk['camera']['y'] < walk['camera']['height'] / 3 and abs(walk['pointer']['x'] - 264) < 20, walk
    assert arrow_top > guide['y'] + guide['height'], (arrow_top, guide)

    # The painted margin is behind the path. It lets the walker reach the
    # north edge without disappearing into the guide or walking off the map.
    for label in ('Open valley map', 'Travel to North woods', 'Back to the path'):
        page.get_by_role('button', name=label, exact=True).tap()
    assert_still(page)
    tap_visible(page, 1848, 24)
    wait_for_position(page, 1848, 24)
    assert_still(page)
    view = state(page)['camera']
    hat = canvas['y'] + (24 - 65 - view['y']) * canvas['height'] / view['height']
    assert hat > guide['y'] + guide['height'], (hat, guide)
    tap_visible(page, 1848, -38)
    expect(page.locator('#walk-message')).to_have_text('Can’t walk there.', timeout=1000)
    assert_still(page)
    assert position(page) == (1848, 24)
    print('Canvas small portrait: retry, controls, touch, tap arrival and the northern boundary passed.')


def main():
    with serve_world() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        chrome = os.environ.get('CHROME_PATH')
        options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                recover_touch(browser, origin)
                context = browser.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block', has_touch=True)
                page = context.new_page()
                page.set_default_timeout(7000)
                walk_landscape(page, context, origin, server)
            with pw.chromium.launch(args=['--disable-webgl'], **options) as browser:
                interrupted_import(browser, origin)
                walk_small_portrait(browser, origin)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
