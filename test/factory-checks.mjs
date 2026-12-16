import {readFileSync, readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  SCHEMAS, TASK_TYPES, checkAll, checkFiveTest, checkOrder, checkPackRecon,
  checkTopicTriage, loadContext, validPlace,
} from '../scripts/factory-check.mjs';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));
const ctx = loadContext(ROOT);

// 1. Live repository files pass cleanly and match independent structural invariants
assert.equal(TASK_TYPES.size, 12, 'Spec 667 §3 defines 12 task types including ART-CUT');
assert.ok(TASK_TYPES.has('ART-CUT'), 'ART-CUT must be registered');
assert.ok(SCHEMAS.order && SCHEMAS.topicTriage && SCHEMAS.packRecon && SCHEMAS.fiveTest, 'SCHEMAS exported');
assert.equal(SCHEMAS.packRecon.properties.five_tests.type, 'object', 'packRecon schema defines five_tests object');
assert.equal(SCHEMAS.fiveTest.properties.tests.type, 'object', 'fiveTest schema defines tests object');

const live = checkAll(ROOT);
assert.equal(live.ok, true, `Expected live factory files to pass:\n${live.errors.join('\n')}`);
assert.equal(live.counts.orders, ctx.ordersById.size);
const triageDir = join(ROOT, 'factory/out/topic-triage');
assert.equal(live.counts.topicTriage, readdirSync(triageDir).filter(f => f.endsWith('.json')).length);
const reports = ['life-skills','science','math-english','l3-batch-1','l3-batch-2','l3-batch-3'];
const reportRows = reports.flatMap(stem => JSON.parse(readFileSync(join(triageDir, stem + '.json'))).rows);
assert.equal(reportRows.length, 207);
assert.equal(new Set(reportRows.map(row => row.topic_id)).size, 207);
const manualPath = join(triageDir, 'math-english.json');
const manual = JSON.parse(readFileSync(manualPath));
assert.ok(checkTopicTriage(manual, join(triageDir, 'copy.json'), ctx).some(e => e.includes('exceeds Spec')));
assert.ok(checkTopicTriage({...manual, fleet: ''}, manualPath, ctx).some(e => e.includes('not found')));
manual.rows[0].name = 'Age 8';
assert.ok(checkTopicTriage(manual, manualPath, ctx).some(e => e.includes('age or grade')));
assert.equal(ctx.inventoryIds.size, 130, 'packs.json holds 119 packs + 11 kinds of play');
assert.equal(ctx.stopIds.size, 10, 'valley.json holds 10 stops');
assert.ok(ctx.families.size >= 100, 'six-act-strands.md family vocabulary loaded');
assert.ok(ctx.ordersById.size > 0);
assert.equal(ctx.ordersById.get('TOPIC-TRIAGE-clockwork')?.inputs?.topic_ids?.length, 8);
assert.equal(ctx.ordersById.get('TOPIC-TRIAGE-market')?.inputs?.topic_ids?.length, 10);
assert.equal(ctx.artAssets.size, 76, 'art-manifest.json defines 76 slots');

// 2. Place grammar checks
assert.equal(validPlace(null, ctx.stopIds), true);
assert.equal(validPlace('farm', ctx.stopIds), true);
assert.equal(validPlace('cafe/loft', ctx.stopIds), true);
assert.equal(validPlace('cafe (Loft)', ctx.stopIds), true);
assert.equal(validPlace('farm/', ctx.stopIds), false, 'trailing slash must fail');
assert.equal(validPlace('farm (', ctx.stopIds), false, 'unclosed paren must fail');
assert.equal(validPlace('atlantis', ctx.stopIds), false, 'unknown stop must fail');

// 3. Order validation (positive + adversarial regressions)
const goodOrderPath = join(ROOT, 'factory/orders/sample-batch/SLICE-SPEC-sample.json');
const baseOrder = {
  id: 'SLICE-SPEC-sample',
  type: 'SLICE-SPEC',
  tier: 'A',
  batch: 'sample-batch',
  inputs: {pins: {main: '14e2a811'}, files: ['factory/lesson-brief.md']},
  output: 'docs/specs/999-sample.md',
  checks: ['node scripts/factory-check.mjs'],
  accept: 'Independent review.',
  forbid: ['No personal data', 'No ages'],
};
assert.deepEqual(checkOrder(baseOrder, goodOrderPath, ctx), []);

