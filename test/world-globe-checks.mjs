// Spec 677 · Dot's globe: replies, model, save and arrival (synthetic farms only).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CODES, START, view, spin, tip, project, unproject, poles, describe, visible, turnTo,
  place, remove, reply, readGlobe} from '../dist/world/globe-core.mjs';
import {readStory} from '../dist/world/first-page-core.mjs';
import {canChooseArrival, chooseArrival} from '../dist/world/story-layer-core.mjs';
import {formatProgressPreview} from '../dist/world/farm-data.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const globe = read('../dist/world/content/globe.json');
const land = read('../dist/world/content/globe-land.json');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

// 1. Replies: exactly 24, the fit pattern of §4a, no score words, the whale only asks.
const pins = globe.pins.map(p => p.id), cards = globe.cards.map(c => c.id);
assert.deepEqual(pins, CODES);
assert.equal(cards.length, 6);
assert.deepEqual(Object.keys(globe.replies).sort(), [...cards].sort());
const fits = {humpback: ['ocean', 'arctic', 'antarctic'], leatherback: ['ocean', 'arctic'], bear: ['arctic'],
  penguin: ['antarctic'], sloth: ['canopy'], flyingfish: ['ocean']};
let count = 0;
for (const card of cards) {
  assert.deepEqual(Object.keys(globe.replies[card]), pins);
  for (const pin of pins) {
    const r = reply(globe, card, pin);
    count++;
    assert.equal(r.fits, fits[card].includes(pin), card + ' at ' + pin);
    assert.ok(!/\b(wrong|correct|score|well done)\b/i.test(r.text), r.text);
    assert.ok(['dot', 'whale'].includes(r.who));
    if (r.who === 'whale') {
      assert.ok(r.text.endsWith('?'), 'the whale only asks: ' + r.text);
      assert.equal(r.fits, false, 'the whale never speaks for a fitting pin');
    }
    if (r.fits) assert.equal(r.who, 'dot');
  }
}
assert.equal(count, 24);
assert.match(reply(globe, 'humpback', 'arctic').text, /summer/);
assert.match(reply(globe, 'humpback', 'antarctic').text, /southern summer/);
assert.match(reply(globe, 'humpback', 'ocean').text, /winter/);
assert.match(reply(globe, 'leatherback', 'arctic').text, /summer/);
assert.match(reply(globe, 'leatherback', 'arctic').text, /south of the ice/);
for (const pin of pins) assert.ok(!/\bpenguins? live/i.test(reply(globe, 'penguin', pin).text.replace(/Emperor penguins/g, '')));

// 4. The cards alone fill Fish or whale? and separate the two cold regions.
const card = id => globe.cards.find(c => c.id === id);
const face = id => [card(id).need, card(id).oxygen ?? '', card(id).babies ?? ''].join(' ');
assert.match(face('humpback'), /oxygen from the air/i);
assert.match(face('humpback'), /milk/i);
assert.match(face('flyingfish'), /oxygen from the water/i);
assert.match(face('flyingfish'), /flyingfish lay their eggs/);
for (const c of globe.cards) assert.ok(!/\bfish lay (their )?eggs/i.test(face(c.id).replace(/two-wing flyingfish lay their eggs/i, '')));
assert.match(card('leatherback').need, /Canada/);
assert.match(card('leatherback').need, /don’t live beside Antarctica’s ice/);
assert.equal(globe.columns.rows.length, 2);
for (const p of globe.pins) assert.ok(p.question.endsWith('?') && p.evidence.line && p.postcard);

