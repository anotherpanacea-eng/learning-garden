"""Play Willowbank encounters the way a child with a typical wrong idea would.

Each encounter in world-wrong-player-cases.json lists named mistakes. This
suite makes each mistake in the real game, records the reply the child sees,
and fails when a mistake

- gets no reply,
- gets a reply made only of generic words ("Try again", "Not quite"),
- loses its cue, the fact about that mistake the reply should point at, or
- gets the same reply as another mistake or as the valid move.

It changes nothing in the game. Each encounter runs in its own browser context.
Run one or more encounters by id: python test/world-wrong-player-browser.py jug-flask
Set WRONG_PLAYER_REPORT=path.json to keep every reply for review.
"""
import json
import os
from pathlib import Path
import re
import runpy
import sys

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).parent
CASES = json.loads((HERE / 'world-wrong-player-cases.json').read_text())
plan = runpy.run_path(str(HERE / 'world-plan-ahead-browser.py'))
farm, tap = plan['farm'], plan['tap']
opening = runpy.run_path(str(HERE / 'world-opening-browser.py'))
jug = runpy.run_path(str(HERE / 'world-jug-browser.py'))
market = runpy.run_path(str(HERE / 'world-market-rate-browser.py'))


def norm(text):
    return re.sub(r'\s+', ' ', text or '').strip()


GENERIC = re.compile(r'\b(?:' + '|'.join(re.escape(g) for g in CASES['generic']) + r')\b', re.I)


def generic_only(reply):
    """True when the reply has nothing left once the stock phrases are gone."""
    return not re.search(r'\w', GENERIC.sub(' ', reply))


def words(text):
    return ' '.join(re.findall(r'\w+', text.casefold()))


def reply_text(status):
    # innerText alone also returns the contents of a hidden element.
    return status.inner_text() if status.is_visible() else ''


def start(page, origin):
    farm['begin'](page, origin)
    farm['explore'](page)
    if page.locator('#mute-world').get_attribute('aria-pressed') != 'true':
        page.locator('#mute-world').tap()


def travel(page, stop):
    tap(page, 'Open valley map')
    if page.locator('#valley').get_attribute('data-view') != 'map':
        tap(page, 'Map')
    tap(page, 'Travel to ' + stop)


def fold(page, selector):
    box = page.locator(selector)
    box.locator(':scope > summary').press('Enter')
    return box


def gazette_table(page):
    """Act V Gazette table, open from the archive without a farm."""
    travel(page, 'Paris archive')
    page.locator('#a5-open').tap()
    page.locator('[data-a5-path=gazette]').tap()


# Each driver opens its encounter and returns {case id: function returning the reply}.

def lantern_sailing(page):
    travel(page, 'Paris archive')
    page.locator('#a4-open-gazette').tap()
    table = fold(page, '#lantern-time')

    def edition(key, marks, pick):
        def run():
            table.locator(f'[data-issue={key}]').tap()
            case = table.locator('.lt-edition:visible')
            expect(case).to_have_attribute('data-edition', key)
            case.locator('[data-pick=clue]').press('Enter')
            pressed = case.locator('[data-mark][aria-pressed=true]')
            for _ in range(pressed.count()):
                pressed.first.tap()
            for mark in marks:
                case.locator(f'[data-mark={mark}]').tap()
            case.locator(f'[data-pick={pick}]').press('Enter')
            case.locator('[data-print]').tap()
            return reply_text(case.locator('[role=status]'))
        return run

    return {
        'first-of-day': edition('first', ['bell', 'reed'], 'reed'),
        'ignores-bell': edition('first', ['reed', 'apple'], 'apple'),
        'tie-as-later': edition('stamp', ['bell', 'apple'], 'apple'),
        'names-past-record': edition('late', ['bell', 'apple'], 'apple'),
        'valid': edition('first', ['bell', 'apple'], 'apple'),
    }


def dispatch_headline(page):
    gazette_table(page)
    page.locator('.headline > summary').press('Enter')
    desk = page.locator('.headline')

    def draft(lead, claim):
        def run():
            desk.locator(f'[data-lead="{lead}"]').tap()
            desk.locator(f'[data-claim="{claim}"]').tap()
            desk.get_by_role('button', name='Check my draft').press('Enter')
            return reply_text(desk.get_by_role('status'))
        return run

    return {
        'flips-report': draft('plain', 'none'),
        'adds-no-to-source': draft('keeper', 'none'),
        'unattributed-fact': draft('plain', 'past'),
        'valid': draft('keeper', 'past'),
    }


