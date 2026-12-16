// Wave 3 PR D2: hardened Spec-682-conformant validator for Acts III-VI 10-stop Ink dialogue & chapter-beat cutscenes.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const SPEC_682_SPEAKERS = Object.freeze([
  'pip', 'dot', 'mira', 'ember', 'bramble', 'nuria', 'leon', 'lucie',
  'barn', 'baker', 'cottage', 'magpie', 'otter', 'guide', 'narrator',
]);
const ALLOWED_SPEAKERS = new Set(SPEC_682_SPEAKERS);
// Deferred Spec 681 story-layer world variables (read-only inside Ink; zero ~ mutations).
const ALLOWED_ACT36_VARS = new Set([
  'act_3_started', 'act_4_started', 'act_4_plan',
  'act_5_started', 'act_5_kept', 'act_6_started', 'act_6_warned', 'act_6_journey', 'act_6_ended',
]);
const ALLOWED_EVENTS = new Set(['open.barn_request']);
const LINE_ID_RE = /^[a-z0-9]+(?:\.[a-z0-9_]+)+$/;
const AUTO_LIMITS = {
  camera: {min: 0, max: 5000},
  walk: {min: 1, max: 8000},
  react: {min: 0, max: 3000},
  wait: {min: 1, max: 5000},
};

function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])]));
  }
  return v;
}

// Extract exact associated Ink JSON records ({lineId, text, speaker, events, isChoice}) and all tags.
export function inspectCompiledInkJson(compiledJson) {
  const tagTokens = [];
  const records = [];

  function walk(node) {
    if (Array.isArray(node)) {
      let i = 0;
      while (i < node.length) {
        if (typeof node[i] === 'string' && node[i].startsWith('^')) {
          const isChoice = i > 0 && node[i - 1] === 'str';
          const textParts = [];
          while (i < node.length && typeof node[i] === 'string' && node[i].startsWith('^')) {
            textParts.push(node[i].slice(1));
            i++;
          }
          const text = textParts.join('').trim();
          const localTags = [];
          while (i < node.length && node[i] === '#') {
            i++;
            let buf = '';
            while (i < node.length && node[i] !== '/#') {
              if (typeof node[i] === 'string' && node[i].startsWith('^')) buf += node[i].slice(1);
              i++;
            }
            if (node[i] === '/#') i++;
            const tok = buf.trim();
            if (tok) { localTags.push(tok); tagTokens.push(tok); }
          }
          if (text || localTags.length > 0) {
            let lineId = null, speaker = null, dupLine = false;
            const events = [];
            for (const tok of localTags) {
              if (tok.startsWith('line:')) {
                if (lineId !== null) dupLine = true;
                lineId = tok.slice('line:'.length).trim();
              } else if (tok.startsWith('speaker:')) speaker = tok.slice('speaker:'.length).trim();
              else if (tok.startsWith('event:')) events.push(tok.slice('event:'.length).trim());
            }
            records.push({lineId, text, speaker, events, isChoice, dupLine});
          }
          continue;
        }
        if (node[i] === '#') {
          i++;
          let buf = '';
          while (i < node.length && node[i] !== '/#') {
            if (typeof node[i] === 'string' && node[i].startsWith('^')) buf += node[i].slice(1);
            i++;
          }
          if (node[i] === '/#') i++;
          const tok = buf.trim();
          if (tok) {
            tagTokens.push(tok);
            if (tok.startsWith('line:')) {
              records.push({lineId: tok.slice('line:'.length).trim(), text: '', speaker: null, events: [], isChoice: false, dupLine: false, orphan: true});
            } else if (tok.startsWith('event:')) {
              records.push({lineId: null, text: '', speaker: null, events: [tok.slice('event:'.length).trim()], isChoice: false, dupLine: false, orphanEvent: tok.slice('event:'.length).trim()});
            }
          }
          continue;
        }
        if (node[i] && typeof node[i] === 'object') walk(node[i]);
        i++;
      }
      return;
    }
    if (node && typeof node === 'object') {
      for (const val of Object.values(node)) walk(val);
    }
  }
  walk(compiledJson.root);
  return {tagTokens, records};
}

