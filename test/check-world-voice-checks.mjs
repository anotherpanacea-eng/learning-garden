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
assert.equal(live.totalScriptLines, live.catalogs.main.lineCount);
assert.ok(live.totalScriptLines > 0);

// Negative checks in isolated temp root
const tempRoot = mkdtempSync(join(tmpdir(), 'lg-voice-neg-'));
try {
  cpSync(new URL('../dist/world', import.meta.url), join(tempRoot, 'dist/world'), {recursive: true});
  const realCuesPath = join(tempRoot, 'dist/world/voices/cues.mjs');
  const realCuesText = readFileSync(realCuesPath, 'utf8');
  const realMainStrings = readFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), 'utf8');

  const packPath = join(tempRoot, 'dist/world/content/strings.acts12.en.json');
  const packText = readFileSync(packPath, 'utf8');
  const pack = JSON.parse(packText);
  const key = Object.keys(pack)[0];
  assert.equal(pack[key], JSON.parse(realMainStrings)[key]);
  pack[key] += ' Here.';
  writeFileSync(packPath, JSON.stringify(pack));
  const conflict = await auditWorldVoices(tempRoot);
  assert.ok(conflict.errors.some(e => e.includes(`Conflicting dialogue text for "${key}"`)));
  writeFileSync(packPath, packText);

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

  // 3. Missing MP3 track (delete an existing manifest-listed MP3 and assert the missing-file diagnostic specifically)
  writeFileSync(realCuesPath, realCuesText);
  const stageMp3Path = join(tempRoot, 'dist/world/voices/stage.mp3');
  const stageMp3Bytes = readFileSync(stageMp3Path);
  rmSync(stageMp3Path);
  const missing = await auditWorldVoices(tempRoot);
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.some(e => e.includes('Missing or empty cue track "voices/stage.mp3"')));
  writeFileSync(stageMp3Path, stageMp3Bytes);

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

  // 6. Extra dotted and non-dotted strings*.json catalogs discovered automatically
  writeFileSync(join(tempRoot, 'dist/world/content/strings.en.json'), realMainStrings);
  const extraPath = join(tempRoot, 'dist/world/content/strings.extra.en.json');
  writeFileSync(extraPath, '{"extra.blank": "   "}\n');
  const extraCatalog = await auditWorldVoices(tempRoot);
  assert.equal(extraCatalog.ok, false);
  assert.ok(extraCatalog.errors.some(e => e.includes('strings.extra.en.json')));
  rmSync(extraPath);

  const nonDottedPath = join(tempRoot, 'dist/world/content/strings-extra.en.json');
  writeFileSync(nonDottedPath, '{"extra.esc": "\\u0070rovenance"}\n');
  const nonDottedCatalog = await auditWorldVoices(tempRoot);
  assert.equal(nonDottedCatalog.ok, false);
  assert.ok(nonDottedCatalog.errors.some(e => e.includes('strings-extra.en.json')));
  rmSync(nonDottedPath);

  // 7. Missing or non-function cauldron-core.mjs exports
  const cauldronCorePath = join(tempRoot, 'dist/world/cauldron-core.mjs');
  const realCauldronCore = readFileSync(cauldronCorePath, 'utf8');
  writeFileSync(cauldronCorePath, 'export const CauldronRound = null; export const nextStep = 123;\n');
  const badCauldron = await auditWorldVoices(tempRoot);
  assert.equal(badCauldron.ok, false);
  assert.ok(badCauldron.errors.some(e => e.includes('CauldronRound')));
  assert.ok(badCauldron.errors.some(e => e.includes('nextStep')));
  writeFileSync(cauldronCorePath, realCauldronCore);

  // 8. Missing first-page.json or empty visits.places
  const firstPagePath = join(tempRoot, 'dist/world/content/first-page.json');
  const realFirstPage = readFileSync(firstPagePath, 'utf8');
  writeFileSync(firstPagePath, '{"visits": {"places": []}}\n');
  const emptyVisits = await auditWorldVoices(tempRoot);
  assert.equal(emptyVisits.ok, false);
  assert.ok(emptyVisits.errors.some(e => e.includes('visits.places')));
  rmSync(firstPagePath);
  const missingFirstPage = await auditWorldVoices(tempRoot);
  assert.equal(missingFirstPage.ok, false);
  assert.ok(missingFirstPage.errors.some(e => e.includes('first-page.json')));
  writeFileSync(firstPagePath, realFirstPage);

  // 9. Missing required runtime module (narration.mjs)
  rmSync(join(tempRoot, 'dist/world/narration.mjs'));
  const missingNarration = await auditWorldVoices(tempRoot);
  assert.equal(missingNarration.ok, false);
  assert.ok(missingNarration.errors.some(e => e.includes('narration.mjs')));
  const realCorePath = join(tempRoot, 'dist/world/core.mjs');
  const realCore = readFileSync(realCorePath, 'utf8');

  // 10. Malformed null SITES entry returns structured ok:false error instead of throwing
  writeFileSync(join(tempRoot, 'dist/world/narration.mjs'), readFileSync(new URL('../dist/world/narration.mjs', import.meta.url)));
  writeFileSync(realCorePath, realCore.replace('export const SITES = [', 'export const SITES = [null, '));
  const nullSite = await auditWorldVoices(tempRoot);
  assert.equal(nullSite.ok, false);
  assert.ok(nullSite.errors.some(e => e.includes('Invalid site entry')));
  writeFileSync(realCorePath, realCore);

  // 11. Empty guideCues() return for an active step fails loudly instead of silently dropping runtime cues
  const guideVoicePath = join(tempRoot, 'dist/world/guide-voice.mjs');
  const realGuideVoice = readFileSync(guideVoicePath, 'utf8');
  const mutatedGuideVoice = realGuideVoice.replace(
    "if (code === 'visit'",
    "if (code === 'deliver' && site === 'barn') return []; if (code === 'visit'",
  );
  assert.notEqual(mutatedGuideVoice, realGuideVoice);
  writeFileSync(guideVoicePath, mutatedGuideVoice);
  const emptyGuideCues = await auditWorldVoices(tempRoot);
  assert.equal(emptyGuideCues.ok, false);
  assert.ok(emptyGuideCues.errors.some(e => e.includes('guideCues() returned empty or invalid cues')));
} finally {
  rmSync(tempRoot, {recursive: true, force: true});
}

console.log(`World voice readiness checks passed: live ${live.installedMp3Count} tracks / ${live.cueCount} cues / ${live.totalScriptLines} unique dialogue IDs plus negative regressions.`);
