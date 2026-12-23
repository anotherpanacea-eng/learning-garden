import assert from 'node:assert/strict';
import {inspectPlan, links} from '../dist/world/lantern-plan-core.mjs';
import {circuitStatus} from '../dist/lantern-circuit-core.mjs';

assert.deepEqual(links, ['P–S', 'P–T', 'N–S', 'N–T']);
for (let mask = 0; mask < 16; mask++) {
  for (const closed of [true, false]) {
    const status = circuitStatus(mask);
    const expected = status === 'bypass' ? 'paused' : closed ? status : 'open';
    const {state, reason} = inspectPlan(mask, closed);
    assert.equal(state, expected, `mask ${mask}, switch closed = ${closed}`);
    assert.equal(reason.includes('P–S and N–S'), [5, 7, 13, 15].includes(mask));
    assert.equal(reason.includes('P–T and N–T'), [10, 11, 14, 15].includes(mask));
    if (state === 'open' && !closed) assert.match(reason, /switch leaves a gap/);
    if (mask === 3 || mask === 12) assert.match(reason, /Remove one/);
  }
}
assert.match(inspectPlan(6, true).reason, /to T, through the lamp to S/);
assert.match(inspectPlan(9, true).reason, /to S, through the lamp to T/);
console.log('Wick’s lantern: all 16 drawings with both switch positions and shared contacts passed.');
