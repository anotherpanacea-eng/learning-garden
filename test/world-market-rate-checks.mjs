import assert from 'node:assert/strict';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy} from '../dist/world/farm-data.mjs';
import {bring, choices, example, fresh, lift, move, opening, place, pullApart, rate, spareOffered, tally}
  from '../dist/world/market-rate-core.mjs';

for (const fn of [place, lift, pullApart, bring, tally, spareOffered]) {
  for (const mat of [null, {}, {bank: -1, mat: 0, lots: 0}, {bank: 0, mat: 3, lots: 0},
    {bank: 1, mat: 0, lots: .5}, {bank: 0, mat: 0, lots: Number.MAX_SAFE_INTEGER}]) {
    assert.equal(fn(Object.freeze(mat), rate, 1), null);
  }
  for (const price of [null, {}, {baskets: 0, bundles: 2}, {baskets: 3, bundles: .5}]) {
    assert.equal(fn(Object.freeze(fresh(1)), price, 1), null);
  }
}
assert.equal(fresh(-1), null);
assert.equal(place(fresh(0), rate), null);
assert.equal(lift(fresh(1), rate), null);
assert.equal(pullApart(fresh(1), rate), null);
assert.equal(bring(fresh(1), rate, 0), null);
assert.equal(bring(fresh(1), rate, Number.MAX_SAFE_INTEGER), null);

let visit = opening();
function act(action, n = 1) {
  for (let i = 0; i < n; i++) {
    Object.freeze(visit.mat);
    visit = move(Object.freeze(visit), action);
    assert.ok(visit, action);
  }
}
function check(bank, mat, lots, baskets, bundles) {
  assert.deepEqual(visit.mat, {bank, mat, lots});
  assert.deepEqual(tally(visit.mat, rate), {baskets, bundles, lots, waiting: bank + mat});
}
check(9, 0, 0, 9, 0);
act('place');
check(8, 1, 0, 9, 0);
act('lift');
act('place', 3);
check(6, 0, 1, 9, 2);
act('place', 3);
check(3, 0, 2, 9, 4);
act('supper');
check(3, 0, 2, 9, 4);
for (const key of ['place', 'pull', 'fresh']) assert.equal(move(visit, key), null);
act('supper');
act('place', 3);
check(0, 0, 3, 9, 6);
assert.equal(move(visit, 'pip'), null);
act('keeper');
check(1, 0, 3, 10, 6);
assert.equal(move(visit, 'keeper'), null);
assert.equal(move(visit, 'landing'), null);
act('place');
check(0, 1, 3, 10, 6);
assert.equal(choices(visit).landing, true);
act('pull');
check(3, 1, 2, 10, 4);
assert.equal(move(visit, 'orchard'), null);
act('place', 3);
check(0, 1, 3, 10, 6);
assert.equal(move(visit, 'keeper'), null);
assert.equal(move(visit, 'landing', 'orchard'), null);
assert.equal(move(visit, 'later', 'orchard').answer, 'later');

const round = new CauldronRound();
const progress = emptyProgress();
loadRound(round, progress);
const original = applyRound(progress, round);
act('orchard');
round.spareVisit = visit.answer;
const before = structuredClone(visit);
assert.deepEqual(example().map(m => tally(m, rate).bundles), [4, 2, 4]);
assert.deepEqual(visit, before);
assert.equal(round.spareVisit, 'orchard');
for (const key of ['place', 'pull', 'lift', 'landing', 'orchard', 'later']) assert.equal(move(visit, key), null);
assert.deepEqual(applyRound(progress, round), original);
assert.equal(makeCopy(applyRound(progress, round)), makeCopy(original));
loadRound(round, progress);
assert.equal(round.spareVisit, undefined);
act('fresh');
act('place', 9);
check(0, 0, 3, 9, 6);
assert.equal(move(visit, 'keeper'), null);
act('pip');
assert.equal(move(visit, 'pip'), null);
act('place', 3);
check(0, 0, 4, 12, 8);
act('pull');
check(3, 0, 3, 12, 6);
assert.equal(move(visit, 'pip'), null);
act('place', 3);
assert.equal(move(visit, 'pip'), null);
visit = {...opening(), mat: fresh(11)};
act('place', 11);
check(0, 2, 3, 11, 6);
assert.equal(spareOffered(visit.mat, rate), true);
assert.equal(move(visit, 'landing'), null);
assert.equal(move(visit, 'later'), null);
