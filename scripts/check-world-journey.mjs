import {createHash} from 'node:crypto';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';
import {renderWorker, runtimePaths} from './build-world-offline.mjs';
import {canStand, farmFromTiled} from '../dist/world/walk-core.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const EXPECTED_STOP_IDS = Object.freeze([
  'farm', 'woods', 'cafe', 'mill', 'ribbon',
  'ferry', 'marsh', 'vadoalto', 'saules', 'paris',
]);
export const VIEWPORTS = Object.freeze([
  Object.freeze({name: 'phone-narrow', width: 320, height: 568}),
  Object.freeze({name: 'phone', width: 390, height: 844}),
  Object.freeze({name: 'tablet', width: 820, height: 1180}),
  Object.freeze({name: 'desktop', width: 1024, height: 768}),
]);

export const BUDGET_RULES = Object.freeze({
  maxInitialWords: 12,
  maxFirstMotionMs: 5000,
  maxWrongFeedbackMs: 1000,
  maxRoundMs: 120000,
  minTouchPx: 44,
  forbidSelect: true,
});

const sha256 = data => createHash('sha256').update(data).digest('hex');

function parseStylesheetHrefs(html) {
  const hrefs = [];
  for (const tag of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = tag[1];
    const rel = /\brel=(["'])([^"']+)\1/i.exec(attrs)?.[2] ?? '';
    const href = /\bhref=(["'])([^"']+)\1/i.exec(attrs)?.[2] ?? '';
    if (rel.split(/\s+/).some(token => token.toLowerCase() === 'stylesheet') && href) {
      hrefs.push(href.replace(/^\.\//, ''));
    }
  }
  return hrefs;
}

export function checkPlayBudget(metrics = {}, rules = BUDGET_RULES) {
  const errors = [];
  if (!Number.isFinite(metrics.initialWords) || metrics.initialWords > rules.maxInitialWords) {
    errors.push(`Initial words ${metrics.initialWords} exceeded LG-79 budget (${rules.maxInitialWords})`);
  }
  if (!Number.isFinite(metrics.firstMotionMs) || metrics.firstMotionMs < 0 || metrics.firstMotionMs >= rules.maxFirstMotionMs) {
    errors.push(`First movement latency ${metrics.firstMotionMs}ms exceeded LG-79 budget (${rules.maxFirstMotionMs}ms)`);
  }
  if (!Number.isFinite(metrics.wrongFeedbackMs) || metrics.wrongFeedbackMs < 0 || metrics.wrongFeedbackMs >= rules.maxWrongFeedbackMs) {
    errors.push(`Wrong-answer feedback latency ${metrics.wrongFeedbackMs}ms exceeded LG-79 budget (${rules.maxWrongFeedbackMs}ms)`);
  }
  if (!Number.isFinite(metrics.roundMs) || metrics.roundMs < 0 || metrics.roundMs >= rules.maxRoundMs) {
    errors.push(`First round completion ${metrics.roundMs}ms exceeded LG-79 budget (${rules.maxRoundMs}ms)`);
  }
  if (!Number.isFinite(metrics.soundsInitiated) || metrics.soundsInitiated <= 0) {
    errors.push(`Expected local sound initiation > 0 during round (saw ${metrics.soundsInitiated})`);
  }
  const minTouchSeen = Number.isFinite(metrics.minTouchPx) ? metrics.minTouchPx : 0;
  if (minTouchSeen < rules.minTouchPx || (Array.isArray(metrics.touchViolations) && metrics.touchViolations.length > 0)) {
    errors.push(`Touch target below ${rules.minTouchPx}px minimum (min=${minTouchSeen}, violations=${JSON.stringify(metrics.touchViolations ?? [])})`);
  }
  if (rules.forbidSelect && Number(metrics.selectCount ?? 0) > 0) {
    errors.push(`Forbidden <select> elements found in DOM (${metrics.selectCount})`);
  }
  if (Number(metrics.overflowCount ?? 0) > 0) {
    errors.push(`Viewport overflow violations found (${metrics.overflowCount})`);
  }
  if (Number(metrics.travelFailures ?? 0) > 0) {
    errors.push(`Stop travel or Escape focus failures found (${metrics.travelFailures})`);
  }
  return {ok: errors.length === 0, errors};
}

export function auditWorldJourney(root = ROOT) {
  const errors = [];
  const htmlPath = resolve(root, 'dist/world/index.html');
  const valleyPath = resolve(root, 'dist/world/content/valley.json');
  const mapPath = resolve(root, 'dist/world/maps/farm.json');
  const workerPath = resolve(root, 'dist/world/offline-worker.js');
  if (!existsSync(htmlPath)) errors.push('Missing dist/world/index.html');
  if (!existsSync(valleyPath)) errors.push('Missing dist/world/content/valley.json');
  if (!existsSync(mapPath)) errors.push('Missing dist/world/maps/farm.json');
  if (!existsSync(workerPath)) errors.push('Missing dist/world/offline-worker.js');
  if (errors.length) return {ok: false, stopCount: 0, stopIds: [], stylesheetCount: 0, runtimeAssetCount: 0, errors};

  const html = readFileSync(htmlPath, 'utf8');
  if (BUDGET_RULES.forbidSelect && /<select\b/i.test(html)) {
    errors.push('dist/world/index.html contains a forbidden <select> element (LG-79 play budget)');
  }
  if (!/<meta\s+[^>]*name=["']viewport["']/i.test(html)) {
    errors.push('dist/world/index.html is missing a viewport meta tag');
  }

  const offlineSet = new Set(runtimePaths);
  const cssLinks = parseStylesheetHrefs(html);
  for (const href of cssLinks) {
    const cssFull = resolve(root, 'dist/world', href);
    if (!existsSync(cssFull) || statSync(cssFull).size <= 0) {
      errors.push(`Missing world stylesheet referenced by index.html: dist/world/${href}`);
    }
    if (!offlineSet.has(href)) {
      errors.push(`World stylesheet missing from offline worker manifest: ${href}`);
    }
  }

  for (const rel of runtimePaths) {
    if (rel.startsWith('../')) continue;
    const full = resolve(root, 'dist/world', rel);
    if (!existsSync(full) || statSync(full).size <= 0) {
      errors.push(`Missing or empty offline runtime asset: dist/world/${rel}`);
    }
  }

  const workerText = readFileSync(workerPath, 'utf8');
  const templatePath = resolve(root, 'scripts/world-offline-worker.template.js');
  const hasAllExternal = runtimePaths
    .filter(rel => rel.startsWith('../'))
    .every(rel => existsSync(resolve(root, 'dist/world', rel)));
  if (existsSync(templatePath) && hasAllExternal) {
    try {
      const files = runtimePaths.map(rel => [rel, readFileSync(resolve(root, 'dist/world', rel))]);
      const generated = renderWorker(readFileSync(templatePath, 'utf8'), files);
      if (workerText !== generated) {
        errors.push('dist/world/offline-worker.js is stale or out of sync with build-world-offline.mjs');
      }
    } catch (err) {
      errors.push(`Offline worker verification failed: ${err.message}`);
    }
  } else {
    const match = /\{"fingerprint":"[0-9a-f]{64}","assets":(\[\[[\s\S]*?\]\])\}/.exec(workerText);
    if (!match) {
      errors.push('dist/world/offline-worker.js missing embedded asset manifest');
    } else {
      const manifestMap = new Map(JSON.parse(match[1]));
      for (const rel of runtimePaths) {
        if (rel.startsWith('../')) continue;
        const full = resolve(root, 'dist/world', rel);
        if (!existsSync(full)) continue;
        if (manifestMap.get(rel) !== sha256(readFileSync(full))) {
          errors.push(`Offline worker hash mismatch for dist/world/${rel}`);
        }
      }
    }
  }

  const valley = JSON.parse(readFileSync(valleyPath, 'utf8'));
  const map = JSON.parse(readFileSync(mapPath, 'utf8'));
  let tiledMap = null;
  try {
    tiledMap = farmFromTiled(map);
  } catch (err) {
    errors.push(`Invalid farm.json Tiled map: ${err.message}`);
  }
  const maxW = (map.width ?? 0) * (map.tilewidth ?? 0);
  const maxH = (map.height ?? 0) * (map.tileheight ?? 0);

  const stops = Array.isArray(valley.stops) ? valley.stops : [];
  const seenStops = new Set();
  for (const stop of stops) {
    if (!stop?.id || seenStops.has(stop.id)) {
      errors.push(`Duplicate or missing valley stop id: "${stop?.id}"`);
      continue;
    }
    if (!EXPECTED_STOP_IDS.includes(stop.id)) {
      errors.push(`Unknown valley stop id "${stop.id}" (expected canonical 10 Willowbank stops)`);
    }
    seenStops.add(stop.id);
    if (!Number.isFinite(stop.x) || !Number.isFinite(stop.y) || stop.x < 0 || stop.y < 0 || stop.x > maxW || stop.y > maxH) {
      errors.push(`Stop "${stop.id}" coordinates (${stop.x}, ${stop.y}) fall outside map bounds ${maxW}x${maxH}`);
    } else if (tiledMap && !canStand(tiledMap, stop.x, stop.y)) {
      errors.push(`Stop "${stop.id}" coordinates (${stop.x}, ${stop.y}) are not walkable (canStand failed)`);
    }
  }
  for (const expectedId of EXPECTED_STOP_IDS) {
    if (!seenStops.has(expectedId)) {
      errors.push(`Missing canonical valley stop "${expectedId}" in valley.json`);
    }
  }

  const valleyCopyFlags = scanCopySource(readFileSync(valleyPath, 'utf8'), {path: 'dist/world/content/valley.json'});
  if (valleyCopyFlags.length) {
    errors.push(`Child-copy flags in valley.json: ${JSON.stringify(valleyCopyFlags)}`);
  }

  return {
    ok: errors.length === 0,
    stopCount: stops.length,
    stopIds: [...seenStops],
    stylesheetCount: cssLinks.length,
    runtimeAssetCount: runtimePaths.length,
    budgetRules: BUDGET_RULES,
    viewports: VIEWPORTS.map(v => `${v.width}x${v.height}`),
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const budgetIdx = process.argv.indexOf('--check-budget');
  if (budgetIdx !== -1) {
    const metricsFile = process.argv[budgetIdx + 1];
    if (!metricsFile || !existsSync(metricsFile)) {
      console.error('Missing metrics JSON file for --check-budget');
      process.exit(1);
    }
    const metrics = JSON.parse(readFileSync(metricsFile, 'utf8'));
    const budget = checkPlayBudget(metrics);
    console.log(JSON.stringify(budget, null, 2));
    if (!budget.ok) process.exit(1);
  } else {
    const report = auditWorldJourney();
    if (process.argv.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`World journey audit: ${report.stopCount} valley stops, ${report.stylesheetCount} cached stylesheets, ${report.runtimeAssetCount} runtime assets, viewports [${report.viewports.join(', ')}].`);
      for (const err of report.errors) console.error('ERROR:', err);
    }
    if (!report.ok) process.exit(1);
  }
}
