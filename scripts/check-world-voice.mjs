import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';
import {runtimePaths} from './build-world-offline.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIRECT_AUDIO_TRACKS = Object.freeze(['barn', 'shopA', 'cottage', 'shopB', 'boat', 'half', 'level']);
const REQUIRED_STRING_CATALOGS = Object.freeze([
  'dist/world/content/strings.en.json',
  'dist/world/content/strings.acts12.en.json',
  'dist/world/content/strings.acts36.en.json',
]);
const FIRST_PAGE_STORY_CUES = Object.freeze([
  'storm', 'parcel', 'label', 'drying', 'afterSix', 'supper',
  'feast', 'withParcel', 'withoutParcel', 'reveal',
  'short', 'longer', 'original', 'question', 'limit',
  'tables-1', 'tables-2', 'tables-3', 'tables-4', 'tables-5',
  'ask-question',
]);

async function loadWorldModule(root, relPath, tag) {
  const full = resolve(root, relPath);
  if (!existsSync(full)) {
    throw new Error(`Missing required runtime module: ${relPath}`);
  }
  const url = pathToFileURL(full).href + (root === ROOT ? '' : `?v=${tag}`);
  return import(url);
}

function catalogIdFor(rel) {
  const name = rel.split('/').pop();
  if (name === 'strings.en.json') return 'main';
  const m = /^strings\.(.+)\.en\.json$/.exec(name);
  if (m) return m[1];
  return name.replace(/^strings\.?/, '').replace(/\.json$/, '') || name;
}

