import {runtimePaths} from '../scripts/build-world-offline.mjs';
// Spec 682: unit & contract checks for Ink dialogue core, cutscene core, compiler parity, layer boundaries, and save purity.
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {
  ALLOWED_EVENTS,
  extractDialogueStrings,
  openDialogue,
  projectWorldVars,
  validateDialogue,
} from '../dist/world/dialogue-core.mjs';
import {createCutscenePlayer, validateCutscene} from '../dist/world/cutscene-core.mjs';
import {checkWorldDialogue, compileInkSource, loadMapMarkers} from '../scripts/check-world-dialogue.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const readJson = rel => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'));
const readText = rel => readFileSync(resolve(ROOT, rel), 'utf8');

const speakers = readJson('dist/world/content/dialogue/speakers.json');
const strings = readJson('dist/world/content/strings.en.json');
const barnInk = readText('content/world/dialogue/barn.ink');
const barnJson = readJson('dist/world/content/dialogue/barn.ink.json');
const barnMended = readJson('dist/world/content/cutscenes/barn-mended.json');
const markers = loadMapMarkers(ROOT);

// 1. Full check-world-dialogue.mjs compile parity, bidirectional strings.en.json, speakers, acyclic & scanCopySource.
{
  const result = await checkWorldDialogue({root: ROOT, write: false});
  assert.equal(result.ok, true, `checkWorldDialogue failed:\n${result.errors.join('\n')}`);
  assert.ok(result.inkCount >= 1);
  assert.ok(result.cutsceneCount >= 1);
  assert.ok(result.lines >= 8);
  for (const [pack, folder] of [['acts12', 'stops'], ['acts36', 'acts36']]) {
    const probe = await checkWorldDialogue({root: ROOT, shard: folder + '/farm.ink'});
    assert.ok(probe.ok && probe.inkCount > 0);
    const catalog = readJson('dist/world/content/strings.' + pack + '.en.json');
    for (const [id, text] of Object.entries(catalog)) assert.equal(strings[id], text);
    for (const dir of ['content/dialogue/' + folder, 'content/cutscenes/' + pack]) {
      for (const file of readdirSync(resolve(ROOT, 'dist/world', dir))) {
        if (file.endsWith('.json')) assert.ok(runtimePaths.includes(dir + '/' + file), file);
      }
    }
  }

  const shardRes = await checkWorldDialogue({root: ROOT, write: false, shard: 'barn.ink'});
  assert.equal(shardRes.ok, true, `shard check failed:\n${shardRes.errors.join('\n')}`);
  const missingShard = await checkWorldDialogue({root: ROOT, write: false, shard: 'does-not-exist.ink'});
  assert.equal(missingShard.ok, false);
}

// 2. Spec 682 §4 trace: Barn unmended, Branch A (storm story).
{
  const round = new CauldronRound();
  const vars = projectWorldVars(round);
  assert.equal(vars.barn_mended, false);
  const r = openDialogue(barnJson, vars);
  const s1 = r.next();
  assert.equal(s1.type, 'line');
  assert.equal(s1.speaker, 'barn');
  assert.equal(s1.lineId, 'barn.ask');
  assert.equal(s1.text, strings['barn.ask']);

  const s2 = r.next();
  assert.equal(s2.type, 'choices');
  assert.equal(s2.options.length, 2);
  assert.equal(s2.options[0].lineId, 'barn.choice.what_happened');
  assert.equal(s2.options[1].lineId, 'barn.choice.can_help');

  assert.equal(r.choose(0), true);
  const s3 = r.next();
  assert.equal(s3.type, 'line');
  assert.equal(s3.lineId, 'barn.storm_1');
  const s4 = r.next();
  assert.equal(s4.type, 'line');
  assert.equal(s4.lineId, 'barn.storm_2');
  const s5 = r.next();
  assert.deepEqual(s5, {type: 'done', events: ['open.barn_request']});
  // Repeated next() after done returns empty events.
  assert.deepEqual(r.next(), {type: 'done', events: []});
}

// 3. Spec 682 §4 trace: Barn unmended, Branch B (direct help).
{
  const r = openDialogue(barnJson, {barn_mended: false});
  assert.equal(r.next().lineId, 'barn.ask');
  assert.equal(r.next().type, 'choices');
  assert.equal(r.choose(1), true);
  assert.equal(r.next().lineId, 'barn.direct');
  assert.deepEqual(r.next(), {type: 'done', events: ['open.barn_request']});
}

// 4. Premature, invalid, out-of-range, non-integer, and repeated choose() calls.
{
  const r = openDialogue(barnJson, {barn_mended: false});
  assert.equal(r.choose(0), false); // before choices
  r.next(); // line
  assert.equal(r.choose(0), false); // still before choices
  const ch = r.next();
  assert.equal(ch.type, 'choices');
  assert.equal(r.choose(-1), false);
  assert.equal(r.choose(99), false);
  assert.equal(r.choose(1.5), false);
  assert.equal(r.choose(NaN), false);
  assert.equal(r.choose(1), true);
  assert.equal(r.choose(0), false); // repeated choose
}

// 5. Early close / cancel delivers zero events.
{
  const r = openDialogue(barnJson, {barn_mended: false});
  assert.equal(r.next().lineId, 'barn.ask');
  r.close();
  assert.deepEqual(r.next(), {type: 'done', events: []});
  assert.equal(r.choose(0), false);
}