for (const output of ['/tmp/sample.md', '../file.md', 'out\\..\\file.md']) {
  assert.ok(checkOrder({...baseOrder, output}, goodOrderPath, ctx).some(e => e.includes('output must be relative')));
}
assert.deepEqual(checkOrder({...baseOrder, type: 'COPY-LINT'}, goodOrderPath, ctx), []);
// Bad type, wrong tier for type, bad pin syntax, missing input file
const badOrder = checkOrder({
  ...baseOrder,
  type: 'ART-CUT',
  tier: 'M',
  inputs: {pins: {main: 'not-a-hex-sha', marble: 'bad'}, files: ['does/not/exist.md']},
}, join(ROOT, 'factory/orders/sample-batch/SLICE-SPEC-sample.json'), ctx);
assert.ok(badOrder.some(e => e.includes('not permitted for type "ART-CUT"')), 'should enforce permitted tier per type');
assert.ok(badOrder.some(e => e.includes('inputs.pins.main')), 'should reject non-hex main pin');
assert.ok(badOrder.some(e => e.includes('inputs.pins.marble')), 'should reject non-hex marble pin');
assert.ok(badOrder.some(e => e.includes('inputs.files entry')), 'should reject missing input file');

// ART-GEN with unknown asset, and ART-GEN with [null] requires hold
const badArtPath = join(ROOT, 'factory/orders/sample-batch/ART-GEN-missing.json');
const badArt = checkOrder({
  ...baseOrder,
  id: 'ART-GEN-missing',
  type: 'ART-GEN',
  tier: 'M',
  inputs: {pins: {main: '14e2a811'}, assets: ['not-a-manifest-asset']},
}, badArtPath, ctx);
assert.ok(badArt.some(e => e.includes('art-manifest.json')), 'should reject unknown ART-GEN asset');

const badHold = checkOrder({
  ...baseOrder,
  id: 'ART-GEN-missing',
  type: 'ART-GEN',
  tier: 'M',
  inputs: {pins: {main: '14e2a811'}, assets: ['bush'], requires: [null]},
}, badArtPath, ctx);
assert.ok(badHold.some(e => e.includes('inputs.requires')), 'should reject [null] requires even when assets present');

const badPackReconOrder = checkOrder({
  ...baseOrder,
  id: 'PACK-RECON-sample',
  type: 'PACK-RECON',
  tier: 'B',
  inputs: {pins: {main: '14e2a811'}},
}, join(ROOT, 'factory/orders/sample-batch/PACK-RECON-sample.json'), ctx);
assert.ok(badPackReconOrder.some(e => e.includes('PACK-RECON requires valid inputs.pins.marble')), 'curriculum order needs marble pin');

const dupOrderedTopics = checkOrder({
  ...baseOrder,
  id: 'TOPIC-TRIAGE-dup',
  type: 'TOPIC-TRIAGE',
  tier: 'B',
  inputs: {pins: {main: '14e2a811', marble: '96a7933'}, topic_ids: ['mt_AzTrT5ySCx', 'mt_AzTrT5ySCx']},
}, join(ROOT, 'factory/orders/sample-batch/TOPIC-TRIAGE-dup.json'), ctx);
assert.ok(dupOrderedTopics.some(e => e.includes('duplicate ordered topic_id')), 'should reject duplicate ordered topic_ids');

// Privacy regressions: keys, forward-slash/UNC paths, child_grade, 8-year-old, 2nd grade, nested name, mixed email
const privacyBad = checkOrder({
  ...baseOrder,
  age: 7,
  child_grade: '2',
  'owner@person.org': 'ok',
  'C:/key/path': 'ok',
  'forbid[0]': '8yo kid',
  '': {forbid: ['8yo nested under empty key']},
  nested: {name: '8-year-old in 2nd grade (8y/o)'},
  output: 'C:/private/file.md',
  accept: 'Contact real@person.org and dummy@test.invalid for age 8 kid on \\\\server\\share\\x',
}, goodOrderPath, ctx);
assert.ok(privacyBad.some(e => e.includes('disallowed personal/age field "age"')), 'should reject age key');
assert.ok(privacyBad.some(e => e.includes('disallowed personal/age field "child_grade"')), 'should reject child_grade key');
assert.ok(privacyBad.some(e => e.includes('key "owner@person.org"')), 'should reject email in object key');
assert.ok(privacyBad.some(e => e.includes('key "C:/key/path"')), 'should reject local path in object key');
assert.ok(privacyBad.some(e => e.includes('forbid[0] contains an age or grade disclosure')), 'literal key forbid[0] must not bypass age check');
assert.equal(privacyBad.filter(e => e.includes('forbid[0] contains an age')).length, 2);
assert.ok(privacyBad.some(e => e.includes('nested.name')), 'should reject age/grade inside nested name');
assert.ok(privacyBad.some(e => e.includes('machine-local or UNC path')), 'should reject forward-slash/UNC paths');
assert.ok(privacyBad.some(e => e.includes('real@person.org')), 'should reject real email even alongside .invalid');
assert.ok(privacyBad.some(e => e.includes('age or grade disclosure')), 'should reject age disclosure in values');

