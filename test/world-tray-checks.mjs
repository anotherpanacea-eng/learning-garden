// Spec 676 · Bramble's curiosity tray: replies, ribbon, visit-only sign, sources.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STAMPS, SIGNS, FAR, FOLD, MARSH_LINE, visitSign, offerSign, endVisit, reply, unroll, step, marshText} from '../dist/world/tray-core.mjs';

const tray = JSON.parse(readFileSync(new URL('../dist/world/content/tray.json', import.meta.url), 'utf8'));
const things = tray.things.map(t => t.id);
assert.deepEqual(things, ['stone', 'scale', 'tooth']);
assert.deepEqual(tray.stamps.map(s => s.id), STAMPS);

// 1. Nine replies, none scored, each from the one who knows that thing.
const who = {stone: 'Bramble', scale: 'Ember', tooth: 'The librarian'};
let count = 0;
for (const thing of things) for (const stamp of STAMPS) {
  const r = reply(tray, thing, stamp);
  assert.ok(r?.text, thing + ' ' + stamp);
  assert.equal(r.who, who[thing]);
  assert.ok(!/\b(wrong|correct|score|points?|well done)\b/i.test(r.text), r.text);
  count++;
}
assert.equal(count, 9);
for (const stamp of STAMPS) assert.equal(reply(tray, 'stone', stamp).side, true, 'every stone stamp opens the side-by-side');
assert.equal(reply(tray, 'tooth', 'real').card, true);
for (const stamp of STAMPS) assert.match(reply(tray, 'scale', stamp).text, /story/i, 'Ember labels dragons fiction');

// The stone stays undecided: no line calls it a tooth or says what it is.
const all = JSON.stringify(tray);
assert.match(tray.side.bramble, /lovely stone for now/);
assert.doesNotMatch(all, /stone (is|was) (a|not a) /i);
// The museum tooth: original, not a cast; no root, finder or breakage claims; no number on the child's side.
assert.doesNotMatch(all, /\b(cast|copy|root|found by|discovered by|broke)\b/i);
const tooth = tray.things[2];
assert.match(tooth.card, /Part of a T\. rex tooth, found in Montana in the United States\. The Smithsonian looks after it\./);
assert.doesNotMatch(tooth.card, /\d/);
assert.match(tooth.note, /66 to 68 million years/);
assert.match(tooth.note, /not a measurement of this tooth/);
assert.equal(tooth.credit.rights, 'CC0');
assert.match(tooth.credit.source, /nmnhpaleobiology_11769142/);
assert.ok(tooth.bounds.y[1] < tooth.bounds.height, 'the lens stays off the ruler');
assert.deepEqual(tooth.looks.map(l => [l.label, l.x, l.y]), [['The row', .34, .36], ['The crack', .51, .48]]);

// Footprint: a trace, maker unnamed, never tied to the tooth.
const foot = tray.footprint;
assert.deepEqual(foot.looks.map(l => [l.label, l.x, l.y]), [['The toes', .53, .79], ['Another print', .35, .23]]);
assert.doesNotMatch(JSON.stringify(foot), /\bsteps?\b|next print|walked/i, 'the picture alone shows no successive steps');
assert.doesNotMatch(all, /no museum|museum anywhere/i, 'story claims stay about these story objects');
assert.equal(foot.question, 'What was left behind?');
assert.match(foot.card, /doesn’t say which dinosaur/);
assert.doesNotMatch(JSON.stringify(foot), /rex|tyrannosaur/i);
assert.equal(foot.credit.rights, 'Public domain');
for (const item of [tooth, foot]) assert.ok(readFileSync(new URL('../dist/world/' + item.photo.slice(2), import.meta.url)).length > 50000);

// 6. Ribbon: the unroll lands beyond the folds wherever the tag was; only the words differ.
assert.equal(tray.ribbon.slots.length, FAR + 1);
for (let slot = 0; slot <= FAR; slot++) {
  const r = unroll(tray, slot);
  assert.equal(r.slot, FAR);
  if (slot >= FOLD) {
    assert.equal(r.words, tray.ribbon.far, 'every fold is before people too');
    assert.doesNotMatch(r.words, /Further/);
  } else assert.equal(r.words, 'Further. Much further. Long before any people.');
}
assert.equal(tray.ribbon.slots[FOLD], 'in the first fold');
assert.doesNotMatch(tray.ribbon.note, /longer than the whole ribbon/);
assert.equal(step(0, -1), 0);
assert.equal(step(FAR, 1), FAR);
assert.match(tray.ribbon.note, /Not to scale/);

// Signs: visit-only, three codes, replace, no save.
const round = {story: {page: true, market: true, parcel: true}};
assert.equal(visitSign(round), undefined);
assert.equal(offerSign(round, 'moon'), false);
assert.equal(offerSign(round, 'ask-library'), true);
assert.equal(visitSign(round), 'ask-library');
assert.equal(offerSign(round, 'lovely-stones'), true);
assert.equal(visitSign(round), 'lovely-stones');
assert.deepEqual(round, {story: {page: true, market: true, parcel: true}}, 'nothing is written to the round or its story');
assert.equal(visitSign({story: {}}), undefined, 'another farm has no sign');
assert.equal(JSON.stringify(round).includes('lovely'), false, 'the sign never reaches a save');
assert.deepEqual(tray.signs.map(s => s.id), SIGNS);

// 3. Marsh: the sign adds a line after either water text, which stays in full.
for (const water of ['Morning 3 · Later 5', 'Look for the waterline in the reeds.']) {
  assert.equal(marshText(water, {}), water);
  assert.equal(marshText(water, round), water + ' ' + MARSH_LINE);
}

// 4. A real farm change ends the visit, so the same round object carries no sign into the next farm.
const kept = {story: {}};
offerSign(kept, 'ask-library');
endVisit(kept);
assert.equal(visitSign(kept), undefined);
assert.equal(marshText('Look for the waterline in the reeds.', kept), 'Look for the waterline in the reeds.');

console.log('Tray: nine replies, undecided stone, sourced tooth and footprint, ribbon, visit-only sign ended by a farm change, and marsh line passed.');