export function validateCompiledInkExact(file, extractedOrdered, compiledJson, speakers, errors) {
  if (!compiledJson || compiledJson.inkVersion !== 21 || !Array.isArray(compiledJson.root)) {
    errors.push(`${file}: compiled JSON must be Ink v21 with root array`);
    return;
  }
  // Compiled-JSON divert DFS cycle guard (syntax-independent, including relative .^ self/backward loops).
  const cAdj = new Map([['__root__', new Set()]]);
  function resolveRelativeTarget(pathStack, target, owner) {
    // Ink relative path: e.g. '.^', '.^.b', '.^.^.^.5', '.^.^.other_knot'.
    const parts = target.split('.').filter(Boolean);
    const last = parts[parts.length - 1];
    // Forward compiler jumps into a child sub-block (b/f/c-/g-/s) are not knot-level loops.
    if (last && (last === 'b' || last === 'f' || last === 's' || last.startsWith('c-') || last.startsWith('g-'))) {
      return null;
    }
    // Count parent hops (^). Note: the first '^' exits the divert object to its containing array.
    let ups = 0;
    while (ups < parts.length && parts[ups] === '^') ups++;
    const rest = parts.slice(ups);
    // Walk up container frames in pathStack (each frame is {kind: 'array'|'named', name, idx}).
    let depth = pathStack.length - ups;
    if (depth < 0) depth = 0;
    if (rest.length === 0) {
      // Pure '.^' / '.^.^' jumps back to the start of the enclosing container -> loop in current owner!
      return owner;
    }
    // Jump to a sibling numeric index inside an enclosing array: forward if targetIdx > currentIdx, backward loop otherwise!
    if (rest.length === 1 && /^\d+$/.test(rest[0])) {
      const targetIdx = Number(rest[0]);
      const frame = pathStack[depth];
      if (frame && frame.kind === 'array' && targetIdx > frame.idx) return null;
      return owner;
    }
    // Otherwise resolve remaining named path segments (e.g. sibling stitch/knot).
    const namedTail = rest.filter(seg => !/^\d+$/.test(seg) && seg !== 'b' && seg !== 'f' && !seg.startsWith('c-') && !seg.startsWith('g-'));
    return namedTail.length ? namedTail.join('.') : owner;
  }
  function walkDiverts(node, owner = '__root__', pathStack = []) {
    if (Array.isArray(node)) {
      for (let idx = 0; idx < node.length; idx++) {
        const item = node[idx];
        if (item && typeof item === 'object') {
          walkDiverts(item, owner, [...pathStack, {kind: 'array', idx}]);
        }
      }
      return;
    }
    if (node && typeof node === 'object') {
      if (typeof node['->'] === 'string' && !node.var) {
        const t = node['->'];
        let resolved = null;
        if (t.startsWith('.')) {
          resolved = resolveRelativeTarget(pathStack, t, owner);
        } else if (!t.includes('.c-') && !t.includes('.g-')) {
          resolved = t;
        }
        if (resolved) {
          if (!cAdj.has(owner)) cAdj.set(owner, new Set());
          cAdj.get(owner).add(resolved);
        }
      }
      for (const [k, v] of Object.entries(node)) {
        if (v && typeof v === 'object') {
          const isInternal = k === 'b' || k === 'f' || k === 'global decl' || k === 'listDefs' || k.startsWith('#') || k.startsWith('c-') || k.startsWith('g-');
          const nextOwner = !isInternal ? (owner === '__root__' ? k : `${owner}.${k}`) : owner;
          if (!isInternal && !cAdj.has(nextOwner)) cAdj.set(nextOwner, new Set());
          walkDiverts(v, nextOwner, [...pathStack, {kind: 'named', name: k}]);
        }
      }
    }
  }
  walkDiverts(compiledJson.root, '__root__', []);
  const cCol = new Map();
  function cDfs(n, trail) {
    cCol.set(n, 1);
    for (const rawNext of cAdj.get(n) ?? []) {
      const pref = n.includes('.') ? n.split('.')[0] : n;
      const target = cAdj.has(rawNext) ? rawNext : `${pref}.${rawNext}`;
      if (!cAdj.has(target)) continue;
      if (cCol.get(target) === 1) errors.push(`${file}: compiled cyclic divert ${[...trail, target].join(' -> ')}`);
      else if (!cCol.get(target)) cDfs(target, [...trail, target]);
    }
    cCol.set(n, 2);
  }
  for (const n of cAdj.keys()) if (!cCol.get(n)) cDfs(n, [n]);
  const {tagTokens, records} = inspectCompiledInkJson(compiledJson);
  for (const tok of tagTokens) {
    if (tok.startsWith('speaker:')) {
      const sp = tok.slice('speaker:'.length).trim();
      if (!speakers.has(sp)) errors.push(`${file}: compiled JSON contains unauthorized speaker '${sp}'`);
    } else if (tok.startsWith('event:')) {
      const ev = tok.slice('event:'.length).trim();
      if (!ALLOWED_EVENTS.has(ev)) errors.push(`${file}: compiled JSON contains unauthorized event '${ev}'`);
    }
  }
  const byLine = new Map();
  for (const rec of records) {
    if (rec.orphan) {
      errors.push(`${file}: compiled orphan #line tag '${rec.lineId}' without text`);
      continue;
    }
    if (rec.orphanEvent) {
      errors.push(`${file}: compiled orphan #event tag '${rec.orphanEvent}' without text`);
      continue;
    }
    if (rec.dupLine) {
      errors.push(`${file}: compiled record contains duplicate #line tag for '${rec.lineId}'`);
    }
    if (!rec.lineId || !LINE_ID_RE.test(rec.lineId)) {
      if (rec.text || rec.speaker || rec.events.length > 0) {
        errors.push(`${file}: compiled record missing valid line id for ${JSON.stringify(rec.text)}`);
      }
      continue;
    }
    if (byLine.has(rec.lineId)) {
      errors.push(`${file}: compiled JSON contains duplicate line id '${rec.lineId}'`);
      continue;
    }
    if (!rec.isChoice && (!rec.speaker || !speakers.has(rec.speaker))) {
      errors.push(`${file}: compiled spoken line '${rec.lineId}' missing valid speaker '${rec.speaker}'`);
    }
    byLine.set(rec.lineId, rec);
  }
  for (const [lineId, expected] of extractedOrdered.entries()) {
    const exp = typeof expected === 'string' ? {text: expected, speaker: null, isChoice: false, events: []} : expected;
    const rec = byLine.get(lineId);
    if (!rec) errors.push(`${file}: compiled JSON missing exact tag line:${lineId}`);
    else {
      if (rec.text !== exp.text) {
        errors.push(`${file}: compiled text mismatch for '${lineId}' (possible swapped label): expected ${JSON.stringify(exp.text)}, got ${JSON.stringify(rec.text)}`);
      }
      if (typeof expected === 'object') {
        if (rec.isChoice !== exp.isChoice) {
          errors.push(`${file}: compiled kind mismatch for '${lineId}': expected isChoice=${exp.isChoice}, got ${rec.isChoice}`);
        }
        if ((rec.speaker ?? null) !== (exp.speaker ?? null)) {
          errors.push(`${file}: compiled speaker mismatch for '${lineId}': expected '${exp.speaker}', got '${rec.speaker}'`);
        }
        if (JSON.stringify(rec.events) !== JSON.stringify(exp.events ?? [])) {
          errors.push(`${file}: compiled events mismatch for '${lineId}'`);
        }
      }
    }
  }
  for (const lid of byLine.keys()) {
    if (!extractedOrdered.has(lid)) errors.push(`${file}: compiled JSON has extra undeclared line tag '${lid}'`);
  }
}

