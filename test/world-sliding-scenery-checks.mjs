import assert from 'node:assert/strict';
import {
  CASE_ORDER,
  LOFT_MARKS,
  LOFT_MATS,
  MILL_MARKS,
  MILL_MATS,
  MILL_REASONS,
  MILL_TOGGLES,
  PIP_INITIAL_MARKERS,
  PIP_REPLIES,
  READING_LEVELS,
  advanceHelp,
  advanceReady,
  allThreeMatsRun,
  answerCloseQuestion,
  answerNudge,
  anyHighStopsAt,
  changedBoth,
  chooseCrateMark,
  chooseCrateMat,
  chooseCrateReason,
  chooseMark,
  chooseMat,
  crateTile,
  createCrateState,
  createSceneryState,
  feltTriedBothMarks,
  firstCase,
  isCloseMatch,
  isFairMillTest,
  millAnswerMatches,
  millReasonMatches,
  pickPipChanged,
  placeFriction,
  predictMat,
  readingLevel,
  releaseCrate,
  releaseSled,
  replyToPip,
  revealPipMarks,
  selectCase,
  setCrateReading,
  setReading,
  slideTile,
  toggleCrateCheck,
  unfairMillReasons,
  useSetting,
} from '../dist/world/sliding-scenery-core.mjs';

// 1. Deterministic Loft slide table (every mat x mark pair)
const expectedLoft = {
  board: {high: 6, low: 3},
  felt: {high: 4, low: 2},
  rug: {high: 2, low: 1},
};
for (const mat of LOFT_MATS) {
  for (const mark of LOFT_MARKS) {
    assert.equal(slideTile(mat, mark), expectedLoft[mat][mark]);
  }
}
assert.equal(slideTile('ice', 'high'), null);
assert.equal(slideTile('board', 'mid'), null);

// 2. Deterministic mill chute table
const expectedMill = {
  a: {top: 5, middle: 3},
  b: {top: 3, middle: 2},
};
for (const mat of MILL_MATS) {
  for (const mark of MILL_MARKS) {
    assert.equal(crateTile(mat, mark), expectedMill[mat][mark]);
  }
}
assert.equal(crateTile('c', 'top'), null);
assert.equal(crateTile('a', 'low'), null);

// 3. Preferences: math chooses first case, reading defaults cleanly
assert.equal(firstCase({math: 'pictures'}), 'mats');
assert.equal(firstCase({math: 'work'}), 'mats');
assert.equal(firstCase({math: 'plan'}), 'close');
assert.equal(firstCase({}), 'mats');
assert.equal(firstCase(null), 'mats');

for (const level of READING_LEVELS) {
  assert.equal(readingLevel({reading: level}), level);
}
assert.equal(readingLevel({reading: 'unknown'}), 'short');
assert.equal(readingLevel(undefined), 'short');

// 4. Close entrance accepts board-low ONLY for tile 3, and no high-mark stop is 3
assert.equal(anyHighStopsAt(3), false);
assert.equal(anyHighStopsAt(4), true);
const closeMatches = [];
for (const mat of LOFT_MATS) {
  for (const mark of LOFT_MARKS) {
    if (isCloseMatch(mat, mark)) closeMatches.push([mat, mark]);
  }
}
assert.deepEqual(closeMatches, [['board', 'low']]);

// 5. Pip's initial pair and reply order
assert.deepEqual(CASE_ORDER, ['ready', 'mats', 'pip', 'close']);
assert.deepEqual(PIP_REPLIES, ['agree', 'see', 'unfair']);
assert.deepEqual(
  PIP_INITIAL_MARKERS.map(m => [m.mat, m.mark, m.tile]),
  [['board', 'high', 6], ['felt', 'low', 2]]
);

// 6. Full Loft state transitions & case switching round-trip
let s = createSceneryState({math: 'pictures', reading: 'short'});
const initialSnapshot = structuredClone(s);
assert.equal(s.activeCase, 'mats');
assert.equal(s.reading, 'short');

// Ready steps & practice
s = selectCase(s, 'ready');
assert.equal(s.ready.step, 0);
s = advanceReady(s);
assert.equal(s.ready.step, 1);
s = advanceReady(s);
assert.equal(s.ready.step, 2);
s = advanceReady(s);
assert.equal(s.ready.step, 3);
s = advanceReady(s);
assert.equal(s.ready.step, 0);
s = answerNudge(s, 'away', 'pull');
assert.equal(s.ready.nudgeAway, 'pull');
s = answerNudge(s, 'away', 'push');
assert.equal(s.ready.nudgeAway, 'push');
s = answerNudge(s, 'toward', 'pull');
assert.equal(s.ready.nudgeToward, 'pull');
s = placeFriction(s, 'along');
assert.equal(s.ready.frictionArrow, 'along');
s = placeFriction(s, 'against');
assert.equal(s.ready.frictionArrow, 'against');

// Three mats
s = selectCase(s, 'mats');
s = predictMat(s, 'rug');
assert.equal(s.mats.prediction, 'rug');
assert.equal(allThreeMatsRun(s.mats.markers), false);
for (const [mat, expectedTile] of [['board', 6], ['rug', 2], ['felt', 4]]) {
  s = chooseMat(s, 'mats', mat);
  s = releaseSled(s, 'mats');
  const last = s.mats.markers.at(-1);
  assert.deepEqual(last, {mat, mark: 'high', tile: expectedTile});
}
assert.equal(allThreeMatsRun(s.mats.markers), true);
s = useSetting(s, 'mats');
assert.deepEqual(s.mats.used, {mat: 'felt', mark: 'high'});
s = advanceHelp(s, 'mats');
assert.equal(s.mats.helpStep, 1);
assert.equal(s.mats.markers.length, 3);

