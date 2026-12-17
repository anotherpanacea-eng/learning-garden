// Wave 3 PR D2: unit & negative regression checks for Acts III-VI 10-stop Willowbank Ink dialogue & chapter-beat cutscenes.
import assert from 'node:assert/strict';
import {
  SPEC_682_SPEAKERS,
  checkActs36InkPack,
  checkInkStatic,
  validateCompiledInkExact,
  validateCutsceneExact,
  validateMarkersAgainstStops,
} from '../scripts/check-ink-pack-acts36.mjs';

const res = await checkActs36InkPack();
assert.equal(res.ok, true, `Acts III-VI Ink pack failed:\n${res.errors.join('\n')}`);
assert.equal(res.stops, 10, 'All 10 valley.json stops must be covered');
assert.equal(res.cutscenes, 4, 'All 4 Acts III-VI chapter-beat cutscenes must be present');
assert.ok(res.strings >= 60, `Expected >= 60 English strings, got ${res.strings}`);

const speakers = new Set(SPEC_682_SPEAKERS);

// Negative 1: swapped choice labels caught by exact associated record check.
{
  const expected = new Map([['c.1', 'First choice'], ['c.2', 'Second choice']]);
  const swapped = {inkVersion: 21, root: [['str', '^Second choice', '#', '^line:c.1', '/#', '/str', 'str', '^First choice', '#', '^line:c.2', '/#', '/str']]};
  const errs = [];
  validateCompiledInkExact('swapped.ink', expected, swapped, speakers, errs);
  assert.ok(errs.some(e => e.includes('swapped label')), 'Must catch swapped compiled choice labels');
}

// Negative 2: missing compiled speaker, unpaired line ID, and extra unreviewed text caught.
{
  const expected = new Map([['s.1', 'Hello']]);
  const noSpeaker = {inkVersion: 21, root: [['^Hello', '#', '^line:s.1', '/#']]};
  const errs1 = [];
  validateCompiledInkExact('nospeaker.ink', expected, noSpeaker, speakers, errs1);
  assert.ok(errs1.some(e => e.includes('missing valid speaker')), 'Must catch missing compiled speaker');

  const extraText = {inkVersion: 21, root: [['^Hello', '^ Unreviewed!', '#', '^speaker:pip', '/#', '#', '^line:s.1', '/#']]};
  const errs2 = [];
  validateCompiledInkExact('extra.ink', expected, extraText, speakers, errs2);
  assert.ok(errs2.some(e => e.includes('compiled text mismatch')), 'Must catch extra unreviewed compiled text');

  const unpaired = {inkVersion: 21, root: [['^Unpaired stray text']]};
  const errs3 = [];
  validateCompiledInkExact('unpaired.ink', new Map(), unpaired, speakers, errs3);
  assert.ok(errs3.some(e => e.includes('missing valid line id')), 'Must catch unpaired compiled text');
}

// Negative 3: standalone unauthorized source speaker/event tags & comment-only VAR reference caught.
{
  const badSrc = `VAR act_3_started = false
// { act_3_started: fake comment }
-> start
=== start ===
#speaker:hollis #event:secret.admin
Hello. #speaker:pip #line:s.ok
-> END
`;
  const errs = [];
  checkInkStatic('bad-src.ink', badSrc, speakers, errs);
  assert.ok(errs.some(e => e.includes("unknown #speaker 'hollis'")), 'Must catch standalone unauthorized source speaker');
  assert.ok(errs.some(e => e.includes("disallowed event 'secret.admin'")), 'Must catch standalone unauthorized source event');
  assert.ok(errs.some(e => e.includes("declared VAR 'act_3_started' is never consulted")), 'Must catch comment-only VAR reference');
}

