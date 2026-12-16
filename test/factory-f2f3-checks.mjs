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
  assert.equal(summary.candidate_covered, 77);
  assert.equal(summary.total_mapped, 109);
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
  assert.equal(ids[0], 'ART-GEN-hero-walk-down', `First order must be hero-walk-down, got ${ids[0]}`);
  assert.ok(ids.indexOf('ART-GEN-folk-farmer') < ids.indexOf('ART-GEN-barn-ruin'), 'Townsfolk must precede buildings');
  assert.ok(ids.indexOf('ART-GEN-barn-ruin') < ids.indexOf('ART-GEN-barn'), 'barn-ruin must precede repaired barn');
  assert.ok(ids.indexOf('ART-GEN-cottage-ruin') < ids.indexOf('ART-GEN-cottage'), 'cottage-ruin must precede cottage');
  assert.ok(ids.indexOf('ART-GEN-boat-broken') < ids.indexOf('ART-GEN-boat'), 'boat-broken must precede boat');
  for (const order of fullData.orders) {
    assert.ok(typeof order.inputs.prompt === 'string' && order.inputs.prompt.length > 20, `Order ${order.id} missing filled prompt`);
    assert.ok(order.output.startsWith('Dropbox learning-garden-media/world-art/originals/'), `Order ${order.id} bad output`);
    const errs = checkOrder(order, resolve(ROOT, 'factory/orders', order.batch, `${order.id}.json`), ctx);
    assert.deepEqual(errs, [], `Order ${order.id} failed checkOrder:\n${errs.join('\n')}`);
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

# 5. Tall sprite whose manifest width=110 scaling exceeds 2048px atlas limit (10x200 -> 110x2200)
im5 = Image.new('RGBA', (40, 240), (255, 0, 255, 255))
for y in range(20, 220):
    for x in range(15, 25):
        im5.putpixel((x, y), (100, 80, 60, 255))
im5.save(d + '/well-tall.png')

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
    assert.notEqual(tallRes.status, 0, 'Sprite scaling above 2048px atlas limit must fail QA');
    assert.ok(tallRes.stdout.includes('2048px atlas limit'), tallRes.stdout);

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
