import assert from 'node:assert/strict';
import {pathsAt, histories, rainOrder, knocks} from '../dist/world/sound-paths-core.mjs';

assert.deepEqual(pathsAt([2, 4], 2), [
  {walked: 2, left: 0, first: true},
  {walked: 2, left: 2, first: false},
]);
for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) {
  for (let step = 0; step <= 5; step++) {
    const paths = pathsAt([a, b], step);
    assert.deepEqual(paths.map(p => p.walked + p.left), [a, b]);
    assert.deepEqual(paths.map(p => p.left), [Math.max(a - step, 0), Math.max(b - step, 0)]);
    assert.deepEqual(paths.map(p => p.first), [step >= a && a <= b, step >= b && b <= a]);
  }
}
assert.deepEqual(histories, [[1, 3, 5], [1, 3, 2], [1, 4, 2]]);
assert.deepEqual(rainOrder, ['Drops join', 'Rain falls', 'Water gathers']);
assert.deepEqual(knocks, [[1, 4], [4, 1]]);
console.log('Rain order, 25 paired paths, spare pair, equal starts with changed endings and reversed knocks passed.');