export async function auditWorldVoices(root = ROOT) {
  const errors = [];
  const warnings = [];
  const tag = String(process.hrtime.bigint());

  let cues = {};
  try {
    ({cues} = await loadWorldModule(root, 'dist/world/voices/cues.mjs', tag));
  } catch (err) {
    errors.push(err.message);
  }

  let narrationMod = null;
  try {
    narrationMod = await loadWorldModule(root, 'dist/world/narration.mjs', tag);
    for (const fn of ['createReader', 'localVoice', 'requestWords']) {
      if (typeof narrationMod[fn] !== 'function') {
        errors.push(`dist/world/narration.mjs missing expected function "${fn}"`);
      }
    }
  } catch (err) {
    errors.push(err.message);
  }

  let guideVoiceMod = null;
  try {
    guideVoiceMod = await loadWorldModule(root, 'dist/world/guide-voice.mjs', tag);
    if (typeof guideVoiceMod.guideCues !== 'function') {
      errors.push('dist/world/guide-voice.mjs missing expected function "guideCues"');
    }
  } catch (err) {
    errors.push(err.message);
  }

  let SITES = null;
  let CauldronRound = null;
  let nextStep = null;
  try {
    const coreMod = await loadWorldModule(root, 'dist/world/core.mjs', tag);
    if (!Array.isArray(coreMod.SITES) || !coreMod.SITES.length) {
      errors.push('dist/world/core.mjs missing non-empty SITES array');
    } else {
      SITES = coreMod.SITES;
    }
  } catch (err) {
    errors.push(err.message);
  }
  try {
    const cauldronMod = await loadWorldModule(root, 'dist/world/cauldron-core.mjs', tag);
    if (typeof cauldronMod.CauldronRound !== 'function') {
      errors.push('dist/world/cauldron-core.mjs missing expected constructor "CauldronRound"');
    } else {
      CauldronRound = cauldronMod.CauldronRound;
    }
    if (typeof cauldronMod.nextStep !== 'function') {
      errors.push('dist/world/cauldron-core.mjs missing expected function "nextStep"');
    } else {
      nextStep = cauldronMod.nextStep;
    }
  } catch (err) {
    errors.push(err.message);
  }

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

  const requiredRuntimeCues = new Set(FIRST_PAGE_STORY_CUES);
  const firstPagePath = resolve(root, 'dist/world/content/first-page.json');
  if (!existsSync(firstPagePath)) {
    errors.push('Missing required content file: dist/world/content/first-page.json');
  } else {
    try {
      const firstPage = JSON.parse(readFileSync(firstPagePath, 'utf8'));
      const places = firstPage?.visits?.places;
      if (!Array.isArray(places) || !places.length) {
        errors.push('Missing or empty visits.places in dist/world/content/first-page.json');
      } else {
        for (const place of places) {
          if (typeof place?.id !== 'string' || !place.id.trim()) {
            errors.push('Invalid visits.places entry without id in dist/world/content/first-page.json');
          } else {
            requiredRuntimeCues.add(`ask-${place.id}`);
          }
        }
      }
    } catch (err) {
      errors.push(`Malformed JSON in dist/world/content/first-page.json: ${err.message}`);
    }
  }

  if (typeof narrationMod?.requestWords === 'function' && Array.isArray(SITES)) {
    for (const [index, site] of SITES.entries()) {
      if (!site || typeof site.id !== 'string' || !site.id.trim()) {
        errors.push(`Invalid site entry in dist/world/core.mjs SITES at index ${index}`);
        continue;
      }
      try {
        const spoken = narrationMod.requestWords(site);
        if (typeof spoken !== 'string' || !spoken.trim()) {
          errors.push(`Empty requestWords() line for site "${site.id}"`);
        }
      } catch (err) {
        errors.push(`requestWords() threw for site "${site?.id ?? `#${index}`}": ${err.message}`);
      }
    }
  }

  if (typeof guideVoiceMod?.guideCues === 'function' && typeof CauldronRound === 'function' && typeof nextStep === 'function' && Array.isArray(SITES)) {
    const recordStep = (label, step) => {
      try {
        const list = guideVoiceMod.guideCues(step);
        if (!Array.isArray(list) || !list.length || list.some(key => typeof key !== 'string' || !key.trim())) {
          errors.push(`guideCues() returned empty or invalid cues for step "${label}"`);
          return;
        }
        for (const key of list) requiredRuntimeCues.add(key);
      } catch (err) {
        errors.push(`guideCues() threw for step "${label}": ${err.message}`);
      }
    };
    try {
      for (const site of SITES) {
        if (!site || typeof site.id !== 'string' || !site.id.trim()) continue;
        const round = new CauldronRound();
        round.job = site.id;
        recordStep(`${site.id}:initial`, nextStep(round));
        round.potion = true;
        recordStep(`${site.id}:potion`, nextStep(round));
        round.potion = false;
        const seen = new Set([site.id]);
        const items = Object.entries(site.recipe?.items ?? {});
        const walk = (index, held) => {
          if (index < items.length) {
            const [item, needed] = items[index];
            for (let count = 0; count <= needed; count++) walk(index + 1, {...held, [item]: count});
            return;
          }
          round.bag = {...held};
          round.pot = {};
          recordStep(`${site.id}:${JSON.stringify(held)}`, nextStep(round, seen));
        };
        walk(0, {});
      }
      const free = new CauldronRound();
      free.job = null;
      recordStep('free:start', nextStep(free));
      free.broom = true;
      recordStep('free:broom', nextStep(free));
      free.egg = true;
      recordStep('free:egg', nextStep(free));
    } catch (err) {
      errors.push(`Guide step enumeration failed: ${err.message}`);
    }
  }

  for (const cueId of [...requiredRuntimeCues].sort()) {
    if (!Object.hasOwn(cues ?? {}, cueId)) {
      errors.push(`Unmapped runtime cue "${cueId}" missing from dist/world/voices/cues.mjs`);
    }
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

  const contentDir = resolve(root, 'dist/world/content');
  const discoveredCatalogs = existsSync(contentDir)
    ? readdirSync(contentDir)
        .filter(name => /^strings.*\.json$/i.test(name))
        .sort()
        .map(name => `dist/world/content/${name}`)
    : [];
  const catalogPaths = [...new Set([...REQUIRED_STRING_CATALOGS, ...discoveredCatalogs])];

  const catalogs = {};
  const lines = new Map();
  for (const rel of catalogPaths) {
    const id = catalogIdFor(rel);
    const full = resolve(root, rel);
    if (!existsSync(full)) {
      errors.push(`Missing string catalog: ${rel}`);
      continue;
    }
    const raw = readFileSync(full, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      errors.push(`Malformed JSON in ${rel}: ${err.message}`);
      continue;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`Invalid string catalog object in ${rel}`);
      continue;
    }
    const keys = Object.keys(parsed).sort();
    for (const key of keys) {
      const value = parsed[key];
      if (typeof value !== 'string' || !value.trim()) {
        errors.push(`Empty or non-string line "${key}" in ${rel}`);
        continue;
      }
      // The English catalog also includes the staged packs. Count each ID once.
      if (lines.has(key) && lines.get(key) !== value) {
        errors.push(`Conflicting dialogue text for "${key}" in ${rel}`);
      }
      lines.set(key, value);
      const copyFlags = scanCopySource(value, {path: `${rel}#${key}`});
      if (copyFlags.length) {
        errors.push(`Child-copy review candidates in ${rel} (${key}): ${JSON.stringify(copyFlags)}`);
      }
    }
    catalogs[id] = {path: rel, lineCount: keys.length};
  }

  return {
    ok: errors.length === 0,
    directAudioCount: DIRECT_AUDIO_TRACKS.length,
    installedMp3Count: installedMp3.length,
    cueCount: Object.keys(cues ?? {}).length,
    runtimeCueCount: requiredRuntimeCues.size,
    cueTracks: cueSheet,
    catalogs,
    totalScriptLines: lines.size,
    warnings,
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await auditWorldVoices();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`World voice readiness: ${report.installedMp3Count} mp3 tracks, ${report.cueCount} timed cues across ${report.cueTracks.length} cue tracks, ${report.totalScriptLines} unique dialogue IDs.`);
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