// Negative 4: full 5-field metadata drift (wrong authorized speaker, undeclared event, swapped choice/speech, orphan #line tag).
{
  const expRec = new Map([['a36.farm.act3_before', {text: 'Rest here.', speaker: 'pip', isChoice: false, events: []}]]);
  const e1 = [];
  validateCompiledInkExact('ws.ink', expRec, {inkVersion: 21, root: [['^Rest here.', '#', '^speaker:dot', '/#', '#', '^line:a36.farm.act3_before', '/#']]}, speakers, e1);
  assert.ok(e1.some(e => e.includes('compiled speaker mismatch')), 'Must reject wrong authorized speaker');

  const e2 = [];
  validateCompiledInkExact('ev.ink', expRec, {inkVersion: 21, root: [['^Rest here.', '#', '^speaker:pip', '/#', '#', '^line:a36.farm.act3_before', '/#', '#', '^event:open.barn_request', '/#']]}, speakers, e2);
  assert.ok(e2.some(e => e.includes('compiled events mismatch')), 'Must reject undeclared compiled event');

  const expChoice = new Map([['a36.farm.choice.pack', {text: 'Pack seedlings.', speaker: null, isChoice: true, events: []}]]);
  const e3 = [];
  validateCompiledInkExact('kind.ink', expChoice, {inkVersion: 21, root: [['^Pack seedlings.', '#', '^speaker:pip', '/#', '#', '^line:a36.farm.choice.pack', '/#']]}, speakers, e3);
  assert.ok(e3.some(e => e.includes('compiled kind mismatch')), 'Must reject swapped choice/speech kind');

  const e4 = [];
  validateCompiledInkExact('orphan.ink', expRec, {inkVersion: 21, root: [['#', '^line:a36.orphan', '/#', '^Rest here.', '#', '^speaker:pip', '/#', '#', '^line:a36.farm.act3_before', '/#']]}, speakers, e4);
  assert.ok(e4.some(e => e.includes('orphan #line tag')), 'Must reject orphan compiled line tag');

  const e5 = [];
  validateCompiledInkExact('orphan-ev.ink', expRec, {inkVersion: 21, root: [['#', '^event:open.barn_request', '/#', '^Rest here.', '#', '^speaker:pip', '/#', '#', '^line:a36.farm.act3_before', '/#']]}, speakers, e5);
  assert.ok(e5.some(e => e.includes('orphan #event tag')), 'Must reject orphan compiled event tag');

  const e6 = [];
  checkInkStatic('standalone-line.ink', '-> start\n=== start ===\n#line:a36.orphan_src\nRest here. #speaker:pip #line:a36.ok\n-> END\n', speakers, e6);
  assert.ok(e6.some(e => e.includes('standalone #line tag')), 'Must reject standalone source #line tag without text');

  const e7 = [];
  checkInkStatic('inline-loop.ink', 'VAR act_3_started = false\n-> start\n=== start ===\n{ act_3_started == false: -> start }\nRest. #speaker:pip #line:a36.l1\n-> END\n', speakers, e7);
  assert.ok(e7.some(e => e.includes('cyclic divert')), 'Must catch inline conditional divert cycle');

  const e8 = [];
  checkInkStatic('standalone-ev-dup.ink', '-> start\n=== start ===\n#event:open.barn_request\nRest. #speaker:pip #line:a36.first #line:a36.second\n-> END\n', speakers, e8);
  assert.ok(e8.some(e => e.includes('standalone #event tag')), 'Must reject standalone authorized source #event tag');
  assert.ok(e8.some(e => e.includes('duplicate #line tag')), 'Must reject duplicate #line tags on the same source line');

  const e9 = [];
  checkInkStatic('paren-divert.ink', '-> start\n=== start ===\n-> start()\nRest. #speaker:pip #line:a36.p1\n-> END\n', speakers, e9);
  assert.ok(e9.some(e => e.includes('unsupported divert syntax')), 'Must reject parenthesized divert -> start()');

  const e10 = [];
  validateCompiledInkExact('compiled-cycle.ink', new Map(), {inkVersion: 21, root: [['ev', '->'], {start: [{'->': 'start'}]}]}, speakers, e10);
  assert.ok(e10.some(e => e.includes('compiled cyclic divert')), 'Must catch cyclic divert in compiled JSON directly');

  // Conditional branch container (`b`) divert back to enclosing knot caught on real compiled cafe.ink.json!
  const {readFileSync} = await import('node:fs');
  const {fileURLToPath} = await import('node:url');
  const cafeMut = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  // Redirect the conditional `b` branch inside `start` back to `start`.
  function redirectFirstAct3(node) {
    if (Array.isArray(node)) { for (const x of node) if (redirectFirstAct3(x)) return true; return false; }
    if (node && typeof node === 'object') {
      if (node['->'] === 'act_3') { node['->'] = 'start'; return true; }
      for (const v of Object.values(node)) if (redirectFirstAct3(v)) return true;
    }
    return false;
  }
  assert.equal(redirectFirstAct3(cafeMut.root[2].start), true);
  const e11 = [];
  validateCompiledInkExact('cafe-branch-cycle.ink', new Map(), cafeMut, speakers, e11);
  assert.ok(e11.some(e => e.includes('compiled cyclic divert')), 'Must catch compiled cycle inside conditional b container');

  // Relative self-loop `{"->": ".^"}` (what inkjs compiles `-> door_note` inside `door_note` to!).
  const cafeSelf = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  const dn = cafeSelf.root[2].door_note;
  const endIdx = dn.indexOf('end');
  assert.ok(endIdx >= 0);
  dn[endIdx] = {'->': '.^'};
  const e12 = [];
  validateCompiledInkExact('cafe-relative-self.ink', new Map(), cafeSelf, speakers, e12);
  assert.ok(e12.some(e => e.includes('compiled cyclic divert')), 'Must catch compiled relative .^ self-loop');

  // Absolute numeric target `door_note.0` loop AND relative `.^.^.b` branch self-loop!
  const cafeNum = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  cafeNum.root[2].door_note[cafeNum.root[2].door_note.indexOf('end')] = {'->': 'door_note.0'};
  const e13 = [];
  validateCompiledInkExact('cafe-num-loop.ink', new Map(), cafeNum, speakers, e13);
  assert.ok(e13.some(e => e.includes('compiled cyclic divert')), 'Must catch compiled absolute numeric target door_note.0 loop');

  const cafeBranchSelf = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  const bArr = cafeBranchSelf.root[2].act_4[8][1].b;
  const bIdx = bArr.findIndex(x => x && x['->'] === 'act_4.9');
  assert.ok(bIdx >= 0);
  bArr[bIdx] = {'->': '.^.^.b'};
  const e14 = [];
  validateCompiledInkExact('cafe-branch-self.ink', new Map(), cafeBranchSelf, speakers, e14);
  assert.ok(e14.some(e => e.includes('compiled cyclic divert')), 'Must catch compiled relative .^.^.b branch self-loop');

  // Global decl loop AND nested child-container fallthrough loop!
  const cafeGlob = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  const gd = cafeGlob.root[2]['global decl'];
  gd[gd.indexOf('end')] = {'->': `.^.${gd.indexOf('end')}`};
  const e15 = [];
  validateCompiledInkExact('cafe-global-loop.ink', new Map(), cafeGlob, speakers, e15);
  assert.ok(e15.some(e => e.includes('compiled cyclic divert')), 'Must catch loop inside global decl');

  const cafeFall = JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  cafeFall.root[2].door_note.splice(8, 1, ['nop', null], {'->': 'door_note.8'});
  const e16 = [];
  validateCompiledInkExact('cafe-fallthrough-loop.ink', new Map(), cafeFall, speakers, e16);
  assert.ok(e16.some(e => e.includes('compiled cyclic divert')), 'Must catch nested container fallthrough loop');

  // Deep multi-level nested exit loop, aliased '#n' container loop, out-of-bounds target, missing choice, tunnel & function calls!
  const loadCafe = () => JSON.parse(readFileSync(fileURLToPath(new URL('../dist/world/content/dialogue/acts36/cafe.ink.json', import.meta.url)), 'utf8'));
  const deepMut = loadCafe();
  deepMut.root[2].door_note.splice(8, 1, [['nop', null], null], {'->': 'door_note.8.0'});
  const e17 = [];
  validateCompiledInkExact('cafe-deep.ink', new Map(), deepMut, speakers, e17);
  assert.ok(e17.some(e => e.includes('compiled cyclic divert')), 'Must catch multi-level nested container fallthrough loop');

  const aliasMut = loadCafe();
  aliasMut.root[2].door_note.splice(8, 1, ['nop', {'#n': 'inner'}], {'->': 'door_note.8'});
  const e18 = [];
  validateCompiledInkExact('cafe-alias.ink', new Map(), aliasMut, speakers, e18);
  assert.ok(e18.some(e => e.includes('compiled cyclic divert')), 'Must catch aliased #n container fallthrough loop');

  const oobMut = loadCafe();
  oobMut.root[2].door_note[8] = {'->': 'door_note.999'};
  const e19 = [];
  validateCompiledInkExact('cafe-oob.ink', new Map(), oobMut, speakers, e19);
  assert.ok(e19.some(e => e.includes('out-of-bounds')), 'Must reject out-of-bounds compiled divert target');

  const badChoiceMut = loadCafe();
  badChoiceMut.root[2].door_note[8] = {'*': 'missing_target'};
  const e20 = [];
  validateCompiledInkExact('cafe-badchoice.ink', new Map(), badChoiceMut, speakers, e20);
  assert.ok(e20.some(e => e.includes('unresolved compiled choice target')), 'Must reject unresolved compiled choice target');

  const tunnelMut = loadCafe();
  tunnelMut.root[2].door_note[8] = {'->t->': 'door_note.8'};
  const e21 = [];
  validateCompiledInkExact('cafe-tunnel.ink', new Map(), tunnelMut, speakers, e21);
  assert.ok(e21.some(e => e.includes('unsupported compiled instruction')), 'Must reject compiled tunnel divert');

  const funcMut = loadCafe();
  funcMut.root[2].door_note[8] = {'f()': 'door_note.8'};
  const e22 = [];
  validateCompiledInkExact('cafe-func.ink', new Map(), funcMut, speakers, e22);
  assert.ok(e22.some(e => e.includes('unsupported compiled instruction')), 'Must reject compiled function call');

  // Non-string divert/choice targets, ~ret function return, and VAR= reassignment outside global decl!
  const nonStrDiv = loadCafe();
  nonStrDiv.root[2].door_note[8] = {'->': ['door_note.8']};
  const e23 = [];
  validateCompiledInkExact('cafe-nonstr-div.ink', new Map(), nonStrDiv, speakers, e23);
  assert.ok(e23.some(e => e.includes('non-string')), 'Must reject non-string compiled divert target');

  const nullChoice = loadCafe();
  nullChoice.root[2].door_note[8] = {'*': null, flg: 4};
  const e24 = [];
  validateCompiledInkExact('cafe-null-choice.ink', new Map(), nullChoice, speakers, e24);
  assert.ok(e24.some(e => e.includes('non-string')), 'Must reject null compiled choice target');

  const retMut = loadCafe();
  retMut.root[2].door_note[8] = '~ret';
  const e25 = [];
  validateCompiledInkExact('cafe-ret.ink', new Map(), retMut, speakers, e25);
  assert.ok(e25.some(e => e.includes('~ret')), 'Must reject compiled ~ret return');

  const varMut = loadCafe();
  varMut.root[2].start.unshift('ev', true, {'VAR=': 'act_6_ended', re: true}, '/ev');
  const e26 = [];
  validateCompiledInkExact('cafe-varmut.ink', new Map(), varMut, speakers, e26);
  assert.ok(e26.some(e => e.includes('unsupported compiled instruction') || e.includes('outside global decl')), 'Must reject compiled VAR= assignment outside global decl');

  // Strict allowlist regressions: temp= reassignment, object-form '#' tag, and combined -> + * instruction!
  const tempMut = loadCafe();
  tempMut.root[2].start.unshift('ev', true, '/ev', {'temp=': 'act_6_ended', re: true});
  const e27 = [];
  validateCompiledInkExact('cafe-temp.ink', new Map(), tempMut, speakers, e27);
  assert.ok(e27.some(e => e.includes('unsupported compiled instruction')), 'Must reject compiled temp= reassignment');

  const objTagMut = loadCafe();
  objTagMut.root[2].start.unshift({'#': 'event:secret.admin'});
  const e28 = [];
  validateCompiledInkExact('cafe-objtag.ink', new Map(), objTagMut, speakers, e28);
  assert.ok(e28.some(e => e.includes('unsupported compiled instruction')), 'Must reject compiled object-form # tag');

  const hybridMut = loadCafe();
  hybridMut.root[2].start.unshift({'->': 'act_6', '*': null});
  const e29 = [];
  validateCompiledInkExact('cafe-hybrid.ink', new Map(), hybridMut, speakers, e29);
  assert.ok(e29.some(e => e.includes('unsupported compiled instruction')), 'Must reject combined -> and * object');

  // Pass 14 regressions: disallowed 'out' opcode / bare {42}, divert into global decl, and undeclared VAR? read!
  const outOpMut = loadCafe();
  outOpMut.root[2].act_3.unshift('ev', 42, 'out', '/ev');
  const e30 = [];
  validateCompiledInkExact('cafe-out.ink', new Map(), outOpMut, speakers, e30);
  assert.ok(e30.some(e => e.includes("disallowed compiled opcode 'out'")), 'Must reject compiled out opcode');

  const e30s = [];
  checkInkStatic('bare-expr.ink', '-> start\n=== start ===\n{42}\nRest. #speaker:pip #line:a36.be1\n-> END\n', speakers, e30s);
  assert.ok(e30s.some(e => e.includes('unsupported conditional or inline expression')), 'Must reject bare {42} inline expression output');

  // Pass 15 regressions: tagged inline expression `{42} #event:secret.admin`, spoofed '#n: global decl' alias, and missing compiled global decl VAR=!
  const e33 = [];
  checkInkStatic('tagged-expr.ink', '-> start\n=== start ===\n{42} #event:secret.admin\nRest. #speaker:pip #line:a36.te1\n-> END\n', speakers, e33);
  assert.ok(e33.some(e => e.includes('tags are disallowed on conditional')), 'Must reject tagged inline expression {42} #event:secret.admin');

  const spoofGd = loadCafe();
  spoofGd.root.unshift(['ev', false, {'VAR=': 'act_6_ended'}, '/ev', {'#n': 'global decl'}]);
  const e34 = [];
  validateCompiledInkExact('cafe-spoof-gd.ink', new Map(), spoofGd, speakers, e34);
  assert.ok(e34.some(e => e.includes("alias '#n: global decl'") || e.includes('outside global decl')), 'Must reject spoofed #n: global decl container alias');

  const missingGd = loadCafe();
  missingGd.root[2]['global decl'] = missingGd.root[2]['global decl'].filter(x => !(x && typeof x === 'object' && x['VAR='] === 'act_6_ended'));
  const e35 = [];
  validateCompiledInkExact('cafe-missing-gd.ink', new Map(), missingGd, speakers, e35, new Set(['act_3_started', 'act_4_started', 'act_5_started', 'act_6_started', 'act_6_ended']));
  assert.ok(e35.some(e => e.includes("source VAR 'act_6_ended' missing from compiled global decl")), 'Must reject missing compiled global decl VAR=');

  const gdDivert = loadCafe();
  gdDivert.root[0][0] = {'->': 'global decl'};
  const e31 = [];
  validateCompiledInkExact('cafe-gd.ink', new Map(), gdDivert, speakers, e31);
  assert.ok(e31.some(e => e.includes("divert into 'global decl'")), 'Must reject divert into global decl');

  const badVarRead = loadCafe();
  badVarRead.root[2].start.unshift('ev', {'VAR?': 'undeclared'}, '/ev');
  const e32 = [];
  validateCompiledInkExact('cafe-badvar.ink', new Map(), badVarRead, speakers, e32, new Set(['act_3_started']));
  assert.ok(e32.some(e => e.includes("undeclared or disallowed compiled variable read")), 'Must reject undeclared VAR? read');

  // Pass 16 regressions: '#n' alias on real global decl (divert into global decl via alias),
  // dead/early-ended global decl ('end' prepended before VAR=), and redirected compiled choice routing (c-0 -> meeting_note)!
  const aliasGd = loadCafe();
  aliasGd.root[2]['global decl'][aliasGd.root[2]['global decl'].length - 1] = {'#n': 'meeting_note'};
  aliasGd.root[0][0] = {'->': 'meeting_note'};
  const e36 = [];
  validateCompiledInkExact('cafe-alias-gd.ink', new Map(), aliasGd, speakers, e36);
  assert.ok(
    e36.some(e => e.includes("'global decl' must not carry '#n' alias") || e.includes('conflicting container') || e.includes("divert into 'global decl'")),
    `Must reject global decl #n alias overwrite, got ${e36}`,
  );

  const earlyEndGd = loadCafe();
  earlyEndGd.root[2]['global decl'].unshift('end');
  const e37 = [];
  validateCompiledInkExact('cafe-earlyend-gd.ink', new Map(), earlyEndGd, speakers, e37, new Set(['act_4_started', 'act_4_plan', 'act_5_started', 'act_5_kept', 'act_6_ended']));
  assert.ok(e37.some(e => e.includes("missing from compiled global decl")), `Must reject early-ended global decl, got ${e37}`);

  const rerouteChoice = loadCafe();
  rerouteChoice.root[2].act_3[0][rerouteChoice.root[2].act_3[0].length - 1]['c-0'][1]['->'] = 'meeting_note';
  const cafeSrc = readFileSync(new URL('../content/world/dialogue/acts36/cafe.ink', import.meta.url), 'utf8');
  const staticErrs = [];
  const {extracted: cafeExtracted, declaredVars: cafeVars, sourceModel: cafeModel} = checkInkStatic('cafe.ink', cafeSrc, speakers, staticErrs);
  assert.deepEqual(staticErrs, []);
  const e38 = [];
  validateCompiledInkExact('cafe-reroute.ink', cafeExtracted, rerouteChoice, speakers, e38, cafeVars, cafeModel);
  assert.ok(e38.some(e => e.includes("routes to 'meeting_note' instead of expected 'door_note'")), `Must reject redirected choice c-0 -> meeting_note, got ${e38}`);

  // Pass 17 regressions: numeric alias self-loop, global decl divert / nested-array skip, swapped knot arrays, and choice flg=12!
  const numAlias = loadCafe();
  numAlias.root[2].door_note.splice(8, 1, {'->': 'door_note.8'}, ['end', {'#n': '8'}]);
  const e39 = [];
  validateCompiledInkExact('cafe-numalias.ink', cafeExtracted, numAlias, speakers, e39, cafeVars, cafeModel);
  assert.ok(e39.some(e => e.includes('numeric container alias') || e.includes('compiled cyclic divert')), `Must reject numeric alias self-loop, got ${e39}`);

  const gdDivertSkip = loadCafe();
  gdDivertSkip.root[2]['global decl'].unshift({'->': 'global decl.17'});
  const e40 = [];
  validateCompiledInkExact('cafe-gd-divert.ink', cafeExtracted, gdDivertSkip, speakers, e40, cafeVars, cafeModel);
  assert.ok(e40.some(e => e.includes("compiled 'global decl' must follow exact balanced")), `Must reject divert inside global decl, got ${e40}`);

  const gdNestedSkip = loadCafe();
  gdNestedSkip.root[2]['global decl'].unshift(['end', null]);
  const e41 = [];
  validateCompiledInkExact('cafe-gd-nested.ink', cafeExtracted, gdNestedSkip, speakers, e41, cafeVars, cafeModel);
  assert.ok(e41.some(e => e.includes("compiled 'global decl' must follow exact balanced")), `Must reject nested array inside global decl, got ${e41}`);

  const swapKnots = loadCafe();
  const tmpDoor = swapKnots.root[2].door_note;
  swapKnots.root[2].door_note = swapKnots.root[2].meeting_note;
  swapKnots.root[2].meeting_note = tmpDoor;
  const e42 = [];
  validateCompiledInkExact('cafe-swapknots.ink', cafeExtracted, swapKnots, speakers, e42, cafeVars, cafeModel);
  assert.ok(e42.some(e => e.includes("lives in knot 'meeting_note' instead of expected 'door_note'")), `Must reject swapped door_note/meeting_note arrays, got ${e42}`);

  const hideChoice = loadCafe();
  const starEntry = hideChoice.root[2].act_3[0].find(x => x && typeof x === 'object' && x['*'] === '.^.c-0');
  starEntry.flg = 12;
  const e43 = [];
  validateCompiledInkExact('cafe-flg12.ink', cafeExtracted, hideChoice, speakers, e43, cafeVars, cafeModel);
  assert.ok(e43.some(e => e.includes('unexpected flg=12')), `Must reject choice flg=12, got ${e43}`);

  // Pass 18 regressions: signed numeric alias (+8), missing 'ev' in global decl, early 'end' hiding choices, and start VAR? condition swap!
  const signedAlias = loadCafe();
  signedAlias.root[2].door_note.splice(8, 1, {'->': 'door_note.+8'}, ['end', {'#n': '+8'}]);
  const e44 = [];
  validateCompiledInkExact('cafe-signedalias.ink', cafeExtracted, signedAlias, speakers, e44, cafeVars, cafeModel);
  assert.ok(e44.some(e => e.includes("numeric container alias '#n: +8'") || e.includes('compiled cyclic divert')), `Must reject signed numeric alias +8, got ${e44}`);

  const missingEvGd = loadCafe();
  missingEvGd.root[2]['global decl'].shift();
  const e45 = [];
  validateCompiledInkExact('cafe-missingev.ink', cafeExtracted, missingEvGd, speakers, e45, cafeVars, cafeModel);
  assert.ok(e45.some(e => e.includes("compiled 'global decl' must follow exact balanced")), `Must reject global decl missing initial ev, got ${e45}`);

  const earlyEndChoice = loadCafe();
  const evIdx = earlyEndChoice.root[2].act_3[0].indexOf('ev');
  earlyEndChoice.root[2].act_3[0].splice(evIdx, 0, 'end');
  const e46 = [];
  validateCompiledInkExact('cafe-earlychoiceend.ink', cafeExtracted, earlyEndChoice, speakers, e46, cafeVars, cafeModel);
  assert.ok(e46.some(e => e.includes('compiled control-flow/output diverged from source')), `Must catch end inserted before choices, got ${e46}`);

  const wrongCondVar = loadCafe();
  wrongCondVar.root[2].start[1]['VAR?'] = 'act_4_started';
  const e47 = [];
  validateCompiledInkExact('cafe-wrongcond.ink', cafeExtracted, wrongCondVar, speakers, e47, cafeVars, cafeModel);
  assert.ok(e47.some(e => e.includes('compiled control-flow/output diverged from source')), `Must catch swapped start VAR? condition, got ${e47}`);

  // Pass 19 regressions: missing null container terminator (door_note & global decl), missing 'ev' before choice 'str',
  // and string-domain enumeration catching act_4_plan == "wall" divergence against stale compiled JSON!
  const noTailDoor = loadCafe();
  noTailDoor.root[2].door_note.pop();
  const e48 = [];
  validateCompiledInkExact('cafe-notail-door.ink', cafeExtracted, noTailDoor, speakers, e48, cafeVars, cafeModel);
  assert.ok(e48.some(e => e.includes('missing Ink metadata tail')), `Must reject door_note missing null tail, got ${e48}`);

  const noTailGd = loadCafe();
  noTailGd.root[2]['global decl'].pop();
  const e49 = [];
  validateCompiledInkExact('cafe-notail-gd.ink', cafeExtracted, noTailGd, speakers, e49, cafeVars, cafeModel);
  assert.ok(e49.some(e => e.includes('missing Ink metadata tail')), `Must reject global decl missing null tail, got ${e49}`);

  const noChoiceEv = loadCafe();
  const firstChoiceEvIdx = noChoiceEv.root[2].act_3[0].indexOf('ev');
  noChoiceEv.root[2].act_3[0].splice(firstChoiceEvIdx, 1);
  const e50 = [];
  validateCompiledInkExact('cafe-nochoiceev.ink', cafeExtracted, noChoiceEv, speakers, e50, cafeVars, cafeModel);
  assert.ok(e50.some(e => e.includes("expected to be in eval mode before 'str'")), `Must reject choice label missing ev before str, got ${e50}`);

  const ribbonJson = JSON.parse(readFileSync(new URL('../dist/world/content/dialogue/acts36/ribbon.ink.json', import.meta.url), 'utf8'));
  const ribbonSrc = readFileSync(new URL('../content/world/dialogue/acts36/ribbon.ink', import.meta.url), 'utf8');
  const staleRibbonSrc = ribbonSrc.replace('=== act_4 ===\n', '=== act_4 ===\n{ act_4_plan == "wall": -> END }\n');
  const rStaticErrs = [];
  const {extracted: rExt, declaredVars: rVars, sourceModel: rModel} = checkInkStatic('ribbon.ink', staleRibbonSrc, speakers, rStaticErrs);
  assert.deepEqual(rStaticErrs, []);
  const e51 = [];
  validateCompiledInkExact('ribbon-stale-wall.ink', rExt, ribbonJson, speakers, e51, rVars, rModel);
  assert.ok(e51.some(e => e.includes('compiled control-flow/output diverged from source')), `Must catch act_4_plan == "wall" divergence, got ${e51}`);

  // Pass 20 regressions: invalid VAR? metadata tail, malformed relative path '.^..c-0', valid non-empty string literal comparison ("wall"),
  // unclosed conditional brace, and undeclared variable reference in conditional!
  const badMetaTail = loadCafe();
  badMetaTail.root[2].door_note[badMetaTail.root[2].door_note.length - 1] = {'VAR?': 'act_3_started'};
  const e52 = [];
  validateCompiledInkExact('cafe-badtail.ink', cafeExtracted, badMetaTail, speakers, e52, cafeVars, cafeModel);
  assert.ok(e52.some(e => e.includes('missing Ink metadata tail')), `Must reject VAR? object as container metadata tail, got ${e52}`);

  const emptyPathSeg = loadCafe();
  const c0Star = emptyPathSeg.root[2].act_3[0].find(x => x && typeof x === 'object' && x['*'] === '.^.c-0');
  c0Star['*'] = '.^..c-0';
  const e53 = [];
  validateCompiledInkExact('cafe-emptyseg.ink', cafeExtracted, emptyPathSeg, speakers, e53, cafeVars, cafeModel);
  assert.ok(e53.some(e => e.includes("unresolved compiled choice target '.^..c-0'")), `Must reject empty path segment '.^..c-0', got ${e53}`);

  const wallCmpJson = loadCafe();
  const act4Arr = wallCmpJson.root[2].act_4;
  act4Arr[act4Arr.indexOf('^')] = '^wall';
  act4Arr[act4Arr.indexOf('!=')] = '==';
  const wallCmpSrc = cafeSrc.replace('act_4_plan != ""', 'act_4_plan == "wall"');
  const wStaticErrs = [];
  const {extracted: wExt, declaredVars: wVars, sourceModel: wModel} = checkInkStatic('cafe-wall.ink', wallCmpSrc, speakers, wStaticErrs);
  assert.deepEqual(wStaticErrs, []);
  const e54 = [];
  validateCompiledInkExact('cafe-wall.ink', wExt, wallCmpJson, speakers, e54, wVars, wModel);
  assert.deepEqual(e54, [], `Valid string comparison act_4_plan == "wall" must pass cleanly, got ${e54}`);

  const unclosedBraceSrc = cafeSrc.replace('}\n-> END', '\n-> END');
  const e55 = [];
  checkInkStatic('cafe-unclosed.ink', unclosedBraceSrc, speakers, e55);
  assert.ok(e55.some(e => e.includes("unclosed conditional '{'")), `Must reject unclosed conditional brace, got ${e55}`);

  const undeclVarSrc = cafeSrc.replace('=== act_3 ===\n', '=== act_3 ===\n{ act_3_startedd: -> END }\n');
  const e56 = [];
  checkInkStatic('cafe-undecl.ink', undeclVarSrc, speakers, e56);
  assert.ok(e56.some(e => e.includes("undeclared variable 'act_3_startedd'")), `Must reject undeclared conditional variable, got ${e56}`);

  // Pass 21 regressions: invalid intermediate path '.^.missing.^.c-0', nested 'listDefs' container bypass,
  // malformed/duplicate VAR declarations, and empty cutscene steps / missing react.pose!
  const badMidPath = loadCafe();
  const c0StarMid = badMidPath.root[2].act_3[0].find(x => x && typeof x === 'object' && x['*'] === '.^.c-0');
  c0StarMid['*'] = '.^.missing.^.c-0';
  const e57 = [];
  validateCompiledInkExact('cafe-badmid.ink', cafeExtracted, badMidPath, speakers, e57, cafeVars, cafeModel);
  assert.ok(e57.some(e => e.includes("unresolved compiled choice target '.^.missing.^.c-0'")), `Must reject invalid intermediate path '.^.missing.^.c-0', got ${e57}`);

  const nestedListDefs = loadCafe();
  nestedListDefs.root[2].listDefs = ['nonsense', null];
  const e58 = [];
  validateCompiledInkExact('cafe-listdefs.ink', cafeExtracted, nestedListDefs, speakers, e58, cafeVars, cafeModel);
  assert.ok(e58.some(e => e.includes("disallowed compiled opcode 'nonsense'")), `Must validate nested listDefs container, got ${e58}`);

  const badVarInit = cafeSrc.replace('VAR act_4_started = false', 'VAR act_4_started = flase');
  const e59 = [];
  checkInkStatic('cafe-flase.ink', badVarInit, speakers, e59);
  assert.ok(e59.some(e => e.includes("unsupported VAR initializer 'flase'")), `Must reject malformed VAR initializer 'flase', got ${e59}`);

  const dupVarSrc = 'VAR act_4_started = false\n' + cafeSrc;
  const e60 = [];
  checkInkStatic('cafe-dupvar.ink', dupVarSrc, speakers, e60);
  assert.ok(e60.some(e => e.includes("duplicate VAR declaration 'act_4_started'")), `Must reject duplicate VAR declaration, got ${e60}`);

  const e61 = [];
  validateCutsceneExact('empty.json', {id: 'empty-scene', skippable: true, maxDurationMs: 5000}, new Set(), speakers, {}, new Set(), e61);
  assert.ok(e61.some(e => e.includes('non-empty steps array')), `Must reject cutscene missing steps, got ${e61}`);

  const e62 = [];
  validateCutsceneExact('nopose.json', {id: 'no-pose', skippable: true, maxDurationMs: 5000, steps: [{type: 'react', actor: 'pip', ms: 500}]}, new Set(), speakers, {}, new Set(), e62);
  assert.ok(e62.some(e => e.includes('invalid react step')), `Must reject react step missing pose, got ${e62}`);

  // Pass 22 regressions: duplicate source knot, non-tail null instruction in compiled container,
  // array step.type ({type:['react']}), and whitespace-only cutscene line text!
  const dupKnotSrc = cafeSrc + '\n=== act_4 ===\n-> END\n';
  const e63 = [];
  checkInkStatic('cafe-dupknot.ink', dupKnotSrc, speakers, e63);
  assert.ok(e63.some(e => e.includes("duplicate knot declaration 'act_4'")), `Must reject duplicate knot declaration, got ${e63}`);

  const nonTailNull = loadCafe();
  nonTailNull.root[2].door_note.splice(nonTailNull.root[2].door_note.length - 1, 0, null);
  const e64 = [];
  validateCompiledInkExact('cafe-nullinstr.ink', cafeExtracted, nonTailNull, speakers, e64, cafeVars, cafeModel);
  assert.ok(e64.some(e => e.includes('disallowed non-tail null')), `Must reject non-tail null instruction, got ${e64}`);

  const e65 = [];
  validateCutsceneExact('arrtype.json', {id: 'arr-type', skippable: true, maxDurationMs: 5000, steps: [{type: ['react'], ms: 800}]}, new Set(), speakers, {}, new Set(), e65);
  assert.ok(e65.some(e => e.includes('object with string type')), `Must reject array step.type, got ${e65}`);

  const e66 = [];
  validateCutsceneExact('blankline.json', {id: 'blank-line', skippable: true, maxDurationMs: 5000, steps: [{type: 'line', speaker: 'pip', line: 'a36.blank.1', text: '   '}]}, new Set(), speakers, {'a36.blank.1': '   '}, new Set(), e66);
  assert.ok(e66.some(e => e.includes('invalid line step')), `Must reject whitespace-only cutscene line text, got ${e66}`);

  // Pass 23 regressions: mixed-type comparison (boolean == "false"), untagged extra compiled choice (flg: 10),
  // and duplicate authorized #speaker tags in both source and compiled JSON!
  const mixedTypeSrc = cafeSrc.replace('=== start ===\n', '=== start ===\n{ act_6_ended == "false": -> act_6 }\n');
  const e67 = [];
  checkInkStatic('cafe-mixedtype.ink', mixedTypeSrc, speakers, e67);
  assert.ok(e67.some(e => e.includes('incompatible comparison operand types')), `Must reject mixed-type boolean == string comparison, got ${e67}`);

  const extraChoice = loadCafe();
  extraChoice.root[2].act_3[0].splice(8, 0, {'*': '.^.c-0', flg: 10});
  const e68 = [];
  validateCompiledInkExact('cafe-extrachoice.ink', cafeExtracted, extraChoice, speakers, e68, cafeVars, cafeModel);
  assert.ok(
    e68.some(e => e.includes('disallowed flg=10') || e.includes('compiled choice instruction count')),
    `Must reject untagged extra compiled choice instruction flg=10, got ${e68}`,
  );

  const dupSpSrc = cafeSrc.replace('#speaker:ember #line:a36.cafe.act3_1', '#speaker:pip #speaker:ember #line:a36.cafe.act3_1');
  const e69 = [];
  checkInkStatic('cafe-dupspeaker.ink', dupSpSrc, speakers, e69);
  assert.ok(e69.some(e => e.includes('duplicate #speaker tag')), `Must reject duplicate #speaker tag in source, got ${e69}`);

  const dupSpJson = loadCafe();
  dupSpJson.root[2].act_3[0].splice(1, 0, '#', '^speaker:pip', '/#');
  const e70 = [];
  validateCompiledInkExact('cafe-dupspeaker-json.ink', cafeExtracted, dupSpJson, speakers, e70, cafeVars, cafeModel);
  assert.ok(e70.some(e => e.includes('duplicate #speaker tag')), `Must reject duplicate #speaker tag in compiled JSON, got ${e70}`);

  // Pass 24 regressions: orphan #speaker tag prepended before spoken text, invalid String && logical operand,
  // and relative choice target ending in an instruction index ('.^.c-0.1')!
  const prependSpJson = loadCafe();
  prependSpJson.root[2].act_3[0].unshift('#', '^speaker:pip', '/#');
  const e71 = [];
  validateCompiledInkExact('cafe-prependspeaker.ink', cafeExtracted, prependSpJson, speakers, e71, cafeVars, cafeModel);
  assert.ok(e71.some(e => e.includes('orphan #speaker tag') || e.includes('duplicate #speaker tag')), `Must reject prepended #speaker tag before text, got ${e71}`);

  const badLogicalJson = loadCafe();
  badLogicalJson.root[2].start.splice(2, 0, 'str', '^yes', '/str', '&&');
  const e72 = [];
  validateCompiledInkExact('cafe-badlogical.ink', cafeExtracted, badLogicalJson, speakers, e72, cafeVars, cafeModel);
  assert.ok(e72.some(e => e.includes('incompatible logical operand types')), `Must reject String && logical operand, got ${e72}`);

  const idxChoiceTarget = loadCafe();
  const c0StarIdx = idxChoiceTarget.root[2].act_3[0].find(x => x && typeof x === 'object' && x['*'] === '.^.c-0');
  c0StarIdx['*'] = '.^.c-0.1';
  const e73 = [];
  validateCompiledInkExact('cafe-choiceidx.ink', cafeExtracted, idxChoiceTarget, speakers, e73, cafeVars, cafeModel);
  assert.ok(e73.some(e => e.includes('must name a choice container, not an instruction index')), `Must reject choice target ending in instruction index .^.c-0.1, got ${e73}`);

  // Pass 25 regressions: embedded CR/LF inside compiled '^' text tokens (both suffix and standalone '^\n' token)!
  const nlSuffix = loadCafe();
  nlSuffix.root[2].act_3[0][0] += '\n';
  const e74 = [];
  validateCompiledInkExact('cafe-nlsuffix.ink', cafeExtracted, nlSuffix, speakers, e74, cafeVars, cafeModel);
  assert.ok(e74.some(e => e.includes('embedded newline')), `Must reject newline suffix inside compiled ^ token, got ${e74}`);

  const nlToken = loadCafe();
  nlToken.root[2].act_3[0].splice(1, 0, '^\n');
  const e75 = [];
  validateCompiledInkExact('cafe-nltoken.ink', cafeExtracted, nlToken, speakers, e75, cafeVars, cafeModel);
  assert.ok(e75.some(e => e.includes('embedded newline')), `Must reject standalone ^\\n token, got ${e75}`);
}

// Negative 5: duplicate cutscene ID & invalid marker stop caught.
{
  const errs = [];
  validateCutsceneExact('dup.json', {id: 'act-3-both-ways', skippable: true, maxDurationMs: 5000, steps: [{type: 'wait', ms: 500}]}, new Set(), speakers, {}, new Set(['act-3-both-ways']), errs);
  assert.ok(errs.some(e => e.includes('duplicate cutscene id')), 'Must catch duplicate cutscene ID');
  const mErrs = [];
  validateMarkersAgainstStops({markers: {Bad: {stop: 'bogus', dx: 0, dy: 0}}}, new Set(['farm']), mErrs);
  assert.ok(mErrs.some(e => e.includes('unknown valley stop')), 'Must catch invalid marker anchor');
}

console.log(`Acts III-VI Ink dialogue & cutscene checks passed: ${res.stops} stops, ${res.cutscenes} cutscenes, ${res.strings} strings (+ negative regressions).`);
