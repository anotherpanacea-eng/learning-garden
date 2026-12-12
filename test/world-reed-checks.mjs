import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readMarsh, pinClip, changeAtPost, frameMark, readMail, sealLetter, giveToDot} from '../dist/world/reed-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy, readableProgress} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';

const pack = JSON.parse(readFileSync(new URL('../dist/world/content/reed-post.json', import.meta.url)));
assert.deepEqual(pack.visits.map(changeAtPost), ['higher', 'lower', 'same']);
assert.equal(changeAtPost(pack.example), 'higher');
for (let morning = 0; morning <= 5; morning++) {
  for (let later = 0; later <= 5; later++) {
    const pair = {morning, later};
    assert.deepEqual(readMarsh(pair), pair);
    const direction = Math.sign(later - morning) + 1;
    assert.equal(changeAtPost(pair), ['lower', 'same', 'higher'][direction]);
    assert.equal(pinClip(morning, later), ['below', 'pin', 'above'][direction]);
  }
}
for (const bad of [null, true, -1, 6, 2.5, '4', NaN, Infinity]) {
  assert.equal(pinClip(bad, 0), null);
  assert.equal(changeAtPost({morning: 0, later: bad}), null);
  assert.equal(readMarsh({morning: bad, later: 2}), undefined);
  assert.equal(frameMark(bad, 4.8), null);
}
const storm = pack.post.estimate / pack.post.step;
assert.deepEqual(pack.post, {reference: 'ordinary level', unit: 'cm', step: 50, max: 250, estimate: 240, approximate: true});
assert.match(pack.parcel, /Nuria estimates this storm’s highest mark at about 240 cm above Vadoalto’s fixed ordinary level/);
assert.deepEqual([0, 1, 2, 3, 4].map(n => frameMark(n, storm)), ['below', 'below', 'below', 'below', 'print']);
assert.deepEqual([0, 1, 2, 3, 4].map(n => frameMark(n, 1.5)), ['below', 'print', 'above', 'above', 'above']);
for (const mark of [0, 1, 5, 5.1, '4.8', NaN]) assert.equal(frameMark(0, mark), null);
assert.equal(frameMark(5, storm), null);

for (const seal of ['shell', 'leaf', 'star']) {
  const carried = sealLetter(undefined, seal);
  assert.deepEqual(carried, {carried: seal});
  assert.equal(sealLetter(carried, seal), null);
  assert.equal(giveToDot(carried, 'mill'), null);
  const delivered = giveToDot(carried, 'ferry');
  assert.deepEqual(delivered, {delivered: seal});
  assert.equal(giveToDot(delivered, 'ferry'), null);
  for (const next of ['shell', 'leaf', 'star']) {
    const both = sealLetter(delivered, next);
    assert.deepEqual(both, {carried: next, delivered: seal});
    assert.deepEqual(giveToDot(both, 'ferry'), {delivered: next});
    assert.deepEqual(delivered, {delivered: seal});
  }
}
for (const bad of [null, false, 0, {}, [], 'bird', '__proto__', ['leaf']]) {
  assert.equal(sealLetter(undefined, bad), null);
  assert.equal(readMail({carried: bad}), undefined);
  assert.deepEqual(readMail({delivered: bad, carried: 'leaf'}), {carried: 'leaf'});
  assert.deepEqual(readMail({delivered: 'star', carried: bad}), {delivered: 'star'});
}

const round = new CauldronRound();
const previous = {...emptyProgress(), day: {phase: 'fly', lantern: 'coral', colour: 'leaf'},
  bridge: {span: 4, length: 5}, supper: {guests: 3, bites: 2}, ribbons: {part: ['gold'], repeats: 8},
  marsh: {morning: 5, later: 0}, mail: {carried: 'star', delivered: 'leaf'}};
const original = structuredClone(previous);
loadRound(round, previous);
assert.deepEqual(previous, original);
const copy = previewCopy(makeCopy(applyRound(previous, round))).progress;
for (const key of ['day', 'bridge', 'supper', 'ribbons', 'marsh', 'mail']) assert.deepEqual(copy[key], previous[key]);
const damaged = {...previous, marsh: {morning: 2, later: 6}, mail: {carried: {}, delivered: 'shell', subject: 'omit'}};
assert.ok(readableProgress(damaged));
loadRound(round, damaged);
assert.equal(round.marsh, undefined);
assert.deepEqual(round.mail, {delivered: 'shell'});
assert.deepEqual(round.day, previous.day);
assert.deepEqual(previewCopy(makeCopy(damaged)).progress.mail, {delivered: 'shell'});
const imported = previewCopy(JSON.stringify({format: 'learning-garden-world-farm', version: 1, progress: damaged})).progress;
assert.ok(!('marsh' in imported));
assert.deepEqual(imported.mail, {delivered: 'shell'});
loadRound(round, emptyProgress());
assert.equal(round.marsh, undefined);
assert.equal(round.mail, undefined);
console.log('Reed post: all 36 pairs, frame registration, seal changes, delivery and farm recovery passed.');
