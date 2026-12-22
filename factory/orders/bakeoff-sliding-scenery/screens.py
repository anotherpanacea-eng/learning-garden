"""Take six 320 px captures of one build by wrapping the shared journey's fits() check.

    CHROME_PATH=... python3 -I screens.py <build worktree> <out folder>
"""
import os, subprocess, sys
from pathlib import Path
tree, out = (Path(arg).resolve() for arg in sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
# Use the corrected comparison journey even for the first build, which predates it.
journey = 'test/world-sliding-scenery-journey-browser.py'
src = subprocess.check_output(['git', 'show', 'f9d2d7ed91fbbf33bf532924792d8ea364e5e38c:' + journey],
                              cwd=Path(__file__).resolve().parent, text=True)
os.chdir(tree); sys.path.insert(0, str(tree / 'test'))
g = {'__name__': 'journey', '__file__': str(tree / journey)}
exec(compile(src, g['__file__'], 'exec'), g)
orig, n = g['fits'], [0]
def fits(fold):
    orig(fold); n[0] += 1
    fold.screenshot(path=str(out / f'{n[0]:02d}.png'))
g['fits'] = fits
from playwright.sync_api import sync_playwright
farm = g['farm']
with farm['walking']['serve_world']() as server, sync_playwright() as pw:
    with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], executable_path=os.environ['CHROME_PATH']) as b:
        page = b.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=640), device_scale_factor=2)
        g['play'](page, f'http://127.0.0.1:{server.server_port}')
print('shots', n[0])
