import assert from 'node:assert/strict';
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {BUDGET_RULES, VIEWPORTS, auditWorldJourney, checkPlayBudget} from '../scripts/check-world-journey.mjs';

const live = auditWorldJourney();
assert.equal(live.ok, true, `Expected live world journey audit to pass: ${live.errors.join('; ')}`);
assert.equal(live.stopCount, 10);
assert.equal(BUDGET_RULES.maxInitialWords, 12);
assert.equal(BUDGET_RULES.maxFirstMotionMs, 5000);
assert.equal(BUDGET_RULES.maxWrongFeedbackMs, 1000);
assert.equal(BUDGET_RULES.maxRoundMs, 120000);
assert.equal(BUDGET_RULES.forbidSelect, true);
assert.equal(BUDGET_RULES.minTouchPx, 44);
assert.equal(VIEWPORTS.length, 4);

// Positive + negative LG-79 play-budget assertions
const goodMetrics = {
  initialWords: 12,
  firstMotionMs: 2000,
  wrongFeedbackMs: 160,
  roundMs: 6360,
  soundsInitiated: 14,
  minTouchPx: 44,
  touchViolations: [],
  selectCount: 0,
  overflowCount: 0,
  travelFailures: 0,
};
assert.equal(checkPlayBudget(goodMetrics).ok, true);
assert.equal(checkPlayBudget({...goodMetrics, initialWords: 13}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, firstMotionMs: 5100}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, wrongFeedbackMs: 1100}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, roundMs: 125000}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, soundsInitiated: 0}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, minTouchPx: 43}).ok, false);
assert.equal(checkPlayBudget({...goodMetrics, selectCount: 1}).ok, false);

const tempRoot = mkdtempSync(join(tmpdir(), 'lg-journey-neg-'));
try {
  cpSync(new URL('../dist/world', import.meta.url), join(tempRoot, 'dist/world'), {recursive: true});
  const htmlPath = join(tempRoot, 'dist/world/index.html');
  const originalHtml = readFileSync(htmlPath, 'utf8');
  const valleyPath = join(tempRoot, 'dist/world/content/valley.json');
  const originalValley = readFileSync(valleyPath, 'utf8');
  const tilesPath = join(tempRoot, 'dist/world/maps/farm-tiles.png');
  const tilesBytes = readFileSync(tilesPath);
  const workerPath = join(tempRoot, 'dist/world/offline-worker.js');
  const originalWorker = readFileSync(workerPath, 'utf8');

  // 1. Forbidden <select> element
  writeFileSync(htmlPath, originalHtml.replace('</body>', '<select><option>x</option></select></body>'));
  const selectFail = auditWorldJourney(tempRoot);
  assert.equal(selectFail.ok, false);
  assert.ok(selectFail.errors.some(e => e.includes('<select>')));

  // 2. Reversed link attribute order (href before rel="stylesheet") referencing missing stylesheet
  writeFileSync(htmlPath, originalHtml.replace('</head>', '<link href="./missing-style.css" rel="stylesheet"></head>'));
  const cssFail = auditWorldJourney(tempRoot);
  assert.equal(cssFail.ok, false);
  assert.ok(cssFail.errors.some(e => e.includes('missing-style.css')));

  // 3. Out-of-bounds coordinates
  writeFileSync(htmlPath, originalHtml);
  const valleyOob = JSON.parse(originalValley);
  valleyOob.stops[0].x = 999999;
  writeFileSync(valleyPath, JSON.stringify(valleyOob));
  const boundsFail = auditWorldJourney(tempRoot);
  assert.equal(boundsFail.ok, false);
  assert.ok(boundsFail.errors.some(e => e.includes('outside map bounds')));

  // 4. Unwalkable stop coordinates (canStand false at 0, 0)
  const valleySolid = JSON.parse(originalValley);
  const millStop = valleySolid.stops.find(s => s.id === 'mill');
  millStop.x = 0;
  millStop.y = 0;
  writeFileSync(valleyPath, JSON.stringify(valleySolid));
  const walkFail = auditWorldJourney(tempRoot);
  assert.equal(walkFail.ok, false);
  assert.ok(walkFail.errors.some(e => e.includes('canStand failed')));

  // 5. Unknown stop ID
  const valleyUnknown = JSON.parse(originalValley);
  valleyUnknown.stops[0].id = 'bogus-stop';
  writeFileSync(valleyPath, JSON.stringify(valleyUnknown));
  const idFail = auditWorldJourney(tempRoot);
  assert.equal(idFail.ok, false);
  assert.ok(idFail.errors.some(e => e.includes('bogus-stop')));

  // 6. Missing farm-tiles.png runtime asset
  writeFileSync(valleyPath, originalValley);
  rmSync(tilesPath);
  const assetFail = auditWorldJourney(tempRoot);
  assert.equal(assetFail.ok, false);
  assert.ok(assetFail.errors.some(e => e.includes('farm-tiles.png')));

  // 7. Missing offline-worker.js
  writeFileSync(tilesPath, tilesBytes);
  rmSync(workerPath);
  const workerFail = auditWorldJourney(tempRoot);
  assert.equal(workerFail.ok, false);
  assert.ok(workerFail.errors.some(e => e.includes('offline-worker.js')));
  writeFileSync(workerPath, originalWorker);
} finally {
  rmSync(tempRoot, {recursive: true, force: true});
}

console.log('World journey static & negative checks passed: 10 walkable stops, offline worker/assets, LG-79 budget rules, 4 viewports, 14 negative regressions.');
