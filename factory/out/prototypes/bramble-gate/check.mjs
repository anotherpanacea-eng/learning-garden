// Exhaustive verification & 144-tune counterexample suite for Bramble's gate prototypes.
// Run: node factory/out/prototypes/bramble-gate/check.mjs

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {colours, readRibbons, repeatPart} from '../../../../dist/world/ribbon-core.mjs';
import {
  classifyBowStrip,
  createBowFoldVisit,
  foldStrip,
  rotateStrip,
} from './bow-fold-core.mjs';
import {
  createBorderRepairVisit,
  evaluateFrame,
  prepareBorderStrip,
  primitiveUnit,
} from './border-repair-core.mjs';

const ribbonsPack = JSON.parse(
  readFileSync(new URL('../../../../dist/world/content/ribbons.json', import.meta.url), 'utf8'),
);

function generateAllLegalRibbons() {
  const partsOf = len =>
    len === 1
      ? colours.map(c => [c])
      : partsOf(len - 1).flatMap(p => colours.map(c => [...p, c]));
  const tunes = [];
  for (const len of [1, 2, 3]) {
    for (const part of partsOf(len)) {
      for (let repeats = 1; repeats * len <= 9; repeats++) {
        const valid = readRibbons({part, repeats});
        assert.ok(valid, 'Generated tune must pass readRibbons');
        tunes.push(valid);
      }
    }
  }
  return tunes;
}

function assertFocusInvariant(state, label) {
  if (state.closed) {
    assert.equal(state.focus, null, `${label}: closed visit must clear focus`);
    assert.deepEqual(state.enabledControls, [], `${label}: closed visit has no enabled controls`);
    return;
  }
  assert.ok(typeof state.focus === 'string' && state.focus.length > 0, `${label}: focus must be non-empty`);
  assert.ok(
    state.enabledControls.includes(state.focus),
    `${label}: focus "${state.focus}" must be in enabledControls [${state.enabledControls.join(', ')}]`,
  );
}

// ============================================================================
// PART 1: Exhaustive 144-tune & 29-UI-tune mathematical proofs
// ============================================================================
const allTunes = generateAllLegalRibbons();
assert.equal(allTunes.length, 144);

// Build the exact set of 29 tunes reachable through today's counter.mjs UI
// (3 puzzle cases in ribbons.json + 27 length-3 x 2 tunes in "My tune").
const uiSeen = new Set();
const uiTunes = [];
for (const c of ribbonsPack.cases) {
  const t = readRibbons({part: c.part, repeats: c.repeats});
  const key = JSON.stringify(t);
  if (!uiSeen.has(key)) {
    uiSeen.add(key);
    uiTunes.push(t);
  }
}
for (const a of colours) {
  for (const b of colours) {
    for (const c of colours) {
      const t = readRibbons({part: [a, b, c], repeats: 2});
      const key = JSON.stringify(t);
      if (!uiSeen.has(key)) {
        uiSeen.add(key);
        uiTunes.push(t);
      }
    }
  }
}
assert.equal(uiTunes.length, 29);

const uiCategoryCounts = {};
for (const tune of uiTunes) {
  const info = classifyBowStrip(repeatPart(tune));
  uiCategoryCounts[info.category] = (uiCategoryCounts[info.category] || 0) + 1;
}
assert.deepEqual(uiCategoryCounts, {
  'no-match-even': 1,     // Case 0: [red, blue] x 4
  'palindrome-unlock': 19, // Case 1 (AAB x 3) + 18 AAB/ABA/ABB x 2
  'cycle-colours': 6,     // Case 2 + 5 other ABC x 2
  'monochrome': 3,        // AAA x 2
});
assert.equal(uiCategoryCounts['toggle-match'] || 0, 0, 'No live UI tune toggles 0<->match without magpie');

