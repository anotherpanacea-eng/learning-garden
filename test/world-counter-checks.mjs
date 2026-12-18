import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSupper, scoop, move, serve, anotherTable} from '../dist/world/supper-core.mjs';
import {colours, readRibbons, firstTangle, repeatPart} from '../dist/world/ribbon-core.mjs';
import {applyRound, emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';

const pack = name => JSON.parse(readFileSync(new URL('../dist/world/content/' + name + '.json', import.meta.url)));
const orders = pack('supper').orders;
assert.deepEqual(orders.map(o => [o.guests, o.bites]), [[2, 2], [3, 2], [2, 3], [4, 3]]);
for (const {guests, bites} of orders) {
  const empty = Array(guests).fill(0);
  const plates = Array(guests).fill(bites);
  assert.equal(serve(empty, bites), 'empty');
  assert.equal(serve(plates, bites), 'served');
  for (let i = 0; i < guests; i++) {
    const short = scoop(plates, i, -1);
    assert.equal(serve(short, bites), 'short');
    assert.equal(serve(scoop(short, (i + 1) % guests, 1), bites), 'uneven');
    assert.equal(serve(scoop(short, i, 2), bites), 'over');
    assert.deepEqual(scoop(short, i, 1), plates);
    assert.equal(plates[i], bites);
  }
}
assert.equal(serve([3, 3], 3), 'served');
assert.equal(serve([4, 2], 3), 'uneven');
assert.equal(serve([1, 1, 4], 2), 'uneven');
assert.deepEqual(scoop([4, 2], 0, 2), [4, 2]);
assert.deepEqual(scoop([0, 3], 0, -1), [0, 3]);
assert.deepEqual(scoop([3, 5], 1, 1), [3, 5]);
assert.deepEqual(scoop([3, 5], 0, 2), [5, 5]);

// Only the two chosen plates can change. Check both boundaries at each
// seat, including the case where there is nowhere to put the puff.
for (let seats = 2; seats <= 4; seats++) {
  for (let from = 0; from < seats; from++) for (let to = 0; to < seats; to++) {
    for (let left = 0; left <= 5; left++) for (let right = 0; right <= 5; right++) {
      const table = Object.freeze(Array.from({length: seats}, (_, i) => i === from ? left : i === to ? right : 2));
      const after = move(table, from, to);
      if (from === to || !left || right === 5) assert.equal(after, table);
      else {
        const expected = [...table];
        expected[from] = left - 1;
        expected[to] = right + 1;
        assert.deepEqual(after, expected);
      }
    }
  }
}
for (const invalid of [-1, 2, 1.5, '1', null]) {
  assert.deepEqual(move([4, 0], 0, invalid), [4, 0]);
  assert.deepEqual(move([0, 4], invalid, 0), [0, 4]);
}
assert.equal(serve(move(move([4, 0], 0, 1), 0, 1), 2), 'served');

// Saved tables may predate today's orders. Only offer a different, possible split.
for (let guests = 1; guests <= 4; guests++) for (let bites = 1; bites <= 5; bites++) {
  const total = guests * bites;
  const other = anotherTable(Object.freeze({guests, bites}));
  if (!other) {
    for (let n = 1; n <= 4; n++) if (n !== guests) assert.ok(total % n || total / n > 5);
  } else {
    assert.deepEqual(readSupper(other), other);
    assert.notEqual(other.guests, guests);
    assert.equal(other.guests * other.bites, total);
  }
}
assert.deepEqual(orders.map(anotherTable), [
  {guests: 4, bites: 1}, {guests: 2, bites: 3}, {guests: 3, bites: 2}, {guests: 3, bites: 4}
]);

const rows = pack('ribbons').cases;
const answers = ['rbrbrbrb', 'rrbrrbrrb', 'rgbrgb'];
assert.equal(rows.length, answers.length);
for (const [n, puzzle] of rows.entries()) {
  const solution = repeatPart(puzzle);
  assert.equal(solution.map(c => c[0]).join(''), answers[n]);
  assert.equal(firstTangle(puzzle.row, puzzle), [4, 2, 3][n]);
  assert.equal(firstTangle(solution, puzzle), -1);
  assert.equal(firstTangle(solution.slice(0, -1), puzzle), solution.length - 1);
  assert.equal(firstTangle([...solution, 'red'], puzzle), solution.length);
  for (const [i, ribbon] of solution.entries()) {
    for (const c of [...colours, null]) {
      const draft = [...solution];
      draft[i] = c;
      assert.equal(firstTangle(draft, puzzle), c === ribbon ? -1 : i);
    }
  }
}
for (const a of colours) for (const b of colours) for (const c of colours) {
  const phrase = {part: [a, b, c], repeats: 2};
  assert.deepEqual(readRibbons(phrase), phrase);
  assert.deepEqual(repeatPart(phrase), [a, b, c, a, b, c]);
}

const supper = {guests: 1, bites: 5};
const ribbons = {part: ['gold'], repeats: 9};
const progress = {...emptyProgress(), bridge: {span: 4, length: 5}, day: {phase: 'paper'}, supper, ribbons};
const round = new CauldronRound();
const restore = raw => previewCopy(JSON.stringify({format: 'learning-garden-world-farm', version: 1, progress: raw})).progress;
const old = structuredClone(progress);
loadRound(round, progress);
assert.deepEqual(progress, old);
assert.deepEqual(round.supper, supper);
assert.deepEqual(round.ribbons, ribbons);
assert.notEqual(round.ribbons.part, ribbons.part);
assert.deepEqual(readRibbons({...ribbons, attempts: 4}), ribbons);
assert.deepEqual(readSupper({...supper, guestName: 'omit'}), supper);
const copy = previewCopy(makeCopy(applyRound(progress, round))).progress;
for (const field of ['supper', 'ribbons', 'day', 'bridge']) assert.deepEqual(copy[field], progress[field]);
const bad = [null, 0, 1, false, 'red', {}, []];
for (const invalid of [...bad, {part: ['blue'], repeats: -1}, {part: ['gold', 'red'], repeats: 5},
  {part: [], repeats: 1}, {part: ['red'], repeats: '3'}, {part: ['red'], repeats: 1.5},
  {part: ['red', 'green'], repeats: 1}, {part: Array(1), repeats: 1}, {part: Array(4).fill('red'), repeats: 1}]) {
  assert.equal(readRibbons(invalid), undefined);
  const result = restore({...progress, ribbons: invalid});
  assert.deepEqual(result.supper, supper);
  assert.deepEqual(result.bridge, progress.bridge);
  assert.ok(!('ribbons' in result));
}
for (const invalid of [...bad, {guests: 5, bites: 1}, {guests: '1', bites: 3}, {guests: 1, bites: 0},
  {guests: 0, bites: 2}, {guests: 2, bites: 6}, {guests: 2, bites: .5}]) {
  assert.equal(readSupper(invalid), undefined);
  const result = restore({...progress, supper: invalid});
  assert.deepEqual(result.ribbons, ribbons);
  assert.deepEqual(result.day, progress.day);
  assert.ok(!('supper' in result));
}
loadRound(round, emptyProgress());
assert.equal(round.ribbons, undefined);
assert.equal(round.supper, undefined);
console.log('Counters: four tables, equal totals, every ribbon position, 27 songs and independent farm recovery passed.');

// Lift one plate. The only new puff in either puzzle comes from the oven.
import * as regroup from '../dist/world/regroup-core.mjs';
assert.deepEqual(orders.map(regroup.offers), [null, {guests: 2, bites: 3}, null, {guests: 3, bites: 4}]);
assert.equal(regroup.liftPlate([1]), null);
for (const [guests, bites] of [[2, 3], [3, 4]]) {
  const start = regroup.liftPlate(Array(guests + 1).fill(guests));
  assert.equal(regroup.ring(start, bites), 'short');
  const extra = regroup.bake(start);
  const filled = regroup.fillFromTray(extra, bites);
  assert.equal(regroup.ring(filled, bites), 'served');
  assert.equal(regroup.tray(filled), 1);
  assert.equal(regroup.fillFromTray(filled, bites), filled);
  assert.equal(regroup.ring(regroup.adjust(filled, 0, 1), bites), 'over');
  assert.equal(regroup.ring(regroup.adjust(filled, 0, -1), bites), 'short');
  const double = regroup.adjust(start, 0, 2);
  const uneven = regroup.fillFromTray(double, bites);
  assert.equal(regroup.ring(uneven, bites), 'uneven');
  const fixed = regroup.shift(uneven, 0, guests - 1);
  assert.deepEqual(fixed, regroup.fillFromTray(start, bites));
  assert.deepEqual(fixed, regroup.adjust(regroup.adjust(uneven, 0, -1), guests - 1, 1));
  for (const index of [-1, guests, null, '1', 0.5]) assert.equal(regroup.adjust(start, index, 1), start);
  for (const amount of [-2, 0, '1', 3]) assert.equal(regroup.adjust(start, 1, amount), start);

  // Enumerate every distribution of the original and baked totals.
  for (let code = 0; code < 6 ** (guests + 1); code++) {
    const d = Array.from({length: guests + 1}, (_, i) => Math.floor(code / 6 ** i) % 6);
    const sum = d.reduce((a,b) => a+b, 0);
    if (sum !== guests * bites && sum !== guests * bites + 1) continue;
    const state = Object.freeze({dishes: Object.freeze(d), guests});
    const check = (actual, expected) => {
      if (expected.every((n,i) => n === d[i])) assert.equal(actual, state);
      assert.deepEqual(actual.dishes, expected);
      assert.equal(regroup.total(actual), sum);
    };
    function transfer(from, to, count) {
      const out = [...d];
      if (d[from] >= count && d[to] + count <= 5) {
        out[from] -= count;
        out[to] += count;
      }
      return out;
    }
    for (let i = 0; i <= guests; i++) {
      for (let j = 0; j <= guests; j++) check(regroup.shift(state, i, j), transfer(i, j, 1));
      if (i < guests) {
        check(regroup.adjust(state, i, -1), transfer(i, guests, 1));
        for (const n of [1, 2]) check(regroup.adjust(state, i, n), transfer(guests, i, n));
      }
    }
    const expected = [...d];
    for (let i = 0; i < guests; i++) {
      const count = Math.max(0, Math.min(expected[guests], bites - d[i]));
      expected[i] += count;
      expected[guests] -= count;
    }
    check(regroup.fillFromTray(state, bites), expected);
    if (d[guests] === 5) assert.equal(regroup.bake(state), state);
    else assert.deepEqual(regroup.bake(state).dishes, [...d.slice(0, -1), d[guests] + 1]);
  }
}
