import assert from 'node:assert/strict';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, playPreferences, previewCopy} from '../dist/world/farm-data.mjs';
import {canChooseArrival} from '../dist/world/story-layer-core.mjs';

const round = new CauldronRound();
for (const math of ['pictures', 'work', 'plan']) {
  for (const reading of ['short', 'longer', 'original']) {
    const farm = {...emptyProgress(), mathChoice: math, story: {reading}};
    loadRound(round, farm);
    assert.deepEqual(playPreferences(round), {math, reading});
    const saved = applyRound(farm, round);
    assert.equal(canChooseArrival(saved.story), true);
    assert.equal(canChooseArrival({...saved.story, parcel: true}), false);
    const copy = previewCopy(makeCopy(saved));
    assert.equal(copy.status, 'ready');
    assert.deepEqual(playPreferences(copy.progress), {math, reading});
  }
}

// Switching visits resets both dimensions. Opening a farm never writes defaults.
const blank = emptyProgress();
loadRound(round, blank);
assert.deepEqual(playPreferences(round), {math: 'pictures', reading: 'short'});
const saved = applyRound(blank, round);
assert.ok(!Object.hasOwn(saved, 'mathChoice'));
assert.ok(!saved.story);
const older = {...blank, story: {reading: 'original', parcel: true, unfamiliar: {ink: 3}}};
loadRound(round, older);
assert.deepEqual(playPreferences(round), {math: 'pictures', reading: 'original'});
round.mathChoice = 'work';
assert.deepEqual(applyRound(older, round).story, older.story);

for (const unknown of [null, 5, 'future', ['plan'], {words: 2}]) {
  const farm = {...blank, mathChoice: unknown, story: {reading: unknown, parcel: true}};
  loadRound(round, farm);
  assert.deepEqual(playPreferences(round), {math: 'pictures', reading: 'short'});
  const updated = applyRound(farm, round);
  assert.deepEqual(updated.mathChoice, unknown);
  assert.deepEqual(updated.story, farm.story);
  const copy = previewCopy(makeCopy(updated));
  assert.equal(copy.status, 'ready');
  assert.ok(!Object.hasOwn(copy.progress, 'mathChoice'));
  assert.deepEqual(copy.progress.story, {parcel: true});
}
console.log('Farm choices: independent math and reading, arrivals, older saves, copies and unknown values passed.');
