// Source checks for the walkable world prototype (dist/world/).
// Run: node test/world-checks.mjs
import assert from 'node:assert/strict';
import {
  SITES, START, CAULDRON, EGG, ISLAND_LANDING, DOCK, FIRST_ITEMS, INGREDIENTS, COLOURS,
  buildMap, walkable, spawnSpots, underControls, findPath, besideTiles, brew, oops, readSave, nextJob, fractionText
} from '../dist/world/core.mjs';

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log(`ok - ${name}`); };
const map = buildMap();
const spots = spawnSpots(map);
const onIsland = t => t.x >= 29 && t.x <= 32 && t.y >= 22 && t.y <= 24;

check('the start, the dock and the island landing are standable', () => {
  assert.ok(walkable(map, START.x, START.y));
  assert.ok(walkable(map, DOCK.x, DOCK.y));
  assert.ok(walkable(map, ISLAND_LANDING.x, ISLAND_LANDING.y));
  assert.ok(walkable(map, EGG.x, EGG.y));
});

check('every place to visit on the mainland can be reached on foot from the start', () => {
  for (const box of [...SITES, {...CAULDRON, w: 1, h: 1}]) {
    const reachable = besideTiles(map, box, START).some(t => findPath(map, START, t));
    assert.ok(reachable, `${box.id || 'cauldron'} cannot be reached`);
  }
});

check('the island cannot be walked to, and can be flown to', () => {
  assert.equal(findPath(map, START, ISLAND_LANDING), null);
  assert.ok(findPath(map, START, ISLAND_LANDING, true));
});

check('every ingredient has places to grow, and mainland ones are reachable on foot', () => {
  for (const type of Object.keys(INGREDIENTS)) {
    assert.ok(spots[type].length >= 6, `${type} has ${spots[type].length} spots`);
    for (const s of spots[type]) if (!onIsland(s)) assert.ok(findPath(map, START, s), `${type} at ${s.x},${s.y}`);
  }
});

check('no ingredient grows under the joystick, action buttons, request card or menu', () => {
  for (const type of Object.keys(INGREDIENTS)) for (const s of spots[type]) assert.ok(!underControls(s.x, s.y), `${type} at ${s.x},${s.y}`);
  for (const f of FIRST_ITEMS) assert.ok(!underControls(f.x, f.y));
  assert.ok(underControls(0, 25) && underControls(35, 25) && underControls(17, 1) && underControls(33, 4));
  assert.ok(!underControls(17, 25) && !underControls(0, 10) && !underControls(17, 4));
});

check('the first items stand on open ground beside the farm', () => {
  for (const f of FIRST_ITEMS) {
    assert.ok(walkable(map, f.x, f.y), `${f.type} at ${f.x},${f.y}`);
    assert.ok(Math.hypot(f.x - START.x, f.y - START.y) < 8);
  }
});

check('each recipe asks for water the jug marks can measure', () => {
  for (const site of SITES) {
    const [n, d] = site.recipe.water;
    assert.equal((n * site.recipe.jug) % d, 0, `${site.id}: ${n}/${d} with ${site.recipe.jug} marks`);
    assert.ok(n < d);
  }
});

check('brew: the recipe exactly, with an equivalent amount of water, succeeds', () => {
  const r = {items: {petal: 3, mushroom: 1}, water: [1, 2], jug: 4};
  assert.deepEqual(brew(r, {items: {petal: 3, mushroom: 1}, water: 2}), {ok: true});
  // Two pours of one quarter each make a half.
  assert.deepEqual(brew({...r, jug: 4}, {items: {petal: 3, mushroom: 1}, water: 1 + 1}), {ok: true});
  const thirds = {items: {acorn: 2}, water: [1, 3], jug: 6};
  assert.deepEqual(brew(thirds, {items: {acorn: 2}, water: 2}), {ok: true});
});

check('brew: each mistake is named', () => {
  const r = {items: {petal: 2, acorn: 1}, water: [1, 2], jug: 2};
  assert.equal(brew(r, {items: {}, water: 0}).problem, 'empty');
  assert.equal(brew(r, {items: {petal: 2, acorn: 1}, water: 2}).problem, 'water-more');
  assert.equal(brew(r, {items: {petal: 2, acorn: 1}, water: 0}).problem, 'water-less');
  assert.deepEqual(brew(r, {items: {petal: 3, acorn: 1}, water: 1}), {ok: false, problem: 'more', item: 'petal'});
  assert.deepEqual(brew(r, {items: {petal: 2, acorn: 1, shell: 1}, water: 1}), {ok: false, problem: 'more', item: 'shell'});
  assert.deepEqual(brew(r, {items: {petal: 1, acorn: 1}, water: 1}), {ok: false, problem: 'less', item: 'petal'});
  // Too much is shown before too little.
  assert.equal(brew(r, {items: {petal: 5}, water: 1}).problem, 'more');
  for (const res of [{problem: 'empty'}, {problem: 'water-more'}, {problem: 'water-less'}, {problem: 'more', item: 'acorn'}, {problem: 'less', item: 'shell'}]) {
    const [pic, words] = oops(res);
    assert.ok(pic && words.length > 5);
  }
});

check('fractions print as single glyphs where one exists', () => {
  assert.equal(fractionText([1, 2]), '½');
  assert.equal(fractionText([2, 3]), '⅔');
  assert.equal(fractionText([2, 5]), '2/5');
});

check('a saved town reads what it can and drops the rest', () => {
  const fresh = readSave(null);
  assert.equal(fresh.job, 'barn');
  assert.deepEqual(fresh.repaired, {});
  assert.deepEqual(readSave('not json'), fresh);
  const town = readSave(JSON.stringify({
    school: 'fire', job: 'cottage', potion: true, broom: 'yes',
    bag: {petal: 3, acorn: -1, shell: 2.5, dragon: 4},
    repaired: {barn: {colour: 2}, shopA: {colour: 99, business: 'books'}, castle: {colour: 1}, cottage: 'oops'}
  }));
  assert.equal(town.school, 'fire');
  assert.equal(town.job, 'cottage');
  assert.equal(town.potion, true);
  assert.equal(town.broom, false);
  assert.deepEqual(town.bag, {petal: 3});
  assert.deepEqual(town.repaired, {barn: {colour: 2, business: null}, shopA: {colour: 0, business: 'books'}});
  assert.equal(readSave(JSON.stringify({school: 'lightning'})).school, null);
  assert.ok(COLOURS.length >= 2);
});

check('the next job is the first place still broken', () => {
  assert.equal(nextJob(readSave(null)), 'barn');
  const all = Object.fromEntries(SITES.map(s => [s.id, {colour: 0}]));
  assert.equal(nextJob({repaired: all}), null);
  assert.equal(nextJob({repaired: {barn: {colour: 0}}}), 'shopA');
});

console.log(`\nWorld prototype checks passed: ${passed}.`);
