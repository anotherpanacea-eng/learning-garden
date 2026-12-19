import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {scanCopySource} from '../scripts/check-child-copy.mjs';
import {actSixContent} from '../dist/act-six-content.mjs';
import {applyRound, emptyProgress, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {ACT4_PLANS, ACT6_PLANS, readStory} from '../dist/world/first-page-core.mjs';
import {
  chooseRainPlan, endAct, keepExchangePlan, mergeStory, revealPage, sendFirstParcel,
  sendRainWarning, startAct, storyPlanKind, worldStoryView,
} from '../dist/world/story-layer-core.mjs';
import {
  WAYS, WARNING_CARDS, actSixWorldView, checkBoardDeadline, checkCourierRoundTrip,
  checkWarningCard, isIslandEggHatched, recommendDryWay, resolveRainScene, seasonCodeForMonth,
} from '../dist/world/act-six-core.mjs';

const dir = new URL('../dist/world/', import.meta.url);
const content = JSON.parse(readFileSync(new URL('content/act-six.json', dir), 'utf8'));
assert.deepEqual(content.letter6, actSixContent.ending.page.lines);
assert.deepEqual(content.goods.map(({id, way}) => [id, way]),
  actSixContent.exchange.sort.items.map(({id, way}) => [id, way]));
assert.deepEqual(Object.keys(content.rain).sort(), [...ACT4_PLANS, 'plain'].sort());

// The approved French cards differ by direction or arrival time only.
const cards = actSixContent.rain.warning.choose.options;
assert.deepEqual(Object.values(WARNING_CARDS), cards.map(card => card.text));
assert.deepEqual(checkWarningCard('correct'), {ok: true});
assert.match(checkWarningCard('wrongDirection').hint, /going down/);
assert.match(checkWarningCard('wrongTime').hint, /this evening/);
for (const id of ['wrongDirection', 'wrongTime', 'missing']) assert.equal(checkWarningCard(id).ok, false);
assert.deepEqual(WAYS.map(w => w.id), ['river-path', 'bridge-road', 'high-ford']);
assert.deepEqual(recommendDryWay('bridge-road'), {ok: true});
assert.equal(recommendDryWay('river-path').ok, false);
assert.equal(recommendDryWay('high-ford').ok, false);
assert.deepEqual(checkCourierRoundTrip(9, 3, 15), {ok: true, returnHour: 15});
assert.deepEqual(checkCourierRoundTrip(9, 3, 12), {ok: false, returnHour: 15});
assert.deepEqual(checkBoardDeadline(6, 1, 5), {ok: true, latestHour: 5});
assert.deepEqual(checkBoardDeadline(6, 1, 6), {ok: false, latestHour: 5});
assert.deepEqual([11, 2, 5, 8].map(seasonCodeForMonth), ['winter', 'spring', 'summer', 'autumn']);

assert.equal(startAct({acts: {V: {started: true}}}, 'VI'), null);
const ready = {acts: {V: {started: true, ended: true}}};
assert.ok(actSixWorldView(ready).canStart);
const start = startAct(ready, 'VI');
assert.deepEqual(start.acts.VI, {started: true});
assert.equal(actSixWorldView(start).routeOffered, false);
assert.ok(actSixWorldView({acts: {III: {started: true, offers: ['letters', 'route']}}}).routeOffered);
assert.equal(revealPage(start, 6), null);
assert.equal(keepExchangePlan(start, 'later'), null);
assert.equal(sendRainWarning(start), null);
const plan = keepExchangePlan(start, 'full');
assert.equal(sendFirstParcel(plan), null);
assert.equal(chooseRainPlan(plan, plan, 'wall'), null);
assert.equal(resolveRainScene(plan).canOfferReplacement, false);
const warning = sendRainWarning(plan);
assert.equal(endAct(warning, 'VI'), null);
assert.deepEqual(keepExchangePlan(warning, 'small').acts.VI, {started: true, plan: 'small', warned: true});
assert.equal(isIslandEggHatched({acts: {VI: {warned: 'yes'}}}), false);

// A missing town plan can be supplied once. The next click must see the
// pending choice before the IndexedDB write has finished.
for (const choice of ACT4_PLANS) {
  const selected = chooseRainPlan(warning, warning, choice);
  const live = mergeStory(warning, selected);
  assert.deepEqual(resolveRainScene(selected, live),
    {scene: choice, canOfferReplacement: false, unreadableNotice: false});
  assert.equal(chooseRainPlan(selected, live, 'wall'), null);
  assert.equal(chooseRainPlan(readStory(live), live, 'sponge'), null);
}

// Take every version of the town meeting through both exchanges with
// no optional jobs. A raw unknown plan cannot become a writable blank.
const cases = [
  ...ACT4_PLANS.map(value => ['known', {plan: value}]),
  ['absent', {}], ['later', {plan: 'future'}],
  ['malformed', {plan: 7}], ['malformed', {plan: undefined}],
];
for (const [kind, fields] of cases) {
  const raw = {acts: {...ready.acts, IV: {started: true, ended: true, ...fields}}};
  assert.equal(storyPlanKind(raw).kind, kind);
  const scene = kind === 'known' ? fields.plan : 'plain';
  const unreadableNotice = kind === 'later' || kind === 'malformed';
  for (const exchange of ACT6_PLANS) {
    const prepared = keepExchangePlan(startAct(readStory(raw), 'VI'), exchange);
    assert.equal(isIslandEggHatched(prepared), false);
    const warned = sendRainWarning(prepared);
    const live = mergeStory(raw, warned);
    const view = actSixWorldView(warned, live);
    assert.deepEqual(view.rain, {scene, canOfferReplacement: kind === 'absent', unreadableNotice});
    assert.equal(view.canChooseRainPlan, view.rain.canOfferReplacement);
    if (kind !== 'absent') assert.equal(chooseRainPlan(warned, live, 'wall'), null);
    assert.ok(view.hatched && view.canSendParcel);
    const journey = sendFirstParcel(warned);
    assert.equal(revealPage(journey, 6), null);
    assert.ok(actSixWorldView(journey, mergeStory(raw, journey)).canEnd);
    const ended = endAct(journey, 'VI');
    assert.deepEqual(ended.acts.VI, {started: true, plan: exchange, warned: true, journey: true, ended: true, page: true});
    assert.equal(keepExchangePlan(ended, 'small'), null);
    assert.equal(chooseRainPlan(ended, live, 'wall'), null);
    assert.equal(endAct(ended, 'VI'), null);

    for (const egg of [false, true]) {
      const farm = {...emptyProgress(), egg, places: {barn: {state: 'mended'}}, story: raw};
      const save = story => structuredClone(applyRound(farm, {...farm, pot: {}, story}));
      assert.equal(isIslandEggHatched(save(prepared).story), false);
      assert.equal(isIslandEggHatched(save(warned).story), true);
      const saved = save(ended);
      assert.deepEqual(saved.places, farm.places);
      assert.equal(saved.egg, egg);
      assert.deepEqual(saved.story.acts.IV, raw.acts.IV);
      const replay = actSixWorldView(readStory(saved.story), saved.story);
      assert.deepEqual(replay.rain, {scene, canOfferReplacement: false, unreadableNotice});
      assert.ok(replay.ended && replay.page && replay.hatched);
      const copy = previewCopy(makeCopy(saved)).progress;
      assert.equal(copy.egg, egg);
      assert.deepEqual(copy.story.acts.VI, ended.acts.VI);
      assert.ok(worldStoryView(copy.story).pages.includes(6));
    }
  }
}

const oldEnding = {acts: {VI: {started: true, ended: true}}};
assert.ok(actSixWorldView(oldEnding).pageNeedsRecovery);
assert.equal(actSixWorldView(revealPage(oldEnding, 6)).pageNeedsRecovery, false);
const modules = readdirSync(dir).filter(name => /^act-six-.*\.mjs$/.test(name));
for (const path of ['content/act-six.json', ...modules]) {
  const source = readFileSync(new URL(path, dir), 'utf8');
  assert.deepEqual(scanCopySource(source, 'dist/world/' + path), [], path);
}
console.log('Act VI: routes, French warnings, 28 rain/exchange/egg saves, Hollis’s letter and replay passed.');
