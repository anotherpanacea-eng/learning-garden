import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CauldronRound, brew, pickups} from '../dist/world/cauldron-core.mjs';
import {brew as prototypeBrew, SITES} from '../dist/world/core.mjs';
import {farmFromTiled, routeTo} from '../dist/world/walk-core.mjs';

const barn = SITES.find(site => site.id === 'barn');
for (let petal = 0; petal <= 3; petal++) {
  for (let acorn = 0; acorn <= 2; acorn++) {
    for (let water = 0; water <= 8; water++) {
      const items = {petal, acorn};
      assert.deepEqual(brew(items, water), prototypeBrew(barn.recipe, {items, water}));
    }
  }
}

const map = farmFromTiled(JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url))));
const visit = new CauldronRound();
const starter = new Set(['petal-farm', 'acorn-path', 'petal-path', 'petal-meadow', 'acorn-meadow']);
for (const spot of pickups) {
  assert.ok(routeTo(map, map.spawn, spot)?.length, `Unreachable pickup ${spot.id}`);
  if (!starter.has(spot.id)) continue;
  assert.equal(visit.pick(spot.id), true);
  assert.equal(visit.pick(spot.id), false);
}
assert.deepEqual(visit.bag, {petal: 3, acorn: 2});
assert.equal(visit.deliver(), false);

visit.add('petal');
assert.equal(visit.takeOut('petal'), true);
assert.equal(visit.takeOut('petal'), false);
visit.add('acorn');
visit.fill(1);
assert.equal(visit.pour(), true);
assert.equal(visit.pour(), false);
visit.fill(2);
assert.equal(visit.pour(), true);
assert.equal(visit.water, 3);
assert.deepEqual(visit.stir(), {ok: false, problem: 'water-more'});
assert.equal(visit.attemptedWater, 3);
assert.equal(visit.water, 0);
assert.deepEqual(visit.bag, {petal: 3, acorn: 2});
visit.add('petal');
assert.equal(visit.attemptedWater, null);
assert.deepEqual(visit.stir(), {ok: false, problem: 'less', item: 'petal'});
assert.equal(visit.attemptedWater, null);
assert.equal(visit.water, 0);
assert.equal(visit.pot.petal, 1);
assert.equal(visit.bag.petal, 2);

visit.add('acorn');
visit.fill(2);
assert.deepEqual(visit.stir(), {ok: false, problem: 'less', item: 'petal'});
assert.equal(visit.jug, 2, 'a selected jug is still waiting to be poured');
assert.equal(visit.water, 0);
visit.close();
visit.close();
assert.equal(visit.jug, 0);
assert.equal(visit.attemptedWater, null);
assert.deepEqual(visit.pot, {petal: 0, acorn: 0});
assert.deepEqual(visit.bag, {petal: 3, acorn: 2});

visit.add('petal');
visit.add('petal');
visit.add('acorn');
visit.fill(1);
visit.pour();
assert.deepEqual(visit.stir(), {ok: true});
assert.equal(visit.stir(), null);
visit.close();
assert.deepEqual(visit.bag, {petal: 1, acorn: 1});
assert.equal(visit.potion, true);
assert.equal(visit.deliver(), true);
assert.equal(visit.deliver(), false);
assert.equal(visit.potion, false);
assert.equal(visit.repaired, true);
assert.equal(new CauldronRound().repaired, false);
console.log('Cauldron core: prototype parity, reachable pickups, measurement, refunds, and one repair passed.');
