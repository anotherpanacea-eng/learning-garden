import assert from 'node:assert/strict';
import {benchReply, bookReply, carterFits, giveReply, revision} from '../dist/world/queue-bench-core.mjs';

// A question in a reply must name the tiles that answer it: the fold has no
// other control to answer with.
const answerable = reply => !reply.includes('?') || /Which (place |reason )?(tile|book)/.test(reply);

for (const carter of [false, true]) {
  for (const why of [undefined, 'clear', 'wait', 'there', 'watch', 'colour']) {
    const reply = benchReply({what: 'path', why}, carter);
    assert.match(reply, /blocks the barrow/);
    assert.doesNotMatch(reply, /room for both wheels|straight past/);
    assert.ok(answerable(reply), reply);
  }
  for (const what of ['stage', 'queue']) {
    const ask = why => benchReply({what, why}, carter);
    for (const why of ['there', 'colour', 'clear', 'wait', 'watch']) assert.ok(answerable(ask(why)), ask(why));
    assert.match(ask('there'), what === 'stage' ? /^The queue is by the door\. / : /^That says where the queue is/);
    assert.match(ask('there'), carter ? /what the barrow needs/ : /how the bench helps the visitor/);
    assert.match(ask('colour'), /color/);
    // The reason that fits this visitor closes without a question.
    for (const why of carter ? ['clear'] : ['wait', 'watch']) assert.doesNotMatch(ask(why), /\?/);
    for (const why of carter ? ['wait', 'watch', 'colour', 'there'] : ['clear', 'colour', 'there']) {
      assert.match(ask(why), /\?$/);
    }
    assert.match(ask('clear'), carter ? /room for both wheels/ : /seat for the wait/);
    assert.match(ask('wait'), carter ? /barrow needs/ : /rest/);
    assert.match(ask('watch'), carter ? /barrow needs/ : /watch the line/);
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

// Handing a note to the hall manager in Change the visitor.
const tired = {what: 'queue', why: 'wait'};
assert.deepEqual(giveReply('revision', tired, {...tired}).taken, false);
assert.match(giveReply('revision', tired, {...tired}).text, /still matches the draft/);
assert.equal(giveReply('draft', tired, {...tired}).taken, true);
assert.match(giveReply('draft', tired, {...tired}).text, /written for the tired visitor/);
assert.match(giveReply('revision', tired, {what: 'queue', why: 'clear'}).text, /barrow rolls through/);
const blocked = {what: 'path', why: 'clear'};
assert.match(giveReply('revision', tired, blocked).text, /bench blocks the path/);
assert.match(giveReply('draft', blocked, tired).text, /bench blocks the path/);
for (const what of ['stage', 'queue']) {
  const reply = giveReply('revision', tired, {what, why: 'colour'}).text;
  assert.match(reply, /out of the way/);
  assert.match(reply, /Which reason tile.*barrow/);
}
assert.match(giveReply('draft', {what: 'stage', why: 'clear'}, tired).text, /barrow rolls through/);
assert.equal(carterFits({what: 'path', why: 'clear'}), false);

// Book replies: a fitting reason, a true but untimely one and a cover each
// get a different reply, and only the fitting one closes without a question.
for (const evening of [true, false]) {
  const replies = {};
  for (const what of ['poems', 'novel']) {
    for (const why of ['quick', 'long', 'dragon']) {
      const reply = bookReply({what, why}, evening);
      assert.ok(answerable(reply), reply);
      const describes = what === 'poems' ? why === 'quick' : why !== 'quick';
      if (!describes) assert.equal(reply, 'Which book does that reason describe?');
      else replies[what + '-' + why] = reply;
    }
  }
  const fitting = evening ? 'novel-long' : 'poems-quick';
  assert.doesNotMatch(replies[fitting], /\?/);
  assert.match(replies[fitting], evening ? /whole evening/ : /before the next scene/);
  const others = Object.entries(replies).filter(([k]) => k !== fitting).map(([, r]) => r);
  assert.equal(new Set([replies[fitting], ...others]).size, 3);
  for (const reply of others) assert.match(reply, /\?$/);
  assert.match(replies['novel-dragon'], /cover/);
}
console.log('Bench replies for both visitors, handing notes over, separate drafts and book reasons passed.');
