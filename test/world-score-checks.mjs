import assert from 'node:assert/strict';
import {chapter} from '../dist/world/score.mjs';
import {runtimePaths} from '../scripts/build-world-offline.mjs';

for (const story of [undefined, {}, {parcel: true, tables: 6}, {arrival: {choice: 'storm'}}]) {
  assert.equal(chapter(story), 1);
}
assert.equal(chapter({page: true}), 2);
assert.equal(chapter({arrival: {choice: 'mended'}}), 2);
assert.equal(chapter({arrival: {choice: 'letter'}}), 3);
assert.equal(chapter({page: true, celebrated: true}), 3);
for (const [index, act] of ['III', 'IV', 'V', 'VI'].entries()) {
  const started = {started: true, page: true};
  assert.equal(chapter({acts: {[act]: started}}), index + 3);
  assert.equal(chapter({acts: {[act]: {...started, ended: true}}}), Math.min(6, index + 4));
}
for (let act = 1; act <= 6; act++) {
  for (const kind of ['Theme', 'Place', 'Moment']) {
    assert.ok(runtimePaths.includes('music/0' + act + '-' + kind + '.mp3'));
  }
}
console.log('Six chapters follow story progress and include all 18 cues offline.');