def missing_date(page):
    gazette_table(page)
    job = page.locator('dialog[open] .field-study')
    job.locator(':scope > summary').press('Enter')
    dot, mira = job.locator('[data-file=dot]'), job.locator('[data-file=mira]')

    def file(day):
        def run():
            dot.select_option('9')
            mira.select_option(day)
            job.locator('[data-act=file]').tap()
            return reply_text(job.locator('[data-out=file]'))
        return run

    def record(kind):
        def run():
            file('open')()
            job.locator('[data-pick=envelope]').select_option(kind)
            return reply_text(job.locator('[data-out=envelope]'))
        return run

    def ask(question):
        def run():
            record('copy')()
            file('9')()
            job.locator(f'[data-ask={question}]').tap()
            return reply_text(job.locator('[data-out=cause]'))
        return run

    return {
        'shared-detail-dates': file('9'),
        'another-undated': record('undated'),
        'other-writer-date': record('dot'),
        'date-means-cause': ask('date'),
        'valid': file('9'),  # Mira's dry copy, seen in the step before, now dates her page
    }


def cast_count(page):
    gazette_table(page)
    cast = fold(page, '#crate-cast')
    cast.locator('[data-file-card=usher]').select_option('finish')
    cast.locator('[data-file-card=list]').select_option('start')
    cast.locator('[data-first-check]').tap()
    cast.locator('[data-third-card] summary').tap()

    def pair(a, b):
        def run():
            pressed = cast.locator('[data-pair-card][aria-pressed=true]')
            for _ in range(pressed.count()):
                pressed.first.tap()
            cast.locator(f'[data-pair-card={a}]').tap()
            cast.locator(f'[data-pair-card={b}]').tap()
            return reply_text(cast.locator('[data-pair-note]'))
        return run

    def ask():
        cast.locator('[data-ask=hall]').tap()
        return reply_text(cast.locator('.crate-next [role=status]'))

    return {
        'matching-numbers-agree': pair('usher', 'list'),
        'ticket-count': ask,
        'valid': pair('artist', 'usher'),
    }


def farm_at_act_six(page):
    plan['seed'](page, 'Sunflower', 'pictures')
    farm['reload_farm'](page, 'Sunflower')


def missing_costume(page):
    travel(page, 'Willowbank')
    page.locator('#loft-open').tap()
    box = fold(page, '#costume-rack')

    def rack(job, places):
        box.locator(f'[data-job={job}]').tap()
        body = box.locator(f'[data-rack={job}]')
        for i, place in enumerate(places):
            body.locator(f'[data-photo="{i}"]').press('Enter')
            body.locator(f'[data-place="{place}"]').press('Enter')
        return body

    def wrong_slot():
        box.locator('[data-job=one]').tap()
        body = box.locator('[data-rack=one]')
        body.locator('[data-photo="0"]').press('Enter')
        body.locator('[data-place="0"]').tap()  # photo 0 belongs in place 2
        return reply_text(body.locator('[role=status]'))

    def occupied():
        body = rack('two', [3, 2, 0, 1, 5, 2])
        body.locator('[data-place="1"]').tap()
        return reply_text(body.locator('[role=status]'))

    def torn():
        body = rack('torn', [4, 0, 2, 3, 1])
        body.locator('[data-place="5"]').tap()
        body.locator('[data-decision=take]').tap()
        return reply_text(body.locator('[role=status]'))

    def cross():
        body = box.locator('[data-rack=torn]')
        body.locator('[data-decision=cross]').tap()
        return reply_text(body.locator('[role=status]'))

    return {'wrong-slot': wrong_slot, 'duplicate-counts': occupied,
            'photo-fixes-bow': torn, 'valid': cross}


def ribbon_cut(page):
    market['ferry'](page)
    market['visit'](page)
    market['place'](page, 1)
    box = fold(page, '#ribbon-cut')
    case = box.locator('[data-cut]:visible')

    def cut(a, b, size):
        def run():
            for key, value in [('left', a), ('right', b), ('size', size)]:
                case.locator(f'[name={key}]').select_option(str(value))
            case.locator('.rc-check').press('Enter')
            return reply_text(case.locator('[role=status]'))
        return run

    return {'reversed-ratio': cut(3, 2, 3), 'two-to-one': cut(2, 1, 5), 'right-share-short': cut(2, 3, 2),
            'right-share-long': cut(2, 3, 4), 'valid': cut(2, 3, 3)}


def new_farm(page):
    farm['panel'](page)
    farm['create'](page, 'Sunflower')


