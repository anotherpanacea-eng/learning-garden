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

const speakers = new Set(SPEC_682_SPEAKERS);
const expected = new Map([['demo.hi', 'Hello there.']]);

// Negative 1: unauthorized compiled speaker + unauthorized event checked independently.
{
  const badCompiled = {inkVersion: 21, root: [['^Hello there.', '#', '^speaker:unauthorized', '/#', '#', '^line:demo.hi', '/#', '#', '^event:secret.admin', '/#']]};
  const errs = [];
  validateCompiledInkExact('bad.ink', expected, badCompiled, speakers, errs);
  assert.ok(errs.some(e => e.includes('unauthorized speaker')), 'Must reject unauthorized compiled speaker specifically');
  assert.ok(errs.some(e => e.includes('unauthorized event')), 'Must reject unauthorized compiled event');
}

// Negative 2: altered line ID (no substring bypass).
{
  const alteredLine = {inkVersion: 21, root: [['^Hello there.', '#', '^speaker:pip', '/#', '#', '^line:demo.hi_extra', '/#']]};
  const errs = [];
  validateCompiledInkExact('altered.ink', expected, alteredLine, speakers, errs);
  assert.ok(errs.some(e => e.includes('missing exact tag line:demo.hi')), 'Must reject altered line id');
  assert.ok(errs.some(e => e.includes('extra undeclared line tag')), 'Must reject extra undeclared line tag');
}

// Negative 3: swapped choice IDs caught by associated (lineId, text) record check.
{
  const pair = new Map([['farm.choice.parcel', 'What washed up?'], ['farm.choice.lantern', 'Shall we light a lantern?']]);
  const swapped = {
    inkVersion: 21,
    root: [['str', '^What washed up?', '#', '^line:farm.choice.lantern', '/#', '/str', 'str', '^Shall we light a lantern?', '#', '^line:farm.choice.parcel', '/#', '/str']],
  };
  const errs = [];
  validateCompiledInkExact('swapped.ink', pair, swapped, speakers, errs);
  assert.ok(errs.some(e => e.includes('compiled text mismatch')), 'Must reject swapped choice IDs');
}

// Negative 4: removed required speaker tag on spoken line caught.
{
  const missingSpeaker = {inkVersion: 21, root: [['^Hello there.', '#', '^line:demo.hi', '/#']]};
  const errs = [];
  validateCompiledInkExact('nospeaker.ink', expected, missingSpeaker, speakers, errs);
  assert.ok(errs.some(e => e.includes('missing valid speaker')), 'Must reject spoken line without speaker tag');
}

// Negative 5: appended extra text token on spoken line caught.
{
  const extraToken = {inkVersion: 21, root: [['^Hello there.', '^ Extra!', '#', '^speaker:pip', '/#', '#', '^line:demo.hi', '/#']]};
  const errs = [];
  validateCompiledInkExact('extra.ink', expected, extraToken, speakers, errs);
  assert.ok(errs.some(e => e.includes('compiled text mismatch')), 'Must reject appended extra text token');
}

// Negative 6: wrong authorized speaker, choice converted to speech, extra text after tags, duplicate #line tag in one record.
{
  const expRec = new Map([['farm.dry_1', {text: 'Dry rafters!', speaker: 'pip', isChoice: false, events: []}]]);
  const wrongSpeaker = {inkVersion: 21, root: [['^Dry rafters!', '#', '^speaker:dot', '/#', '#', '^line:farm.dry_1', '/#']]};
  const e1 = [];
  validateCompiledInkExact('ws.ink', expRec, wrongSpeaker, speakers, e1);
  assert.ok(e1.some(e => e.includes('compiled speaker mismatch')), 'Must reject wrong authorized speaker');

  const expChoice = new Map([['farm.choice.parcel', {text: 'What washed up?', speaker: null, isChoice: true, events: []}]]);
  const choiceAsSpeech = {inkVersion: 21, root: [['^What washed up?', '#', '^speaker:pip', '/#', '#', '^line:farm.choice.parcel', '/#']]};
  const e2 = [];
  validateCompiledInkExact('cas.ink', expChoice, choiceAsSpeech, speakers, e2);
  assert.ok(e2.some(e => e.includes('compiled kind mismatch')), 'Must reject choice converted into spoken line');

  const extraAfter = {inkVersion: 21, root: [['^Dry rafters!', '#', '^speaker:pip', '/#', '#', '^line:farm.dry_1', '/#', '^ Extra!']]};
  const e3 = [];
  validateCompiledInkExact('ea.ink', expRec, extraAfter, speakers, e3);
  assert.ok(e3.some(e => e.includes('unassociated text')), 'Must reject extra text after tags');

  const dupTag = {inkVersion: 21, root: [['^Dry rafters!', '#', '^speaker:pip', '/#', '#', '^line:farm.dry_1', '/#', '#', '^line:farm.dry_1', '/#']]};
  const e4 = [];
  validateCompiledInkExact('dt.ink', expRec, dupTag, speakers, e4);
  assert.ok(e4.some(e => e.includes('duplicate #line tag')), 'Must reject duplicate #line tag in one record');
}

// Negative 7: duplicate cutscene ID & nonexistent marker stop caught.
{
  const errs = [];
  const seen = new Set(['dup-scene']);
  validateCutsceneExact('dup.json', {id: 'dup-scene', skippable: true, maxDurationMs: 5000, steps: [{type: 'wait', ms: 500}]}, new Set(), speakers, {}, seen, errs);
  assert.ok(errs.some(e => e.includes('duplicate cutscene id')), 'Must reject duplicate cutscene IDs');

  const mErrs = [];
  validateMarkersAgainstStops({markers: {BadStop: {stop: 'nonexistent', dx: 0, dy: 0}}}, new Set(['farm']), mErrs);
  assert.ok(mErrs.some(e => e.includes('unknown valley stop')), 'Must reject nonexistent marker stop bindings');
}

console.log(`Acts I-II Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings (+ 6 negative regressions).`);
