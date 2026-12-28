import assert from 'node:assert/strict';
import {SITES, readContent} from '../dist/world/core.mjs';
import {height, board, add, mode, pour, pairs, alone, split, fitsFrame, readTrip, compare, flaskTrip} from '../dist/world/jug-core.mjs';

const pack = await readContent(new URL('../dist/world/content/jug.json', import.meta.url));
const ids = SITES.map(({id}) => id);
const day = board(SITES.map(({id, recipe}) => ({site: id, ...recipe})));
const morning = board(SITES.map(({id, recipe}) => ({site: id, ...(pack.changes[id] ?? recipe)})));
for (const order of pack.orders) assert.deepEqual([...order].sort(), [...ids].sort());
assert.notDeepEqual(pack.orders[0], pack.orders[1]);
assert.deepEqual(day.map(r => [r.units, r.marks, r.jug]), [[6,1,2],[6,2,4],[8,2,3],[9,3,4],[4,2,6]]);
assert.deepEqual(morning.map(r => [r.units, r.marks, r.jug]), [[6,1,2],[4,1,3],[8,2,3],[9,3,4],[6,3,6]]);
for (const [rows, totals, partners] of [
  [day, [12,14,15,10,14,15,10,17,12,13], ['shopA','barn','boat',null,'cottage']],
  [morning, [10,14,15,12,12,13,10,17,14,15], ['boat','cottage','shopA',null,'barn']]
]) {
  const all = pairs(rows);
  assert.deepEqual(all.map(pair => pair.total), totals);
  for (const [i, {a, b, result}] of all.entries()) {
    const total = totals[i];
    assert.equal(result, total === 12 ? 'exact' : total < 12 ? 'short' : 'over');
    if (a === 'shopB' || b === 'shopB') assert.equal(result, 'over');
  }
  assert.equal(fitsFrame(rows), true);
  for (const [i, id] of ids.entries()) {
    const {gap, fillers} = alone(rows, id);
    assert.equal(gap, 12 - rows[i].units);
    assert.deepEqual(fillers, partners[i] ? [partners[i]] : []);
    assert.deepEqual(split(rows, rows[i].units).above.filter(site => site !== id), fillers);
  }
}
assert.deepEqual(split(day, 6).below, ['barn','shopA']);
assert.deepEqual(split(day, 3).below, []);
assert.equal(fitsFrame([{units: 9}, {units: 9}]), false);
assert.deepEqual(pour([9,4]), {result:'over', total:13, gap:0, spill:1});
assert.deepEqual(pour([4,6]), {result:'short', total:10, gap:2, spill:0});
for (const value of [[1,5],[1,0],[0,2],[3,2],[1.5,3],null]) {
  assert.equal(height(value), null);
  assert.deepEqual(board([{site:'missing',water:value,jug:5}]), []);
}
assert.deepEqual(board([{site:'bad',water:[1,3],jug:4}]), []);
const one = add([], 'barn'), two = add(one, 'shopA');
assert.deepEqual([mode([]),mode(one),mode(two)], ['idle','alone','pair']);
assert.deepEqual(two, ['barn','shopA']);
assert.equal(add(one, 'barn'), one);
assert.equal(add(one, 'boat', 0), one);
assert.equal(add(two, 'boat'), two);
const attempt = {board: day, stack: two, bar: 5, result: pour([6,6])};
const before = structuredClone(attempt);
const spare = board(pack.spare).map(row => row.units);
assert.deepEqual(spare, [3,9]);
assert.equal(pour(spare).result, 'exact');
// The example meets the brim with two different markings, as the Day-1 brim pairs do,
// and never repeats a pair the player can carry on either day.
const example = board(pack.spare);
assert.notEqual(example[0].jug, example[1].jug);
const mark = r => r.marks + '/' + r.jug;
for (const rows of [day, morning]) for (const {a, b, result} of pairs(rows)) if (result === 'exact') {
  const pair = [a, b].map(site => mark(rows.find(r => r.site === site)));
  assert.ok(!example.every(r => pair.includes(mark(r))));
}
assert.equal(typeof pack.example, 'string');
assert.deepEqual(attempt, before);
for (const morning of [undefined, false, true]) {
  const trip = {site:'barn'};
  if (morning !== undefined) trip.morning = morning;
  assert.deepEqual(readTrip(trip, ids), {site:'barn', morning: morning === true});
}
for (const value of [null, 'barn', [], {site:'well'}, ...['yes',1,null].map(morning => ({site:'barn',morning}))]) {
  assert.equal(readTrip(value, ids), undefined);
}