def ember_supper(page):
    travel(page, 'Willowbank')
    tap(page, 'Serve Ember')
    spots = page.locator('#counter-spots button')
    for count in (2, 3):  # two free tables, both two each, bring Ember's order
        tap(page, 'Scoop two')
        for i in range(count):
            spots.nth(i).tap()
        tap(page, 'Ring')
        expect(page.locator('#counter-reply')).to_have_attribute('data-result', 'served')
        if count == 2:
            tap(page, 'Next')
    page.locator('#ember-order-open').tap()
    get = page.locator
    pile, plates = get('#ember-order-pile'), get('#ember-order-plates button')
    add, remove = get('#ember-order-add'), get('#ember-order-remove')

    def move(source, target, times=1):
        for _ in range(times):
            source.tap()
            target.tap()

    def ring():
        get('#ember-order-ring').tap()
        return reply_text(get('#ember-order-reply[role=status]'))

    def leaves_pile():
        move(pile, plates.nth(0), 2)
        return ring()

    def each_as_plates():
        move(pile, plates.nth(0))
        add.tap()
        move(pile, plates.nth(1), 3)
        return ring()

    def unequal():
        move(plates.nth(0), plates.nth(1))
        return ring()

    def valid():
        remove.tap()
        add.tap()
        add.tap()
        move(pile, plates.nth(1), 2)
        move(pile, plates.nth(2), 2)
        reply = ring()
        get('#ember-order-next').tap()
        expect(get('#ember-order-card')).to_have_text('Two guests. How many each?')
        return reply

    def plates_as_each():
        add.tap()
        add.tap()
        for i in range(3):
            move(pile, plates.nth(i), 2)
        return ring()

    # Card A ("Two each") then card B ("Two guests"), in the game's own order.
    return {'leaves-pile': leaves_pile, 'each-as-plates': each_as_plates, 'unequal-plates': unequal,
            'valid': valid, 'plates-as-each': plates_as_each}


def pip_jug(page):
    farm['reach'](page, 264, 408, 'Talk to the neighbor')
    page.locator('#pip-jug').tap()

    def settings(value):
        page.locator('#jug-settings').tap()  # a key sent while the jug is still taking focus can be lost
        editor = page.locator('#play-preferences[open]')
        editor.locator(f'input[value="{value}"]').press('Space')
        editor.get_by_role('button', name='Done').press('Enter')
        expect(editor).to_be_hidden()

    return settings


def jug_flask(page):
    settings = pip_jug(page)
    settings('plan')

    def flask(label):
        def run():
            tap(page, label)
            page.locator('#jug-try').press('Enter')
            return reply_text(page.locator('#jug-proof'))
        return run

    return {'jug-alone': flask('Just the jug'), 'biggest-flask': flask('100 mL'),
            'too-small-flask': flask('25 mL'), 'valid': flask('50 mL')}


def jug_compare(page):
    settings = pip_jug(page)
    settings('work')

    def say(answer):
        def run():
            jug['guess'](page, answer).press('Space')
            page.locator('#jug-vs-pour').press('Enter')
            return reply_text(page.locator('#jug-status'))
        return run

    return {'more-marks-higher': say('higher'), 'fewer-marks-lower': say('lower'), 'valid': say('level')}


def farm_in_act_four(page):
    opening['seed'](page, {'0': {'reading': 'original', 'page': True, 'celebrated': True, 'acts': {
        'III': {'started': True, 'ended': True, 'page': True, 'offers': ['seeds', 'market', 'route']},
        'IV': {'started': True, 'page': True}}}})
    farm['reload_farm'](page, 'Sunflower')


def marsh_ledger(page):
    travel(page, 'Willowbank')
    page.locator('#a4-open-account').tap()
    job = page.locator('dialog[open] .field-study')
    job.locator(':scope > summary').press('Enter')

    def order():
        job.locator('[data-earlier="27"]').tap()
        return reply_text(job.locator('[data-out=order]'))

    def cause():
        job.locator('[data-earlier="22"]').press('Enter')
        job.locator('[data-claim=timing] [data-mark=backed]').tap()
        job.locator('[data-claim=cause] [data-mark=backed]').tap()
        return reply_text(job.locator('[data-out=cause]'))

    def request(record, compare):
        def run():
            job.locator('[data-claim=cause] [data-mark=check]').tap()
            job.locator('[data-pick=record]').select_option(record)
            job.locator('[data-pick=compare]').select_option(compare)
            return reply_text(job.locator('[data-out=request]'))
        return run

    return {'bigger-year-first': order, 'after-means-because': cause,
            'rain-for-heights': request('rain', 'heights'), 'orchard-for-water': request('harvest', 'heights'),
            'valid': request('rain', 'rain')}


ENCOUNTERS = {
    'lantern-sailing': (None, lantern_sailing),
    'dispatch-headline': (None, dispatch_headline),
    'missing-date': (None, missing_date),
    'cast-count': (None, cast_count),
    'missing-costume': (farm_at_act_six, missing_costume),
    'ribbon-cut': (farm_at_act_six, ribbon_cut),
    'ember-supper': (new_farm, ember_supper),
    'jug-flask': (new_farm, jug_flask),
    'jug-compare': (new_farm, jug_compare),
    'marsh-ledger': (farm_in_act_four, marsh_ledger),
}


