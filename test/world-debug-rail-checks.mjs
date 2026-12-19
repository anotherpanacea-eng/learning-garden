import assert from 'node:assert/strict';
import {runCards} from '../dist/world/clockwork-core.mjs';
import {spare} from '../dist/world/seed-owl-core.mjs';
import {compareBeds, compareRows, demo, demoRow, doorstep, original, repaired, tests} from '../dist/world/debug-rail-core.mjs';

const failed = runCards(doorstep, original);
assert.deepEqual(failed.steps.map(s => s.event), ['grab-air', 'move', 'move', 'empty-paws']);
assert.equal(failed.steps[0].parcel, 1);
assert.equal(failed.steps.at(-1).parcel, 1);
assert.equal(runCards(doorstep, repaired).result, 'delivered');
assert.equal(runCards(doorstep, ['turn', 'turn', ...repaired, 'turn', 'turn']).result, 'delivered');
assert.equal(runCards(doorstep, [...repaired, ...repaired, 'turn']), null);
assert.deepEqual(runCards(demo, demoRow).steps.map(s => [s.at, s.event]), [[3, 'turn'], [2, 'move'], [2, 'delivered']]);

for (const [parcel, a, b] of [[2, false, true], [1, true, false], [4, false, false]]) {
  const trial = compareRows(parcel);
  assert.equal(trial.a.result === 'delivered', a);
  assert.equal(trial.b.result === 'delivered', b);
  assert.equal(trial.split, a !== b);
}
assert.equal(compareRows(3), null);

for (const [feature, odd, plan] of [['colour', 'red beans', 'marsh'], ['shape', 'striped hull', 'orchard']]) {
  const split = tests[feature].filter(packet => compareBeds(packet, feature).split);
  assert.deepEqual(split.map(p => p.name), [odd]);
  assert.equal(compareBeds(split[0], feature).plan, plan);
  for (const packet of tests[feature]) assert.equal(compareBeds(packet, feature).b, packet.bed);
}
assert.deepEqual(compareBeds(spare, 'shape'), {a: 'orchard', b: 'marsh', split: true, plan: 'marsh'});
console.log('Bobbin’s original, repair, alternate delivery, parcel reversal and both seed counterexamples passed.');