// 4. TOPIC-TRIAGE validation (complete Spec 667 contract + order join)
const triagePath = join(ROOT, 'factory/out/topic-triage/sample.json');
const fakeOrder = {
  id: 'TOPIC-TRIAGE-sample',
  type: 'TOPIC-TRIAGE',
  tier: 'B',
  inputs: {pins: {main: '14e2a811', marble: '96a7933'}, topic_ids: ['mt_AzTrT5ySCx', 'mt_LpSuPgL31x']},
};
const ctxWithSampleOrder = {...ctx, ordersById: new Map([...ctx.ordersById, ['TOPIC-TRIAGE-sample', fakeOrder]])};
const goodTriage = {
  order: 'TOPIC-TRIAGE-sample',
  pins: {main: '14e2a811', marble: '96a7933'},
  open_questions: [],
  rows: [
    {
      topic_id: 'mt_AzTrT5ySCx',
      place: null,
      character: 'Bobbin',
      family: 'C1-I',
      fit: 0,
      hard: ['mt_WRRv1ABECC'],
      soft: ['mt_u6SYiVx7FX'],
      question: 'Needs offline recommender contrast.',
    },
    {
      topic_id: 'mt_LpSuPgL31x',
      place: 'cafe/loft',
      character: 'Dot',
      family: 'M2-I',
      fit: 2,
      hard: ['mt_zuKAX6lcYR'],
      soft: [],
    },
  ],
};
assert.deepEqual(checkTopicTriage(goodTriage, triagePath, ctxWithSampleOrder), []);

// Reject fabricated family, missing character, missing hard/soft, null-place without question, mismatched pins/order, >20 rows
const badTriage = checkTopicTriage({
  order: 'TOPIC-TRIAGE-sample',
  pins: {main: 'deadbee', marble: '96a7933'},
  open_questions: [],
  rows: [
    {topic_id: 'mt_AzTrT5ySCx', place: null, character: '', family: 'Z9-IX', fit: 0},
  ],
}, triagePath, ctxWithSampleOrder);
assert.ok(badTriage.some(e => e.includes('does not match order pin')), 'should reject pin mismatch vs order');
assert.ok(badTriage.some(e => e.includes('missing non-empty "character"')), 'should require character');
assert.ok(badTriage.some(e => e.includes('unknown family')), 'should reject fabricated family');
assert.ok(badTriage.some(e => e.includes('without a row question')), 'should require question on fit 0 / null place');
assert.ok(badTriage.some(e => e.includes('missing required array "hard"')), 'should require hard array');
assert.ok(badTriage.some(e => e.includes('missing ordered topic_id "mt_LpSuPgL31x"')), 'should catch truncated batch');

const badPrereqTriage = checkTopicTriage({
  ...goodTriage,
  rows: [
    {...goodTriage.rows[0], hard: [], soft: ['mt_u6SYiVx7FX', 'mt_u6SYiVx7FX']},
    goodTriage.rows[1],
  ],
}, triagePath, ctxWithSampleOrder);
assert.ok(badPrereqTriage.some(e => e.includes('missing direct hard prerequisite "mt_WRRv1ABECC"')), 'should catch missing hard prereq');
assert.ok(badPrereqTriage.some(e => e.includes('duplicates soft prerequisite "mt_u6SYiVx7FX"')), 'should catch duplicate soft prereq');

const over20 = checkTopicTriage({
  ...goodTriage,
  rows: Array.from({length: 21}, () => ({...goodTriage.rows[1]})),
}, triagePath, ctxWithSampleOrder);
assert.ok(over20.some(e => e.includes('exceeds Spec 667 limit of 20')), 'should enforce 20-row limit');

