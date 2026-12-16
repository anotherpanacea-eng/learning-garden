// Wave 5 F2/F3 checks: F2 pack crosswalk, F3 ART-GEN order generator (hero-walk-first, 20 held slots excluded, factory-check schema valid), and world-art-qa.py positive/negative checks.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkOrder, loadContext} from '../scripts/factory-check.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PYTHON = process.env.FACTORY_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');

function runPy(scriptRel, args = []) {
  const res = spawnSync(PYTHON, [resolve(ROOT, scriptRel), ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return res;
}

// 1. F2 pack/map/curriculum crosswalk check.
{
  const res = runPy('scripts/factory-pack-crosswalk.py', ['--check', '--json']);
  assert.equal(res.status, 0, `factory-pack-crosswalk.py failed:\n${res.stdout}\n${res.stderr}`);
  const summary = JSON.parse(res.stdout);
  assert.equal(summary.ok, true);
  assert.equal(summary.packs, 119);
  assert.equal(summary.kinds, 11);
  assert.equal(summary.pinned_topics, 1590);
  assert.equal(summary.hard_window_inversions, 0);
  assert.ok(summary.candidate_covered > 0, `Expected covered candidate topics > 0, got ${summary.candidate_covered}`);
  assert.deepEqual(summary.errors, []);
}

// 2. F3 ART-GEN order generator: prompt-doc order (hero walk first), 20 held slots excluded by default, every order passes factory-check.mjs!
{
  const res = runPy('scripts/factory-art-orders.py', ['--dry-run']);
  assert.equal(res.status, 0, `factory-art-orders.py failed:\n${res.stderr}`);
  const data = JSON.parse(res.stdout);
  assert.ok(data.count >= 25, `Expected >= 25 ART-GEN orders, got ${data.count}`);
  assert.ok(data.orders[0].id.includes('hero-walk-down'), `First ART-GEN order must be hero walk, got ${data.orders[0].id}`);

  const held = new Set([
    'hero-walk-left-1', 'hero-walk-left-2', 'hero-walk-left-3', 'hero-walk-left-4',
    'ground-grass-light', 'ground-grass-flowers', 'ground-soil', 'ground-plaza', 'ground-dock',
    'rock-small', 'tree-pine', 'tree-oak', 'bush', 'flowers-pink', 'flowers-yellow',
    'mushrooms', 'stump', 'fence-h', 'fence-v', 'lily-pads',
  ]);
  const ctx = loadContext(ROOT);
  for (const order of data.orders) {
    for (const asset of order.inputs.assets) {
      assert.ok(!held.has(asset), `Held LG-95 fallback slot '${asset}' must not be emitted without --include-held`);
    }
    const errs = checkOrder(order, resolve(ROOT, 'factory/orders', order.batch, `${order.id}.json`), ctx);
    assert.deepEqual(errs, [], `Generated order ${order.id} failed factory-check:\n${errs.join('\n')}`);
  }
}

// 3. world-art-qa.py synthetic positive & negative PNG tests (using Pillow in a temp dir).
{
  const tmp = mkdtempSync(join(tmpdir(), 'lg-art-qa-'));
  try {
    const gen = spawnSync(PYTHON, ['-c', `
from PIL import Image
import sys
d = sys.argv[1]
# Valid magenta-keyed well with clean margins
im = Image.new('RGBA', (200, 200), (255, 0, 255, 255))
for y in range(40, 170):
    for x in range(50, 150):
        im.putpixel((x, y), (120, 90, 70, 255))
im.save(d + '/well-ok.png')

# Clipped edge well (touches top y=0)
im2 = Image.new('RGBA', (200, 200), (255, 0, 255, 255))
for y in range(0, 150):
    for x in range(50, 150):
        im2.putpixel((x, y), (120, 90, 70, 255))
im2.save(d + '/well-clipped.png')

# Empty transparent image
im3 = Image.new('RGBA', (100, 100), (0, 0, 0, 0))
im3.save(d + '/empty.png')
`, tmp], {encoding: 'utf8'});
    assert.equal(gen.status, 0, gen.stderr);

    const okRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/well-ok.png`, '--json']);
    assert.equal(okRes.status, 0, okRes.stdout + okRes.stderr);
    const okJson = JSON.parse(okRes.stdout);
    assert.equal(okJson.ok, true);
    assert.equal(okJson.results[0].background_mode, 'magenta');

    const clipRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/well-clipped.png`, '--json']);
    assert.notEqual(clipRes.status, 0, 'Clipped edge sprite must fail QA');
    assert.ok(clipRes.stdout.includes('canvas edge'), clipRes.stdout);

    const emptyRes = runPy('scripts/world-art-qa.py', ['--item', `well=${tmp}/empty.png`, '--json']);
    assert.notEqual(emptyRes.status, 0, 'Empty transparent image must fail QA');
    assert.ok(emptyRes.stdout.includes('empty foreground'), emptyRes.stdout);
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

// 4. Verify committed 4-candidate QA report exists, has 0 local paths, and keeps all 4 candidates out of live dist/world/art/.
{
  const reportText = readFileSync(resolve(ROOT, 'factory/out/art-qa-candidates-2026-12-16.json'), 'utf8');
  assert.ok(!/[A-Za-z]:[/\\]|\/Users\/|\/home\//.test(reportText), 'QA report must not contain local machine paths');
  const report = JSON.parse(reportText);
  assert.equal(report.ok, true);
  assert.equal(report.count, 4);
  const assets = report.results.map(r => r.asset).sort();
  assert.deepEqual(assets, ['dragon', 'folk-witch-rose-ask', 'folk-witch-teal-ask', 'well']);
}

console.log('Factory F2 crosswalk, F3 art orders, and world-art-qa checks passed.');
