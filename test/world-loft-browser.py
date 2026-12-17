"""Reach the second page in play, keep it overnight and carry it to another farm offline."""
import hashlib
from itertools import permutations
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

first = runpy.run_path(str(Path(__file__).with_name('world-first-page-browser.py')))
farm, tap, row = first['farm'], first['tap'], first['row']


def fits(page, selector):
    panel = page.locator(selector)
    expect(panel).to_be_visible()
    assert panel.evaluate('p => p.scrollWidth <= p.clientWidth + 1'), selector


def offers(page):
    first['parcel_first'](page)
    kept = row(page)['progress']['story']
    # Even an empty dish can be offered. Changing a view is not an offer.
    page.locator('#page-market').tap()
    page.locator('#market-share').tap()
    page.locator('#market-close').tap()
    page.locator('#page-garden').tap()
    page.locator('#garden-plans [data-plan=both]').tap()
    assert row(page)['progress']['story'] == {**kept, 'market': True}
    page.locator('#garden-share').tap()
    page.locator('#garden-close').tap()
    kept.update(market=True, garden='both')
    assert row(page)['progress']['story'] == kept
    assert page.locator('#page-celebrate:visible:enabled').count() == 0

    page.locator('#page-show').tap()
    tap(page, 'Audience')
    expect(page.locator('#loft [data-plan-id="2"]')).to_have_attribute('aria-pressed', 'true')
    tap(page, 'Drinks')
    for _ in range(5):
        tap(page, 'Add a cup')
    expect(page.locator('#loft-tray')).to_contain_text('5 cups. Six seats.')
    late_pair(page, kept=False)
    page.locator('#loft-leave').tap()
    for _ in range(2):
        tap(page, 'Take one back')
    expect(page.locator('#loft-card')).to_be_visible()
    expect(page.locator('#loft-tray')).to_contain_text('3 cups. Six seats.')
    page.locator('#loft-close').tap()
    assert row(page)['progress']['story'] == kept
    assert page.locator('#page-celebrate:visible:enabled').count() == 0
    page.locator('#page-show').tap()
    tap(page, 'Stage')
    mira(page)
    assert row(page)['progress']['story'] == kept
    # No rehearsal or spoken line is required to offer this draft. The magpie
    # waits for a return; the invitation says so.
    page.locator('#loft-share').tap()
    kept['show'] = True
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#loft-play')).to_be_focused()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    expect(page.locator('#loft-invite')).to_contain_text('Come back and see who wants Pip’s part.')
    # Spec 687 check strip preserves half-swaps, goal cards, and whole-farm equality across Mira exits.
    expect(page.locator('#loft-goal-toggle')).to_be_visible()
    page.locator('#loft-goal-toggle').tap()
    expect(page.locator('#loft-goal-toggle')).to_have_attribute('aria-expanded', 'true')
    page.locator('#loft-goals [data-goal-id="hat-before-bow"]').tap()
    expect(page.locator('#loft-goals [data-goal-id="hat-before-bow"]')).to_have_attribute('aria-pressed', 'true')
    cues_before = page.locator('#loft-cues button').all_inner_texts()
    expect(page.locator('#loft-cues button').nth(1)).to_have_attribute('aria-pressed', 'true')
    page.locator('#loft-demo').tap()
    page.locator('#loft-skip').tap()
    expect(page.locator('#loft-cues button')).to_have_text(cues_before)
    expect(page.locator('#loft-cues button').nth(1)).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-goals [data-goal-id="hat-before-bow"]')).to_have_attribute('aria-pressed', 'true')
    assert row(page)['progress']['story'] == kept
    tap(page, 'Tickets')
    tap(page, 'Stage')
    expect(page.locator('#loft-magpie')).to_be_hidden()
    expect(page.locator('#loft-goals [data-goal-id="hat-before-bow"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#loft-close').tap()
    expect(page.locator('#page-show')).to_be_focused()
    expect(page.locator('#page-celebrate')).to_be_enabled()
    # Closing and reopening the Loft is already a return.
    page.locator('#page-show').tap()
    expect(page.locator('#loft-invite')).to_have_text(
        '“Your show’s on the bill,” says Dot. “Bramble’s magpie wants Pip’s part. Where should it bow?”')
    expect(page.locator('#loft-magpie')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#page-show')).to_be_focused()
    first['close_story'](page)
    page.context.set_offline(True)
    farm['reload_farm'](page, 'Sunflower')
    first['open_story'](page)
    assert row(page)['progress']['story'] == kept
    expect(page.locator('#page-ledger')).to_be_hidden()
    magpie(page, kept)
    return kept


MIRA = ['Mira’s rehearsal. A deep bow. The lamp glows. Splash! “A boat for a duck!” Pip says “Too soon!”',
        'Mira checks her order. “The bow came before the joke. I’ll move it last.”',
        'Mira tries again. The lamp glows. Splash! “A boat for a duck!” A deep bow. Pip laughs.']


def mira(page):
    """Mira's example never touches a deliberately odd draft, whenever it is left."""
    cues = page.locator('#loft-cues button')
    expect(cues).to_have_count(3)
    original = cues.all_inner_texts()
    lines = page.locator('#loft-lines button')
    # Bow first, the last line and a swap left half made.
    cues.first.tap()
    cues.last.tap()
    lines.last.tap()
    cues.nth(1).tap()
    draft = cues.all_inner_texts()
    assert draft != original and draft[0].endswith('Bow'), draft

    def unchanged():
        expect(cues).to_have_text(draft)
        expect(cues.nth(1)).to_have_attribute('aria-pressed', 'true')
        expect(lines.last).to_have_attribute('aria-pressed', 'true')

    demo, step = page.locator('#loft-demo'), page.locator('#loft-next')
    caption = page.locator('#loft-caption')
    demo.press('Enter')
    expect(step).to_be_focused()
    for i, words in enumerate(MIRA):
        expect(caption).to_have_text(words)
        expect(step).to_have_text('Done' if i == 2 else 'Next')
        # No timer moves her on: the caption waits for the player.
        page.wait_for_timeout(2500)
        expect(caption).to_have_text(words)
        unchanged()
        step.press('Enter')
    expect(caption).to_have_text('Your cues are just as you left them.')
    expect(demo).to_be_focused()
    expect(step).to_be_hidden()
    unchanged()
    for left in range(3):
        demo.tap()
        for _ in range(left):
            step.tap()
        expect(caption).to_have_text(MIRA[left])
        page.locator('#loft-skip').tap()
        expect(demo).to_be_focused()
        unchanged()


def ml(page):
    return [page.locator('#loft-cloud-ml').inner_text(), page.locator('#loft-star-ml').inner_text()]


def scoop(page, kind, times, delta='1'):
    for _ in range(times):
        page.locator(f'#loft [data-scoop={kind}][data-delta="{delta}"]').tap()


def bun_dish(page):
    return page.locator('#loft-bun-total').inner_text()


def bakers_change(page, kept):
    """Spec 674: Pip checks the baker's change on his own dish, writing nothing."""
    opener, strip = page.locator('#loft-bun'), page.locator('#loft-buns')
    reply, ticket = page.locator('#loft-bun-reply'), page.locator('#loft-dish')
    ticket_before = ticket.inner_text()
    expect(opener).to_be_visible()
    opener.press('Enter')
    expect(strip).to_be_visible()
    expect(page.locator('#loft-buns-title')).to_be_focused()
    fits(page, '#loft')
    for marker in ('#loft-apple', '#loft-bun-pin'):
        expect(page.locator(marker)).to_be_visible() if kept else expect(page.locator(marker)).to_be_hidden()
    expect(page.locator('#loft-buns-words')).to_contain_text('back from the market' if kept else 'counting crumbs')
    # Each opening starts one penny short; Another bun cycles exact, over, short.
    expect(page.locator('#loft-bun-total')).to_have_text('3 coins, 3¢ in the dish.')
    check = page.locator('#loft-bun-check')
    check.tap()
    expect(reply).to_be_in_viewport(ratio=.98)
    expect(reply).to_have_text('6¢ and 3¢ make only 9¢. Pip needs 1¢ more.')
    page.locator('#loft-bun-next').tap()
    expect(reply).to_have_text('')
    expect(page.locator('#loft-bun-total')).to_have_text('4 coins, 4¢ in the dish.')
    check.press('Enter')
    expect(reply).to_contain_text('Pip thanks the baker')
    page.locator('#loft-bun-next').tap()
    expect(page.locator('#loft-bun-total')).to_have_text('1 coin, 5¢ in the dish.')
    check.tap()
    expect(reply).to_contain_text('The baker has given 1¢ too much.')
    page.locator('#loft-bun-next').tap()
    expect(page.locator('#loft-bun-total')).to_have_text('3 coins, 3¢ in the dish.')
    # Tap removes the chosen coin; Take one back removes the last.
    page.locator('#loft-bun-undo').tap()
    page.locator('#loft-bun-undo').tap()
    page.locator('[data-bun-coin="5"]').tap()
    expect(page.locator('#loft-bun-total')).to_have_text('2 coins, 6¢ in the dish.')
    check.tap()
    expect(reply).to_have_text('6¢ and 6¢ make 12¢. That’s 2¢ more than Pip paid. The baker has given 2¢ too much.')
    page.locator('#loft-bun-coins button', has_text='penny 1').press('Enter')
    expect(reply).to_have_text('')
    expect(page.locator('#loft-bun-total')).to_have_text('1 coin, 5¢ in the dish.')
    page.locator('#loft-bun-undo').tap()
    page.locator('[data-bun-coin="1"]').tap()
    page.locator('[data-bun-coin="5"]').tap()
    box = page.locator('#loft-bun-dish').bounding_box()
    hits = page.locator('#loft-bun-dish').evaluate("""async (canvas) => {
      const {coinAt} = await import('./orchard-coins.mjs');
      for (let y = 0; y < 146; y += 4) for (let x = 0; x < 480; x += 4)
        if (coinAt([1, 5], x, y) === 0) return [x, y];
      return null;
    }""")
    page.locator('#loft-bun-dish').click(position={'x': hits[0] / 480 * box['width'], 'y': hits[1] / 146 * box['height']})
    expect(page.locator('#loft-bun-total')).to_have_text('1 coin, 5¢ in the dish.')
    page.locator('#loft-bun-undo').tap()
    for _ in range(8):
        page.locator('[data-bun-coin="1"]').tap()
    expect(page.locator('[data-bun-coin]:enabled')).to_have_count(0)
    expect(page.locator('#loft-bun-undo')).to_be_enabled()
    for _ in range(7):
        page.locator('#loft-bun-undo').tap()
    page.locator('[data-bun-coin="5"]').tap()
    mine = bun_dish(page)
    # Pip's example plays on its own dish and gives the player's mixed dish back.
    page.locator('#loft-bun-show').press('Enter')
    nxt = page.locator('#loft-bun-step-next')
    expect(nxt).to_be_focused()
    fits(page, '#loft')
    for i, want in enumerate(['3 coins, 3¢', '3 coins, 3¢', '4 coins, 4¢']):
        expect(page.locator('#loft-bun-total')).to_contain_text(want)
        expect(page.locator('#loft-bun-leave')).to_be_visible()
        expect(page.locator('[data-bun-coin]:enabled')).to_have_count(0)
        expect(nxt).to_have_text('Done' if i == 2 else 'Next')
        nxt.press('Enter')
    expect(page.locator('#loft-bun-show')).to_be_focused()
    assert bun_dish(page) == mine
    page.locator('#loft-bun-show').tap()
    page.locator('#loft-bun-back').tap()
    assert bun_dish(page) == mine
    expect(ticket).to_have_text(ticket_before)
    page.locator('#loft-bun-leave').tap()
    expect(strip).to_be_hidden()
    expect(opener).to_be_focused()
    # Reselecting Tickets keeps the strip; another door drops it, and reopening starts short.
    opener.tap()
    page.locator('[data-bun-coin="1"]').tap()
    tap(page, 'Tickets')
    expect(strip).to_be_visible()
    tap(page, 'Stage')
    tap(page, 'Tickets')
    expect(strip).to_be_hidden()
    opener.tap()
    expect(page.locator('#loft-bun-total')).to_have_text('3 coins, 3¢ in the dish.')
    expect(ticket).to_have_text(ticket_before)
    page.locator('[data-bun-coin="5"]').tap()


def late_pair(page, kept):
    """Spec 673: Ember's card for the two late ducks, after four cups, writing nothing."""
    card, strip = page.locator('#loft-card'), page.locator('#loft-late')
    reply, cups = page.locator('#loft-late-reply'), page.locator('#loft-tray')
    expect(card).to_be_visible()
    cups_before = cups.inner_text()
    card.press('Enter')
    expect(strip).to_be_visible()
    expect(page.locator('#loft-late-title')).to_be_focused()
    fits(page, '#loft')
    expect(card).to_be_hidden()
    expect(page.locator('#loft-pour')).to_be_disabled()
    expect(page.locator('#loft-empty')).to_be_disabled()
    expect(page.locator('#loft-fold')).to_be_visible() if kept else expect(page.locator('#loft-fold')).to_be_hidden()
    expect(page.locator('#loft-late-words')).to_contain_text(
        'I kept your birthday plan' if kept else 'Ember left this card')
    expect(page.locator('#loft-serve')).to_have_text('Set out the tray for 2')
    assert ml(page) == ['0 mL', '0 mL']
    expect(page.locator('#loft [data-scoop=cloud][data-delta="-1"]')).to_be_disabled()
    strip.locator('summary').tap()
    expect(strip.locator('details')).to_contain_text('100 + 100 + 100 = 300 mL')
    expect(strip.locator('details')).to_contain_text('150 + 150 + 150 = 450 mL')
    strip.locator('summary').tap()
    page.locator('#loft-serve').tap()
    expect(reply).to_be_in_viewport(ratio=.98)
    expect(page.locator('#loft-recipe')).to_be_in_viewport(ratio=.98)
    # The uneven pour swaps the portions; the check names each jar in scoops.
    scoop(page, 'cloud', 3)
    scoop(page, 'star', 2)
    assert ml(page) == ['150 mL', '100 mL']
    page.locator('#loft-serve').tap()
    expect(reply).to_have_text('Cloud-water is 1 scoop over. Star-water is 1 scoop short.')
    # Ember's example plays on its own tray, then gives the player's jars back.
    page.locator('#loft-ember').press('Enter')
    step, nxt = page.locator('#loft-late-step'), page.locator('#loft-late-next')
    expect(nxt).to_be_focused()
    fits(page, '#loft')
    for i, want in enumerate([['0 mL', '0 mL'], ['150 mL', '100 mL'], ['100 mL', '150 mL']]):
        expect(page.locator('#loft-cloud-ml')).to_have_text(want[0])
        expect(page.locator('#loft-star-ml')).to_have_text(want[1])
        expect(page.locator('#loft [data-scoop]:enabled')).to_have_count(0)
        expect(reply).to_be_hidden()
        expect(nxt).to_have_text('Done' if i == 2 else 'Next')
        nxt.press('Enter')
    expect(page.locator('#loft-ember')).to_be_focused()
    assert ml(page) == ['150 mL', '100 mL']
    # Leaving the example midway also restores the tray.
    page.locator('#loft-ember').tap()
    nxt.tap()
    tap(page, 'Drinks')
    expect(nxt).to_be_visible()
    page.locator('#loft-late-back').tap()
    expect(page.locator('#loft-ember')).to_be_focused()
    assert ml(page) == ['150 mL', '100 mL']
    scoop(page, 'cloud', 1, '-1')
    scoop(page, 'star', 1)
    page.locator('#loft-serve').tap()
    expect(reply).to_contain_text('Mine’s the wet one')
    for side in ('before', 'after'):
        assert reply.evaluate("(p, side) => parseFloat(getComputedStyle(p, '::' + side).width) > 0", side)
    expect(cups).to_have_text(cups_before)
    page.locator('#loft-clear').tap()
    expect(reply).to_have_text('')
    page.locator('#loft-batch').tap()
    assert ml(page) == ['100 mL', '150 mL']
    page.locator('#loft-leave').tap()
    expect(strip).to_be_hidden()
    expect(card).to_be_focused()
    expect(cups).to_have_text(cups_before)
    expect(page.locator('#loft-empty')).to_be_enabled()
    # Each opening is fresh, and a door change drops an unfinished tray.
    card.tap()
    assert ml(page) == ['0 mL', '0 mL']
    scoop(page, 'star', 3)
    tap(page, 'Drinks')
    assert ml(page) == ['0 mL', '150 mL']
    tap(page, 'Stage')
    tap(page, 'Drinks')
    expect(strip).to_be_hidden()
    card.tap()
    assert ml(page) == ['0 mL', '0 mL']
    expect(reply).to_have_text('')
    scoop(page, 'cloud', 2)
    page.locator('#loft-ember').tap()
    page.locator('#loft-leave').tap()
    expect(card).to_be_focused()
    card.tap()
    expect(page.locator('#loft-ember')).to_be_visible()
    assert ml(page) == ['0 mL', '0 mL']
    scoop(page, 'cloud', 2)


def arrange(page, want):
    cues = page.locator('#loft-cues button')
    for i, cue in enumerate(want):
        now = [cues.nth(j).get_attribute('data-cue') for j in range(3)]
        if now[i] != cue:
            cues.nth(i).tap()
            cues.nth(now.index(cue)).tap()
    assert [cues.nth(j).get_attribute('data-cue') for j in range(3)] == list(want)


def check_cap(page, early):
    """Look for the blue cap at Dot's head and the beak, independent of canvas antialiasing."""
    counts = page.locator('#loft-stage canvas').evaluate("""c => {
      const ctx = c.getContext('2d');
      function blue(x, y) {
        const pixels = ctx.getImageData(2*x - 49, 2*y - 50, 98, 60).data;
        let count = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i+2] > pixels[i] + 40 && pixels[i+2] > pixels[i+1] + 10) count++;
        }
        return count;
      }
      return [blue(304, 157), blue(471, 193)];
    }""")
    # A cap fills over 2,400 pixels in either window. The bare beak has a few blue feathers.
    on_cap, bare = counts if early else counts[::-1]
    assert on_cap > 1500 and bare < 250, (early, counts)


def magpie(page, kept):
    """Offline, the magpie's early and late bows give two different jokes in all six orders."""
    before = first['records'](page)
    page.locator('#page-show').tap()
    bird, caption = page.locator('#loft-magpie'), page.locator('#loft-caption')
    expect(bird).to_be_visible()
    # Spec 687: returned kept farm greets with sketchbook prompt + surprise-bow goal for magpie + stale invalidation.
    expect(page.locator('#loft-sketch-note')).to_contain_text('Bramble’s magpie')
    page.locator('#loft-goal-toggle').tap()
    page.locator('#loft-goals [data-goal-id="surprise-bow"]').tap()
    page.locator('#loft-check').tap()
    expect(page.locator('#loft-check-note')).to_contain_text('Does not match')
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text('bow early')
    # Toggling #loft-magpie clears non-empty check and dot feedback.
    bird.press('Enter')
    expect(bird).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-check-note')).to_have_text('')
    expect(page.locator('#loft-dot-note')).to_have_text('')
    expect(caption).to_have_text('The magpie flutters in. Swap two cards to move its bow.')
    arrange(page, ('bow', 'light', 'hat'))
    page.locator('#loft-check').tap()
    expect(page.locator('#loft-check-note')).to_contain_text('Matches “Early bow for a laugh”')
    expect(page.locator('#loft-check-note')).to_contain_text('magpie')
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text('magpie')
    # Switching goal card invalidates stale check/dot notes.
    page.locator('#loft-goals [data-goal-id="hat-before-bow"]').tap()
    expect(page.locator('#loft-check-note')).to_have_text('')
    expect(page.locator('#loft-dot-note')).to_have_text('')
    page.locator('#loft-goals [data-goal-id=""]').tap()
    texts = {'light': 'The lamp glows.'}
    for order in permutations(('light', 'hat', 'bow')):
        early = order.index('bow') < order.index('hat')
        arrange(page, order)
        page.locator('#loft-play').tap()
        said = '“That’s my best hat!”'
        parts = {**texts, **({'bow': 'The magpie bows early.', 'hat': 'Whoosh! The hat sails right over its head. ' + said}
                            if early else {'hat': 'Snap! The magpie catches the hat. ' + said,
                                           'bow': 'It bows with the hat in its beak.'})}
        expect(caption).to_have_text(' '.join(parts[cue] for cue in order) +
                                     ' The ducks laugh. Try the bow the other way?')
        page.wait_for_timeout(5800)
        check_cap(page, early)
    # Reduced motion goes straight to the same cap locations.
    page.emulate_media(reduced_motion='reduce')
    for order in permutations(('light', 'hat', 'bow')):
        arrange(page, order)
        page.locator('#loft-play').tap()
        check_cap(page, order.index('bow') < order.index('hat'))
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#loft-close').tap()
    assert first['records'](page) == before
    assert row(page)['progress']['story'] == kept


def ending(page, kept):
    page.locator('#page-celebrate').press('Enter')
    expect(page.locator('#celebration')).to_contain_text('I already unpacked')
    kept['celebrated'] = True
    assert row(page)['progress']['story'] == kept
    before = first['records'](page)
    video = page.locator('#celebration video')
    expect(video).to_have_js_property('paused', True)
    page.locator('[data-town-watch]').tap()
    page.wait_for_function("""() => {
      const v = document.querySelector('#celebration video');
      return !v.paused && v.currentTime > 0 && v.textTracks[0]?.cues?.length;
    }""")
    page.locator('[data-town-play]').tap()
    expect(video).to_have_js_property('paused', True)
    page.locator('[data-town-hide]').tap()
    page.locator('[data-town-transcript] summary').tap()
    expect(page.locator('[data-town-transcript] li')).to_have_count(8)
    page.set_viewport_size({'width': 320, 'height': 568})
    fits(page, '#celebration')
    page.locator('#celebration-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    expect(page.locator('#celebration video')).to_have_count(0)
    expect(page.locator('#celebration tbody th')).to_have_text(['4', '15', '27', '31', '34', '36', '38'])
    expect(page.locator('#celebration tbody td')).to_have_text(['40', '60', '120', '80', '120', '140', '100'])
    for mode, detail in [('longer', 'closer together'), ('original', 'smudged word'), ('short', 'Ask upstream')]:
        page.locator('#celebration-' + mode).tap()
        expect(page.locator('#celebration-reading')).to_contain_text(detail)
        fits(page, '#celebration')
    page.set_viewport_size({'width': 568, 'height': 320})
    page.locator('#celebration-letter').tap()
    fits(page, '#celebration')
    for line in ['Nuria', 'Upstream asked first', 'To be continued…']:
        expect(page.locator('#celebration')).to_contain_text(line)
    page.keyboard.press('Escape')
    expect(page.locator('#celebration')).to_be_hidden()
    assert first['records'](page) == before
    page.set_viewport_size({'width': 1024, 'height': 768})
    page.locator('#page-birthday').tap()
    page.locator('#birthday-share').tap()
    page.locator('#birthday-close').tap()
    kept['birthday'] = True
    assert row(page)['progress']['story'] == kept
    first['close_story'](page)


def morning(page, kept):
    first['back_to_path'](page)
    for label in ('Open valley map', 'Blue', 'Light the lantern', 'Go to Willowbank',
                  'Hang the lantern', 'Go to Brook mill', 'Coral', 'Add gold trim', 'Go to Lake ferry',
                  'Raise the pennant', 'Watch the boat', 'Sleep until morning'):
        tap(page, label)
    farm['reload_farm'](page, 'Sunflower')
    assert row(page)['progress']['story'] == kept
    first['open_story'](page)
    page.locator('#page-ledger').tap()
    expect(page.locator('#celebration-title')).to_have_text('The flood ledger')
    page.locator('#celebration-close').tap()
    expect(page.locator('#page-ledger')).to_be_focused()
    page.locator('#page-show').tap()
    expect(page.locator('#loft-magpie')).to_be_visible()
    before = first['records'](page)
    tap(page, 'Tickets')
    page.locator('[data-coin="1"]').tap()
    bakers_change(page, kept=True)
    tap(page, 'Drinks')
    expect(page.locator('#loft-card')).to_be_hidden()
    for _ in range(4):
        tap(page, 'Add a cup')
    late_pair(page, kept=True)
    page.locator('#loft-close').tap()
    assert first['records'](page) == before
    assert row(page)['progress']['story'] == kept
    # The café keeps its own tray: the Loft's pour never reaches it.
    page.locator('#page-birthday').tap()
    expect(page.locator('#birthday-cloud-ml')).to_have_text('0 mL')
    expect(page.locator('#birthday-star-ml')).to_have_text('0 mL')
    page.locator('#birthday-close').tap()
    page.locator('#page-show').tap()
    tap(page, 'Drinks')
    expect(page.locator('#loft-late')).to_be_hidden()
    page.locator('#loft-close').tap()
    first['close_story'](page)
    first['back_to_path'](page)
    farm['panel'](page)
    copy = farm['download'](page, 'Save a copy')
    assert json.loads(copy)['progress']['story'] == kept
    tap(page, 'Close grown-up panel')
    first['valley']['import_copy'](page, copy, 'Snail')
    assert row(page, '2')['progress']['story'] == kept
    before = first['records'](page)
    first['open_story'](page)
    page.locator('#page-letter').tap()
    expect(page.locator('#celebration-title')).to_have_text('A letter from Vadoalto')
    page.locator('#celebration-close').tap()
    assert first['records'](page) == before


def repainted(page):
    """Wait two frames, so the browser has had its chance to move focus."""
    page.evaluate('() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')


def temporary_show(browser, origin):
    """Temporary play reaches Page 1 and offers a show, but never promises the magpie."""
    context = browser.new_context(has_touch=True, service_workers='block', viewport={'width': 1024, 'height': 768})
    page = context.new_page()
    page.set_default_timeout(15000)
    farm['begin'](page, origin)
    farm['explore'](page)
    first['open_story'](page)
    for label in ('Morning at the farm', 'Read the label', 'Keep it safe', 'Welcome-back supper', 'Serve supper'):
        first['story_action'](page, label)
    for number in range(1, 7):
        if number > 1:
            page.locator('#counter-next').tap()
        page.locator('#counter-together').tap()
        page.locator('#counter-go').tap()
        expect(page.locator('#counter-reply')).to_have_attribute('data-result', 'served')
    page.locator('#counter-next').tap()
    first['story_action'](page, 'Follow Dot')
    first['story_action'](page, 'Read the old map')
    tonight = '“Your show’s on the bill for tonight!” says Dot. “Play it as often as you like.”'
    page.locator('#page-show').tap()
    page.locator('#loft-share').tap()
    expect(page.locator('#loft-invite')).to_have_text(tonight)
    expect(page.locator('#loft-play')).to_be_focused()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    page.locator('#loft-close').tap()
    expect(page.locator('#page-show')).to_be_focused()
    page.locator('#page-show').tap()
    expect(page.locator('#loft-invite')).to_have_text(tonight)
    expect(page.locator('#loft-share')).to_be_hidden()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    page.keyboard.press('Escape')
    expect(page.locator('#page-show')).to_be_focused()
    assert farm['get_farms'](page) == []
    context.close()


def early_play(browser, origin):
    page = browser.new_page(has_touch=True, viewport={'width': 480, 'height': 320},
                            service_workers='block', reduced_motion='reduce')
    page.set_default_timeout(10000)
    farm['begin'](page, origin)
    farm['explore'](page)
    # A temporary visit sees neither the offer nor the magpie, and keeps nothing.
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').tap()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    expect(page.locator('#loft-share')).to_be_hidden()
    # Temporary visit uses Stage check/goal/Ask Dot honestly with zero farm records saved.
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text('Check my order')
    page.locator('#loft-check').tap()
    expect(page.locator('#loft-check-note')).to_contain_text('First cue: Hat')
    page.keyboard.press('Escape')
    tap(page, 'Back to the path')
    farm['panel'](page)
    farm['create'](page, 'Sunflower')
    before = first['records'](page)
    tap(page, 'Open valley map')
    tap(page, 'Travel to Willowbank')
    page.locator('#loft-open').tap()
    fits(page, '#loft')
    expect(page.locator('#loft-share')).to_be_hidden()
    expect(page.locator('#loft-magpie')).to_be_hidden()
    # Spec 687 §2.1 opening contrast is visible before first check/swap.
    expect(page.locator('#loft-sketch-note')).to_contain_text('What should the audience see?')
    expect(page.locator('#loft-sketch-note')).to_contain_text('Have you looked?” “Not yet.')
    page.locator('#loft-lines button').last.press('Enter')
    # Cancelling a cue selection (tapping the same slot twice) leaves triedSelf false.
    cues_at_open = page.locator('#loft-cues button').all_inner_texts()
    page.locator('#loft-cues button').nth(0).tap()
    page.locator('#loft-cues button').nth(0).tap()
    expect(page.locator('#loft-cues button')).to_have_text(cues_at_open)
    expect(page.locator('#loft-cues button').nth(0)).to_have_attribute('aria-pressed', 'false')
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text('tap Check my order')
    expect(page.locator('#loft-cues button')).to_have_text(cues_at_open)
    # Playing our own draft interrupts Mira, clears her sketchbook note, and preserves goal & pending swap.
    page.locator('#loft-goal-toggle').tap()
    page.locator('#loft-goals [data-goal-id="light-first"]').tap()
    page.locator('#loft-cues button').nth(0).tap()
    page.locator('#loft-demo').tap()
    expect(page.locator('#loft-sketch-note')).to_contain_text('Yours stays as you left it')
    expect(page.locator('#loft-next')).to_be_visible()
    page.locator('#loft-play').tap()
    expect(page.locator('#loft-caption')).to_contain_text('Encore!')
    expect(page.locator('#loft-next')).to_be_hidden()
    expect(page.locator('#loft-sketch-note')).not_to_contain_text('Yours stays as you left it')
    expect(page.locator('#loft-goals [data-goal-id="light-first"]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-cues button').nth(0)).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-cues button')).to_have_text(cues_at_open)
    page.locator('#loft-skip').tap()
    expect(page.locator('#loft-play')).to_be_focused()
    page.locator('#loft-cues button').nth(0).tap()
    # Spec 687 check-first -> plan next take -> revise -> stale invalidation across 320 / 390 / 820 px.
    for width, height in ((320, 568), (390, 844), (820, 1180)):
        page.set_viewport_size({'width': width, 'height': height})
        fits(page, '#loft')
    page.set_viewport_size({'width': 320, 'height': 568})
    page.locator('#loft-check').tap()
    expect(page.locator('#loft-check-note')).to_contain_text('First cue: Hat')
    page.locator('#loft-goals [data-goal-id="hat-before-bow"]').tap()
    page.locator('#loft-goals [data-goal-id="light-first"]').tap()
    expect(page.locator('#loft-check-note')).to_have_text('')
    arrange(page, ('light', 'hat', 'bow'))
    page.locator('#loft-check').tap()
    expect(page.locator('#loft-check-note')).to_contain_text('Matches “Lamp on first”')
    page.locator('#loft-ask-dot').tap()
    expect(page.locator('#loft-dot-note')).to_contain_text('Mira puts Light in slot 1')
    expect(page.locator('#loft-dot-note')).to_be_in_viewport(ratio=.98)
    page.locator('#loft-goal-toggle').tap()
    expect(page.locator('#loft-goals')).to_be_hidden()
    # Cue swap clears stale notes while Mira still leaves cues, line, goal, and pending swap untouched.
    page.locator('#loft-cues button').nth(0).tap()
    page.locator('#loft-cues button').nth(1).tap()
    expect(page.locator('#loft-check-note')).to_have_text('')
    expect(page.locator('#loft-dot-note')).to_have_text('')
    page.locator('#loft-cues button').first.tap()
    expect(page.locator('#loft-goal-now')).to_contain_text('Lamp on first')
    expect(page.locator('#loft-goal-now')).to_be_in_viewport(ratio=.98)
    page.locator('#loft-goal-toggle').tap()
    saved_draft = page.locator('#loft-cues button').all_inner_texts()
    # Reset back to 320px phone check for Mira and sibling counters.
    # Mira's steps fit a narrow phone and keep the stage draft.
    page.locator('#loft-demo').tap()
    for words in MIRA:
        expect(page.locator('#loft-caption')).to_have_text(words)
        fits(page, '#loft')
        page.locator('#loft-next').tap()
    expect(page.locator('#loft-cues button')).to_have_text(saved_draft)
    expect(page.locator('#loft-cues button').first).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-goals [data-goal-id="light-first"]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#loft-lines button').last).to_have_attribute('aria-pressed', 'true')
    page.locator('#loft-cues button').first.tap()
    for door in ('Tickets', 'Audience', 'Drinks'):
        tap(page, door)
        fits(page, '#loft')
        if door == 'Tickets':
            page.locator('[data-coin="5"]').tap()
            page.locator('#loft summary:visible').tap()
            expect(page.locator('#loft-dish')).to_contain_text('11¢')
            expect(page.locator('#loft-dish')).to_contain_text('Over a dime! Take one back')
            # Undo disables itself on the last coin; the keyboard keeps its place.
            page.locator('#loft-undo').press('Enter')
            repainted(page)
            expect(page.locator('#loft-undo')).to_be_disabled()
            expect(page.locator('[data-coin="1"]')).to_be_focused()
            for _ in range(4):
                page.locator('[data-coin="1"]').tap()
            expect(page.locator('#loft-dish')).to_contain_text('Just right')
            bakers_change(page, kept=False)
            # Pip's dish is its own: the ticket dish is as the player left it.
            expect(page.locator('#loft-dish')).to_contain_text('1 + 1 + 1 + 1 = 4¢')
        if door == 'Audience':
            expect(page.locator('#loft tbody td')).to_have_text([
                '0 seen', '– No check', '– No check', '? Lost', '– No check', '– No check'])
            # The worked example names its own plan and leaves the chosen one alone.
            tap(page, 'Tea')
            tea = ['– No check', '– No check', '6 seen', '– No check', '– No check', '4 seen']
            expect(page.locator('#loft tbody td')).to_have_text(tea)
            page.locator('#loft summary:visible').press('Enter')
            expect(page.locator('#loft details:visible')).to_contain_text('This example uses the Morning plan.')
            expect(page.locator('#loft [data-plan-id="1"]')).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('#loft tbody td')).to_have_text(tea)
            tap(page, 'Morning + tea')
            counts = page.locator('#loft tbody button')
            expect(counts).to_have_text(['0 seen', '6 seen'])
            counts.first.press('Enter')
            expect(counts.first).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('#loft-counts')).to_contain_text('Dot looked and saw no ducks')
            counts.last.press('Enter')
            expect(page.locator('#loft-counts')).to_contain_text('2 checks marked')
            tap(page, 'Morning, noon + tea')
            expect(page.locator('#loft-counts')).to_be_empty()
            expect(counts).to_have_text(['0 seen', '2 seen', '6 seen'])
            expect(counts.first).to_have_attribute('aria-pressed', 'false')
            expect(page.locator('#loft tbody td')).to_have_text([
                '0 seen', '2 seen', '6 seen', '? Lost', '3 seen', '4 seen'])
        if door == 'Drinks':
            for _ in range(4):
                tap(page, 'Add a cup')
            expect(page.locator('#loft-tray')).to_contain_text('Two late ducks')
            for _ in range(2):
                tap(page, 'Add a cup')
            expect(page.locator('#loft-tray')).to_contain_text('All six')
            for spare in ('One spare', 'Two spare'):
                page.locator('#loft-pour').press('Enter')
                expect(page.locator('#loft-tray')).to_contain_text(spare)
            expect(page.locator('#loft-empty')).to_be_focused()
            for _ in range(2):
                tap(page, 'Take one back')
            late_pair(page, kept=False)
    page.keyboard.press('Escape')
    expect(page.locator('#loft-open')).to_be_focused()
    assert first['records'](page) == before
    page.close()


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with first['walking']['serve_world']() as server, sync_playwright() as pw:
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                temporary_show(browser, f'http://127.0.0.1:{server.server_port}')
                early_play(browser, f'http://127.0.0.1:{server.server_port}')
                context = browser.new_context(has_touch=True, viewport={'width': 1024, 'height': 768})
                errors = []
                context.on('weberror', lambda event: errors.append(str(event.error)))
                page = context.new_page()
                page.set_default_timeout(15000)
                farm['begin'](page, f'http://127.0.0.1:{server.server_port}')
                farm['explore'](page)
                farm['panel'](page)
                expect(page.locator('#offline-message')).to_have_text('This world is ready offline.', timeout=25000)
                farm['create'](page, 'Sunflower')
                kept = offers(page)
                ending(page, kept)
                morning(page, kept)
                assert not errors, errors
                context.close()
                print('Loft: draft, three offers, offline film and Page 2, fourth offer, morning and copy passed.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
