import assert from 'node:assert/strict';
import {fits, planTrips, testLoad} from '../dist/world/bridge-deck-core.mjs';

for (const [strip, limit] of [['pine', 4], ['reed', 3]]) {
  assert.equal(testLoad(strip, 4, 0), null);
  for (let load = 1; load <= 5; load++) {
    assert.equal(testLoad(strip, 4, load), load <= limit ? 'level' : 'sag');
    assert.equal(testLoad(strip, 2, load), null);
  }
}
const choices = (load, budget) => ['pine', 'reed'].filter(key => fits(key, budget, load));
assert.deepEqual(choices(3, 4), ['reed']);
assert.deepEqual(choices(3, 5), ['pine', 'reed']);
assert.deepEqual(choices(4, 5), ['pine']);
assert.deepEqual(choices(4, 3), []);
for (let first = 0; first <= 4; first++) {
  assert.equal(planTrips(first, 2), [1, 2, 3].includes(first));
  assert.equal(planTrips(first, 1), false);
}
console.log('Toy samples, unknown spans, all deck budgets and splits passed.');
