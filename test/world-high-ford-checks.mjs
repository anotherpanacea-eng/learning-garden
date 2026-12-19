import assert from 'node:assert/strict';
import {start, post, step} from '../dist/world/high-ford-core.mjs';

assert.equal(step(start(), 'back'), null);
assert.equal(step(start(), 'cross'), null);
assert.equal(step(start(), 'ribbon'), null);
function fork(s, colour, side, at) {
  assert.deepEqual(post(s), {colour, side});
  const missed = step(s, side === 'left' ? 'right' : 'left');
  assert.ok(missed.dead);
  assert.equal(step(missed, 'guide'), null);
  assert.equal(step(missed, side), null);
  assert.deepEqual(step(missed, 'back'), s);
  const next = step(s, side);
  assert.equal(next.at, at);
  assert.deepEqual(step(s, 'guide'), next);
  return next;
}
const second = fork(start(), 'Blue', 'left', 1);
const ford = fork(second, 'Gold', 'right', 2);
assert.deepEqual(step(ford, 'back'), second);
assert.equal(step(ford, 'cross'), null);
for (const mark of ['cairn','ribbon','guide']) {
  const marked = step(ford, mark);
  assert.equal(marked.mark, mark);
  assert.equal(step(marked, 'back').mark, mark);
  const dock = step(marked, 'cross');
  assert.equal(dock.at, 3);
  const home = step(dock, 'return');
  assert.deepEqual(step(home, 'back'), dock);
  assert.equal(home.mark, mark);
  assert.equal(step(home, 'ribbon').mark, 'ribbon');
  const gold = step(home, 'cross');
  assert.deepEqual(step(gold, 'back'), home);
  const blue = fork(gold, 'Gold', 'left', 0);
  const gate = fork(blue, 'Blue', 'right', -1);
  assert.deepEqual(step(dock, 'ferry'), gate);
  assert.deepEqual(step(gate, 'again'), {...start(), mark});
  assert.equal(start().mark, null);
}
console.log('High Ford free walk: two directions, reversible turns, crossing marks and ferry passed.');
