"""Opening artwork and Start, including the read-only replay and older arrivals."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('world-farm-browser.py')))
walking = farm['walking']


def opening(page, url):
    page.goto(url)
    dialog = page.get_by_role('dialog', name='After the Storm')
    expect(dialog).to_be_visible()
    start = dialog.get_by_role('button', name='Start a farm', exact=True)
    expect(start).to_be_focused()
    expect(start).to_be_in_viewport(ratio=.99)
    expect(dialog.get_by_role('button', name='Just explore')).to_be_in_viewport(ratio=.99)
    expect(start).to_have_accessible_description('Only farms save your progress.')
    assert dialog.evaluate('d => d.scrollWidth <= d.clientWidth')
    assert farm['get_farms'](page) == []
    return start


def readable(page, selectors):
    # Compare the text to the solid paper behind it, including the film captions.
    def luminance(rgb):
        def linear(c):
            v = c / 255
            return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
        return sum(w * linear(c) for w, c in zip((.2126, .7152, .0722), rgb))

    image, paper, inks = page.locator('#welcome').evaluate("""(d, selectors) => {
        const rgb = color => color.match(/\\d+/g).map(Number);
        return [getComputedStyle(d).backgroundImage, rgb(getComputedStyle(d).backgroundColor),
                selectors.map(s => rgb(getComputedStyle(d.querySelector(s)).color))];
    }""", selectors)
    assert image == "none" and len(paper) == 3, (image, paper)
    for selector, ink in zip(selectors, inks):
        lo, hi = sorted((luminance(paper), luminance(ink)))
        assert (hi + .05) / (lo + .05) >= 4.5, (selector, ink, paper)


def film(page):
    readable(page, ['#welcome-title', '#welcome-story', '#welcome-play strong', '#welcome-tip', '#welcome-save'])
    watch = page.locator('#watch-storm')
    expect(watch).to_contain_text('1:08')
    watch.tap()
    play = page.locator('[data-storm=toggle]')
    expect(play).to_be_visible()
    expect(play).to_have_text('Pause')
    video = page.locator('.storm-stage video')
    expect(video).to_be_in_viewport(ratio=.99)
    expect(page.locator('#storm-shelter')).to_be_in_viewport(ratio=.99)
    expect(page.locator('#storm-shelter')).to_contain_text('30 minutes after the last thunder')
    assert abs(video.evaluate('v => v.duration') - 68) < .05
    assert video.evaluate('v => v.muted && v.playsInline')
    if page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
        assert 'arrival-stills' in video.evaluate("v => getComputedStyle(v.parentNode, '::after').backgroundImage")

    expect(page.locator('[data-storm=sound]')).to_be_in_viewport(ratio=.99)
    assert page.locator('#welcome').evaluate('d => d.scrollWidth <= d.clientWidth')
    expect(page.locator('[data-storm=sound]')).to_have_text('Turn sound on')
    expect(page.locator('#storm-back')).to_be_in_viewport(ratio=.99)
    expect(page.locator('#storm-line')).to_contain_text('island floods')
    page.wait_for_function("document.querySelector('[data-storm=prog]').style.width !== ''")
    play.tap()
    expect(play).to_have_text('Play')
    readable(page, ['#storm-heading', '#storm-line', 'summary', 'details p'])
    clock = page.locator('[data-storm=prog]')
    held = clock.get_attribute('style')
    page.wait_for_timeout(150)
    assert clock.get_attribute('style') == held
    line = page.locator('#storm-line')
    for t, text, count in [(36.2, 'Flash!', 0), (36.7, 'Less than a second', 0),
                           (40.6, 'One', 1), (41.6, 'Two!', 2), (43.2, 'Dot counts again', 0),
                           (44.1, 'One', 1), (45.2, 'Two', 2), (46.1, 'Three!', 3),
                           (51, 'may be farther off', 0), (55, 'Who knows?', 0), (58, 'next morning', 0), (66, 'still tied up', 0)]:
        video.evaluate('(v, t) => { v.currentTime = t }', t)
        expect(line).to_contain_text(text)
        expect(line.locator('b')).to_have_count(count)
        expect(line).to_be_in_viewport(ratio=.99)
        expect(page.locator('#storm-back')).to_be_in_viewport(ratio=.99)
        assert page.locator('#welcome').evaluate('d => d.scrollWidth <= d.clientWidth')
    video.evaluate('v => { v.currentTime = 67.8 }')
    play.tap()
    expect(play).to_have_text('Replay')
    play.tap()
    expect(line).to_contain_text('island floods')
    expect(play).to_have_text('Pause')
    page.locator('#welcome summary').tap()
    expect(play).to_have_text('Play')
    transcript = page.locator('#welcome details')
    expect(transcript).to_contain_text('snail')
    expect(transcript).to_contain_text('A pot is only for this story')
    expect(transcript).to_contain_text('The next morning')
    expect(transcript).not_to_contain_text('storm is moving away')
    page.keyboard.press('Escape')
    expect(watch).to_be_focused()
    expect(page.locator('.storm-screen')).to_have_count(0)


def offline_film(browser, url):
    page = browser.new_page(has_touch=True, viewport={'width': 820, 'height': 1180})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    opening(page, url).tap()
    page.get_by_role('button', name='Choose Sunflower').tap()
    page.get_by_role('button', name='Create farm').tap()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=20000)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = farm['get_farms'](page)
    page.locator('#header-buttons summary').click()
    page.locator('#replay-welcome').click()
    film(page)
    page.locator('#watch-storm').tap()
    page.locator('[data-storm=sound]').tap()
    expect(page.locator('[data-storm=sound]')).to_have_text('Turn sound off')
    page.locator('#storm-back').tap()
    page.get_by_role('button', name='Back to the valley').tap()
    assert farm['get_farms'](page) == before
    assert not errors, errors
    page.close()


def library_film(browser, origin):
    page = browser.new_page()
    page.set_default_timeout(8000)
    page.goto(origin + '/storm-intro.html?embedded=1&autoplay=1')
    expect(page.locator('.back')).to_be_hidden()
    expect(page.locator('#start')).to_be_hidden()
    page.wait_for_function('window.film?.duration === 46 && document.querySelector("#prog").style.width')
    page.locator('#toggle').click()
    expect(page.locator('#toggle')).to_have_text('Play')
    page.close()


def check(browser, url):
    page = browser.new_page(has_touch=True, viewport={'width': 320, 'height': 480}, service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(10000)
    opening(page, url)
    canvas = page.locator('#welcome canvas')
    sample = 'c => c.toDataURL()'
    first = canvas.evaluate(sample)
    page.wait_for_timeout(250)
    assert first != canvas.evaluate(sample)
    expect(page.locator('#welcome-play')).to_contain_text('Keeper of the Ways')
    film(page)
    page.keyboard.press('Escape')
    expect(page.locator('#guide-line')).to_contain_text('barn')
    expect(page.locator('#welcome')).to_be_hidden()
    assert not farm['get_farms'](page)

    page.set_viewport_size({'width': 480, 'height': 320})
    page.emulate_media(reduced_motion='reduce', color_scheme='dark')
    start = opening(page, url)
    still = canvas.evaluate(sample)
    page.wait_for_timeout(200)
    assert still == canvas.evaluate(sample)
    film(page)
    start.tap()
    page.get_by_role('button', name='Choose Sunflower').tap()
    assert not farm['get_farms'](page)
    page.keyboard.press('Escape')
    expect(page.locator('#story-tag')).to_be_visible()
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    page.set_viewport_size({'width': 1024, 'height': 768})
    start = opening(page, url)
    start.press('Enter')
    page.get_by_role('button', name='Choose Sunflower').tap()
    page.get_by_role('button', name='Create farm').tap()
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    saved = farm['get_farms'](page)
    page.reload()
    expect(page.locator('#farm-picker')).to_be_visible()
    expect(page.locator('#welcome')).to_be_hidden()
    farm['pick_farm'](page, 'Sunflower')
    page.locator('#header-buttons summary').click()
    page.locator('#replay-welcome').click()
    expect(page.locator('#welcome')).to_be_visible()
    before = walking['position'](page)
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Enter')
    expect(page.locator('#welcome')).to_be_hidden()
    assert walking['position'](page) == before
    assert farm['get_farms'](page) == saved
    assert not errors, errors
    page.close()

    missing = browser.new_page(has_touch=True, service_workers='block')
    missing.route('**/arrival-storm.mp4', lambda r: r.abort())
    opening(missing, url)
    missing.locator('#watch-storm').tap()
    expect(missing.locator('#storm-line')).to_contain_text('couldn’t open')
    expect(missing.locator('.storm-controls')).to_be_hidden()
    expect(missing.locator('#welcome details p')).to_be_visible()
    missing.locator('#storm-back').tap()
    missing.locator('#welcome-explore').tap()
    assert not farm['get_farms'](missing)
    missing.close()

    old = browser.new_page(service_workers='block')
    old.add_init_script("localStorage.setItem('lg-world-prototype-v1', '{}')")
    old.goto(url)
    expect(old.locator('body')).to_have_attribute('data-visit', 'playing')
    expect(old.locator('#welcome')).to_be_hidden()
    old.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                origin = f'http://127.0.0.1:{server.server_port}'
                check(browser, origin + '/world/')
                library_film(browser, origin)
                offline_film(browser, origin + '/world/')
        finally:
            server.shutdown()
    print('Welcome: storm film, captions, Library, offline replay, motion, small screens, Start, Escape, replay, farm picker and legacy town passed.')


if __name__ == '__main__':
    main()
