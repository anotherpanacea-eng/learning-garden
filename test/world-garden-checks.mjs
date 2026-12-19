import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seasonForMonth, plans, sighting, busiest, busiestAll, CLAIM_STEPS, claimStepResponse} from '../dist/world/garden-core.mjs';
import {seasonForMonth as librarySeason} from '../dist/act-two-core.mjs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';
import {emptyProgress, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';

const expectedSeasons = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
  'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
for (const [month, expected] of expectedSeasons.entries()) {
  assert.equal(seasonForMonth(month), expected);
  assert.equal(seasonForMonth(month), librarySeason(month));
}
for (const month of [-1, 12, .5, NaN, Infinity, '0', null, undefined]) {
  assert.equal(seasonForMonth(month), null);
  assert.equal(seasonForMonth(month), librarySeason(month));
}
assert.deepEqual(plans, ['morning', 'tea', 'both', 'all']);

// Independently known moments distinguish an observed zero from two kinds
// of unavailable note. A skipped time wins even where Dot lost her note.
const week = [[0, 2, 4], [1, 3, 5], [null, 1, 2], [2, 5, 1], [3, 2, 4], [1, 4, 3], [2, 0, 5]];
const beforeWeek = structuredClone(week);
assert.deepEqual(sighting(week, 'morning', 0, 0), {state: 'seen', count: 0});
assert.deepEqual(sighting(week, 'morning', 0, 2), {state: 'skipped', count: null});
assert.deepEqual(sighting(week, 'morning', 2, 0), {state: 'lost', count: null});
assert.deepEqual(sighting(week, 'tea', 2, 0), {state: 'skipped', count: null});
assert.deepEqual(sighting(week, 'both', 0, 1), {state: 'skipped', count: null});
assert.deepEqual(sighting(week, 'all', 0, 1), {state: 'seen', count: 2});
assert.deepEqual(sighting(week, 'all', 2, 0), {state: 'lost', count: null});
assert.deepEqual(busiest(week, 'morning'), {day: 4, time: 0, count: 3});
for (const plan of ['tea', 'both', 'all']) {
  assert.deepEqual(busiest(week, plan), {day: 1, time: 2, count: 5}, 'ties keep the first visit, never sum birds');
}
const noonPeak = [[0, 5, 1], ...Array.from({length: 6}, () => [0, 0, 0])];
assert.deepEqual(busiest(noonPeak, 'both'), {day: 0, time: 2, count: 1});
assert.deepEqual(busiest(noonPeak, 'all'), {day: 0, time: 1, count: 5});
for (const plan of plans) {
  assert.equal(busiest(Array.from({length: 7}, () => [null, null, null]), plan), null);
  assert.deepEqual(busiest(Array.from({length: 7}, () => [0, 0, 0]), plan),
    {day: 0, time: plan === 'tea' ? 2 : 0, count: 0});
}
assert.deepEqual(week, beforeWeek, 'comparing plans never changes the invented observations');

const pages = JSON.parse(readFileSync(new URL('../dist/world/content/garden-book.json', import.meta.url)));
assert.deepEqual(Object.keys(pages).sort(), ['autumn', 'spring', 'summer', 'winter']);
const included = {morning: [0], tea: [2], both: [0, 2], all: [0, 1, 2]};
for (const [season, page] of Object.entries(pages)) {
  assert.ok(page.title && page.caption, `${season}: a named illustrated page`);
  assert.equal(page.week.length, 7);
  for (const row of page.week) {
    assert.equal(row.length, 3);
    assert.ok(row.every(n => n === null || Number.isInteger(n) && n >= 0 && n <= 5));
  }
  assert.equal(page.week[0][0], 0);
  assert.ok(page.week[0][2] > 0, `${season}: Pip can find birds at Monday teatime`);
  assert.ok(page.week.slice(1).some(row => row[0] === null), `${season}: a later morning note is lost`);
  for (const plan of plans) {
    // Enumerate included cells independently, then compare both the value
    // and the actual first moment selected by the rule.
    const notes = page.week.flatMap((row, day) => row.map((count, time) => ({day, time, count})))
      .filter(note => included[plan].includes(note.time) && note.count !== null);
    const maximum = Math.max(...notes.map(note => note.count));
    assert.deepEqual(busiest(page.week, plan), notes.find(note => note.count === maximum));
    for (let day = 0; day < 7; day++) for (let time = 0; time < 3; time++) {
      const result = sighting(page.week, plan, day, time);
      if (plan === 'all') assert.notEqual(result.state, 'skipped');
      if (result.state === 'seen') assert.equal(result.count, page.week[day][time]);
      else assert.equal(result.count, null);
    }
  }
  assert.ok(busiest(page.week, 'both').count > busiest(page.week, 'morning').count,
    `${season}: mornings alone miss a busier hour`);
}

const otherStory = {parcel: true, tables: 3, page: true, reading: 'longer', market: true, asked: ['mill']};
const base = {...emptyProgress(), bag: {acorn: 2}, bookmark: 'boat',
  day: {phase: 'dusk', lantern: 'blue', pennant: 'leaf'}, story: otherStory};
for (const garden of plans) {
  assert.deepEqual(readStory({garden}), {garden}, 'an earlier kept plan needs no current page proof');
  const story = {...otherStory, garden};
  assert.deepEqual(readStory(story), story);
  for (const stage of [{}, {parcel: true}, {tables: 2}, {tables: 6}, {page: true}]) {
    assert.equal(openAt({...stage, garden}), openAt(stage));
  }
  const raw = {...base, story}, before = structuredClone(raw);
  const copy = previewCopy(makeCopy(raw));
  assert.equal(copy.status, 'ready');
  assert.deepEqual(copy.progress.story, story);
  assert.deepEqual(copy.progress.day, base.day);
  assert.deepEqual(copy.progress.bag, base.bag);
  assert.equal(copy.progress.bookmark, 'boat');
  const round = new CauldronRound();
  loadRound(round, copy.progress);
  assert.deepEqual(round.story, story);
  loadRound(round, emptyProgress());
  assert.equal(round.story, undefined);
  assert.deepEqual(raw, before);
}
for (const garden of [null, false, true, 0, 'Morning', 'morning ', 'future', [], {}]) {
  assert.deepEqual(readStory({...otherStory, garden}), otherStory);
  assert.equal(readStory({garden}), undefined);
  assert.deepEqual(previewCopy(makeCopy({...base, story: {...otherStory, garden}})).progress.story, otherStory);
}

// busiestAll reports every tied peak visit and lost-note count without altering busiest().
let tiedCount = 0;
for (const [season, page] of Object.entries(pages)) {
  for (const plan of plans) {
    const all = busiestAll(page.week, plan);
    const first = busiest(page.week, plan);
    assert.equal(all.count, first.count);
    assert.deepEqual(all.cells[0], {day: first.day, time: first.time});
    assert.equal(all.lost, plan === 'tea' ? 0 : 1, `${season}/${plan} lost count`);
    if (all.cells.length > 1) tiedCount++;
  }
}
assert.equal(tiedCount, 7, 'actual garden-book.json has 7 tied season/plan combinations');
assert.equal(busiestAll(Array.from({length: 7}, () => [null, null, null]), 'all'), null);
assert.equal(busiestAll(pages.spring.week, 'invalid'), null);

// Check Dot's claim pure responses: zero score words, distinguishes tie / lost / zero / skipped / peak.
assert.deepEqual(CLAIM_STEPS, ['spring-morning', 'spring-zero', 'spring-noon', 'autumn-return']);
const sp = pages.spring.week, au = pages.autumn.week;
assert.equal(claimStepResponse(sp, 'morning', 'spring-morning', 6, 0).kind, 'tie');
assert.equal(claimStepResponse(sp, 'morning', 'spring-morning', 2, 0).kind, 'lost');
assert.equal(claimStepResponse(sp, 'morning', 'spring-morning', 0, 0).kind, 'zero');
assert.equal(claimStepResponse(sp, 'morning', 'spring-morning', 3, 0).kind, 'claim');
assert.equal(claimStepResponse(sp, 'morning', 'spring-morning', 0, 2).kind, 'skipped');
assert.equal(claimStepResponse(sp, 'both', 'spring-zero', 0, 2).kind, 'peak');
assert.match(claimStepResponse(sp, 'all', 'spring-zero', 5, 1).text, /Saturday at noon had 5 sparrows/);
assert.doesNotMatch(claimStepResponse(sp, 'all', 'spring-zero', 5, 1).text, /tie for the most/);
// The claim is about mornings only. Missing, skipped and later visits never disprove it.
for (const p of plans) for (let d = 0; d < 7; d++) for (let t = 0; t < 3; t++) {
  const reply = claimStepResponse(sp, p, 'spring-morning', d, t);
  assert.equal(reply.challenged, p !== 'tea' && d === 6 && t === 0, p + '/' + d + '/' + t);
  if (t !== 0 && reply.kind !== 'skipped') assert.match(reply.text, /about mornings/);
}
assert.match(claimStepResponse(sp, 'tea', 'spring-morning', 1, 2).text, /Tuesday teatime had 2 sparrows/);
assert.match(claimStepResponse(sp, 'all', 'spring-morning', 5, 1).text, /Saturday at noon had 5 sparrows/);
assert.equal(claimStepResponse(sp, 'all', 'spring-noon', 5, 1).kind, 'peak');
assert.equal(claimStepResponse(au, 'tea', 'autumn-return', 6, 2).kind, 'plan-peak');
assert.match(claimStepResponse(au, 'morning', 'autumn-return', 2, 0).text, /On Mornings, 2 sparrows on Wednesday morning/);
assert.equal(claimStepResponse(au, 'all', 'autumn-return', 1, 1).kind, 'peak');
for (const step of CLAIM_STEPS) {
  const wk = step === 'autumn-return' ? au : sp;
  for (const p of plans) for (let d = 0; d < 7; d++) for (let t = 0; t < 3; t++) {
    const r = claimStepResponse(wk, p, step, d, t);
    assert.ok(!/\b(wrong|correct|score|points?)\b/i.test(r.text), r.text);
  }
}
console.log('Garden book: seasons, observed zero, skipped/lost notes, busiest ties, Check Dot claim responses, plan comparisons and independent portable plans passed.');
