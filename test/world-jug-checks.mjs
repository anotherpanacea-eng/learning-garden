import assert from 'node:assert/strict';
import {SITES, readContent} from '../dist/world/core.mjs';
import {height, board, add, mode, pour, pairs, alone, split, fitsFrame, readTrip} from '../dist/world/jug-core.mjs';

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
