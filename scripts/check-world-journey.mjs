import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanCopySource} from './check-child-copy.mjs';
import {runtimePaths} from './build-world-offline.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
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

export function auditWorldJourney(root = ROOT) {
  const errors = [];
  const htmlPath = resolve(root, 'dist/world/index.html');
  const valleyPath = resolve(root, 'dist/world/content/valley.json');
  const mapPath = resolve(root, 'dist/world/maps/farm.json');
  if (!existsSync(htmlPath)) errors.push('Missing dist/world/index.html');
  if (!existsSync(valleyPath)) errors.push('Missing dist/world/content/valley.json');
  if (!existsSync(mapPath)) errors.push('Missing dist/world/maps/farm.json');
  if (errors.length) return {ok: false, stopCount: 0, stylesheetCount: 0, errors};

  const html = readFileSync(htmlPath, 'utf8');
  if (/<select\b/i.test(html)) {
    errors.push('dist/world/index.html contains a forbidden <select> element (LG-79 play budget)');
  }
  if (!/<meta\s+name=["']viewport["']/i.test(html)) {
    errors.push('dist/world/index.html is missing a viewport meta tag');
  }

  const offlineSet = new Set(runtimePaths);
  const cssLinks = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi)]
    .map(m => m[1].replace(/^\.\//, ''));
  for (const href of cssLinks) {
    if (!existsSync(resolve(root, 'dist/world', href))) {
      errors.push(`Missing world stylesheet referenced by index.html: dist/world/${href}`);
    }
    if (!offlineSet.has(href)) {
      errors.push(`World stylesheet missing from offline worker manifest: ${href}`);
    }
  }

  const valley = JSON.parse(readFileSync(valleyPath, 'utf8'));
  const map = JSON.parse(readFileSync(mapPath, 'utf8'));
  const maxW = (map.width ?? 0) * (map.tilewidth ?? 0);
  const maxH = (map.height ?? 0) * (map.tileheight ?? 0);

  const stops = Array.isArray(valley.stops) ? valley.stops : [];
  const seenStops = new Set();
  for (const stop of stops) {
    if (!stop?.id || seenStops.has(stop.id)) {
      errors.push(`Duplicate or missing valley stop id: "${stop?.id}"`);
      continue;
    }
    seenStops.add(stop.id);
    if (!Number.isFinite(stop.x) || !Number.isFinite(stop.y) || stop.x < 0 || stop.y < 0 || stop.x > maxW || stop.y > maxH) {
      errors.push(`Stop "${stop.id}" coordinates (${stop.x}, ${stop.y}) fall outside map bounds ${maxW}x${maxH}`);
    }
  }
  if (seenStops.size < 10) {
    errors.push(`Expected at least 10 valley stops in valley.json, found ${seenStops.size}`);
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
    viewports: VIEWPORTS.map(v => `${v.width}x${v.height}`),
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = auditWorldJourney();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`World journey audit: ${report.stopCount} valley stops, ${report.stylesheetCount} cached stylesheets, viewports [${report.viewports.join(', ')}].`);
    for (const err of report.errors) console.error('ERROR:', err);
  }
  if (!report.ok) process.exit(1);
}
