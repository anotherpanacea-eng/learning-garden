import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {guideCues} from '../dist/world/guide-voice.mjs';
import {cues} from '../dist/world/voices/cues.mjs';
import {CauldronRound, nextStep} from '../dist/world/cauldron-core.mjs';
import {SITES} from '../dist/world/core.mjs';

const used = new Set();
function expectCues(step, expected) {
  const before = structuredClone(step);
  const actual = guideCues(step);
  assert.deepEqual(actual, expected, JSON.stringify(step));
  assert.deepEqual(step, before, 'choosing audio cannot alter the guide');
  for (const key of actual) {
    assert.ok(Object.hasOwn(cues, key), `Missing recording cue: ${key}`);
    used.add(key);
  }
}
const visitKeys = {barn: 'first-visit', shopA: 'visit-shopA', cottage: 'visit-cottage', shopB: 'visit-shopB', boat: 'visit-boat'};
let shoppingLists = 0;
for (const site of SITES) {
  const round = new CauldronRound();
  round.job = site.id;
  expectCues(nextStep(round), [visitKeys[site.id]]);
  round.potion = true;
  expectCues(nextStep(round), ['deliver-' + site.id]);
  round.potion = false;
  const seen = new Set([site.id]);
  const items = Object.entries(site.recipe.items);
  function checkShopping(index, held) {
    if (index < items.length) {
      const [item, needed] = items[index];
      for (let count = 0; count <= needed; count++) checkShopping(index + 1, {...held, [item]: count});
      return;
    }
    round.bag = {...held};
    round.pot = {};
    const missing = items.filter(([item, needed]) => held[item] < needed);
    const expected = missing.length
      ? ['gather-' + site.id, ...missing.map(([item, needed]) => `${item}-${needed - held[item]}`)]
      : ['mix'];
    expectCues(nextStep(round, seen), expected);
    if (missing.length) shoppingLists++;
    // A single pickup changes the quantity, or removes a satisfied noun.
    // Ingredients already in the pot count too; no full recipe is replayed.
    for (const [item] of missing) {
      round.bag = {...held, [item]: held[item] + 1};
      const remaining = items.filter(([id, needed]) => round.bag[id] < needed);
      expectCues(nextStep(round, seen), remaining.length
        ? ['gather-' + site.id, ...remaining.map(([id, needed]) => `${id}-${needed - round.bag[id]}`)]
        : ['mix']);
    }
    round.bag = {};
    round.pot = {...held};
    expectCues(nextStep(round, seen), expected);
    round.bag = Object.fromEntries(items.map(([item]) => [item, Math.floor(held[item] / 2)]));
    round.pot = Object.fromEntries(items.map(([item]) => [item, held[item] - round.bag[item]]));
    expectCues(nextStep(round, seen), expected);
  }
  checkShopping(0, {});
  // Spare supplies cannot produce zero/negative amount cues or block mixing.
  round.bag = Object.fromEntries(items.map(([item, needed]) => [item, needed + 1]));
  round.pot = {};
  expectCues(nextStep(round, seen), ['mix']);
}
const free = new CauldronRound();
free.job = null;
expectCues(nextStep(free), ['coven']);
free.broom = true;
expectCues(nextStep(free), ['egg']);
free.egg = true;
expectCues(nextStep(free), ['free']);

// Validate the actual installed slices, including story tracks that share the
// player. Adjacent cues may touch, but cannot play another sentence's tail.
const tracks = new Map();
for (const [key, cue] of Object.entries(cues)) {
  assert.ok(Array.isArray(cue) && cue.length === 3, key);
  const [track, offset, duration] = cue;
  assert.ok(typeof track === 'string' && /^[a-zA-Z0-9_-]+$/.test(track), key);
  assert.ok(Number.isFinite(offset) && offset >= 0, key);
  assert.ok(Number.isFinite(duration) && duration > 0, key);
  if (!tracks.has(track)) {
    const url = new URL(`../dist/world/voices/${track}.mp3`, import.meta.url);
    assert.ok(statSync(url).isFile() && statSync(url).size > 0, `Missing track: ${track}`);
    tracks.set(track, []);
  }
  tracks.get(track).push({key, start: offset, end: offset + duration});
}
for (const [track, entries] of tracks) {
  entries.sort((a, b) => a.start - b.start);
  for (let i = 1; i < entries.length; i++) {
    assert.ok(entries[i - 1].end <= entries[i].start + 1e-6,
      `${track}: ${entries[i - 1].key} overlaps ${entries[i].key}`);
  }
}
assert.ok(used.size > 0);
console.log(`Guide voice: ${shoppingLists} changing shopping lists, all destinations, exact amount cues, installed tracks and nonoverlapping slices passed.`);
