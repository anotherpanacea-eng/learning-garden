import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openAt, readStory} from '../dist/world/first-page-core.mjs';
import {canCelebrate, offers} from '../dist/world/loft-core.mjs';
import {
  ARRIVALS, INHERITED_READS, ACT3_CHAPTERS, ACT4_CHAPTERS, ACT4_PLANS,
  ACT5_PATHS, ACT5_CHANGES, ACT5_LIMITS, ACT6_PLANS,
  readArrival, readActs, hasPageOneRead, canChooseArrival, chooseArrival,
  markInheritedRead, openUpstreamLetter, storyPlanKind, worldStoryView,
  startAct, offerChapter, keepActFourPlan, chooseActFivePath, recordActFiveStep,
  endActFive, keepExchangePlan, sendRainWarning, chooseRainPlan, sendFirstParcel,
  endAct, revealPage, mergeStory,
} from '../dist/world/story-layer-core.mjs';
import {CauldronRound} from '../dist/world/cauldron-core.mjs';
import {applyRound, emptyProgress, formatProgressPreview, loadRound, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';

// Layer boundary: pure core imports only ./first-page-core.mjs and ./loft-core.mjs.
const coreSource = readFileSync(new URL('../dist/world/story-layer-core.mjs', import.meta.url), 'utf8');
assert.ok(!/\b(document|window|fetch|Phaser|localStorage|indexedDB|keeper-story-core|progress-limits)\b/.test(coreSource),
  'story-layer-core.mjs must stay engine-free and DOM-free');
const imports = [...coreSource.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(m => m[1]);
assert.deepEqual(imports.sort(), ['./first-page-core.mjs', './loft-core.mjs']);

// Closed vocabularies exported cleanly.
assert.deepEqual(ARRIVALS, ['storm', 'mended', 'letter']);
assert.deepEqual(INHERITED_READS, ['page1', 'page2', 'letter']);
assert.deepEqual(ACT3_CHAPTERS, ['market', 'seeds', 'route', 'letters']);
assert.deepEqual(ACT4_CHAPTERS, ['account', 'orchard', 'gazette']);
assert.deepEqual(ACT4_PLANS, ['wall', 'sponge', 'some-of-each']);
assert.equal(ACT5_PATHS.length, 6);
assert.deepEqual(ACT5_CHANGES, ['changed', 'kept']);
for (const path of ACT5_PATHS) assert.equal(ACT5_LIMITS[path].length, 3);
assert.deepEqual(ACT6_PLANS, ['full', 'small']);

// 1. Fresh farm & reading/Nile-only eligibility.
const freshView = worldStoryView(undefined);
assert.equal(freshView.canChooseArrival, true);
assert.deepEqual(freshView.pages, []);
assert.equal(freshView.act3.started, false);
assert.equal(freshView.act6.started, false);
assert.equal(canChooseArrival({reading: 'longer', nile: true}), true);
const freePlay = {cards: ['turn', 'forward'], bow: 'gold', nile: true, globe: 'antarctic'};
for (const [key, value] of Object.entries(freePlay)) {
  assert.notEqual(formatProgressPreview({...emptyProgress(), story: {[key]: value}}), 'No progress in this town.');
}
assert.equal(canChooseArrival(freePlay), true);
assert.equal(canChooseArrival({...freePlay, parcel: true}), false);
const joined = chooseArrival(freePlay, 'letter');
assert.deepEqual(previewCopy(makeCopy({...emptyProgress(), story: joined})).progress.story,
  {...freePlay, arrival: {choice: 'letter'}});
assert.equal(hasPageOneRead({arrival: {choice: 'storm', pages: ['page1']}}), false);
assert.equal(hasPageOneRead({arrival: {choice: 'unknown', pages: ['page1']}}), false);
assert.equal(canChooseArrival({parcel: false, tables: 0, page: false}), true);

// 2. Malformed arrival / unknown-only acts / non-object story block eligibility.
assert.equal(canChooseArrival({arrival: 'bad'}), false);
assert.equal(canChooseArrival({arrival: {choice: 'future'}}), false);
assert.equal(canChooseArrival({acts: {VII: {started: true}}}), false);
assert.equal(canChooseArrival({acts: 'broken'}), false);
assert.equal(canChooseArrival('corrupt'), false);
assert.equal(canChooseArrival({parcel: true}), false);
assert.equal(canChooseArrival({tables: 1}), false);
assert.equal(canChooseArrival({asked: ['cafe']}), false);
assert.equal(chooseArrival({arrival: 'bad'}, 'mended'), null);
assert.equal(chooseArrival({acts: {VII: {started: true}}}, 'letter'), null);
assert.equal(chooseArrival({}, 'unknown'), null);

// 3. Join with storm (leaves normal Act I flow intact).
const st = chooseArrival({}, 'storm');
assert.deepEqual(st, {arrival: {choice: 'storm'}});
assert.equal(openAt(st), 'storm');
assert.equal(markInheritedRead(st, 'page1'), null);

// 4. Join with mended -> unread inherited landing -> Page 1 -> Act II offers -> voluntary celebration.
const m1 = chooseArrival({}, 'mended');
assert.deepEqual(m1, {arrival: {choice: 'mended'}});
assert.equal(openAt(m1), 'map');
assert.equal(hasPageOneRead(m1), false);
assert.deepEqual(offers(m1), []);
assert.equal(markInheritedRead(m1, 'page2'), null);
assert.equal(markInheritedRead(m1, 'letter'), null);

const m2 = markInheritedRead(m1, 'page1');
assert.deepEqual(m2, {arrival: {choice: 'mended', pages: ['page1']}});
assert.equal(hasPageOneRead(m2), true);
assert.equal(markInheritedRead(m2, 'page1'), m2);
const m2Offers = {...m2, market: true, garden: 'morning', birthday: true};
assert.deepEqual(offers(m2Offers), ['market', 'garden', 'birthday']);
assert.equal(canCelebrate(m2Offers), true);
assert.equal(m2Offers.celebrated, undefined);

// 5. Join with letter -> same-choice no-op, different-choice null, upstream letter required on BOTH routes.
const s1 = chooseArrival({reading: 'longer'}, 'letter');
assert.deepEqual(s1, {reading: 'longer', arrival: {choice: 'letter'}});
assert.equal(openAt(s1), 'map');
const s1View = worldStoryView(s1);
assert.deepEqual(s1View.inherited, {act1: true, act2: true});
assert.equal(s1View.letterRead, false);
assert.equal(s1.acts, undefined);
assert.equal(chooseArrival(s1, 'letter'), s1);
assert.equal(chooseArrival(s1, 'mended'), null);
assert.equal(chooseArrival(s1, 'storm'), null);

// Start Act III blocked before upstream letter is explicitly opened on BOTH routes.
assert.equal(startAct(s1, 'III'), null);
assert.equal(startAct({celebrated: true}, 'III'), null);

// Earned route: openUpstreamLetter sets acts.III.letterOpened, then startAct('III') succeeds.
const earnedLetter = openUpstreamLetter({celebrated: true});
assert.deepEqual(earnedLetter, {celebrated: true, acts: {III: {letterOpened: true}}});
assert.equal(openUpstreamLetter(earnedLetter), earnedLetter);
const earnedAct3 = startAct(earnedLetter, 'III');
assert.equal(earnedAct3.acts.III.started, true);

// Inherited route: open letter -> start Act III -> free-visit refusal -> 3 offers + duplicate -> end -> Page 3 -> 4th offer.
const s2 = markInheritedRead(s1, 'letter');
assert.deepEqual(s2.arrival.pages, ['letter']);
assert.equal(openUpstreamLetter(s1).arrival.pages[0], 'letter');
const s3 = startAct(s2, 'III');
assert.deepEqual(s3.acts.III, {started: true});
assert.equal(startAct(s3, 'III'), s3);
assert.equal(worldStoryView(s3).act3.canEnd, false);
assert.equal(offerChapter(s3, 'IV', 'orchard'), null); // Act IV not started
assert.equal(offerChapter(s3, 'III', 'unknown'), null);

let s4 = offerChapter(s3, 'III', 'route');
s4 = offerChapter(s4, 'III', 'market');
assert.equal(endAct(s4, 'III'), null); // only 2 offers
s4 = offerChapter(s4, 'III', 'seeds');
assert.deepEqual(s4.acts.III.offers, ['market', 'seeds', 'route']); // canonical order
assert.equal(offerChapter(s4, 'III', 'market'), s4); // duplicate no-op
assert.equal(revealPage(s4, 3), null); // not ended yet
const s4Ended = endAct(s4, 'III');
assert.equal(s4Ended.acts.III.ended, true);
assert.equal(startAct(s4Ended, 'IV'), null); // Page 3 not yet revealed!
assert.equal(startAct({acts: {III: {ended: true, page: true}}}, 'IV'), null); // unstarted Act III rejected!
const s5 = revealPage(s4Ended, 3);
assert.equal(s5.acts.III.page, true);
assert.equal(revealPage(s5, 3), s5);
// Adding 4th offer after ending never resets ended/page.
const s5Extra = offerChapter(s5, 'III', 'letters');
assert.deepEqual(s5Extra.acts.III.offers, ['market', 'seeds', 'route', 'letters']);
assert.equal(s5Extra.acts.III.ended, true);
assert.equal(s5Extra.acts.III.page, true);

// 6. Act IV: start reveals Page 4; later/malformed raw plan blocks overwrite; needs >=2 offers + kept plan; frozen on end.
const s6 = startAct(s5, 'IV');
assert.deepEqual(s6.acts.IV, {started: true, page: true});
assert.equal(worldStoryView(s6).pages.includes(4), true);
assert.equal(keepActFourPlan(s6, {acts: {IV: {started: true, plan: 'future'}}}, 'sponge'), null);
assert.equal(keepActFourPlan(s6, {acts: {IV: {started: true, plan: 99}}}, 'sponge'), null);
assert.deepEqual(storyPlanKind({acts: {IV: {started: true}}}), {kind: 'absent', plan: null});
assert.deepEqual(storyPlanKind({acts: {IV: {started: true, plan: 'sponge'}}}), {kind: 'known', plan: 'sponge'});
assert.deepEqual(storyPlanKind({acts: {IV: {started: true, plan: 'future'}}}), {kind: 'later', plan: 'future'});
assert.deepEqual(storyPlanKind({acts: {IV: {started: true, plan: 7}}}), {kind: 'malformed', plan: null});

let s7 = offerChapter(s6, 'IV', 'account');
s7 = keepActFourPlan(s7, s7, 'sponge');
assert.equal(s7.acts.IV.plan, 'sponge');
assert.equal(endAct(s7, 'IV'), null); // only 1 offer
s7 = offerChapter(s7, 'IV', 'orchard');
const s8 = endAct(s7, 'IV');
assert.equal(s8.acts.IV.ended, true);
assert.equal(keepActFourPlan(s8, s8, 'wall'), null); // frozen after end!
// 3rd offer after end keeps ended & page intact.
const s8Extra = offerChapter(s8, 'IV', 'gazette');
assert.deepEqual(s8Extra.acts.IV.offers, ['account', 'orchard', 'gazette']);
assert.equal(s8Extra.acts.IV.ended, true);

// Unstarted ended-act rejections across IV, V, VI.
assert.equal(startAct({acts: {IV: {ended: true}}}, 'V'), null);
assert.equal(startAct({acts: {V: {ended: true}}}, 'VI'), null);
assert.equal(endAct({acts: {VI: {plan: 'full', warned: true, journey: true}}}, 'VI'), null);

// 7. Act V: start reveals Page 5; path switching preserves other projects; Make -> Change -> Limit; frozen on end.
let s9 = startAct(s8, 'V');
assert.deepEqual(s9.acts.V, {started: true, page: true});
assert.equal(recordActFiveStep(s9, 'gazette', 'made', true), null); // not active path yet
s9 = chooseActFivePath(s9, 'gazette');
assert.equal(recordActFiveStep(s9, 'gazette', 'change', 'changed'), null); // Change before Make
s9 = recordActFiveStep(s9, 'gazette', 'made', true);
assert.equal(recordActFiveStep(s9, 'gazette', 'limit', 'few-people'), null); // Limit before Change
s9 = chooseActFivePath(s9, 'sky-night');
assert.equal(s9.acts.V.projects.gazette.made, true); // preserved on switch!
s9 = recordActFiveStep(s9, 'sky-night', 'made', true);
s9 = recordActFiveStep(s9, 'sky-night', 'change', 'kept');
assert.equal(recordActFiveStep(s9, 'sky-night', 'limit', 'few-people'), null); // wrong path limit
s9 = recordActFiveStep(s9, 'sky-night', 'limit', 'cloudy');
assert.equal(endAct(s9, 'V'), null); // must use endActFive
assert.equal(endActFive(s9, 'gazette'), null); // incomplete project
const s10 = endActFive(s9, 'sky-night');
assert.equal(s10.acts.V.kept, 'sky-night');
assert.equal(s10.acts.V.ended, true);
assert.equal(chooseActFivePath(s10, 'gazette'), null); // frozen
assert.equal(recordActFiveStep(s10, 'sky-night', 'change', 'changed'), null); // frozen

// 8. Act VI: exact sequence plan -> warned -> journey -> endAct('VI') (Page 6) + rain-plan recovery vs later/malformed.
let s11 = startAct(s10, 'VI');
assert.deepEqual(s11.acts.VI, {started: true});
assert.equal(sendRainWarning(s11), null);
assert.equal(sendFirstParcel(s11), null);
assert.equal(endAct(s11, 'VI'), null);
s11 = keepExchangePlan(s11, 'full');
assert.equal(sendFirstParcel(s11), null);
s11 = sendRainWarning(s11);
assert.equal(s11.acts.VI.warned, true);
// Rain-plan recovery when absent succeeds; when known/later/malformed fails without overwrite.
const absentAct4 = {...s11, acts: {...s11.acts, IV: {started: true, ended: true}}};
const recovered = chooseRainPlan(absentAct4, absentAct4, 'some-of-each');
assert.equal(recovered.acts.IV.plan, 'some-of-each');
const laterRaw = {...absentAct4, acts: {...absentAct4.acts, IV: {started: true, ended: true, plan: 'future'}}};
assert.equal(chooseRainPlan(absentAct4, laterRaw, 'wall'), null);
const malformedRaw = {...absentAct4, acts: {...absentAct4.acts, IV: {started: true, ended: true, plan: 7}}};
assert.equal(chooseRainPlan(absentAct4, malformedRaw, 'wall'), null);
assert.equal(chooseRainPlan(s11, s11, 'wall'), null); // already known ('sponge')

assert.equal(endAct(s11, 'VI'), null); // before journey
s11 = sendFirstParcel(s11);
assert.equal(s11.acts.VI.journey, true);
const s12 = endAct(s11, 'VI');
assert.equal(s12.acts.VI.ended, true);
assert.equal(s12.acts.VI.page, true);
const finalView = worldStoryView(s12);
assert.deepEqual(finalView.pages, [3, 4, 5, 6]); // arrival letter without page1/page2 read yet

// 9. Lenient corruption & child-preserving mergeStory vs strict portable export.
assert.deepEqual(
  readStory({celebrated: true, acts: {III: {started: true, offers: ['route', 'bad', 'route']}, IV: 'broken', VII: {started: true}}}),
  {celebrated: true, acts: {III: {started: true, offers: ['route']}}},
);
assert.equal(readArrival({choice: 'nope'}), undefined);
assert.equal(readActs({IV: {plan: 'future'}}), undefined);

// Child-preserving local merge retains later/unknown/malformed children locally, while portable export allowlists current codes only.
const previousRaw = {
  celebrated: true,
  unknownTop: 'keep-me',
  acts: {
    III: {started: true, ended: true, page: true},
    IV: {started: true, plan: 'future', extraField: 42},
    V: {
      started: true,
      path: 'historical-path',
      projects: {
        'historical-path': {made: true, change: 'legacy-change', limit: 'legacy-limit'},
        gazette: {made: true, change: 'changed', limit: 'few-people'},
      },
      kept: 'historical-path',
    },
    VII: {started: true},
  },
};
const round = new CauldronRound();
const baseFarm = {...emptyProgress(), story: previousRaw};
loadRound(round, baseFarm);
assert.deepEqual(round.storyRaw, previousRaw);
// Act V historical pathCode stays shape-readable in readStory/worldStoryView locally.
assert.equal(round.story.acts.V.path, 'historical-path');
assert.equal(round.story.acts.V.projects['historical-path'].made, true);
// Act IV future plan is filtered from readable view, yet preserved locally on applyRound!
assert.equal(round.story.acts.IV.plan, undefined);
round.story = offerChapter(round.story, 'IV', 'account');
const saved = applyRound(baseFarm, round);
assert.equal(saved.story.unknownTop, 'keep-me');
assert.equal(saved.story.acts.IV.plan, 'future');
assert.equal(saved.story.acts.IV.extraField, 42);
assert.deepEqual(saved.story.acts.IV.offers, ['account']);
assert.deepEqual(saved.story.acts.VII, {started: true});
assert.equal(saved.story.acts.V.projects['historical-path'].limit, 'legacy-limit');

// Portable copy strictly allowlists current known codes and drops unknown/historical codes cleanly.
const exported = previewCopy(makeCopy(saved));
assert.equal(exported.status, 'ready');
assert.equal(exported.progress.story.unknownTop, undefined);
assert.equal(exported.progress.story.acts.IV.plan, undefined);
assert.equal(exported.progress.story.acts.VII, undefined);
assert.equal(exported.progress.story.acts.V.path, undefined);
assert.equal(exported.progress.story.acts.V.kept, undefined);
assert.deepEqual(Object.keys(exported.progress.story.acts.V.projects), ['gazette']);
assert.deepEqual(exported.progress.story.acts.IV.offers, ['account']);

// 10. formatProgressPreview never says "No progress in this town." for arrival-only or Act III-VI farms (including partial acts).
assert.equal(formatProgressPreview(emptyProgress()), 'No progress in this town.');
const arrivalOnlyPreview = formatProgressPreview({...emptyProgress(), story: {arrival: {choice: 'mended'}}});
assert.notEqual(arrivalOnlyPreview, 'No progress in this town.');
assert.match(arrivalOnlyPreview, /arrived after the mending/i);
const act3Preview = formatProgressPreview({...emptyProgress(), story: {acts: {III: {started: true}}}});
assert.notEqual(act3Preview, 'No progress in this town.');
assert.match(act3Preview, /Act III started/);
const act6Preview = formatProgressPreview({...emptyProgress(), story: {acts: {VI: {started: true, ended: true}}}});
assert.match(act6Preview, /Act VI finished/);
for (const partial of [
  {III: {letterOpened: true}},
  {IV: {plan: 'wall'}},
  {V: {path: 'gazette'}},
  {VI: {page: true}},
]) {
  const preview = formatProgressPreview({...emptyProgress(), story: {acts: partial}});
  assert.notEqual(preview, 'No progress in this town.');
  assert.match(preview, /Act (III|IV|V|VI) notes/);
}

// 11. Astra Pass-1 regressions: non-plain records (Map/Set/Date), own undefined keys, later-version array entries, historical Act V completion, non-integer revealPage, raw exported JSON.
assert.equal(canChooseArrival({arrival: undefined}), false);
assert.equal(canChooseArrival({acts: new Map([['III', {started: true}]])}), false);
assert.equal(canChooseArrival({acts: new Set(['III'])}), false);
assert.equal(canChooseArrival({acts: new Date()}), false);
assert.equal(canChooseArrival(new Map()), false);
assert.deepEqual(storyPlanKind({acts: {IV: {plan: undefined}}}), {kind: 'malformed', plan: null});
assert.deepEqual(storyPlanKind({acts: {IV: new Map([['plan', 'wall']])}}), {kind: 'absent', plan: null});
assert.equal(readArrival(new Map([['choice', 'letter']])), undefined);
assert.equal(readActs(new Map([['III', {started: true}]])), undefined);

// Non-integer revealPage arguments must be rejected cleanly.
for (const badPage of ['3', '6', [3], [6], 3.5, NaN, null, undefined]) {
  assert.equal(revealPage(s4Ended, badPage), null);
  assert.equal(revealPage(s12, badPage), null);
}

// Later-version array entries survive ordinary saves locally while strict portable JSON omits them before re-import.
const futureArraysRaw = {
  arrival: {choice: 'letter', pages: ['letter', 'page7']},
  acts: {
    III: {started: true, offers: ['seeds', 'future']},
    IV: {started: true, offers: ['account', 'future'], plan: 'future'},
  },
};
const rArr = new CauldronRound();
const arrFarm = {...emptyProgress(), story: futureArraysRaw};
loadRound(rArr, arrFarm);
rArr.potion = true;
const afterOrdinarySave = applyRound(arrFarm, rArr);
assert.deepEqual(afterOrdinarySave.story.arrival.pages, ['letter', 'page7']);
assert.deepEqual(afterOrdinarySave.story.acts.III.offers, ['seeds', 'future']);
assert.deepEqual(afterOrdinarySave.story.acts.IV.offers, ['account', 'future']);
assert.equal(afterOrdinarySave.story.acts.IV.plan, 'future');
// Direct assertion on raw exported JSON string (before previewCopy filtering).
const rawExportJson = JSON.parse(makeCopy(afterOrdinarySave));
assert.deepEqual(rawExportJson.progress.story.arrival.pages, ['letter']);
assert.deepEqual(rawExportJson.progress.story.acts.III.offers, ['seeds']);
assert.deepEqual(rawExportJson.progress.story.acts.IV.offers, ['account']);
assert.equal(rawExportJson.progress.story.acts.IV.plan, undefined);

// Historical Act V project codes remain complete and bindable.
const historicalAct5 = {
  acts: {
    V: {
      started: true,
      path: 'gazette',
      projects: {
        gazette: {made: true, change: 'old-choice', limit: 'old-limit'},
      },
    },
  },
};
const hView = worldStoryView(historicalAct5);
assert.deepEqual(hView.act5.completePaths, ['gazette']);
assert.equal(hView.act5.canEnd, true);
const boundHistorical = endActFive(historicalAct5, 'gazette');
assert.equal(boundHistorical.acts.V.kept, 'gazette');
assert.equal(boundHistorical.acts.V.ended, true);
// Historical change still permits recording a current limit on the active path.
const historicalMid = {
  acts: {V: {started: true, path: 'gazette', projects: {gazette: {made: true, change: 'old-choice'}}}},
};
const withNewLimit = recordActFiveStep(historicalMid, 'gazette', 'limit', 'few-people');
assert.equal(withNewLimit.acts.V.projects.gazette.limit, 'few-people');

console.log('World story layer: all Spec 681 traces, arrivals, child-preserving merges, portable exports, and previews passed.');
