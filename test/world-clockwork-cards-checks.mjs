import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CARD_CODES, MAX_CARDS, readCards, runCards, trip} from '../dist/world/clockwork-core.mjs';
import {readStory} from '../dist/world/first-page-core.mjs';
import {canCelebrate, offers} from '../dist/world/loft-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';

const pack = JSON.parse(readFileSync(new URL('../dist/world/content/window.json', import.meta.url)));
const [roundA, roundB, roundC] = pack.cards.rounds;

// 1. Authored rounds and sample match Spec 675 §4
assert.deepEqual(roundA, {id: 'A', start: 0, facing: 1, parcel: 1, bear: 3});
assert.deepEqual(roundB, {id: 'B', start: 4, facing: 1, parcel: 'carried', bear: 2});
assert.deepEqual(roundC, {id: 'C', start: 1, facing: 1, parcel: 2, bear: 0});
assert.deepEqual(
  {start: pack.cards.sample.start, facing: pack.cards.sample.facing, parcel: pack.cards.sample.parcel, bear: pack.cards.sample.bear},
  {start: 0, facing: 1, parcel: 'carried', bear: 1},
);
assert.equal(pack.cards.sample.steps.length, 2);

// 2. All 10 hand-worked trace rows from Spec 675 §4
// Row 1: A · forward, forward, forward, give -> move 1, move 2, move 3, empty-paws at 3, parcel still on 1 -> waiting
let r = runCards(roundA, ['forward', 'forward', 'forward', 'give']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['move', 1, 1], ['move', 2, 1], ['move', 3, 1], ['empty-paws', 3, 1],
]);

// Row 2: A · forward, pickup, forward, forward, forward, give -> move 1, lift, move 2, move 3, move 4, put-down at 4 -> waiting
r = runCards(roundA, ['forward', 'pickup', 'forward', 'forward', 'forward', 'give']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['move', 1, 1], ['lift', 1, 'carried'], ['move', 2, 'carried'],
  ['move', 3, 'carried'], ['move', 4, 'carried'], ['put-down', 4, 4],
]);

// Row 3: A · forward, pickup, forward, forward, give -> delivered
r = runCards(roundA, ['forward', 'pickup', 'forward', 'forward', 'give']);
assert.equal(r.result, 'delivered');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['move', 1, 1], ['lift', 1, 'carried'], ['move', 2, 'carried'],
  ['move', 3, 'carried'], ['delivered', 3, 'bear'],
]);

// Row 4: B · forward, forward, give -> move 5, bump at 5, put-down at 5 -> waiting
r = runCards(roundB, ['forward', 'forward', 'give']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['move', 5, 'carried'], ['bump', 5, 'carried'], ['put-down', 5, 5],
]);

// Row 5: B · turn, forward, forward, give -> delivered
r = runCards(roundB, ['turn', 'forward', 'forward', 'give']);
assert.equal(r.result, 'delivered');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.facing, s.parcel]), [
  ['turn', 4, -1, 'carried'], ['move', 3, -1, 'carried'],
  ['move', 2, -1, 'carried'], ['delivered', 2, -1, 'bear'],
]);

// Row 6: C · pickup, forward, turn, forward, forward, give -> grab-air 1, move 2, turn, move 1, move 0, empty-paws 0, parcel on 2
r = runCards(roundC, ['pickup', 'forward', 'turn', 'forward', 'forward', 'give']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['grab-air', 1, 2], ['move', 2, 2], ['turn', 2, 2],
  ['move', 1, 2], ['move', 0, 2], ['empty-paws', 0, 2],
]);

// Row 7: any · empty -> sleep
for (const round of [roundA, roundB, roundC]) {
  assert.deepEqual(runCards(round, []), {steps: [], result: 'sleep'});
}

// Row 8: A · forward, pickup, pickup -> move 1, lift, full -> waiting, carried
r = runCards(roundA, ['forward', 'pickup', 'pickup']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.carrying, s.parcel]), [
  ['move', 1, false, 1], ['lift', 1, true, 'carried'], ['full', 1, true, 'carried'],
]);

// Row 9: B · give, turn, forward, forward -> put-down 4, turn, move 3, move 2 -> waiting, parcel on 4
r = runCards(roundB, ['give', 'turn', 'forward', 'forward']);
assert.equal(r.result, 'waiting');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.parcel]), [
  ['put-down', 4, 4], ['turn', 4, 4], ['move', 3, 4], ['move', 2, 4],
]);

