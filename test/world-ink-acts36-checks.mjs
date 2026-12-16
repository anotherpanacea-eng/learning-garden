// Wave 3 PR D2: unit & negative regression checks for Acts III-VI 10-stop Willowbank Ink dialogue & chapter-beat cutscenes.
import assert from 'node:assert/strict';
import {
  SPEC_682_SPEAKERS,
  checkActs36InkPack,
  validateCompiledInkExact,
  validateCutsceneExact,
  validateMarkersAgainstStops,
} from '../scripts/check-ink-pack-acts36.mjs';

const res = await checkActs36InkPack();
assert.equal(res.ok, true, `Acts III-VI Ink pack failed:\n${res.errors.join('\n')}`);
assert.equal(res.stops, 10, 'All 10 valley.json stops must be covered');
assert.equal(res.cutscenes, 4, 'All 4 Acts III-VI chapter-beat cutscenes must be present');
assert.ok(res.strings >= 60, `Expected >= 60 English strings, got ${res.strings}`);

const speakers = new Set(SPEC_682_SPEAKERS);

// Negative test 1: swapped choice labels caught by exact text order check.
{
  const expected = new Map([['c.1', 'First choice'], ['c.2', 'Second choice']]);
  const swapped = {inkVersion: 21, root: [['^Second choice', '#', '^line:c.1', '/#', '^First choice', '#', '^line:c.2', '/#']]};
  const errs = [];
  validateCompiledInkExact('swapped.ink', expected, swapped, speakers, errs);
  assert.ok(errs.some(e => e.includes('swapped label')), 'Must catch swapped compiled choice labels');
}

// Negative test 2: unknown compiled speaker caught.
{
  const expected = new Map([['s.1', 'Hello']]);
  const bad = {inkVersion: 21, root: [['^Hello', '#', '^speaker:hollis', '/#', '#', '^line:s.1', '/#']]};
  const errs = [];
  validateCompiledInkExact('bad.ink', expected, bad, speakers, errs);
  assert.ok(errs.some(e => e.includes('unauthorized speaker')), 'Must catch unknown compiled speaker');
}

// Negative test 3: duplicate cutscene ID & invalid marker stop caught.
{
  const errs = [];
  validateCutsceneExact('dup.json', {id: 'act-3-both-ways', skippable: true, maxDurationMs: 5000, steps: [{type: 'wait', ms: 500}]}, new Set(), speakers, {}, new Set(['act-3-both-ways']), errs);
  assert.ok(errs.some(e => e.includes('duplicate cutscene id')), 'Must catch duplicate cutscene ID');
  const mErrs = [];
  validateMarkersAgainstStops({markers: {Bad: {stop: 'bogus', dx: 0, dy: 0}}}, new Set(['farm']), mErrs);
  assert.ok(mErrs.some(e => e.includes('unknown valley stop')), 'Must catch invalid marker anchor');
}

console.log(`Acts III-VI Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings (+ negative regressions).`);
