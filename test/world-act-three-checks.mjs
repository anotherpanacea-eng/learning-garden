import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scanCopySource} from '../scripts/check-child-copy.mjs';
import {
  TRADE_RATES,
  SEED_BUNDLES,
  FORD_TIMETABLE,
  RIVER_REPLY_SLOTS,
  RIVER_REPLY_FIXTURES,
  checkTradeRate,
  checkSeedBundles,
  checkFordArrival,
  formatClockMinutes,
  checkRiverReply,
  seasonCodeForMonth,
  actThreeWorldView,
} from '../dist/world/act-three-core.mjs';
import {
  markInheritedRead,
  openUpstreamLetter,
  startAct,
  offerChapter,
  endAct,
  revealPage,
} from '../dist/world/story-layer-core.mjs';
import {actThreeDescriptor} from '../dist/world/act-three-panel.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {
  applyRound,
  emptyProgress,
  loadRound,
  makeCopy,
  previewCopy,
} from '../dist/world/farm-data.mjs';
import {readStory} from '../dist/world/first-page-core.mjs';

// 1. Ungated free play before start
assert.equal(checkSeedBundles(12, 3, 4).ok, true);
assert.equal(checkTradeRate('reeds', 9, 6).ok, true);
assert.equal(offerChapter({}, 'III', 'seeds'), null);
assert.equal(offerChapter({}, 'III', 'market'), null);
assert.equal(actThreeDescriptor.canOpen({}, {}), false);

// 2. Start from earned & inherited routes
const earned = startAct(openUpstreamLetter({celebrated: true}), 'III');
assert.equal(earned.acts.III.started, true);
assert.equal(earned.celebrated, true);

const inherited = startAct(markInheritedRead({arrival: {choice: 'letter'}}, 'letter'), 'III');
assert.equal(inherited.acts.III.started, true);
assert.equal(inherited.celebrated, undefined);
assert.equal(actThreeDescriptor.canOpen(inherited, inherited), true);

// 3. Positive & negative diagnostics across all four chapters
assert.deepEqual(checkSeedBundles(12, 3, 4), {ok: true, product: 12, wrongBundleSize: false, relation: 'exact'});
assert.deepEqual(checkSeedBundles(12, 4, 3), {ok: false, product: 12, wrongBundleSize: true, relation: 'exact'});
assert.deepEqual(checkSeedBundles(12, 2, 4), {ok: false, product: 8, wrongBundleSize: false, relation: 'short'});
assert.deepEqual(checkSeedBundles(12, 4, 4), {ok: false, product: 16, wrongBundleSize: false, relation: 'over'});
assert.equal(SEED_BUNDLES.perBundle, 4);

assert.equal(TRADE_RATES.length, 2);
assert.deepEqual(checkTradeRate('loaves', 10, 2), {ok: true, fromUnit: 'apple', toUnit: 'loaf', expectedTo: 2, relation: 'exact'});
assert.deepEqual(checkTradeRate('reeds', 9, 5), {ok: false, fromUnit: 'apple-basket', toUnit: 'reed-bundle', expectedTo: 6, relation: 'short'});
assert.deepEqual(checkTradeRate('reeds', 9, 7), {ok: false, fromUnit: 'apple-basket', toUnit: 'reed-bundle', expectedTo: 6, relation: 'over'});

assert.equal(FORD_TIMETABLE.departMinutes, 480);
assert.equal(FORD_TIMETABLE.walkMinutes, 45);
assert.equal(formatClockMinutes(525), '8:45');
assert.deepEqual(checkFordArrival(480, 45, 525), {ok: true, arrivalMin: 525, diffMin: 0});
assert.deepEqual(checkFordArrival(480, 45, 520), {ok: false, arrivalMin: 525, diffMin: -5});

assert.deepEqual(RIVER_REPLY_SLOTS, ['greeting', 'topic', 'question']);
for (const greeting of ['bonjour-leon', 'hola-nuria']) {
  for (const topic of ['bridge', 'storm-post']) {
    for (const question of ['weather-yesterday', 'how-high-vadoalto']) {
      const reply = checkRiverReply({greeting, topic, question});
      const leon = greeting === 'bonjour-leon';
      assert.equal(reply.ok, leon === (topic === 'bridge') && leon === (question === 'weather-yesterday'));
      assert.equal(reply.mismatchSlots.includes('topic'), leon !== (topic === 'bridge'));
      assert.equal(reply.mismatchSlots.includes('question'), leon !== (question === 'weather-yesterday'));
    }
  }
}
assert.equal(checkRiverReply({topic: 'bridge', question: 'weather-yesterday'}).ok, false);
assert.deepEqual(checkRiverReply(RIVER_REPLY_FIXTURES.valid), {ok: true, missingSlots: [], mismatchSlots: []});
assert.deepEqual(checkRiverReply(RIVER_REPLY_FIXTURES.wrongQuestion), {ok: false, missingSlots: [], mismatchSlots: ['question']});
assert.deepEqual(checkRiverReply({greeting: 'hola-nuria'}), {ok: false, missingSlots: ['topic', 'question'], mismatchSlots: []});