// Verify Case 0 counterexample: zero matches at every rotation, rescued by magpie.
const case0 = ribbonsPack.cases[0];
const case0Strip = repeatPart(case0);
assert.deepEqual(case0Strip, ['red', 'blue', 'red', 'blue', 'red', 'blue', 'red', 'blue']);
for (let s = 0; s < case0Strip.length; s++) {
  assert.equal(foldStrip(rotateStrip(case0Strip, s)).matchCount, 0);
}
const case0Info = classifyBowStrip(case0Strip);
assert.equal(case0Info.category, 'no-match-even');
assert.equal(case0Info.magpieRescuesMatch, true);
assert.equal(case0Info.recommendAction, 'invite-magpie');

// Exhaustive 144-tune classification counts & border uniqueness theorem.
let nonPrimitiveSaves = 0;
let nonRepeatingLegacySaves = 0;
let repeatingTunes = 0;
let checkedGapPairs = 0;
const allCategories = {};

for (const tune of allTunes) {
  const strip = repeatPart(tune);
  const info = classifyBowStrip(strip);
  allCategories[info.category] = (allCategories[info.category] || 0) + 1;

  const prim = primitiveUnit(strip);
  if (prim.part.length !== tune.part.length) nonPrimitiveSaves++;
  if (prim.repeats < 2) {
    nonRepeatingLegacySaves++;
  } else {
    repeatingTunes++;
    for (let gap = 0; gap < strip.length; gap++) {
      checkedGapPairs++;
      const validFills = [];
      for (const c of colours) {
        const cand = [...strip];
        cand[gap] = c;
        const p = primitiveUnit(cand);
        if (p.repeats >= 2 && p.part.length <= 3) validFills.push(c);
      }
      assert.deepEqual(
        validFills,
        [strip[gap]],
        `Single-tile gap at ${gap} in ${strip.join(',')} must have unique forced fill`,
      );
    }
  }
}

assert.deepEqual(allCategories, {
  'single-tile': 3,
  'monochrome': 45,
  'no-match-even': 30,
  'toggle-match': 18,
  'cycle-colours': 12,
  'palindrome-unlock': 36,
});
assert.equal(nonPrimitiveSaves, 21);
assert.equal(nonRepeatingLegacySaves, 33);
assert.equal(repeatingTunes, 111);
assert.equal(checkedGapPairs, 714);

// ============================================================================
// PART 2: Bow-fold prototype behaviour, edge cases & counterexample recovery
// ============================================================================
let bowSteps = 0;
function stepBow(visit, cmd, label) {
  bowSteps++;
  const state = visit.send(cmd);
  assertFocusInvariant(state, label);
  return state;
}

// 2A. Case 0 (R B x 4): impossible aim detected -> magpie rescues -> full palindrome & wag.
{
  const frozenCase0 = Object.freeze({part: Object.freeze(['red', 'blue']), repeats: 4});
  const v = createBowFoldVisit({savedRibbons: frozenCase0, silent: true});
  assertFocusInvariant(v.snapshot(), 'case0-init');
  assert.equal(v.snapshot().usingBorrowed, false);
  assert.equal(v.snapshot().analysis.category, 'no-match-even');

  let s = stepBow(v, {type: 'fold'}, 'case0-fold');
  assert.equal(s.lastEvent, 'folded-no-match');
  assert.equal(s.fold.matchCount, 0);

  s = stepBow(v, {type: 'aim-colour', colour: 'red'}, 'case0-aim-red');
  assert.equal(s.lastEvent, 'aim-needs-magpie');
  assert.equal(s.focus, 'magpie');

  s = stepBow(v, {type: 'toggle-magpie', index: 0}, 'case0-magpie-on');
  assert.equal(s.lastEvent, 'magpie-borrowed');
  assert.equal(s.strip.length, 7);
  assert.equal(s.analysis.category, 'toggle-match');
  assert.deepEqual(s.analysis.reachableMatchColours, ['blue', 'red']);

  s = stepBow(v, {type: 'fold'}, 'case0-magpie-fold');
  assert.equal(s.fold.matchCount, 3);
  assert.equal(s.fold.isPalindrome, true);
  assert.equal(s.fold.knot.colour, 'red');
  assert.equal(s.aimMet, true);

  // Rotate to a zero-match shift (shift 3 on len 7) and verify.
  s = stepBow(v, {type: 'rotate', delta: 3}, 'case0-magpie-rot3');
  assert.equal(s.fold.matchCount, 0);
  assert.equal(s.aimMet, false);

  // Rotate back to shift 0 and unwind with still steps (silent play).
  s = stepBow(v, {type: 'rotate', delta: -3}, 'case0-magpie-rot0');
  s = stepBow(v, {type: 'wag', still: true}, 'case0-wag-still-1');
  assert.equal(s.wag.step, 1);
  assert.equal(s.wag.complete, false);
  assert.equal(s.focus, 'wag-step');
  for (let i = 2; i <= 7; i++) {
    s = stepBow(v, {type: 'wag-step'}, `case0-wag-still-${i}`);
  }
  assert.equal(s.wag.complete, true);
  assert.equal(s.wag.mirrorJoke, true);
  assert.equal(s.focus, 'wag'); // moved off disabled wag-step
  assert.deepEqual(s.wag.unwound, [...s.strip].reverse());

  s = stepBow(v, {type: 'close'}, 'case0-close');
  const afterClose = stepBow(v, {type: 'rotate', delta: 1}, 'case0-after-close');
  assert.equal(afterClose.closed, true);
  assert.equal(afterClose.shift, s.shift);
}

