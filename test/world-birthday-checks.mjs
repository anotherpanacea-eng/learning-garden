import assert from 'node:assert/strict';
import {adjust, addBatch, checkTray} from '../dist/world/birthday-core.mjs';
import {BATCH_MODEL, BATCH_CASES} from '../dist/whole-batches-content.mjs';
import {batchPlanAssessment} from '../dist/whole-batches-core.mjs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';
import {emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';

assert.equal(BATCH_MODEL.baseGuests, 2);
assert.deepEqual(BATCH_MODEL.base, {'cloud-water': 100, 'star-water': 150});
assert.equal(BATCH_MODEL.transfer, 50);
assert.equal(BATCH_MODEL.jarCapacity, 500);
const targets = [[2, 100, 150], [4, 200, 300], [6, 300, 450]];
let tray = Object.freeze({cloud: 0, star: 0});
for (const [guests, cloud, star] of targets) {
  const previous = tray, beforeAdd = structuredClone(tray);
  tray = addBatch(previous);
  assert.deepEqual(previous, beforeAdd, 'adding a whole copy leaves the earlier tray unchanged');
  assert.deepEqual(tray, {cloud, star}, 'each whole copy adds both portions');
  assert.notEqual(tray, previous);
  const source = BATCH_CASES.find(item => item.guests === guests);
  assert.ok(source);
  assert.deepEqual(source.targets, {'cloud-water': cloud, 'star-water': star});
  const plan = batchPlanAssessment(source, {copies: guests / 2});
  assert.equal(plan.matches, true);
  assert.equal(plan.guests, guests);
  assert.deepEqual(plan.totals, source.targets);
  const before = structuredClone(tray);
  assert.deepEqual(checkTray(tray, guests), {cloud: 0, star: 0, matches: true});
  assert.deepEqual(checkTray({cloud: 0, star: 0}, guests), {cloud: -cloud, star: -star, matches: false});
  assert.deepEqual(tray, before, 'checking leaves a fitting tray editable');
}

const one = Object.freeze({cloud: 100, star: 150});
let scooped = {cloud: 0, star: 0};
for (let i = 0; i < 2; i++) scooped = adjust(scooped, 'cloud', 1);
for (let i = 0; i < 3; i++) scooped = adjust(scooped, 'star', 1);
assert.deepEqual(scooped, one, 'two and three independent measures make the base card');
assert.deepEqual(adjust(one, 'cloud', -1), {cloud: 50, star: 150});
assert.deepEqual(adjust(one, 'star', 1), {cloud: 100, star: 200});
assert.deepEqual(one, {cloud: 100, star: 150});
assert.notEqual(adjust(one, 'cloud', 1), one);
for (const kind of ['cloud', 'star']) {
  assert.equal(adjust({cloud: 0, star: 0}, kind, -1), null);
  const edge = Object.freeze({cloud: 450, star: 450});
  assert.equal(adjust(edge, kind, 1)[kind], 500);
  assert.equal(adjust({cloud: 500, star: 500}, kind, 1), null);
}
for (const blocked of [{cloud: 450, star: 150}, {cloud: 100, star: 400}, {cloud: 500, star: 500}]) {
  const before = structuredClone(blocked);
  assert.equal(addBatch(blocked), null);
  assert.deepEqual(blocked, before, 'a failed whole copy adds neither ingredient');
}
assert.deepEqual(addBatch({cloud: 400, star: 350}), {cloud: 500, star: 500});
// Adding the same 100 mL to each jar looks right only on the cloud side.
assert.deepEqual(checkTray({cloud: 200, star: 250}, 4), {cloud: 0, star: -50, matches: false});
assert.deepEqual(checkTray({cloud: 0, star: 200}, 2), {cloud: -100, star: 50, matches: false});
assert.deepEqual(checkTray({cloud: 400, star: 300}, 6), {cloud: 100, star: -150, matches: false});
assert.deepEqual(checkTray(one, 4), {cloud: -100, star: -150, matches: false}, 'one group is not enough for four');

const prior = {parcel: true, tables: 3, page: true, reading: 'original', market: true,
  garden: 'all', asked: ['bakery', 'mill']};
assert.deepEqual(readStory({birthday: true}), {birthday: true}, 'retained mark needs no earlier page proof');
assert.deepEqual(readStory({...prior, birthday: true}), {...prior, birthday: true});
for (const birthday of [undefined, null, false, 0, 1, 'true', [], {}]) {
  assert.equal(readStory({birthday}), undefined);
  assert.deepEqual(readStory({...prior, birthday}), prior);
}
for (const stage of [{}, {parcel: true}, {tables: 2}, {tables: 6}, {page: true}]) {
  assert.equal(openAt({...stage, birthday: true}), openAt(stage));
}
const progress = {...emptyProgress(), bag: {acorn: 2}, supper: {guests: 3, bites: 2}, bookmark: 'windows',
  day: {phase: 'dusk', lantern: 'blue', pennant: 'coral'}, story: {...prior, birthday: true}};
const before = structuredClone(progress);
const copy = previewCopy(makeCopy(progress));
assert.equal(copy.status, 'ready');
for (const key of ['story', 'bag', 'supper', 'bookmark', 'day']) assert.deepEqual(copy.progress[key], progress[key]);
const round = new CauldronRound();
loadRound(round, copy.progress);
assert.deepEqual(round.story, progress.story);
loadRound(round, {...progress, story: {...prior, birthday: 'damaged'}});
assert.deepEqual(round.story, prior);
loadRound(round, emptyProgress());
assert.equal(round.story, undefined);
assert.deepEqual(progress, before, 'copying and loading preserve the supplied farm');
console.log('Birthday: complete copies, independent scoops, jar boundaries, signed checks, Library targets and portable contribution passed.');
