import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {farmFromTiled, routeTo, deliveryRoute, canStand, walkBy} from '../dist/world/walk-core.mjs';

const map = farmFromTiled(JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url))));
const stops = JSON.parse(readFileSync(new URL('../dist/world/content/valley.json', import.meta.url))).stops;
const stop = id => stops.find(point => point.id === id);
const centre = (col, row, size = map.size) => ({x: (col + .5) * size, y: (row + .5) * size});
const tileCentre = p => centre(Math.floor(p.x / map.size), Math.floor(p.y / map.size));
const trips = [
  ['farm', 'cafe', 42, [[9,7],[9,6],[13,6],[13,7],[31,7],[31,10],[32,10],[32,11],[39,11]]],
  ['cafe', 'mill', 35, [[39,11],[32,11],[32,10],[31,10],[31,7],[18,7],[18,13]]],
  ['mill', 'ferry', 11, [[25,13],[25,17],[26,17]]],
  ['ferry', 'farm', 36, [[26,17],[25,17],[25,13],[18,13],[18,7],[13,7],[13,6],[9,6],[9,7]]],
];
function walk(route, from) {
  let feet = {...from};
  for (const target of route) {
    const dx = target.x - feet.x, dy = target.y - feet.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
    for (let i = 0; i < steps; i++) {
      feet = walkBy(map, feet, dx / steps, dy / steps, false);
      assert.ok(canStand(map, feet.x, feet.y));
    }
    assert.ok(Math.hypot(feet.x - target.x, feet.y - target.y) < .001, 'actual feet reach each corner without sliding');
  }
  return feet;
}
const before = structuredClone({map, stops});
for (const [start, end, edges, corners] of trips) {
  const from = stop(start), destination = stop(end);
  const route = deliveryRoute(map, from, destination, start);
  assert.ok(route);
  assert.equal(route.length - 1, edges, `${start} to ${end}: published lane length`);
  assert.deepEqual(route[0], tileCentre(from), 'retain the safe start centre');
  assert.deepEqual(route.at(-1), tileCentre(destination), 'retain the destination tile');
  for (let i = 1; i < route.length; i++) {
    assert.equal(Math.abs(route[i].x - route[i - 1].x) + Math.abs(route[i].y - route[i - 1].y), map.size);
  }
  let index = 0;
  for (const [col, row] of corners) {
    const wanted = centre(col, row);
    index = route.findIndex((point, i) => i >= index && point.x === wanted.x && point.y === wanted.y);
    assert.ok(index >= 0, 'visit each declared corner in order');
  }
  const reached = walk(route, from);
  assert.ok(Math.hypot(reached.x - destination.x, reached.y - destination.y) < .001);
  const offCentre = {x: from.x + 8, y: from.y + 7};
  assert.ok(canStand(map, offCentre.x, offCentre.y));
  const fromFeet = deliveryRoute(map, offCentre, destination, start);
  assert.deepEqual(fromFeet[0], tileCentre(offCentre));
  const fromOffCentre = walk(fromFeet, offCentre);
  assert.ok(Math.hypot(fromOffCentre.x - destination.x, fromOffCentre.y - destination.y) < .001);
}
assert.ok(deliveryRoute(map, stop('farm'), stop('cafe'), 'farm').length > routeTo(map, stop('farm'), stop('cafe')).length,
  'the optional walk follows the lane rather than the shortest cross-country route');

// Wandered departures and non-consecutive stops use the existing search exactly.
for (const [from, destination, start] of [
  [centre(17, 7), stop('cafe'), undefined], [stop('farm'), stop('mill'), 'farm'],
  [stop('cafe'), stop('farm'), 'cafe'], [stop('mill'), stop('cafe'), 'unknown'],
  [stop('farm'), {x: 108, y: 352}, 'farm'], [stop('farm'), stop('farm'), 'farm'],
]) assert.deepEqual(deliveryRoute(map, from, destination, start), routeTo(map, from, destination));
const withinTile = {...stop('cafe'), x: stop('cafe').x + 5, y: stop('cafe').y + 3};
assert.deepEqual(deliveryRoute(map, stop('farm'), withinTile, 'farm').at(-1), tileCentre(withinTile));
for (const startId of [undefined, 'farm']) {
  assert.equal(deliveryRoute(map, centre(27, 22), stop('cafe'), startId), null, 'walking never crosses from the island');
}
assert.equal(deliveryRoute(map, stop('farm'), {id: 'island', ...centre(27, 22)}, 'farm'), null);
assert.equal(deliveryRoute(map, stop('farm'), {id: 'cafe', ...centre(11, 7)}, 'farm'), null, 'blocked final tile stays unreachable');

// A blocked corner and an isolated but open corner each discard the whole
// scenic proposal; neither leaves a partial route ending at an intermediate.
const blockedCorner = {...map, blocked: [...map.blocked]};
blockedCorner.blocked[6 * map.width + 9] = true;
assert.ok(routeTo(blockedCorner, stop('farm'), stop('cafe')));
assert.deepEqual(deliveryRoute(blockedCorner, stop('farm'), stop('cafe'), 'farm'),
  routeTo(blockedCorner, stop('farm'), stop('cafe')));
const isolatedCorner = {width: 44, height: 29, size: 48, blocked: Array(44 * 29).fill(false)};
for (const [col, row] of [[8,6],[10,6],[9,5],[9,7]]) isolatedCorner.blocked[row * 44 + col] = true;
assert.equal(routeTo(isolatedCorner, stop('farm'), centre(9, 6)), null);
assert.deepEqual(deliveryRoute(isolatedCorner, stop('farm'), stop('cafe'), 'farm'),
  routeTo(isolatedCorner, stop('farm'), stop('cafe')));

// If terrain becomes blocked after planning, the normal feet rule stops the
// next substep. The presentation can cancel; it must not push through a wall.
const route = deliveryRoute(map, stop('mill'), stop('ferry'), 'mill');
const changed = {...map, blocked: [...map.blocked]};
const next = route[2], previous = route[1];
changed.blocked[Math.floor(next.y / map.size) * map.width + Math.floor(next.x / map.size)] = true;
const halted = walkBy(changed, previous, next.x - previous.x, next.y - previous.y, false);
assert.ok(Math.hypot(halted.x - next.x, halted.y - next.y) >= 10);
assert.ok(canStand(changed, halted.x, halted.y));
assert.deepEqual({map, stops}, before, 'planning and walking do not mutate terrain or stops');
console.log('Moth routes: four lane lengths, real feet, ordered corners, detours, fallback, island and blocked-step safety passed.');
