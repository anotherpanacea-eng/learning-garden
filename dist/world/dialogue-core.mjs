// Spec 682: pure Ink dialogue core. Imports ONLY ./vendor/ink.mjs (never DOM, window, fetch, or Phaser).
import {Story} from './vendor/ink.mjs';

export const ALLOWED_EVENTS = Object.freeze(['open.barn_request']);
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
  const pendingEvents = [];

  function next() {
    if (closed || completed) {
      return {type: 'done', events: []};
    }
    if (waitingForChoice) {
      return {
        type: 'choices',
        options: story.currentChoices.map((choice, index) => {
          const parsed = parseTags(choice.tags);
          return {index, text: choice.text.trim(), lineId: parsed.lineId};
        }),
      };
    }
    while (story.canContinue) {
      const rawText = story.Continue();
      const parsed = parseTags(story.currentTags);
      for (const ev of parsed.events) pendingEvents.push(ev);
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
          return {index, text: choice.text.trim(), lineId: parsed.lineId};
        }),
      };
    }
    completed = true;
    const delivered = pendingEvents.splice(0, pendingEvents.length);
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
    pendingEvents.length = 0;
  }

  return {next, choose, close};
}

function checkStaticInk(sourceText, errors) {
  const lines = String(sourceText).split(/\r?\n/);
  const declaredVars = new Set();
  const adj = new Map();
  let currentNode = '__root__';
  adj.set(currentNode, new Set());
  let currentKnot = null;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\/\/.*$/, '').trim();
    if (!raw) continue;
    const varDecl = raw.match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (varDecl) {
      declaredVars.add(varDecl[1]);
      continue;
    }
    // Forbid assigning to any imported world variable.
    const assign = raw.match(/^~\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\+|-|\*|\/)?=/);
    if (assign && WORLD_VAR_NAMES.includes(assign[1])) {
      errors.push(`Line ${i + 1}: forbidden assignment to imported world variable '${assign[1]}'`);
    }
    const knotMatch = raw.match(/^={2,}\s*([A-Za-z_][A-Za-z0-9_]*)\s*=*$/);
    if (knotMatch) {
      currentKnot = knotMatch[1];
      currentNode = currentKnot;
      if (!adj.has(currentNode)) adj.set(currentNode, new Set());
      continue;
    }
    const stitchMatch = raw.match(/^=\s*([A-Za-z_][A-Za-z0-9_]*)\s*$/);
    if (stitchMatch && currentKnot) {
      currentNode = `${currentKnot}.${stitchMatch[1]}`;
      if (!adj.has(currentNode)) adj.set(currentNode, new Set());
      continue;
    }
    // Check choice tags statically.
    if (/^[+*]+\s*/.test(raw)) {
      if (!/#line:[a-z0-9]+(?:\.[a-z0-9_]+)+/.test(raw)) {
        errors.push(`Line ${i + 1}: choice missing required #line:<id> tag`);
      }
    }
    // Collect diverts for acyclicity check.
    for (const m of raw.matchAll(/->\s*([A-Za-z_][A-Za-z0-9_.]*)/g)) {
      const target = m[1];
      if (target === 'END' || target === 'DONE') continue;
      const resolved = target.includes('.') || !currentKnot || adj.has(target) ? target : target;
      adj.get(currentNode).add(resolved);
    }
  }

  // Detect any cycle in the knot/stitch divert graph via 3-color DFS.
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  function dfs(node, trail) {
    state.set(node, 1);
    const nexts = adj.get(node);
    if (nexts) {
      for (const next of nexts) {
        const target = adj.has(next) ? next : (node.includes('.') ? `${node.split('.')[0]}.${next}` : `${node}.${next}`);
        if (!adj.has(target)) continue;
        if (state.get(target) === 1) {
          errors.push(`Cyclic divert detected: ${[...trail, target].join(' -> ')}`);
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
  return declaredVars;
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
  const declaredVars = checkStaticInk(sourceText, errors);
  const seenLines = new Map();

  for (const v of declaredVars) {
    if (!allowedWorldVars.includes(v)) {
      errors.push(`Undeclared or disallowed world variable '${v}'`);
    }
  }

  // Build finite domain combinations for declared world variables.
  const varList = [...declaredVars].filter(v => allowedWorldVars.includes(v));
  const combos = [{}];
  for (const name of varList) {
    const domain = BOOLEAN_WORLD_VARS.has(name) ? [false, true] : ['', 'air'];
    const nextCombos = [];
    for (const c of combos) {
      for (const val of domain) nextCombos.push({...c, [name]: val});
    }
    combos.length = 0;
    combos.push(...nextCombos);
  }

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
        }
        if (choicePos < choicePath.length) {
          const ok = runner.choose(choicePath[choicePos++]);
          if (!ok) {
            errors.push(`Failed to choose option ${choicePath[choicePos - 1]}`);
            return;
          }
        } else {
          // Fork across every choice option.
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
  const seen = new Map();
  const declaredVars = new Set();
  for (const line of String(sourceText).split(/\r?\n/)) {
    const m = line.replace(/\/\/.*$/, '').trim().match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (m && allowedWorldVars.includes(m[1])) declaredVars.add(m[1]);
  }
  const combos = [{}];
  for (const name of declaredVars) {
    const domain = BOOLEAN_WORLD_VARS.has(name) ? [false, true] : ['', 'air'];
    const next = [];
    for (const c of combos) for (const v of domain) next.push({...c, [name]: v});
    combos.length = 0;
    combos.push(...next);
  }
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
