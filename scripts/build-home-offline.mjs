import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';

const launcher = new URL('../dist/index.html', import.meta.url);
const template = new URL('./home-worker.template.js', import.meta.url);
const worker = new URL('../dist/home-worker.js', import.meta.url);
const placeholder = '/* generated launcher digest */';
const digest = createHash('sha256').update(readFileSync(launcher)).digest('hex');
const templateText = readFileSync(template, 'utf8');
if (templateText.split(placeholder).length !== 2) throw new Error('The home worker needs one digest location.');
const generated = templateText.replace(placeholder, digest);

if (process.argv.includes('--check')) {
  if (readFileSync(worker, 'utf8') !== generated) {
    console.error('Home worker is stale. Run node scripts/build-home-offline.mjs.');
    process.exitCode = 1;
  }
} else {
  writeFileSync(worker, generated);
}
