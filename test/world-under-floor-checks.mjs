import assert from 'node:assert/strict';
import {
  line, actions, cue, hint, direct, changed, plain, source, script, crowded, revision,
} from '../dist/world/under-floor-core.mjs';

assert.deepEqual(line.map(cue), ['Drummer', 'Drummer', null, null, 'Pip', null, null]);
assert.deepEqual(actions, ['Giggle and wiggle', 'Freeze', 'Jump back']);
const replay = line.with(4, changed);
assert.deepEqual(replay.filter((word, i) => line[i] !== word), ['caught']);
assert.equal(cue('caught'), 'Pip');
for (const choice of actions) {
  for (const word of ['Scritch', 'tickled', 'caught']) {
    const reply = direct(choice, word);
    assert.ok(reply.startsWith(choice));
    assert.ok(reply.includes({Scritch:'scritch', tickled:'tickles', caught:'caught'}[word]));
  }
  for (const other of ['The', 'floorboards', 'Pip’s', 'toes', null]) {
    assert.match(direct(choice, other), /Which word can you hear or feel/);
  }
}
assert.match(hint('floorboards', 'Drummer'), /where.*drummer/);
assert.match(hint('Scritch', 'Pip'), /sound.*feet/);
assert.match(hint('tickled', 'Drummer'), /feels.*drummer/);
assert.equal(plain, 'no word here does');
assert.equal(source, 'can’t tell');
assert.deepEqual(['louder', 'same', 'softer'].map(script), [
  'Scritch. SCRITCH! (louder)', 'Scritch. Scritch. (same)', 'Scritch. scritch… (softer)',
]);
assert.equal(crowded, 'pressed in from every side');
assert.equal(revision, 'were squeezed together');
console.log('Floorboards passed supported performances, contrast, unknown source and written directions.');
