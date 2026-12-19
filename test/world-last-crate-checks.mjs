import assert from 'node:assert/strict';
import {trip, play, compareClaims, slips, checkSlip} from '../dist/world/last-crate-core.mjs';

for (const [records, keys] of [[trip, ['book','diary']], [play, ['artist','usher']]]) {
  for (const a of records) for (const b of records) {
    if (a === b) continue;
    const conflict = keys.includes(a.key) && keys.includes(b.key);
    assert.equal(compareClaims(a,b), conflict ? 'conflict' : 'different');
  }
}
assert.equal(compareClaims(trip[1], {...trip[2], count: 1}), 'agree');
assert.deepEqual(slips.map(checkSlip), ['trip','match','place','item']);
console.log('Quay and cast comparisons and all four signed slip checks passed.');
