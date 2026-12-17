import assert from 'node:assert/strict';
import {cpSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {auditWorldVoices} from '../scripts/check-world-voice.mjs';

const live = await auditWorldVoices();
assert.equal(live.ok, true, `Expected live world voice audit to pass: ${live.errors.join('; ')}`);
assert.equal(live.directAudioCount, 7);
assert.equal(live.installedMp3Count, 13);
assert.equal(live.cueCount, 56);
assert.equal(live.totalScriptLines, 376);

// Negative checks in isolated temp root
const tempRoot = mkdtempSync(join(tmpdir(), 'lg-voice-neg-'));
try {
  cpSync(new URL('../dist/world', import.meta.url), join(tempRoot, 'dist/world'), {recursive: true});
  writeFileSync(
    join(tempRoot, 'dist/world/voices/cues.mjs'),
    'export const cues = { a: ["stage", 0, 5], b: ["stage", 4, 2] };\n',
  );
  const overlap = await auditWorldVoices(tempRoot);
  assert.equal(overlap.ok, false);
  assert.ok(overlap.errors.some(e => e.includes('Overlapping cue slices')));

  writeFileSync(
    join(tempRoot, 'dist/world/voices/cues.mjs'),
    'export const cues = { bad: ["missing-track", 0, 1] };\n',
  );
  const missing = await auditWorldVoices(tempRoot);
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.some(e => e.includes('missing-track.mp3')));

  writeFileSync(
    join(tempRoot, 'dist/world/voices/cues.mjs'),
    'export const cues = { ok: ["stage", 0, 1] };\n',
  );
  writeFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), '{"bad.line": ""}\n');
  const emptyStr = await auditWorldVoices(tempRoot);
  assert.equal(emptyStr.ok, false);
  assert.ok(emptyStr.errors.some(e => e.includes('Empty or non-string line')));
} finally {
  rmSync(tempRoot, {recursive: true, force: true});
}

console.log('World voice readiness checks passed: live 13 tracks / 57 cues /', live.totalScriptLines, 'script lines + 3 negative regressions.');
