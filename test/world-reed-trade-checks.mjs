import assert from 'node:assert/strict';
import {startTrade, receipt, trade, response} from '../dist/world/reed-trade-core.mjs';

// Predict, reserve, then test all nine single-basket decisions on the same cargo.
const first = startTrade(false);
assert.equal(first.mat.bank, 12);
assert.equal(trade(first, 'one'), null);
assert.equal(trade(first, 'ask'), null);
let mat = trade(first, 'try');
assert.equal(mat.mat.bank, 9);
assert.equal(trade(mat, 'try'), null);
for (const [sent, bundles] of [0, 0, 0, 2, 2, 2, 4, 4, 4, 6].entries()) {
  const {bank, lots, mat: partial} = mat.mat;
  assert.equal(bank + partial + lots * 3 + 3, 12);
  assert.equal(receipt(mat).used, sent);
  assert.equal(receipt(mat).bundles, bundles);
  const minimum = trade(mat, 'minimum');
  assert.deepEqual(minimum.mat, mat.mat);
  assert.equal(response(mat, 'send'), bundles === 6 ? 'over' : 'more');
  assert.equal(response(minimum, 'send'), bundles === 6 ? 'enough' : 'more');
  assert.equal(response(mat, 'past'), bundles === 4 ? 'gap' : bundles === 6 ? 'over' : 'next');
  assert.equal(response(minimum, 'past'), bundles === 4 ? 'allowed' : bundles === 6 ? 'sendNow' : 'next');
  if (sent === 8) {
    assert.equal(partial, 2);
    assert.deepEqual(trade(mat, 'fill'), trade(mat, 'one'));
    assert.deepEqual(trade(trade(mat, 'back'), 'one'), mat);
  }
  if (sent < 9) mat = trade(mat, 'one');
}
assert.equal(trade(mat, 'one'), null);
assert.equal(trade(mat, 'fill'), null);
const undone = trade(mat, 'undo');
assert.equal(receipt(undone).bundles, 4);
assert.equal(response(undone, 'undo'), 'gap');
assert.equal(response(trade(undone, 'minimum'), 'undo'), '');
assert.deepEqual(trade(undone, 'fill'), mat);

// The tenth basket can wait on either the bank or the mat. It cannot buy a pair.
let fence = trade(startTrade(true), 'try');
assert.equal(trade(fence, 'exact'), null);
for (let i = 0; i < 3; i++) {
  assert.equal(trade(fence, 'ask'), null);
  fence = trade(fence, 'fill');
}
for (const order of [fence, trade(fence, 'one')]) {
  assert.equal(receipt(order).bundles, 6);
  assert.equal(receipt(order).waiting, 1);
  assert.equal(response(order, 'send'), 'short');
  assert.equal(response(order, 'reduce'), 'smaller');
  assert.equal(trade(order, 'fill'), null);
  const supplied = trade(order, 'ask');
  assert.equal(receipt(supplied).waiting, 3);
  assert.equal(trade(supplied, 'ask'), null);
  assert.equal(response(supplied, 'send'), 'more');
  const full = trade(supplied, 'fill');
  assert.equal(receipt(full).bundles, 8);
  assert.equal(response(full, 'send'), 'fence');
  assert.equal(response(trade(full, 'undo'), 'send'), 'more');
}
console.log('Reed trade: reserve, partial and whole trades, both orders and both fence plans passed.');
