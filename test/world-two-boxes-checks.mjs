import assert from 'node:assert/strict';
import {cards, identify} from '../dist/world/two-boxes-core.mjs';

assert.deepEqual(Object.values(cards).map(c => [c.sign, c.list, c.guess]), [
  ['Willow brige', 'bridge', 'bridge'],
  ['Apples from the orchrd', 'orchard', 'orchard'],
  ['Up in the hayloft', 'haylofts', null],
  ['The ferry leaves from Dot’s landng', 'landing', 'planting'],
]);

// The same output backs two possible stories. Silence on the missing word separates them.
assert.equal(identify(cards.apples, 'orchard'), 'unknown');
assert.equal(identify(cards.bridge, 'bridge'), 'unknown');
assert.equal(identify(cards.hay, null), 'guess');
assert.equal(identify(cards.hay, 'haylofts'), 'list');
assert.equal(identify(cards.ferry, 'landing'), 'list');
assert.equal(identify(cards.ferry, 'planting'), 'guess');
assert.equal(identify(cards.apples, 'bridge'), null);
console.log('Both pretend helpers, matching suggestions and telling evidence passed.');
