import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stories, edition, twoWeeks, seeds, tray, shelf, frontKind, compareFronts} from '../dist/world/front-page-core.mjs';

const gazette = JSON.parse(readFileSync(new URL('../dist/world/content/act-four.json', import.meta.url)));
assert.deepEqual([stories.S1.toUpperCase(), stories.W1.toUpperCase()], gazette.headlines);
const storm = ['S1','S2','S3'], worse = ['W1','W2','W3'];
for (const side of ['S', 'W']) {
  assert.deepEqual(edition(side, 1), {front: ['S1','W1'], hidden: ['S2','S3','W2','W3']});
  assert.deepEqual(edition(side, 2), side === 'S' ?
    {front: ['S1','W1','S2'], hidden: ['S3','W2','W3']} :
    {front: ['S1','W1','W2'], hidden: ['S2','S3','W3']});
  for (const day of [3,4,5]) {
    assert.deepEqual(edition(side, day), side === 'S' ?
      {front: storm, hidden: worse} : {front: worse, hidden: storm});
  }
}
assert.deepEqual(twoWeeks().map(board => board.front), [storm, storm]);
assert.deepEqual(twoWeeks('baker').map(board => board.front), [worse, storm]);
assert.deepEqual(twoWeeks('keeper').map(board => board.front), [storm, worse]);
assert.deepEqual(seeds.map(card => tray(card, false)), ['middle','right','left','left']);
assert.deepEqual(seeds.map(card => tray(card, true)), ['middle','right','left','right']);
assert.deepEqual(shelf(), Array(2).fill(['Dragons','Dragons','Dragons']));
for (const slot of [1,2,3]) {
  const weeks = shelf(slot);
  assert.deepEqual(weeks.map(w => w[slot - 1]), ['Poems','Maps']);
  for (const week of weeks) assert.equal(week.filter(k => k === 'Dragons').length, 2);
}
// The reveal answers each prediction in its own words.
assert.deepEqual([1, 2, 3, 5].map(day => frontKind(edition('S', day).front)), ['both', 'both', 'storm', 'storm']);
assert.deepEqual([1, 2, 3, 5].map(day => frontKind(edition('W', day).front)), ['both', 'both', 'worse', 'worse']);
assert.equal(compareFronts(twoWeeks()), 'same');
assert.equal(compareFronts(twoWeeks('baker')), 'different');
assert.equal(compareFronts(twoWeeks('keeper')), 'different');
console.log('Gazette week, hidden stories, single-reader swaps, seed rules and rotating shelf passed.');