// 679a: compare(a, b) reads raw board rows by height alone and says where b ends against a.
// Each wrong prediction gets its own reason. It names the idea behind that guess, then the
// pair's arithmetic, so swapping two replies would answer the wrong guess.
const routes = [
  [false, 'shopA', 6, 'level', {
    higher: 'Baker has more marks, but each one is smaller.',
    lower: 'A quarter is small, but Baker has two.'}, 'Two of them make one of Barn\'s.'],
  [true, 'boat', 6, 'level', {
    higher: 'Otter has more marks, but each one is smaller.',
    lower: 'Otter\'s marks are small, but there are three.'}, 'Three of them make one of Barn\'s.'],
  [true, 'shopA', 4, 'lower', {
    higher: 'Cutting a jug into three parts makes smaller parts than cutting it into two.',
    level: 'Both orders are one mark, but the marks are different sizes.'}, 'It is smaller than Barn\'s half.'],
  [true, 'cottage', 8, 'higher', {
    lower: 'A third is smaller than a half, but Cottage has two.',
    level: 'Both orders are one mark short of full.'}, 'go past Barn\'s half.']
];
const plain = text => text.replaceAll('’', '\'');
assert.deepEqual(pack.compare.pairs.map(p => [p.morning, p.first, p.second]),
  routes.map(([morning, second]) => [morning, 'barn', second]));
pack.compare.pairs.forEach((p, i) => {
  const [, , , result, openers, shared] = routes[i];
  const wrong = ['lower', 'level', 'higher'].filter(guess => guess !== result);
  assert.deepEqual(Object.keys(p.reasons).sort(), wrong.sort(), 'a reason for each wrong guess and none for the right one');
  for (const guess of wrong) {
    const reason = plain(p.reasons[guess]);
    assert.ok(reason.startsWith(openers[guess]), reason);
    assert.ok(reason.endsWith(shared), reason);
  }
  assert.notEqual(p.reasons[wrong[0]], p.reasons[wrong[1]]);
});
for (const [today, second, units, result] of routes) {
  const rows = today ? morning : day;
  const a = rows.find(r => r.site === 'barn'), b = rows.find(r => r.site === second);
  const before = structuredClone([a, b]);
  assert.deepEqual([a.units, b.units], [6, units]);
  assert.equal(compare(a, b), result);
  assert.deepEqual([a, b], before);
}
const [barnRow, cottageRow] = ['barn', 'cottage'].map(site => morning.find(r => r.site === site));
assert.equal(compare(cottageRow, barnRow), 'lower');
// Marks never decide: three marks against one still meet at the same height.
assert.equal(compare({site:'a', marks:3, jug:12, units:3}, {site:'b', marks:1, jug:4, units:3}), 'level');
assert.equal(pack.compare.ask, 'Lower, level or higher?');
assert.deepEqual(board(pack.compare.help).map(r => [r.marks, r.jug, r.units]), [[2,3,8],[2,6,4]]);

// 696: changing the flask changes only spare capacity. Both slips use the
// original 600 mL jug, even when Pip chooses two separate trips.
for (const [i, baker, total, rooms] of [
  [0, 200, 650, [-50, -25, 0, 50, null]],
  [1, 150, 600, [0, 25, 50, 100, null]],
]) {
  const order = pack.plan.orders[i];
  for (const [j, flask] of [0, 25, 50, 100, 'twice'].entries()) {
    assert.deepEqual(flaskTrip(order, flask), {
      part: 50, marks: [9, i ? 3 : 4], amounts: [450, baker],
      total, needed: i ? 0 : 50, room: rooms[j]
    });
  }
  if (i === 0) {
    assert.equal(flaskTrip(order, 49).room, -1);
    assert.equal(flaskTrip(order, 51).room, 1);
  }
}
