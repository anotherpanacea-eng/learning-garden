import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {scanCopySource} from '../scripts/check-child-copy.mjs';
import {actTwoContent} from '../dist/act-two-content.mjs';
import {ACT4_CHAPTERS, ACT4_PLANS, readStory} from '../dist/world/first-page-core.mjs';
import {endAct, keepActFourPlan, mergeStory, offerChapter, startAct} from '../dist/world/story-layer-core.mjs';
import {
  actFourWorldView, classifyEvidenceCards, ledgerComparison, runTrayComparison, selectMindChange,
} from '../dist/world/act-four-core.mjs';

const dir = new URL('../dist/world/', import.meta.url);
const content = JSON.parse(readFileSync(new URL('content/act-four.json', dir), 'utf8'));

// The ledger lists heights for particular years, not annual rainfall totals.
const {rows} = actTwoContent.page;
const ledger = ledgerComparison(rows, content.rain);
assert.deepEqual([ledger.before, ledger.after], [2, 5]);
assert.deepEqual(ledger.decades.map(d => [d.first, d.last, d.entries.length, d.storms]),
  [[1, 10, 1, 6], [11, 20, 1, 5], [21, 30, 1, 6], [31, 40, 4, 8]]);
assert.deepEqual(ledger.decades.flatMap(d => d.entries), rows);
assert.deepEqual(ledger.decades[2].entries, [[27, 120]]);
assert.deepEqual(ledger.decades[3].entries.find(([year]) => year === 36), [36, 140]);

const beforePage = {acts: {III: {started: true, ended: true}}};
assert.equal(startAct(beforePage, 'IV'), null);
assert.equal(actFourWorldView(beforePage).guideBeat, null);
assert.equal(offerChapter(beforePage, 'IV', 'account'), null);
const afterPage = {acts: {III: {...beforePage.acts.III, page: true}}};
assert.ok(actFourWorldView(afterPage).canStart);
const start = startAct(afterPage, 'IV');
assert.deepEqual(start.acts.IV, {started: true, page: true});
assert.equal(actFourWorldView(start).guideBeat, 'opening');
assert.equal(actFourWorldView(start).seedsOffered, false);
assert.equal(actFourWorldView(offerChapter(start, 'III', 'seeds')).seedsOffered, true);

const comparison = runTrayComparison(content.trays);
assert.deepEqual(comparison, {
  bare: {priorStored: 2, storedNew: 3, runoffNew: 3, emptySlots: 3},
  sponge: {priorStored: 2, storedNew: 6, runoffNew: 0, emptySlots: 0},
  conserved: true, capacityValid: true, singleVariableIsolated: true,
});
for (let newRain = 0; newRain <= content.trays.newRain; newRain++) {
  const result = runTrayComparison({...content.trays, newRain});
  assert.ok(result.conserved && result.capacityValid && result.singleVariableIsolated);
  assert.equal(result.sponge.storedNew, newRain);
  assert.equal(result.bare.storedNew, Math.min(3, newRain));
}
const full = runTrayComparison({...content.trays, priorStored: content.trays.capacity});
assert.deepEqual(full.bare, full.sponge);
assert.deepEqual(full.bare, {priorStored: 8, storedNew: 0, runoffNew: 6, emptySlots: 0});

for (const cards of [content.cards, content.strips]) {
  const sorted = Object.fromEntries(cards.map(({id, kind}) => [id, kind]));
  assert.ok(classifyEvidenceCards(sorted, cards).ok);
  const {id, kind} = cards[0];
  sorted[id] = kind === 'saw' ? 'guessed' : 'saw';
  assert.deepEqual(classifyEvidenceCards(sorted, cards), {ok: false, complete: true, missing: [], mismatched: [id]});
  delete sorted[id];
  assert.deepEqual(classifyEvidenceCards(sorted, cards), {ok: false, complete: false, missing: [id], mismatched: []});
}

// A newer or damaged plan survives sibling changes on the same device.
for (const [plan, kind] of [['future', 'later'], [7, 'malformed']]) {
  const raw = {acts: {IV: {started: true, plan}}};
  const clean = readStory(raw);
  const view = actFourWorldView(clean, raw);
  assert.equal(view.planKind, kind);
  assert.equal(view.canKeepPlan, false);
  assert.equal(keepActFourPlan(clean, raw, 'wall'), null);
  const withOffer = offerChapter(clean, 'IV', 'account');
  assert.equal(mergeStory(raw, withOffer).acts.IV.plan, plan);
  assert.equal(actFourWorldView(withOffer, raw).guideBeat, 'intermediate');
}

const account = offerChapter(start, 'IV', 'account');
assert.equal(offerChapter(account, 'IV', 'account'), account);
assert.equal(actFourWorldView(account).guideBeat, 'intermediate');
const one = keepActFourPlan(account, account, 'sponge');
assert.equal(endAct(one, 'IV'), null);
const revised = keepActFourPlan(one, one, 'some-of-each');
assert.equal(actFourWorldView(revised).plan, 'some-of-each');
assert.equal(actFourWorldView(revised).canEnd, false);

const both = offerChapter(revised, 'IV', 'orchard');
const work = {suppliedTray: true, ledgerRainCompare: true};
assert.equal(actFourWorldView(both, both, work).mindChangeSpeaker, 'orchard');
assert.equal(selectMindChange(['account', 'gazette'], work), 'account');
assert.equal(selectMindChange(['orchard', 'gazette'], {ledgerRainCompare: true}), 'fallback');
const reloaded = readStory(JSON.parse(JSON.stringify(both)));
assert.equal(actFourWorldView(reloaded).mindChangeSpeaker, 'fallback');
runTrayComparison(content.trays); // Reading or replaying a tray does not offer it.
assert.equal(actFourWorldView(reloaded).mindChangeSpeaker, 'fallback');

for (const last of ACT4_CHAPTERS) {
  const pair = ACT4_CHAPTERS.filter(id => id !== last)
    .reduce((s, id) => offerChapter(s, 'IV', id), start);
  assert.equal(actFourWorldView(pair).canEnd, false);
  for (const plan of ACT4_PLANS) {
    const proposal = keepActFourPlan(pair, pair, plan);
    assert.equal(actFourWorldView(proposal).canEnd, true);
    const ended = endAct(proposal, 'IV');
    assert.equal(keepActFourPlan(ended, ended, 'wall'), null);
    const extra = offerChapter(ended, 'IV', last);
    const final = actFourWorldView(readStory(extra));
    assert.deepEqual(final.offers, ACT4_CHAPTERS);
    assert.equal(final.plan, plan);
    assert.equal(final.planKind, 'known');
    assert.equal(final.canKeepPlan, false);
    assert.equal(final.canEnd, false);
    assert.equal(final.meetingFrozen, true);
    assert.equal(final.guideBeat, 'ending');
  }
}

const modules = readdirSync(dir).filter(name => /^act-four-.*\.mjs$/.test(name));
for (const path of ['content/act-four.json', ...modules]) {
  const source = readFileSync(new URL(path, dir), 'utf8');
  assert.deepEqual(scanCopySource(source, 'dist/world/' + path), [], path);
}
console.log('Act IV: ledger, two trays, evidence, speaker memory and all nine pairs and plans passed.');
