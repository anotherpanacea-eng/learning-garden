"""Library header: the "Return to the world" link fits the first row.

Since the Library became the place every visit lands, the link is always
shown. It must be a 44px touch target and must not push the header onto an
extra row (which moved Watts Desk and Word Room controls off the first screen).
"""
import functools
import http.server
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Tablet and phone sizes, plus the in-between widths where the link once
# wrapped onto its own row (744 iPad mini portrait, 600, 520).
SIZES = [(1024, 768), (941, 1024), (820, 1000), (768, 1024), (744, 1024), (700, 900),
         (620, 900), (600, 900), (550, 900), (520, 900), (480, 900), (470, 900), (390, 844), (320, 900)]


def ok(value, message):
    assert value, message


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=str(ROOT/'dist'))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


MEASURE = '''()=>{const h=document.querySelector('header'),l=document.getElementById('return-to-world'),r=l.getBoundingClientRect();
const out={header:h.getBoundingClientRect().height,link:[r.left,r.top,r.width,r.height],overflow:document.documentElement.scrollWidth-innerWidth};
l.hidden=true;out.without=h.getBoundingClientRect().height;l.hidden=false;return out}'''


def main():
    server = serve()
    base = f'http://127.0.0.1:{server.server_port}/library.html'
    options = {'headless': True}
    if os.environ.get('CHROME_PATH'):
        options['executable_path'] = os.environ['CHROME_PATH']
    checks = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**options)
        for width, height in SIZES:
            context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, reduced_motion='reduce')
            page = context.new_page()
            page.goto(base+'#mill/energy')
            page.locator('[data-energy-root]').wait_for()
            page.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
            link = page.get_by_role('link', name='Return to the world')
            link.wait_for()
            ok(link.get_attribute('href') == '/world/', 'link still goes to the world')
            m = page.evaluate(MEASURE)
            label = f'{width}x{height}: {m}'
            ok(m['link'][2] >= 44 and m['link'][3] >= 44, 'return link is a 44px touch target '+label)
            ok(m['link'][0] >= 0 and m['link'][0]+m['link'][2] <= width, 'return link inside the screen '+label)
            ok(m['overflow'] <= 0, 'header causes no sideways scroll '+label)
            ok(m['header'] <= m['without']+0.5, 'return link adds no header row '+label)
            # Longer saved labels used to push the link onto a separate tablet row.
            page.evaluate("""() => {
                document.querySelector('.companion-link span').textContent = 'With Rowan';
                document.querySelector('.explorer-chip span:nth-child(3)').textContent = 'Fern, lavender feather';
            }""")
            m = page.evaluate(MEASURE)
            ok(m['header'] <= m['without']+0.5 and m['overflow'] <= 0,
               f'long labels with return link at {width}x{height}: {m}')
            ok(page.locator('.explorer-chip span:nth-child(3)').evaluate(
                'el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight'),
                f'explorer name fits at {width}x{height}')
            checks += 6
            context.close()
        browser.close()
    server.shutdown()
    print(f'Library header browser: {checks} checks passed at {len(SIZES)} sizes.')


if __name__ == '__main__':
    main()
