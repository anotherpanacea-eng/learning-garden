import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readings, readStory, openAt} from '../dist/world/first-page-core.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy, previewLegacy} from '../dist/world/farm-data.mjs';
import {freshState} from '../dist/core.mjs';
import {keeperStoryContent} from '../dist/keeper-story-content.mjs';
import {ensureCafe, nextGuest, orderFor} from '../dist/cafe-core.mjs';

assert.deepEqual(readings, ['short', 'longer', 'original']);
const invalid = [undefined, null, false, true, 0, 6, 'map', [], ['page'], {}];
for (const value of invalid) assert.equal(readStory(value), undefined);
assert.equal(readStory({parcel: false, tables: 0, page: false}), undefined);
assert.equal(readStory({parcel: 'true', page: 1, reading: 'Short', tables: '6'}), undefined);
for (const tables of [-1, 7, .5, NaN, Infinity, '1', true, null]) {
  // A broken optional field cannot discard a separately kept page or parcel.
  assert.deepEqual(readStory({parcel: true, tables, page: true}), {parcel: true, page: true});
}
for (const reading of [null, [], {}, true, 1, 'SHORT', 'short ', 'future']) {
  assert.deepEqual(readStory({page: true, reading}), {page: true});
}
const supplied = Object.freeze({parcel: true, tables: 3, page: true, reading: 'longer',
  answers: [1], attempts: 4, orchard: true, author: 'unrecorded'});
assert.deepEqual(readStory(supplied), {parcel: true, tables: 3, page: true, reading: 'longer'});
assert.notEqual(readStory(supplied), supplied);

const base = {...emptyProgress(), bag: {petal: 3, acorn: 2}, picked: ['petal-farm'],
  places: {barn: {version: 1, state: 'mended', colour: 2}},
  day: {phase: 'dusk', lantern: 'blue', pennant: 'leaf'},
  supper: {guests: 1, bites: 5}, bookmark: 'rail', school: 'air', broom: true, egg: true};
const portableBase = previewCopy(makeCopy(base)).progress;
const restore = progress => previewCopy(JSON.stringify({format: 'learning-garden-world-farm', version: 1, progress}));
const withoutStory = value => { const copy = structuredClone(value); delete copy.story; return copy; };
const roundFields = round => Object.fromEntries(['bag', 'pot', 'picked', 'potion', 'places', 'job', 'school',
  'broom', 'egg', 'day', 'bridge', 'supper', 'ribbons', 'marsh', 'mail', 'quay', 'bookmark'].map(key =>
  [key, round[key] instanceof Set ? [...round[key]] : structuredClone(round[key])]));
const ordinary = new CauldronRound();
loadRound(ordinary, base);
const beforeRound = roundFields(ordinary);

// All combinations are readable, including a retained page with no parcel or
// tables. Loading never repairs story history against today's encounter order.
for (const parcel of [false, true]) for (let tables = 0; tables <= 6; tables++) {
  for (const page of [false, true]) for (const reading of [undefined, ...readings]) {
    const raw = {parcel, tables, page, reading};
    const expected = {...(parcel && {parcel: true}), ...(tables && {tables}),
      ...(page && {page: true}), ...(reading && {reading})};
    const story = Object.keys(expected).length ? expected : undefined;
    assert.deepEqual(readStory(raw), story);
    const destination = page ? 'map' : tables === 6 ? 'feast' : tables ? 'supper' : parcel ? 'drying' : 'storm';
    assert.equal(openAt(readStory(raw)), destination);
    const progress = {...base, story: raw};
    const before = structuredClone(progress);
    const round = new CauldronRound();
    loadRound(round, progress);
    assert.deepEqual(progress, before, 'opening must not rewrite a farm');
    assert.deepEqual(round.story, story);
    assert.deepEqual(roundFields(round), beforeRound, 'a story gives no repair, inventory, day or free-play gifts');
    const copy = previewCopy(makeCopy(progress));
    assert.equal(copy.status, 'ready');
    assert.deepEqual(copy.progress.story, story);
    assert.deepEqual(withoutStory(copy.progress), portableBase);
    assert.equal(openAt(copy.progress.story), destination);
  }
}
assert.equal(openAt(), 'storm');
for (const value of invalid) {
  const restored = restore({...base, story: value});
  assert.equal(restored.status, 'ready');
  assert.deepEqual(restored.progress, portableBase, 'invalid optional story leaves other progress usable');
}
assert.equal(previewLegacy('{}').progress.story, undefined);
assert.equal(previewCopy(makeCopy(emptyProgress())).progress.story, undefined);

