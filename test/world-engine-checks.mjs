import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {repairFrame} from '../dist/world/paint.mjs';
import {BUSINESSES} from '../dist/world/core.mjs';
import {canStand, farmFromTiled, routeTo, walkBy} from '../dist/world/walk-core.mjs';

const raw = JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url)));
const farm = farmFromTiled(raw);
const center = (x, y) => ({x: (x + .5) * 48, y: (y + .5) * 48});
const west = center(10, 7), meadow = center(17, 7), shore = center(18, 18);

assert.deepEqual(farm.spawn, center(4, 7));
assert.ok(canStand(farm, farm.spawn.x, farm.spawn.y));
assert.deepEqual(routeTo(farm, center(2, 7), {x: 108, y: 352}), []);
assert.equal(routeTo(farm, west, center(11, 7)), null, 'rock is solid');
assert.equal(routeTo(farm, shore, center(18, 19)), null, 'water is solid');
assert.equal(routeTo(farm, shore, center(27, 22)), null, 'island is open terrain but unreachable across water');
assert.equal(routeTo(farm, west, center(-1, 7)), null);
assert.equal(routeTo(farm, west, center(farm.width, 7)), null);

const route = routeTo(farm, west, meadow);
assert.deepEqual(route[0], west);
assert.deepEqual(route.at(-1), meadow);
assert.ok(route.some(point => point.y !== west.y), 'the route detours around the rock');
for (let i = 1; i < route.length; i++) {
  const start = route[i - 1], end = route[i];
  assert.equal(Math.abs(start.x - end.x) + Math.abs(start.y - end.y), 48);
  const arrived = walkBy(farm, start, end.x - start.x, end.y - start.y, false);
  assert.ok(Math.hypot(arrived.x - end.x, arrived.y - end.y) < .01);
}

const offCenter = {x: west.x + 8, y: west.y + 7};
assert.deepEqual(routeTo(farm, offCenter, meadow)[0], west, 'an off-center route first returns to the current tile center');
const blocked = walkBy(farm, west, 620, 0);
assert.ok(blocked.x >= west.x && blocked.x <= 11 * 48 - 10, 'late frame stops before the rock');
assert.equal(blocked.y, west.y);
const stoppedAtShore = walkBy(farm, shore, 0, 350);
assert.ok(stoppedAtShore.y <= 19 * 48 - 10);
const stoppedAtEdge = walkBy(farm, center(1, 10), -800, 0);
assert.ok(stoppedAtEdge.x >= 10);

const slide = walkBy(farm, center(10, 7), 48, 24);
assert.ok(slide.x <= 11 * 48 - 10 && slide.y > west.y, 'diagonal pressure slides along the rock');
const corner = {width: 2, height: 2, size: 48, blocked: [false, true, true, false]};
const stoppedAtCorner = walkBy(corner, center(0, 0), 65, 65);
assert.ok(stoppedAtCorner.x <= 38 && stoppedAtCorner.y <= 38, 'touching blocked corners cannot be crossed diagonally');

// Both lots may host any trade, and they must return to their own damaged
// fronts when the player switches to a fresh farm.
const {frames} = JSON.parse(readFileSync(new URL('../dist/world/art/repairs.json', import.meta.url)));
for (const [lot, ruin] of [['shopA','shop-ruin-a'], ['shopB','shop-ruin-b'], ['cottage','cottage-ruin']]) {
  assert.equal(repairFrame(lot, false, BUSINESSES[0]), ruin);
  assert.ok(frames[ruin]);
  assert.equal(repairFrame(lot, true, null), null, 'retain the original art for a repair without a trade');
  if (lot === 'cottage') continue;
  for (const business of BUSINESSES) {
    const key = repairFrame(lot, true, business);
    assert.equal(key, 'shop-' + business.id);
    assert.equal(frames[key].frame.w, 384);
    assert.deepEqual(frames[key].pivot, {x: .5, y: 1});
  }
}

console.log('Engine walking checks passed: Tiled geometry, reachability, clearance, and movement.');
