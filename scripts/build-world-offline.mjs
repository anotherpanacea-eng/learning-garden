import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const world = new URL('../dist/world/', import.meta.url);
const templatePath = new URL('./world-offline-worker.template.js', import.meta.url);
const workerPath = new URL('./offline-worker.js', world);
const placeholder = '/* Insert the generated generation here. */ null';

export const runtimePaths = Object.freeze([
  'cauldron-core.mjs', 'cauldron.mjs', 'core.mjs', 'farm-data.mjs', 'farm-panel.mjs', 'farm-store.mjs',
  'index.html', 'library-door.mjs', 'maps/farm-tiles.png', 'maps/farm.json', 'offline.mjs', 'vendor/phaser.esm.min.js',
  'narration.mjs', 'voices/barn.mp3', 'voices/shopA.mp3', 'voices/cottage.mp3', 'voices/shopB.mp3',
  'voices/boat.mp3', 'voices/half.mp3', 'voices/level.mp3',
  'walk-core.mjs', 'walk.css', 'walk.mjs',
]);

const sha256 = value => createHash('sha256').update(value).digest('hex');

export function renderWorker(template, files) {
  const assets = [...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([path, data]) => [path, sha256(data)]);
  const fingerprint = sha256(template + '\n' + JSON.stringify(assets));
  if (template.split(placeholder).length !== 2) throw new Error('The worker needs one manifest location.');
  return template.replace(placeholder, JSON.stringify({fingerprint, assets}, null, 2));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const template = readFileSync(templatePath, 'utf8');
  const files = runtimePaths.map(path => [path, readFileSync(new URL(path, world))]);
  const generated = renderWorker(template, files);
  if (process.argv.includes('--check')) {
    if (readFileSync(workerPath, 'utf8') !== generated) {
      console.error('Offline worker is stale. Run node scripts/build-world-offline.mjs.');
      process.exitCode = 1;
    }
  } else {
    writeFileSync(workerPath, generated);
  }
}
