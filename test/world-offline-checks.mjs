import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderWorker, runtimePaths} from '../scripts/build-world-offline.mjs';

const base = new URL('../dist/world/', import.meta.url);
const template = readFileSync(new URL('../scripts/world-offline-worker.template.js', import.meta.url), 'utf8');
const files = runtimePaths.map(path => [path, readFileSync(new URL(path, base))]);
const original = renderWorker(template, files);
assert.equal(original, readFileSync(new URL('offline-worker.js', base), 'utf8'));
assert.equal(renderWorker(template, [...files].reverse()), original);
const changed = files.map(([path, data]) => [path, path === 'maps/farm-tiles.png' ? Buffer.concat([data, Buffer.from([0])]) : data]);
assert.notEqual(renderWorker(template, changed), original, 'changing only the tileset must change worker bytes');
assert.notEqual(renderWorker(`${template}\n// new worker behavior`, files), original);
assert.equal(new Set(runtimePaths).size, runtimePaths.length);
assert.deepEqual(runtimePaths.filter(path => !new URL(path, base).href.startsWith(base.href)).sort(), [
  '../act-two-content.mjs', '../assets/town-film-poster.jpg', '../assets/town-film-take2.mp4',
  '../assets/town-film-take2.vtt', '../town-film.mjs',
]);
console.log('Offline generation: current worker bytes, stable ordering, manifest scope and changed asset detection passed.');
