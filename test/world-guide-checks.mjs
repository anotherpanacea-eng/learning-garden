import assert from 'node:assert/strict';
import {CauldronRound, nextStep} from '../dist/world/cauldron-core.mjs';

// A fresh visit starts at the neighbour's barn.
const round = new CauldronRound();
assert.deepEqual(nextStep(round), {code: 'first-visit', site: 'barn', target: 'barn'});

// After the request is opened, the guide asks for what is still missing:
// the barn recipe is two moonpetals and one acorn.
const seen = new Set(['barn']);
assert.deepEqual(nextStep(round, seen), {code: 'gather', site: 'barn', target: 'ingredients',
  missing: [{item: 'petal', count: 2}, {item: 'acorn', count: 1}]});
round.pick('petal-farm');
round.pick('acorn-path');
assert.deepEqual(nextStep(round, seen).missing, [{item: 'petal', count: 1}]);
round.pick('petal-path');
assert.deepEqual(nextStep(round, seen), {code: 'mix', site: 'barn', target: 'cauldron'});

// Extra ingredients don't hide the mixing step.
round.pick('petal-meadow');
assert.equal(nextStep(round, seen).code, 'mix');

// A finished potion points back to the place that asked for it.
round.add('petal');
round.add('petal');
round.add('acorn');
round.fill(1);
round.pour();
assert.equal(round.stir().ok, true);
assert.deepEqual(nextStep(round, seen), {code: 'deliver', site: 'barn', target: 'barn'});

// Delivering moves the guide to the next place, which needs its own visit.
assert.equal(round.deliver('barn', 0), true);
assert.deepEqual(nextStep(round, seen), {code: 'visit', site: 'shopA', target: 'shopA'});

// With every place mended the guide sends the player to the coven, then the egg.
const town = new CauldronRound();
town.job = null;
assert.deepEqual(nextStep(town), {code: 'coven', target: 'coven'});
town.broom = true;
assert.deepEqual(nextStep(town), {code: 'egg', target: 'egg'});
town.egg = true;
assert.deepEqual(nextStep(town), {code: 'free', target: null});

console.log('world guide checks passed');
