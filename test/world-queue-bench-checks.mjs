import assert from 'node:assert/strict';
import {benchReply, bookReply, revision} from '../dist/world/queue-bench-core.mjs';

for (const carter of [false, true]) {
  for (const why of [undefined, 'clear', 'wait', 'there', 'watch', 'colour']) {
    assert.equal(benchReply({what: 'path', why}, carter), 'Can the barrow get through with the bench there?');
  }
  for (const what of ['stage', 'queue']) {
    const ask = why => benchReply({what, why}, carter);
    assert.equal(ask('there'), (what === 'stage' ? 'The queue is by the door. ' : '') +
      'What about the queue helps the visitor?');
    assert.match(ask('colour'), /colour help/);
    assert.match(ask('clear'), carter ? /room for both wheels/ : /wait/);
    assert.match(ask('wait'), carter ? /need for the barrow/ : /rest/);
    assert.match(ask('watch'), carter ? /need for the barrow/ : /watch/);
  }
}
const partial = {what: 'stage'};
assert.deepEqual(revision(partial).draft, {what: 'queue', why: 'wait'});
assert.deepEqual(partial, {what: 'stage'});
const first = {what: 'stage', why: 'watch'};
const {draft, edit} = revision(first);
edit.why = 'clear';
assert.deepEqual(draft, {what: 'stage', why: 'watch'});
first.what = 'path';
assert.equal(draft.what, 'stage');
for (const evening of [true, false]) {
  for (const what of ['poems', 'novel']) {
    for (const why of ['quick', 'long', 'dragon']) {
      const fits = what === 'poems' ? why === 'quick' : why !== 'quick';
      assert.match(bookReply({what, why}, evening), fits ? (evening ? /evening/ : /next scene/) : /Which book/);
    }
  }
}
console.log('Bench replies for both visitors, separate drafts and book reasons passed.');
