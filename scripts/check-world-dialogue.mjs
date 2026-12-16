// Spec 682: deterministic offline Ink compiler, bidirectional catalog parity, orphan check, shard cutscene validation, and child-copy check.
import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Compiler} from './vendor/ink-full.mjs';
import {scanCopySource} from './check-child-copy.mjs';
import {ALLOWED_EVENTS, extractDialogueStrings, validateDialogue} from '../dist/world/dialogue-core.mjs';
import {validateCutscene} from '../dist/world/cutscene-core.mjs';

import {checkActs12InkPack} from './check-ink-pack-acts12.mjs';
import {checkActs36InkPack} from './check-ink-pack-acts36.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value).sort().map(k => [k, sortKeys(value[k])])
    );
  }
  return value;
}

export function compileInkSource(sourceText) {
  const compiler = new Compiler(sourceText);
  const story = compiler.Compile();
  const raw = JSON.parse(story.ToJson());
  return JSON.stringify(sortKeys(raw), null, 2) + '\n';
}

export function loadMapMarkers(root = ROOT) {
  const farmMap = JSON.parse(readFileSync(resolve(root, 'dist/world/maps/farm.json'), 'utf8'));
  const markers = new Set();
  for (const layer of farmMap.layers ?? []) {
    if (layer.name === 'Markers' && Array.isArray(layer.objects)) {
      for (const obj of layer.objects) if (obj.name) markers.add(obj.name);
    }
  }
  const extra = JSON.parse(readFileSync(resolve(root, 'dist/world/content/cutscenes/markers.json'), 'utf8'));
  for (const name of Object.keys(extra.markers ?? {})) markers.add(name);
  return markers;
}

