import assert from 'node:assert/strict';
import {SPACES, LIMIT, FRESH, TESTS, pourCover, checkPrediction, compareTest, CUP, LIDS}
  from '../dist/world/second-shower-core.mjs';

const edit = (key, cover, field, value) =>
  ({...TESTS[key], [cover]: {...TESTS[key][cover], [field]: value}});
const spills = r => [r.bare.runoffNew, r.reeds.runoffNew];

// Live constants and the original orchard pour.
assert.equal(SPACES, 8);
assert.deepEqual(LIMIT, {bare: 3, reeds: 6});
assert.deepEqual(pourCover('bare', 2, 6), {priorStored: 2, storedNew: 3, runoffNew: 3, emptySlots: 3});
assert.deepEqual(pourCover('reeds', 2, 6), {priorStored: 2, storedNew: 6, runoffNew: 0, emptySlots: 0});

// Fresh pair. One space left, so each keeps one and spills five.
for (const cover of ['bare', 'reeds']) {
  assert.deepEqual(pourCover(cover, FRESH.start, FRESH.rain),
    {priorStored: 7, storedNew: 1, runoffNew: 5, emptySlots: 0});
  assert.equal(checkPrediction(cover, 1).kind, 'right');
  assert.equal(checkPrediction(cover, FRESH.rain - 5).kind, 'right');
  assert.equal(checkPrediction(cover, 0).kind, 'under');
}
const reedsSix = checkPrediction('reeds', 6);
assert.equal(reedsSix.kind, 'over');
assert.equal(reedsSix.kept, 6, 'guess is never trimmed to the free space');
assert.equal(reedsSix.room, 1);
assert.equal(checkPrediction('bare', 6).spilled, 0);
assert.equal(checkPrediction('bare', 7), null);
assert.equal(checkPrediction('bare', null), null);

// Given tests. B is fair, A and C are not.
assert.equal(compareTest(TESTS.B).fair, true);
assert.deepEqual([compareTest(TESTS.A).sameStart, compareTest(TESTS.A).sameRain], [false, true]);
assert.deepEqual([compareTest(TESTS.C).sameStart, compareTest(TESTS.C).sameRain], [true, false]);

// Every repair in either direction is fair.
for (const t of [edit('A', 'bare', 'start', 2), edit('A', 'reeds', 'start', 7),
  edit('C', 'bare', 'rain', 6), edit('C', 'reeds', 'rain', 4)]) assert.equal(compareTest(t).fair, true);

// Both at seven. A fair tie where the single space hides the covers.
const sevens = compareTest(edit('A', 'reeds', 'start', 7));
assert.deepEqual([sevens.fair, sevens.tie, sevens.spaceHides], [true, true, true]);
assert.deepEqual(spills(sevens), [5, 5]);

// A drizzle tie is fair and not hidden by space.
const drizzle = compareTest({bare: {start: 2, rain: 2}, reeds: {start: 2, rain: 2}});
assert.deepEqual([drizzle.fair, drizzle.tie, drizzle.spaceHides], [true, true, false]);

// Matching spills cannot diagnose fairness.
const unfairC = compareTest(TESTS.C), fourEach = compareTest(edit('C', 'reeds', 'rain', 4));
assert.deepEqual(spills(unfairC), spills(fourEach));
assert.deepEqual([unfairC.fair, fourEach.fair], [false, true]);

// Changing a start in C leaves two differences to name.
const both = compareTest(edit('C', 'bare', 'start', 7));
assert.deepEqual([both.sameStart, both.sameRain, both.fair], [false, false, false]);

// Impossible inputs are refused.
assert.equal(compareTest({bare: {start: 9, rain: 1}, reeds: {start: 2, rain: 1}}), null);
assert.equal(compareTest(undefined), null);

// Worked examples use the same rule.
assert.deepEqual([CUP.storedNew, CUP.runoffNew, CUP.priorStored + CUP.storedNew], [1, 1, 5]);
assert.deepEqual([LIDS.bare.storedNew, LIDS.bare.runoffNew, LIDS.sponge.storedNew, LIDS.sponge.runoffNew],
  [1, 3, 3, 1]);

console.log('second shower checks passed');