// 2B. Astra's ABC x 2 example + demo cancellation preserving player state + magpie colour lock.
{
  const v = createBowFoldVisit({savedRibbons: {part: ['red', 'blue', 'gold'], repeats: 2}});
  let s = stepBow(v, {type: 'fold'}, 'abc-fold-0');
  assert.equal(s.fold.matchCount, 1);
  assert.deepEqual(s.fold.matchingColours, ['blue']);

  s = stepBow(v, {type: 'aim-colour', colour: 'red'}, 'abc-aim-red');
  assert.equal(s.lastEvent, 'aim-set');
  assert.equal(s.aimMet, false);

  // Open demo, step once, try a blocked edit, then cancel mid-demo: player state must survive untouched!
  const beforeDemo = v.snapshot();
  s = stepBow(v, {type: 'start-demo'}, 'abc-demo-start');
  assert.equal(s.demo.step, 0);
  s = stepBow(v, {type: 'demo-step'}, 'abc-demo-step1');
  assert.equal(s.demo.step, 1);
  s = stepBow(v, {type: 'rotate', delta: 2}, 'abc-demo-blocked');
  assert.equal(s.lastEvent, 'demo-blocks-edit');
  assert.equal(s.shift, beforeDemo.shift);
  s = stepBow(v, {type: 'exit-demo'}, 'abc-demo-cancel');
  assert.equal(s.demo, null);
  assert.equal(s.shift, beforeDemo.shift);
  assert.equal(s.aimedColour, 'red');
  assert.equal(s.focus, beforeDemo.focus);

  // Rotate left by 1 -> matches gold (aim not yet met); rotate left by 1 more -> matches red!
  s = stepBow(v, {type: 'rotate', delta: 1}, 'abc-rot-1');
  assert.deepEqual(s.fold.matchingColours, ['gold']);
  assert.equal(s.aimMet, false);
  s = stepBow(v, {type: 'rotate', delta: 1}, 'abc-rot-2');
  assert.deepEqual(s.fold.matchingColours, ['red']);
  assert.equal(s.aimMet, true);

  // Magpie borrows index 0 ('red'): now 'red' only appears once and cannot match until magpie returns it!
  s = stepBow(v, {type: 'toggle-magpie', index: 0}, 'abc-magpie-red');
  s = stepBow(v, {type: 'aim-colour', colour: 'red'}, 'abc-aim-red-with-magpie');
  assert.equal(s.lastEvent, 'aim-needs-magpie-return');
  assert.equal(s.focus, 'magpie');
  s = stepBow(v, {type: 'toggle-magpie'}, 'abc-magpie-off');
  assert.equal(s.lastEvent, 'magpie-returned');
  assert.equal(s.strip.length, 6);
}

