// Wave 3 PR D2: hardened Spec-682-conformant validator for Acts III-VI 10-stop Ink dialogue & chapter-beat cutscenes.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const SPEC_682_SPEAKERS = Object.freeze([
  'pip', 'dot', 'mira', 'ember', 'bramble', 'nuria', 'leon', 'lucie',
  'barn', 'miller', 'baker', 'cottage', 'magpie', 'otter', 'guide', 'narrator',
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
          let choiceStarTarget = null;
          let choiceFlg = null;
          if (isChoice) {
            let k = i;
            if (node[k] === '/str') k++;
            if (node[k] === '/ev') k++;
            const nxt = node[k];
            if (nxt && typeof nxt === 'object' && typeof nxt['*'] === 'string') {
              choiceStarTarget = nxt['*'];
              choiceFlg = nxt.flg ?? null;
            }
          }
          // Expression string literals inside eval mode (e.g. `str`, `^wall`, `/str`, `==`) are NOT choice labels unless followed by `*` (or tagged).
          if (isChoice && choiceStarTarget === null && localTags.length === 0) {
            continue;
          }
          if (text || localTags.length > 0) {
            let lineId = null, speaker = null, dupLine = false, dupSpeaker = false;
            const events = [];
            for (const tok of localTags) {
              if (tok.startsWith('line:')) {
                if (lineId !== null) dupLine = true;
                lineId = tok.slice('line:'.length).trim();
              } else if (tok.startsWith('speaker:')) {
                if (speaker !== null) dupSpeaker = true;
                speaker = tok.slice('speaker:'.length).trim();
              } else if (tok.startsWith('event:')) events.push(tok.slice('event:'.length).trim());
            }
            records.push({lineId, text, speaker, events, isChoice, dupLine, dupSpeaker, choiceStarTarget, choiceFlg, containerNode: node});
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
            } else if (tok.startsWith('speaker:')) {
              records.push({lineId: null, text: '', speaker: tok.slice('speaker:'.length).trim(), events: [], isChoice: false, dupLine: false, orphanSpeaker: tok.slice('speaker:'.length).trim()});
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

export function validateCompiledInkExact(file, extractedOrdered, compiledJson, speakers, errors, declaredVars = null, sourceModel = null) {
  if (!compiledJson || compiledJson.inkVersion !== 21 || !Array.isArray(compiledJson.root)) {
    errors.push(`${file}: compiled JSON must be Ink v21 with root array`);
    return;
  }
  // Formal instruction-level CFG cycle & target checker on compiled Ink JSON:
  // Every unique container array has one canonical ID, explicit entry (C/0) and exit (exit:C) nodes,
  // recursive multi-level fallthrough edges, strict instruction bounds, and rejection of tunnel/function/external opcodes.
  const containers = new Map(); // Ink path (including '#n' aliases) -> array
  const arrayToCanon = new Map(); // array identity -> canonical Ink path
  const parentOf = new Map(); // child array -> {arr, nextIdx}
  const isMetaTail = v => {
    if (v === null) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    for (const [k, val] of Object.entries(v)) {
      if (k === '#n') {
        if (typeof val !== 'string') return false;
      } else if (k === '#f') {
        if (!Number.isInteger(val)) return false;
      } else if (k.startsWith('#')) {
        return false;
      } else if (!Array.isArray(val)) {
        return false;
      }
    }
    return true;
  };
  const limitOf = arr => (arr.length > 0 && isMetaTail(arr[arr.length - 1]) ? arr.length - 1 : arr.length);
  const rootTail = compiledJson.root[compiledJson.root.length - 1];
  const realGlobalDecl = (rootTail && typeof rootTail === 'object' && isMetaTail(rootTail) && Array.isArray(rootTail['global decl']))
    ? rootTail['global decl'] : null;

  function indexContainers(node, pathParts = []) {
    if (!Array.isArray(node)) return;
    const key = pathParts.join('.');
    const tail = node[node.length - 1];
    if (node.length === 0 || !isMetaTail(tail)) {
      errors.push(`${file}: container '${key || 'root'}' missing Ink metadata tail (null or object)`);
    }
    let canon = key;
    if (tail && typeof tail === 'object' && isMetaTail(tail) && typeof tail['#n'] === 'string') {
      const aliasName = tail['#n'];
      if (aliasName === 'global decl') {
        errors.push(`${file}: container alias '#n: global decl' is disallowed`);
      }
      if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(aliasName)) {
        errors.push(`${file}: invalid or numeric container alias '#n: ${aliasName}' is disallowed`);
      }
      if (node === realGlobalDecl) {
        errors.push(`${file}: 'global decl' must not carry '#n' alias '${aliasName}'`);
      }
      const parentKey = pathParts.slice(0, -1).join('.');
      canon = parentKey ? `${parentKey}.${aliasName}` : aliasName;
      if (containers.has(canon) && containers.get(canon) !== node) {
        errors.push(`${file}: conflicting container alias '${canon}'`);
      } else {
        containers.set(canon, node);
      }
    }
    if (containers.has(key) && containers.get(key) !== node) {
      errors.push(`${file}: conflicting container path '${key}'`);
    } else {
      containers.set(key, node);
    }
    if (!arrayToCanon.has(node)) arrayToCanon.set(node, canon);
    const limit = limitOf(node);
    if (tail && typeof tail === 'object' && isMetaTail(tail)) {
      for (const [k, v] of Object.entries(tail)) {
        if (k.startsWith('#')) continue;
        if (Array.isArray(v)) {
          parentOf.set(v, {arr: node, nextIdx: limit});
          indexContainers(v, [...pathParts, k]);
        }
      }
    }
    for (let i = 0; i < limit; i++) {
      if (Array.isArray(node[i])) {
        parentOf.set(node[i], {arr: node, nextIdx: i + 1});
        indexContainers(node[i], [...pathParts, String(i)]);
      }
    }
  }
  indexContainers(compiledJson.root, []);

  // Enforce exact balanced InkJS declaration grammar in root['global decl']:
  // ['ev', (bool | number | ('str', '^...', '/str')), {'VAR=': name}, ..., '/ev', 'end', null]
  const compiledGlobalVars = new Set();
  const compiledVarDefaults = new Map();
  if (realGlobalDecl) {
    const gdLim = limitOf(realGlobalDecl);
    if (gdLim < 3 || realGlobalDecl[0] !== 'ev' || realGlobalDecl[gdLim - 2] !== '/ev' || realGlobalDecl[gdLim - 1] !== 'end') {
      errors.push(`${file}: compiled 'global decl' must follow exact balanced ['ev', ..., '/ev', 'end'] grammar`);
    } else {
      let i = 1;
      while (i < gdLim - 2) {
        const it = realGlobalDecl[i];
        let val;
        if (typeof it === 'boolean' || typeof it === 'number') {
          val = it;
          i++;
        } else if (it === 'str') {
          i++;
          let s = '';
          while (i < gdLim - 2 && typeof realGlobalDecl[i] === 'string' && realGlobalDecl[i].startsWith('^')) {
            s += realGlobalDecl[i].slice(1);
            i++;
          }
          if (realGlobalDecl[i] !== '/str') {
            errors.push(`${file}: unbalanced 'str' initializer inside compiled 'global decl'`);
            break;
          }
          val = s;
          i++;
        } else {
          errors.push(`${file}: invalid initializer '${JSON.stringify(it)}' inside compiled 'global decl'`);
          break;
        }
        const assign = realGlobalDecl[i];
        if (!assign || typeof assign !== 'object' || Array.isArray(assign) || Object.keys(assign).length !== 1 || typeof assign['VAR='] !== 'string') {
          errors.push(`${file}: expected single-key VAR= assignment after initializer inside compiled 'global decl'`);
          break;
        }
        compiledGlobalVars.add(assign['VAR=']);
        compiledVarDefaults.set(assign['VAR='], val);
        i++;
      }
    }
  }
  if (declaredVars) {
    for (const v of declaredVars) {
      if (!compiledGlobalVars.has(v)) {
        errors.push(`${file}: source VAR '${v}' missing from compiled global decl`);
      }
    }
    for (const v of compiledGlobalVars) {
      if (!declaredVars.has(v)) {
        errors.push(`${file}: compiled global decl has undeclared VAR '${v}'`);
      }
    }
  }
  if (sourceModel?.varDefaults) {
    for (const [k, defVal] of sourceModel.varDefaults.entries()) {
      if (compiledVarDefaults.has(k) && compiledVarDefaults.get(k) !== defVal) {
        errors.push(`${file}: compiled default for VAR '${k}' (${JSON.stringify(compiledVarDefaults.get(k))}) differs from source (${JSON.stringify(defVal)})`);
      }
    }
  }

  function resolveInkTarget(fromParts, rawTarget) {
    if (typeof rawTarget !== 'string' || !rawTarget) return null;
    const isRel = rawTarget.startsWith('.');
    const segs = (isRel ? rawTarget.slice(1) : rawTarget).split('.');
    if (segs.length === 0 || segs.some(s => !s)) return null;

    let curArr = compiledJson.root;
    let atInstr = false;
    if (isRel) {
      // Locate starting container (and whether fromParts ends at an instruction index).
      const parentPath = fromParts.slice(0, -1).join('.');
      const lastSeg = fromParts[fromParts.length - 1];
      if (fromParts.length > 0 && /^\d+$/.test(lastSeg) && containers.has(parentPath)) {
        curArr = containers.get(parentPath);
        atInstr = true;
      } else if (containers.has(fromParts.join('.'))) {
        curArr = containers.get(fromParts.join('.'));
      } else {
        return null;
      }
    }

    for (let si = 0; si < segs.length; si++) {
      const seg = segs[si];
      const isLast = si === segs.length - 1;
      if (seg === '^') {
        if (atInstr) {
          atInstr = false;
        } else if (parentOf.has(curArr)) {
          curArr = parentOf.get(curArr).arr;
        } else {
          return null;
        }
        continue;
      }
      if (atInstr) return null;
      if (/^[+-]?\d+$/.test(seg)) {
        const idx = Number(seg);
        if (idx < 0 || idx >= limitOf(curArr)) return null;
        if (isLast) return {container: arrayToCanon.get(curArr), idx, arr: curArr};
        if (!Array.isArray(curArr[idx])) return null;
        curArr = curArr[idx];
        continue;
      }
      // Named child in metadata tail or direct child array with matching '#n' alias.
      const tail = curArr[curArr.length - 1];
      let nextArr = null;
      if (tail && typeof tail === 'object' && isMetaTail(tail) && Array.isArray(tail[seg])) {
        nextArr = tail[seg];
      } else {
        const lim = limitOf(curArr);
        for (let ci = 0; ci < lim; ci++) {
          const ch = curArr[ci];
          if (Array.isArray(ch)) {
            const cTail = ch[ch.length - 1];
            if (cTail && typeof cTail === 'object' && isMetaTail(cTail) && cTail['#n'] === seg) {
              nextArr = ch;
              break;
            }
          }
        }
      }
      if (!nextArr) return null;
      curArr = nextArr;
    }
    return {container: arrayToCanon.get(curArr), idx: 0, arr: curArr};
  }

  const cfg = new Map();
  let compiledChoiceInstrCount = 0;
  const addCfgEdge = (u, v) => {
    if (!cfg.has(u)) cfg.set(u, new Set());
    cfg.get(u).add(v);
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
      if (!cfg.has(nodeId)) cfg.set(nodeId, new Set());
      const item = arr[i];
      if (item === null || item === undefined || (typeof item === 'number' && !Number.isFinite(item))) {
        errors.push(`${file}: disallowed non-tail null or invalid compiled instruction at '${nodeId}'`);
        continue;
      }
      if (item === 'end' || item === 'done') continue;
      if (typeof item === 'string' && item.startsWith('^')) {
        if (/[\r\n]/.test(item)) {
          errors.push(`${file}: compiled text token contains embedded newline at '${nodeId}'`);
        }
      }
      if (typeof item === 'string' && !item.startsWith('^') && item !== '\n') {
        const allowedOps = new Set(['ev', '/ev', 'str', '/str', '#', '/#', 'nop', '==', '!=', '&&', '||', '!']);
        if (!allowedOps.has(item)) {
          errors.push(`${file}: disallowed compiled opcode '${item}'`);
          continue;
        }
      }
      if (Array.isArray(item)) {
        const childCanon = arrayToCanon.get(item);
        addCfgEdge(nodeId, `${childCanon}/0`);
        addCfgEdge(`exit:${childCanon}`, nextNode);
        continue;
      }
      if (item && typeof item === 'object') {
        const shape = Object.keys(item).sort().join(',');
        const allowedShapes = new Set(['->', '->,c', '*', '*,flg', 'VAR?', 'VAR=']);
        if (!allowedShapes.has(shape)) {
          errors.push(`${file}: unsupported compiled instruction object shape '${shape}'`);
          continue;
        }
        if ('VAR?' in item) {
          const vname = item['VAR?'];
          if (
            typeof vname !== 'string'
            || !ALLOWED_ACT36_VARS.has(vname)
            || (declaredVars && !declaredVars.has(vname))
            || (realGlobalDecl && !compiledGlobalVars.has(vname))
          ) {
            errors.push(`${file}: undeclared or disallowed compiled variable read 'VAR?=${vname}'`);
            continue;
          }
        }
        if ('VAR=' in item) {
          const vname = item['VAR='];
          if (arr !== realGlobalDecl) {
            errors.push(`${file}: compiled variable assignment 'VAR=${vname}' outside global decl is disallowed`);
            continue;
          }
          if (typeof vname !== 'string' || !ALLOWED_ACT36_VARS.has(vname) || (declaredVars && !declaredVars.has(vname))) {
            errors.push(`${file}: undeclared or disallowed compiled variable declaration 'VAR=${vname}'`);
            continue;
          }
        }
        if ('->' in item) {
          if (typeof item['->'] !== 'string' || !item['->']) {
            errors.push(`${file}: compiled divert '->' has non-string or empty target`);
            continue;
          }
          const resolved = resolveInkTarget([...cParts, String(i)], item['->']);
          if (resolved) {
            if (arr !== realGlobalDecl && realGlobalDecl && resolved.arr === realGlobalDecl) {
              errors.push(`${file}: divert into 'global decl' is disallowed`);
              continue;
            }
            addCfgEdge(nodeId, `${resolved.container}/${resolved.idx}`);
          } else {
            errors.push(`${file}: unresolved or out-of-bounds compiled divert target '${item['->']}'`);
          }
          if (item.c) addCfgEdge(nodeId, nextNode);
          continue;
        }
        if ('*' in item) {
          compiledChoiceInstrCount++;
          if (typeof item['*'] !== 'string' || !item['*']) {
            errors.push(`${file}: compiled choice '*' has non-string or empty target`);
            continue;
          }
          if (item.flg !== 4) {
            errors.push(`${file}: compiled choice instruction '${item['*']}' has disallowed flg=${item.flg} (expected 4)`);
          }
          const lastChoiceSeg = item['*'].split('.').pop();
          if (/^[+-]?\d+$/.test(lastChoiceSeg ?? '')) {
            errors.push(`${file}: compiled choice target '${item['*']}' must name a choice container, not an instruction index`);
          }
          const resolved = resolveInkTarget([...cParts, String(i)], item['*']);
          if (resolved) {
            if (resolved.idx !== 0) {
              errors.push(`${file}: compiled choice target '${item['*']}' must resolve to container start (idx=0), got idx=${resolved.idx}`);
            }
            if (arr !== realGlobalDecl && realGlobalDecl && resolved.arr === realGlobalDecl) {
              errors.push(`${file}: choice divert into 'global decl' is disallowed`);
              continue;
            }
            addCfgEdge(nodeId, `${resolved.container}/${resolved.idx}`);
          } else {
            errors.push(`${file}: unresolved compiled choice target '${item['*']}'`);
          }
          addCfgEdge(nodeId, nextNode);
          continue;
        }
      }
      addCfgEdge(nodeId, nextNode);
    }
  }
  const cCol = new Map();
  let cycleReported = false;
  function cDfs(u, trail) {
    if (cycleReported) return;
    cCol.set(u, 1);
    for (const v of cfg.get(u) ?? []) {
      if (cycleReported) return;
      if (cCol.get(v) === 1) {
        errors.push(`${file}: compiled cyclic divert ${[...trail.slice(-6), v].join(' -> ')}`);
        cycleReported = true;
        return;
      }
      if (!cCol.get(v)) cDfs(v, [...trail, v]);
    }
    cCol.set(u, 2);
  }
  for (const n of cfg.keys()) {
    if (cycleReported) break;
    if (!cCol.get(n)) cDfs(n, [n]);
  }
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
    if (rec.orphanSpeaker) {
      errors.push(`${file}: compiled orphan #speaker tag '${rec.orphanSpeaker}' before or without text`);
      continue;
    }
    if (rec.dupLine) {
      errors.push(`${file}: compiled record contains duplicate #line tag for '${rec.lineId}'`);
    }
    if (rec.dupSpeaker) {
      errors.push(`${file}: compiled record contains duplicate #speaker tag for '${rec.lineId ?? rec.text}'`);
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
        if (exp.knot && exp.knot !== '__root__') {
          const recCanon = arrayToCanon.get(rec.containerNode) ?? '';
          const recKnot = recCanon.split('.')[0];
          if (recKnot !== exp.knot) {
            errors.push(`${file}: compiled line '${lineId}' lives in knot '${recKnot}' instead of expected '${exp.knot}'`);
          }
        }
        if (exp.isChoice) {
          if (rec.choiceFlg !== 4) {
            errors.push(`${file}: compiled choice '${lineId}' has unexpected flg=${rec.choiceFlg} (expected 4 for visible unconditional choice)`);
          }
        }
        if (exp.isChoice && exp.choiceTarget) {
          const fromPath = arrayToCanon.get(rec.containerNode) ?? '';
          const fromParts = fromPath ? fromPath.split('.') : [];
          const targetRes = rec.choiceStarTarget
            ? resolveInkTarget([...fromParts, '0'], rec.choiceStarTarget)
            : null;
          if (!targetRes) {
            errors.push(`${file}: compiled choice '${lineId}' missing resolvable target container for '${exp.choiceTarget}'`);
          } else {
            const body = targetRes.arr;
            let actualTarget = null;
            for (let bi = targetRes.idx; bi < limitOf(body); bi++) {
              const bit = body[bi];
              if (bit === '\n' || bit === 'nop') continue;
              if (bit === 'end') { actualTarget = 'END'; break; }
              if (bit && typeof bit === 'object' && typeof bit['->'] === 'string') {
                actualTarget = bit['->'];
                break;
              }
              break;
            }
            if (actualTarget !== exp.choiceTarget) {
              errors.push(`${file}: compiled choice '${lineId}' routes to '${actualTarget}' instead of expected '${exp.choiceTarget}'`);
            }
          }
        }
      }
    }
  }
  for (const lid of byLine.keys()) {
    if (!extractedOrdered.has(lid)) errors.push(`${file}: compiled JSON has extra undeclared line tag '${lid}'`);
  }
  if (extractedOrdered.size > 0) {
    let expectedChoiceCount = 0;
    let hasObjectSpecs = false;
    for (const v of extractedOrdered.values()) {
      if (typeof v === 'object' && v !== null) {
        hasObjectSpecs = true;
        if (v.isChoice) expectedChoiceCount++;
      }
    }
    if (hasObjectSpecs && compiledChoiceInstrCount !== expectedChoiceCount) {
      errors.push(`${file}: compiled choice instruction count (${compiledChoiceInstrCount}) differs from source choice count (${expectedChoiceCount})`);
    }
  }

  // Executable behavioral equivalence check (Source AST vs Compiled Ink JSON bytecode VM):
  // Proves every variable combination & choice path produces identical spoken lines, speakers, choices, events, and explicit END.
  if (sourceModel && errors.length === 0) {
    const buildStackFor = (targetArr, idx) => {
      const chain = [{arr: targetArr, idx}];
      let cur = targetArr;
      while (parentOf.has(cur)) {
        const p = parentOf.get(cur);
        chain.unshift({arr: p.arr, idx: p.nextIdx});
        cur = p.arr;
      }
      return chain;
    };
    const parseTagList = rawTags => {
      let speaker = null, lineId = null, tagError = null;
      const events = [];
      for (const tok of rawTags) {
        if (tok.startsWith('speaker:')) {
          if (speaker !== null) tagError = `duplicate #speaker tag on emitted line`;
          speaker = tok.slice('speaker:'.length).trim();
        } else if (tok.startsWith('line:')) {
          if (lineId !== null) tagError = `duplicate #line tag on emitted line`;
          lineId = tok.slice('line:'.length).trim();
        } else if (tok.startsWith('event:')) events.push(tok.slice('event:'.length).trim());
      }
      return {speaker, lineId, events, tagError};
    };
    const runCompiledVm = (env, choicePath) => {
      const vars = Object.fromEntries(compiledVarDefaults.entries());
      for (const [k, v] of Object.entries(env)) vars[k] = v;
      let frames = [{arr: compiledJson.root, idx: 0}];
      let evalMode = false, strMode = false, tagMode = false;
      const evalStack = [];
      let strBuf = '', strTags = [], lastStrTags = [], tagBuf = '';
      let outText = '', outTags = [], pendingChoices = [];
      const trace = [];
      let choicePos = 0, steps = 0;
      let vmTagError = null;
      const flushLine = () => {
        const t = outText.trim();
        if (t || outTags.length > 0) {
          const {speaker, lineId, events, tagError} = parseTagList(outTags);
          if (tagError) vmTagError = tagError;
          trace.push({type: 'line', text: t, speaker, lineId, events});
          outText = '';
          outTags = [];
        }
      };
      while (steps++ < 500) {
        while (frames.length > 0 && frames[frames.length - 1].idx >= limitOf(frames[frames.length - 1].arr)) {
          frames.pop();
        }
        if (frames.length === 0) {
          if (evalMode || strMode || tagMode) return {trace, error: 'unclosed eval/str/tag mode at end of flow'};
          flushLine();
          if (pendingChoices.length > 0) {
            trace.push({type: 'choices', options: pendingChoices.map(c => ({text: c.text, lineId: c.lineId}))});
            if (choicePos < choicePath.length) {
              const pick = pendingChoices[choicePath[choicePos++]];
              if (!pick) return {trace, error: 'choice index out of bounds'};
              pendingChoices = [];
              const res = resolveInkTarget(pick.fromParts, pick.target);
              if (!res) return {trace, error: `unresolved choice target '${pick.target}'`};
              frames = buildStackFor(res.arr, res.idx);
              continue;
            }
            return {trace, needChoices: pendingChoices.length, error: null};
          }
          trace.push({type: 'done'});
          return {trace, needChoices: 0, error: null};
        }
        const top = frames[frames.length - 1];
        const i = top.idx++;
        const item = top.arr[i];
        const cPath = arrayToCanon.get(top.arr) ?? '';
        const cParts = cPath ? cPath.split('.') : [];
        if (tagMode) {
          if (item === '/#') {
            const tok = tagBuf.trim();
            if (tok) {
              if (strMode) strTags.push(tok);
              else outTags.push(tok);
            }
            tagMode = false;
            tagBuf = '';
          } else if (typeof item === 'string' && item.startsWith('^')) {
            tagBuf += item.slice(1);
          } else {
            return {trace, error: `unexpected item inside tag: ${JSON.stringify(item)}`};
          }
          continue;
        }
        if (item === '#') {
          if (tagMode) return {trace, error: "unexpected nested '#' tag start"};
          tagMode = true; tagBuf = ''; continue;
        }
        if (item === '/#') return {trace, error: "unexpected '/#' outside tag mode"};
        if (item === 'ev') {
          if (evalMode || strMode) return {trace, error: "unexpected nested 'ev'"};
          evalMode = true; continue;
        }
        if (item === '/ev') {
          if (!evalMode || strMode) return {trace, error: "unexpected '/ev' outside eval mode"};
          evalMode = false; continue;
        }
        if (item === 'str') {
          if (!evalMode || strMode) return {trace, error: "expected to be in eval mode before 'str'"};
          strMode = true; strBuf = ''; strTags = []; continue;
        }
        if (item === '/str') {
          if (!strMode) return {trace, error: "unexpected '/str' outside string mode"};
          strMode = false;
          evalStack.push(strBuf);
          lastStrTags = strTags;
          strBuf = '';
          strTags = [];
          continue;
        }
        if (strMode) {
          if (typeof item === 'string' && item.startsWith('^')) strBuf += item.slice(1);
          else return {trace, error: `unexpected item inside str: ${JSON.stringify(item)}`};
          continue;
        }
        if (evalMode) {
          if (typeof item === 'boolean' || typeof item === 'number') { evalStack.push(item); continue; }
          if (item && typeof item === 'object' && 'VAR?' in item) {
            if (!Object.hasOwn(vars, item['VAR?'])) return {trace, error: `undeclared VAR? '${item['VAR?']}'`};
            evalStack.push(vars[item['VAR?']]);
            continue;
          }
          if (item === '==' || item === '!=' || item === '&&' || item === '||') {
            if (evalStack.length < 2) return {trace, error: `eval stack underflow on '${item}'`};
            const b = evalStack.pop(), a = evalStack.pop();
            if ((item === '==' || item === '!=') && typeof a !== typeof b) {
              return {trace, error: `incompatible comparison operand types (${typeof a} ${item} ${typeof b})`};
            }
            if ((item === '&&' || item === '||') && ((typeof a !== 'boolean' && typeof a !== 'number') || (typeof b !== 'boolean' && typeof b !== 'number'))) {
              return {trace, error: `incompatible logical operand types (${typeof a} ${item} ${typeof b})`};
            }
            evalStack.push(item === '==' ? a === b : item === '!=' ? a !== b : item === '&&' ? Boolean(a && b) : Boolean(a || b));
            continue;
          }
          if (item === '!') {
            if (evalStack.length < 1) return {trace, error: "eval stack underflow on '!'"};
            const a = evalStack.pop();
            if (typeof a !== 'boolean' && typeof a !== 'number') {
              return {trace, error: `incompatible logical operand type (! ${typeof a})`};
            }
            evalStack.push(!a);
            continue;
          }
          return {trace, error: `unexpected eval instruction ${JSON.stringify(item)}`};
        }
        if (Array.isArray(item)) {
          frames.push({arr: item, idx: 0});
          continue;
        }
        if (item === 'nop') continue;
        if (item === '\n') { flushLine(); if (vmTagError) return {trace, error: vmTagError}; continue; }
        if (typeof item === 'string' && item.startsWith('^')) {
          if (/[\r\n]/.test(item)) return {trace, error: 'compiled text token contains embedded newline'};
          outText += item.slice(1);
          continue;
        }
        if (item === 'end') {
          if (evalMode || strMode || tagMode) return {trace, error: "unclosed eval/str/tag mode before 'end'"};
          flushLine();
          if (vmTagError) return {trace, error: vmTagError};
          trace.push({type: 'end'});
          return {trace, needChoices: 0, error: null};
        }
        if (item === 'done') {
          if (evalMode || strMode || tagMode) return {trace, error: "unclosed eval/str/tag mode before 'done'"};
          flushLine();
          if (vmTagError) return {trace, error: vmTagError};
          if (pendingChoices.length > 0) {
            trace.push({type: 'choices', options: pendingChoices.map(c => ({text: c.text, lineId: c.lineId}))});
            if (choicePos < choicePath.length) {
              const pick = pendingChoices[choicePath[choicePos++]];
              if (!pick) return {trace, error: 'choice index out of bounds'};
              pendingChoices = [];
              const res = resolveInkTarget(pick.fromParts, pick.target);
              if (!res) return {trace, error: `unresolved choice target '${pick.target}'`};
              frames = buildStackFor(res.arr, res.idx);
              continue;
            }
            return {trace, needChoices: pendingChoices.length, error: null};
          }
          trace.push({type: 'done'});
          return {trace, needChoices: 0, error: null};
        }
        if (item && typeof item === 'object') {
          if ('->' in item) {
            if (item.c) {
              if (evalStack.length < 1) return {trace, error: 'conditional divert stack underflow'};
              if (!evalStack.pop()) continue;
            }
            const res = resolveInkTarget([...cParts, String(i)], item['->']);
            if (!res) return {trace, error: `unresolved divert '${item['->']}'`};
            frames = buildStackFor(res.arr, res.idx);
            continue;
          }
          if ('*' in item) {
            const flg = item.flg ?? 0;
            let text = '';
            if (flg & 4) {
              if (evalStack.length < 1) return {trace, error: 'choice label stack underflow'};
              text = String(evalStack.pop()).trim();
            }
            if ((flg & 8) === 0) {
              const {lineId} = parseTagList(lastStrTags);
              pendingChoices.push({text, lineId, target: item['*'], fromParts: [...cParts, String(i)]});
            }
            lastStrTags = [];
            continue;
          }
        }
        return {trace, error: `unsupported runtime instruction ${JSON.stringify(item)}`};
      }
      return {trace, error: 'compiled VM step guard exceeded (possible loop)'};
    };

    const runSource = (env, choicePath) => {
      const trace = [];
      let choicePos = 0, steps = 0;
      let knot = '__root__';
      const evalCond = st => {
        const v = env[st.varName];
        if (!st.op) return Boolean(v);
        return st.op === '==' ? v === st.rhs : v !== st.rhs;
      };
      const execList = (stmts, isTopLevel = false) => {
        const pendingChoices = [];
        for (const st of stmts) {
          if (steps++ > 200) return {done: true, error: 'source step guard exceeded'};
          if (st.type === 'if') {
            const branch = evalCond(st) ? st.thenStmts : st.elseStmts;
            const r = execList(branch, false);
            if (r.done || r.jump || r.error) return r;
          } else if (st.type === 'line') {
            trace.push({type: 'line', text: st.text, speaker: st.speaker, lineId: st.lineId, events: st.events});
          } else if (st.type === 'choice') {
            pendingChoices.push(st);
          } else if (st.type === 'divert') {
            if (st.target === 'END') {
              trace.push({type: 'end'});
              return {done: true, needChoices: 0, error: null};
            }
            return {done: false, jump: st.target};
          }
        }
        if (pendingChoices.length > 0) {
          trace.push({type: 'choices', options: pendingChoices.map(c => ({text: c.text, lineId: c.lineId}))});
          if (choicePos < choicePath.length) {
            const pick = pendingChoices[choicePath[choicePos++]];
            if (!pick) return {done: true, error: 'source choice index out of bounds'};
            if (pick.target === 'END') {
              trace.push({type: 'end'});
              return {done: true, needChoices: 0, error: null};
            }
            return {done: false, jump: pick.target};
          }
          return {done: true, needChoices: pendingChoices.length, error: null};
        }
        if (isTopLevel) {
          trace.push({type: 'done'});
          return {done: true, needChoices: 0, error: null};
        }
        return {done: false, needChoices: 0, error: null};
      };
      while (steps++ < 200) {
        const stmts = sourceModel.knots.get(knot);
        if (!stmts) return {trace, needChoices: 0, error: `missing source knot '${knot}'`};
        const r = execList(stmts, true);
        if (r.error) return {trace, needChoices: 0, error: r.error};
        if (r.done) return {trace, needChoices: r.needChoices ?? 0, error: null};
        if (r.jump) { knot = r.jump; continue; }
        break;
      }
      return {trace, needChoices: 0, error: 'source execution did not terminate'};
    };

    const KNOWN_STRING_DOMAINS = {
      act_4_plan: ['', 'wall', 'sponge', 'some-of-each'],
      act_5_kept: ['', 'night-garden', 'gazette', 'sky-night', 'travelling-show', 'courier-route', 'sponge-again'],
    };
    const comparedLiterals = new Map();
    const collectCompared = stmts => {
      for (const st of stmts ?? []) {
        if (st.type === 'if') {
          if (typeof st.rhs === 'string') {
            if (!comparedLiterals.has(st.varName)) comparedLiterals.set(st.varName, new Set());
            comparedLiterals.get(st.varName).add(st.rhs);
          }
          collectCompared(st.thenStmts);
          collectCompared(st.elseStmts);
        }
      }
    };
    for (const stmts of sourceModel.knots.values()) collectCompared(stmts);
    const varNames = [...sourceModel.varDefaults.keys()];
    let combos = [{}];
    for (const v of varNames) {
      const def = sourceModel.varDefaults.get(v);
      let vals;
      if (typeof def === 'string') {
        const set = new Set(KNOWN_STRING_DOMAINS[v] ?? ['', 'value']);
        for (const lit of comparedLiterals.get(v) ?? []) set.add(lit);
        vals = [...set];
      } else {
        vals = [false, true];
      }
      combos = combos.flatMap(c => vals.map(val => ({...c, [v]: val})));
    }
    let mismatchReported = false;
    const walkPair = (env, choicePath) => {
      if (mismatchReported) return;
      const sRes = runSource(env, choicePath);
      const cRes = runCompiledVm(env, choicePath);
      if (sRes.error) {
        errors.push(`${file}: source execution error (vars=${JSON.stringify(env)}): ${sRes.error}`);
        mismatchReported = true;
        return;
      }
      if (cRes.error) {
        errors.push(`${file}: compiled Ink VM error (vars=${JSON.stringify(env)}): ${cRes.error}`);
        mismatchReported = true;
        return;
      }
      if (JSON.stringify(cRes.trace) !== JSON.stringify(sRes.trace)) {
        errors.push(`${file}: compiled control-flow/output diverged from source (vars=${JSON.stringify(env)}, choices=${JSON.stringify(choicePath)})`);
        mismatchReported = true;
        return;
      }
      if (sRes.needChoices > 0) {
        for (let ci = 0; ci < sRes.needChoices; ci++) {
          walkPair(env, [...choicePath, ci]);
        }
      } else if (cRes.trace[cRes.trace.length - 1]?.type !== 'end') {
        errors.push(`${file}: path did not terminate cleanly with explicit END (vars=${JSON.stringify(env)})`);
        mismatchReported = true;
      }
    };
    for (const env of combos) {
      if (mismatchReported) break;
      walkPair(env, []);
    }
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
  const varDefaults = new Map();
  const knotStmts = new Map([['__root__', []]]);
  let ifStack = [];
  const currentStmts = () => (ifStack.length > 0 ? ifStack[ifStack.length - 1].active : knotStmts.get(currentNode));
  const skipLineIdx = new Set();

  for (let i = 0; i < lines.length; i++) {
    if (skipLineIdx.has(i)) continue;
    const raw = lines[i].trim();
    if (!raw) continue;
    const varDecl = raw.match(/^VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
    if (varDecl) {
      if (!ALLOWED_ACT36_VARS.has(varDecl[1])) {
        errors.push(`${file}:${i + 1}: disallowed world variable '${varDecl[1]}'`);
      } else if (declaredVars.has(varDecl[1])) {
        errors.push(`${file}:${i + 1}: duplicate VAR declaration '${varDecl[1]}'`);
      } else {
        declaredVars.add(varDecl[1]);
        const rhs = varDecl[2].trim();
        if (rhs === 'false') varDefaults.set(varDecl[1], false);
        else if (rhs === 'true') varDefaults.set(varDecl[1], true);
        else if (/^"[^"]*"$/.test(rhs)) varDefaults.set(varDecl[1], rhs.slice(1, -1));
        else errors.push(`${file}:${i + 1}: unsupported VAR initializer '${rhs}' for '${varDecl[1]}'`);
      }
      continue;
    }
    const assign = raw.match(/^~\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\+|-|\*|\/)?=/);
    if (assign && ALLOWED_ACT36_VARS.has(assign[1])) {
      errors.push(`${file}:${i + 1}: forbidden assignment to imported world variable '${assign[1]}'`);
      continue;
    }
    const knotMatch = raw.match(/^={2,}\s*([A-Za-z_][A-Za-z0-9_]*)\s*=*$/);
    if (knotMatch) {
      if (ifStack.length > 0) {
        errors.push(`${file}:${i + 1}: unclosed conditional '{' before knot '${knotMatch[1]}'`);
      }
      if (knots.has(knotMatch[1])) {
        errors.push(`${file}:${i + 1}: duplicate knot declaration '${knotMatch[1]}'`);
      }
      currentNode = knotMatch[1];
      knots.add(currentNode);
      if (!adj.has(currentNode)) adj.set(currentNode, new Set());
      if (!knotStmts.has(currentNode)) knotStmts.set(currentNode, []);
      ifStack = [];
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
      if (raw.includes('#')) {
        errors.push(`${file}:${i + 1}: tags are disallowed on conditional or brace lines ('${raw}')`);
        continue;
      }
      if (raw === '}') {
        if (ifStack.length === 0) errors.push(`${file}:${i + 1}: unmatched closing '}'`);
        else ifStack.pop();
        continue;
      }
      if (/^-\s*else\s*:$/.test(raw)) {
        if (ifStack.length === 0 || ifStack[ifStack.length - 1].sawElse) {
          errors.push(`${file}:${i + 1}: unexpected '- else:' without open conditional`);
        } else {
          const top = ifStack[ifStack.length - 1];
          top.sawElse = true;
          top.active = top.node.elseStmts;
        }
        continue;
      }
      const condM = raw.match(/^\{\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s*(==|!=)\s*(true|false|"[^"]*"))?\s*:(?:\s*->\s*([A-Za-z_][A-Za-z0-9_.]*)\s*\})?$/);
      if (!condM) {
        errors.push(`${file}:${i + 1}: unsupported conditional or inline expression '${raw}'`);
        continue;
      }
      if (!declaredVars.has(condM[1])) {
        errors.push(`${file}:${i + 1}: undeclared variable '${condM[1]}' in conditional`);
      }
      const rhsLit = condM[3] === undefined ? undefined
        : (condM[3] === 'true' ? true : (condM[3] === 'false' ? false : condM[3].slice(1, -1)));
      if (condM[2] && varDefaults.has(condM[1]) && typeof varDefaults.get(condM[1]) !== typeof rhsLit) {
        errors.push(`${file}:${i + 1}: incompatible comparison operand types for '${condM[1]}' (${typeof varDefaults.get(condM[1])} ${condM[2]} ${typeof rhsLit})`);
      }
      const ifNode = {type: 'if', varName: condM[1], op: condM[2] ?? null, rhs: rhsLit, thenStmts: [], elseStmts: []};
      currentStmts().push(ifNode);
      if (condM[4]) {
        ifNode.thenStmts.push({type: 'divert', target: condM[4]});
        if (condM[4] !== 'END' && condM[4] !== 'DONE') adj.get(currentNode).add(condM[4]);
      } else {
        ifStack.push({node: ifNode, active: ifNode.thenStmts, sawElse: false});
      }
      continue;
    }
    if (/^->\s*/.test(raw)) {
      const m = raw.match(/^->\s*([A-Za-z_][A-Za-z0-9_.]*)$/);
      if (!m) errors.push(`${file}:${i + 1}: unsupported divert syntax '${raw}'`);
      else {
        currentStmts().push({type: 'divert', target: m[1]});
        if (m[1] !== 'END' && m[1] !== 'DONE') adj.get(currentNode).add(m[1]);
      }
      continue;
    }
    if (/^[+*]\s*\[/.test(raw)) {
      const cm = raw.match(/^[+*]\s*\[(.*?)\s+#line:([a-z0-9]+(?:\.[a-z0-9_]+)+)\s*\]$/);
      if (!cm) errors.push(`${file}:${i + 1}: choice missing valid inline #line:<id> inside brackets`);
      else if (extracted.has(cm[2])) errors.push(`${file}:${i + 1}: duplicate line id '${cm[2]}'`);
      else {
        let choiceTarget = null;
        for (let j = i + 1; j < lines.length; j++) {
          const nextRaw = lines[j].trim();
          if (!nextRaw) continue;
          const dm = nextRaw.match(/^->\s*([A-Za-z_][A-Za-z0-9_.]*)$/);
          if (dm) {
            choiceTarget = dm[1];
            skipLineIdx.add(j);
            if (dm[1] !== 'END' && dm[1] !== 'DONE') adj.get(currentNode).add(dm[1]);
          }
          break;
        }
        extracted.set(cm[2], {text: cm[1].trim(), speaker: null, isChoice: true, events: [], choiceTarget, knot: currentNode});
        currentStmts().push({type: 'choice', text: cm[1].trim(), lineId: cm[2], target: choiceTarget});
      }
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
        const sp = tag.slice('speaker:'.length).trim();
        if (speaker !== null) errors.push(`${file}:${i + 1}: duplicate #speaker tag on same line ('${speaker}' and '${sp}')`);
        speaker = sp;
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
    else {
      extracted.set(lineId, {text, speaker, isChoice: false, events, knot: currentNode});
      currentStmts().push({type: 'line', text, speaker, lineId, events});
    }
  }

  if (ifStack.length > 0) {
    errors.push(`${file}: unclosed conditional '{' at end of file`);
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

  return {extracted, declaredVars, sourceModel: {varDefaults, knots: knotStmts}};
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
  if (!Array.isArray(doc.steps) || doc.steps.length === 0) {
    errors.push(`${file}: cutscene must have a non-empty steps array`);
  }
  let autoMs = 0;
  for (let i = 0; i < (Array.isArray(doc.steps) ? doc.steps.length : 0); i++) {
    const s = doc.steps[i];
    if (!s || typeof s !== 'object' || Array.isArray(s) || typeof s.type !== 'string') {
      errors.push(`${file}: step ${i} must be an object with string type`);
      continue;
    }
    if (s.type === 'film') { errors.push(`${file}: executable film step forbidden`); continue; }
    if (Object.hasOwn(AUTO_LIMITS, s.type)) {
      const {min, max} = AUTO_LIMITS[s.type];
      if (typeof s.ms !== 'number' || !Number.isFinite(s.ms) || s.ms < min || s.ms > max) {
        errors.push(`${file}: step ${i} (${s.type}) invalid ms ${s.ms}`);
      } else autoMs += s.ms;
      if (s.type === 'camera' && !markers.has(s.target)) errors.push(`${file}: unknown marker '${s.target}'`);
      if (s.type === 'walk' && (!markers.has(s.to) || !speakers.has(s.actor))) errors.push(`${file}: invalid walk step ${i}`);
      if (s.type === 'react' && (!speakers.has(s.actor) || typeof s.pose !== 'string' || !s.pose.trim())) {
        errors.push(`${file}: invalid react step ${i} (requires valid actor and non-empty pose)`);
      }
    } else if (s.type === 'sound') {
      if (s.ms !== 0 || typeof s.cue !== 'string' || !s.cue.trim()) errors.push(`${file}: invalid sound step ${i}`);
    } else if (s.type === 'line') {
      if (!speakers.has(s.speaker)) errors.push(`${file}: unknown speaker '${s.speaker}'`);
      if (!LINE_ID_RE.test(s.line ?? '') || typeof s.text !== 'string' || !s.text.trim()) errors.push(`${file}: invalid line step ${i}`);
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
    const {extracted, declaredVars, sourceModel} = checkInkStatic(file, src, speakers, errors);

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
    validateCompiledInkExact(file, extracted, compiledJson, speakers, errors, declaredVars, sourceModel);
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
