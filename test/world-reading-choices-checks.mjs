import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readings} from '../dist/world/first-page-core.mjs';

const {parcel, label, map} = JSON.parse(readFileSync(new URL('../dist/world/content/first-page.json', import.meta.url)));
for (const code of readings) {
  const before = (parcel[code] ?? parcel.lines).join(' ');
  const revealed = (label[code] ?? label.lines).join(' ');
  assert.match(before, /parcel/i);
  assert.doesNotMatch(before, /Keeper of the Ways|Willow Brook/i);
  assert.match(revealed, /To the Keeper of the Ways, Willowbank, by Willow Brook/);
  assert.doesNotMatch(before + revealed, /Sponge|reeds|orchard|herons|mill boards/i);
}
assert.match(label.original.join(' '), /question mark/);
const {seen, ink, water, ask, responses} = map.compare;
assert.match(seen, /reeds.*fruit trees/);
assert.match(water, /spring water.*let it go.*word/);
assert.ok(map.readings.original.paragraphs[0].includes(ink));
assert.match(map.readings.original.paragraphs.join(' '), /spring water.*\[smudged word\]/);
assert.match(ask, /flood\?/);
assert.ok(responses.some(([, reply]) => reply.includes('Neither map')));
assert.ok(responses.some(([, reply]) => reply.includes('bridge')));
console.log('Keeper readings: label and map reveals, shared clues, uncertain cause and separate example passed.');
