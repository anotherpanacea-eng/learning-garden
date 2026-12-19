import assert from 'node:assert/strict';
import {draw, starter, swap, tally} from '../dist/world/wind-bag-core.mjs';
import {raceAt, raceTime} from '../dist/world/regatta-core.mjs';

const empty = {duck: 0, tie: 0, boat: 0, recent: []};
assert.deepEqual(starter, [1, 2, 2, 3]);
assert.deepEqual(tally(starter), {duck: 1, tie: 2, boat: 1});
assert.deepEqual(tally(swap(0, 3)), {duck: 0, tie: 2, boat: 2});
for (const slot of [1, 2]) assert.deepEqual(tally(swap(slot, 3)), {duck: 1, tie: 1, boat: 2});
assert.equal(tally(swap(3, 1)).boat, 0);
for (const strength of [1, 2, 3]) {
  const {beak, bow} = raceAt(1, strength, raceTime(strength));
  assert.equal(tally([strength])[beak > bow ? 'duck' : beak === bow ? 'tie' : 'boat'], 1);
}

// Enumerate the four choices at each draw. Each physical tile occupies one
// quarter of the interval. Duplicate Breezes remain separate choices.
let ties = 0, allDuck = 0;
for (let n = 0; n < 256; n++) {
  const indices = [0, 2, 4, 6].map(shift => (n >> shift) & 3);
  let calls = 0;
  const log = draw(starter, empty, 4, () => indices[calls++] / 4);
  assert.equal(calls, 4);
  assert.deepEqual(log.recent, indices.map(i => starter[i]));
  assert.equal(log.duck + log.tie + log.boat, 4);
  ties += log.tie;
  if (log.duck === 4) allDuck++;
}
assert.equal(ties / 256, 2);
assert.equal(allDuck, 1);
const four = draw(starter, empty, 4, () => .99999);
assert.deepEqual(draw(starter, four, 1, () => 0), {duck: 1, boat: 4, tie: 0, recent: [3, 3, 3, 1]});
assert.deepEqual(four.recent, [3, 3, 3, 3]);
assert.deepEqual(empty.recent, []);
console.log('Wind bag: 256 four-draw runs, repeated tiles, tradeoffs and regatta finishes passed.');