export function checkInkStatic(file, src, speakers, errors) {
  const cleanSrc = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const lines = cleanSrc.split(/\r?\n/);
  const extracted = new Map();
  const adj = new Map([['__root__', new Set()]]);
  let currentNode = '__root__';
  const knots = new Set();
  const declaredVars = new Set();

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;
    const varDecl = raw.match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (varDecl) {
      if (!ALLOWED_ACT36_VARS.has(varDecl[1])) errors.push(`${file}:${i + 1}: disallowed world variable '${varDecl[1]}'`);
      else declaredVars.add(varDecl[1]);
      continue;
    }
    const assign = raw.match(/^~\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\+|-|\*|\/)?=/);
    if (assign && ALLOWED_ACT36_VARS.has(assign[1])) {
      errors.push(`${file}:${i + 1}: forbidden assignment to imported world variable '${assign[1]}'`);
      continue;
    }
    const knotMatch = raw.match(/^={2,}\s*([A-Za-z_][A-Za-z0-9_]*)\s*=*$/);
    if (knotMatch) {
      currentNode = knotMatch[1];
      knots.add(currentNode);
      if (!adj.has(currentNode)) adj.set(currentNode, new Set());
      continue;
    }
    if (/<-/.test(raw) || /->\s*[A-Za-z_][A-Za-z0-9_.]*\s*->/.test(raw) || /->\s*[A-Za-z_][A-Za-z0-9_.]*\s*\(/.test(raw)) {
      errors.push(`${file}:${i + 1}: unsupported divert syntax (thread, tunnel, or parenthesized divert)`);
      continue;
    }
    if (/->\s*DONE\b/.test(raw)) {
      errors.push(`${file}:${i + 1}: '-> DONE' is disallowed; terminate cleanly with '-> END'`);
      continue;
    }
    if (/^[{}]|^-\s*else\s*:/.test(raw)) {
      for (const dm of raw.matchAll(/->\s*([A-Za-z_][A-Za-z0-9_.]*)/g)) {
        if (dm[1] !== 'END' && dm[1] !== 'DONE') adj.get(currentNode).add(dm[1]);
      }
      continue;
    }
    if (/^->\s*/.test(raw)) {
      const m = raw.match(/^->\s*([A-Za-z_][A-Za-z0-9_.]*)$/);
      if (!m) errors.push(`${file}:${i + 1}: unsupported divert syntax '${raw}'`);
      else if (m[1] !== 'END' && m[1] !== 'DONE') adj.get(currentNode).add(m[1]);
      continue;
    }
    if (/^[+*]\s*\[/.test(raw)) {
      const cm = raw.match(/^[+*]\s*\[(.*?)\s+#line:([a-z0-9]+(?:\.[a-z0-9_]+)+)\s*\]$/);
      if (!cm) errors.push(`${file}:${i + 1}: choice missing valid inline #line:<id> inside brackets`);
      else if (extracted.has(cm[2])) errors.push(`${file}:${i + 1}: duplicate line id '${cm[2]}'`);
      else extracted.set(cm[2], {text: cm[1].trim(), speaker: null, isChoice: true, events: []});
      continue;
    }
    // Check standalone or inline tags (rejecting unauthorized #speaker or #event even on tag-only lines).
    const tags = raw.split('#').map(s => s.trim());
    const text = tags.shift();
    let speaker = null;
    let lineId = null;
    const events = [];
    for (const tag of tags) {
      if (tag.startsWith('speaker:')) {
        speaker = tag.slice('speaker:'.length).trim();
        if (!speakers.has(speaker)) errors.push(`${file}:${i + 1}: unknown #speaker '${speaker}'`);
      } else if (tag.startsWith('line:')) {
        const lid = tag.slice('line:'.length).trim();
        if (lineId !== null) errors.push(`${file}:${i + 1}: duplicate #line tag on same line ('${lineId}' and '${lid}')`);
        lineId = lid;
      } else if (tag.startsWith('event:')) {
        const ev = tag.slice('event:'.length).trim();
        if (!ALLOWED_EVENTS.has(ev)) errors.push(`${file}:${i + 1}: disallowed event '${ev}'`);
        events.push(ev);
      }
    }
    if (!text) {
      if (lineId) errors.push(`${file}:${i + 1}: standalone #line tag '${lineId}' without text`);
      if (events.length > 0) errors.push(`${file}:${i + 1}: standalone #event tag '${events.join(', ')}' without text`);
      if (speaker) errors.push(`${file}:${i + 1}: standalone #speaker tag '${speaker}' without text`);
      continue;
    }
    if (!speaker || !speakers.has(speaker)) errors.push(`${file}:${i + 1}: unknown or missing #speaker '${speaker}'`);
    if (!lineId || !LINE_ID_RE.test(lineId)) errors.push(`${file}:${i + 1}: missing or invalid #line:<id>`);
    else if (extracted.has(lineId)) errors.push(`${file}:${i + 1}: duplicate line id '${lineId}'`);
    else extracted.set(lineId, {text, speaker, isChoice: false, events});
  }

  // Check declared VARs against comment-stripped source!
  for (const v of declaredVars) {
    const useRe = new RegExp(`\\{\\s*${v}\\b`);
    if (!useRe.test(cleanSrc)) errors.push(`${file}: declared VAR '${v}' is never consulted`);
  }

  for (const [from, targets] of adj.entries()) {
    for (const t of targets) {
      if (!knots.has(t)) errors.push(`${file}: divert target '${t}' from '${from}' not found`);
    }
  }
  const color = new Map();
  function dfs(node, trail) {
    color.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      if (color.get(next) === 1) errors.push(`${file}: cyclic divert ${[...trail, next].join(' -> ')}`);
      else if (!color.get(next)) dfs(next, [...trail, next]);
    }
    color.set(node, 2);
  }
  for (const node of adj.keys()) if (!color.get(node)) dfs(node, [node]);

  return extracted;
}

export function validateCutsceneExact(file, doc, markers, speakers, catalog, seenIds, errors) {
  if (!doc || typeof doc.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(doc.id)) {
    errors.push(`${file}: invalid cutscene id`);
  } else if (seenIds.has(doc.id)) {
    errors.push(`${file}: duplicate cutscene id '${doc.id}'`);
  } else {
    seenIds.add(doc.id);
  }
  if (doc.skippable !== true) errors.push(`${file}: skippable must be true`);
  if (!Number.isInteger(doc.maxDurationMs) || doc.maxDurationMs <= 0 || doc.maxDurationMs >= 20000) {
    errors.push(`${file}: maxDurationMs must be integer in (0, 20000)`);
  }
  let autoMs = 0;
  for (let i = 0; i < (doc.steps ?? []).length; i++) {
    const s = doc.steps[i];
    if (s.type === 'film') { errors.push(`${file}: executable film step forbidden`); continue; }
    if (Object.hasOwn(AUTO_LIMITS, s.type)) {
      const {min, max} = AUTO_LIMITS[s.type];
      if (typeof s.ms !== 'number' || !Number.isFinite(s.ms) || s.ms < min || s.ms > max) {
        errors.push(`${file}: step ${i} (${s.type}) invalid ms ${s.ms}`);
      } else autoMs += s.ms;
      if (s.type === 'camera' && !markers.has(s.target)) errors.push(`${file}: unknown marker '${s.target}'`);
      if (s.type === 'walk' && (!markers.has(s.to) || !speakers.has(s.actor))) errors.push(`${file}: invalid walk step ${i}`);
      if (s.type === 'react' && !speakers.has(s.actor)) errors.push(`${file}: unknown actor '${s.actor}'`);
    } else if (s.type === 'sound') {
      if (s.ms !== 0 || typeof s.cue !== 'string' || !s.cue) errors.push(`${file}: invalid sound step ${i}`);
    } else if (s.type === 'line') {
      if (!speakers.has(s.speaker)) errors.push(`${file}: unknown speaker '${s.speaker}'`);
      if (!LINE_ID_RE.test(s.line ?? '') || !s.text) errors.push(`${file}: invalid line step ${i}`);
      else if (catalog[s.line] !== s.text) errors.push(`${file}: cutscene line '${s.line}' mismatch with catalog`);
    } else {
      errors.push(`${file}: unsupported step type '${s.type}'`);
    }
  }
  if (autoMs >= 20000) errors.push(`${file}: automatic duration ${autoMs}ms >= 20000ms`);
  if (Number.isInteger(doc.maxDurationMs) && autoMs > doc.maxDurationMs) {
    errors.push(`${file}: automatic duration ${autoMs}ms > maxDurationMs ${doc.maxDurationMs}ms`);
  }
}

export function validateMarkersAgainstStops(markersDoc, stopSet, errors) {
  const markers = new Set();
  for (const [name, def] of Object.entries(markersDoc?.markers ?? {})) {
    if (!def || typeof def.stop !== 'string' || !stopSet.has(def.stop)) {
      errors.push(`Marker '${name}' references unknown valley stop '${def?.stop}'`);
    } else {
      markers.add(name);
    }
  }
  return markers;
}

export async function checkActs36InkPack(root = ROOT) {
  const errors = [];
  const valley = JSON.parse(readFileSync(resolve(root, 'dist/world/content/valley.json'), 'utf8'));
  const expectedStops = valley.stops.map(s => s.id).sort();
  const stopSet = new Set(expectedStops);
  const speakersDoc = JSON.parse(readFileSync(resolve(root, 'dist/world/content/dialogue/acts36-speakers.json'), 'utf8'));
  const markersDoc = JSON.parse(readFileSync(resolve(root, 'dist/world/content/cutscenes/acts36-markers.json'), 'utf8'));
  const catalog = JSON.parse(readFileSync(resolve(root, 'dist/world/content/strings.acts36.en.json'), 'utf8'));

  const speakers = new Set();
  for (const sp of Object.keys(speakersDoc.speakers ?? {})) {
    if (!ALLOWED_SPEAKERS.has(sp)) errors.push(`acts36-speakers.json: speaker '${sp}' is outside Spec 682 closed registry`);
    else speakers.add(sp);
  }
  const markers = validateMarkersAgainstStops(markersDoc, stopSet, errors);

  const inkDir = resolve(root, 'content/world/dialogue/acts36');
  const compiledDir = resolve(root, 'dist/world/content/dialogue/acts36');
  const cutsceneDir = resolve(root, 'dist/world/content/cutscenes/acts36');

  const inkFiles = readdirSync(inkDir).filter(f => f.endsWith('.ink')).sort();
  const foundStops = inkFiles.map(f => f.replace(/\.ink$/, '')).sort();
  if (JSON.stringify(foundStops) !== JSON.stringify(expectedStops)) {
    errors.push(`Stop coverage mismatch: expected [${expectedStops.join(', ')}], got [${foundStops.join(', ')}]`);
  }

  let LiveCompiler = null;
  const compilerPath = resolve(root, 'scripts/vendor/ink-full.mjs');
  if (existsSync(compilerPath)) {
    const mod = await import(pathToFileURL(compilerPath).href);
    LiveCompiler = mod.Compiler ?? null;
  }

  const expectedCatalog = new Map();

  for (const file of inkFiles) {
    const id = file.replace(/\.ink$/, '');
    const src = readFileSync(resolve(inkDir, file), 'utf8');
    const extracted = checkInkStatic(file, src, speakers, errors);

    const compiledPath = resolve(compiledDir, `${id}.ink.json`);
    if (!existsSync(compiledPath)) {
      errors.push(`${file}: missing compiled dist/world/content/dialogue/acts36/${id}.ink.json`);
      continue;
    }
    const compiledText = readFileSync(compiledPath, 'utf8');
    let compiledJson;
    try { compiledJson = JSON.parse(compiledText); } catch {
      errors.push(`${file}: invalid JSON in ${id}.ink.json`);
      continue;
    }
    validateCompiledInkExact(file, extracted, compiledJson, speakers, errors);
    for (const [lineId, rec] of extracted.entries()) {
      if (expectedCatalog.has(lineId)) errors.push(`Duplicate line id '${lineId}' across scripts`);
      else expectedCatalog.set(lineId, rec.text);
    }
    if (LiveCompiler) {
      const recompiled = JSON.stringify(sortKeys(JSON.parse(new LiveCompiler(src).Compile().ToJson())), null, 2) + '\n';
      if (compiledText.replace(/\r\n/g, '\n') !== recompiled) {
        errors.push(`${file}: committed ${id}.ink.json differs from live inkjs compile`);
      }
    }
  }

  const cutsceneFiles = readdirSync(cutsceneDir).filter(f => f.endsWith('.json')).sort();
  const seenCutsceneIds = new Set();
  for (const file of cutsceneFiles) {
    const doc = JSON.parse(readFileSync(resolve(cutsceneDir, file), 'utf8'));
    for (const step of doc.steps ?? []) {
      if (step.type === 'line' && step.line && step.text) {
        if (expectedCatalog.has(step.line)) errors.push(`Duplicate cutscene line id '${step.line}'`);
        else expectedCatalog.set(step.line, step.text);
      }
    }
    validateCutsceneExact(file, doc, markers, speakers, catalog, seenCutsceneIds, errors);
  }

  for (const [id, text] of expectedCatalog.entries()) {
    if (!Object.hasOwn(catalog, id)) errors.push(`strings.acts36.en.json missing key '${id}'`);
    else if (catalog[id] !== text) errors.push(`strings.acts36.en.json mismatch for '${id}'`);
    const flags = scanCopySource(text, {path: `strings.acts36.en.json#${id}`});
    for (const f of flags) errors.push(`Child-copy flag (${id}): ${f.rule ?? f.message ?? JSON.stringify(f)}`);
  }
  for (const id of Object.keys(catalog)) {
    if (!expectedCatalog.has(id)) errors.push(`strings.acts36.en.json orphan key '${id}'`);
  }

  return {ok: errors.length === 0, errors, stops: inkFiles.length, cutscenes: cutsceneFiles.length, strings: expectedCatalog.size};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = await checkActs36InkPack(ROOT);
  if (!res.ok) {
    for (const e of res.errors) console.error(e);
    process.exit(1);
  }
  console.log(`Acts III-VI Ink pack passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings (0 child-copy flags).`);
}
