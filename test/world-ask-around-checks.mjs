import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';
import {emptyProgress, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {cues} from '../dist/world/voices/cues.mjs';

const {visits} = JSON.parse(readFileSync(new URL('../dist/world/content/first-page.json', import.meta.url)));
const places = ['cafe', 'bakery', 'library', 'post', 'gate', 'mill'];
// Each sign on the picture leads to the corresponding conversation.
assert.deepEqual(visits.places.map(item => item.id), places);
for (const place of visits.places) {
  assert.ok(place.clue && place.answer.includes(place.clue), place.name);
  assert.ok(place.thought && place.alt && place.play);
  assert.equal(cues['ask-' + place.id][0], 'visits');
}
assert.equal(cues['ask-question'][0], 'visits');

for (const invalid of [null, ['unknown', {}, 2], 'cafe', [], true, {mill: true}]) {
  assert.deepEqual(readStory({asked: invalid, parcel: true}), {parcel: true});
}
const story = {parcel: true, tables: 2, asked: ['mill', 'mill', 'other', 1, null, 'gate']};
const saved = structuredClone(story);
const heard = readStory(story);
assert.deepEqual(heard, {parcel: true, tables: 2, asked: ['mill', 'gate']});
assert.deepEqual(story, saved);
assert.equal(openAt(heard), 'supper');
assert.equal(openAt({parcel: true, asked: places}), 'drying');
assert.equal(openAt({page: true, asked: places}), 'map');
const copy = previewCopy(makeCopy({...emptyProgress(), story}));
assert.equal(copy.status, 'ready');
assert.deepEqual(copy.progress.story, heard);
console.log('Pip’s visits: six picture destinations, grounded clues, stable story entry and independent recovery passed.');
