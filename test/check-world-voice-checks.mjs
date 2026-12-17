import assert from 'node:assert/strict';
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {auditWorldVoices} from '../scripts/check-world-voice.mjs';

const live = await auditWorldVoices();
assert.equal(live.ok, true, `Expected live world voice audit to pass: ${live.errors.join('; ')}`);
assert.equal(live.directAudioCount, 7);
assert.equal(live.installedMp3Count, 13);
assert.equal(live.cueCount, 56);
assert.equal(live.runtimeCueCount, 56);
assert.equal(live.totalScriptLines, 376);

// Negative checks in isolated temp root
const tempRoot = mkdtempSync(join(tmpdir(), 'lg-voice-neg-'));
try {
  cpSync(new URL('../dist/world', import.meta.url), join(tempRoot, 'dist/world'), {recursive: true});
  const realCuesPath = join(tempRoot, 'dist/world/voices/cues.mjs');
  const realCuesText = readFileSync(realCuesPath, 'utf8');
  const realMainStrings = readFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), 'utf8');

  // 1. Overlapping cue slices on a track
  writeFileSync(
    realCuesPath,
    'export const cues = { a: ["stage", 0, 5], b: ["stage", 4, 2] };\n',
  );
  const overlap = await auditWorldVoices(tempRoot);
  assert.equal(overlap.ok, false);
  assert.ok(overlap.errors.some(e => e.includes('Overlapping cue slices')));

  // 2. Unmapped required runtime cue while keeping track, timing, and total count identical
  writeFileSync(
    realCuesPath,
    realCuesText.replace('"deliver-barn"', '"deliver-barn-renamed"'),
  );
  const unmapped = await auditWorldVoices(tempRoot);
  assert.equal(unmapped.ok, false);
  assert.equal(unmapped.cueCount, 56);
  assert.ok(unmapped.errors.some(e => e.includes('Unmapped runtime cue "deliver-barn"')));

  // 3. Missing MP3 track
  writeFileSync(
    realCuesPath,
    'export const cues = { bad: ["missing-track", 0, 1] };\n',
  );
  const missing = await auditWorldVoices(tempRoot);
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.some(e => e.includes('missing-track.mp3')));

  // 4. Blank dialogue line in strings.en.json
  writeFileSync(realCuesPath, realCuesText);
  writeFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), '{"bad.line": ""}\n');
  const emptyStr = await auditWorldVoices(tempRoot);
  assert.equal(emptyStr.ok, false);
  assert.ok(emptyStr.errors.some(e => e.includes('Empty or non-string line')));

  // 5. Escaped child-copy flagged term inside parsed string value
  writeFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), '{"esc.line": "Check \\u0070rovenance carefully."}\n');
  const escapedCopy = await auditWorldVoices(tempRoot);
  assert.equal(escapedCopy.ok, false);
  assert.ok(escapedCopy.errors.some(e => e.includes('Child-copy review candidates')));

  // 6. Extra strings*.json catalog discovered automatically
  writeFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), realMainStrings);
  const extraPath = join(tempRoot, 'dist/world/content/strings.extra.en.json');
  writeFileSync(extraPath, '{"extra.blank": "   "}\n');
  const extraCatalog = await auditWorldVoices(tempRoot);
  assert.equal(extraCatalog.ok, false);
  assert.ok(extraCatalog.errors.some(e => e.includes('strings.extra.en.json')));
  rmSync(extraPath);

  // 7. Missing required runtime module (narration.mjs)
  rmSync(join(tempRoot, 'dist/world/narration.mjs'));
  const missingNarration = await auditWorldVoices(tempRoot);
  assert.equal(missingNarration.ok, false);
  assert.ok(missingNarration.errors.some(e => e.includes('narration.mjs')));
} finally {
  rmSync(tempRoot, {recursive: true, force: true});
}

console.log(`World voice readiness checks passed: live ${live.installedMp3Count} tracks / ${live.cueCount} cues / ${live.totalScriptLines} script lines + 7 negative regressions.`);
