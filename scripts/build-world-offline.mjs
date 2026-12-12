import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const world = new URL('../dist/world/', import.meta.url);
const templatePath = new URL('./world-offline-worker.template.js', import.meta.url);
const workerPath = new URL('./offline-worker.js', world);
const placeholder = '/* Insert the generated generation here. */ null';

export const runtimePaths = Object.freeze([
  'art/willowbank.json', 'art/willowbank.png', 'paint.mjs', 'landscape.mjs', 'evening.mjs',
  'cauldron-core.mjs', 'cauldron.mjs', 'content/valley.json', 'core.mjs', 'farm-data.mjs', 'farm-panel.mjs', 'farm-store.mjs',
  'content/supper.json', 'supper-core.mjs', 'supper-scene.mjs', 'counter.css', 'counter.mjs', 'square.mjs',
  'content/ribbons.json', 'ribbon-core.mjs', 'ribbon-scene.mjs',
  'content/bell-boat.json', 'quay-core.mjs', 'quay.mjs', 'quay.css', 'quay-scene.mjs', 'quay-houses.mjs', 'bell-boat.mjs',
  'narration.mjs', 'voices/barn.mp3', 'voices/shopA.mp3', 'voices/cottage.mp3', 'voices/shopB.mp3',
  'voices/boat.mp3', 'voices/half.mp3', 'voices/level.mp3',
  'guide-voice.mjs', 'voices/cues.mjs', 'voices/stage.mp3', 'voices/map.mp3',
  'voices/guide.mp3', 'voices/hints.mp3', 'voices/counts.mp3',
  'ask-around.mjs', 'ask-houses.mjs', 'ask-places.mjs', 'ask-street.mjs', 'voices/visits.mp3',
  'content/birthday.json', 'birthday-core.mjs', 'birthday.mjs', 'birthday-scene.mjs', 'birthday-jars.mjs', 'birthday.css',
  'content/garden-book.json', 'garden-core.mjs', 'garden-book.mjs', 'garden-scene.mjs', 'garden-plants.mjs', 'garden.css',
  'content/orchard.json', 'orchard-core.mjs', 'orchard.mjs', 'orchard-scene.mjs', 'orchard-coins.mjs', 'orchard.css',
  'content/first-page.json', 'first-page-core.mjs', 'first-page.mjs', 'first-page.css', 'storm-window.mjs', 'keepers-map.mjs',
  'content/bookstall.json', 'archive-core.mjs', 'bookstall.mjs', 'bookstall.css', 'bookstall-scene.mjs', 'glass.mjs',
  'art/archive-paris-1910-ph8646.jpg',
  'mooring.mjs', 'paper-quay.mjs',
  'content/reed-post.json', 'reed-core.mjs', 'reed.mjs', 'riverbank.mjs', 'reed.css', 'post-scene.mjs', 'marsh-scene.mjs',
  'hearth.css', 'pot-picture.mjs', 'craft-picture.mjs', 'handwork.css', 'handwork.mjs', 'barn-picture.mjs',
  'content/mill.json', 'mill-core.mjs', 'mill.mjs', 'mill-scene.mjs', 'mill.css',
  'index.html', 'library-door.mjs', 'maps/farm-tiles.png', 'maps/farm.json', 'offline.mjs', 'vendor/phaser.esm.min.js',
  'valley-core.mjs', 'valley.mjs', 'walk-core.mjs', 'walk.css', 'walk.mjs',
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
