import assert from 'node:assert/strict';
import {
  slide, visit, chooseCase, record, changedBoth, atCloseWindow, beforeFlour, fairTest, give, windows, flourTile,
} from '../dist/world/sliding-scenery-core.mjs';

// Every mat × mark pair returns the 707 §3 tile; only board-low stops at 3.
for (const [mat, high, low] of [['board', 6, 3], ['felt', 4, 2], ['rug', 2, 1]]) {
  for (const [mark, tile] of [['high', high], ['low', low]]) {
    const run = slide(mat, mark);
    assert.equal(run.tile, tile);
    assert.equal(atCloseWindow(run), mat === 'board' && mark === 'low');
  }
}
assert.deepEqual([windows.mats, windows.close, flourTile], [4, 3, 4]);

// The mill table, and the flour marker standing on tile 4 (707 §6).
for (const [mat, top, middle] of [['a', 5, 3], ['b', 3, 2]]) {
  assert.equal(slide(mat, 'top').tile, top);
  assert.equal(slide(mat, 'middle').tile, middle);
}
assert.deepEqual([3, 4, 5].map(tile => beforeFlour({tile})), [true, false, false]);
for (let mask = 0; mask < 8; mask++) {
  assert.equal(fairTest({crate: !!(mask & 1), mark: !!(mask & 2), mat: !!(mask & 4)}), mask === 7);
}

// One marker per mat and mark; a repeat moves to the end without adding one.
const runs = [];
assert.equal(record(runs, slide('felt', 'high')), null);
record(runs, slide('board', 'high'));
assert.deepEqual(record(runs, slide('felt', 'high')), slide('board', 'high'));
assert.deepEqual(runs.map(r => r.mat), ['board', 'felt']);
for (let i = 0; i < 5; i++) record(runs, slide('rug', 'high'));
assert.equal(runs.length, 3);

// "Changed both" compares with the most recent run only.
assert.equal(changedBoth(slide('felt', 'high'), slide('board', 'low')), true);
assert.equal(changedBoth(slide('board', 'high'), slide('board', 'low')), false);
assert.equal(changedBoth(null, slide('board', 'low')), false);
const close = [];
record(close, slide('felt', 'high'));
record(close, slide('board', 'high'));
assert.equal(changedBoth(close.at(-1), slide('board', 'low')), false, 'an older run must not count');

// Giving the miller a mat: refused with no runs, with unfair runs, with a top
// run of only one mat, or with middle-mark runs; accepted for B after fair top runs.
const fair = (mat, mark, ok = true) => ({...slide(mat, mark), fair: ok});
assert.equal(give([], 'b', 'before'), 'test first');
assert.equal(give([fair('a', 'top', false), fair('b', 'top', false)], 'b', 'before'), 'test first');
assert.equal(give([fair('b', 'top')], 'b', 'before'), 'test first');
assert.equal(give([fair('a', 'middle'), fair('b', 'middle')], 'b', 'before'), 'test first');
const both = [fair('a', 'top'), fair('b', 'top')];
assert.equal(give(both, 'b', 'before'), 'given');
assert.equal(give(both, 'a', 'before'), 'look again');
for (const reason of ['farthest', 'rough']) assert.equal(give(both, 'b', reason), 'evidence');

// Case state, Pip's pair, and visit isolation.
const state = visit('work');
assert.equal(state.current, 'mats');
assert.equal(visit('pictures').current, 'mats');
assert.equal(visit('plan').current, 'close');
state.mats.predict = 'rug';
state.mats.runs.push(slide('rug', 'high'));
const kept = structuredClone(state.mats);
assert.deepEqual(chooseCase(state, 'pip').runs, [slide('board', 'high'), slide('felt', 'low')]);
assert.equal(state.pip.revealed, false);
chooseCase(state, 'close').runs.push(slide('board', 'low'));
assert.deepEqual(chooseCase(state, 'mats'), kept);
assert.equal(visit('pictures').mats.runs.length, 0);
console.log('Sliding scenery tables, markers, comparisons, the miller’s choice and visit isolation passed.');
