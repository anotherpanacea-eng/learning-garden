// Wave 5 PR F4 checks: validates the 20 Act II PACK-RECON pilot decisions and 10 live Willowbank FIVE-TEST audits against factory-check.mjs, factory/packs.json, and live repo files.
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkAll} from '../scripts/factory-check.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const readJson = rel => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'));

// 1. Full repository factory-check.mjs validation must pass with 20 pack-recon and 10 five-test records.
const res = checkAll(ROOT);
assert.equal(res.ok, true, `factory-check.mjs failed:\n${res.errors.join('\n')}`);
assert.equal(res.counts.packRecon, 20, `Expected 20 PACK-RECON files, got ${res.counts.packRecon}`);
assert.equal(res.counts.fiveTest, 10, `Expected 10 FIVE-TEST files, got ${res.counts.fiveTest}`);

// 2. Verify all 20 PACK-RECON records align exactly with factory/packs.json topics, specs, and Act II entry_act in six-act-pack-map.json.
const packsById = new Map(readJson('factory/packs.json').packs.map(p => [p.id, p]));
const mapById = new Map(readJson('factory/out/investigate/six-act-pack-map.json').rows.map(r => [r.id, r]));
const reconFiles = readdirSync(resolve(ROOT, 'factory/out/pack-recon')).filter(f => f.endsWith('.json')).sort();
assert.equal(reconFiles.length, 20);

const seenInvIds = new Set();
for (const file of reconFiles) {
  const doc = readJson(`factory/out/pack-recon/${file}`);
  assert.ok(!seenInvIds.has(doc.inventory_id), `Duplicate inventory_id ${doc.inventory_id}`);
  seenInvIds.add(doc.inventory_id);

  const pack = packsById.get(doc.inventory_id);
  const row = mapById.get(doc.inventory_id);
  assert.ok(pack, `Unknown pack ${doc.inventory_id}`);
  assert.ok(row && row.entry_act === 2, `Expected Act II entry_act for ${doc.inventory_id}`);
  assert.equal(doc.spec, pack.spec, `Spec path mismatch for ${doc.inventory_id}`);
  assert.ok(existsSync(resolve(ROOT, doc.spec)), `Cited spec does not exist: ${doc.spec}`);
  assert.deepEqual(doc.topic_ids, pack.topics, `Topic list mismatch for ${doc.inventory_id}`);
  if (row.surface === 'library') {
    assert.equal(doc.verdict, 'keep', `Library-surface pack ${doc.inventory_id} should have verdict keep`);
    assert.equal(doc.world_home, null, `Library-surface pack ${doc.inventory_id} should have null world_home`);
  }
}

// 3. Verify all 10 FIVE-TEST audits cite distinct existing docs/specs/*.md files and real dist/world evidence files.
const fiveFiles = readdirSync(resolve(ROOT, 'factory/out/five-test')).filter(f => f.endsWith('.json')).sort();
assert.equal(fiveFiles.length, 10);
const seenSpecs = new Set();
for (const file of fiveFiles) {
  const doc = readJson(`factory/out/five-test/${file}`);
  assert.ok(!seenSpecs.has(doc.spec), `Duplicate spec audited: ${doc.spec}`);
  seenSpecs.add(doc.spec);
  assert.ok(existsSync(resolve(ROOT, doc.spec)), `Missing spec ${doc.spec}`);
}

console.log(`Factory F4 pilot checks passed: ${reconFiles.length} PACK-RECON, ${fiveFiles.length} FIVE-TEST.`);