// 6. projectWorldVars across live repairs, temporary visits, mail carried-only vs delivered, quay, and story flags.
{
  const fresh = new CauldronRound();
  assert.deepEqual(projectWorldVars(fresh), {
    barn_mended: false,
    school: '',
    story_page: false,
    story_celebrated: false,
    mail_delivered: false,
    quay_kept: false,
    story_market: false,
    story_birthday: false,
  });

  // Live temporary mended barn + carried-only mail (not delivered) + quay kept + story flags.
  const live = {
    isMended: id => id === 'barn',
    school: 'water',
    story: {page: true, celebrated: false, market: true, birthday: false},
    mail: {carried: true, delivered: false},
    quay: {kept: true},
  };
  const vars = projectWorldVars(live);
  assert.equal(vars.barn_mended, true);
  assert.equal(vars.school, 'water');
  assert.equal(vars.story_page, true);
  assert.equal(vars.story_celebrated, false);
  assert.equal(vars.mail_delivered, false); // carried-only mail stays false
  assert.equal(vars.quay_kept, true);
  assert.equal(vars.story_market, true);
  assert.equal(vars.story_birthday, false);

  // Delivered mail turns mail_delivered true.
  assert.equal(projectWorldVars({mail: {delivered: true}}).mail_delivered, true);

  // Barn already mended dialogue trace.
  const r = openDialogue(barnJson, vars);
  const line = r.next();
  assert.equal(line.type, 'line');
  assert.equal(line.lineId, 'barn.mended_hi');
  assert.deepEqual(r.next(), {type: 'done', events: []});
}

