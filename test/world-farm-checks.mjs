import assert from 'node:assert/strict';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, formatProgressPreview, loadRound, makeCopy, previewCopy, previewLegacy, readableFarm} from '../dist/world/farm-data.mjs';

const raw = '{\n  "school": "air", "repaired": {"barn": {"colour": 2}, "shopA": {"colour": 3, "business": "books"}},\n'
  + '  "bag": {"petal": 3, "acorn": 2, "futureSeed": 12}, "job": "shopA",\n'
  + '  "unfamiliar": {"material": "willow", "pattern": [3, 1]}\n}';
const town = previewLegacy(raw);
assert.equal(town.status, 'ready');
assert.equal(town.progress.places.barn.colour, 2);
assert.equal(town.progress.places.shopA.business, 'books');
assert.equal(town.progress.school, 'air');
assert.deepEqual(town.progress.bag, {petal: 3, acorn: 2});
assert.equal(previewLegacy('{}').status, 'ready');
assert.equal(previewLegacy('{"repaired":').status, 'damaged');
assert.equal(previewLegacy('[]').status, 'damaged');
assert.equal(previewLegacy(null).status, 'missing');

const round = new CauldronRound();
round.pick('petal-farm');
round.add('petal');
round.fill(1);
const carried = applyRound({...emptyProgress(), novel: {kept: true}, places: {unknown: {state: 'future'}}}, round);
assert.equal(carried.bag.petal, 1);
assert.deepEqual(carried.picked, ['petal-farm']);
assert.deepEqual(carried.places.unknown, {state: 'future'});
assert.deepEqual(carried.novel, {kept: true});
const reopened = new CauldronRound();
loadRound(reopened, carried);
assert.equal(reopened.bag.petal, 1);
assert.equal(reopened.pot.petal, 0);
assert.equal(reopened.jug, 0);
assert.equal(reopened.pick('petal-farm'), false);

loadRound(reopened, town.progress);
assert.equal(reopened.repaired, true);
const copy = makeCopy({...town.progress, heroName: '<b>Synthetic</b>', recovery: raw, profile: 'explorer-1', future: 3});
assert.ok(!/Synthetic|explorer-1|futureSeed|unfamiliar/.test(copy));
assert.equal(previewCopy(copy).progress.places.shopA.business, 'books');
assert.equal(previewCopy(copy.replace('"version": 1', '"version": 2')).status, 'unsupported');
assert.equal(previewCopy(copy.replace('"petal": 3', '"petal": -1')).status, 'damaged');
assert.deepEqual(previewCopy(makeCopy(carried)).progress.picked, ['petal-farm']);
assert.equal(readableFarm({id: 'test', picture: '0', version: 1, revision: 0, progress: carried}), true);
assert.equal(readableFarm({id: 'test', picture: '0', version: 2, revision: 0, progress: carried}), false);
// One chosen neighbour belongs only to the farm that planned the trip.
const trip = {site: 'shopB', morning: false};
loadRound(reopened, {...emptyProgress(), trip: {site: 'shopB'}});
assert.deepEqual(reopened.trip, trip);
const planned = applyRound(emptyProgress(), reopened);
assert.deepEqual(planned.trip, trip);
reopened.pick('petal-farm');
assert.deepEqual(applyRound(planned, reopened).trip, trip);
reopened.trip = {site: 'boat', morning: true};
const morning = applyRound(planned, reopened);
assert.deepEqual(morning.trip, reopened.trip);
assert.deepEqual(previewCopy(makeCopy(morning)).progress.trip, reopened.trip);
assert.match(formatProgressPreview({trip}), /water trip/);
for (const bad of [undefined, {site: 'lake'}, {site: 'barn', morning: 'yes'}]) {
  loadRound(reopened, morning);
  loadRound(reopened, {...town.progress, trip: bad});
  assert.equal(reopened.trip, undefined);
  assert.equal(reopened.repaired, true);
  assert.equal(previewCopy(makeCopy({...town.progress, trip: bad})).progress.trip, undefined);
}
console.log('Farm data: legacy previews, exact visit settlement and private portable progress passed.');