// 2C. Single-square tune (A x 1) & monochrome (AAA x 2) & visitor (null) + independent second visit.
{
  const single = createBowFoldVisit({savedRibbons: {part: ['gold'], repeats: 1}});
  assert.equal(single.snapshot().analysis.recommendAction, 'wag');
  assert.equal(single.snapshot().focus, 'wag');
  let s = stepBow(single, {type: 'toggle-magpie'}, 'single-magpie');
  assert.equal(s.lastEvent, 'magpie-returned-only-square');
  assert.equal(s.magpie.active, false);
  assert.equal(s.strip.length, 1);

  const v1 = createBowFoldVisit({savedRibbons: null});
  const v2 = createBowFoldVisit({savedRibbons: {part: ['blue', 'blue', 'blue'], repeats: 2}});
  assert.equal(v1.snapshot().usingBorrowed, true);
  assert.equal(v2.snapshot().usingBorrowed, false);
  stepBow(v1, {type: 'rotate', delta: 2}, 'v1-rot');
  assert.equal(v2.snapshot().shift, 0, 'Two visits must remain independent');
  stepBow(v1, {type: 'unknown-cmd'}, 'v1-unknown');
  assert.equal(v1.snapshot().lastEvent, 'ignored-command');

  // Invalid saved payload falls back to borrowed strip cleanly.
  const bad = createBowFoldVisit({savedRibbons: {part: ['purple'], repeats: 99}});
  assert.equal(bad.snapshot().usingBorrowed, true);
  assertFocusInvariant(bad.snapshot(), 'bad-save-init');
}

// 2D. AAB x 2 (palindrome-unlock): frequent colour matches at every rotation;
// rarer colour only matches on the palindrome rotation (both colours + mirror joke).
{
  const v = createBowFoldVisit({savedRibbons: {part: ['red', 'red', 'blue'], repeats: 2}});
  assert.equal(v.snapshot().analysis.category, 'palindrome-unlock');
  let s = stepBow(v, {type: 'fold'}, 'aab2-fold-0');
  assert.deepEqual(s.fold.matchingColours, ['red']);
  assert.equal(s.fold.isPalindrome, false);

  s = stepBow(v, {type: 'aim-colour', colour: 'blue'}, 'aab2-aim-blue');
  assert.equal(s.lastEvent, 'aim-set');
  assert.equal(s.aimMet, false);

  s = stepBow(v, {type: 'rotate', delta: 1}, 'aab2-rot-1');
  assert.deepEqual(s.fold.matchingColours, ['red', 'blue']);
  assert.equal(s.fold.isPalindrome, true);
  assert.equal(s.aimMet, true);

  s = stepBow(v, {type: 'wag'}, 'aab2-wag');
  assert.equal(s.wag.mirrorJoke, true);
}

// ============================================================================
// PART 3: Border-repair prototype behaviour, misconceptions & writer content swap
// ============================================================================
let borderSteps = 0;
function stepBorder(visit, cmd, label) {
  borderSteps++;
  const state = visit.send(cmd);
  assertFocusInvariant(state, label);
  return state;
}

