import assert from 'node:assert/strict';
import {march, quiet, rehearsal, repeat, rest} from '../dist/world/borrowed-rhyme-core.mjs';

const poem = rehearsal();
assert.equal(poem.line.join(' '), 'quack went the teapot and that was that.');
poem.step();
poem.pick(0);
assert.equal(poem.position, 1);
poem.edit('later');
assert.equal(poem.position, 0);
poem.edit('add', rest);
poem.edit('earlier');
poem.edit('double');
const edited = ['teapot', 'quack went the', 'and that', '(rest)', '(rest)', 'was that.'];
assert.deepEqual(poem.line, edited);
poem.switchTo('farewell');
assert.deepEqual(poem.line, edited);
poem.pick(1);
poem.edit('remove');
poem.switchTo('march');
assert.deepEqual(poem.line, edited);
poem.pick(4);
poem.edit('double');
poem.edit('add', 'splat!');
assert.equal(poem.line.length, 8);
for (const action of ['later', 'double', 'add']) {
  const before = [...poem.line];
  assert.ok(poem.edit(action, rest));
  assert.deepEqual(poem.line, before);
}
poem.switchTo('farewell');
assert.deepEqual(poem.line, ['teapot', 'and that', '(rest)', '(rest)', 'was that.']);
for (const line of [quiet, repeat, march]) {
  poem.use(line);
  poem.edit('add', rest);
  assert.equal(line.length, 4);
}

const empty = rehearsal();
empty.pick(0);
for (let i = 0; i < 4; i++) empty.edit('remove');
assert.deepEqual(empty.line, []);
for (let i = 0; i < 5; i++) empty.step();
assert.equal(empty.position, 4);
assert.ok(empty.done);
empty.switchTo('farewell');
empty.switchTo('march');
empty.edit('add', 'splat!');
empty.switchTo('farewell');
assert.deepEqual(empty.line, []);
console.log('Borrowed rhyme beat edits, limits, empty endings and separate drafts passed.');