// Switching reading keeps all markers, prediction, and choices intact
const matsBeforeReading = structuredClone(s.mats);
s = setReading(s, 'original');
assert.equal(s.reading, 'original');
assert.deepEqual(s.mats, matsBeforeReading);

// Pip's longer run
s = selectCase(s, 'pip');
assert.equal(s.pip.markers.length, 2);
assert.equal(s.pip.revealed, false);
s = replyToPip(s, 'agree');
assert.equal(s.pip.revealed, false);
s = revealPipMarks(s);
assert.equal(s.pip.revealed, true);
s = replyToPip(s, 'unfair');
s = pickPipChanged(s, 'mark');
assert.equal(s.pip.changed, 'mark');
s = chooseMat(s, 'pip', 'felt');
s = releaseSled(s, 'pip');
assert.equal(s.pip.markers.length, 3);
assert.deepEqual(s.pip.markers.at(-1), {mat: 'felt', mark: 'high', tile: 4, supplied: false});
assert.equal(s.pip.reranFeltHigh, true);

// Close entrance: two-change detection and felt both-marks finding
s = selectCase(s, 'close');
s = answerCloseQuestion(s, 'no');
assert.equal(s.close.answer, 'no');
assert.equal(changedBoth([], 'felt', 'high'), false);
s = chooseMat(s, 'close', 'felt');
s = chooseMark(s, 'high');
s = releaseSled(s, 'close');
assert.equal(s.close.markers.at(-1).twoChanges, false);
assert.equal(feltTriedBothMarks(s.close.markers), false);

// Change only mark -> not two changes; also completes felt at both marks
s = chooseMark(s, 'low');
s = releaseSled(s, 'close');
assert.equal(s.close.markers.at(-1).tile, 2);
assert.equal(s.close.markers.at(-1).twoChanges, false);
assert.equal(feltTriedBothMarks(s.close.markers), true);

// Change both mat (felt -> board) and mark (low -> high) -> twoChanges true
s = chooseMat(s, 'close', 'board');
s = chooseMark(s, 'high');
s = releaseSled(s, 'close');
assert.equal(s.close.markers.at(-1).tile, 6);
assert.equal(s.close.markers.at(-1).twoChanges, true);

// Change only mark (high -> low) -> tile 3, twoChanges false
s = chooseMark(s, 'low');
s = releaseSled(s, 'close');
assert.equal(s.close.markers.at(-1).tile, 3);
assert.equal(s.close.markers.at(-1).twoChanges, false);
s = useSetting(s, 'close');
assert.deepEqual(s.close.used, {mat: 'board', mark: 'low'});

// Case switching round-trips all state untouched
const fullSnapshot = structuredClone(s);
for (const id of CASE_ORDER) {
  s = selectCase(s, id);
  assert.equal(s.activeCase, id);
}
s = selectCase(s, 'close');
assert.deepEqual(s, fullSnapshot);

// Pure functions did not mutate the initial state
assert.deepEqual(createSceneryState({math: 'pictures', reading: 'short'}), initialSnapshot);

// Plan preference starts on close
assert.equal(createSceneryState({math: 'plan'}).activeCase, 'close');

// 7. Mill fair-test flag across all 8 toggle combinations
for (const crate of [false, true]) {
  for (const mark of [false, true]) {
    for (const mat of [false, true]) {
      const toggles = {crate, mark, mat};
      const expectedFair = crate && mark && mat;
      assert.equal(isFairMillTest(toggles), expectedFair);
      const off = unfairMillReasons(toggles);
      assert.equal(off.length === 0, expectedFair);
      for (const key of MILL_TOGGLES) {
        assert.equal(off.includes(key), !toggles[key]);
      }
    }
  }
}

// 8. Mill state transitions, repeated runs append markers, reasons
let m = createCrateState({reading: 'longer'});
assert.equal(m.reading, 'longer');
m = toggleCrateCheck(m, 'crate');
m = toggleCrateCheck(m, 'mat');
m = chooseCrateMat(m, 'a');
m = chooseCrateMark(m, 'top');
m = releaseCrate(m);
assert.equal(m.markers.length, 1);
assert.equal(m.markers[0].fair, false);
assert.deepEqual(m.markers[0].changed, ['mark']);

// Turn on remaining toggle and rerun same mat/mark: appends second marker
m = toggleCrateCheck(m, 'mark');
m = releaseCrate(m);
assert.equal(m.markers.length, 2);
assert.equal(m.markers[1].fair, true);
assert.equal(m.markers[1].tile, 5);

m = chooseCrateMat(m, 'b');
m = releaseCrate(m);
assert.equal(m.markers.length, 3);
assert.equal(m.markers[2].fair, true);
assert.equal(m.markers[2].tile, 3);

m = setCrateReading(m, 'short');
assert.equal(m.markers.length, 3);
assert.deepEqual(MILL_REASONS, ['before', 'farthest', 'rough']);
for (const reason of MILL_REASONS) {
  assert.equal(millReasonMatches(reason), reason === 'before');
  for (const mat of MILL_MATS) {
    assert.equal(millAnswerMatches(mat, reason), mat === 'b' && reason === 'before');
  }
}
m = chooseCrateReason(m, 'before');
assert.equal(m.reason, 'before');

console.log('Sliding scenery core passed slide tables, case round-trips, Pip’s pair, close entrance, and all 8 mill fair-test combinations.');
