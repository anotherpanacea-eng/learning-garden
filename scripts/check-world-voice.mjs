import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';
import {runtimePaths} from './build-world-offline.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIRECT_AUDIO_TRACKS = Object.freeze(['barn', 'shopA', 'cottage', 'shopB', 'boat', 'half', 'level']);
const STRING_CATALOGS = Object.freeze([
  {id: 'main', rel: 'dist/world/content/strings.en.json'},
  {id: 'acts12', rel: 'dist/world/content/strings.acts12.en.json'},
  {id: 'acts36', rel: 'dist/world/content/strings.acts36.en.json'},
]);

export async function auditWorldVoices(root = ROOT) {
  const errors = [];
  const warnings = [];
  const cuesPath = resolve(root, 'dist/world/voices/cues.mjs');
  const cuesUrl = pathToFileURL(cuesPath).href + (root === ROOT ? '' : `?v=${process.hrtime.bigint()}`);
  const {cues} = await import(cuesUrl);

  const voicesDir = resolve(root, 'dist/world/voices');
  const installedMp3 = existsSync(voicesDir)
    ? readdirSync(voicesDir).filter(name => name.endsWith('.mp3')).sort()
    : [];
  const offlineSet = new Set(runtimePaths);
  const trackSlices = new Map();

  for (const track of DIRECT_AUDIO_TRACKS) {
    const rel = `voices/${track}.mp3`;
    const full = resolve(root, 'dist/world', rel);
    if (!existsSync(full) || statSync(full).size <= 0) {
      errors.push(`Missing or empty direct audio file: dist/world/${rel}`);
    }
    if (!offlineSet.has(rel)) {
      errors.push(`Direct audio track missing from offline manifest: ${rel}`);
    }
  }

  for (const [cueId, spec] of Object.entries(cues ?? {})) {
    if (!Array.isArray(spec) || spec.length !== 3) {
      errors.push(`Invalid cue tuple for "${cueId}": expected [track, offset, duration]`);
      continue;
    }
    const [track, offset, duration] = spec;
    if (typeof track !== 'string' || !track) {
      errors.push(`Invalid cue track for "${cueId}"`);
      continue;
    }
    if (!Number.isFinite(offset) || offset < 0 || !Number.isFinite(duration) || duration <= 0) {
      errors.push(`Invalid cue bounds for "${cueId}": offset=${offset}, duration=${duration}`);
      continue;
    }
    const rel = `voices/${track}.mp3`;
    const full = resolve(root, 'dist/world', rel);
    if (!existsSync(full) || statSync(full).size <= 0) {
      errors.push(`Missing or empty cue track "${rel}" referenced by "${cueId}"`);
    }
    if (!offlineSet.has(rel)) {
      errors.push(`Cue track "${rel}" referenced by "${cueId}" missing from offline manifest`);
    }
    if (!trackSlices.has(track)) trackSlices.set(track, []);
    trackSlices.get(track).push({cueId, offset, end: offset + duration, duration});
  }

  const cueSheet = [];
  for (const [track, slices] of [...trackSlices.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    slices.sort((a, b) => a.offset - b.offset);
    for (let i = 1; i < slices.length; i++) {
      const prev = slices[i - 1];
      const next = slices[i];
      if (prev.end > next.offset + 0.001) {
        errors.push(`Overlapping cue slices on track "${track}": "${prev.cueId}" ends at ${prev.end.toFixed(3)}s > "${next.cueId}" starts at ${next.offset.toFixed(3)}s`);
      }
    }
    const maxEnd = slices.reduce((m, s) => Math.max(m, s.end), 0);
    cueSheet.push({track, cueCount: slices.length, lastEndSec: Number(maxEnd.toFixed(3))});
  }

  const referencedMp3 = new Set([
    ...DIRECT_AUDIO_TRACKS.map(t => `${t}.mp3`),
    ...[...trackSlices.keys()].map(t => `${t}.mp3`),
  ]);
  for (const file of installedMp3) {
    if (!referencedMp3.has(file)) {
      warnings.push(`Unreferenced mp3 track in dist/world/voices/: ${file}`);
    }
  }

  const catalogs = {};
  let totalScriptLines = 0;
  for (const cat of STRING_CATALOGS) {
    const full = resolve(root, cat.rel);
    if (!existsSync(full)) {
      errors.push(`Missing string catalog: ${cat.rel}`);
      continue;
    }
    const raw = readFileSync(full, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      errors.push(`Malformed JSON in ${cat.rel}: ${err.message}`);
      continue;
    }
    const keys = Object.keys(parsed).sort();
    for (const key of keys) {
      if (typeof parsed[key] !== 'string' || !parsed[key].trim()) {
        errors.push(`Empty or non-string line "${key}" in ${cat.rel}`);
      }
    }
    const copyFlags = scanCopySource(raw, {path: cat.rel});
    if (copyFlags.length) {
      errors.push(`Child-copy review candidates in ${cat.rel}: ${JSON.stringify(copyFlags)}`);
    }
    catalogs[cat.id] = {path: cat.rel, lineCount: keys.length};
    totalScriptLines += keys.length;
  }

  return {
    ok: errors.length === 0,
    directAudioCount: DIRECT_AUDIO_TRACKS.length,
    installedMp3Count: installedMp3.length,
    cueCount: Object.keys(cues ?? {}).length,
    cueTracks: cueSheet,
    catalogs,
    totalScriptLines,
    warnings,
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await auditWorldVoices();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`World voice readiness: ${report.installedMp3Count} mp3 tracks, ${report.cueCount} timed cues across ${report.cueTracks.length} cue tracks, ${report.totalScriptLines} scripted dialogue lines.`);
    for (const entry of report.cueTracks) {
      console.log(`  track ${entry.track}: ${entry.cueCount} cues (up to ${entry.lastEndSec}s)`);
    }
    if (report.warnings.length) {
      for (const w of report.warnings) console.warn('WARN:', w);
    }
    if (report.errors.length) {
      for (const e of report.errors) console.error('ERROR:', e);
    }
  }
  if (!report.ok) process.exit(1);
}
