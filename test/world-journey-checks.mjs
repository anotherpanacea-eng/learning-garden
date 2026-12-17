import assert from 'node:assert/strict';
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {BUDGET_RULES, VIEWPORTS, auditWorldJourney} from '../scripts/check-world-journey.mjs';

const live = auditWorldJourney();
assert.equal(live.ok, true, `Expected live world journey audit to pass: ${live.errors.join('; ')}`);
assert.equal(live.stopCount, 10);
assert.equal(BUDGET_RULES.forbidSelect, true);
assert.equal(BUDGET_RULES.minTouchPx, 44);
assert.equal(VIEWPORTS.length, 4);

const tempRoot = mkdtempSync(join(tmpdir(), 'lg-journey-neg-'));
try {
  cpSync(new URL('../dist/world', import.meta.url), join(tempRoot, 'dist/world'), {recursive: true});
  const htmlPath = join(tempRoot, 'dist/world/index.html');
  const originalHtml = readFileSync(htmlPath, 'utf8');
  writeFileSync(htmlPath, originalHtml.replace('</body>', '<select><option>x</option></select></body>'));
  const selectFail = auditWorldJourney(tempRoot);
  assert.equal(selectFail.ok, false);
  assert.ok(selectFail.errors.some(e => e.includes('<select>')));

  writeFileSync(htmlPath, originalHtml);
  const valleyPath = join(tempRoot, 'dist/world/content/valley.json');
  const valley = JSON.parse(readFileSync(valleyPath, 'utf8'));
  valley.stops[0].x = 999999;
  writeFileSync(valleyPath, JSON.stringify(valley));
  const boundsFail = auditWorldJourney(tempRoot);
  assert.equal(boundsFail.ok, false);
  assert.ok(boundsFail.errors.some(e => e.includes('outside map bounds')));
} finally {
  rmSync(tempRoot, {recursive: true, force: true});
}

console.log('World journey static & negative checks passed: 10 stops, LG-79 budget rules, 4 viewports, 2 negative regressions.');
