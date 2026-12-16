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
  const rawSchool = typeof round?.school === 'string' ? round.school : '';
  return Object.freeze({
    barn_mended: round?.isMended?.('barn') === true,
    school: SCHOOL_DOMAIN.includes(rawSchool) ? rawSchool : '',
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

export function openDialogue(compiledJson, worldVars = {}) {
  const story = new Story(compiledJson);
  const vars = worldVars && typeof worldVars === 'object' ? worldVars : {};
  for (const name of WORLD_VAR_NAMES) {
    if (!story.variablesState.GlobalVariableExistsWithName(name)) continue;
    if (name === 'school') {
      const candidate = Object.hasOwn(vars, 'school') && typeof vars.school === 'string' ? vars.school : '';
      story.variablesState.$('school', SCHOOL_DOMAIN.includes(candidate) ? candidate : '');
    } else {
      const candidate = Object.hasOwn(vars, name) ? vars[name] === true : false;
      story.variablesState.$(name, candidate);
    }
  }

  let closed = false;
  let completed = false;
  let waitingForChoice = false;
  let currentChoiceCount = 0;
  let endedCleanly = false;
  const visitedContainers = new Set();
  const pendingEvents = new Set();

  // Instrument PerformLogicAndFlowControl() (fires for every executed command including inside nested gathers)
  // and Step() (tracks every runtime-visited container path for exhaustive reachability validation).
  const origStep = story.Step.bind(story);
  story.Step = () => {
    const ptr = story.state?.currentPointer;
    if (ptr && !ptr.isNull) {
      const pathStr = ptr.container?.path?.componentsString;
      if (typeof pathStr === 'string') visitedContainers.add(pathStr);
    }
    return origStep();
  };
  if (typeof story.PerformLogicAndFlowControl === 'function') {
    const origPerform = story.PerformLogicAndFlowControl.bind(story);
    story.PerformLogicAndFlowControl = contentObject => {
      if (contentObject && contentObject.commandType === 20) endedCleanly = true;
      return origPerform(contentObject);
    };
  }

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
    const delivered = endedCleanly ? [...pendingEvents] : [];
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

  function inspect() {
    return {endedCleanly, visitedContainers: new Set(visitedContainers)};
  }

  return {next, choose, close, inspect};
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

function scanCompiledMutationsAndTags(compiledJson, allowedWorldVars, eventSet, errors) {
  const compiledLineCounts = new Map();
  const compiledGlobals = new Set();
  const namedKnotsAndStitches = new Set();
  let compiledUnsafe = false;

  if (compiledJson?.listDefs && typeof compiledJson.listDefs === 'object') {
    for (const listName of Object.keys(compiledJson.listDefs)) {
      if (allowedWorldVars.includes(listName)) {
        errors.push(`Compiled JSON declares LIST '${listName}' colliding with imported world variable`);
        compiledUnsafe = true;
      }
    }
  }

  // 1. Scan all compiled tags, variable mutations, divert-target vars, and non-deterministic opcodes (rnd/srnd/seq).
  function walkMeta(node, inGlobalDecl = false) {
    if (Array.isArray(node)) {
      let inTag = false;
      let tagBuf = '';
      let tagHasDynamic = false;
      for (const item of node) {
        if (item === '#') { inTag = true; tagBuf = ''; tagHasDynamic = false; continue; }
        if (item === '/#') {
          if (inTag) {
            const trimmed = tagBuf.trim();
            if (tagHasDynamic) {
              errors.push(`Compiled JSON contains dynamic expression inside Ink tag ('${trimmed}'); tags must be literal and static`);
            } else if (/^line\s*:/i.test(trimmed)) {
              const id = trimmed.replace(/^line\s*:/i, '').trim();
              if (id) compiledLineCounts.set(id, (compiledLineCounts.get(id) ?? 0) + 1);
            } else if (/^event\s*:/i.test(trimmed)) {
              const ev = trimmed.replace(/^event\s*:/i, '').trim();
              if (!eventSet.has(ev)) {
                errors.push(`Compiled JSON contains disallowed event '${ev}'`);
              }
            }
          }
          inTag = false;
          tagBuf = '';
          tagHasDynamic = false;
          continue;
        }
        if (inTag) {
          if (typeof item === 'string' && item.startsWith('^')) tagBuf += item.slice(1);
          else tagHasDynamic = true;
          continue;
        }
        if (item === 'rnd' || item === 'srnd' || item === 'lrnd' || item === 'seq') {
          errors.push(`Compiled JSON contains non-deterministic Ink opcode '${item}'`);
          compiledUnsafe = true;
        }
        if (item && typeof item === 'object') walkMeta(item, inGlobalDecl);
      }
      return;
    }
    if (node && typeof node === 'object') {
      if (inGlobalDecl && typeof node['VAR='] === 'string') {
        compiledGlobals.add(node['VAR=']);
      }
      if (!inGlobalDecl && typeof node['VAR='] === 'string' && allowedWorldVars.includes(node['VAR='])) {
        errors.push(`Compiled JSON contains forbidden assignment to imported world variable '${node['VAR=']}'`);
      }
      if (typeof node['temp='] === 'string' && allowedWorldVars.includes(node['temp='])) {
        errors.push(`Compiled JSON contains temp variable '${node['temp=']}' shadowing imported world variable`);
        compiledUnsafe = true;
      }
      if (typeof node['^->'] === 'string') {
        errors.push(`Compiled JSON contains disallowed divert-target value '${node['^->']}'`);
        compiledUnsafe = true;
      }
      if (typeof node['->'] === 'string' && node.var) {
        errors.push(`Compiled JSON contains disallowed variable divert '${node['->']}'`);
        compiledUnsafe = true;
      }
      for (const [k, v] of Object.entries(node)) {
        if (v && typeof v === 'object') walkMeta(v, inGlobalDecl || k === 'global decl');
      }
    }
  }
  if (compiledJson?.root) walkMeta(compiledJson.root, false);

  // 2. Formal instruction-level CFG over compiled Ink containers:
  //    Every unique array gets one canonical ID via arrayToCanon, explicit exit:C nodes for multi-level fallthrough,
  //    exact knot/stitch declaration tracking by structural depth (never exempting stitch names like 'b' or 'f'),
  //    3-color cycle DFS, and reachability check distinguishing choice-wait 'done' from invalid implicit 'done'.
  if (Array.isArray(compiledJson?.root)) {
    const isMetaTail = v => v === null || (Boolean(v) && typeof v === 'object' && !Array.isArray(v)
      && !('->' in v) && !('*' in v) && !('^->' in v) && !('VAR=' in v) && !('->t->' in v) && !('f()' in v) && !('x()' in v));
    const limitOf = arr => (arr.length > 0 && isMetaTail(arr[arr.length - 1]) ? arr.length - 1 : arr.length);
    const containers = new Map(); // Ink path (numeric & '#n' aliases) -> array
    const arrayToCanon = new Map(); // array identity -> canonical Ink path

    function indexContainers(node, pathParts = [], declDepth = 0) {
      if (!Array.isArray(node)) return;
      const key = pathParts.join('.');
      const tail = node[node.length - 1];
      let canon = key;
      if (tail && typeof tail === 'object' && isMetaTail(tail) && typeof tail['#n'] === 'string') {
        if (allowedWorldVars.includes(tail['#n'])) {
          errors.push(`Compiled container label '${tail['#n']}' collides with reserved world variable`);
          compiledUnsafe = true;
        }
        const parentKey = pathParts.slice(0, -1).join('.');
        canon = parentKey ? `${parentKey}.${tail['#n']}` : tail['#n'];
        containers.set(canon, node);
      }
      containers.set(key, node);
      if (!arrayToCanon.has(node)) arrayToCanon.set(node, canon);
      const canonParts = canon ? canon.split('.') : [];
      if (tail && typeof tail === 'object' && isMetaTail(tail)) {
        for (const [k, v] of Object.entries(tail)) {
          if (k.startsWith('#')) continue;
          if (!Array.isArray(v)) continue;
          if (allowedWorldVars.includes(k)) {
            errors.push(`Compiled knot or stitch '${k}' collides with reserved world variable`);
            compiledUnsafe = true;
          }
          // At root tail (declDepth === 0), every non-special key is a declared knot;
          // at knot tail (declDepth === 1), every non-compiler key (not c-*/g-*) is a declared stitch (even 'b' or 'f'!).
          const isKnot = declDepth === 0 && k !== 'global decl';
          const isStitch = declDepth === 1 && !k.startsWith('c-') && !k.startsWith('g-');
          const childPathParts = [...canonParts, k];
          if (isKnot || isStitch) namedKnotsAndStitches.add(childPathParts.join('.'));
          indexContainers(v, childPathParts, isKnot ? 1 : (isStitch ? 2 : 3));
        }
      }
      const limit = limitOf(node);
      for (let i = 0; i < limit; i++) {
        if (Array.isArray(node[i])) {
          indexContainers(node[i], [...canonParts, String(i)], 3);
        }
      }
    }
    indexContainers(compiledJson.root, [], 0);

    function resolveInkTarget(fromParts, rawTarget) {
      if (typeof rawTarget !== 'string' || !rawTarget) return null;
      let parts;
      if (rawTarget.startsWith('.')) {
        parts = [...fromParts];
        for (const seg of rawTarget.split('.').filter(Boolean)) {
          if (seg === '^') {
            if (parts.length > 0) parts.pop();
          } else {
            parts.push(seg);
          }
        }
      } else {
        parts = rawTarget.split('.').filter(Boolean);
      }
      if (parts.length >= 2 && /^[+-]?\d+$/.test(parts[parts.length - 1])) {
        const idx = Number(parts[parts.length - 1]);
        const parent = parts.slice(0, -1).join('.');
        if (containers.has(parent)) {
          const arr = containers.get(parent);
          if (idx >= 0 && idx < limitOf(arr)) {
            return {container: arrayToCanon.get(arr), idx};
          }
        }
      }
      const full = parts.join('.');
      if (containers.has(full)) {
        const arr = containers.get(full);
        return {container: arrayToCanon.get(arr), idx: 0};
      }
      return null;
    }

    const cfg = new Map();
    const choiceBranchEdges = new Set();
    const nodeItems = new Map();
    const containerHasChoice = new Set();
    const addCfgEdge = (u, v, isChoiceBranch = false) => {
      if (!cfg.has(u)) cfg.set(u, new Set());
      cfg.get(u).add(v);
      if (isChoiceBranch) choiceBranchEdges.add(`${u}=>${v}`);
    };
    for (const [arr, cPath] of arrayToCanon.entries()) {
      const cParts = cPath ? cPath.split('.') : [];
      const limit = limitOf(arr);
      const exitNode = `exit:${cPath}`;
      if (!cfg.has(exitNode)) cfg.set(exitNode, new Set());
      if (limit === 0) {
        addCfgEdge(`${cPath}/0`, exitNode);
        continue;
      }
      for (let i = 0; i < limit; i++) {
        const nodeId = `${cPath}/${i}`;
        const nextNode = i + 1 < limit ? `${cPath}/${i + 1}` : exitNode;
        const item = arr[i];
        nodeItems.set(nodeId, item);
        if (!cfg.has(nodeId)) cfg.set(nodeId, new Set());
        if (item === 'end' || item === 'done') continue;
        if (item === '->->' || item === '~ret') {
          errors.push(`Compiled return instruction '${item}' is disallowed`);
          compiledUnsafe = true;
          continue;
        }
        if (Array.isArray(item)) {
          const childCanon = arrayToCanon.get(item);
          if (!childCanon && childCanon !== '') {
            errors.push(`Unindexed child container at '${nodeId}'`);
            compiledUnsafe = true;
            continue;
          }
          addCfgEdge(nodeId, `${childCanon}/0`);
          addCfgEdge(`exit:${childCanon}`, nextNode);
          continue;
        }
        if (item && typeof item === 'object') {
          if ('->t->' in item || 'f()' in item || 'x()' in item) {
            errors.push(`Unsupported compiled control-flow instruction (${Object.keys(item).join(',')})`);
            compiledUnsafe = true;
            continue;
          }
          if ('->' in item) {
            if (typeof item['->'] !== 'string' || !item['->']) {
              errors.push(`Compiled divert '->' has non-string or empty target`);
              compiledUnsafe = true;
              continue;
            }
            if (!item.var) {
              const resolved = resolveInkTarget([...cParts, String(i)], item['->']);
              if (resolved) {
                addCfgEdge(nodeId, `${resolved.container}/${resolved.idx}`);
              } else {
                errors.push(`Unresolved or out-of-bounds compiled divert target '${item['->']}'`);
                compiledUnsafe = true;
              }
            }
            if (item.c || item['*']) addCfgEdge(nodeId, nextNode);
            continue;
          }
          if ('*' in item) {
            containerHasChoice.add(cPath);
            if (typeof item['*'] !== 'string' || !item['*']) {
              errors.push(`Compiled choice '*' has non-string or empty target`);
              compiledUnsafe = true;
              continue;
            }
            const resolved = resolveInkTarget([...cParts, String(i)], item['*']);
            if (resolved) {
              addCfgEdge(nodeId, `${resolved.container}/${resolved.idx}`, true);
            } else {
              errors.push(`Unresolved compiled choice target '${item['*']}'`);
              compiledUnsafe = true;
            }
            addCfgEdge(nodeId, nextNode);
            continue;
          }
        }
        addCfgEdge(nodeId, nextNode);
      }
    }

    // 2a. 3-color DFS cycle check across ALL CFG nodes.
    const cCol = new Map();
    let cycleFound = false;
    function cDfs(u, trail) {
      if (cycleFound) return;
      cCol.set(u, 1);
      for (const v of cfg.get(u) ?? []) {
        if (cycleFound) return;
        if (cCol.get(v) === 1) {
          errors.push(`Cyclic divert detected (compiled): ${[...trail.slice(-6), v].join(' -> ')}`);
          compiledUnsafe = true;
          cycleFound = true;
          return;
        }
        if (!cCol.get(v)) cDfs(v, [...trail, v]);
      }
      cCol.set(u, 2);
    }
    for (const n of cfg.keys()) {
      if (cycleFound) break;
      if (!cCol.get(n)) cDfs(n, [n]);
    }

    // 2b. Static BFS reachability from root ('/0') for declared knot/stitch coverage.
    //     (Clean explicit `-> END` termination is verified accurately by runtime exhaustive traversal below
    //     so mutually exclusive conditions like `{x: -> END} {not x: -> END}` are never false-positived.)
    const reached = new Set();
    const queue = [];
    if (cfg.has('/0')) {
      reached.add('/0');
      queue.push('/0');
    }
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const next of cfg.get(cur) ?? []) {
        if (!reached.has(next)) {
          reached.add(next);
          queue.push(next);
        }
      }
    }
    const emptyWrapperKnots = new Set();
    for (const decl of namedKnotsAndStitches) {
      const declArr = containers.get(decl);
      const declLim = Array.isArray(declArr) ? limitOf(declArr) : -1;
      const isEmptyWrapper = declLim === 0
        || (declLim === 1 && declArr[0] && typeof declArr[0] === 'object' && Object.keys(declArr[0]).length === 1
          && typeof declArr[0]['->'] === 'string' && declArr[0]['->'].startsWith('.^.'));
      if (isEmptyWrapper) emptyWrapperKnots.add(decl);
      const isReached = reached.has(`${decl}/0`)
        || (isEmptyWrapper && [...reached].some(p => p.startsWith(`${decl}.`)));
      if (!isReached) {
        errors.push(`Unreachable knot or stitch '${decl}' (not reachable in compiled control-flow graph)`);
      }
    }
    return {compiledLineCounts, compiledGlobals, compiledUnsafe, namedKnotsAndStitches, emptyWrapperKnots};
  }

  return {compiledLineCounts, compiledGlobals, compiledUnsafe, namedKnotsAndStitches, emptyWrapperKnots: new Set()};
}

function stripInkComments(sourceText) {
  // Single-pass Ink comment scanner matching Ink's exact precedence (`//` consumes `/*` to EOL; `/* ... */` preserves newlines).
  const s = String(sourceText);
  let out = '';
  let i = 0;
  let inStr = false;
  while (i < s.length) {
    const ch = s[i];
    const nxt = s[i + 1];
    if (inStr) {
      out += ch;
      if (ch === '\\' && i + 1 < s.length) { out += nxt; i += 2; continue; }
      if (ch === '"') inStr = false;
      i++;
      continue;
    }
    if (ch === '"') { inStr = true; out += ch; i++; continue; }
    if (ch === '/' && nxt === '/') {
      i += 2;
      while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++;
      continue;
    }
    if (ch === '/' && nxt === '*') {
      i += 2;
      while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) {
        if (s[i] === '\n' || s[i] === '\r') out += s[i];
        i++;
      }
      if (i < s.length) i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function checkStaticInk(sourceText, allowedWorldVars, eventSet, errors) {
  // Single-pass comment removal so `// /*` cannot swallow following CONST/VAR declarations.
  // Cycle detection, reachability, and explicit '-> END' termination are owned by the compiled
  // instruction-level CFG and exhaustive runtime traversal so Ink weave/gather scoping is exact.
  const stripped = stripInkComments(sourceText);
  const lines = stripped.split(/\r?\n/);
  const declaredVars = new Set();
  const sourceLines = new Map();
  let unsafeFlow = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;
    // Strip leading weave gather/choice markers including arbitrary Ink gather labels (`- ( g )`, `- (1g)`, etc.).
    const stmt = raw.replace(/^(?:[-+*]+\s*(?:\([^)]*\)\s*)?)+/, '');
    const varDecl = stmt.match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/);
    if (varDecl) {
      declaredVars.add(varDecl[1]);
      const rhs = varDecl[2].trim();
      if (/->/.test(rhs)) {
        errors.push(`Line ${i + 1}: divert-target variable '${varDecl[1]}' is disallowed`);
        unsafeFlow = true;
      } else if (varDecl[1] === 'school') {
        const sm = rhs.match(/^"([^"]*)"$/);
        if (!sm || !SCHOOL_DOMAIN.includes(sm[1])) {
          errors.push(`Line ${i + 1}: VAR 'school' default ${rhs} is outside validated SCHOOL_DOMAIN`);
        }
      } else if (BOOLEAN_WORLD_VARS.has(varDecl[1]) && rhs !== 'false' && rhs !== 'true') {
        errors.push(`Line ${i + 1}: boolean world VAR '${varDecl[1]}' default ${rhs} must be true or false`);
      }
      continue;
    }
    const listDecl = stmt.match(/^LIST\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/) ?? raw.match(/\bLIST\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (listDecl && allowedWorldVars.includes(listDecl[1])) {
      errors.push(`Line ${i + 1}: LIST '${listDecl[1]}' collides with imported world variable; declare with VAR`);
      unsafeFlow = true;
      continue;
    }
    const constDecl = stmt.match(/^CONST\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/) ?? raw.match(/\bCONST\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (constDecl && allowedWorldVars.includes(constDecl[1])) {
      errors.push(`Line ${i + 1}: CONST '${constDecl[1]}' shadows imported world variable; declare with VAR`);
      unsafeFlow = true;
      continue;
    }
    const tempDecl = stmt.match(/^~\s*temp\s+([A-Za-z_][A-Za-z0-9_]*)\b/) ?? raw.match(/~\s*temp\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
    if (tempDecl && allowedWorldVars.includes(tempDecl[1])) {
      errors.push(`Line ${i + 1}: temp variable '${tempDecl[1]}' shadows imported world variable`);
      unsafeFlow = true;
      continue;
    }
    if (/\{\s*[~!&]/.test(raw) || /\b(?:RANDOM|SEED_RANDOM|LIST_RANDOM)\s*\(/i.test(raw)) {
      errors.push(`Line ${i + 1}: non-deterministic Ink shuffle/cycle/stopping alternative or RANDOM/LIST_RANDOM is disallowed`);
      unsafeFlow = true;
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
    // Check standalone or inline #event: tags against whitelist even on tag-only lines,
    // and reject dynamic expressions inside # tags (all #line/#speaker/#event tags must be literal and static).
    if (/#[^#]*\{/.test(raw)) {
      errors.push(`Line ${i + 1}: dynamic expressions inside # tags are disallowed; tags must be literal and static`);
    }
    for (const em of raw.matchAll(/#event\s*:\s*([^\s#]+)/g)) {
      if (!eventSet.has(em[1])) {
        errors.push(`Line ${i + 1}: disallowed event '${em[1]}'`);
      }
    }
    // Forbid assigning to any imported world variable (including after weave prefixes).
    const assign = stmt.match(/^~\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\+|-|\*|\/)?=/);
    if (assign && allowedWorldVars.includes(assign[1])) {
      errors.push(`Line ${i + 1}: forbidden assignment to imported world variable '${assign[1]}'`);
      continue;
    }
    if (/^={1,}\s*[A-Za-z_][A-Za-z0-9_]*\s*=*$/.test(raw)) continue;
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
    // Reject variable diverts early before executing Ink.
    for (const m of raw.matchAll(/->\s*([A-Za-z_][A-Za-z0-9_.]*)/g)) {
      const target = m[1];
      if (target !== 'END' && target !== 'DONE' && declaredVars.has(target)) {
        errors.push(`Line ${i + 1}: variable divert '-> ${target}' is disallowed`);
        unsafeFlow = true;
      }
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
  const {declaredVars, sourceLines, unsafeFlow} = checkStaticInk(sourceText, allowedWorldVars, eventSet, errors);
  const {compiledLineCounts, compiledGlobals, compiledUnsafe, namedKnotsAndStitches, emptyWrapperKnots} = scanCompiledMutationsAndTags(compiledJson, allowedWorldVars, eventSet, errors);

  for (const [id, count] of compiledLineCounts.entries()) {
    if (count > 1) errors.push(`Duplicate compiled #line:${id} (${count} occurrences)`);
  }

  const effectiveVars = new Set([...declaredVars, ...compiledGlobals]);
  for (const v of effectiveVars) {
    if (!allowedWorldVars.includes(v)) {
      errors.push(`Undeclared or disallowed world variable '${v}'`);
    }
  }

  // CRITICAL: Do NOT execute Ink if static or compiled flow checks found a cycle or unsupported construct!
  if (unsafeFlow || compiledUnsafe) {
    return errors;
  }

  const seenLines = new Map();
  const runtimeVisited = new Set();
  const combos = buildInputCombos(effectiveVars, allowedWorldVars);
  const MAX_STEPS = 200;

  function walkCombo(worldVars, choicePath) {
    const runner = openDialogue(compiledJson, worldVars);
    const seenInRun = new Set();
    let steps = 0;
    let choicePos = 0;
    while (steps++ < MAX_STEPS) {
      const step = runner.next();
      if (step.type === 'line') {
        if (!step.text) {
          errors.push(`Spoken line '${step.lineId ?? '(untagged)'}' has empty text`);
        }
        if (!step.lineId || !LINE_ID_RE.test(step.lineId)) {
          errors.push(`Spoken line missing valid #line:<id>: ${JSON.stringify(step.text)}`);
        } else {
          if (seenInRun.has(step.lineId)) {
            errors.push(`Duplicate #line:${step.lineId} emitted more than once in a single playthrough`);
          }
          seenInRun.add(step.lineId);
          if (seenLines.has(step.lineId) && seenLines.get(step.lineId) !== step.text) {
            errors.push(`Inconsistent text for #line:${step.lineId}`);
          }
          seenLines.set(step.lineId, step.text);
        }
        if (!step.speaker || !speakerSet.has(step.speaker)) {
          errors.push(`Invalid or missing #speaker for '${step.lineId ?? step.text}': '${step.speaker}'`);
        }
        let speakerCount = 0;
        let lineTagCount = 0;
        for (const tag of step.tags) {
          if (tag.startsWith('speaker:')) {
            speakerCount++;
            const sp = tag.slice('speaker:'.length).trim();
            if (!speakerSet.has(sp)) errors.push(`Invalid #speaker '${sp}' on '${step.lineId ?? step.text}'`);
          } else if (tag.startsWith('line:')) {
            lineTagCount++;
          } else if (tag.startsWith('event:')) {
            const ev = tag.slice('event:'.length).trim();
            if (!eventSet.has(ev)) errors.push(`Unknown event '${ev}' on '${step.lineId ?? step.text}'`);
          }
        }
        if (speakerCount > 1) errors.push(`Spoken line '${step.lineId ?? step.text}' has multiple #speaker tags`);
        if (lineTagCount > 1) errors.push(`Spoken line '${step.lineId ?? step.text}' has multiple #line tags`);
      } else if (step.type === 'choices') {
        for (const opt of step.options) {
          if (!opt.text) {
            errors.push(`Choice '${opt.lineId ?? '(untagged)'}' has empty label text`);
          }
          if (!opt.lineId || !LINE_ID_RE.test(opt.lineId)) {
            errors.push(`Choice missing valid #line:<id>: ${JSON.stringify(opt.text)}`);
          } else {
            if (seenInRun.has(opt.lineId)) {
              errors.push(`Duplicate #line:${opt.lineId} emitted more than once in a single playthrough`);
            }
            seenInRun.add(opt.lineId);
            if (seenLines.has(opt.lineId) && seenLines.get(opt.lineId) !== opt.text) {
              errors.push(`Inconsistent choice text for #line:${opt.lineId}`);
            }
            seenLines.set(opt.lineId, opt.text);
          }
          let optLineTags = 0;
          for (const tag of opt.tags ?? []) {
            if (tag.startsWith('line:')) optLineTags++;
            if (tag.startsWith('event:')) {
              const ev = tag.slice('event:'.length).trim();
              errors.push(`Choice '${opt.lineId ?? opt.text}' must not carry #event:${ev}; attach events to spoken lines`);
            }
          }
          if (optLineTags > 1) errors.push(`Choice '${opt.lineId ?? opt.text}' has multiple #line tags`);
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
        const info = runner.inspect();
        for (const p of info.visitedContainers) runtimeVisited.add(p);
        if (!info.endedCleanly) {
          errors.push(`Dialogue path terminated without reaching explicit '-> END' (vars=${JSON.stringify(worldVars)})`);
        }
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

  // Reconcile every declared knot & stitch against actual runtime-visited containers across all input/choice combinations!
  for (const decl of namedKnotsAndStitches ?? []) {
    const isEmptyWrapper = emptyWrapperKnots?.has(decl) === true;
    const visited = runtimeVisited.has(decl) || (isEmptyWrapper && [...runtimeVisited].some(p => p.startsWith(`${decl}.`)));
    if (!visited) {
      errors.push(`Conditionally unreachable knot or stitch '${decl}' (never visited across all input/choice combinations)`);
    }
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
  const {declaredVars, unsafeFlow} = checkStaticInk(sourceText, allowedWorldVars, ALLOWED_EVENT_SET, staticErrors);
  const {compiledGlobals, compiledUnsafe} = scanCompiledMutationsAndTags(compiledJson, allowedWorldVars, ALLOWED_EVENT_SET, staticErrors);
  if (unsafeFlow || compiledUnsafe) {
    throw new Error(`Refusing to extract strings from unsafe Ink flow: ${staticErrors.join('; ')}`);
  }
  const effectiveVars = new Set([...declaredVars, ...compiledGlobals]);
  const seen = new Map();
  const combos = buildInputCombos(effectiveVars, allowedWorldVars);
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