// 2. The model: the pin's ends are the poles, spinning never moves them, tipping does.
for (const t of [-180, -150, -90, -30, 0, 20, 90, 150, 179]) {
  const base = view(0, t), p = poles(base);
  for (const s of [-170, -45, 0, 60, 135]) {
    const q = poles(spin(base, s));
    assert.ok(near(q.north.x, p.north.x) && near(q.north.y, p.north.y) && near(q.north.z, p.north.z), 'spin keeps the pin');
  }
  assert.ok(near(p.north.x, -p.south.x) && near(p.north.y, -p.south.y));
}
assert.ok(poles(view(0, 0)).north.y > .99, 'north up at rest');
assert.ok(poles(view(0, 90)).north.z > .99, 'tipping points the north end at the viewer');
assert.ok(poles(view(0, 180)).north.y < -.99, 'upside down: north below south');
assert.notDeepEqual(poles(tip(view(0, 0), 30)), poles(view(0, 0)));
assert.match(describe(view(0, 180), globe.areas), /North is down, below the South Pole/);
assert.match(describe(view(0, 90), globe.areas), /North Pole faces you/);
assert.match(describe(view(-150, 0), globe.areas), /Pacific Ocean/);
// With the drawn surface, a name is used only when close and of the same kind.
const sea = () => 0, ground = () => 1, ice = () => 2;
assert.match(describe(view(0, -40), globe.areas, sea), /You are looking at the open ocean\./);
assert.doesNotMatch(describe(view(0, -40), globe.areas, sea), /Africa/);
assert.match(describe(view(20, 5), globe.areas, ground), /You are looking at Africa\./);
assert.match(describe(view(-150, 0), globe.areas, sea), /Pacific Ocean/);
assert.match(describe(view(-45, 55), globe.areas, ice), /You are looking at ice\./);
for (const p of globe.pins) {
  const v = turnTo(p), c = unproject(0, 0, v);
  assert.ok(near(c.lat, p.lat, 1e-6) && near(((c.lon - p.lon + 540) % 360) - 180, 0, 1e-6), p.id + ' centred');
  assert.ok(visible(p, v));
  assert.ok(!visible(p, view(p.lon + 180, 0)), p.id + ' hidden on the far side');
}
for (const [lat, lon] of [[10, 20], [-40, -120], [70, 160]]) {
  const v = view(30, 40), q = project({lat, lon}, v);
  if (q.z > 0) {
    const back = unproject(q.x, q.y, v);
    assert.ok(near(back.lat, lat, 1e-6) && near(back.lon, lon, 1e-6));
  }
}
assert.deepEqual(view(START.spin, START.tip), START);
assert.equal(view(190, 0).spin, -170);

// Placements: no duplicates, remove only the chosen pair.
let placed = place([], 'humpback', 'ocean');
placed = place(placed, 'humpback', 'arctic');
placed = place(placed, 'humpback', 'antarctic');
assert.equal(place(placed, 'humpback', 'antarctic'), placed);
placed = remove(placed, 'humpback', 'antarctic');
assert.deepEqual(placed, [['humpback', 'ocean'], ['humpback', 'arctic']]);

// Land outline: closed rings in range.
for (const ring of [...land.land, ...land.ice]) {
  if (Math.abs(ring[0][1]) !== 90) assert.deepEqual(ring[0], ring.at(-1)); // polar caps close along the pole
  for (const [lon, lat] of ring) assert.ok(Math.abs(lon) <= 180 && Math.abs(lat) <= 90);
}

// 7. Save: one lenient code; arrival stays open; the restore preview lists it.
for (const code of CODES) assert.equal(readGlobe(code), code);
for (const bad of ['moon', 7, {}, null, undefined, ['ocean'], 'OCEAN']) {
  assert.equal(readGlobe(bad), undefined);
  assert.equal(readStory({globe: bad, nile: true})?.globe, undefined);
  assert.equal(canChooseArrival({globe: bad}), true, 'a malformed postcard alone keeps the arrival choice');
}
assert.deepEqual(readStory({globe: 'canopy', bow: 'gold'}), {globe: 'canopy', bow: 'gold'});
assert.equal(readStory({globe: 'moon'}), undefined);
assert.equal(canChooseArrival({globe: 'arctic'}), true);
assert.equal(canChooseArrival({globe: 'arctic', parcel: true}), false, 'a parcel still blocks');
assert.deepEqual(chooseArrival({globe: 'ocean'}, 'letter'), {globe: 'ocean', arrival: {choice: 'letter'}});
const empty = {places: {}, bag: {}};
assert.match(formatProgressPreview({...empty, story: {globe: 'antarctic'}}), /a postcard for Dot/);
assert.doesNotMatch(formatProgressPreview({...empty, story: {globe: 'moon'}}), /postcard/);

// Photos: every card and return card has a local photo, alt text and a full credit.
const shown = [...globe.cards, globe.demo.card, ...globe.pins.map(p => p.evidence)];
assert.equal(shown.length, 11);
for (const item of shown) {
  assert.match(item.photo, /^\.\/content\/globe-photos\/[a-z-]+\.jpg$/);
  assert.ok(readFileSync(new URL('../dist/world/' + item.photo.slice(2), import.meta.url)).length > 10000);
  assert.ok(item.alt && item.credit.title && item.credit.by && item.credit.rights && item.credit.source.startsWith('https://') && item.credit.changes);
  if (/^CC BY/.test(item.credit.rights)) assert.match(item.credit.licence, /creativecommons\.org\/licenses\/by\//);
}
assert.equal(card('flyingfish').fit, 'contain', 'the flyingfish is shown whole');
assert.equal(globe.columns.rows[0].label, 'Gets oxygen from');

console.log('Globe: 24 replies, pin and poles, placements, lenient postcard and open arrival passed.');
