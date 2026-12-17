// Wave 5 PR F4 checks: validates the 20 pilot Act II PACK-RECON decisions and 10 live Willowbank FIVE-TEST audits
// by explicit pilot identity (independent of future batches) plus repository-wide scripts/factory-check.mjs.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkAll} from '../scripts/factory-check.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const readJson = rel => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'));

const PILOT_PACK_IDS = [
  'pack-133', 'pack-134', 'pack-140', 'pack-141', 'pack-142',
  'pack-143', 'pack-146', 'pack-147', 'pack-148', 'pack-150',
  'pack-154', 'pack-156', 'pack-159', 'pack-162', 'pack-175',
  'pack-181', 'pack-185', 'pack-187', 'pack-188', 'pack-190',
];

const PILOT_FIVE_TESTS = [
  ['612-cauldron-barn.json', 'docs/specs/612-world-first-cauldron-round.md'],
  ['623-millers-cart.json', 'docs/specs/623-millers-cart.md'],
  ['625-reed-post.json', 'docs/specs/625-reed-post.md'],
  ['626-leons-bell-boat.json', 'docs/specs/626-leons-bell-boat.md'],
  ['628-lucies-bookstall.json', 'docs/specs/628-lucies-bookstall.md'],
  ['646-wicks-shadow-theatre.json', 'docs/specs/646-wicks-shadow-theatre.md'],
  ['672-nile-cards.json', 'docs/specs/672-nile-cards.md'],
  ['673-late-ducks.json', 'docs/specs/673-late-ducks.md'],
  ['674-bakers-change.json', 'docs/specs/674-bakers-change.md'],
  ['675-bobbins-parcel.json', 'docs/specs/675-bobbins-parcel.md'],
];

// 1. Full repository factory-check.mjs validation must pass cleanly (without freezing future batch counts).
const res = checkAll(ROOT);
assert.equal(res.ok, true, `factory-check.mjs failed:\n${res.errors.join('\n')}`);
assert.ok(res.counts.packRecon >= PILOT_PACK_IDS.length, `Expected >= ${PILOT_PACK_IDS.length} PACK-RECON files`);
assert.ok(res.counts.fiveTest >= PILOT_FIVE_TESTS.length, `Expected >= ${PILOT_FIVE_TESTS.length} FIVE-TEST files`);

// 2. Verify all 20 pilot PACK-RECON records by exact identity against factory/packs.json & six-act-pack-map.json.
const packsById = new Map(readJson('factory/packs.json').packs.map(p => [p.id, p]));
const mapById = new Map(readJson('factory/out/investigate/six-act-pack-map.json').rows.map(r => [r.id, r]));

for (const invId of PILOT_PACK_IDS) {
  const rel = `factory/out/pack-recon/${invId}.json`;
  assert.ok(existsSync(resolve(ROOT, rel)), `Missing pilot PACK-RECON file ${rel}`);
  const doc = readJson(rel);
  assert.equal(doc.inventory_id, invId, `Inventory ID mismatch in ${rel}`);

  const pack = packsById.get(invId);
  const row = mapById.get(invId);
  assert.ok(pack, `Unknown pack ${invId}`);
  assert.ok(row && row.entry_act === 2, `Expected Act II entry_act for ${invId}`);
  assert.equal(doc.spec, pack.spec, `Spec path mismatch for ${invId}`);
  assert.ok(existsSync(resolve(ROOT, doc.spec)), `Cited spec does not exist: ${doc.spec}`);
  assert.deepEqual(doc.topic_ids, pack.topics, `Topic list mismatch for ${invId}`);
  if (row.surface === 'library') {
    assert.equal(doc.verdict, 'keep', `Library-surface pack ${invId} must have verdict keep`);
    assert.equal(doc.world_home, null, `Library-surface pack ${invId} must have null world_home`);
  }
}

// 3. Verify all 10 pilot FIVE-TEST records by exact filename -> expected spec identity (blocks silent substitution!).
for (const [file, expectedSpec] of PILOT_FIVE_TESTS) {
  const rel = `factory/out/five-test/${file}`;
  assert.ok(existsSync(resolve(ROOT, rel)), `Missing pilot FIVE-TEST file ${rel}`);
  const doc = readJson(rel);
  assert.equal(doc.spec, expectedSpec, `Spec identity mismatch in ${rel}: expected ${expectedSpec}, got ${doc.spec}`);
  assert.ok(existsSync(resolve(ROOT, doc.spec)), `Missing spec ${doc.spec}`);
}

console.log(`Factory F4 pilot checks passed: ${PILOT_PACK_IDS.length} PACK-RECON, ${PILOT_FIVE_TESTS.length} FIVE-TEST.`);
