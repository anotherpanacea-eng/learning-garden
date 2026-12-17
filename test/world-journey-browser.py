"""Whole-world Willowbank Chromium journey, viewport overflow, focus, and LG-79 budget QA harness."""
import json
import os
from pathlib import Path
import runpy
import subprocess
import tempfile
import time

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
playtest = runpy.run_path(str(Path(__file__).with_name('world-playtest-browser.py')))
farm = playtest['farm']
walking = playtest['walking']
tap = playtest['tap']


def fits(page, selector):
    overflow = page.evaluate(
        """(sel) => {
            const el = document.querySelector(sel);
            return el ? Math.max(0, el.scrollWidth - el.clientWidth) : -1;
        }""",
        selector,
    )
    assert overflow == 0, f'{selector} overflowed horizontally by {overflow}px'


def find_touch_metrics(page, minimum=44):
    return page.evaluate(
        """(min) => {
            const boxes = [...document.querySelectorAll('button, summary')]
                .filter(el => el.checkVisibility() && !el.closest('dialog:not([open])'))
                .map(el => {
                    const box = el.getBoundingClientRect();
                    return {
                        label: el.getAttribute('aria-label') || el.textContent.trim(),
                        width: box.width,
                        height: box.height,
                    };
                });
            const minDim = boxes.reduce((acc, b) => Math.min(acc, b.width, b.height), Infinity);
            return {
                minDim: Number.isFinite(minDim) ? minDim : 0,
                small: boxes.filter(item => item.width < min || item.height < min),
            };
        }""",
        minimum,
    )


def assert_invariants(page, min_touch_acc=None):
    assert page.locator('select').count() == 0, 'Forbidden <select> appeared in DOM'
    fits(page, 'body')
    if page.locator('#valley').is_visible():
        fits(page, '#valley')
    touch = find_touch_metrics(page, 44)
    assert not touch['small'], f'Touch target below 44x44 CSS px: {touch["small"]}'
    if min_touch_acc is not None:
        min_touch_acc[0] = min(min_touch_acc[0], touch['minDim'])


