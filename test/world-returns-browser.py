"""The four optional commissions survive help but never replace a project or a save."""
import os
import re
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

study = runpy.run_path(str(Path(__file__).with_name('world-marsh-ledger-browser.py')))
choices = runpy.run_path(str(Path(__file__).with_name('world-farm-choices-browser.py')))
opening, first, farm, tap = (study[k] for k in ('opening', 'first', 'farm', 'tap'))


def activity(page, name):
    job = page.locator(f'#act-five details[data-return={name}]')
    if not job.evaluate('j => j.open'):
        job.locator(':scope > summary').press('Enter')
    expect(job.locator('[data-check]')).to_be_visible()
    return job


def choose(job, **answers):
    for name, value in answers.items():
        job.locator(f'select[name={name}]').select_option(str(value))


def check(job):
    job.locator('[data-check]').press('Enter')
    result = job.locator('[role=status]')
    expect(result).not_to_be_empty()
    expect(result).to_be_in_viewport(ratio=.98, timeout=1800)
    return result.inner_text()


def draft(job):
    return job.locator('select:visible').evaluate_all('xs => xs.map(x => [x.name, x.value])')


def support(page, job):
    before = draft(job)
    result = job.locator('[role=status]')
    reply = result.inner_text()
    example = job.locator('details.example > summary')
    example.tap()
    expect(job.locator('details.example')).to_have_js_property('open', True)
    example.tap()
    assert draft(job) == before and result.inner_text() == reply
    for option in job.locator('input.extra, input.pictures').all():
        initial = option.is_checked()
        option.set_checked(not initial)
        expect(result).not_to_be_empty()
        assert draft(job) == before
        option.set_checked(initial)
        assert draft(job) == before and result.inner_text() == reply
    study['fits'](page, job)


def cargo(page, job):
    replies = []
    for amount in (4, 6, 5):
        choose(job, extra=amount)
        replies.append(check(job))
    short, spare, least = replies
    # Each receipt lists exchanged baskets, lots, bundles, reserve and remainder.
    assert [re.findall(r'\d+', r)[:5] for r in replies] == [
        ['8', '2', '6', '3', '3'], ['12', '3', '9', '3', '1'], ['12', '3', '9', '3', '0']]
    assert 'short' in short and 'smallest' not in spare and 'smallest' in least, replies
    support(page, job)
    job.locator('[data-next]').tap()
    choose(job, extra=0)
    zero = check(job)
    assert '12 bundles' in zero and 'smallest' in zero, zero


def trays(page, job):
    choose(job, bareStart=7, bareRain=6, reedsStart=7, reedsRain=6, guess='less')
    tie = check(job)
    assert tie.count('5 spilled') == 2 and 'fair tie' in tie, tie
    support(page, job)
    # Both spill five, yet the starting levels and showers differ.
    choose(job, reedsStart=8, reedsRain=5)
    different = check(job)
    assert different.count('5 spilled') == 2 and 'starting water' in different, different
    choose(job, bareStart=2, reedsStart=2, reedsRain=6, guess='same')
    fair = check(job)
    assert '3 spilled' in fair and '0 spilled' in fair, fair
    choose(job, guess='less')
    expect(job.locator('[role=status]')).to_be_empty()
    assert check(job) != fair
    choose(job, bareRain=0, guess='more')
    assert check(job) != different
    choose(job, bareRain=1, reedsRain=1, guess='same')
    assert 'both spill' in check(job)


def headlines(page, job):
    choose(job, source='dot', claim='past')
    wrong_time = check(job)
    choose(job, source='keeper')
    noon = check(job)
    assert 'print' not in wrong_time and 'print' in noon, (wrong_time, noon)
    support(page, job)
    job.locator('[data-next]').tap()
    choose(job, source='hold')
    held = check(job)
    choose(job, source='dot', claim='none')
    evening = check(job)
    assert 'witness' in held and 'print' in evening, (held, evening)


def ledger(page, job):
    for wrong, possible in [('bell', 'cart'), ('cart', 'bell')]:
        conclusion = job.locator('select[name=theory]')
        expect(conclusion).to_be_hidden()
        choose(job, first=wrong)
        job.locator('[data-check]').tap()
        expect(conclusion).to_be_focused()
        expect(conclusion).to_be_in_viewport(ratio=.98)
        choose(job, theory=wrong)
        ruled_out = check(job)
        if possible == 'cart':
            support(page, job)
        choose(job, theory=possible)
        accepted = check(job)
        assert 'possible' not in ruled_out and 'possible' in accepted, (ruled_out, accepted)
        assert wrong in accepted and possible in accepted, accepted
        if possible == 'cart':
            job.locator('[data-next]').tap()


def play(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()
    farm['panel'](page)
    expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=45000)
    tap(page, 'Close grown-up panel')

    # No prerequisite offers or account. Try the detour alongside the earlier study.
    short = study['visit'](page, 'Paris archive', 'sponge-again')
    short.locator('[data-cover=bare] [data-shower-start]').select_option('2')
    job = activity(page, 'trade')
    expect(job.locator('input.extra')).not_to_be_checked()
    expect(job.locator('input.pictures')).to_be_checked()
    choose(job, extra=5)
    check(job)
    expect(short.locator('[data-cover=bare] [data-shower-start]')).to_have_value('2')
    study['close'](page)
    assert not farm['get_farms'](page)

    opening['seed'](page, {'0': {'parcel': True}, '1': {
        'reading': 'short', 'page': True, 'celebrated': True, 'acts': {
            'IV': {'started': True, 'page': True, 'offers': ['account', 'orchard'], 'plan': 'wall', 'ended': True},
            'V': {'started': True, 'page': True}}}})
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Bee')
    expect(page.locator('#mute-world')).to_have_attribute('aria-pressed', 'true')
    other = first['row'](page)
    farm['panel'](page)
    tap(page, choices['settings'])
    choices['select'](page, 'plan')
    tap(page, 'Done')
    tap(page, 'Close grown-up panel')
    first['open_story'](page)
    page.locator('#page-act5').tap()
    for path, pair in [('sponge-again', [('trade', cargo), ('pour', trays)]),
                       ('gazette', [('press', headlines), ('case', ledger)])]:
        project = page.locator(f'[data-a5-path={path}]')
        project.tap()
        page.locator('#a5-ask').tap()
        before = first['records'](page)
        initial = {}
        for name, challenge in pair:
            if path == 'sponge-again':
                expect(page.locator(f'#act-five [data-return={name}]')).to_have_js_property('open', True)
            job = activity(page, name)
            expect(job.locator('input.extra')).not_to_be_checked()
            if path == 'sponge-again':
                expect(job.locator('input.pictures')).not_to_be_checked()
            initial[name] = draft(job)
            challenge(page, job)
            assert first['records'](page) == before

        # The normal project can advance without consuming the open practice.
        answer = draft(job)
        page.locator('#a5-made').tap()
        expect(page.locator('#a5-change-kept')).to_be_visible()
        assert draft(job) == answer
        page.locator('#a5-back').tap()
        project.tap()
        for name, _ in pair:
            job = activity(page, name)
            assert draft(job) == initial[name]
            expect(job.locator('[role=status]')).to_be_empty()
        page.locator('#a5-back').tap()
    assert first['row'](page) == other


if __name__ == '__main__':
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            page = browser.new_page(has_touch=True, reduced_motion='reduce', viewport=dict(width=320, height=568))
            page.set_default_timeout(8000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            play(page, f'http://127.0.0.1:{server.server_port}')
            assert not errors, errors
    print('Four returns: muted offline projects, mixed supports, reversible help and isolated farms passed.')
