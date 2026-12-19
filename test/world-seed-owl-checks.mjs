import assert from 'node:assert/strict';
import {packets, rules, sortPacket, spare, striped} from '../dist/world/seed-owl-core.mjs';

const original = structuredClone({packets, rules, spare, striped});
const trays = key => packets.map(packet => sortPacket(packet, key));
assert.equal(sortPacket(packets[0], null), null);
assert.deepEqual(trays('colour'), ['orchard', 'marsh', 'marsh', 'orchard']);
assert.equal(packets[3].name, 'red beans');
assert.equal(packets[3].bed, 'marsh');
for (const key of ['shape', 'water']) {
  assert.deepEqual(trays(key), ['orchard', 'marsh', 'marsh', 'marsh']);
}
assert.equal(sortPacket(striped, 'shape'), 'marsh');
assert.equal(sortPacket(striped, 'colour'), 'marsh');
assert.equal(sortPacket(striped, 'water'), 'orchard');
assert.equal(sortPacket(spare, 'water'), 'marsh');
assert.equal(sortPacket(spare, 'shape'), 'orchard');
for (const packet of [...packets, spare, striped]) {
  assert.equal(sortPacket(packet, 'water'), packet.bed);
  for (const feature of Object.keys(rules)) {
    const changed = {...packet, bed: 'unlabelled', name: 'surprise'};
    for (const other of Object.keys(rules)) if (other !== feature) changed[other] = null;
    assert.equal(sortPacket(changed, feature), sortPacket(packet, feature));
  }
}
assert.deepEqual({packets, rules, spare, striped}, original);
console.log('Seed owl: red bean, paired rules, unseen packet, spare and one-feature isolation passed.');