// Row 10: B · turn, forward, forward, give, pickup, forward -> post-delivery trailing cards run cleanly
r = runCards(roundB, ['turn', 'forward', 'forward', 'give', 'pickup', 'forward']);
assert.equal(r.result, 'delivered');
assert.deepEqual(r.steps.map(s => [s.event, s.at, s.carrying, s.parcel]), [
  ['turn', 4, true, 'carried'], ['move', 3, true, 'carried'], ['move', 2, true, 'carried'],
  ['delivered', 2, false, 'bear'], ['grab-air', 2, false, 'bear'], ['move', 1, false, 'bear'],
]);

// Round C winning row & Show me demo steps
assert.equal(runCards(roundC, ['forward', 'pickup', 'turn', 'forward', 'forward', 'give']).result, 'delivered');
assert.equal(runCards(pack.cards.sample, ['give', 'forward']).result, 'waiting');
assert.equal(runCards(pack.cards.sample, ['forward', 'give']).result, 'delivered');

// 3. Invalid inputs return null; existing trip() unchanged
assert.equal(runCards(roundA, Array(MAX_CARDS + 1).fill('forward')), null, '9 cards rejected');
assert.equal(runCards(roundA, ['jump']), null, 'unknown card rejected');
// Sparse arrays must not evade validation (Array.every skips holes)
// eslint-disable-next-line no-sparse-arrays
const sparse = ['give', , 'turn'];
assert.equal(runCards(roundA, sparse), null, 'sparse card array rejected by runCards');
assert.equal(readCards(sparse), undefined, 'sparse card array rejected by readCards');
assert.equal(readStory({page: true, cards: sparse}).cards, undefined, 'sparse story.cards dropped by readStory');
assert.equal(runCards({...roundA, start: 6}, ['forward']), null, 'stop 6 rejected');
assert.equal(runCards({...roundA, start: 3, bear: 3}, ['forward']), null, 'start === bear rejected');
assert.equal(runCards({...roundA, parcel: 3, bear: 3}, ['forward']), null, 'parcel === bear rejected');
assert.equal(runCards({...roundA, facing: 0}, ['forward']), null, 'bad facing rejected');
assert.equal(runCards(null, ['forward']), null);
assert.equal(trip(0, 3, 3).result, 'catch');

// 4. Whole-field lenient readStory for story.cards + no Act II offer leakage
assert.deepEqual(readCards(['forward', 'give']), ['forward', 'give']);
assert.deepEqual(readStory({cards: ['forward', 'give']}), {cards: ['forward', 'give']});
for (const bad of [[], Array(9).fill('forward'), ['forward', 'bogus'], 'forward', 42, {a: 1}, null]) {
  assert.equal(readCards(bad), undefined, `bad cards ${JSON.stringify(bad)} must drop whole field`);
  const s = readStory({page: true, market: true, cards: bad});
  assert.deepEqual(s, {page: true, market: true}, 'sibling story fields must survive bad cards');
}
// story.cards is NOT an Act II offer
const twoOffersPlusCards = {page: true, market: true, birthday: true, cards: ['forward', 'give']};
assert.equal(offers(twoOffersPlusCards).length, 2);
assert.equal(canCelebrate(twoOffersPlusCards), false);

// 5. Portable export / restore round-trip via farm-data.mjs
const progress = emptyProgress();
const mockRound = {
  close() {},
  isMended() { return false; },
  bag: {petal: 0, acorn: 0},
  pot: {},
  picked: new Set(),
  places: {},
};
loadRound(mockRound, progress);
mockRound.story = {...mockRound.story, cards: ['give', 'forward']};
const saved = applyRound(progress, mockRound);
assert.deepEqual(saved.story.cards, ['give', 'forward']);
const copyJson = makeCopy(saved);
const restored = previewCopy(copyJson);
assert.equal(restored.status, 'ready');
assert.deepEqual(restored.progress.story.cards, ['give', 'forward']);

// Re-pinning replaces cleanly via applyRound
mockRound.story = {...mockRound.story, cards: ['turn', 'forward', 'forward', 'give']};
const replaced = applyRound(saved, mockRound);
assert.deepEqual(replaced.story.cards, ['turn', 'forward', 'forward', 'give']);

assert.equal(CARD_CODES.length, 4);
console.log('Clockwork cards: all 10 traces, invalid inputs, whole-field lenient story.cards, Act II isolation, and portable copy passed.');