// 4. Offer 3 distinct chapters + duplicate
let st = offerChapter(inherited, 'III', 'route');
st = offerChapter(st, 'III', 'market');
assert.equal(offerChapter(st, 'III', 'market'), st);
st = offerChapter(st, 'III', 'seeds');
assert.deepEqual(st.acts.III.offers, ['market', 'seeds', 'route']);
const viewBeforeEnd = actThreeWorldView(st, st, 2);
assert.equal(viewBeforeEnd.canEnd, true);
assert.equal(viewBeforeEnd.seasonCode, 'spring');

// 5. Explicit ending, seasons & Page 3
const ended = endAct(st, 'III');
assert.equal(ended.acts.III.ended, true);
assert.equal(ended.acts.III.page, undefined);
const page3 = revealPage(ended, 3);
assert.equal(page3.acts.III.ended, true);
assert.equal(page3.acts.III.page, true);
assert.equal(seasonCodeForMonth(2), 'spring');
assert.equal(seasonCodeForMonth(5), 'summer');
assert.equal(seasonCodeForMonth(8), 'autumn');
assert.equal(seasonCodeForMonth(11), 'winter');

// 6. Optional 4th offer post-end preserves ended & page
const extra = offerChapter(page3, 'III', 'letters');
assert.deepEqual(extra.acts.III.offers, ['market', 'seeds', 'route', 'letters']);
assert.equal(extra.acts.III.ended, true);
assert.equal(extra.acts.III.page, true);

// 7. New-write schema purity & clean-story separation (unknown siblings never duplicate)
for (const key of Object.keys(extra.acts.III)) {
  assert.ok(['started', 'letterOpened', 'offers', 'ended', 'page'].includes(key), `Unexpected key: ${key}`);
}
assert.equal(extra.acts.III.started, true);
assert.equal(extra.acts.III.ended, true);
assert.equal(extra.acts.III.page, true);

let progressWithFuture = {
  ...emptyProgress(),
  story: {
    celebrated: true,
    reading: 'future',
    unknownTop: 'keep-once',
    acts: {
      III: {letterOpened: true, started: true, offers: ['future']},
      IV: {plan: 7},
    },
  },
};
const simRound = new CauldronRound();
for (const step of [
  s => offerChapter(s, 'III', 'market'),
  s => offerChapter(s, 'III', 'seeds'),
  s => offerChapter(s, 'III', 'route'),
  s => endAct(s, 'III'),
  s => revealPage(s, 3),
]) {
  loadRound(simRound, progressWithFuture);
  const nextClean = step(simRound.story);
  assert.ok(nextClean && nextClean !== simRound.story);
  assert.deepEqual(nextClean, readStory(nextClean));
  simRound.story = nextClean;
  progressWithFuture = applyRound(progressWithFuture, simRound);
}
assert.deepEqual(progressWithFuture.story.acts.III.offers, ['market', 'seeds', 'route', 'future']);
assert.equal(progressWithFuture.story.acts.III.offers.filter(x => x === 'future').length, 1);
assert.deepEqual(progressWithFuture.story.acts.IV, {plan: 7});
assert.equal(progressWithFuture.story.reading, 'future');
assert.equal(progressWithFuture.story.unknownTop, 'keep-once');
const exportedAct3 = previewCopy(makeCopy(progressWithFuture));
assert.equal(exportedAct3.status, 'ready');
assert.deepEqual(exportedAct3.progress.story.acts.III.offers, ['market', 'seeds', 'route']);

// Direct scanCopySource verification across all new Act III runtime & content files
for (const rel of [
  'dist/world/content/act-three.json',
  'dist/world/act-three-core.mjs',
  'dist/world/act-three-panel.mjs',
  'dist/world/act-three-market.mjs',
  'dist/world/act-three-seeds.mjs',
  'dist/world/act-three-route.mjs',
  'dist/world/act-three-letters.mjs',
]) {
  const source = readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const flags = scanCopySource(source, rel);
  assert.deepEqual(flags, [], `${rel} flagged copy issues: ${JSON.stringify(flags)}`);
}

console.log('Act III checks: all 7 Spec 683 traces, seasons, schema purity, and scanCopySource checks passed.');
