import assert from 'node:assert/strict';
import {
  line, actions, cue, hint, direct, changed, plain, source, script, crowded, revision,
  findWord, plainReply, roomA, roomB, roomReply,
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
  assert.equal(direct(choice, null), findWord);
  for (const other of ['The', 'floorboards', 'Pip’s', 'toes']) {
    const reply = direct(choice, other);
    assert.ok(reply.includes('“' + other + '”'));
    assert.match(reply, /hears or feels/);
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
// Tablet finding 9: the word to pair with a move is in the line above, and the plain-line answer is confirmed.
assert.match(findWord, /line above/);
assert.match(plainReply(plain), /Nothing says how his feet felt/);
for (const word of ['Pip', 'stood', 'floorboards']) {
  assert.match(plainReply(word), /not|doesn’t/);
  assert.doesNotMatch(plainReply(word), /^Yes/);
}
// Tablet finding 3: both phrases at the end of room B are crowding clues; the others each say what they do show.
assert.deepEqual([...roomA, ...roomB].filter(p => roomReply(p).crowded), ['Elbows and hat brims', crowded]);
const misses = [...roomA, roomB[0]].map(p => roomReply(p).text);
assert.equal(new Set(misses).size, misses.length);
for (const text of misses) assert.match(text, /tells us .* Which words show how little space there is\?$/);
for (const p of [roomB[1], crowded]) assert.doesNotMatch(roomReply(p).text, /\?/);
console.log('Floorboards passed supported performances, contrast, unknown source and written directions.');
