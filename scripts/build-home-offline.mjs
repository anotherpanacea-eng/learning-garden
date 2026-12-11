import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {copyFileSync, cpSync, existsSync, mkdtempSync, readFileSync, realpathSync, renameSync, writeFileSync} from 'node:fs';
import {basename, dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const launcher = new URL('../dist/index.html', import.meta.url);
const template = new URL('./home-worker.template.js', import.meta.url);
const worker = new URL('../dist/home-worker.js', import.meta.url);
const placeholder = '/* generated launcher digest */';
const digest = createHash('sha256').update(readFileSync(launcher)).digest('hex');
const templateText = readFileSync(template, 'utf8');
if (templateText.split(placeholder).length !== 2) throw new Error('The home worker needs one digest location.');
const generated = templateText.replace(placeholder, digest);

function makeRollback(destination, knownHead) {
  if (!destination || !/^[a-f0-9]{40}$/.test(knownHead ?? '')) {
    throw new Error('Use --rollback <new-dist-directory> <verified-precutover-sha>.');
  }
  if (readFileSync(worker, 'utf8') !== generated) throw new Error('Rebuild the candidate worker before staging rollback.');
  const repo = fileURLToPath(new URL('..', import.meta.url));
  const dist = realpathSync(join(repo, 'dist'));
  const requested = resolve(destination);
  const out = join(realpathSync(dirname(requested)), basename(requested));
  const within = relative(dist, out);
  if (!within || (!isAbsolute(within) && within !== '..' && !within.startsWith(`..${sep}`))) {
    throw new Error('The rollback directory must be outside the candidate dist tree.');
  }
  if (existsSync(out)) throw new Error('The rollback destination must be a new directory.');
  const earlier = execFileSync('git', ['show', `${knownHead}:dist/index.html`], {cwd: repo});
  if (!earlier.includes('src="./app.mjs"') || !earlier.includes('<main id="main"')) {
    throw new Error('The selected commit does not contain the current app Home entry.');
  }
  const staged = mkdtempSync(join(dirname(out), `.${basename(out)}-`));
  cpSync(dist, staged, {recursive: true});
  writeFileSync(join(staged, 'index.html'), earlier);
  copyFileSync(new URL('./home-worker.rollback.js', import.meta.url), join(staged, 'home-worker.js'));
  if (existsSync(out)) throw new Error('The rollback destination was created while staging.');
  renameSync(staged, out);
  console.log(`Prepared the rollback dist tree at ${out}`);
}

if (process.argv[2] === '--rollback') {
  makeRollback(process.argv[3], process.argv[4]);
} else if (process.argv.includes('--check')) {
  if (readFileSync(worker, 'utf8') !== generated) {
    console.error('Home worker is stale. Run node scripts/build-home-offline.mjs.');
    process.exitCode = 1;
  }
} else {
  writeFileSync(worker, generated);
}