// 7. validateDialogue negative cases: unknown event, imported-var mutation, missing choice #line, cyclic divert, disallowed var.
{
  const badEventInk = `
-> start
=== start ===
Hello there. #speaker:barn #line:test.bad_ev #event:secret.admin
-> END
`;
  const badEventErrors = validateDialogue(badEventInk, JSON.parse(compileInkSource(badEventInk)), {speakers, allowedEvents: ALLOWED_EVENTS});
  assert.ok(badEventErrors.some(e => e.includes('secret.admin')), `Expected unknown event error, got ${badEventErrors}`);

  const mutateVarInk = `
VAR barn_mended = false
-> start
=== start ===
~ barn_mended = true
Hello there. #speaker:barn #line:test.mut
-> END
`;
  const mutateErrors = validateDialogue(mutateVarInk, JSON.parse(compileInkSource(mutateVarInk)), {speakers});
  assert.ok(mutateErrors.some(e => e.includes('forbidden assignment')), `Expected mutation error, got ${mutateErrors}`);

  const missingChoiceTagInk = `
-> start
=== start ===
Pick one. #speaker:barn #line:test.pick
+ [No tag here]
  Done. #speaker:barn #line:test.done
  -> END
`;
  const choiceErrors = validateDialogue(missingChoiceTagInk, JSON.parse(compileInkSource(missingChoiceTagInk)), {speakers});
  assert.ok(choiceErrors.some(e => e.includes('#line:')), `Expected missing choice #line error, got ${choiceErrors}`);

  const cycleInk = `
-> a
=== a ===
First. #speaker:barn #line:test.a
-> b
=== b ===
Second. #speaker:barn #line:test.b
-> a
`;
  const cycleErrors = validateDialogue(cycleInk, JSON.parse(compileInkSource(cycleInk)), {speakers});
  assert.ok(cycleErrors.some(e => e.includes('Cyclic divert')), `Expected cyclic divert error, got ${cycleErrors}`);

  // Silent loop (must reject BEFORE running Ink without hanging!).
  const silentLoopInk = `
-> spin
=== spin ===
-> spin
`;
  const t0 = Date.now();
  const silentErrors = validateDialogue(silentLoopInk, JSON.parse(compileInkSource(silentLoopInk)), {speakers});
  assert.ok(Date.now() - t0 < 500, 'Silent loop validation must terminate immediately without hanging');
  assert.ok(silentErrors.some(e => e.includes('Cyclic divert')), `Expected silent loop error, got ${silentErrors}`);

  // Implicit knot -> first stitch loop verified in an isolated subprocess with hard timeout!
  const {spawnSync} = await import('node:child_process');
  const stitchLoopScript = `
    import {validateDialogue} from './dist/world/dialogue-core.mjs';
    import {compileInkSource} from './scripts/check-world-dialogue.mjs';
    const src = '-> spin\\n=== spin ===\\n= first\\n-> spin\\n';
    const errs = validateDialogue(src, JSON.parse(compileInkSource(src)), {speakers: ['barn']});
    if (!errs.some(e => e.includes('Cyclic'))) process.exit(2);
    console.log('OK');
  `;
  const sub = spawnSync(process.execPath, ['--input-type=module', '-e', stitchLoopScript], {
    cwd: ROOT,
    timeout: 4000,
    encoding: 'utf8',
  });
  assert.equal(sub.status, 0, `Implicit knot->stitch cycle hung or failed: status=${sub.status} signal=${sub.signal} stderr=${sub.stderr}`);

  // Parameterized knot/function, inline -> DONE, unreachable untagged knot, whitespace-normalized duplicate #line, and choice #event.
  const paramInk = '-> start\n=== start ===\nHi. #speaker:barn #line:test.p1\n-> END\n=== helper(x) ===\n{x} #speaker:barn #line:test.p2\n-> END\n';
  assert.ok(validateDialogue(paramInk, JSON.parse(compileInkSource(paramInk)), {speakers}).some(e => e.includes('parameterized')));

  const inlineDoneInk = '-> start\n=== start ===\nHi. #speaker:barn #line:test.id1\n{true: -> DONE}\n';
  assert.ok(validateDialogue(inlineDoneInk, JSON.parse(compileInkSource(inlineDoneInk)), {speakers}).some(e => e.includes('DONE')));

  const untaggedDeadKnot = '-> start\n=== start ===\nHi. #speaker:barn #line:test.live\n-> END\n=== dead ===\nUnreviewed prose without any line tag.\n-> END\n';
  assert.ok(validateDialogue(untaggedDeadKnot, JSON.parse(compileInkSource(untaggedDeadKnot)), {speakers}).some(e => e.includes("Unreachable knot or stitch 'dead'")));

  const spacedDupInk = '-> start\n=== start ===\nOne. #speaker:barn #line: test.dup\nTwo. #speaker:barn #line:test.dup\n-> END\n';
  assert.ok(validateDialogue(spacedDupInk, JSON.parse(compileInkSource(spacedDupInk)), {speakers}).some(e => e.includes('duplicate #line:test.dup') || e.includes('Duplicate compiled #line:test.dup')));

  const choiceEventInk = '-> start\n=== start ===\nPick. #speaker:barn #line:test.ce_ask\n+ [Go #line:test.ce_go #event:secret.admin]\n  Done. #speaker:barn #line:test.ce_done\n  -> END\n';
  assert.ok(validateDialogue(choiceEventInk, JSON.parse(compileInkSource(choiceEventInk)), {speakers}).some(e => e.includes('secret.admin')));

  // Subprocess timeout regressions for nested gather, variable divert, and labelled choice cycles.
  for (const [label, badSrc] of [
    ['nested gather self-loop', '-> spin\n=== spin ===\n-- (again) -> again\n'],
    ['variable divert loop', 'VAR target = -> spin\n-> spin\n=== spin ===\n-> target\n'],
    ['labelled choice cycle', '-> spin\n=== spin ===\n+ (left) [Left #line:t.a]\n  -> right\n+ (right) [Right #line:t.b]\n  -> left\n'],
    ['nested named-gather cycle', '-> start\n=== start ===\n+ (left) [L #line:t.l]\n  -- (top)\n  {true: -> left}\n  -> END\n'],
  ]) {
    const script = `
      import {validateDialogue} from './dist/world/dialogue-core.mjs';
      import {compileInkSource} from './scripts/check-world-dialogue.mjs';
      const src = ${JSON.stringify(badSrc)};
      const errs = validateDialogue(src, JSON.parse(compileInkSource(src)), {speakers: ['barn']});
      if (!errs.length) process.exit(2);
      console.log('OK');
    `;
    const rSub = spawnSync(process.execPath, ['--input-type=module', '-e', script], {cwd: ROOT, timeout: 4000, encoding: 'utf8'});
    assert.equal(rSub.status, 0, `${label} hung or passed: status=${rSub.status} signal=${rSub.signal} stderr=${rSub.stderr}`);
  }

  // Untagged first stitch after -> END or -> other, spaced { ~Yes|No}, RANDOM(), conditional root fallthrough, standalone #event, and root without -> END.
  const deadStitchInk = '-> start\n=== start ===\nHi. #speaker:barn #line:test.ds1\n-> END\n= hidden_stitch\nUnreviewed untagged prose.\n-> END\n';
  assert.ok(validateDialogue(deadStitchInk, JSON.parse(compileInkSource(deadStitchInk)), {speakers}).some(e => e.includes('Unreachable knot or stitch')));

  const deadStitchAfterDivert = '-> start\n=== start ===\nHi. #speaker:barn #line:test.ds2\n-> other\n= unused\nUnreviewed.\n-> END\n=== other ===\nDone. #speaker:barn #line:test.ds3\n-> END\n';
  assert.ok(validateDialogue(deadStitchAfterDivert, JSON.parse(compileInkSource(deadStitchAfterDivert)), {speakers}).some(e => e.includes('Unreachable knot or stitch')));

  const randomAltInk = '-> start\n=== start ===\n{ ~Yes|No} #speaker:barn #line:test.rand\n-> END\n';
  assert.ok(validateDialogue(randomAltInk, JSON.parse(compileInkSource(randomAltInk)), {speakers}).some(e => e.includes('non-deterministic')));

  const randomFnInk = '-> start\n=== start ===\n{RANDOM(0,1) == 1:Yes|No} #speaker:barn #line:test.rfn\n-> END\n';
  assert.ok(validateDialogue(randomFnInk, JSON.parse(compileInkSource(randomFnInk)), {speakers}).some(e => e.includes('non-deterministic')));

  const listRandInk = 'LIST Fruit = (apple), (pear), (orange)\n-> start\n=== start ===\n{LIST_RANDOM(Fruit)} #speaker:barn #line:test.lr\n-> END\n';
  assert.ok(validateDialogue(listRandInk, JSON.parse(compileInkSource(listRandInk)), {speakers}).some(e => e.includes('non-deterministic')));

  const deadStitchB = '-> start\n=== start ===\n- (exit) -> END\n= b\nUnreviewed.\n-> END\n';
  assert.ok(validateDialogue(deadStitchB, JSON.parse(compileInkSource(deadStitchB)), {speakers}).some(e => e.includes("Unreachable knot or stitch 'start.b'")));

  const validRootChoices = '+ [Yes #line:test.rc_y]\n  -> END\n+ [No #line:test.rc_n]\n  -> END\n';
  assert.deepEqual(validateDialogue(validRootChoices, JSON.parse(compileInkSource(validRootChoices)), {speakers}), []);

  // Pass 6 regressions: conditional choice falling through without -> END (zero events delivered + rejected),
  // conditionally unreachable stitch (never entered across any combo), and choice-label #event rejection!
  const condChoiceFall = 'VAR barn_mended = false\nHi. #speaker:barn #line:test.ccf #event:open.barn_request\n+ {barn_mended} [Yes #line:test.ccy] -> END\n';
  const condChoiceJson = JSON.parse(compileInkSource(condChoiceFall));
  const ccr = openDialogue(condChoiceJson, {barn_mended: false});
  assert.equal(ccr.next().lineId, 'test.ccf');
  assert.deepEqual(ccr.next(), {type: 'done', events: []}, 'Premature fallthrough without -> END must deliver zero events');
  assert.ok(validateDialogue(condChoiceFall, condChoiceJson, {speakers}).some(e => e.includes("without reaching explicit '-> END'")));

  const condDeadStitch = 'VAR barn_mended = false\n-> start\n=== start ===\nHi. #speaker:barn #line:test.cds\n{barn_mended: -> END}\n{barn_mended: -> b}\n-> END\n= b\nUnreviewed.\n-> END\n';
  assert.ok(validateDialogue(condDeadStitch, JSON.parse(compileInkSource(condDeadStitch)), {speakers}).some(e => e.includes("Conditionally unreachable knot or stitch 'start.b'")));

  const whitelistedChoiceEv = '+ [Open #event:open.barn_request #line:test.wce_open] -> END\n+ [Leave #line:test.wce_leave] -> END\n';
  assert.ok(validateDialogue(whitelistedChoiceEv, JSON.parse(compileInkSource(whitelistedChoiceEv)), {speakers}).some(e => e.includes('must not carry #event:')));

  // Pass 7 regressions: explicit END inside a nested gather delivers events & passes,
  // exhaustive complementary conditions {x: -> END} {not x: -> END} pass cleanly,
  // and empty trimmed choice labels are rejected!
  const gatherEndInk = '+ [Go #line:test.ge_go]\n  Hello #speaker:barn #line:test.ge_a #event:open.barn_request\n  -- -> END\n';
  const gatherEndJson = JSON.parse(compileInkSource(gatherEndInk));
  const ger = openDialogue(gatherEndJson, {});
  assert.equal(ger.next().type, 'choices');
  assert.equal(ger.choose(0), true);
  assert.equal(ger.next().lineId, 'test.ge_a');
  assert.deepEqual(ger.next(), {type: 'done', events: ['open.barn_request']});
  assert.deepEqual(validateDialogue(gatherEndInk, gatherEndJson, {speakers}), []);

  const exhaustiveCondInk = 'VAR barn_mended = false\nHi #speaker:barn #line:test.ec_a #event:open.barn_request\n{barn_mended: -> END}\n{not barn_mended: -> END}\n';
  assert.deepEqual(validateDialogue(exhaustiveCondInk, JSON.parse(compileInkSource(exhaustiveCondInk)), {speakers}), []);

  const emptyChoiceInk = '+ [ #line:test.blank] -> END\n+ [No #line:test.n] -> END\n';
  assert.ok(validateDialogue(emptyChoiceInk, JSON.parse(compileInkSource(emptyChoiceInk)), {speakers}).some(e => e.includes('empty label text')));

  // Pass 8 regressions: valid stitch-local gathers with same name across stitches pass cleanly,
  // dynamic expressions inside #line tags (and duplicate #speaker tags) are rejected!
  const stitchLocalGatherInk = '-> start\n=== start ===\n= a\n- (done) -> b\n= b\n- (done) -> END\n';
  assert.deepEqual(validateDialogue(stitchLocalGatherInk, JSON.parse(compileInkSource(stitchLocalGatherInk)), {speakers}), []);

  const dynamicLineTagInk = 'VAR barn_mended = false\nHi #speaker:barn #line:t.x\nHi #speaker:barn #line:{barn_mended:t.x|t.y}\n-> END\n';
  assert.ok(
    validateDialogue(dynamicLineTagInk, JSON.parse(compileInkSource(dynamicLineTagInk)), {speakers}).some(e => e.includes('dynamic expression')),
    'Must reject dynamic expressions inside #line tags',
  );

  const dupSpeakerInk = 'Hi #speaker:who #speaker:barn #line:t.hi\n-> END\n';
  assert.ok(
    validateDialogue(dupSpeakerInk, JSON.parse(compileInkSource(dupSpeakerInk)), {speakers}).some(e => e.includes('multiple #speaker') || e.includes("Invalid #speaker 'who'")),
    'Must reject duplicate/invalid #speaker tags on a single line',
  );

  // Pass 9 regressions: valid root-level gather after choices and sibling choice diverting to a nested gather both pass cleanly!
  const rootGatherInk = '+ [Yes #line:t.y]\n+ [No #line:t.n]\n- (done) -> END\n';
  assert.deepEqual(validateDialogue(rootGatherInk, JSON.parse(compileInkSource(rootGatherInk)), {speakers}), []);

  const siblingChoiceGatherInk = '-> start\n=== start ===\n+ [A #line:t.a]\n  -- (exit) -> END\n+ [B #line:t.b]\n  -> exit\n';
  assert.deepEqual(validateDialogue(siblingChoiceGatherInk, JSON.parse(compileInkSource(siblingChoiceGatherInk)), {speakers}), []);

  // Pass 10 regressions: direct stitch entry passes, LIST colliding with world var is rejected in both validate & extract,
  // and knot named 'listDefs' is indexed (catches unreachable cycle AND allows valid terminating knot).
  const directStitchInk = '-> start.a\n=== start ===\n= a\nHi #speaker:barn #line:t.a\n-> END\n';
  assert.deepEqual(validateDialogue(directStitchInk, JSON.parse(compileInkSource(directStitchInk)), {speakers}), []);

  const listCollideInk = 'LIST barn_mended = (yes), no\n{not barn_mended: Missing tags.}\n-> END\n';
  const listCollideJson = JSON.parse(compileInkSource(listCollideInk));
  assert.ok(validateDialogue(listCollideInk, listCollideJson, {speakers}).some(e => e.includes("LIST 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(listCollideJson, listCollideInk), /LIST 'barn_mended'/);

  const cyclicListDefsInk = '-> END\n=== listDefs ===\n-> listDefs\n';
  assert.ok(validateDialogue(cyclicListDefsInk, JSON.parse(compileInkSource(cyclicListDefsInk)), {speakers}).some(e => e.includes('Cyclic divert')));

  const validListDefsInk = '-> listDefs\n=== listDefs ===\nHi #speaker:barn #line:t.ld\n-> END\n';
  assert.deepEqual(validateDialogue(validListDefsInk, JSON.parse(compileInkSource(validListDefsInk)), {speakers}), []);

  // Pass 11 regressions: direct stitch entry with non-empty unreachable knot body is rejected,
  // and temp/CONST declarations shadowing reserved world variables are rejected in both validateDialogue & extractDialogueStrings!
  const uncheckedKnotBodyInk = '-> start.a\n=== start ===\nUncatalogued. #event:open.barn_request\n-> END\n= a\nHi #speaker:barn #line:t.a\n-> END\n';
  assert.ok(
    validateDialogue(uncheckedKnotBodyInk, JSON.parse(compileInkSource(uncheckedKnotBodyInk)), {speakers}).some(e => e.includes("Unreachable knot or stitch 'start'") || e.includes("Conditionally unreachable knot or stitch 'start'")),
    'Must reject unreachable non-empty knot body even when its stitch is directly entered',
  );

  const tempShadowInk = '~ temp barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n';
  const tempShadowJson = JSON.parse(compileInkSource(tempShadowInk));
  assert.ok(validateDialogue(tempShadowInk, tempShadowJson, {speakers}).some(e => e.includes("temp variable 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(tempShadowJson, tempShadowInk), /temp variable 'barn_mended'/);

  const constShadowInk = 'CONST barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n';
  const constShadowJson = JSON.parse(compileInkSource(constShadowInk));
  assert.ok(validateDialogue(constShadowInk, constShadowJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(constShadowJson, constShadowInk), /CONST 'barn_mended'/);

  // Pass 12 regressions: gather-prefixed & named-gather CONST declarations shadowing world vars are rejected
  // in both validateDialogue and extractDialogueStrings, and openDialogue enters strictly at the validated root.
  for (const gatherConstInk of [
    '- CONST barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n',
    '- (g) CONST barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n',
  ]) {
    const gcJson = JSON.parse(compileInkSource(gatherConstInk));
    assert.ok(validateDialogue(gatherConstInk, gcJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
    assert.throws(() => extractDialogueStrings(gcJson, gatherConstInk), /CONST 'barn_mended'/);
  }
  const guardedKnotInk = 'VAR barn_mended = false\n{barn_mended: -> END}\n-> start\n=== start ===\n{barn_mended:\nUncatalogued. #event:open.barn_request\n}\nHi #speaker:barn #line:t.a\n-> END\n';
  const guardedKnotJson = JSON.parse(compileInkSource(guardedKnotInk));
  const gkRunner = openDialogue(guardedKnotJson, {barn_mended: true}, 'start');
  assert.deepEqual(gkRunner.next(), {type: 'done', events: []}, 'openDialogue must ignore unvalidated direct knot entry and run strictly from validated root');

  // Pass 13 regressions: spaced/digit-prefixed named-gather CONST declarations (`- ( g )`, `- (1g)`) are rejected,
  // and out-of-domain world variable defaults / inputs (e.g. school = "star") are rejected in validation and clamped at runtime!
  for (const labelGatherConst of [
    '- ( g ) CONST barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n',
    '- (1g) CONST barn_mended = true\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n',
  ]) {
    const lgcJson = JSON.parse(compileInkSource(labelGatherConst));
    assert.ok(validateDialogue(labelGatherConst, lgcJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
    assert.throws(() => extractDialogueStrings(lgcJson, labelGatherConst), /CONST 'barn_mended'/);
  }
  const starSchoolInk = 'VAR school = "star"\n{school == "star":\nUncatalogued. #event:open.barn_request\n}\n-> END\n';
  const starSchoolJson = JSON.parse(compileInkSource(starSchoolInk));
  assert.ok(validateDialogue(starSchoolInk, starSchoolJson, {speakers}).some(e => e.includes('SCHOOL_DOMAIN')));
  assert.equal(projectWorldVars({school: 'star'}).school, '');
  assert.deepEqual(openDialogue(starSchoolJson).next(), {type: 'done', events: []});
  assert.deepEqual(openDialogue(starSchoolJson, {school: 'star'}).next(), {type: 'done', events: []});

  // Pass 14 regressions: line-comment-before-block-comment (`// /*`) cannot hide CONST or invalid VAR default,
  // and gather/knot/stitch labels colliding with reserved world variable names (e.g. `- (barn_mended)`) are rejected!
  const commentHiddenConst = '// /*\nCONST barn_mended = true\n// */\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n';
  const chcJson = JSON.parse(compileInkSource(commentHiddenConst));
  assert.ok(validateDialogue(commentHiddenConst, chcJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(chcJson, commentHiddenConst), /CONST 'barn_mended'/);

  const commentHiddenSchool = '// /*\nVAR school = "star"\n// */\n{school == "star":\nUncatalogued.\n}\n-> END\n';
  assert.ok(validateDialogue(commentHiddenSchool, JSON.parse(compileInkSource(commentHiddenSchool)), {speakers}).some(e => e.includes('SCHOOL_DOMAIN')));

  const gatherShadowVar = '- (barn_mended)\n{barn_mended: -> fixed}\n-> END\n=== fixed ===\nFixed! #speaker:barn #line:t.fixed\n-> END\n';
  const gsvJson = JSON.parse(compileInkSource(gatherShadowVar));
  assert.ok(validateDialogue(gatherShadowVar, gsvJson, {speakers}).some(e => e.includes("collides with reserved world variable")));
  assert.throws(() => extractDialogueStrings(gsvJson, gatherShadowVar), /collides with reserved world variable/);

  // Pass 15 regressions: unmatched prose quote (e.g. `6"`) + inline block comment cannot hide CONST or invalid VAR default!
  const proseQuoteConst = 'A 6" board. #speaker:barn #line:t.hi\nCONST /* repair */ barn_mended = true\n{barn_mended: Fixed!} #speaker:barn #line:t.fixed\n-> END\n';
  const pqcJson = JSON.parse(compileInkSource(proseQuoteConst));
  assert.ok(validateDialogue(proseQuoteConst, pqcJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(pqcJson, proseQuoteConst), /CONST 'barn_mended'/);

  const proseQuoteSchool = 'A 6" board. #speaker:barn #line:t.hi\nVAR /* repair */ school = "star"\n{school == "star": Uncatalogued.}\n-> END\n';
  const pqsJson = JSON.parse(compileInkSource(proseQuoteSchool));
  assert.ok(validateDialogue(proseQuoteSchool, pqsJson, {speakers}).some(e => e.includes('SCHOOL_DOMAIN')));
  assert.throws(() => extractDialogueStrings(pqsJson, proseQuoteSchool), /SCHOOL_DOMAIN/);

  // Pass 16/17 regressions: split-identifier inline block comments (including standalone `\r` inside `/* ... */`)
  // are rejected in BOTH validateDialogue and extractDialogueStrings!
  for (const splitConstInk of [
    'CONST barn_/* repair */mended = true\n{barn_mended: Fixed!} #speaker:barn #line:t.fixed\n-> END\n',
    'CONST barn_/* repair\rhere */mended = true\n{barn_mended: Fixed!} #speaker:barn #line:t.fixed\n-> END\n',
  ]) {
    const scJson = JSON.parse(compileInkSource(splitConstInk));
    assert.ok(validateDialogue(splitConstInk, scJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
    assert.throws(() => extractDialogueStrings(scJson, splitConstInk), /CONST 'barn_mended'/);
  }
  for (const splitSchoolInk of [
    'VAR scho/* repair */ol = "star"\n{school == "star": Uncatalogued.}\n-> END\n',
    'VAR scho/* repair\rhere */ol = "star"\n{school == "star": Uncatalogued.}\n-> END\n',
  ]) {
    const ssJson = JSON.parse(compileInkSource(splitSchoolInk));
    assert.ok(validateDialogue(splitSchoolInk, ssJson, {speakers}).some(e => e.includes('SCHOOL_DOMAIN')));
    assert.throws(() => extractDialogueStrings(ssJson, splitSchoolInk), /SCHOOL_DOMAIN/);
  }

  // Pass 18 regressions: adjacent empty block comment (`TODO: /**//*`) and U+2028/U+2029 inside school default!
  const emptyCommentConst = 'TODO: /**//*\nCONST barn_mended = true\n// */\n{barn_mended: Fixed!} #speaker:barn #line:t.fixed\n-> END\n';
  const eccJson = JSON.parse(compileInkSource(emptyCommentConst));
  assert.ok(validateDialogue(emptyCommentConst, eccJson, {speakers}).some(e => e.includes("CONST 'barn_mended'")));
  assert.throws(() => extractDialogueStrings(eccJson, emptyCommentConst), /CONST 'barn_mended'/);

  for (const sep of ['\u2028', '\u2029']) {
    const sepSchoolInk = `VAR school = "st${sep}ar"\n{school == "st${sep}ar": Uncatalogued.}\n-> END\n`;
    const sepJson = JSON.parse(compileInkSource(sepSchoolInk));
    assert.ok(validateDialogue(sepSchoolInk, sepJson, {speakers}).some(e => e.includes('SCHOOL_DOMAIN')));
    assert.throws(() => extractDialogueStrings(sepJson, sepSchoolInk), /SCHOOL_DOMAIN/);
  }

  const condRootFallthrough = 'VAR barn_mended = false\nHi. #speaker:barn #line:test.crf #event:open.barn_request\n{barn_mended: -> END}\n';
  assert.ok(validateDialogue(condRootFallthrough, JSON.parse(compileInkSource(condRootFallthrough)), {speakers}).some(e => e.includes("without reaching explicit '-> END'")));

  const standaloneEvInk = '-> start\n=== start ===\n#event:secret.admin\nHi. #speaker:barn #line:test.se1\n-> END\n';
  assert.ok(validateDialogue(standaloneEvInk, JSON.parse(compileInkSource(standaloneEvInk)), {speakers}).some(e => e.includes('secret.admin')));

  const rootFallthroughInk = 'Hi. #speaker:barn #line:test.rf1 #event:open.barn_request\n';
  assert.ok(validateDialogue(rootFallthroughInk, JSON.parse(compileInkSource(rootFallthroughInk)), {speakers}).some(e => e.includes("without reaching explicit '-> END'") || e.includes('Root content must terminate')));

  // Labelled gather loop & unsupported tunnel/thread constructs & -> DONE rejection.
  const gatherLoopInk = `
-> start
=== start ===
- (top)
Again. #speaker:barn #line:test.loop
-> top
`;
  assert.ok(validateDialogue(gatherLoopInk, JSON.parse(compileInkSource(gatherLoopInk)), {speakers}).some(e => e.includes('Cyclic divert')));

  const doneInk = `
-> start
=== start ===
Hello. #speaker:barn #line:test.done_ev #event:open.barn_request
-> DONE
`;
  assert.ok(validateDialogue(doneInk, JSON.parse(compileInkSource(doneInk)), {speakers}).some(e => e.includes('DONE')));

  // Block-comment mutation bypass blocked (both static & compiled JSON VAR= scan).
  const commentBypassInk = `
VAR barn_mended = false
-> start
=== start ===
/* comment */ ~ barn_mended = not barn_mended
Hello. #speaker:barn #line:test.cb
-> END
`;
  const cbErrs = validateDialogue(commentBypassInk, JSON.parse(compileInkSource(commentBypassInk)), {speakers});
  assert.ok(cbErrs.some(e => e.includes('forbidden assignment')), `Expected block-comment bypass error, got ${cbErrs}`);

  // All 7 schools enumerated (e.g. school == "fire" branch is reached & validated!).
  const fireBranchInk = `
VAR school = ""
-> start
=== start ===
{ school == "fire":
  Secret fire branch! #speaker:bogus #line:test.fire #event:secret.admin
- else:
  Normal branch. #speaker:barn #line:test.normal
}
-> END
`;
  const fireErrs = validateDialogue(fireBranchInk, JSON.parse(compileInkSource(fireBranchInk)), {speakers});
  assert.ok(fireErrs.some(e => e.includes('bogus')), 'Must enumerate school == "fire" and catch unknown speaker');
  assert.ok(fireErrs.some(e => e.includes('secret.admin')), 'Must enumerate school == "fire" and catch unknown event');

  // Duplicate event deduplicated & unknown event filtered inside openDialogue core.
  const dupEventInk = `
-> start
=== start ===
Line one. #speaker:barn #line:test.dup1 #event:open.barn_request #event:secret.admin
Line two. #speaker:barn #line:test.dup2 #event:open.barn_request
-> END
`;
  const dr = openDialogue(JSON.parse(compileInkSource(dupEventInk)));
  dr.next();
  dr.next();
  assert.deepEqual(dr.next(), {type: 'done', events: ['open.barn_request']});

  // Unreachable tagged knot caught by source vs reachable inventory reconciliation.
  const unreachableInk = `
-> start
=== start ===
Reachable. #speaker:barn #line:test.reach
-> END
=== hidden ===
Never reached. #speaker:barn #line:test.hidden
-> END
`;
  const unreachErrs = validateDialogue(unreachableInk, JSON.parse(compileInkSource(unreachableInk)), {speakers});
  assert.ok(unreachErrs.some(e => e.includes('Unreachable #line:test.hidden')), `Expected unreachable error, got ${unreachErrs}`);

  // Shard cutscene validation (catches forbidden film step on shard cutscene check).
  const badShardCutscene = await checkWorldDialogue({root: ROOT, write: false, shard: 'barn-mended.json'});
  assert.equal(badShardCutscene.ok, true);
  assert.equal(badShardCutscene.cutsceneCount, 1);

  const unknownVarInk = `
VAR private_secret = true
-> start
=== start ===
Hi. #speaker:barn #line:test.u
-> END
`;
  const unknownVarErrors = validateDialogue(unknownVarInk, JSON.parse(compileInkSource(unknownVarInk)), {speakers});
  assert.ok(unknownVarErrors.some(e => e.includes('private_secret')), `Expected disallowed var error, got ${unknownVarErrors}`);
}

// 8. validateCutscene positive & negative cases.
{
  assert.deepEqual(validateCutscene(barnMended, {markers, strings, speakers}), []);

  // Wait >= 20000 ms
  const tooLongWait = {...barnMended, maxDurationMs: 19999, steps: [{type: 'wait', ms: 20000}]};
  assert.ok(validateCutscene(tooLongWait, {markers, strings, speakers}).length > 0);

  // Sum of automatic steps === 20000 (must be strictly < 20000)
  const exactBudget = {
    id: 'too-long',
    skippable: true,
    maxDurationMs: 19999,
    steps: [
      {type: 'walk', actor: 'barn', to: 'BarnDoor', ms: 8000},
      {type: 'walk', actor: 'barn', to: 'BarnDoor', ms: 8000},
      {type: 'wait', ms: 4000},
    ],
  };
  assert.ok(validateCutscene(exactBudget, {markers, strings, speakers}).some(e => e.includes('20000')));

  // Missing ms, negative ms, NaN ms, nonzero sound.ms, executable film, unknown marker, missing cutscene text
  const invalidDoc = {
    id: 'bad-scene',
    skippable: false,
    maxDurationMs: 20000,
    steps: [
      {type: 'camera', target: 'NoSuchMarker', ms: -1},
      {type: 'walk', actor: 'barn', to: 'BarnDoor', ms: Number.NaN},
      {type: 'sound', cue: 'chime', ms: 100},
      {type: 'film', src: 'x.mp4'},
      {type: 'line', speaker: 'barn', line: 'barn.thanks'},
    ],
  };
  const errs = validateCutscene(invalidDoc, {markers, strings, speakers});
  assert.ok(errs.some(e => e.includes('skippable')));
  assert.ok(errs.some(e => e.includes('maxDurationMs')));
  assert.ok(errs.some(e => e.includes('NoSuchMarker')));
  assert.ok(errs.some(e => e.includes('walk')));
  assert.ok(errs.some(e => e.includes('sound')));
  assert.ok(errs.some(e => e.includes('film')));
  assert.ok(errs.some(e => e.includes('text')));
}

// 9. Cutscene player skip & reducedMotion traces.
{
  const p = createCutscenePlayer(barnMended);
  assert.equal(p.done, false);
  assert.equal(p.current().type, 'camera');
  p.skip();
  assert.equal(p.done, true);
  assert.equal(p.current(), null);
  p.skip(); // idempotent
  assert.equal(p.done, true);

  const pr = createCutscenePlayer(barnMended, {reducedMotion: true});
  const st0 = pr.current();
  assert.equal(st0.type, 'camera');
  assert.equal(st0.instant, true);
  assert.equal(st0.ms, 0);
  const st1 = pr.advance();
  assert.equal(st1.type, 'walk');
  assert.equal(st1.instant, true);
  assert.equal(st1.ms, 0);
  const st2 = pr.advance();
  assert.equal(st2.type, 'line');
  assert.equal(st2.line, 'barn.thanks');
  const st3 = pr.advance();
  assert.equal(st3.type, 'react');
  assert.equal(st3.instant, true);
  assert.equal(st3.ms, 0);
  // wait step is skipped automatically under reducedMotion -> done!
  assert.equal(pr.advance(), null);
  assert.equal(pr.done, true);
}

// 10. Layer-boundary & save-purity checks.
{
  const dCore = readText('dist/world/dialogue-core.mjs');
  const cCore = readText('dist/world/cutscene-core.mjs');
  for (const [name, src] of [['dialogue-core.mjs', dCore], ['cutscene-core.mjs', cCore]]) {
    const codeOnly = src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
      .replace(/'[^'\\]*(?:\\.[^'\\]*)*'/g, "''")
      .replace(/"[^"\\]*(?:\\.[^"\\]*)*"/g, '""');
    assert.ok(!/\b(document|window|fetch|Phaser|localStorage|indexedDB)\b/.test(codeOnly), `${name} must not reference browser/Phaser/storage globals`);
  }
  const round = new CauldronRound();
  const before = JSON.stringify(round.exportState ? round.exportState() : round);
  const runner = openDialogue(barnJson, projectWorldVars(round));
  runner.next();
  runner.next();
  runner.choose(1);
  runner.next();
  runner.next();
  const after = JSON.stringify(round.exportState ? round.exportState() : round);
  assert.equal(after, before, 'Running dialogue must never mutate CauldronRound save state');
}

console.log('World dialogue & cutscene checks passed.');
