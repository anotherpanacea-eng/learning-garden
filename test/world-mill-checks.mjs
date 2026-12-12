import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossing, readBridge} from '../dist/world/mill-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy, readableFarm} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {advanceDay} from '../dist/world/valley-core.mjs';

const content = JSON.parse(readFileSync(new URL('../dist/world/content/mill.json', import.meta.url)));
const expected = [
  ['flour', 2, ['short', 'short', 'fit', 'long', 'long', 'long']],
  ['apples', 4, ['short', 'short', 'short', 'short', 'fit', 'long']],
  ['parcels', 3, ['short', 'short', 'short', 'fit', 'long', 'long']],
];
assert.equal(content.loads.length, expected.length);
for (const [index, {cargo, span}] of content.loads.entries()) {
  const [item, width, results] = expected[index];
  assert.deepEqual([cargo, span], [item, width]);
  results.forEach((result, length) => {
    assert.equal(crossing(span, length), result);
    const bridge = {span, length};
    assert.deepEqual(readBridge(bridge), result === 'short' ? undefined : bridge);
  });
}
assert.equal(crossing(1, 1), 'fit');
assert.equal(crossing(1, 2), 'long');
for (const invalid of [undefined, null, true, -1, 1.5, 6, '3', NaN, Infinity]) {
  assert.equal(crossing(2, invalid), null);
  assert.equal(crossing(invalid, 3), null);
}
assert.equal(crossing(0, 2), null);

const progress = {...emptyProgress(), bag: {acorn: 3}, places: {barn: {state: 'mended', colour: 2, version: 1}},
  day: {phase: 'dusk', lantern: 'coral', pennant: 'blue'}, extra: 1};
const round = new CauldronRound();
const kept = {span: 5, length: 5}; // An old case absent from the new pack.
loadRound(round, {...progress, bridge: {...kept, label: 'ignore'}});
assert.deepEqual(round.bridge, kept);
round.day = advanceDay(round.day, 'dusk');
const morning = applyRound(progress, round);
assert.equal(morning.extra, 1);
const restored = previewCopy(makeCopy(morning)).progress;
assert.deepEqual(restored.bridge, kept);
assert.equal(restored.day.phase, 'paper');
assert.deepEqual(restored.places, progress.places);
for (const bad of [null, [], '1', {span: 1}, {span: 2, length: 1}, {span: 1, length: '3'},
  {span: 0, length: 2}, {span: 2, length: 3.5}, {span: 3, length: 12}]) {
  const source = {...progress, bridge: bad};
  const old = structuredClone(source);
  const farm = {id: 'pond', picture: '1', version: 1, revision: 3, progress: source};
  assert.ok(readableFarm(farm));
  loadRound(round, source);
  assert.equal(round.bridge, undefined);
  assert.deepEqual(round.day, progress.day);
  assert.equal(round.bag.acorn, 3);
  assert.deepEqual(source, old);
  assert.equal(previewCopy(makeCopy(source)).progress.bridge, undefined);
  assert.equal(previewCopy(JSON.stringify({format: 'learning-garden-world-farm', version: 1, progress: source})).progress.bridge, undefined);
}
loadRound(round, restored);
assert.deepEqual(round.bridge, kept);
loadRound(round, progress);
assert.equal(round.bridge, undefined);
console.log('Mill: all cuts, overshoot, worked example, historical bridges, isolated repair, copy and morning passed.');