// 3A. I2's AAB x 2 misconception: 2-tile frame [R, R] looks promising until index 2!
{
  const saved = Object.freeze({part: Object.freeze(['red', 'red', 'blue']), repeats: 2});
  const v = createBorderRepairVisit({savedRibbons: saved, mode: 'discover', silent: true});
  assertFocusInvariant(v.snapshot(), 'aab-init');
  assert.deepEqual(v.snapshot().primitive, {part: ['red', 'red', 'blue'], repeats: 2});

  let s = stepBorder(v, {type: 'set-frame-length', length: 2}, 'aab-len-2');
  s = stepBorder(v, {type: 'check-frame'}, 'aab-check-2');
  assert.equal(s.lastEvent, 'frame-mismatch');
  assert.equal(s.discover.evaluation.firstMismatchIndex, 2);
  assert.equal(s.discover.evaluation.expectedAtMismatch, 'red');
  assert.equal(s.discover.evaluation.actualAtMismatch, 'blue');

  // Slide frame to copy 1 and back, open demo and cancel mid-demo -> frame untouched.
  s = stepBorder(v, {type: 'slide-frame', delta: 1}, 'aab-slide-1');
  const beforeDemo = v.snapshot();
  s = stepBorder(v, {type: 'start-demo'}, 'aab-demo-start');
  assert.deepEqual(s.demo.strip, ['blue', 'gold', 'blue', 'gold']);
  s = stepBorder(v, {type: 'demo-step'}, 'aab-demo-step1');
  assert.equal(s.demo.copyIndex, 1);
  s = stepBorder(v, {type: 'exit-demo'}, 'aab-demo-exit');
  assert.equal(s.discover.frameLength, beforeDemo.discover.frameLength);
  assert.equal(s.discover.frameCopy, beforeDemo.discover.frameCopy);
  assert.equal(s.focus, beforeDemo.focus);

  // Switch to length 3 -> shortest match!
  s = stepBorder(v, {type: 'set-frame-length', length: 3}, 'aab-len-3');
  s = stepBorder(v, {type: 'check-frame'}, 'aab-check-3');
  assert.equal(s.lastEvent, 'frame-shortest-match');
  assert.equal(s.discover.evaluation.repeats, 2);
}

// 3B. I2's AAA x 2 edge case: saved part has len 3, but true shortest unit is [A] (len 1)!
{
  const v = createBorderRepairVisit({savedRibbons: {part: ['red', 'red', 'red'], repeats: 2}});
  assert.equal(v.snapshot().savedPartWasNonPrimitive, true);
  assert.deepEqual(v.snapshot().primitive, {part: ['red'], repeats: 6});

  let s = stepBorder(v, {type: 'set-frame-length', length: 3}, 'aaa-len-3');
  s = stepBorder(v, {type: 'check-frame'}, 'aaa-check-3');
  assert.equal(s.lastEvent, 'frame-repeats-but-not-shortest');
  assert.equal(s.discover.evaluation.minimalLength, 1);

  s = stepBorder(v, {type: 'set-frame-length', length: 1}, 'aaa-len-1');
  s = stepBorder(v, {type: 'check-frame'}, 'aaa-check-1');
  assert.equal(s.lastEvent, 'frame-shortest-match');
}

// 3C. Return visit (silent sign repair) + writer-swapped shapeKey & gapIndex without code edits.
{
  const customContent = {
    shapeKey: {red: 'star', blue: 'leaf', gold: 'bell'},
    gapIndex: 2,
  };
  const saved = Object.freeze({part: Object.freeze(['red', 'gold', 'blue']), repeats: 2});
  const v = createBorderRepairVisit({savedRibbons: saved, mode: 'repair', content: customContent, silent: true});
  let s = v.snapshot();
  assert.equal(s.repair.gapIndex, 2);
  assert.equal(s.repair.expectedColour, 'blue');
  assert.equal(s.repair.sign[2], null);
  assert.equal(s.repair.signCues[0].shape, 'star');
  assert.equal(s.repair.signCues[1].shape, 'bell');
  assert.equal(s.repair.signCues[2].shape, 'blank');

  // Empty check -> wrong stamp -> clear -> right stamp -> repaired!
  s = stepBorder(v, {type: 'check-sign'}, 'repair-empty');
  assert.equal(s.lastEvent, 'sign-empty');
  s = stepBorder(v, {type: 'stamp', colour: 'red'}, 'repair-wrong');
  s = stepBorder(v, {type: 'check-sign'}, 'repair-check-wrong');
  assert.equal(s.lastEvent, 'sign-tangled');
  s = stepBorder(v, {type: 'clear-stamp'}, 'repair-clear');
  assert.equal(s.repair.stampedColour, null);
  assert.equal(s.focus, 'stamp-red'); // moved off disabled clear-stamp
  s = stepBorder(v, {type: 'stamp', colour: 'blue'}, 'repair-right');
  s = stepBorder(v, {type: 'check-sign'}, 'repair-check-right');
  assert.equal(s.lastEvent, 'sign-repaired');
  assert.equal(s.repair.status, 'repaired');
  // Original saved tune untouched!
  assert.deepEqual(saved, {part: ['red', 'gold', 'blue'], repeats: 2});
}

