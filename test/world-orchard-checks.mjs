import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {offer} from '../dist/world/orchard-core.mjs';
import {coinAt} from '../dist/world/orchard-coins.mjs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';
import {emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {changeSource} from '../dist/market-change-content.mjs';
import {evaluateChange} from '../dist/market-change-core.mjs';

const stalls = JSON.parse(readFileSync(new URL('../dist/world/content/orchard.json', import.meta.url)));
assert.deepEqual(stalls.map(({id, price, paid}) => ({id, price, paid})), [
  {id: 'apples', price: 7, paid: 10}, {id: 'spoon', price: 4, paid: 0}, {id: 'ribbon', price: 5, paid: 10},
]);
// Expected differences refer to what goes into this dish: change for apples
// and ribbon, payment for the spoon. Each result must stay repairable.
const cases = {
  apples: [[[], 0, -3, 'empty'], [[1], 1, -2, 'short'], [[1, 1, 1], 3, 0, 'exact'], [[5], 5, 2, 'over']],
  spoon: [[[], 0, -4, 'empty'], [[1, 1], 2, -2, 'short'], [[1, 1, 1, 1], 4, 0, 'exact'], [[5], 5, 1, 'over']],
  ribbon: [[[], 0, -5, 'empty'], [[1, 1, 1], 3, -2, 'short'], [[5], 5, 0, 'exact'],
    [[1, 1, 1, 1, 1], 5, 0, 'exact'], [[5, 1], 6, 1, 'over'], [[10], 10, 5, 'over']],
};
for (const stall of stalls) for (const [coins, total, difference, result] of cases[stall.id]) {
  const before = structuredClone({stall, coins});
  assert.deepEqual(offer(stall, coins), {total, difference, result}, `${stall.id}: ${coins}`);
  assert.deepEqual({stall, coins}, before, 'checking never consumes props or edits content');
}

// The Library has no authored 7-cent case. Clone its validated 10-cent tender
// source and change the case identity/price; keep its actual denominations.
const ribbon = changeSource('ribbon-dime');
const apples = {...structuredClone(ribbon), id: 'orchard-apples', requestId: 'orchard-apples',
  title: 'Three red apples', item: 'A bag of three apples', price: 7};
const counts = values => ({penny: values.filter(n => n === 1).length,
  nickel: values.filter(n => n === 5).length, dime: values.filter(n => n === 10).length, quarter: 0});
for (const [id, source] of [['apples', apples], ['ribbon', ribbon]]) {
  const stall = stalls.find(stall => stall.id === id);
  for (const [coins, , , expected] of cases[id]) {
    const result = evaluateChange(source, {relation: 'above', returnChoice: 'amount', coins: counts(coins), support: []});
    assert.ok(result, 'constructed source satisfies the real Library reader');
    assert.equal(result.actualRelation, 'above');
    assert.equal(result.changeMatch, expected === 'exact');
    assert.equal(result.returned.value, offer(stall, coins).total);
  }
}

const existing = {parcel: true, tables: 2, page: true, reading: 'original', asked: ['mill', 'bakery']};
const original = structuredClone(existing);
assert.deepEqual(readStory({...existing, market: true}), {...existing, market: true});
assert.deepEqual(existing, original);
assert.deepEqual(readStory({market: true}), {market: true}, 'a retained market mark needs no earlier story evidence');
for (const market of [undefined, null, false, 0, 1, 'true', [], {}]) {
  assert.deepEqual(readStory({...existing, market}), existing, 'damaged optional mark preserves other story');
  assert.equal(readStory({market}), undefined);
}
for (const story of [{}, {parcel: true}, {tables: 3}, {tables: 6}, {page: true}]) {
  assert.equal(openAt({...story, market: true}), openAt(story), 'market never redirects the storybook');
}
const progress = {...emptyProgress(), bag: {acorn: 2}, bookmark: 'rail',
  day: {phase: 'dusk', lantern: 'blue', pennant: 'coral'}, story: {...existing, market: true}};
const before = structuredClone(progress);
const copied = previewCopy(makeCopy(progress));
assert.equal(copied.status, 'ready');
assert.deepEqual(copied.progress.story, progress.story);
assert.deepEqual(copied.progress.bag, progress.bag);
assert.deepEqual(copied.progress.day, progress.day);
assert.equal(copied.progress.bookmark, 'rail');
const round = new CauldronRound();
loadRound(round, copied.progress);
assert.deepEqual(round.story, progress.story);
loadRound(round, {...progress, story: {...existing, market: 'damaged'}});
assert.deepEqual(round.story, existing);
assert.deepEqual(progress, before, 'copying and loading never rewrite the supplied farm');
loadRound(round, emptyProgress());
assert.equal(round.story, undefined, 'another farm does not inherit the market mark');

// Hit the settled silhouettes, not an entire grid cell or a wooden rim.
assert.equal(coinAt([1, 5, 10], 78, 48), 0);
assert.equal(coinAt([1, 5, 10], 186, 48), 1);
assert.equal(coinAt([1, 5, 10], 294, 48), 2);
assert.equal(coinAt([1], 78 + 26 * .79 - .25, 48), 0);
assert.equal(coinAt([1], 78 + 26 * .79 + 1, 48), -1);
for (const [x, y] of [[12, 70], [132, 48], [78, 100], [NaN, 48], [78, Infinity]]) {
  assert.equal(coinAt([1], x, y), -1);
}
assert.equal(coinAt([], 78, 48), -1);
console.log('Orchard: payment/change outcomes, Library cross-checks, independent market mark, portable farms and coin edges passed.');