// Staged dialogue has separate speaker and marker registries. Its own checker
// verifies the source, compiled Ink and cutscenes before we join the catalogs.
const staged = [
  {id: 'acts36', folder: 'acts36', check: checkActs36InkPack},
  {id: 'acts12', folder: 'stops', check: checkActs12InkPack},
];
export async function checkWorldDialogue({
  root = ROOT,
  write = false,
  shard = null,
  allowedEvents = ALLOWED_EVENTS,
} = {}) {
  const errors = [];
  const speakersDoc = JSON.parse(readFileSync(resolve(root, 'dist/world/content/dialogue/speakers.json'), 'utf8'));
  const markers = loadMapMarkers(root);
  const inkDir = resolve(root, 'content/world/dialogue');
  const compiledDir = resolve(root, 'dist/world/content/dialogue');
  const cutsceneDir = resolve(root, 'dist/world/content/cutscenes');
  const stringsPath = resolve(root, 'dist/world/content/strings.en.json');

  const inkFiles = readdirSync(inkDir).filter(f => f.endsWith('.ink')).sort();
  const cutsceneFiles = readdirSync(cutsceneDir)
    .filter(f => f.endsWith('.json') && f !== 'markers.json' && !staged.some(pack => f === pack.id + '-markers.json'))
    .sort();

  // Support shard validation for either an .ink script (plus matching-prefix cutscenes) or a cutscene .json file.
  let targetInkFiles = inkFiles;
  let targetCutscenes = cutsceneFiles;
  if (shard) {
    const base = basename(shard);
    // Packs validate as a unit because several stops share a catalog.
    const folder = shard.replaceAll('\\', '/').split('/').at(-2);
    const pack = staged.find(item => base.endsWith('.ink') ? item.folder === folder : item.id === folder);
    if (pack) {
      const dir = base.endsWith('.ink') ? inkDir : cutsceneDir;
      if (!/^[a-z0-9-]+\.(ink|json)$/.test(base) || !existsSync(resolve(dir, folder, base))) {
        return {ok: false, errors: ['Unknown pack file ' + shard]};
      }
      const result = await pack.check(root);
      return {...result, inkCount: result.stops, cutsceneCount: result.cutscenes, lines: result.strings};
    }
    if (base.endsWith('.json')) {
      targetInkFiles = [];
      targetCutscenes = cutsceneFiles.filter(f => f === base);
      if (targetCutscenes.length === 0) {
        return {ok: false, errors: [`Shard cutscene file not found in dist/world/content/cutscenes/: ${shard}`], lines: 0};
      }
    } else {
      targetInkFiles = inkFiles.filter(f => f === base);
      if (targetInkFiles.length === 0) {
        return {ok: false, errors: [`Shard file not found in content/world/dialogue/: ${shard}`], lines: 0};
      }
      const prefix = base.replace(/\.ink$/, '');
      targetCutscenes = cutsceneFiles.filter(f => f === `${prefix}.json` || f.startsWith(`${prefix}-`));
    }
  } else {
    // Full-tree check: reject orphan compiled .ink.json files with no source .ink.
    const expectedCompiled = new Set(inkFiles.map(f => f.replace(/\.ink$/, '.ink.json')));
    for (const f of readdirSync(compiledDir).filter(n => n.endsWith('.ink.json')).sort()) {
      if (!expectedCompiled.has(f)) {
        errors.push(`Orphan compiled Ink file dist/world/content/dialogue/${f} has no matching .ink source`);
      }
    }
  }

  const allStrings = new Map();

  for (const file of targetInkFiles) {
    const id = file.replace(/\.ink$/, '');
    const sourceText = readFileSync(resolve(inkDir, file), 'utf8');
    let compiledText;
    try {
      compiledText = compileInkSource(sourceText);
    } catch (err) {
      errors.push(`${file}: compile failed: ${err.message}`);
      continue;
    }
    const outPath = resolve(compiledDir, `${id}.ink.json`);
    if (write) {
      writeFileSync(outPath, compiledText, 'utf8');
    } else {
      let existing = '';
      try { existing = readFileSync(outPath, 'utf8'); } catch {
        errors.push(`${file}: missing compiled ${id}.ink.json`);
        continue;
      }
      if (existing.replace(/\r\n/g, '\n') !== compiledText) {
        errors.push(`${file}: committed dist/world/content/dialogue/${id}.ink.json differs from deterministic compile`);
      }
    }
    const compiledJson = JSON.parse(compiledText);
    const valErrors = validateDialogue(sourceText, compiledJson, {speakers: speakersDoc, allowedEvents});
    for (const e of valErrors) errors.push(`${file}: ${e}`);
    if (valErrors.length > 0) continue;

    const extracted = extractDialogueStrings(compiledJson, sourceText);
    for (const [lineId, text] of Object.entries(extracted)) {
      if (allStrings.has(lineId)) {
        errors.push(`Duplicate line id '${lineId}' across dialogue scripts (in ${file})`);
      }
      allStrings.set(lineId, text);
      const copyFlags = scanCopySource(text, {path: `content/world/dialogue/${file}#${lineId}`});
      for (const flag of copyFlags) errors.push(`Child-copy flag in ${file} (${lineId}): ${flag.rule ?? flag.message ?? JSON.stringify(flag)}`);
    }
  }

  for (const file of targetCutscenes) {
    const doc = JSON.parse(readFileSync(resolve(cutsceneDir, file), 'utf8'));
    for (const step of doc.steps ?? []) {
      if (step?.type === 'line' && typeof step.line === 'string' && typeof step.text === 'string') {
        if (allStrings.has(step.line)) {
          errors.push(`Duplicate line id '${step.line}' in cutscene ${file}`);
        }
        allStrings.set(step.line, step.text);
        const copyFlags = scanCopySource(step.text, {path: `dist/world/content/cutscenes/${file}#${step.line}`});
        for (const flag of copyFlags) errors.push(`Child-copy flag in ${file} (${step.line}): ${flag.rule ?? flag.message ?? JSON.stringify(flag)}`);
      }
    }
  }

  let inkCount = targetInkFiles.length;
  let cutsceneCount = targetCutscenes.length;
  if (!shard) {
    for (const pack of staged) {
      const result = await pack.check(root);
      errors.push(...result.errors);
      inkCount += result.stops;
      cutsceneCount += result.cutscenes;
      const expected = readdirSync(resolve(inkDir, pack.folder)).filter(f => f.endsWith('.ink'));
      for (const name of readdirSync(resolve(compiledDir, pack.folder))) {
        if (name.endsWith('.ink.json') && !expected.includes(name.slice(0, -5))) {
          errors.push('Orphan compiled Ink file ' + pack.folder + '/' + name);
        }
      }
      const catalog = JSON.parse(readFileSync(resolve(root, 'dist/world/content/strings.' + pack.id + '.en.json'), 'utf8'));
      for (const [id, line] of Object.entries(catalog)) {
        if (allStrings.has(id)) errors.push('Duplicate line id ' + id + ' in ' + pack.id);
        else allStrings.set(id, line);
      }
    }
    if (errors.length && write) return {ok: false, errors};
    const expectedCatalog = Object.fromEntries(
      [...allStrings.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    );
    const catalogJsonText = JSON.stringify(expectedCatalog, null, 2) + '\n';
    if (write) {
      writeFileSync(stringsPath, catalogJsonText, 'utf8');
    }

    let committedStrings = {};
    try {
      committedStrings = JSON.parse(readFileSync(stringsPath, 'utf8'));
    } catch {
      errors.push('Missing or unreadable dist/world/content/strings.en.json');
    }

    for (const [id, text] of Object.entries(expectedCatalog)) {
      if (!Object.hasOwn(committedStrings, id)) errors.push(`strings.en.json missing key '${id}'`);
      else if (committedStrings[id] !== text) errors.push(`strings.en.json mismatch for '${id}'`);
    }
    for (const id of Object.keys(committedStrings)) {
      if (!Object.hasOwn(expectedCatalog, id)) errors.push(`strings.en.json orphan key '${id}'`);
      else {
        const copyFlags = scanCopySource(String(committedStrings[id]), {path: `dist/world/content/strings.en.json#${id}`});
        for (const flag of copyFlags) errors.push(`Child-copy flag in strings.en.json (${id}): ${flag.rule ?? flag.message ?? JSON.stringify(flag)}`);
      }
    }

    for (const file of targetCutscenes) {
      const doc = JSON.parse(readFileSync(resolve(cutsceneDir, file), 'utf8'));
      const cErrors = validateCutscene(doc, {markers, strings: committedStrings, speakers: speakersDoc});
      for (const e of cErrors) errors.push(`${file}: ${e}`);
    }
  } else {
    const shardStrings = Object.fromEntries(allStrings.entries());
    const committedStrings = existsSync(stringsPath) ? JSON.parse(readFileSync(stringsPath, 'utf8')) : {};
    const mergedStrings = {...committedStrings, ...shardStrings};
    for (const file of targetCutscenes) {
      const doc = JSON.parse(readFileSync(resolve(cutsceneDir, file), 'utf8'));
      const cErrors = validateCutscene(doc, {markers, strings: mergedStrings, speakers: speakersDoc});
      for (const e of cErrors) errors.push(`${file}: ${e}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    lines: allStrings.size,
    inkCount, cutsceneCount,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const write = process.argv.includes('--write');
  const shardIdx = process.argv.indexOf('--shard');
  const shard = shardIdx >= 0 ? process.argv[shardIdx + 1] : null;
  const result = await checkWorldDialogue({write, shard});
  if (!result.ok) {
    for (const err of result.errors) console.error(err);
    process.exit(1);
  }
  console.log(`World dialogue check passed: ${result.inkCount} Ink script(s), ${result.cutsceneCount} cutscene(s), ${result.lines} English string(s).`);
}
