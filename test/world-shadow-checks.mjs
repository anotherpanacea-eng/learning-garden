import assert from 'node:assert/strict';
import {cast, projection, lampStop} from '../dist/world/shadow-core.mjs';

// Moving halfway to the next stop moves the shadow halfway the other way.
for (const [light, shadow] of [[208,752],[344,616],[480,480],[616,344],[752,208]]) {
  assert.deepEqual(projection(light), {x: shadow, y: 131});
}
for (const [x, stop] of [[208,0],[480,1],[752,2]]) {
  for (const offset of [-100,0,100]) assert.equal(lampStop(x + offset, 505), stop);
  assert.equal(lampStop(x, 320), -1);
  assert.equal(lampStop(x, 581), -1);
}
for (const x of [-1,344,616,961]) assert.equal(lampStop(x, 505), -1);

// A friend remembers their own trick even across someone else's turn.
const start = [null, null, null];
const first = cast(start, 0, 'air');
assert.deepEqual(start, [null, null, null]);
assert.deepEqual(first, [null, null, {school: 'air', encore: false}]);
const mixed = cast(cast(first, 2, 'invisible'), 1, 'fire');
assert.deepEqual(cast(mixed, 0, 'air'), [
  {school: 'invisible', encore: false},
  {school: 'fire', encore: false},
  {school: 'air', encore: true},
]);
assert.deepEqual(cast(cast(mixed, 0, 'air'), 0, 'air'), mixed);
assert.deepEqual(cast(mixed, 1, 'music')[1], {school: 'music', encore: false});
console.log('Shadow theatre: projection, light stops, misses and independent encores passed.');
