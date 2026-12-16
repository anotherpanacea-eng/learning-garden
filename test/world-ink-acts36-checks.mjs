// Wave 3 PR D2: unit checks for Acts III-VI 10-stop Willowbank Ink dialogue & chapter-beat cutscenes.
import assert from 'node:assert/strict';
import {checkActs36InkPack} from '../scripts/check-ink-pack-acts36.mjs';

const res = await checkActs36InkPack();
assert.equal(res.ok, true, `Acts III-VI Ink pack failed:\n${res.errors.join('\n')}`);
assert.equal(res.stops, 10, 'All 10 valley.json stops must be covered');
assert.equal(res.cutscenes, 4, 'All 4 Acts III-VI chapter-beat cutscenes must be present');
assert.ok(res.strings >= 60, `Expected >= 60 English strings, got ${res.strings}`);
console.log(`Acts III-VI Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings.`);
