// Wave 3 PR D1: unit checks for Acts I-II 10-stop Willowbank Ink dialogue & cutscene pack.
import assert from 'node:assert/strict';
import {checkActs12InkPack} from '../scripts/check-ink-pack-acts12.mjs';

const res = await checkActs12InkPack();
assert.equal(res.ok, true, `Acts I-II Ink pack failed:\n${res.errors.join('\n')}`);
assert.equal(res.stops, 10, 'All 10 valley.json stops must be covered');
assert.equal(res.cutscenes, 4, 'All 4 Acts I-II cutscenes must be present');
assert.ok(res.strings >= 50, `Expected >= 50 English strings, got ${res.strings}`);
console.log(`Acts I-II Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings.`);
