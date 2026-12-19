import assert from 'node:assert/strict';
import {photoDraft, dispatchDraft} from '../dist/world/headline-core.mjs';

for (const [detail, visible] of [['boats', /boats beside buildings/], ['boards', /wooden railing/]]) {
  const draft = (lead, claim) => photoDraft(lead, claim, detail);
  assert.match(draft('show', 'detail').line, visible);
  assert.match(draft('show', 'detail').reply, /Ready for print/);
  for (const lead of ['guess', 'ask']) {
    assert.match(draft(lead, 'detail').line, visible);
    assert.match(draft(lead, 'detail').reply, /Look again/);
  }
  assert.match(draft('show', 'rain').line, /proves.*week/);
  assert.match(draft('show', 'rain').reply, /one moment/);
  assert.match(draft('guess', 'rain').line, /might/);
  assert.match(draft('guess', 'rain').reply, /possible guess/);
  assert.match(draft('ask', 'rain').line, /^How long.*\?$/);
  assert.match(draft('ask', 'rain').reply, /Print the question/);
}
assert.match(dispatchDraft('plain', 'none').reply, /opposite/);
assert.match(dispatchDraft('plain', 'past').reply, /one report/);
assert.match(dispatchDraft('keeper', 'none').reply, /word “no”/);
assert.match(dispatchDraft('keeper', 'past').line, /^The orchard keeper says reeds reached past/);
assert.match(dispatchDraft('keeper', 'past').reply, /Ready for print.*report what the keeper said.*another witness/);
const hold = dispatchDraft('hold', 'none');
assert.deepEqual(hold, dispatchDraft('hold', 'past'));
assert.equal(hold.line, 'Did any reeds reach past the post at noon?');
assert.match(hold.reply, /Hold the story/);
console.log('Gazette edits distinguish observation, guess, question, report and disputed claim.');
