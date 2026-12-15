import assert from 'node:assert/strict';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  checkAll, checkFiveTest, checkOrder, checkPackRecon, checkTopicTriage, loadContext,
} from '../scripts/factory-check.mjs';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));
const ctx = loadContext(ROOT);

// 1. Real repository orders and outputs pass cleanly
const live = checkAll(ROOT);
assert.equal(live.ok, true, `Expected live factory files to pass:\n${live.errors.join('\n')}`);
assert.ok(live.counts.orders >= 60, `Expected at least 60 orders, got ${live.counts.orders}`);
assert.ok(live.counts.topicTriage >= 2, `Expected at least 2 topic-triage outputs, got ${live.counts.topicTriage}`);

// 2. Order validation catches structural, vocabulary, asset, naming, and privacy defects
const goodOrderPath = join(ROOT, 'factory/orders/sample-batch/SLICE-SPEC-sample.json');
const baseOrder = {
  id: 'SLICE-SPEC-sample',
  type: 'SLICE-SPEC',
  tier: 'A',
  batch: 'sample-batch',
  inputs: {pins: {main: '14e2a811'}},
  output: 'docs/specs/999-sample.md',
  checks: ['node scripts/factory-check.mjs'],
  accept: 'Independent review.',
  forbid: ['No personal data'],
};
assert.deepEqual(checkOrder(baseOrder, goodOrderPath, ctx), []);

// Bad type and tier
const badType = checkOrder({...baseOrder, type: 'BOGUS', tier: 'Z'}, goodOrderPath, ctx);
assert.ok(badType.some(e => e.includes('invalid type')), 'should reject unknown task type');
assert.ok(badType.some(e => e.includes('invalid tier')), 'should reject unknown tier');

// Filename and batch mismatch
const mismatchPath = join(ROOT, 'factory/orders/other-batch/WRONG-NAME.json');
const mismatch = checkOrder(baseOrder, mismatchPath, ctx);
assert.ok(mismatch.some(e => e.includes('filename stem')), 'should reject filename/id mismatch');
assert.ok(mismatch.some(e => e.includes('parent directory')), 'should reject batch/dir mismatch');

// ART-GEN with unknown manifest asset
const badArtPath = join(ROOT, 'factory/orders/sample-batch/ART-GEN-missing.json');
const badArt = checkOrder({
  ...baseOrder,
  id: 'ART-GEN-missing',
  type: 'ART-GEN',
  tier: 'M',
  inputs: {pins: {main: '14e2a811'}, assets: ['not-a-manifest-asset']},
}, badArtPath, ctx);
assert.ok(badArt.some(e => e.includes('art-manifest.json')), 'should reject unknown ART-GEN asset');

// Privacy / machine-local path leak
const leakyOrder = checkOrder({
  ...baseOrder,
  output: 'D:\\private\\secret.md',
}, goodOrderPath, ctx);
assert.ok(leakyOrder.some(e => e.includes('machine-local absolute path')), 'should reject local Windows paths');

// 3. TOPIC-TRIAGE validation catches unpinned IDs, bad places, non-zero fit with null place, and wrong edges
const triagePath = join(ROOT, 'factory/out/topic-triage/sample.json');
const goodTriage = {
  order: 'TOPIC-TRIAGE-sample',
  pins: {main: '14e2a811', marble: '96a7933'},
  open_questions: [],
  rows: [
    {
      topic_id: 'mt_AzTrT5ySCx',
      place: null,
      fit: 0,
      hard: ['mt_WRRv1ABECC'],
      soft: ['mt_u6SYiVx7FX'],
    },
    {
      topic_id: 'mt_LpSuPgL31x',
      place: 'cafe/loft',
      fit: 2,
      hard: ['mt_zuKAX6lcYR'],
      soft: [],
    },
  ],
};
assert.deepEqual(checkTopicTriage(goodTriage, triagePath, ctx), []);

const badTriage = checkTopicTriage({
  ...goodTriage,
  rows: [
    {topic_id: 'mt_NOT_REAL', place: 'atlantis', fit: 3, hard: ['mt_NOPE'], soft: []},
    {topic_id: 'mt_AzTrT5ySCx', place: null, fit: 1, hard: ['mt_LpSuPgL31x'], soft: []},
  ],
}, triagePath, ctx);
assert.ok(badTriage.some(e => e.includes('unpinned topic_id')), 'should reject unpinned topic_id');
assert.ok(badTriage.some(e => e.includes('unknown place')), 'should reject invented stop');
assert.ok(badTriage.some(e => e.includes('fit must be integer')), 'should reject out-of-range fit');
assert.ok(badTriage.some(e => e.includes('null place with non-zero fit')), 'should reject null place with fit > 0');
assert.ok(badTriage.some(e => e.includes('not a direct hard edge')), 'should reject fabricated hard edge');

// 4. PACK-RECON validation
const reconPath = join(ROOT, 'factory/out/pack-recon/sample.json');
const sampleInvId = [...ctx.inventoryIds][0];
const goodRecon = {
  inventory_id: sampleInvId,
  pins: {main: '14e2a811'},
  verdict: 'fold',
  slice: '679-one-jug',
  world_home: 'farm',
  topic_ids: ['mt_LpSuPgL31x'],
  open_questions: [],
};
assert.deepEqual(checkPackRecon(goodRecon, reconPath, ctx), []);

const badRecon = checkPackRecon({
  ...goodRecon,
  inventory_id: 'pack-does-not-exist',
  verdict: 'fold',
  slice: '',
  world_home: 'nowhere',
}, reconPath, ctx);
assert.ok(badRecon.some(e => e.includes('factory/packs.json')), 'should reject unknown inventory_id');
assert.ok(badRecon.some(e => e.includes('requires a non-empty "slice"')), 'should require slice on fold');
assert.ok(badRecon.some(e => e.includes('unknown world_home')), 'should reject unknown world_home');

// 5. FIVE-TEST validation
const fivePath = join(ROOT, 'factory/out/five-test/sample.json');
const goodFive = {
  spec: 'docs/specs/673-late-ducks.md',
  pins: {main: '14e2a811'},
  tests: {
    need: {status: 'met', evidence: 'Two late ducks arrive at interval', path: 'dist/world/loft.mjs'},
    handle: {status: 'met', evidence: 'Scoop buttons and batch button'},
    demonstration: {status: 'met', evidence: 'Separate demonstration tray'},
    different_use: {status: 'later, slice 2', evidence: ''},
    lasts: {status: 'mark only', evidence: 'story.birthday'},
  },
};
assert.deepEqual(checkFiveTest(goodFive, fivePath, ctx), []);

const badFive = checkFiveTest({
  ...goodFive,
  spec: 'docs/specs/does-not-exist.md',
  tests: {
    ...goodFive.tests,
    need: {status: 'met', evidence: '', path: 'dist/world/missing-file.mjs'},
    handle: {status: 'passed', evidence: 'ok'},
  },
}, fivePath, ctx);
assert.ok(badFive.some(e => e.includes('spec path')), 'should reject missing spec file');
assert.ok(badFive.some(e => e.includes('without evidence')), 'should require evidence on met');
assert.ok(badFive.some(e => e.includes('evidence path')), 'should reject missing evidence path');
assert.ok(badFive.some(e => e.includes('invalid status')), 'should reject invalid five-test status');

console.log(`factory-checks ok (${live.counts.orders} live orders, ${live.counts.topicTriage} triage files, synthetic boundary checks passed).`);
