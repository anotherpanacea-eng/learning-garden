import assert from 'node:assert/strict';
import {colours, readRibbons, repeatPart} from '../dist/world/ribbon-core.mjs';
import {
  BOW_COLOURS, BRAMBLE_STRIP, SHAPE_MARKS, canAnySlideMatch, canMagpieHelp,
  foldBow, isAlternatingTwoColour, lend, reach, reactionTarget, readBow, slide,
} from '../dist/world/bow-core.mjs';
import {readStory} from '../dist/world/first-page-core.mjs';
import {canCelebrate, offers} from '../dist/world/loft-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';

// 1. All 9 hand-worked trace rows from Spec 678 §4
const rgb2 = ['red', 'gold', 'blue', 'red', 'gold', 'blue'];
assert.deepEqual(BRAMBLE_STRIP, rgb2);
assert.deepEqual(foldBow(rgb2), {
  pairs: [['red', 'blue'], ['gold', 'gold'], ['blue', 'red']],
  matches: ['gold'], knot: null, mirror: false,
});
const rgb2s1 = slide(rgb2, 1);
assert.deepEqual(rgb2s1, ['gold', 'blue', 'red', 'gold', 'blue', 'red']);
assert.deepEqual(foldBow(rgb2s1), {
  pairs: [['gold', 'red'], ['blue', 'blue'], ['red', 'gold']],
  matches: ['blue'], knot: null, mirror: false,
});
const rrb2 = ['red', 'red', 'blue', 'red', 'red', 'blue'];
assert.deepEqual(foldBow(rrb2), {
  pairs: [['red', 'blue'], ['red', 'red'], ['blue', 'red']],
  matches: ['red'], knot: null, mirror: false,
});
const rrb2s1 = slide(rrb2, 1);
assert.deepEqual(rrb2s1, ['red', 'blue', 'red', 'red', 'blue', 'red']);
assert.deepEqual(foldBow(rrb2s1), {
  pairs: [['red', 'red'], ['blue', 'blue'], ['red', 'red']],
  matches: ['red', 'blue'], knot: null, mirror: true,
});
const rb4 = repeatPart({part: ['red', 'blue'], repeats: 4});
assert.deepEqual(foldBow(rb4), {
  pairs: [['red', 'blue'], ['blue', 'red'], ['red', 'blue'], ['blue', 'red']],
  matches: [], knot: null, mirror: false,
});
const rrb3 = repeatPart({part: ['red', 'red', 'blue'], repeats: 3});
const rrb3Lent7 = lend(rrb3, 6); // 1-based square 7 -> index 6
assert.deepEqual(rrb3Lent7, ['red', 'red', 'blue', 'red', 'red', 'blue', 'red', 'blue']);
assert.deepEqual(foldBow(rrb3Lent7), {
  pairs: [['red', 'blue'], ['red', 'red'], ['blue', 'blue'], ['red', 'red']],
  matches: ['red', 'blue'], knot: null, mirror: false,
});
const rb4NoLastBlue = lend(rb4, 7);
assert.deepEqual(rb4NoLastBlue, ['red', 'blue', 'red', 'blue', 'red', 'blue', 'red']);
assert.deepEqual(foldBow(rb4NoLastBlue), {
  pairs: [['red', 'red'], ['blue', 'blue'], ['red', 'red']],
  matches: ['red', 'blue'], knot: 'blue', mirror: true,
});
const rb4NoFirstRed = lend(rb4, 0);
assert.deepEqual(rb4NoFirstRed, ['blue', 'red', 'blue', 'red', 'blue', 'red', 'blue']);
assert.deepEqual(foldBow(rb4NoFirstRed), {
  pairs: [['blue', 'blue'], ['red', 'red'], ['blue', 'blue']],
  matches: ['blue', 'red'], knot: 'red', mirror: true,
});
const oneGold = ['gold'];
assert.equal(lend(oneGold, 0), oneGold, 'lend on 1-square strip returns exact same array reference');
assert.deepEqual(foldBow(lend(oneGold, 0)), {
  pairs: [], matches: [], knot: 'gold', mirror: true,
});

// 2. Exhaustive enumeration of all 144 tunes accepted by readRibbons (Spec 678 §9.1)
const all144 = [];
for (let len = 1; len <= 3; len++) {
  const parts = [[]];
  for (let i = 0; i < len; i++) {
    const next = [];
    for (const p of parts) for (const c of colours) next.push([...p, c]);
    parts.splice(0, parts.length, ...next);
  }
  for (const part of parts) {
    for (let repeats = 1; repeats * len <= 9; repeats++) {
      const tune = {part, repeats};
      assert.deepEqual(readRibbons(tune), tune);
      all144.push(tune);
    }
  }
}
assert.equal(all144.length, 144, 'readRibbons accepts exactly 144 tunes');

let tunesWithUnreachablePresentColour = 0;
for (const tune of all144) {
  const strip = repeatPart(tune);
  const n = strip.length;
  for (let s = 0; s < n; s++) {
    const turned = slide(strip, s);
    const f = foldBow(turned);
    assert.equal(f.pairs.length, Math.floor(n / 2));
    assert.equal(f.knot !== null, n % 2 === 1);
  }
  const present = [...new Set(strip)];
  if (present.some(c => reach(strip, c) === null)) {
    tunesWithUnreachablePresentColour += 1;
  }
}
assert.equal(tunesWithUnreachablePresentColour, 33, 'Spec 678 §3/§9.1: exactly 33 of 144 tunes have an unreachable present colour');

