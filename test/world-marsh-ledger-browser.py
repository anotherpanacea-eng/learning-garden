"""Unscored investigations from two chapter doors and two project practice tables."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

opening = runpy.run_path(str(Path(__file__).with_name('world-opening-browser.py')))
first, farm, tap = opening['story'], opening['farm'], opening['tap']


def visit(page, stop, chapter):
    tap(page, 'Open valley map')
    tap(page, 'Travel to ' + stop)
    if chapter in ('orchard', 'account'):
        page.locator('#a4-open-' + chapter).tap()
    else:
        page.locator('#a5-open').tap()
        page.locator(f'[data-a5-path="{chapter}"]').tap()
    job = page.locator('dialog[open] .field-study')
    job.locator(':scope > summary').press('Enter')
    job.locator('.study-art').evaluate('pic => pic.decode()')
    return job


def fits(page, job):
    for width, height in [(820, 1180), (568, 320), (320, 568)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert job.evaluate("""j => {
          const d = j.closest('dialog');
          return d.scrollWidth <= d.clientWidth && j.scrollWidth <= j.clientWidth;
        }"""), (width, job.inner_text())
        small = job.locator(':is(button,select,summary):visible').evaluate_all(
            'xs => xs.filter(x => x.offsetWidth < 44 || x.offsetHeight < 44).map(x => x.outerHTML)')
        assert not small, (width, small)


def close(page):
    page.keyboard.press('Escape')
    first['back_to_path'](page)


def compare(page, job):
    run = job.locator('[data-shower-run]')
    note = job.locator('[data-shower-note]')
    reeds = job.locator('[data-cover=reeds]')
    run.tap()
    expect(note).to_contain_text('start')
    reeds.locator('[data-shower-start]').select_option('7')
    expect(note).to_be_empty()
    run.press('Enter')
    expect(note).to_contain_text('single remaining space')
    expect(note).to_be_in_viewport(ratio=1)
    job.locator('[data-shower-short]').uncheck()
    expect(note).to_contain_text('Both spill 5')
    fits(page, job)
    job.locator('[data-shower-test=C]').tap()
    run.tap()
    expect(note).to_contain_text('rain')
    reeds.locator('[data-shower-rain]').select_option('4')
    run.tap()
    expect(note).to_contain_text('spills stayed the same')
    job.locator('.shower-example summary').tap()
    expect(reeds.locator('[data-shower-rain]')).to_have_value('4')


def fair(page, job):
    job.locator('[data-shared=bell]').tap()
    expect(job.locator('[data-out=shared]')).to_contain_text('Only Dot')
    job.locator('[data-shared=geese]').tap()
    dot = job.locator('[data-file=dot]')
    mira = job.locator('[data-file=mira]')
    file = job.locator('[data-act=file]')
    reply = job.locator('[data-out=file]')
    record = job.locator('[data-pick=envelope]')
    dot.select_option('9')
    mira.select_option('9')
    file.tap()
    expect(reply).to_contain_text('every day')
    expect(record).to_be_hidden()
    mira.select_option('open')
    file.press('Enter')
    record.select_option('undated')
    expect(job.locator('[data-out=envelope]')).to_contain_text('no date')
    job.locator('.missing-date-reading').tap()
    expect(mira).to_have_value('open')
    record.select_option('copy')
    expect(job.locator('[data-source=copy]')).to_contain_text('June 9')
    expect(mira).to_be_focused()
    expect(job.locator('[data-step=cause]')).to_be_hidden()
    mira.select_option('9')
    file.tap()
    expect(reply).to_contain_text('two rushes')
    job.locator('[data-ask=date]').tap()
    expect(job.locator('[data-out=cause]')).to_contain_text('why')
    job.locator('[data-ask=dog]').tap()
    expect(job.locator('[data-out=cause]')).to_contain_text('chasing')
    fits(page, job)
    dot.select_option('8')
    expect(reply).to_be_empty()
    expect(job.locator('[data-step=cause]')).to_be_hidden()


def predict(page, job):
    bare = job.locator('[data-cover=bare]')
    reeds = job.locator('[data-cover=reeds]')
    pour = job.locator('[data-shower-pour]')
    bare.locator('[data-shower-spilled]').select_option('5')
    pour.tap()
    expect(job.locator('[data-shower-note]')).to_contain_text('each tray')
    expect(bare.locator('[data-shower-kept]')).to_have_value('1')
    keep = reeds.locator('[data-shower-kept]')
    keep.select_option('6')
    job.locator('.shower-example summary').tap()
    job.locator('[data-shower-cup]').tap()
    job.locator('[data-shower-short]').check()
    expect(keep).to_have_value('6')
    pour.press('Enter')
    expect(reeds.locator('[data-shower-tip]')).to_contain_text('six')
    expect(reeds.locator('[data-shower-actual]')).to_contain_text('5 ran off')
    job.locator('[data-shower-pics]').uncheck()
    expect(job.locator('.shower-well:visible')).to_have_count(0)
    expect(keep).to_have_value('6')
    keep.select_option('1')
    expect(reeds.locator('[data-shower-actual]')).to_be_hidden()
    job.locator('[data-shower-pics]').check()
    pour.tap()
    expect(reeds.locator('[data-shower-actual] [data-drop=spill]')).to_have_count(5)
    expect(job.locator('[data-shower-note]')).to_contain_text('boots')
    fits(page, job)


def investigate(page, job):
    job.locator('[data-earlier="27"]').tap()
    expect(job.locator('[data-out=order]')).to_contain_text('5 years after')
    job.locator('[data-earlier="22"]').press('Enter')
    expect(job.locator('li').first).to_contain_text('Year 22')
    job.locator('[data-claim=timing] [data-mark=backed]').tap()
    job.locator('[data-claim=cause] [data-mark=backed]').tap()
    job.locator('.missing-date-reading').tap()
    expect(job.locator('[data-out=cause]')).to_contain_text('straightened')
    job.locator('[data-claim=cause] [data-mark=check]').tap()
    record = job.locator('[data-pick=record]')
    compare_with = job.locator('[data-pick=compare]')
    answer = job.locator('[data-out=request]')
    record.select_option('rain')
    compare_with.select_option('heights')
    expect(answer).to_contain_text('not heights')
    compare_with.select_option('rain')
    expect(answer).to_contain_text('before and after')
    record.select_option('marks')
    compare_with.select_option('heights')
    expect(answer).to_contain_text('40 cm')
    expect(answer).to_be_in_viewport(ratio=1)
    job.locator('.missing-date-example summary').tap()
    expect(record).to_have_value('marks')
    fits(page, job)


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    # Both project challenges can be the first encounter, even without a farm.
    trays = visit(page, 'Paris archive', 'sponge-again')
    compare(page, trays)
    close(page)
    dispatch = visit(page, 'Paris archive', 'gazette')
    fair(page, dispatch)
    close(page)

    opening['seed'](page, {'0': {'reading': 'original', 'page': True, 'celebrated': True, 'acts': {
        'III': {'started': True, 'ended': True, 'page': True, 'offers': ['seeds', 'market', 'route']},
        'IV': {'started': True, 'page': True}}},
        '1': {'reading': 'original', 'page': True, 'celebrated': True, 'acts': {
            'IV': {'started': True, 'page': True, 'offers': ['account', 'orchard'], 'plan': 'wall', 'ended': True},
            'V': {'started': True, 'page': True}}}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    before = first['records'](page)
    offer = page.locator('#a4-offer')
    rain = visit(page, 'Old marsh', 'orchard')
    predict(page, rain)
    expect(offer).to_be_disabled()
    page.locator('#a4-rain').tap()
    expect(offer).to_be_enabled()
    close(page)

    ledger = visit(page, 'Willowbank', 'account')
    investigate(page, ledger)
    expect(offer).to_be_disabled()
    close(page)
    assert first['records'](page) == before

    # Practice alongside a saved project. Its original controls still work,
    # and advancing the project leaves an open practice draft alone.
    opening['choose'](page)
    farm['pick_farm'](page, 'Bee')
    first['open_story'](page)
    page.locator('#page-act5').tap()
    for path in ('sponge-again', 'gazette'):
        page.locator(f'[data-a5-path={path}]').tap()
        expect(page.locator('#a5-save')).to_have_text('Farm saved.')
        page.locator('#a5-ask').tap()
        table = page.locator('#act-five .field-study')
        table.locator(':scope > summary').tap()
        before = first['records'](page)
        choice = table.locator('[data-file=mira]' if path == 'gazette' else '[data-cover=bare] [data-shower-start]')
        value = 'open' if path == 'gazette' else '2'
        choice.select_option(value)
        expect(page.locator('#a5-made')).to_be_visible()
        assert first['records'](page) == before
        page.locator('#a5-made').tap()
        expect(page.locator('#a5-change-kept')).to_be_visible()
        expect(choice).to_have_value(value)
        page.locator('#a5-back').tap()


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(6000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Marsh and ledger: temporary projects, offline chapters, unchanged offers and farm passed.')
