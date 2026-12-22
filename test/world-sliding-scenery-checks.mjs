import assert from 'node:assert/strict';
import {slide, visit, chooseCase, atCloseWindow, fairTest} from '../dist/world/sliding-scenery-core.mjs';

for (const [mat, high, low] of [['board', 6, 3], ['felt', 4, 2], ['rug', 2, 1]]) {
  for (const [mark, tile] of [['high', high], ['low', low]]) {
    const run = slide(mat, mark);
    assert.equal(run.tile, tile);
    assert.equal(atCloseWindow(run), mat === 'board' && mark === 'low');
  }
}
for (const [mat, top, middle] of [['a', 5, 3], ['b', 3, 2]]) {
  assert.equal(slide(mat, 'top').tile, top);
  assert.equal(slide(mat, 'middle').tile, middle);
}
for (let mask = 0; mask < 8; mask++) {
  assert.equal(fairTest({crate: !!(mask & 1), mark: !!(mask & 2), mat: !!(mask & 4)}), mask === 7);
}
const state = visit('work');
assert.equal(state.current, 'mats');
assert.equal(visit('plan').current, 'close');
state.mats.predict = 'rug';
state.mats.runs.push(slide('rug', 'high'));
const kept = structuredClone(state.mats);
assert.deepEqual(chooseCase(state, 'pip').runs, [
  {mat: 'board', mark: 'high', tile: 6}, {mat: 'felt', mark: 'low', tile: 2},
]);
chooseCase(state, 'close').runs.push(slide('board', 'low'));
assert.deepEqual(chooseCase(state, 'mats'), kept);
assert.equal(visit('pictures').mats.runs.length, 0);
console.log('Sliding scenery tables, comparisons and visit isolation passed.');