// 3D. Legacy repeats: 1 save (e.g. ABC x 1) gets doubled for working border without mutating save.
{
  const legacy = Object.freeze({part: Object.freeze(['red', 'blue', 'gold']), repeats: 1});
  const prep = prepareBorderStrip(legacy);
  assert.equal(prep.doubledForBorder, true);
  assert.deepEqual(prep.borderStrip, ['red', 'blue', 'gold', 'red', 'blue', 'gold']);
  assert.deepEqual(prep.primitive, {part: ['red', 'blue', 'gold'], repeats: 2});
  const v = createBorderRepairVisit({savedRibbons: legacy, mode: 'repair'});
  let s = stepBorder(v, {type: 'stamp', colour: 'gold'}, 'legacy-stamp');
  s = stepBorder(v, {type: 'check-sign'}, 'legacy-check');
  assert.equal(s.lastEvent, 'sign-repaired');
}

// ============================================================================
// PART 4: Exhaustive 144-tune focus, immutability & completion sweep on BOTH prototypes
// ============================================================================
let sweepSteps = 0;
for (const tune of allTunes) {
  const frozen = Object.freeze({part: Object.freeze([...tune.part]), repeats: tune.repeats});

  // Bow-fold sweep across every legal save
  const bow = createBowFoldVisit({savedRibbons: frozen, silent: true});
  assertFocusInvariant(bow.snapshot(), 'sweep-bow-init');
  for (const cmd of [
    {type: 'fold'},
    {type: 'rotate', delta: 1},
    {type: 'aim-colour', colour: frozen.part[0]},
    {type: 'toggle-magpie', index: 0},
    {type: 'fold'},
    {type: 'wag', still: true},
    {type: 'toggle-magpie'},
    {type: 'fresh-start'},
  ]) {
    sweepSteps++;
    assertFocusInvariant(bow.send(cmd), 'sweep-bow-' + cmd.type);
  }
  // Step through full still wag to completion
  bow.send({type: 'wag', still: true});
  let guard = 0;
  while (!bow.snapshot().wag.complete) {
    sweepSteps++;
    assertFocusInvariant(bow.send({type: 'wag-step'}), 'sweep-bow-wag-step');
    assert.ok(++guard <= 10, 'Still wag must terminate in <= strip length steps');
  }
  assertFocusInvariant(bow.send({type: 'close'}), 'sweep-bow-close');

  // Border-repair sweep across every legal save
  const border = createBorderRepairVisit({savedRibbons: frozen, mode: 'discover', silent: true});
  assertFocusInvariant(border.snapshot(), 'sweep-border-init');
  const primLen = border.snapshot().primitive.part.length;
  for (const cmd of [
    {type: 'set-frame-length', length: primLen},
    {type: 'slide-frame', delta: 1},
    {type: 'check-frame'},
    {type: 'switch-mode', mode: 'repair'},
    {type: 'stamp', colour: border.snapshot().repair.expectedColour},
    {type: 'check-sign'},
    {type: 'close'},
  ]) {
    sweepSteps++;
    const st = border.send(cmd);
    assertFocusInvariant(st, 'sweep-border-' + cmd.type);
    if (cmd.type === 'check-frame') assert.equal(st.lastEvent, 'frame-shortest-match');
    if (cmd.type === 'check-sign') assert.equal(st.lastEvent, 'sign-repaired');
  }

  // Confirm frozen input matches original values
  assert.deepEqual(frozen, tune);
}

// Verify uneven-length frame diagnostic explicitly on AAA x 3 (length 9, frame 2)
assert.equal(evaluateFrame(Array(9).fill('red'), 2).status, 'uneven-length');

console.log(
  `Bramble prototypes passed: 144/144 legal saves, 29/29 UI tunes, ${checkedGapPairs}/${checkedGapPairs} unique border gaps, ` +
  `${bowSteps} bow steps, ${borderSteps} border steps, ${sweepSteps} exhaustive sweep steps.`,
);
