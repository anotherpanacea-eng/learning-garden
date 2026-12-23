import assert from 'node:assert/strict';
import {
  slide, visit, chooseCase, record, changedBoth, atCloseWindow, byWindow, beforeFlour, crate, recordCrate, give, windows, flourTile,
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

// Each run is told against its window, so a hit is confirmed on its own run.
assert.deepEqual(['board', 'felt', 'rug'].map(mat => byWindow(slide(mat, 'high').tile, windows.mats)), ['past', 'at', 'short']);
assert.deepEqual(['board', 'felt', 'rug'].map(mat => byWindow(slide(mat, 'low').tile, windows.close)), ['at', 'short', 'short']);

// The mill table, and the flour marker standing on tile 4 (707 §6).
for (const [mat, top, middle] of [['a', 5, 3], ['b', 3, 2]]) {
  assert.equal(slide(mat, 'top').tile, top);
  assert.equal(slide(mat, 'middle').tile, middle);
}
assert.deepEqual([3, 4, 5].map(tile => beforeFlour({tile})), [true, false, false]);
for (let mask = 0; mask < 8; mask++) {
  const test = crate();
  test.same = {crate: !!(mask & 1), mark: !!(mask & 2), mat: !!(mask & 4)};
  recordCrate(test, slide('a', 'top'));
  test.same.crate = test.same.mark = test.same.mat = true;
  recordCrate(test, slide('b', 'top'));
  assert.deepEqual(test.runs.map(r => r.fair), [mask === 7, mask === 7]);
  assert.equal(give(test.runs, 'b', 'before'), mask === 7 ? 'given' : 'test first');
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

// Compare the actual markers, including out-of-order tests and replacements.
const mill = crate();
const offer = () => give(mill.runs, 'b', 'before');
assert.equal(offer(), 'test first');
recordCrate(mill, slide('a', 'top'));
recordCrate(mill, slide('b', 'top'));
assert.equal(offer(), 'test first');
mill.same = {crate: true, mark: true, mat: true};
recordCrate(mill, slide('b', 'middle'));
recordCrate(mill, slide('b', 'middle'));
assert.equal(mill.runs.at(-1).fair, false);
recordCrate(mill, slide('a', 'top'));
assert.ok(mill.runs.every(r => !r.fair));
assert.equal(offer(), 'test first');
recordCrate(mill, slide('a', 'middle'));
assert.ok(mill.runs.filter(r => r.mark === 'middle').every(r => r.fair));
assert.equal(offer(), 'middle only');
assert.equal(give(mill.runs, 'a', 'rough'), 'middle only');
recordCrate(mill, slide('b', 'top'));
assert.equal(offer(), 'given');
assert.equal(give(mill.runs, 'a', 'before'), 'look again');
for (const reason of ['farthest', 'rough']) assert.equal(give(mill.runs, 'b', reason), 'evidence');
mill.same.mark = false;
recordCrate(mill, slide('a', 'top'));
assert.equal(mill.runs.length, 4);
assert.ok(mill.runs.filter(r => r.mark === 'top').every(r => !r.fair));
assert.equal(offer(), 'middle only');
recordCrate(mill, slide('b', 'middle'));
assert.equal(offer(), 'test first');
mill.same.mark = true;
recordCrate(mill, slide('a', 'top'));
recordCrate(mill, slide('b', 'middle'));
assert.equal(offer(), 'given', 'a later middle test must not hide a fair top pair');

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
