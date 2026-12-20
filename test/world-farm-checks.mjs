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

// A newer build may recognize additional keepsakes. Preserve those on the
// device, but only carry the two boolean pins this build knows into a copy.
{
  const game = new CauldronRound();
  const older = emptyProgress();
  loadRound(game, older);
  assert.equal(game.worldMarks, undefined);
  assert.equal(Object.hasOwn(applyRound(older, game), 'worldMarks'), false);
  const newer = {...older, worldMarks: {windowRule: true, boxPatternRule: 1, future: 'unknown'}};
  loadRound(game, newer);
  assert.deepEqual(game.worldMarks, {windowRule: true});
  assert.deepEqual(previewCopy(makeCopy(newer)).progress.worldMarks, {windowRule: true});
  game.worldMarks.boxPatternRule = true;
  const saved = applyRound(newer, game);
  assert.deepEqual(saved.worldMarks, {windowRule: true, boxPatternRule: true, future: 'unknown'});
  const restored = previewCopy(makeCopy(saved)).progress;
  assert.deepEqual(restored.worldMarks, {windowRule: true, boxPatternRule: true});
  assert.match(formatProgressPreview(restored), /owl.*ribbon pattern/);
  loadRound(game, {...older, worldMarks: ['windowRule']});
  assert.equal(game.worldMarks, undefined);
  assert.equal(Object.hasOwn(JSON.parse(makeCopy(older)).progress, 'worldMarks'), false);
}

// A mark belongs to this loaded farm. No migration, lost siblings or
// resurrection when a second write follows a removal.
{
  const round = new CauldronRound();
  const legacy = {windowRule: true, boxPatternRule: true};
  const extra = {testCard: 'future', unknown: {choice: 4}};
  const older = {...emptyProgress(), worldMarks: {...legacy, ...extra}};
  for (const windBag of ['puff', 'gust']) {
    loadRound(round, older);
    assert.deepEqual(round.worldMarks, legacy);
    round.worldMarks.windBag = windBag;
    const saved = applyRound(older, round);
    assert.deepEqual(saved.worldMarks, {...older.worldMarks, windBag});
    const copy = previewCopy(makeCopy(saved)).progress;
    assert.deepEqual(copy.worldMarks, {...legacy, windBag});
    assert.match(formatProgressPreview(copy), windBag === 'puff' ? /Puff pennant/ : /Gust pennant/);
    loadRound(round, saved);
    delete round.worldMarks.windBag;
    const cleared = applyRound(saved, round);
    assert.deepEqual(applyRound(cleared, round).worldMarks, older.worldMarks);
    assert.deepEqual(saved.worldMarks, {...older.worldMarks, windBag});
    assert.deepEqual(previewCopy(makeCopy(cleared)).progress.worldMarks, legacy);
    const single = {...emptyProgress(), worldMarks: {windBag}};
    loadRound(round, single);
    round.worldMarks = undefined;
    assert.equal(Object.hasOwn(applyRound(single, round), 'worldMarks'), false);
  }
  for (const windBag of ['GUST', 'puff ', 1, true, ['puff'], {id: 'gust'}, null]) {
    const invalid = {...older, worldMarks: {...legacy, windBag}};
    loadRound(round, invalid);
    assert.deepEqual(round.worldMarks, legacy);
    assert.deepEqual(previewCopy(makeCopy(invalid)).progress.worldMarks, legacy);
  }
  loadRound(round, {...older, worldMarks: Object.create({...legacy, windBag: 'puff'})});
  assert.equal(round.worldMarks, undefined);
}