// 3. Exhaustive check over the 29 player-made tunes (3 puzzles + 27 3-colour x2, 1 overlap)
const playerMap = new Map();
for (const puzzle of [
  {part: ['red', 'blue'], repeats: 4},
  {part: ['red', 'red', 'blue'], repeats: 3},
  {part: ['red', 'gold', 'blue'], repeats: 2},
]) {
  playerMap.set(JSON.stringify(puzzle), puzzle);
}
for (const a of colours) for (const b of colours) for (const c of colours) {
  const tune = {part: [a, b, c], repeats: 2};
  playerMap.set(JSON.stringify(tune), tune);
}
assert.equal(playerMap.size, 29, '29 distinct player-made tunes');

let allPresentBySlide = 0;
let allPresentWithMagpie = 0;
let twoAndOneCount = 0;
for (const tune of playerMap.values()) {
  const strip = repeatPart(tune);
  const present = [...new Set(strip)];
  if (present.every(c => reach(strip, c) === 'slide')) allPresentBySlide += 1;
  if (present.every(c => reach(strip, c) !== null)) allPresentWithMagpie += 1;
  // Two-and-one intact tunes: rarer colour matches ONLY on mirror folds
  if (tune.part.length === 3 && present.length === 2) {
    twoAndOneCount += 1;
    const rarer = present.find(c => tune.part.filter(x => x === c).length === 1);
    for (let s = 0; s < strip.length; s++) {
      const f = foldBow(slide(strip, s));
      if (f.matches.includes(rarer)) assert.equal(f.mirror, true, 'rarer colour on intact 2+1 tune matches only on mirror fold');
    }
  }
}
assert.equal(allPresentBySlide, 28, '28 of 29 player-made tunes match every present colour by sliding');
assert.equal(allPresentWithMagpie, 29, '29 of 29 player-made tunes match every present colour with magpie allowed');
assert.equal(twoAndOneCount, 19, '19 two-and-one player-made tunes');

// 4. Specific reach, alternating & reactionTarget checks
const sixReds = repeatPart({part: ['red', 'red', 'red'], repeats: 2});
assert.equal(reach(sixReds, 'blue'), null);
assert.equal(reach(['red', 'blue'], 'red'), null);
assert.equal(reach(['red', 'blue'], 'blue'), null);
assert.equal(reach(rb4, 'red'), 'magpie');
assert.equal(reach(rb4, 'blue'), 'magpie');
assert.equal(isAlternatingTwoColour(rb4), true);
assert.equal(canAnySlideMatch(rb4), false);
assert.equal(canMagpieHelp(rb4), true);
assert.deepEqual(reactionTarget(rb4, 'plain'), {colour: 'red', via: 'magpie'});
assert.deepEqual(reactionTarget(sixReds, 'red'), {colour: 'blue', via: null});

// 5. Invalid & sparse inputs return null; readBow / readStory lenient; Act II unaffected; portable round-trip
// eslint-disable-next-line no-sparse-arrays
const sparse = ['red', , 'blue'];
assert.equal(foldBow(sparse), null);
assert.equal(slide(sparse, 1), null);
assert.equal(lend(sparse, 0), null);
assert.equal(reach(sparse, 'red'), null);
assert.equal(reactionTarget(sparse, 'red'), null, 'reactionTarget rejects sparse strip');
assert.equal(reactionTarget([], 'red'), null, 'reactionTarget rejects empty strip');
assert.equal(foldBow([]), null);
assert.equal(foldBow(Array(10).fill('red')), null);
assert.equal(foldBow(['purple']), null);

for (const valid of BOW_COLOURS) {
  assert.equal(readBow(valid), valid);
  assert.deepEqual(readStory({bow: valid}), {bow: valid});
}
for (const bad of ['purple', '', 7, null, {}, [], true]) {
  assert.equal(readBow(bad), undefined);
  assert.deepEqual(readStory({page: true, market: true, bow: bad}), {page: true, market: true});
}
const twoOffersPlusBow = {page: true, market: true, birthday: true, bow: 'red'};
assert.equal(offers(twoOffersPlusBow).length, 2);
assert.equal(canCelebrate(twoOffersPlusBow), false);

const progress = emptyProgress();
const mockRound = {
  close() {}, isMended() { return false; },
  bag: {petal: 0, acorn: 0}, pot: {}, picked: new Set(), places: {},
};
loadRound(mockRound, progress);
mockRound.ribbons = {part: ['red', 'red', 'blue'], repeats: 2};
mockRound.story = {...mockRound.story, bow: 'blue'};
const saved = applyRound(progress, mockRound);
const restored = previewCopy(makeCopy(saved));
assert.equal(restored.status, 'ready');
assert.equal(restored.progress.story.bow, 'blue');
assert.deepEqual(restored.progress.ribbons, {part: ['red', 'red', 'blue'], repeats: 2});

assert.deepEqual(Object.keys(SHAPE_MARKS).sort(), ['blue', 'gold', 'red']);
console.log('Bow: all 9 traces, 144 tunes (33 unreachable), 29 player tunes (28 slide / 29 magpie), reactions, lenient story.bow and portable copy passed.');
