import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trip} from '../dist/world/clockwork-core.mjs';

const pack = JSON.parse(readFileSync(new URL('../dist/world/content/window.json', import.meta.url)));
assert.deepEqual(pack.rounds.slice(0, 2), [{start: 0, bear: 3}, {start: 5, bear: 1}]);
assert.deepEqual(pack.sample, {start: 0, bear: 2});
const distances = new Set();
for (const {start, bear} of [...pack.rounds, pack.sample]) {
  const distance = Math.abs(bear - start);
  distances.add(distance);
  assert.ok(distance >= 1 && distance <= 5);
  assert.ok(distance === 5 || (bear >= 1 && bear <= 4));
  assert.equal(trip(start, bear, distance).result, 'catch');
}
assert.deepEqual([...distances].sort(), [1, 2, 3, 4, 5]);
assert.deepEqual(Object.keys(pack.deliveries).sort(), ['bakery', 'books', 'flowers', 'sweets', 'toys']);
for (const [business, item] of Object.entries({toys: 'duck', bakery: 'cake', flowers: 'bouquet', books: 'book', sweets: 'lolly'})) {
  assert.equal(pack.deliveries[business].item, item);
  assert.ok(pack.deliveries[business].finish.length > 0);
}
assert.deepEqual(Object.keys(pack.mishaps).sort(), ['past', 'short', 'sleep']);
for (const text of Object.values(pack.mishaps)) assert.ok(typeof text === 'string' && text.length > 0);

// Check every reachable trip against independently counted stop sequences.
for (let at = 0; at <= 5; at++) {
  for (let bear = 0; bear <= 5; bear++) {
    if (at === bear) {
      assert.equal(trip(at, bear, 0), null);
      continue;
    }
    const stops = at < bear
      ? Array.from({length: 5 - at}, (_, i) => at + i + 1)
      : Array.from({length: at}, (_, i) => at - i - 1);
    const distance = stops.indexOf(bear) + 1;
    for (let wind = 0; wind <= stops.length; wind++) {
      const result = wind === 0 ? 'sleep' : wind < distance ? 'short' : wind > distance ? 'past' : 'catch';
      assert.deepEqual(trip(at, bear, wind), {
        direction: at < bear ? 1 : -1, distance, limit: stops.length,
        end: wind === 0 ? at : stops[wind - 1], result,
      });
    }
    assert.equal(trip(at, bear, stops.length + 1), null);
  }
}
// A short trip continues from its new stop; an overrun turns towards Bear.
assert.deepEqual(trip(0, 3, 2), {direction: 1, distance: 3, limit: 5, end: 2, result: 'short'});
assert.equal(trip(2, 3, 1).result, 'catch');
assert.deepEqual(trip(0, 3, 5), {direction: 1, distance: 3, limit: 5, end: 5, result: 'past'});
assert.deepEqual(trip(5, 3, 2), {direction: -1, distance: 2, limit: 5, end: 3, result: 'catch'});
assert.deepEqual(trip(5, 1, 5), {direction: -1, distance: 4, limit: 5, end: 0, result: 'past'});
assert.equal(trip(0, 1, 1).result, 'catch');
for (const invalid of [undefined, null, true, false, '2', -1, 6, 1.5, NaN, Infinity, {}, []]) {
  assert.equal(trip(invalid, 3, 1), null);
  assert.equal(trip(0, invalid, 1), null);
  assert.equal(trip(0, 3, invalid), null);
}
console.log('Clockwork: authored deliveries, all six-stop trips, zero wind, continuation, overshoot, reversal and boundaries passed.');
