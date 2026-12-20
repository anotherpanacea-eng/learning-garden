import assert from 'node:assert/strict';
import {ORDERS, SAILINGS, change, trade, bestReserve, pour, FIRST_TIE, trip} from '../dist/world/plan-ahead-core.mjs';

for (const [i, order] of ORDERS.entries()) {
  assert.equal(change(order, order.pennies, order.nickels).extra, i ? 3 : -1);
  const ways = [];
  for (let n = 0; n <= 3; n++) for (let p = 0; p <= 12; p++) {
    if (!change(order, p, n).extra) ways.push([p, n]);
  }
  assert.deepEqual(ways, i ? [[12, 0], [7, 1], [2, 2]] : [[4, 0]]);
}
for (const [i, sailing] of SAILINGS.entries()) {
  assert.equal(bestReserve(sailing), i ? 2 : 1);
  for (let a = 0; a <= 5; a++) for (let b = 0; b <= 5; b++) {
    const {left, bundles, enough} = trade(sailing, a, b);
    assert.equal(left, 9 - (i ? 2 * a + 5 * b : 3 * a + 4 * b));
    assert.equal(bundles, i ? a + 4 * b : 2 * a + 3 * b);
    assert.equal(enough, left >= 0 && bundles >= (i ? 5 : 6));
  }
}
assert.equal(FIRST_TIE, 5);
for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) {
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
    const result = pour(a, b, x, y);
    assert.equal(result.fair, a === b && x === y);
    assert.equal(result.bare.runoffNew, Math.max(0, a + x - 8, x - 3));
    assert.equal(result.reeds.runoffNew, Math.max(0, b + y - 8));
    if (a === b && x === 6 && y === 6) assert.equal(result.tie, a >= 5);
  }
}
for (const second of [false, true]) for (const delay of [false, true]) {
  const latest = (second ? 9 : 10) - Number(delay);
  for (let start = 8; start <= 12; start++) {
    const result = trip(second, start, delay);
    assert.equal(result.home, start + 6 + Number(delay));
    assert.equal(result.slack, latest - start);
  }
}
console.log('Four commissions: coin combinations, both sailings, tray comparisons and departures passed.');
