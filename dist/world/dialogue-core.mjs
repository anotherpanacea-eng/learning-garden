// Spec 682: pure Ink dialogue core. Imports ONLY ./vendor/ink.mjs (never browser DOM, Phaser, or storage).
import {Story} from './vendor/ink.mjs';

export const ALLOWED_EVENTS = Object.freeze(['open.barn_request']);
export const SCHOOL_DOMAIN = Object.freeze(['', 'air', 'earth', 'fire', 'invisible', 'music', 'visions', 'water']);
export const WORLD_VAR_NAMES = Object.freeze([
  'barn_mended',
  'school',
  'story_page',
  'story_celebrated',
  'mail_delivered',
  'quay_kept',
  'story_market',
  'story_birthday',
]);

const ALLOWED_EVENT_SET = new Set(ALLOWED_EVENTS);
const BOOLEAN_WORLD_VARS = new Set([
  'barn_mended', 'story_page', 'story_celebrated', 'mail_delivered',
  'quay_kept', 'story_market', 'story_birthday',
]);
const LINE_ID_RE = /^[a-z0-9]+(?:\.[a-z0-9_]+)+$/;

export function projectWorldVars(round) {
  return Object.freeze({
    barn_mended: round?.isMended?.('barn') === true,
    school: typeof round?.school === 'string' ? round.school : '',
    story_page: round?.story?.page === true,
    story_celebrated: round?.story?.celebrated === true,
    mail_delivered: Boolean(round?.mail?.delivered),
    quay_kept: Boolean(round?.quay),
    story_market: round?.story?.market === true,
    story_birthday: round?.story?.birthday === true,
  });
}

function parseTags(rawTags) {
  const tags = Array.isArray(rawTags) ? rawTags.map(t => String(t).trim()).filter(Boolean) : [];
  let speaker = null;
  let lineId = null;
  const events = [];
  for (const tag of tags) {
    if (tag.startsWith('speaker:')) speaker = tag.slice('speaker:'.length).trim();
    else if (tag.startsWith('line:')) lineId = tag.slice('line:'.length).trim();
    else if (tag.startsWith('event:')) events.push(tag.slice('event:'.length).trim());
  }
  return {tags, speaker, lineId, events};
}

export function openDialogue(compiledJson, worldVars = {}, knot = null) {
  const story = new Story(compiledJson);
  const vars = worldVars && typeof worldVars === 'object' ? worldVars : {};
  for (const name of WORLD_VAR_NAMES) {
    if (story.variablesState.GlobalVariableExistsWithName(name) && Object.hasOwn(vars, name)) {
      story.variablesState.$(name, vars[name]);
    }
  }
  if (typeof knot === 'string' && knot.length > 0) {
    story.ChoosePathString(knot);
  }

  let closed = false;
  let completed = false;
  let waitingForChoice = false;
  let currentChoiceCount = 0;
  const pendingEvents = new Set();

  function next() {
    if (closed || completed) {
      return {type: 'done', events: []};
    }
    if (waitingForChoice) {
      return {
        type: 'choices',
        options: story.currentChoices.map((choice, index) => {
          const parsed = parseTags(choice.tags);
          return {index, text: choice.text.trim(), lineId: parsed.lineId, tags: parsed.tags};
        }),
      };
    }
    while (story.canContinue) {
      const rawText = story.Continue();
      const parsed = parseTags(story.currentTags);
      // Enforce event whitelist and deduplication inside core.
      for (const ev of parsed.events) {
        if (ALLOWED_EVENT_SET.has(ev)) pendingEvents.add(ev);
      }
      const text = rawText.trim();
      if (text.length > 0 || parsed.lineId || parsed.speaker) {
        return {
          type: 'line',
          speaker: parsed.speaker,
          lineId: parsed.lineId,
          text,
          tags: parsed.tags,
        };
      }
    }
    if (story.currentChoices.length > 0) {
      waitingForChoice = true;
      currentChoiceCount = story.currentChoices.length;
      return {
        type: 'choices',
        options: story.currentChoices.map((choice, index) => {
          const parsed = parseTags(choice.tags);
          return {index, text: choice.text.trim(), lineId: parsed.lineId, tags: parsed.tags};
        }),
      };
    }
    completed = true;
    const delivered = [...pendingEvents];
    pendingEvents.clear();
    return {type: 'done', events: delivered};
  }

  function choose(index) {
    if (closed || completed || !waitingForChoice) return false;
    if (!Number.isInteger(index) || index < 0 || index >= currentChoiceCount) return false;
    story.ChooseChoiceIndex(index);
    waitingForChoice = false;
    currentChoiceCount = 0;
    return true;
  }

  function close() {
    closed = true;
    waitingForChoice = false;
    currentChoiceCount = 0;
    pendingEvents.clear();
  }

  return {next, choose, close};
}

