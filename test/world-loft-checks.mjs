import assert from 'node:assert/strict';
import {offers, canCelebrate} from '../dist/world/loft-core.mjs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';

const all = {market:true, birthday:true, garden:'tea', show:true};
assert.deepEqual(offers(all), []);
for (const missing in all) {
  const story = {page:true, ...all};
  delete story[missing];
  assert.equal(canCelebrate(readStory(story)),true);
  for (const other in all) {
    if (other === missing) continue;
    const pair = {...story};
    delete pair[other];
    assert.equal(canCelebrate(pair),false);
  }
}
const old = {page:true,market:true,garden:'both'};
assert.equal(offers({...old,garden:'all'}).length,2);
assert.deepEqual(readStory({...old, show:'yes', celebrated:1}),old);
assert.equal(canCelebrate({...old,garden:'x',show:true}),false);
assert.equal(canCelebrate(readStory({celebrated:true})),true);
assert.equal(openAt({celebrated:true}),'map');
const ended = {...old,show:true,celebrated:true};
assert.deepEqual(readStory(ended),ended);
console.log('All four gatherings, partial offers, plan changes and saved endings passed.');
