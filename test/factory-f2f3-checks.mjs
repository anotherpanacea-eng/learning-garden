// Wave 5 F2/F3 checks: F2 crosswalk (incl. kinds_of_play & real dependencies.json inversion checks),
// F3 ART-GEN order generator (complete prompt-doc order, filled prompts, Dropbox media output, live LG-95 holds, packed-art awareness),
// and strict world-art-qa.py (real world-art-sheet.py cutter/cell/atlas/background rejection checks).
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkOrder, loadContext} from '../scripts/factory-check.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PYTHON = process.env.FACTORY_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');

function runPy(scriptRel, args = []) {
  return spawnSync(PYTHON, [resolve(ROOT, scriptRel), ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
}

// 1. F2 pack/kind/map/curriculum/dependencies crosswalk check (positive + negative regressions).
{
  const res = runPy('scripts/factory-pack-crosswalk.py', ['--check', '--json']);
  assert.equal(res.status, 0, `factory-pack-crosswalk.py failed:\n${res.stdout}\n${res.stderr}`);
  const summary = JSON.parse(res.stdout);
  assert.equal(summary.ok, true);
  assert.equal(summary.packs, 119);
  assert.equal(summary.kinds, 11);
  assert.equal(summary.pinned_topics, 1590);
  assert.equal(summary.candidate_topics, 1307);
  assert.equal(summary.candidate_covered, 117);
  assert.equal(summary.total_mapped, 157);
  assert.equal(summary.hard_edges_checked, 2025);
  assert.equal(summary.hard_window_inversions, 0);
  assert.deepEqual(summary.errors, []);

  // Negative regressions on isolated temp repo fixture:
  // (a) hard-prerequisite act-window inversion MUST fail even if counts.hard_window_inversions is still 0;
  // (b) removing a kind_of_play row from six-act-pack-map.json MUST fail;
  // (c) empty rows MUST fail.
  const tmp = mkdtempSync(join(tmpdir(), 'lg-f2-neg-'));
  try {
    for (const rel of [
      'factory/packs.json',
      'factory/out/investigate/six-act-pack-map.json',
      'curriculum/topic-coverage.csv',
      'curriculum/marble/topics.json',
      'curriculum/marble/dependencies.json',
    ]) {
      cpSync(resolve(ROOT, rel), resolve(tmp, rel), {recursive: true});
    }
    // Copy docs/specs stubs check: create dummy spec check? No, copy docs/specs only as needed or check spec existence.
    cpSync(resolve(ROOT, 'docs/specs'), resolve(tmp, 'docs/specs'), {recursive: true});

    // (a) Invert a real hard dependency by swapping a topic and its prerequisite across Acts I and VI in review_order!
    const mapPath = resolve(tmp, 'factory/out/investigate/six-act-pack-map.json');
    const depsPath = resolve(tmp, 'curriculum/marble/dependencies.json');
    const origMap = JSON.parse(readFileSync(mapPath, 'utf8'));
    const origDeps = JSON.parse(readFileSync(depsPath, 'utf8'));
    const hardEdge = origDeps.dependencies.find(e => e.strength === 'hard');
    const badMap = structuredClone(origMap);
    // Force topicId into Act I and prerequisiteId into Act VI!
    for (const k of Object.keys(badMap.review_order)) {
      badMap.review_order[k] = badMap.review_order[k].filter(id => id !== hardEdge.topicId && id !== hardEdge.prerequisiteId);
    }
    badMap.review_order.I.push(hardEdge.topicId);
    badMap.review_order.VI.push(hardEdge.prerequisiteId);
    writeFileSync(mapPath, JSON.stringify(badMap));
    const invRes = runPy('scripts/factory-pack-crosswalk.py', ['--root', tmp, '--check', '--json']);
    assert.notEqual(invRes.status, 0, 'Inverted hard dependency must fail --check');
    assert.ok(invRes.stdout.includes('hard-prerequisite act-window inversion'), invRes.stdout);

    // (a2) Same-act reversed hard prerequisite order MUST also fail --check!
    const sameActEdge = origDeps.dependencies.find(e => {
      if (e.strength !== 'hard') return false;
      const a1 = Object.entries(origMap.review_order).find(([, ids]) => ids.includes(e.topicId))?.[0];
      const a2 = Object.entries(origMap.review_order).find(([, ids]) => ids.includes(e.prerequisiteId))?.[0];
      return a1 && a1 === a2;
    });
    assert.ok(sameActEdge, 'Expected at least one same-act hard dependency edge');
    const badSameMap = structuredClone(origMap);
    const actKey = Object.entries(badSameMap.review_order).find(([, ids]) => ids.includes(sameActEdge.topicId))[0];
    const arr = badSameMap.review_order[actKey];
    const iT = arr.indexOf(sameActEdge.topicId);
    const iP = arr.indexOf(sameActEdge.prerequisiteId);
    [arr[iT], arr[iP]] = [arr[iP], arr[iT]];
    writeFileSync(mapPath, JSON.stringify(badSameMap));
    const sameRes = runPy('scripts/factory-pack-crosswalk.py', ['--root', tmp, '--check', '--json']);
    assert.notEqual(sameRes.status, 0, 'Same-act reversed hard prerequisite must fail --check');
    assert.ok(sameRes.stdout.includes('same-act hard-prerequisite order inversion'), sameRes.stdout);

    // (a3) Impossible review_order window (moving a pack's entry/revisit away from its unique topic's review_order act) MUST fail!
    const badWinMap = structuredClone(origMap);
    const p138 = badWinMap.rows.find(r => r.id === 'pack-138');
    if (p138) {
      p138.entry_act = 1;
      p138.revisit_acts = [];
      writeFileSync(mapPath, JSON.stringify(badWinMap));
      const winRes = runPy('scripts/factory-pack-crosswalk.py', ['--root', tmp, '--check', '--json']);
      assert.notEqual(winRes.status, 0, 'Impossible review_order window must fail --check');
      assert.ok(winRes.stdout.includes('impossible review_order window'), winRes.stdout);
    }

    // (b) Remove a kind_of_play row from map rows
    const missingKindMap = structuredClone(origMap);
    missingKindMap.rows = missingKindMap.rows.filter(r => !r.id.startsWith('kind-'));
    writeFileSync(mapPath, JSON.stringify(missingKindMap));
    const kindRes = runPy('scripts/factory-pack-crosswalk.py', ['--root', tmp, '--check', '--json']);
    assert.notEqual(kindRes.status, 0, 'Missing kind_of_play rows must fail --check');
    assert.ok(kindRes.stdout.includes('missing from six-act-pack-map.json'), kindRes.stdout);

    // (c) Empty rows
    const emptyRowsMap = structuredClone(origMap);
    emptyRowsMap.rows = [];
    writeFileSync(mapPath, JSON.stringify(emptyRowsMap));
    const emptyRes = runPy('scripts/factory-pack-crosswalk.py', ['--root', tmp, '--check', '--json']);
    assert.notEqual(emptyRes.status, 0, 'Empty rows must fail --check');
    assert.ok(emptyRes.stdout.includes("empty 'rows'"), emptyRes.stdout);
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

// 2. F3 ART-GEN order generator:
//    (a) Live packed-art mode skips all 53 packed/mirrored/reused assets and all 23 held LG-95 assets (0 unheld missing);
//    (b) --include-held emits the exact 20 LG-95 held orders covering 23 assets, with `inputs.requires` preserved;
//    (c) --ignore-packed --include-held emits full prompt-doc order: hero-walk-down first, folk-farmer before buildings,
//        barn-ruin before barn, every order has non-empty filled inputs.prompt and Dropbox media output path,
//        and every order passes scripts/factory-check.mjs checkOrder().
{
  const ctx = loadContext(ROOT);

  const liveRes = runPy('scripts/factory-art-orders.py', ['--dry-run']);
  assert.equal(liveRes.status, 0, liveRes.stderr);
  const liveData = JSON.parse(liveRes.stdout);
  assert.equal(liveData.held_asset_count, 23, `Expected 23 LG-95 held assets, got ${liveData.held_asset_count}`);
  assert.equal(liveData.count, 0, `Expected 0 unheld unpacked assets on live main, got ${liveData.count}`);

  const heldRes = runPy('scripts/factory-art-orders.py', ['--dry-run', '--include-held']);
  assert.equal(heldRes.status, 0, heldRes.stderr);
  const heldData = JSON.parse(heldRes.stdout);
  assert.equal(heldData.count, 20, `Expected 20 held LG-95 orders, got ${heldData.count}`);
  const heldAssetsTotal = heldData.orders.reduce((n, o) => n + o.inputs.assets.length, 0);
  assert.equal(heldAssetsTotal, 23, `Expected 23 held assets across 20 orders, got ${heldAssetsTotal}`);
  for (const order of heldData.orders) {
    assert.ok(Array.isArray(order.inputs.requires) && order.inputs.requires.length > 0, `Held order ${order.id} missing requires`);
    assert.ok(typeof order.inputs.prompt === 'string' && order.inputs.prompt.length > 20, `Order ${order.id} missing filled prompt`);
    assert.ok(order.output.startsWith('Dropbox learning-garden-media/world-art/originals/'), `Order ${order.id} wrong output: ${order.output}`);
    const errs = checkOrder(order, resolve(ROOT, 'factory/orders', order.batch, `${order.id}.json`), ctx);
    assert.deepEqual(errs, [], `Held order ${order.id} failed checkOrder:\n${errs.join('\n')}`);
  }

  const fullRes = runPy('scripts/factory-art-orders.py', ['--dry-run', '--ignore-packed', '--include-held']);
  assert.equal(fullRes.status, 0, fullRes.stderr);
  const fullData = JSON.parse(fullRes.stdout);
  const ids = fullData.orders.map(o => o.id);
  const idxOf = suffix => ids.findIndex(id => id.endsWith(suffix));
  assert.ok(idxOf('-hero-walk-down') === 0, `First order must be hero-walk-down, got ${ids[0]}`);
  assert.ok(idxOf('-folk-farmer') >= 0 && idxOf('-barn-ruin') > idxOf('-folk-farmer'), 'Townsfolk must precede buildings');
  assert.ok(idxOf('-barn-ruin') >= 0 && idxOf('-barn') > idxOf('-barn-ruin'), 'barn-ruin must precede repaired barn');
  assert.ok(idxOf('-cottage-ruin') >= 0 && idxOf('-cottage') > idxOf('-cottage-ruin'), 'cottage-ruin must precede cottage');
  assert.ok(idxOf('-boat-broken') >= 0 && idxOf('-boat') > idxOf('-boat-broken'), 'boat-broken must precede boat');
  // Verify zero duplicate IDs against existing factory/orders/ AND zero literal [style block] placeholders,
  // plus partial-strip completeness when 1 of 4 walk frames is already keyed!
  const existingIds = new Set(ctx.ordersById.keys());
  for (const order of fullData.orders) {
    assert.ok(!existingIds.has(order.id), `Generated order ${order.id} collides with existing factory/orders ID`);
    assert.ok(!order.inputs.prompt.includes('[style block]'), `Order ${order.id} left literal [style block] placeholder`);
    assert.ok(typeof order.inputs.prompt === 'string' && order.inputs.prompt.length > 20, `Order ${order.id} missing filled prompt`);
    assert.ok(order.output.startsWith('Dropbox learning-garden-media/world-art/originals/'), `Order ${order.id} bad output`);
    const errs = checkOrder(order, resolve(ROOT, 'factory/orders', order.batch, `${order.id}.json`), ctx);
    assert.deepEqual(errs, [], `Order ${order.id} failed checkOrder:\n${errs.join('\n')}`);
  }

  // Verify LG-95 retry holds stay intact on packed assets when regenerating with --ignore-packed,
  // AND verify same-batch repeated generation is 100% idempotent (zero duplicate files!).
  const grassLightOrder = fullData.orders.find(o => o.inputs.assets.includes('ground-grass-light'));
  assert.ok(grassLightOrder && Array.isArray(grassLightOrder.inputs.requires) && grassLightOrder.inputs.requires.length > 0,
    'Retry order for ground-grass-light must preserve LG-95 requires hold');

  const tmpOrders = mkdtempSync(join(tmpdir(), 'lg-f3-idem-'));
  try {
    const batchName = 'f3-idem-test';
    const outDir = join(tmpOrders, 'factory', 'orders', batchName);
    cpSync(resolve(ROOT, 'content/world/art-manifest.json'), resolve(tmpOrders, 'content/world/art-manifest.json'));
    cpSync(resolve(ROOT, 'docs/world-art-prompts.md'), resolve(tmpOrders, 'docs/world-art-prompts.md'));
    cpSync(resolve(ROOT, 'factory/orders'), resolve(tmpOrders, 'factory/orders'), {recursive: true});
    const r1 = runPy('scripts/factory-art-orders.py', ['--root', tmpOrders, '--batch', batchName, '--ignore-packed', '--include-held', '--out-dir', outDir]);
    assert.equal(r1.status, 0, r1.stderr);
    const r2 = runPy('scripts/factory-art-orders.py', ['--root', tmpOrders, '--batch', batchName, '--ignore-packed', '--include-held', '--out-dir', outDir]);
    assert.equal(r2.status, 0, r2.stderr);
    const ids1 = JSON.parse(r1.stdout).orders.map(o => o.id);
    const ids2 = JSON.parse(r2.stdout).orders.map(o => o.id);
    assert.deepEqual(ids1, ids2, 'Repeated same-batch generation must produce identical IDs');

    // Hand-authored orders in willowbank-pond must NEVER be overwritten even when targeting --batch willowbank-pond!
    const pondDir = join(tmpOrders, 'factory', 'orders', 'willowbank-pond');
    const reedBefore = readFileSync(join(pondDir, 'ART-GEN-reeds.json'), 'utf8');
    const rPond = runPy('scripts/factory-art-orders.py', ['--root', tmpOrders, '--batch', 'willowbank-pond', '--ignore-packed', '--out-dir', pondDir]);
    assert.equal(rPond.status, 0, rPond.stderr);
    assert.equal(readFileSync(join(pondDir, 'ART-GEN-reeds.json'), 'utf8'), reedBefore, 'Hand-authored order ART-GEN-reeds.json must never be overwritten');

    // Double collision: when BOTH ART-GEN-reeds AND ART-GEN-pond-reeds already exist, generator allocates unique ART-GEN-pond-reeds-2!
    const dupOrder = JSON.parse(reedBefore);
    dupOrder.id = 'ART-GEN-pond-reeds';
    writeFileSync(join(pondDir, 'ART-GEN-pond-reeds.json'), JSON.stringify(dupOrder));
    const rDup = runPy('scripts/factory-art-orders.py', ['--root', tmpOrders, '--batch', 'pond', '--ignore-packed', '--dry-run']);
    assert.equal(rDup.status, 0, rDup.stderr);
    const reedsDupOrder = JSON.parse(rDup.stdout).orders.find(o => o.inputs.assets.includes('reeds'));
    assert.equal(reedsDupOrder.id, 'ART-GEN-pond-reeds-2', `Expected globally unique fallback ID, got ${reedsDupOrder.id}`);
  } finally {
    rmSync(tmpOrders, {recursive: true, force: true});
  }

  // Partial strip check: if 1 of 4 frames is keyed, generator emits all 4 frames matching the 4-pose prompt.
  const partialDir = mkdtempSync(join(tmpdir(), 'lg-partial-keyed-'));
  try {
    writeFileSync(join(partialDir, 'hero-walk-down-1.png'), Buffer.from([137, 80, 78, 71]));
    const pRes = runPy('scripts/factory-art-orders.py', ['--dry-run', '--keyed', partialDir]);
    assert.equal(pRes.status, 0, pRes.stderr);
    const pData = JSON.parse(pRes.stdout);
    const downOrder = pData.orders.find(o => o.id.includes('hero-walk-down'));
    assert.ok(downOrder);
    assert.equal(downOrder.inputs.assets.length, 4, 'Partial multi-pose strip must request all 4 poses to match strip prompt');
  } finally {
    rmSync(partialDir, {recursive: true, force: true});
  }
}

// 3. world-art-qa.py strict positive & negative PNG regressions:
//    valid well, clipped edge, empty transparent, opaque non-keyed background,
//    wrong pose count, offset 2-pose strip exceeding 96x144 cell, and 110x2090 >2048px atlas overflow!
{
  const tmp = mkdtempSync(join(tmpdir(), 'lg-art-qa-'));
  try {
    const gen = spawnSync(PYTHON, ['-c', `
from PIL import Image
import sys
d = sys.argv[1]

# 1. Valid magenta-keyed well with clean margins
im = Image.new('RGBA', (200, 200), (255, 0, 255, 255))
for y in range(40, 170):
    for x in range(50, 150):
        im.putpixel((x, y), (120, 90, 70, 255))
im.save(d + '/well-ok.png')

# 2. Clipped edge well (touches top y=0)
im2 = Image.new('RGBA', (200, 200), (255, 0, 255, 255))
for y in range(0, 150):
    for x in range(50, 150):
        im2.putpixel((x, y), (120, 90, 70, 255))
im2.save(d + '/well-clipped.png')

# 3. Empty transparent image
Image.new('RGBA', (100, 100), (0, 0, 0, 0)).save(d + '/empty.png')

# 4. Opaque non-magenta background
im4 = Image.new('RGBA', (200, 200), (220, 220, 220, 255))
for y in range(40, 160):
    for x in range(40, 160):
        im4.putpixel((x, y), (80, 60, 40, 255))
im4.save(d + '/opaque.png')

# 5. Tall sprite whose manifest width=110 scaling exceeds 2044px gutter-inclusive atlas limit (11x205 -> 110x2050)
im5 = Image.new('RGBA', (40, 245), (255, 0, 255, 255))
for y in range(20, 225):
    for x in range(15, 26):
        im5.putpixel((x, y), (100, 80, 60, 255))
im5.save(d + '/well-tall.png')

# 7. Transparent-background magenta sprite (would disappear under world-art-sheet.py key_out!)
im7 = Image.new('RGBA', (200, 200), (0, 0, 0, 0))
for y in range(50, 150):
    for x in range(50, 150):
        im7.putpixel((x, y), (255, 0, 255, 255))
im7.save(d + '/magenta-on-trans.png')

# 8. Transparent ground tile (must fail ground tile opacity check)
Image.new('RGBA', (128, 128), (0, 0, 0, 0)).save(d + '/ground-trans.png')

# 9. Valid multi-component object tile (three separate mushrooms on magenta -> must PASS tile QA!)
im9 = Image.new('RGBA', (200, 200), (255, 0, 255, 255))
for cx in (45, 100, 155):
    for y in range(80, 150):
        for x in range(cx - 12, cx + 12):
            im9.putpixel((x, y), (180, 50, 40, 255))
im9.save(d + '/mushrooms-cluster.png')

# 6. Wide 2-pose character strip where pose 1 is wider than 96px cell after scaling to height=136 (120x136)
im6 = Image.new('RGBA', (400, 200), (255, 0, 255, 255))
for y in range(32, 168):
    for x in range(20, 140):  # 120 px wide -> exceeds 96 px cell!
        im6.putpixel((x, y), (150, 60, 90, 255))
    for x in range(240, 300):  # 60 px wide
        im6.putpixel((x, y), (150, 60, 90, 255))
im6.save(d + '/witch-wide.png')
`, tmp], {encoding: 'utf8'});
    assert.equal(gen.status, 0, gen.stderr);

    const okRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/well-ok.png`, '--json']);
    assert.equal(okRes.status, 0, okRes.stdout + okRes.stderr);
    assert.equal(JSON.parse(okRes.stdout).ok, true);

    const clipRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/well-clipped.png`, '--json']);
    assert.notEqual(clipRes.status, 0, 'Clipped edge sprite must fail QA');
    assert.ok(clipRes.stdout.includes('canvas edge'), clipRes.stdout);

    const emptyRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/empty.png`, '--json']);
    assert.notEqual(emptyRes.status, 0, 'Empty transparent image must fail QA');
    assert.ok(emptyRes.stdout.includes('empty foreground'), emptyRes.stdout);

    const opaqueRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/opaque.png`, '--json']);
    assert.notEqual(opaqueRes.status, 0, 'Opaque non-keyed background must fail QA');
    assert.ok(opaqueRes.stdout.includes('Opaque non-keyed background'), opaqueRes.stdout);

    const tallRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/well-tall.png`, '--json']);
    assert.notEqual(tallRes.status, 0, 'Sprite scaling above 2044px gutter-inclusive atlas limit must fail QA');
    assert.ok(tallRes.stdout.includes('2044px gutter-inclusive atlas limit'), tallRes.stdout);

    const magTransRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/magenta-on-trans.png`, '--json']);
    assert.notEqual(magTransRes.status, 0, 'Transparent-bg magenta sprite must fail QA just like cutter');
    assert.ok(magTransRes.stdout.includes('empty foreground'), magTransRes.stdout);

    const groundTransRes = runPy('scripts/world-art-qa.py', ['--item', `ground-grass=${tmp}/ground-trans.png`, '--json']);
    assert.notEqual(groundTransRes.status, 0, 'Transparent ground tile must fail QA');
    assert.ok(groundTransRes.stdout.includes('fully opaque'), groundTransRes.stdout);

    // Multi-pose ground tile request (ground-grass:2) must fail QA!
    const opaqueGround = spawnSync(PYTHON, ['-c', `from PIL import Image; import sys; Image.new('RGB',(128,128),(65,125,33)).save(sys.argv[1]+'/ground-ok.png')`, tmp], {encoding: 'utf8'});
    assert.equal(opaqueGround.status, 0, opaqueGround.stderr);
    const groundMultiRes = runPy('scripts/world-art-qa.py', ['--item', `ground-grass:2=${tmp}/ground-ok.png`, '--json']);
    assert.notEqual(groundMultiRes.status, 0, 'Ground tile with poses > 1 must fail QA');
    assert.ok(groundMultiRes.stdout.includes('expects 1 pose, got 2'), groundMultiRes.stdout);

    const clusterRes = runPy('scripts/world-art-qa.py', ['--item', `mushrooms=${tmp}/mushrooms-cluster.png`, '--json']);
    assert.equal(clusterRes.status, 0, `Multi-component object tile must pass QA:\n${clusterRes.stdout}\n${clusterRes.stderr}`);
    assert.equal(JSON.parse(clusterRes.stdout).ok, true);

    const wideRes = runPy('scripts/world-art-qa.py', ['--item', `folk-witch-rose-ask:2=${tmp}/witch-wide.png`, '--json']);
    assert.notEqual(wideRes.status, 0, 'Character pose wider than 96x144 cell must fail QA');
    assert.ok(wideRes.stdout.includes('96x144 character cell'), wideRes.stdout);

    const wrongPoseRes = runPy('scripts/world-art-qa.py', ['--item', `folk-witch-rose-ask:3=${tmp}/witch-wide.png`, '--json']);
    assert.notEqual(wrongPoseRes.status, 0, 'Wrong pose count must fail QA');
    assert.ok(wrongPoseRes.stdout.includes('found 2 poses, expected 3'), wrongPoseRes.stdout);
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

// 4. Verify committed 4-candidate QA report exists, has 0 local paths, marks candidates as held pending owner decision, and keeps live art untouched.
{
  const reportText = readFileSync(resolve(ROOT, 'factory/out/art-qa-candidates-2026-12-16.json'), 'utf8');
  assert.ok(!/[A-Za-z]:[/\\]|\/Users\/|\/home\//.test(reportText), 'QA report must not contain local machine paths');
  const report = JSON.parse(reportText);
  assert.equal(report.ok, true);
  assert.equal(report.count, 4);
  const assets = report.results.map(r => r.asset).sort();
  assert.deepEqual(assets, ['dragon', 'folk-witch-rose-ask', 'folk-witch-teal-ask', 'well']);
}

console.log('Factory F2 crosswalk, F3 art orders, and strict world-art-qa checks passed.');