function buildInputCombos(declaredVars, allowedWorldVars) {
  const varList = [...declaredVars].filter(v => allowedWorldVars.includes(v));
  const combos = [{}];
  for (const name of varList) {
    const domain = BOOLEAN_WORLD_VARS.has(name) ? [false, true] : SCHOOL_DOMAIN;
    const nextCombos = [];
    for (const c of combos) {
      for (const val of domain) nextCombos.push({...c, [name]: val});
    }
    combos.length = 0;
    combos.push(...nextCombos);
  }
  return combos;
}

function scanCompiledMutationsAndTags(compiledJson, allowedWorldVars, errors) {
  const compiledLineCounts = new Map();
  const compiledDivertEdges = new Map();
  const rootAdj = new Set();
  compiledDivertEdges.set('__root__', rootAdj);

  function addEdge(from, target) {
    if (!target || typeof target !== 'string') return;
    if (target.startsWith('.^') || target.includes('.c-') || target.includes('.g-')) return;
    if (!compiledDivertEdges.has(from)) compiledDivertEdges.set(from, new Set());
    compiledDivertEdges.get(from).add(target);
  }

  function walk(node, inGlobalDecl = false, owner = '__root__') {
    if (Array.isArray(node)) {
      let inTag = false;
      let tagBuf = '';
      for (const item of node) {
        if (item === '#') { inTag = true; tagBuf = ''; continue; }
        if (item === '/#') {
          if (inTag) {
            const trimmed = tagBuf.trim();
            if (/^line\s*:/i.test(trimmed)) {
              const id = trimmed.replace(/^line\s*:/i, '').trim();
              if (id) compiledLineCounts.set(id, (compiledLineCounts.get(id) ?? 0) + 1);
            }
          }
          inTag = false;
          tagBuf = '';
          continue;
        }
        if (inTag) {
          if (typeof item === 'string' && item.startsWith('^')) tagBuf += item.slice(1);
          continue;
        }
        if (item && typeof item === 'object') walk(item, inGlobalDecl, owner);
      }
      return;
    }
    if (node && typeof node === 'object') {
      if (!inGlobalDecl && typeof node['VAR='] === 'string' && allowedWorldVars.includes(node['VAR='])) {
        errors.push(`Compiled JSON contains forbidden assignment to imported world variable '${node['VAR=']}'`);
      }
      if (!inGlobalDecl && typeof node['->'] === 'string' && !node.var) {
        addEdge(owner, node['->']);
      }
      for (const [k, v] of Object.entries(node)) {
        if (v && typeof v === 'object') {
          const isInternal = k === 'b' || k === 'f' || k === 'global decl' || k === 'listDefs' || k.startsWith('#') || k.startsWith('c-') || k.startsWith('g-');
          const nextOwner = !isInternal ? (owner === '__root__' ? k : `${owner}.${k}`) : owner;
          if (!isInternal && !compiledDivertEdges.has(nextOwner)) {
            compiledDivertEdges.set(nextOwner, new Set());
            // Ink knots implicitly enter their first stitch when named container has child stitches.
            if (owner !== '__root__' && !compiledDivertEdges.get(owner).size) {
              addEdge(owner, nextOwner);
            }
          }
          walk(v, inGlobalDecl || k === 'global decl', nextOwner);
        }
      }
    }
  }
  if (compiledJson?.root) walk(compiledJson.root, false, '__root__');

  // Compiled-JSON divert DFS cycle guard (catches cyclic containers independent of source syntax).
  let compiledCycle = false;
  const cState = new Map();
  function cDfs(node, trail) {
    cState.set(node, 1);
    for (const rawNext of compiledDivertEdges.get(node) ?? []) {
      const prefix = node.includes('.') ? node.split('.')[0] : node;
      const target = compiledDivertEdges.has(rawNext) ? rawNext : `${prefix}.${rawNext}`;
      if (!compiledDivertEdges.has(target)) continue;
      if (cState.get(target) === 1) {
        errors.push(`Cyclic compiled divert detected: ${[...trail, target].join(' -> ')}`);
        compiledCycle = true;
      } else if (!cState.get(target)) {
        cDfs(target, [...trail, target]);
      }
    }
    cState.set(node, 2);
  }
  for (const node of compiledDivertEdges.keys()) {
    if (!cState.get(node)) cDfs(node, [node]);
  }
  return {compiledLineCounts, compiledCycle};
}

