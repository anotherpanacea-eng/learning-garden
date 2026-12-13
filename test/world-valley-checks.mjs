import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {valley as content} from '../dist/world/core.mjs';
import {farmFromTiled, routeTo} from '../dist/world/walk-core.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy, readableFarm} from '../dist/world/farm-data.mjs';
import {advanceDay, readDay} from '../dist/world/valley-core.mjs';
import {rooms} from '../dist/room-registry.mjs';

const farm = farmFromTiled(JSON.parse(readFileSync(new URL('../dist/world/maps/farm.json', import.meta.url))));
const {barn, stops} = content;
const routes = new Set([...rooms.map(room => room.route), '#cafe', '#post/ferry', '#mercado', '#archive']);
assert.equal(new Set(stops.map(stop => stop.id)).size, 10);
for (const stop of stops) {
  assert.ok(routeTo(farm, farm.spawn, stop), stop.name);
  assert.ok(routes.has(stop.route), stop.route);
}
for (const [place] of Object.values(content.steps)) assert.ok(stops.some(stop => stop.id === place));

// Match the real input sequence in the browser on an independent fresh farm.
const round = new CauldronRound();
let here = farm.spawn;
function walk(point) {
  const path = routeTo(farm, here, point);
  assert.ok(path);
  here = path.at(-1) ?? here;
  assert.ok(Math.hypot(here.x - point.x, here.y - point.y) < 39);
}
walk(barn.position);
for (const spot of barn.pickups) {
  walk(spot);
  assert.ok(round.pick(spot.id));
}
walk(barn.pot);
for (const units of [2, 1]) {
  for (const item of ['petal', 'petal', 'acorn']) assert.ok(round.add(item));
  assert.ok(round.fill(units));
  assert.ok(round.pour());
  const result = round.stir();
  if (units === 2) {
    assert.equal(result.problem, 'water-more');
    assert.deepEqual(round.bag, {petal: 2, acorn: 1});
  } else assert.ok(result.ok);
}
walk(barn.position);
assert.ok(round.deliver('barn', 0));
assert.ok(!round.deliver('barn', 0));
const reload = new CauldronRound();
loadRound(reload, applyRound(emptyProgress(), round));
assert.deepEqual([...reload.picked], ['petal-farm', 'acorn-path', 'petal-path']);
assert.deepEqual(reload.bag, {petal: 0, acorn: 0});
assert.equal(reload.potion, false);
assert.equal(reload.job, 'shopA');
assert.equal(reload.places.barn.state, 'mended');
assert.equal(reload.places.barn.colour, 0);

const old = emptyProgress();
for (const id of ['barn', 'shopA', 'cottage', 'shopB', 'boat']) old.places[id] = {state: 'mended', version: 1, colour: 2};
loadRound(reload, previewCopy(makeCopy(old)).progress);
assert.equal(reload.job, null);
assert.equal(reload.day, undefined);
assert.equal(advanceDay(undefined, 'dusk'), null);
assert.equal(advanceDay(undefined, 'paper', 'invalid'), null);
for (const [action, colour, next] of [
  ['paper', 'blue', 'candle'], ['candle', null, 'hang'], ['hang', null, 'cloth'],
  ['cloth', 'coral', 'trim'], ['trim', null, 'fly'], ['fly', null, 'dusk'], ['dusk', null, 'paper'],
]) {
  reload.day = advanceDay(reload.day, action, colour);
  assert.equal(advanceDay(reload.day, action, colour), null);
  const restored = previewCopy(makeCopy(applyRound(old, reload))).progress;
  loadRound(reload, restored);
  assert.equal(reload.day.phase, next);
  assert.deepEqual(reload.places, old.places);
  assert.equal(reload.job, null);
}
assert.deepEqual(reload.day, {phase: 'paper', lantern: 'blue', pennant: 'coral'});
assert.equal(advanceDay(reload.day, 'paper', 'leaf').phase, 'candle');
// An installed colour may be kept only at the corresponding choice.
const keptLight = advanceDay(reload.day, 'keep-lantern');
assert.deepEqual(keptLight, {phase: 'cloth', lantern: 'blue', pennant: 'coral'});
assert.equal(advanceDay(keptLight, 'keep-lantern'), null);
assert.equal(advanceDay(reload.day, 'keep-pennant'), null);
assert.equal(advanceDay({phase: 'paper'}, 'keep-lantern'), null);
assert.equal(advanceDay({phase: 'cloth', lantern: 'leaf'}, 'keep-pennant'), null);
assert.equal(advanceDay({...reload.day, lantern: 'lost'}, 'keep-lantern'), null);
assert.equal(advanceDay(advanceDay(reload.day, 'paper', 'leaf'), 'keep-lantern'), null);
assert.equal(advanceDay(advanceDay(keptLight, 'cloth', 'blue'), 'keep-pennant'), null);
const keptBoth = advanceDay(keptLight, 'keep-pennant');
assert.deepEqual(keptBoth, {phase: 'dusk', lantern: 'blue', pennant: 'coral'});
assert.equal(advanceDay(keptBoth, 'keep-pennant'), null);
assert.deepEqual(advanceDay(keptBoth, 'dusk'), reload.day);
assert.deepEqual(advanceDay({phase: 'cloth', pennant: 'leaf'}, 'keep-pennant'),
  {phase: 'dusk', pennant: 'leaf'});

const malformed = {...old, day: {phase: 'missing'}};
assert.ok(readableFarm({id: 'one', picture: '0', version: 1, revision: 0, progress: malformed}));
loadRound(reload, malformed);
assert.equal(reload.day, undefined);
assert.deepEqual(reload.places, old.places);
assert.deepEqual(readDay({phase: 'fly', lantern: 'blue', name: 'unrelated'}), {phase: 'cloth', lantern: 'blue'});
console.log('Valley: connected stops, barn replay, repeatable day and isolated recovery passed.');