// 5. PACK-RECON validation (complete Spec 667 contract + shared five-test validator)
const reconPath = join(ROOT, 'factory/out/pack-recon/sample.json');
const sampleInvId = [...ctx.inventoryIds][0];
const validFiveBlock = {
  need: {status: 'met', evidence: 'Two late ducks arrive', path: 'dist/world/loft.mjs'},
  handle: {status: 'met', path: 'dist/world/loft.mjs'},
  demonstration: {status: 'met', evidence: 'Separate tray'},
  different_use: {status: 'later, slice 2', evidence: ''},
  lasts: {status: 'mark only', evidence: 'story.birthday'},
};
const goodRecon = {
  inventory_id: sampleInvId,
  pins: {main: '14e2a811'},
  families: ['M2-I'],
  topic_ids: ['mt_LpSuPgL31x'],
  world_home: 'farm',
  five_tests: validFiveBlock,
  verdict: 'fold',
  slice: '679-one-jug',
  open_questions: [],
};
assert.deepEqual(checkPackRecon(goodRecon, reconPath, ctx), []);

const badRecon = checkPackRecon({
  inventory_id: sampleInvId,
  pins: {main: '14e2a811'},
  families: ['FAKE-1'],
  topic_ids: ['mt_LpSuPgL31x'],
  five_tests: false,
  verdict: 'fold',
  slice: '',
  open_questions: [12],
}, reconPath, ctx);
assert.ok(badRecon.some(e => e.includes('world_home')), 'should require explicit world_home');
assert.ok(badRecon.some(e => e.includes('unknown family')), 'should reject unknown pack family');
assert.ok(badRecon.some(e => e.includes('five-test block must be an object')), 'should reject five_tests: false');
assert.ok(badRecon.some(e => e.includes('requires a non-empty "slice"')), 'should require slice on fold');
assert.ok(badRecon.some(e => e.includes('"open_questions" must be an array of strings')), 'should reject non-string open_questions');

// 6. FIVE-TEST validation (traversal, padded " met ", bad deferral, path-only met)
const fivePath = join(ROOT, 'factory/out/five-test/sample.json');
const goodFive = {
  spec: 'docs/specs/673-late-ducks.md',
  pins: {main: '14e2a811'},
  tests: validFiveBlock,
};
assert.deepEqual(checkFiveTest(goodFive, fivePath, ctx), []);

const badFive = checkFiveTest({
  spec: '..',
  pins: {main: '14e2a811'},
  tests: {
    ...validFiveBlock,
    need: {status: ' met ', evidence: ''},
    handle: {status: 'met', path: 'dist/world'},
    demonstration: {status: 'met', evidence: 'ok', path: ''},
    lasts: {status: 'met', evidence: 'ok', path: null},
    different_use: {status: 'later, slice ???', evidence: ''},
  },
}, fivePath, ctx);
assert.ok(badFive.some(e => e.includes('docs/specs/')), 'should reject traversal/non-spec path');
assert.ok(badFive.some(e => e.includes('without evidence text or a valid repo file path')), 'should catch padded " met "');
assert.ok(badFive.some(e => e.includes('handle path "dist/world" is not a repo-contained regular file')), 'should reject directory as evidence path');
assert.ok(badFive.some(e => e.includes('demonstration path "" is not a repo-contained regular file')), 'should reject empty path even alongside evidence text');
assert.ok(badFive.some(e => e.includes('lasts path "null" is not a repo-contained regular file')), 'should reject explicit null path even alongside evidence text');
assert.ok(badFive.some(e => e.includes('invalid status "later, slice ???"')), 'should require numbered slice deferral');

const badSchemaTypesTriage = checkTopicTriage({
  ...goodTriage,
  rows: [
    {...goodTriage.rows[0], question: 123},
    goodTriage.rows[1],
  ],
}, triagePath, ctxWithSampleOrder);
assert.ok(badSchemaTypesTriage.some(e => e.includes('"question" must be a string')), 'should reject numeric triage question');

const badReconTypes = checkPackRecon({
  ...goodRecon,
  pins: {main: '14e2a811', marble: true},
  verdict: 'keep',
  slice: 42,
}, reconPath, ctx);
assert.ok(badReconTypes.some(e => e.includes('pins.marble')), 'should reject boolean optional pins.marble');
assert.ok(badReconTypes.some(e => e.includes('"slice" must be a non-empty string')), 'should reject numeric slice on keep');

const badFiveTypes = checkFiveTest({
  ...goodFive,
  pins: {main: '14e2a811', marble: false},
  tests: {
    ...validFiveBlock,
    need: {status: 'met', evidence: 99, path: 'dist/world/loft.mjs'},
  },
}, fivePath, ctx);
assert.ok(badFiveTypes.some(e => e.includes('pins.marble')), 'should reject boolean pins.marble on fiveTest');
assert.ok(badFiveTypes.some(e => e.includes('evidence must be a string')), 'should reject numeric evidence alongside valid path');

console.log(`factory-checks ok (${live.counts.orders} live orders, ${live.counts.topicTriage} triage files, all boundary regressions passed).`);
