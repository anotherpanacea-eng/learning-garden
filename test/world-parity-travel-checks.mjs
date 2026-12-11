import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canStand, farmFromTiled, routeTo} from '../dist/world/walk-core.mjs';

const raw = JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url)));
const farm = farmFromTiled(raw);
const {markers, spawn} = farm;
const mainland = ['Woods', 'TownSquare', 'LibraryDoor', 'ShopA', 'Cottage', 'ShopB', 'Boatkeeper', 'Coven', 'MainlandFerry', 'MainlandArrival'];
const island = ['IslandArrival', 'IslandFerry', 'Egg'];
for (const mark of mainland) {
  const point = markers[mark];
  assert.ok(point && canStand(farm, point.x, point.y), `${mark} needs a standable tile`);
  assert.ok(routeTo(farm, spawn, point)?.length, `${mark} must be reachable from a fresh farm`);
}
for (const mark of island) {
  const point = markers[mark];
  assert.ok(point && canStand(farm, point.x, point.y), `${mark} needs a standable tile`);
  assert.equal(routeTo(farm, spawn, point), null, `The lake must keep ${mark} inaccessible on foot`);
  assert.ok(routeTo(farm, markers.IslandArrival, point), `${mark} must be walkable from the ferry landing`);
}
assert.ok(routeTo(farm, markers.MainlandArrival, markers.MainlandFerry)?.length);
console.log('Valley travel: mainland connections, separate island, and both ferry landings passed.');
