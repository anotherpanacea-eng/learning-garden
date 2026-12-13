import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CauldronRound, availablePickups, brew, pickups} from '../dist/world/cauldron-core.mjs';
import {SITES, brew as referenceBrew} from '../dist/world/core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {canStand, farmFromTiled, flightPoint, landingPoint, routeTo} from '../dist/world/walk-core.mjs';

const map = farmFromTiled(JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url))));
for (const site of SITES) {
  const recipe = site.recipe;
  const [top, bottom] = recipe.water;
  const exact = top * recipe.jug / bottom;
  assert.ok(Number.isInteger(exact));
  for (const items of [{}, recipe.items, {...recipe.items, petal: 6}]) {
    for (let water = 0; water <= recipe.jug * 2; water++) {
      assert.deepEqual(brew(items, water, site.id), referenceBrew(recipe, {items, water}));
    }
  }
}

const round = new CauldronRound();
for (const spot of pickups) assert.equal(round.pick(spot.id), true);
const shortMixture = new CauldronRound();
assert.equal(shortMixture.pick('petal-farm'), true);
assert.equal(shortMixture.add('petal'), true);
assert.equal(shortMixture.fill(1), true);
assert.equal(shortMixture.pour(), true);
for (let i = 0; i < 2; i++) {
  assert.deepEqual(shortMixture.stir(), {ok: false, problem: 'less', item: 'petal'});
  assert.equal(shortMixture.attemptedWater, null);
  assert.equal(shortMixture.water, 1);
  assert.equal(shortMixture.bag.petal, 0);
  assert.equal(shortMixture.pot.petal, 1);
}
const restored = new CauldronRound();
loadRound(restored, applyRound(emptyProgress(), shortMixture));
assert.equal(restored.bag.petal, 1);
assert.equal(restored.pot.petal, 0);
assert.equal(restored.water, 0);
assert.equal(shortMixture.chooseRequest('shopA'), true);
assert.equal(shortMixture.bag.petal, 1);
assert.equal(shortMixture.pot.petal, 0);
assert.equal(shortMixture.water, 0);

for (const site of SITES) {
  assert.equal(round.job, site.id);
  for (const [item, amount] of Object.entries(site.recipe.items)) {
    for (let i = 0; i < amount; i++) assert.equal(round.add(item), true);
  }
  const [top, bottom] = site.recipe.water;
  const portions = top * site.recipe.jug / bottom;
  for (let i = 0; i < portions; i++) {
    assert.equal(round.fill(1), true);
    assert.equal(round.pour(), true);
    if (i + 1 < portions) {
      assert.deepEqual(round.stir(), {ok: false, problem: 'water-less'});
      assert.equal(round.water, i + 1);
      assert.equal(round.potion, false);
    }
  }
  assert.deepEqual(round.stir(), {ok: true});
  assert.equal(round.chooseRequest(site.id === 'boat' ? 'barn' : 'boat'), false);
  if (site.kind === 'shop') assert.equal(round.deliver(site.id, 2), false, 'do not spend a potion before the business choice');
  const reloaded = new CauldronRound();
  loadRound(reloaded, applyRound(emptyProgress(), round));
  assert.equal(reloaded.job, site.id);
  assert.equal(reloaded.potion, true);
  assert.equal(reloaded.isMended(site.id), false);
  assert.equal(round.deliver(site.id, 2, 'books'), true);
}
assert.equal(round.chooseSchool('fire'), true);
assert.equal(round.chooseSchool('earth'), false);
assert.equal(round.learnBroom(), true);
assert.equal(round.discoverEgg(), true);
assert.equal(round.repaint('shopA', 4, 'toys'), true);
assert.equal(round.places.shopA.business, 'books');
const reopened = new CauldronRound();
const backup = previewCopy(makeCopy(applyRound(emptyProgress(), round)));
loadRound(reopened, backup.progress);
assert.equal(reopened.school, 'fire');
assert.equal(reopened.broom, true);
assert.equal(reopened.egg, true);
assert.equal(reopened.places.shopA.colour, 4);
assert.equal(reopened.places.shopA.business, 'books');
assert.equal(reopened.potion, false);
assert.equal(reopened.job, null);
const earlier = new CauldronRound();
loadRound(earlier, {...emptyProgress(), places: {shopA: {state: 'mended', colour: 2, version: 7, unknown: 'keep'}}});
assert.equal(earlier.repaint('shopA', 4, 'flowers'), true);
assert.deepEqual(earlier.places.shopA, {state: 'mended', colour: 4, business: 'flowers', version: 7, unknown: 'keep'});

const shortage = new CauldronRound();
shortage.picked = new Set(pickups.map(spot => spot.id));
shortage.bag.petal = 6;
const resupply = availablePickups(shortage);
assert.equal(resupply.filter(spot => spot.item === 'petal').length, 1);
for (const spot of resupply) assert.ok(routeTo(map, map.spawn, spot)?.length, `Resupply is blocked: ${spot.id}`);
const petal = resupply.find(spot => spot.item === 'petal');
assert.equal(shortage.pick(petal.id), true);
assert.equal(shortage.pick(petal.id), false);
assert.equal(availablePickups(shortage).some(spot => spot.item === 'petal'), false);

const lake = {x: 1272, y: 984};
assert.equal(canStand(map, lake.x, lake.y), false);
const landing = landingPoint(map, lake);
assert.equal(canStand(map, landing.x, landing.y), true);
assert.deepEqual(flightPoint(map, {x: -50, y: 99999}), {x: 10, y: map.height * map.size - 10});
console.log('Parity repairs: all recipe quantities, numbered pours, durable choices, recoverable supply and safe broom landings passed.');
