// Wave 3 PR D1: unit & negative regression checks for Acts I-II 10-stop Willowbank Ink dialogue & cutscene pack.
import assert from 'node:assert/strict';
import {
  SPEC_682_SPEAKERS,
  checkActs12InkPack,
  validateCompiledInkExact,
  validateCutsceneExact,
  validateMarkersAgainstStops,
} from '../scripts/check-ink-pack-acts12.mjs';

const res = await checkActs12InkPack();
assert.equal(res.ok, true, `Acts I-II Ink pack failed:\n${res.errors.join('\n')}`);
assert.equal(res.stops, 10, 'All 10 valley.json stops must be covered');
assert.equal(res.cutscenes, 4, 'All 4 Acts I-II cutscenes must be present');
assert.ok(res.strings >= 50, `Expected >= 50 English strings, got ${res.strings}`);

// Negative regression tests for exact compiled JSON & registry enforcement.
const speakers = new Set(SPEC_682_SPEAKERS);
const expected = new Map([['demo.hi', 'Hello there.']]);

{
  const badCompiled = {inkVersion: 21, root: [['^Hello there.', '#', '^speaker:unauthorized', '/#', '#', '^line:demo.hi', '/#', '#', '^event:secret.admin', '/#']]};
  const errs = [];
  validateCompiledInkExact('bad.ink', expected, badCompiled, speakers, errs);
  assert.ok(errs.some(e => e.includes('unauthorized')), 'Must reject unauthorized compiled speaker');
  assert.ok(errs.some(e => e.includes('secret.admin')), 'Must reject unauthorized compiled event');
}

{
  const alteredLine = {inkVersion: 21, root: [['^Hello there.', '#', '^speaker:pip', '/#', '#', '^line:demo.hi_extra', '/#']]};
  const errs = [];
  validateCompiledInkExact('altered.ink', expected, alteredLine, speakers, errs);
  assert.ok(errs.some(e => e.includes('missing exact tag line:demo.hi')), 'Must reject altered line id (no substring bypass)');
  assert.ok(errs.some(e => e.includes('extra undeclared line tag')), 'Must reject extra undeclared line tag');
}

{
  const errs = [];
  const seen = new Set(['dup-scene']);
  validateCutsceneExact('dup.json', {id: 'dup-scene', skippable: true, maxDurationMs: 5000, steps: [{type: 'wait', ms: 500}]}, new Set(), speakers, {}, seen, errs);
  assert.ok(errs.some(e => e.includes('duplicate cutscene id')), 'Must reject duplicate cutscene IDs');
}

{
  const errs = [];
  validateMarkersAgainstStops({markers: {BadStop: {stop: 'nonexistent', dx: 0, dy: 0}}}, new Set(['farm']), errs);
  assert.ok(errs.some(e => e.includes('unknown valley stop')), 'Must reject nonexistent marker stop bindings');
}

console.log(`Acts I-II Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings (+ negative regressions).`);
