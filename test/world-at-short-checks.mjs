// Short reading versions (reading-load batch 1): each Short line sits beside a real
// full line, differs from it, reads in short sentences, and leaves non-text data alone.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atReading, shortLine} from '../dist/world/at-short.mjs';
import {dotHelpPrompt} from '../dist/world/loft-core.mjs';

const json = path => JSON.parse(readFileSync(new URL('../dist/world/' + path, import.meta.url), 'utf8'));
const at = (object, path) => path.split('.').reduce((node, key) => node?.[key], object);
const longestSentence = text => Math.max(...text
  .split(/(?<=[.!?])[”"]?\s+/)
  .map(sentence => sentence.split(/\s+/).filter(word => /[A-Za-z0-9]/.test(word)).length));

// Where the overlays live: [file, object path inside the file that carries atShort].
const holders = [
  ['content/act-six.json', ''],
  ['content/first-page.json', ''],
  ['content/globe.json', ''],
  ['content/garden-book.json', 'spring'],
];

let count = 0;
for (const [file, where] of holders) {
  const whole = json(file);
  const owner = where ? at(whole, where) : whole;
  assert.ok(owner.atShort && typeof owner.atShort === 'object', `${file} ${where} has an atShort map`);
  for (const [path, short] of Object.entries(owner.atShort)) {
    const full = at(owner, path);
    assert.equal(typeof full, 'string', `${file} ${path} names a real full line`);
    assert.notEqual(short, full, `${file} ${path} differs from the full line`);
    assert.ok(longestSentence(short) <= 13, `${file} ${path} keeps sentences short: ${short}`);
    // Selection: Short shows the Short line, every other reading the full one.
    assert.equal(at(atReading(owner, 'short'), path), short);
    for (const reading of ['longer', 'original', undefined]) assert.equal(at(atReading(owner, reading), path), full);
    count++;
  }
  // Reading never touches anything but the listed lines (numbers, weeks, answers, pins).
  const shortView = atReading(owner, 'short');
  const strip = (object, paths) => {
    const copy = structuredClone(object);
    for (const path of paths) {
      const keys = path.split('.');
      const last = keys.pop();
      const node = keys.reduce((n, k) => n[k], copy);
      node[last] = '';
    }
    return copy;
  };
  assert.deepEqual(strip(shortView, Object.keys(owner.atShort)), strip(owner, Object.keys(owner.atShort)),
    `${file}: Short changes only its listed lines`);
}

const table = json('content/dialogue/at-short.en.json');
assert.match(table.lines['paris.page_1'], /a date card/, 'the river reading is separate from the picture');
const catalog = json('content/strings.en.json');
for (const [id, short] of Object.entries(table.lines)) {
  assert.equal(typeof catalog[id], 'string', `${id} is a real dialogue line`);
  assert.notEqual(short, catalog[id], `${id} differs from the full line`);
  assert.ok(longestSentence(short) <= 13, `${id} keeps sentences short: ${short}`);
  assert.equal(shortLine(table, id, 'short'), short);
  assert.equal(shortLine(table, id, 'longer'), null);
  assert.equal(shortLine(table, id, 'original'), null);
  count++;
}
assert.equal(shortLine(table, 'no.such_line', 'short'), null, 'an unknown id falls back to the full line');
assert.equal(shortLine(null, 'woods.damp_pick', 'short'), null, 'a missing table falls back to the full line');

// Encounter lines written in modules.
const fullClue = dotHelpPrompt({triedSelf: true, goalId: 'surprise-bow', magpie: true});
const shortClue = dotHelpPrompt({triedSelf: true, goalId: 'surprise-bow', magpie: true, short: true});
assert.notEqual(shortClue.text, fullClue.text);
assert.deepEqual({...shortClue, text: ''}, {...fullClue, text: ''}, 'Short changes the words, not the clue');
assert.match(shortClue.text, /Bow before Hat/);
assert.equal(dotHelpPrompt({triedSelf: true, goalId: 'light-first', short: true}).text,
  dotHelpPrompt({triedSelf: true, goalId: 'light-first'}).text, 'lines without a Short version stay full');

// 17 content and dialogue lines here, plus three in modules: the Loft clue above, and the
// Loft sketch note and two-boxes ferry reply, which are inline ternaries in their screens.
assert.equal(count, 17, 'batch 1 has 17 content and dialogue lines');
console.log(`Short reading versions: ${count + 1} lines checked here.`);
