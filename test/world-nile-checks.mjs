// Spec 672. The one farm fact, its copy round trip, and the cards' own data.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {emptyProgress, makeCopy, previewCopy, applyRound} from '../dist/world/farm-data.mjs';
import {readStory} from '../dist/world/first-page-core.mjs';
import {offers, canCelebrate} from '../dist/world/loft-core.mjs';

let checks = 0;
const check = (fn) => { fn(); checks++; };

// Only literal true is kept. Anything else reads as absent and leaves the rest alone.
const page = {parcel: true, tables: 6, page: true, market: true, garden: 'tea', show: true};
check(() => assert.deepEqual(readStory({...page, nile: true}), {...page, nile: true}));
for (const odd of ['true', 1, {}, [], null, false]) {
  check(() => assert.deepEqual(readStory({...page, nile: odd}), page, String(odd)));
}
check(() => assert.deepEqual(readStory({nile: true}), {nile: true}));
check(() => assert.equal(readStory({nile: 'yes'}), undefined));

// Not an offer: counts, celebration and the chapter list ignore it.
const two = {page: true, market: true, show: true};
check(() => assert.deepEqual(offers({...two, nile: true}), offers(two)));
check(() => assert.equal(canCelebrate({...two, nile: true}), false));
check(() => assert.deepEqual(offers({nile: true}), []));

// A copy carries it, and an older copy without it stays readable.
const progress = {...emptyProgress(), story: {...page, nile: true}, bookmark: 'windows'};
const copied = previewCopy(makeCopy(progress));
check(() => assert.equal(copied.status, 'ready'));
check(() => assert.deepEqual(copied.progress.story, {...page, nile: true}));
check(() => assert.equal(copied.progress.bookmark, 'windows'));
const older = previewCopy(makeCopy({...emptyProgress(), story: page}));
check(() => assert.deepEqual(older.progress.story, page));

// Saving merges into the farm's story without dropping its other keys.
const round = {bag: {}, pot: {}, picked: new Set(), places: {}, story: {...page, nile: true}};
check(() => assert.deepEqual(applyRound({...emptyProgress(), story: page}, round).story, {...page, nile: true}));

// The cards. Every image is local, listed for offline play, and inside its record.
const pack = JSON.parse(readFileSync(new URL('../dist/world/content/nile-cards.json', import.meta.url)));
const build = readFileSync(new URL('../scripts/build-world-offline.mjs', import.meta.url), 'utf8');
check(() => assert.ok(build.includes(`'content/nile-cards.json'`) && build.includes(`'nile-cards.mjs'`)));
const jpegSize = bytes => {
  for (let i = 2; i < bytes.length;) {
    const marker = bytes[i + 1], length = bytes.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)];
    i += 2 + length;
  }
};
for (const card of pack.cards) {
  const file = new URL('../dist/world/' + card.image, import.meta.url);
  check(() => assert.ok(existsSync(file), card.image));
  check(() => assert.ok(build.includes(`'${card.image}'`), card.image + ' is offline'));
  check(() => assert.deepEqual(jpegSize(readFileSync(file)), [card.width, card.height], card.id));
  check(() => assert.match(card.credit, /Metropolitan Museum of Art.*Public Domain/));
  check(() => assert.equal(card.targets.length, 3));
  for (const reading of Object.keys(pack.readings)) check(() => assert.ok(card.readings[reading]));
  for (const strip of Object.keys(pack.strips)) check(() => assert.ok(card.strips[strip]));
  for (const {x, y} of card.targets) {
    check(() => assert.ok(x > 0 && x < card.width && y > 0 && y < card.height));
    if (card.bounds) {
      check(() => assert.ok(x >= card.bounds.x[0] && x <= card.bounds.x[1] && y >= card.bounds.y[0] && y <= card.bounds.y[1], card.id));
    }
  }
}
// Spec 672's papyrus numbers, independently of the JSON.
const papyrus = pack.cards.find(card => card.id === 'papyrus');
check(() => assert.deepEqual(papyrus.bounds, {x: [1100, 2520], y: [1060, 2380], cap: 110}));
check(() => assert.equal(papyrus.revised, 'This picture shows what the people who buried Nauny hoped would happen after she died.'));
check(() => assert.equal(pack.cards.find(card => card.id === 'boat').bounds, undefined));

console.log(`Nile cards: ${checks} story flag, copy and card data checks passed.`);