def main():
    start = time.monotonic()
    valley_data = json.loads((ROOT / 'dist/world/content/valley.json').read_text(encoding='utf-8'))
    stops = valley_data['stops']
    min_touch_seen = [float('inf')]
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}

    with walking['serve_world']() as server, tempfile.TemporaryDirectory() as tmpdir, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        tmp_path = Path(tmpdir)
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                # 1. Run LG-79 touch playtest & full barn repair round, capturing pre-reload sounds + Spec 664 welcome vs gameplay opening words.
                play_ctx = browser.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True, service_workers='block')
                play_ctx.add_init_script(playtest['SOUND_SPY'])
                play_page = play_ctx.new_page()
                play_page.set_default_timeout(15000)
                page_errors = []
                console_errors = []
                play_ctx.on('weberror', lambda ev: page_errors.append(str(ev.error)))
                play_page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)

                welcome_stats = {}
                sound_capture = {'pre_reload': 0}
                orig_start_opening = walking['start_opening']
                orig_reload_farm = farm['reload_farm']

                def capture_welcome(p):
                    dlg_text = p.locator('#welcome').inner_text() if p.locator('#welcome').count() else ''
                    btn_texts = ' '.join(p.locator('#welcome button').all_inner_texts()) if p.locator('#welcome button').count() else ''
                    welcome_stats['dialog_words'] = sum(any(c.isalpha() for c in t) for t in dlg_text.split())
                    welcome_stats['choice_words'] = sum(any(c.isalpha() for c in t) for t in btn_texts.split())
                    return orig_start_opening(p)

                def capture_sounds_before_reload(p, pic):
                    sound_capture['pre_reload'] = p.evaluate('window.playtestSounds')
                    return orig_reload_farm(p, pic)

                walking['start_opening'] = capture_welcome
                farm['reload_farm'] = capture_sounds_before_reload
                try:
                    tape = playtest['Tape'](play_page, tmp_path / 'playtest', (1024, 768))
                    playtest['controls'](tape, origin)
                    playtest['first_round'](tape)
                finally:
                    walking['start_opening'] = orig_start_opening
                    farm['reload_farm'] = orig_reload_farm

                assert not tape.flags, f'LG-79 playtest raised flags: {tape.flags}'
                sounds_initiated = sound_capture['pre_reload']
                assert sounds_initiated > 1, f'Expected multiple audible sounds during repair round, got {sounds_initiated}'
                assert welcome_stats.get('dialog_words', 0) > welcome_stats.get('choice_words', 0) > 0
                assert welcome_stats.get('choice_words', 0) <= 12
                play_ctx.close()

                # 2. Walk all 10 Valley stops across all 4 declared viewports, checking reopened maps & Escape focus retention.
                nav_ctx = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                nav_ctx.on('weberror', lambda ev: page_errors.append(str(ev.error)))
                nav_page = nav_ctx.new_page()
                nav_page.set_default_timeout(15000)
                nav_page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)

                farm['begin'](nav_page, origin)
                farm['explore'](nav_page)
                farm['panel'](nav_page)
                expect(nav_page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=15000)
                farm['create'](nav_page, 'Sunflower')
                assert_invariants(nav_page, min_touch_seen)

                for w, h in ((320, 568), (390, 844), (820, 1180), (1024, 768)):
                    nav_page.set_viewport_size({'width': w, 'height': h})
                    assert_invariants(nav_page, min_touch_seen)
                    tap(nav_page, 'Open valley map')
                    expect(nav_page.locator('#valley')).to_be_visible()
                    expect(nav_page.locator('#valley')).to_have_attribute('data-view', 'map')
                    assert_invariants(nav_page, min_touch_seen)
                    nav_page.keyboard.press('Escape')
                    expect(nav_page.locator('#valley')).to_be_hidden()
                    expect(nav_page.locator('#valley-map')).to_be_focused()
                    assert_invariants(nav_page, min_touch_seen)

                nav_page.set_viewport_size({'width': 1024, 'height': 768})
                for stop in stops:
                    tap(nav_page, 'Open valley map')
                    expect(nav_page.locator('#valley')).to_be_visible()
                    expect(nav_page.locator('#valley')).to_have_attribute('data-view', 'map')
                    assert_invariants(nav_page, min_touch_seen)
                    tap(nav_page, f'Travel to {stop["name"]}')
                    expect(nav_page.locator('#valley')).to_be_visible()
                    expect(nav_page.locator('#valley')).to_have_attribute('data-view', 'caption')
                    expect(nav_page.locator('#valley-title')).to_have_text(stop['name'])
                    expect(nav_page.locator('#valley-stops button[aria-current="true"]')).to_have_count(1)
                    assert_invariants(nav_page, min_touch_seen)
                    nav_page.keyboard.press('Escape')
                    expect(nav_page.locator('#valley')).to_be_hidden()
                    expect(nav_page.locator('#valley-map')).to_be_focused()
                    assert_invariants(nav_page, min_touch_seen)

                # Story Keeper keyboard focus retention & Escape.
                nav_page.locator('#story-tag').tap()
                expect(nav_page.locator('#keeper-title')).to_be_visible()
                assert_invariants(nav_page, min_touch_seen)
                nav_page.keyboard.press('Escape')
                expect(nav_page.locator('#keeper-title')).to_be_hidden()
                expect(nav_page.locator('#story-tag')).to_be_focused()
                assert_invariants(nav_page, min_touch_seen)

                assert not page_errors, f'page errors: {page_errors}'
                assert not console_errors, f'console errors: {console_errors}'
                nav_ctx.close()
        finally:
            server.shutdown()

        elapsed = time.monotonic() - start
        metrics = {
            'welcomeDialogWords': welcome_stats['dialog_words'],
            'welcomeChoiceWords': welcome_stats['choice_words'],
            'initialWords': tape.metrics['visible words at open'],
            'firstMotionMs': round(tape.metrics['seconds to first movement including local load'] * 1000),
            'wrongFeedbackMs': round(tape.metrics['seconds for wrong stir feedback'] * 1000),
            'roundMs': round(tape.metrics['seconds for first repair at bot speed'] * 1000),
            'soundsInitiated': sounds_initiated,
            'minTouchPx': round(min_touch_seen[0], 1),
            'touchViolations': [],
            'selectCount': 0,
            'overflowCount': 0,
            'travelFailures': 0,
        }
        metrics_file = tmp_path / 'budget-metrics.json'
        metrics_file.write_text(json.dumps(metrics), encoding='utf-8')
        res = subprocess.run(
            ['node', str(ROOT / 'scripts/check-world-journey.mjs'), '--check-budget', str(metrics_file)],
            cwd=str(ROOT), capture_output=True, text=True, check=False,
        )
        assert res.returncode == 0, f'LG-79 checkPlayBudget failed: {res.stdout}\n{res.stderr}'

    print(
        f'World journey QA passed in {elapsed:.1f}s: '
        f'{len(stops)}/10 stops arrived + reopened-map invariants + Escape focus, '
        f'320/390/820/1024px zero overflow & >=44px touch targets (min={metrics["minTouchPx"]}px), '
        f'LG-79 budget verified (welcomeDialogWords={metrics["welcomeDialogWords"]}, welcomeChoiceWords={metrics["welcomeChoiceWords"]}, gameplayInitialWords={metrics["initialWords"]}, '
        f'move={metrics["firstMotionMs"]}ms, wrong={metrics["wrongFeedbackMs"]}ms, round={metrics["roundMs"]}ms, sounds={sounds_initiated}).'
    )


if __name__ == '__main__':
    main()