// One farm's story settles with its actual last café table in the same copy;
// loading another farm clears it. No explorer story is consulted or exported.
const library = {keeperStory: {act: 4, page: 2}, notes: ['synthetic fixture']};
const libraryBefore = structuredClone(library);
const round = new CauldronRound();
// Open a farm from a newer build, collect something, then advance a known
// story choice. Future fields survive locally and stay out of portable copies.
const future = {...base, story: {page: true, futurePage: {found: true}, futureOffer: true}};
loadRound(round, future);
assert.deepEqual(round.story, {page: true});
round.bag.petal++;
const picked = applyRound(future, round);
assert.deepEqual(picked.story, future.story);
round.story.reading = 'longer';
const resumed = applyRound(picked, round);
assert.deepEqual(resumed.story, {...future.story, reading: 'longer'});
assert.deepEqual(JSON.parse(makeCopy(resumed)).progress.story, {page: true, reading: 'longer'});
const source = {...base, story: {parcel: true, tables: 5, reading: 'original'}};
loadRound(round, source);
round.story = {...round.story, tables: 6};
round.supper = {guests: 4, bites: 3};
const settled = applyRound(source, round);
assert.deepEqual(settled.story, {parcel: true, tables: 6, reading: 'original'});
assert.deepEqual(settled.supper, {guests: 4, bites: 3});
assert.equal(settled.story.page, undefined, 'six tables alone do not mark the page read');
assert.equal(openAt(settled.story), 'feast');
round.story = {...round.story, page: true};
const pageCopy = previewCopy(makeCopy({...applyRound(settled, round), explorer: library}));
assert.equal(pageCopy.status, 'ready');
assert.deepEqual(pageCopy.progress.story, {parcel: true, tables: 6, reading: 'original', page: true});
assert.equal(pageCopy.progress.explorer, undefined);
assert.deepEqual(library, libraryBefore);
loadRound(round, emptyProgress());
assert.equal(round.story, undefined);
assert.equal(round.supper, undefined);
assert.equal(openAt(round.story), 'storm');
loadRound(round, pageCopy.progress);
round.story.reading = 'short';
assert.equal(pageCopy.progress.story.reading, 'original', 'loaded stories cannot alias another farm/copy');
assert.deepEqual(source.story, {parcel: true, tables: 5, reading: 'original'});

// Independently reproduce the spec's six orders through the old café API.
// This proves the new sitting adapts the two ways of sharing six, rather than
// merely asserting that the pack agrees with its own totals.
const sitting = JSON.parse(readFileSync(new URL('../dist/world/content/supper.json', import.meta.url))).sitting;
const seeds = [9, 105, 297, 9, 105, 489];
const expectedOrders = [[2,2,4], [3,2,6], [2,3,6], [2,2,4], [3,2,6], [4,3,12]];
assert.equal(sitting.length, 6);
for (const [i, seed] of seeds.entries()) {
  const state = freshState();
  ensureCafe(state);
  state.cafe.seed = seed;
  state.cafe.range = 'small';
  assert.equal(nextGuest(state), true);
  const order = orderFor(state.cafe);
  assert.deepEqual([order.guests, order.bites, order.total], expectedOrders[i]);
  assert.equal(order.guest.id, 'ember');
  assert.deepEqual(order.wanted, ['warm', 'soft']);
  assert.deepEqual([sitting[i].guests, sitting[i].bites, sitting[i].guests * sitting[i].bites], expectedOrders[i]);
  assert.ok(typeof sitting[i].title === 'string' && sitting[i].title.trim());
  assert.equal(state.keeperStory, undefined, 'reproducing café orders does not invent Library story');
}
// The ordinary story has a readable static equivalent for each illustrated
// scene; map evidence limits and the deliberately incomplete author clue survive.
const pack = JSON.parse(readFileSync(new URL('../dist/world/content/first-page.json', import.meta.url)));
for (const id of ['storm', 'parcel', 'label', 'drying', 'supper', 'feast', 'reveal', 'map']) {
  const scene = pack[id];
  assert.ok(scene && typeof scene === 'object', id);
  for (const field of ['title', 'caption', 'alt']) assert.ok(typeof scene[field] === 'string' && scene[field].trim(), `${id}: ${field}`);
  assert.ok(Array.isArray(scene.lines));
  assert.ok(scene.lines.every(line => typeof line === 'string' && line.trim()));
  if (id !== 'map') assert.ok(scene.lines.length, `${id}: no story depends on animation or hearing`);
}
assert.equal(pack.storm.caption, 'Pip remembers the morning after the storm.');
assert.match(pack.storm.lines.join(' '), /fright/);
assert.match(pack.storm.lines.join(' '), /Ember/);
assert.match(pack.drying.lines.join(' '), /bakery windowsill/);
assert.match(pack.drying.lines.join(' '), /Sponge/);
assert.deepEqual(Object.keys(pack.map.readings), ['short', 'longer', 'original']);
for (const code of readings) {
  const version = pack.map.readings[code];
  assert.ok(typeof version.label === 'string' && version.label.trim());
  assert.ok(Array.isArray(version.paragraphs) && version.paragraphs.length);
  assert.ok(version.paragraphs.every(line => typeof line === 'string' && line.trim()));
}
assert.match(pack.map.readings.original.paragraphs.join(' '), /one of them me/);
assert.match(pack.map.readings.original.paragraphs.join(' '), /\[smudged word\]/);
assert.equal(pack.map.limit, keeperStoryContent.page.mapLimit);
for (const landmark of ['high ford', 'willow brook', 'bridge road', 'mill', 'sponge']) {
  assert.ok(pack.map.alt.toLowerCase().includes(landmark), `static map description: ${landmark}`);
}
assert.match(pack.map.overlay, /orchard now/i);
assert.match(pack.map.trace, /ford.*Sponge.*mill/);
for (const word of ['marsh', 'brook']) assert.ok(typeof pack.map.glossary[word] === 'string' && pack.map.glossary[word].trim());
assert.match(pack.map.question, /^Mira:/);
console.log('First page: optional story combinations, honest destinations, no gifts, farm copy/isolation, six independent café seeds and static story/map content passed.');