def play(browser, origin, encounter):
    context = browser.new_context(service_workers='block', has_touch=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    page = context.new_page()
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    try:
        start(page, origin)
        seed, driver = ENCOUNTERS[encounter['id']]
        if seed:
            seed(page)
        moves = driver(page)
        expected = {case['id'] for case in encounter['mistakes']} | {'valid'}
        assert set(moves) == expected, (sorted(moves), sorted(expected))
        replies = {}
        for case, move in moves.items():  # the driver's order: some moves build on the last
            replies[case] = norm(move())
        assert not errors, errors
        return replies
    finally:
        context.close()


def judge(encounter, replies):
    problems = []
    seen = {}
    for case in encounter['mistakes'] + [dict(encounter['valid'], id='valid')]:
        reply = replies.get(case['id'], '')
        label = encounter['id'] + '/' + case['id']
        if not reply:
            problems.append(f'{label}: no reply')
            continue
        if case['id'] != 'valid' and generic_only(reply):
            problems.append(f'{label}: generic reply {reply!r}')
        key = words(reply)
        if f" {words(case['cue'])} " not in f' {key} ':
            problems.append(f'{label}: reply lost its cue {case["cue"]!r}: {reply!r}')
        # Each wrong prediction has its own reason. Check who said what too.
        if 'prediction' in case and f" you said {case['prediction']} " not in f' {key} ':
            problems.append(f'{label}: reply lost the prediction {case["prediction"]!r}: {reply!r}')
        if key in seen:
            problems.append(f'{label}: same reply as {seen[key]}: {reply!r}')
        seen.setdefault(key, case['id'])
    return problems


def judge_self_check():
    # Both jug replies make sense and differ, even when attached to the wrong prediction.
    jug_case = next(e for e in CASES['encounters'] if e['id'] == 'jug-compare')
    guesses = {'more-marks-higher': 'You said higher. Baker has more marks, but each one is smaller.',
               'fewer-marks-lower': 'You said lower. A quarter is small, but Baker has two.', 'valid': 'Just as you said.'}
    assert not judge(jug_case, guesses)
    higher, lower = 'more-marks-higher', 'fewer-marks-lower'
    guesses[higher], guesses[lower] = guesses[lower], guesses[higher]
    # A swap loses both the prediction and the guess-specific cue on each side.
    assert len(judge(jug_case, guesses)) == 4

    # The judge itself must catch each failure it promises to catch.
    sample = {'id': 'x', 'mistakes': [{'id': 'a', 'cue': 'bell'}, {'id': 'b', 'cue': 'bell'}], 'valid': {'cue': 'ok'}}
    assert judge(sample, {'a': 'Mark bell!', 'b': 'The bell rang at noon.', 'valid': 'ok, printed'}) == []
    assert judge(sample, {'a': 'Ring the doorbell.', 'b': 'The bell rang.', 'valid': 'ok'})
    for replies, word in [({'a': '', 'b': 'The bell rang.', 'valid': 'ok'}, 'no reply'),
                          ({'a': 'Not quite! Try again.', 'b': 'The bell rang.', 'valid': 'ok'}, 'generic'),
                          ({'a': 'Look at the boats instead.', 'b': 'The bell rang.', 'valid': 'ok'}, 'cue'),
                          ({'a': 'The bell rang.', 'b': 'The bell  rang!', 'valid': 'ok'}, 'same reply')]:
        replies = {k: norm(v) for k, v in replies.items()}
        assert any(word in p for p in judge(sample, replies)), (word, judge(sample, replies))


def main(only):
    judge_self_check()
    chosen = [e for e in CASES['encounters'] if not only or e['id'] in only]
    missing = [e['id'] for e in chosen if e['id'] not in ENCOUNTERS]
    assert not missing, f'no driver for {missing}'
    assert len(chosen) == len(only) or not only, f'unknown encounter in {only}'
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    report, problems = {}, []
    with farm['walking']['serve_world']() as server, sync_playwright() as pw:
        with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
            origin = f'http://127.0.0.1:{server.server_port}'
            for encounter in chosen:
                try:
                    replies = play(browser, origin, encounter)
                except Exception as error:  # report every encounter, then fail
                    problems.append(f'{encounter["id"]}: could not play: {str(error).splitlines()[0]}')
                    continue
                report[encounter['id']] = replies
                problems += judge(encounter, replies)
                for case, reply in replies.items():
                    print(f'{encounter["id"]:18} {case:22} {reply}')
    if os.environ.get('WRONG_PLAYER_REPORT'):
        Path(os.environ['WRONG_PLAYER_REPORT']).write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    assert not problems, '\n'.join(problems)
    mistakes = sum(len(e['mistakes']) for e in chosen)
    print(f'Wrong player: {mistakes} typical mistakes in {len(chosen)} encounters each got a specific, different reply.')


if __name__ == '__main__':
    main(sys.argv[1:])
