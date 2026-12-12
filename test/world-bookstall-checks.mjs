import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {readBookmark, stamp} from '../dist/world/archive-core.mjs';

const pack = JSON.parse(readFileSync(new URL('../dist/world/content/bookstall.json', import.meta.url)));
// These expectations come from the evidence questions, independently of the authored answer fields.
const answers = {boat: 'photo', peak: 'dates', feelings: 'neither', return: 'dates', windows: 'photo', depth: 'neither'};
assert.deepEqual(pack.slips.map(slip => slip.id), Object.keys(answers));
for (const slip of pack.slips) {
  assert.equal(slip.answer, answers[slip.id]);
  for (const choice of ['photo', 'dates', 'neither']) {
    const result = stamp(slip, choice);
    assert.equal(result.fits, choice === answers[slip.id], `${slip.id}: ${choice}`);
    assert.equal(result.reason, slip.reasons[choice]);
    assert.ok(result.reason.trim().length > 20, `${slip.id}: each stamp explains its evidence`);
  }
}
const practiceAnswers = {seal: 'photo', arrival: 'dates', colour: 'neither'};
assert.deepEqual(pack.practice.map(slip => slip.id), Object.keys(practiceAnswers));
for (const slip of pack.practice) {
  assert.equal(slip.answer, practiceAnswers[slip.id]);
  for (const choice of ['photo', 'dates', 'neither']) {
    const result = stamp(slip, choice);
    assert.equal(result.fits, choice === practiceAnswers[slip.id]);
    assert.ok(result.reason.trim().length > 20);
  }
}
assert.match(pack.practice[0].reasons.photo, /green seal/i);
assert.equal(pack.exampleDate, 'May 6');
assert.match(pack.exampleText, /fictional.*arrived on May 6/i);
assert.deepEqual(pack.dates.map(card => card.date), ['January 28, 1910', 'March 15, 1910']);
assert.match(pack.dates[0].text, /highest.*Austerlitz gauge/i);
assert.match(pack.slips[1].question, /Austerlitz gauge/);
assert.match(pack.dates[1].text, /returned.*riverbed/);
assert.match(pack.dates[1].text, /does not.*each street dried/);
assert.deepEqual(pack.details.map(({id, x, y}) => ({id, x, y})), [
  {id: 'boat', x: .335, y: .815}, {id: 'windows', x: .315, y: .295}, {id: 'rail', x: .105, y: .685},
]);
for (const detail of pack.details) {
  assert.ok(detail.label && detail.text);
  assert.ok(detail.x >= 0 && detail.x <= 1 && detail.y >= 0 && detail.y <= 1);
}
assert.ok(pack.alt.length > 30);
const sources = pack.sources.join(' ');
for (const attribution of ['PH8646', 'CC0 Paris Musées / Musée Carnavalet - Histoire de Paris', 'Identité judiciaire', 'Archives de Paris']) {
  assert.ok(sources.includes(attribution), attribution);
}
assert.match(sources, /January 29, 1910.*production date/);
assert.match(sources, /does not establish the exact moment/);
assert.match(sources, /modern summaries/);
assert.match(sources, /fictional/);

// Old and individually damaged optional bookmarks leave the rest of a farm alone.
const old = {bag: {acorn: 2}, places: {barn: {state: 'mended'}}};
assert.equal(readBookmark(old.bookmark), null);
for (const value of [null, false, true, 0, [], {}, ['boat'], 'Boat', 'boat ', 'photo', 'unknown']) {
  assert.equal(readBookmark(value), null);
  const restored = previewCopy(makeCopy({...old, bookmark: value})).progress;
  assert.equal(restored.bookmark, undefined);
  assert.equal(restored.places.barn.state, 'mended');
}
for (const bookmark of ['boat', 'windows', 'rail']) {
  assert.equal(previewCopy(makeCopy({...old, bookmark})).progress.bookmark, bookmark);
}
for (const slip of [null, undefined, {}, {answer: 'unknown', reasons: {photo: 'No'}},
  {answer: 'photo'}, {answer: 'photo', reasons: {photo: ''}}, {answer: 'photo', reasons: {photo: 2}}]) {
  assert.equal(stamp(slip, 'photo'), null);
}
for (const choice of [null, undefined, {}, [], 'picture', 'PHOTO', '__proto__']) {
  assert.equal(stamp(pack.slips[0], choice), null);
}
console.log('Bookstall: six evidence questions, three practice questions, source limits, dates and optional bookmark codes passed.');
