import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {address, atWindow, exampleFor, readQuay, samePicture, signs} from '../dist/world/quay-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';

const pack = JSON.parse(readFileSync(new URL('../dist/world/content/bell-boat.json', import.meta.url)));
const windows = [
  ['flower', 'above', 'pinwheel'], ['moon', 'below', 'star'], ['loaf', 'below', 'flowers'],
  ['moon', 'above', 'pinwheel'], ['flower', 'below', 'flowers'], ['loaf', 'above', 'star'],
];
assert.deepEqual(signs, ['loaf', 'flower', 'moon']);
assert.deepEqual(pack.requests.map(address), windows.map(([sign, level, gift]) => ({sign, level, gift})));
for (const [i, card] of pack.requests.entries()) {
  const [house, row] = windows[i];
  const practice = address(exampleFor(pack.examples, card));
  assert.deepEqual(practice, house === 'flower' ? {sign: 'loaf', level: 'below', gift: 'pinwheel'} :
    {sign: 'flower', level: 'above', gift: 'star'});
  for (const [sign, level] of windows) {
    const expected = sign !== house ? 'pigeon' : level !== row ? 'washing' : 'gift';
    assert.equal(atWindow(address(card), sign, level), expected);
  }
}
for (const bad of [{from: 'loaf', across: -1}, {from: 'moon', across: 1}, {from: 'house'},
    {across: 2}, {across: '0'}, {gift: 'moon'}, {level: 'left'}]) {
  assert.equal(address({...pack.requests[0], ...bad}), undefined);
}
assert.equal(atWindow(undefined, 'moon', 'above'), undefined);
assert.equal(atWindow(address(pack.requests[0]), 'moon', 'sideways'), undefined);

const round = new CauldronRound();
const old = {...emptyProgress(), day: {phase: 'hang', colour: 'blue'}, marsh: {morning: 2, later: 1},
  mail: {carried: 'shell', delivered: 'star'}, bag: {acorn: 2, petal: 1}};
for (const [sign, level] of windows) {
  for (const gift of ['pinwheel', 'star', 'flowers']) {
    const quay = {sign, level, gift};
    const town = {...old, quay: {...quay, extra: 'omit'}};
    loadRound(round, town);
    assert.deepEqual(round.quay, quay);
    assert.ok(samePicture(round.quay, quay));
    for (const key of ['sign', 'level', 'gift']) assert.ok(!samePicture(quay, {...quay, [key]: 'other'}));
    const kept = previewCopy(makeCopy(applyRound(town, round))).progress;
    assert.deepEqual(kept.quay, quay);
    for (const key of ['day', 'mail', 'marsh', 'bag']) assert.deepEqual(kept[key], old[key]);
  }
}
for (const quay of [null, false, [], 'moon', {}, {sign: 'flower', level: 'above'},
    {sign: 'lamp', level: 'below', gift: 'star'}, {sign: 'moon', level: 'up', gift: 'pinwheel'},
    {sign: 'loaf', level: 'above', gift: ['flowers']}]) {
  assert.equal(readQuay(quay), undefined);
  const copy = previewCopy(JSON.stringify({format: 'learning-garden-world-farm', version: 1, progress: {...old, quay}}));
  assert.equal(copy.status, 'ready');
  assert.ok(!('quay' in copy.progress));
  assert.deepEqual(copy.progress.mail, old.mail);
}
loadRound(round, old);
assert.equal(round.quay, undefined);
console.log('Bell boat: six addresses, separate practice, every window, all free pictures and isolated recovery passed.');