function checkStaticInk(sourceText, allowedWorldVars, errors) {
  // Strip block comments first so /* ... */ ~ var = ... cannot bypass static checks.
  const stripped = String(sourceText).replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\r\n]/g, ' '));
  const lines = stripped.split(/\r?\n/);
  const declaredVars = new Set();
  const sourceLines = new Map();
  const adj = new Map();
  let currentNode = '__root__';
  adj.set(currentNode, new Set());
  let currentKnot = null;
  let knotHasFirstStitch = false;
  let unsafeFlow = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\/\/.*$/, '').trim();
    if (!raw) continue;
    const varDecl = raw.match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (varDecl) {
      declaredVars.add(varDecl[1]);
      continue;
    }
    if (/^<-/.test(raw) || /->\s*[A-Za-z_][A-Za-z0-9_.]*\s*->/.test(raw) || /->\s*[A-Za-z_][A-Za-z0-9_.]*\s*\(/.test(raw)) {
      errors.push(`Line ${i + 1}: unsupported thread, tunnel, or parenthesized divert flow construct`);
      unsafeFlow = true;
      continue;
    }
    if (/->\s*DONE\b/.test(raw)) {
      errors.push(`Line ${i + 1}: '-> DONE' is disallowed; terminate dialogue knots cleanly with '-> END'`);
      unsafeFlow = true;
      continue;
    }
    if (/^={2,}\s*function\b/i.test(raw) || /^={1,}\s*[A-Za-z_][A-Za-z0-9_]*\s*\(/.test(raw)) {
      errors.push(`Line ${i + 1}: parameterized knots, stitches, and Ink functions are disallowed`);
      unsafeFlow = true;
      continue;
    }
    // Forbid assigning to any imported world variable.
    const assign = raw.match(/^~\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\+|-|\*|\/)?=/);
    if (assign && allowedWorldVars.includes(assign[1])) {
      errors.push(`Line ${i + 1}: forbidden assignment to imported world variable '${assign[1]}'`);
      continue;
    }
    const knotMatch = raw.match(/^={2,}\s*([A-Za-z_][A-Za-z0-9_]*)\s*=*$/);
    if (knotMatch) {
      currentKnot = knotMatch[1];
      currentNode = currentKnot;
      knotHasFirstStitch = false;
      if (!adj.has(currentNode)) adj.set(currentNode, new Set());
      continue;
    }
    const stitchMatch = raw.match(/^=\s*([A-Za-z_][A-Za-z0-9_]*)\s*$/);
    if (stitchMatch && currentKnot) {
      const stitchNode = `${currentKnot}.${stitchMatch[1]}`;
      if (!adj.has(stitchNode)) adj.set(stitchNode, new Set());
      // Ink enters a knot's first stitch automatically when diverting to the knot!
      if (!knotHasFirstStitch) {
        adj.get(currentKnot).add(stitchNode);
        knotHasFirstStitch = true;
      }
      currentNode = stitchNode;
      continue;
    }
    // Labelled gather e.g. `- (loop_label)` creates a divertable node.
    const gatherMatch = raw.match(/^-\s*\(([A-Za-z_][A-Za-z0-9_]*)\)/);
    if (gatherMatch) {
      const gNode = currentKnot ? `${currentKnot}.${gatherMatch[1]}` : gatherMatch[1];
      if (!adj.has(gNode)) adj.set(gNode, new Set());
      adj.get(currentNode).add(gNode);
      currentNode = gNode;
    }
    // Choice lines & source line inventory (normalize whitespace after #line:).
    if (/^[+*]+\s*/.test(raw)) {
      const cm = raw.match(/#line\s*:\s*([a-z0-9]+(?:\.[a-z0-9_]+)+)/);
      if (!cm) {
        errors.push(`Line ${i + 1}: choice missing required #line:<id> tag`);
      } else {
        if (sourceLines.has(cm[1])) errors.push(`Line ${i + 1}: duplicate #line:${cm[1]}`);
        else sourceLines.set(cm[1], i + 1);
      }
    } else {
      const lm = raw.match(/#line\s*:\s*([a-z0-9]+(?:\.[a-z0-9_]+)+)/);
      if (lm) {
        if (sourceLines.has(lm[1])) errors.push(`Line ${i + 1}: duplicate #line:${lm[1]}`);
        else sourceLines.set(lm[1], i + 1);
      }
    }
    // Collect diverts for acyclicity & reachability checks.
    for (const m of raw.matchAll(/->\s*([A-Za-z_][A-Za-z0-9_.]*)/g)) {
      const target = m[1];
      if (target === 'END' || target === 'DONE') continue;
      adj.get(currentNode).add(target);
    }
  }

  function resolveTarget(node, next) {
    const prefix = node.includes('.') ? node.split('.')[0] : node;
    return adj.has(next) ? next : `${prefix}.${next}`;
  }

  // Detect any cycle in the knot/stitch/gather divert graph via 3-color DFS BEFORE running Ink!
  const state = new Map();
  function dfs(node, trail) {
    state.set(node, 1);
    const nexts = adj.get(node);
    if (nexts) {
      for (const next of nexts) {
        const target = resolveTarget(node, next);
        if (!adj.has(target)) continue;
        if (state.get(target) === 1) {
          errors.push(`Cyclic divert detected: ${[...trail, target].join(' -> ')}`);
          unsafeFlow = true;
        } else if (!state.get(target)) {
          dfs(target, [...trail, target]);
        }
      }
    }
    state.set(node, 2);
  }
  for (const node of adj.keys()) {
    if (!state.get(node)) dfs(node, [node]);
  }

  // Verify every declared knot/stitch is statically reachable from __root__ (catches untagged unreachable knots).
  const reachable = new Set();
  function markReachable(node) {
    if (reachable.has(node)) return;
    reachable.add(node);
    for (const next of adj.get(node) ?? []) {
      const target = resolveTarget(node, next);
      if (adj.has(target)) markReachable(target);
    }
  }
  markReachable('__root__');
  for (const node of adj.keys()) {
    if (node !== '__root__' && !reachable.has(node)) {
      errors.push(`Unreachable knot or stitch '${node}' (not reachable from root)`);
    }
  }

  return {declaredVars, sourceLines, unsafeFlow};
}

export function validateDialogue(sourceText, compiledJson, {
  speakers,
  strings = null,
  allowedEvents = ALLOWED_EVENTS,
  allowedWorldVars = WORLD_VAR_NAMES,
} = {}) {
  const errors = [];
  const speakerSet = speakers instanceof Set
    ? speakers
    : new Set(Array.isArray(speakers) ? speakers : Object.keys(speakers?.speakers ?? speakers ?? {}));
  const eventSet = new Set(allowedEvents);
  const {declaredVars, sourceLines, unsafeFlow} = checkStaticInk(sourceText, allowedWorldVars, errors);
  const {compiledLineCounts, compiledCycle} = scanCompiledMutationsAndTags(compiledJson, allowedWorldVars, errors);

  for (const [id, count] of compiledLineCounts.entries()) {
    if (count > 1) errors.push(`Duplicate compiled #line:${id} (${count} occurrences)`);
  }

  for (const v of declaredVars) {
    if (!allowedWorldVars.includes(v)) {
      errors.push(`Undeclared or disallowed world variable '${v}'`);
    }
  }

  // CRITICAL: Do NOT execute Ink if static or compiled flow checks found a cycle or unsupported construct!
  if (unsafeFlow || compiledCycle) {
    return errors;
  }

  const seenLines = new Map();
  const combos = buildInputCombos(declaredVars, allowedWorldVars);
  const MAX_STEPS = 200;

  function walkCombo(worldVars, choicePath) {
    const runner = openDialogue(compiledJson, worldVars);
    let steps = 0;
    let choicePos = 0;
    while (steps++ < MAX_STEPS) {
      const step = runner.next();
      if (step.type === 'line') {
        if (!step.lineId || !LINE_ID_RE.test(step.lineId)) {
          errors.push(`Spoken line missing valid #line:<id>: ${JSON.stringify(step.text)}`);
        } else {
          if (seenLines.has(step.lineId) && seenLines.get(step.lineId) !== step.text) {
            errors.push(`Inconsistent text for #line:${step.lineId}`);
          }
          seenLines.set(step.lineId, step.text);
        }
        if (!step.speaker || !speakerSet.has(step.speaker)) {
          errors.push(`Invalid or missing #speaker for '${step.lineId ?? step.text}': '${step.speaker}'`);
        }
        for (const tag of step.tags) {
          if (tag.startsWith('event:')) {
            const ev = tag.slice('event:'.length).trim();
            if (!eventSet.has(ev)) errors.push(`Unknown event '${ev}' on '${step.lineId ?? step.text}'`);
          }
        }
      } else if (step.type === 'choices') {
        for (const opt of step.options) {
          if (!opt.lineId || !LINE_ID_RE.test(opt.lineId)) {
            errors.push(`Choice missing valid #line:<id>: ${JSON.stringify(opt.text)}`);
          } else {
            if (seenLines.has(opt.lineId) && seenLines.get(opt.lineId) !== opt.text) {
              errors.push(`Inconsistent choice text for #line:${opt.lineId}`);
            }
            seenLines.set(opt.lineId, opt.text);
          }
          for (const tag of opt.tags ?? []) {
            if (tag.startsWith('event:')) {
              const ev = tag.slice('event:'.length).trim();
              if (!eventSet.has(ev)) errors.push(`Unknown event '${ev}' on choice '${opt.lineId ?? opt.text}'`);
            }
          }
        }
        if (choicePos < choicePath.length) {
          const ok = runner.choose(choicePath[choicePos++]);
          if (!ok) {
            errors.push(`Failed to choose option ${choicePath[choicePos - 1]}`);
            return;
          }
        } else {
          for (let idx = 0; idx < step.options.length; idx++) {
            walkCombo(worldVars, [...choicePath, idx]);
          }
          return;
        }
      } else if (step.type === 'done') {
        for (const ev of step.events) {
          if (!eventSet.has(ev)) errors.push(`Unknown terminal event '${ev}'`);
        }
        return;
      }
    }
    errors.push(`Dialogue exceeded max step guard (${MAX_STEPS}) — possible loop`);
  }

  try {
    for (const combo of combos) walkCombo(combo, []);
  } catch (err) {
    errors.push(`Ink runtime error: ${err.message}`);
  }

  // Reconcile source, compiled, and reachable inventories independently (catches unreachable tagged knots).
  for (const id of sourceLines.keys()) {
    if (!seenLines.has(id)) errors.push(`Unreachable #line:${id} in source (never reached in exhaustive walk)`);
  }
  for (const id of compiledLineCounts.keys()) {
    if (!seenLines.has(id)) errors.push(`Unreachable or extra #line:${id} in compiled JSON`);
  }

  if (strings && typeof strings === 'object') {
    for (const [id, text] of seenLines.entries()) {
      if (!Object.hasOwn(strings, id)) {
        errors.push(`Missing catalog entry in strings.en.json for '${id}'`);
      } else if (strings[id] !== text) {
        errors.push(`Text mismatch in strings.en.json for '${id}'`);
      }
    }
  }

  return errors;
}

export function extractDialogueStrings(compiledJson, sourceText = '', allowedWorldVars = WORLD_VAR_NAMES) {
  const staticErrors = [];
  const {declaredVars, unsafeFlow} = checkStaticInk(sourceText, allowedWorldVars, staticErrors);
  if (unsafeFlow) {
    throw new Error(`Refusing to extract strings from unsafe Ink flow: ${staticErrors.join('; ')}`);
  }
  const seen = new Map();
  const combos = buildInputCombos(declaredVars, allowedWorldVars);
  function walk(worldVars, choicePath) {
    const runner = openDialogue(compiledJson, worldVars);
    let pos = 0, guard = 0;
    while (guard++ < 200) {
      const step = runner.next();
      if (step.type === 'line' && step.lineId) seen.set(step.lineId, step.text);
      else if (step.type === 'choices') {
        for (const opt of step.options) if (opt.lineId) seen.set(opt.lineId, opt.text);
        if (pos < choicePath.length) runner.choose(choicePath[pos++]);
        else {
          for (let i = 0; i < step.options.length; i++) walk(worldVars, [...choicePath, i]);
          return;
        }
      } else if (step.type === 'done') return;
    }
  }
  for (const combo of combos) walk(combo, []);
  return Object.fromEntries([...seen.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}
