import assert from 'node:assert/strict';
import {offers, canCelebrate} from '../dist/world/loft-core.mjs';
import {readStory, openAt} from '../dist/world/first-page-core.mjs';

const all = {market:true, birthday:true, garden:'tea', show:true};
assert.deepEqual(offers(all), []);
for (const missing in all) {
  const story = {page:true, ...all};
  delete story[missing];
  assert.equal(canCelebrate(readStory(story)),true);
  for (const other in all) {
    if (other === missing) continue;
    const pair = {...story};
    delete pair[other];
    assert.equal(canCelebrate(pair),false);
  }
}
const old = {page:true,market:true,garden:'both'};
assert.equal(offers({...old,garden:'all'}).length,2);
assert.deepEqual(readStory({...old, show:'yes', celebrated:1}),old);
assert.equal(canCelebrate({...old,garden:'x',show:true}),false);
assert.equal(canCelebrate(readStory({celebrated:true})),true);
assert.equal(openAt({celebrated:true}),'map');
const ended = {...old,show:true,celebrated:true};
assert.deepEqual(readStory(ended),ended);
console.log('All four gatherings, partial offers, plan changes and saved endings passed.');

// The magpie's two jokes, read from the painted stage without a browser.
// A stub canvas tracks the transform: where the bird stands, how far it
// leans and where every cap is drawn, for all six cue orders.
import {paintShow} from '../dist/world/loft-stage.mjs';
globalThis.Path2D ??= class {};
function stage(order, t, magpie = true, extra = {}) {
  let m = [1,0,0,1,0,0];
  const stack = [], caps = [], birds = [], plaques = [];
  const g = {addColorStop() {}};
  const c = new Proxy({
    save() { stack.push(m); }, restore() { m = stack.pop(); },
    translate(x, y) { m = [m[0],m[1],m[2],m[3],m[4]+m[0]*x+m[2]*y,m[5]+m[1]*x+m[3]*y]; },
    rotate(a) {
      const [cos, sin] = [Math.cos(a), Math.sin(a)];
      m = [m[0]*cos+m[2]*sin, m[1]*cos+m[3]*sin, m[2]*cos-m[0]*sin, m[3]*cos-m[1]*sin, m[4], m[5]];
    },
    scale(x, y) { m = [m[0]*x,m[1]*x,m[2]*y,m[3]*y,m[4],m[5]]; },
    createLinearGradient(...a) {
      // The plaque's small cap on the apron is not the actor's.
      if (a.join() === '-20,-39,16,8' && m[5] < 395) caps.push({x: m[4], y: m[5]});
      return g;
    },
    createRadialGradient() { return g; },
    ellipse(x, y, rx, ry) { if (rx === 35 && ry === 32) plaques.push(m[4]); },
  }, {get: (o, k) => k in o ? o[k] : () => {}, set: () => true});
  paintShow(c, {mode: 'play', order, magpie, ...extra,
    stamp(key) {
      if (key === 'magpie') birds.push({y: m[5], lean: Math.atan2(m[1], m[0]), head: {x: m[4] - 160*m[2], y: m[5] - 160*m[3]}});
      return true;
    }}, t);
  return {caps, bird: birds[0], plaques};
}
const orders = [['bow','light','hat'],['bow','hat','light'],['light','bow','hat'],
  ['hat','light','bow'],['hat','bow','light'],['light','hat','bow']];
const dot = cap => cap.x < 420, beak = cap => cap.x > 420;
for (const order of orders) {
  const early = order.indexOf('bow') < order.indexOf('hat');
  const start = order.indexOf('bow') / 3, hat = order.indexOf('hat') / 3;
  const upright = stage(order, 0).bird;
  const end = stage(order, 1);
  // Both endings leave a still that says which joke it was.
  assert.equal(end.caps.length, 1, order.join());
  assert.ok(early ? dot(end.caps[0]) : beak(end.caps[0]), order.join());
  assert.ok(Math.abs(end.bird.y - upright.y) < 1, order.join());
  if (early) {
    // Low from the bow until the cap has crossed, even with the lamp between.
    for (const t of [start + .2, (start + hat + 1/3) / 2, hat + .1, hat + .2]) {
      const {bird} = stage(order, t);
      assert.ok(bird.y > upright.y + 30 && bird.lean < -.5, order.join() + ' low at ' + t);
    }
    // Every airborne cap that crosses the bowed head passes above it. (On the
    // pond the cap floats past at water level, below the stage.)
    for (let f = 0; f <= .8; f += .02) {
      const {bird, caps} = stage(order, hat + f / 3);
      for (const cap of caps) if (cap.y < 320 && Math.abs(cap.x - bird.head.x) < 50) assert.ok(cap.y < bird.head.y - 20, order.join() + ' over at ' + f);
    }
  } else {
    // Caught on the hat cue and held in the beak through the bow.
    for (const t of [hat + .2, (hat + start + 1/3) / 2, start + .15, start + .3]) {
      const {caps} = stage(order, t);
      assert.ok(caps.length === 1 && beak(caps[0]), order.join() + ' beak at ' + t);
    }
  }
}
// Pip's own show and Mira's runs keep the original splash and return.
for (const order of orders) assert.ok(dot(stage(order, 1, false).caps[0]));
// Mira's check slides only the bow plaque from first to last.
const before = stage(['light','hat','bow'], 0, false, {mode: 'move', from: ['bow','light','hat']}).plaques;
const after = stage(['light','hat','bow'], 1, false, {mode: 'move', from: ['bow','light','hat']}).plaques;
assert.deepEqual(before.map(Math.round), [420, 512, 328]);
assert.deepEqual(after.map(Math.round), [328, 420, 512]);
console.log('Magpie: both bows in all six orders, Pip unchanged and Mira’s moving bow passed.');

// Spec 673: Ember's recipe for the two late ducks, without a renderer.
import {lateGuests, lateDemo, lateReply} from '../dist/world/loft-core.mjs';
import {adjust, addBatch, checkTray} from '../dist/world/birthday-core.mjs';
const zero = {cloud: 0, star: 0};
const late = tray => checkTray(tray, lateGuests);
assert.equal(lateGuests, 2);
assert.deepEqual(late(zero), {cloud: -100, star: -150, matches: false});
let uneven = zero;
for (const kind of ['cloud', 'cloud', 'cloud', 'star', 'star']) uneven = adjust(uneven, kind, 1);
assert.deepEqual(uneven, {cloud: 150, star: 100});
assert.deepEqual(late(uneven), {cloud: 50, star: -50, matches: false});
assert.equal(lateReply(late(uneven)), 'Cloud-water is 1 scoop over. Star-water is 1 scoop short.');
const fixed = adjust(adjust(uneven, 'cloud', -1), 'star', 1);
assert.deepEqual(late(fixed), {cloud: 0, star: 0, matches: true});
assert.deepEqual(addBatch(zero), fixed);
assert.match(lateReply(late(fixed)), /Two glasses filled.*Mine’s the wet one/);
assert.equal(lateReply(late(adjust(zero, 'star', 2))), 'Cloud-water is 2 scoops short. Star-water is 1 scoop short.');
// The example plays exactly that sequence on its own tray.
assert.deepEqual(lateDemo.map(s => s.tray), [zero, uneven, fixed]);
// Same recipe, different count: the whole café party of six needs three batches.
assert.deepEqual(checkTray(uneven, 6), {cloud: -150, star: -350, matches: false});
assert.deepEqual(checkTray(fixed, 6), {cloud: -200, star: -300, matches: false});
assert.equal(checkTray(addBatch(addBatch(fixed)), 6).matches, true);
// Jar limits: no scoop past 500 mL, and a batch that overflows one jar adds nothing.
assert.equal(adjust({cloud: 500, star: 0}, 'cloud', 1), null);
assert.equal(adjust(zero, 'star', -1), null);
assert.equal(addBatch({cloud: 100, star: 400}), null);
// Guests are audience ducks only. No line counts a performer.
for (const words of [...lateDemo.map(s => s.words), lateReply(late(fixed)), lateReply(late(uneven))])
  assert.doesNotMatch(words, /Mira|Pip|magpie|guest/i, words);
console.log('Late pair: uneven pour, correction, example tray, party contrast and jar limits passed.');

// Spec 674: Pip checks the baker's change, with the market's own rule.
import {bun, bunDishes, bunDemo, bunReply, bunTotal, bunLimit} from '../dist/world/loft-core.mjs';
import {offer} from '../dist/world/orchard-core.mjs';
assert.deepEqual(bun, {price: 6, paid: 10});
assert.deepEqual(bunDishes.map(d => offer(bun, d).result), ['short', 'exact', 'over']);
assert.deepEqual(offer(bun, [1, 1, 1]), {total: 3, difference: -1, result: 'short'});
assert.deepEqual(offer(bun, [1, 1, 1, 1]), {total: 4, difference: 0, result: 'exact'});
assert.deepEqual(offer(bun, [5]), {total: 5, difference: 1, result: 'over'});
assert.equal(offer(bun, []).result, 'empty');
assert.equal(bunReply([1, 1, 1]), '6¢ and 3¢ make only 9¢. Pip needs 1¢ more.');
assert.equal(bunReply([1, 1, 1, 1]), '6¢ for the bun and 4¢ back make 10¢. Pip thanks the baker and takes his bun.');
assert.equal(bunReply([5]), '6¢ and 5¢ make 11¢. That’s 1¢ more than Pip paid. The baker has given 1¢ too much.');
assert.equal(bunReply([]), 'The dish is empty. Pip paid 10¢ and the bun is 6¢.');
// Replies follow edits rather than the supplied lines.
assert.equal(bunReply([1, 1]), '6¢ and 2¢ make only 8¢. Pip needs 2¢ more.');
assert.equal(bunReply([1, 5]), '6¢ and 6¢ make 12¢. That’s 2¢ more than Pip paid. The baker has given 2¢ too much.');
assert.equal(bunReply([5, 5, 5, 5, 5, 5, 5, 5]), '6¢ and 40¢ make 46¢. That’s 36¢ more than Pip paid. The baker has given 36¢ too much.');
assert.equal(bunTotal([1, 5]), '2 coins, 6¢ in the dish.');
assert.equal(bunTotal([]), 'The dish is empty.');
assert.equal(bunLimit, 8);
// Every ordered penny/nickel dish up to the limit gets a reply that balances.
for (let n = 0; n <= bunLimit; n++) for (let mask = 0; mask < 2 ** n; mask++) {
  const coins = [...Array(n)].map((_, i) => mask >> i & 1 ? 5 : 1);
  const {total, result} = offer(bun, coins);
  const words = bunReply(coins);
  if (result !== 'empty') assert.ok(words.includes(bun.price + total + '¢') || result === 'exact', words);
  assert.equal(words.includes('thanks'), result === 'exact');
}
// A third variation is content only: a 7¢ bun with a dime.
assert.equal(bunReply([1, 1, 1], {price: 7, paid: 10}), '7¢ for the bun and 3¢ back make 10¢. Pip thanks the baker and takes his bun.');
// Pip's example: counting on from 6 finds the missing penny, on its own dish.
assert.deepEqual(bunDemo.map(s => offer(bun, s.coins).result), ['short', 'short', 'exact']);
// Pip buys and the baker sells. No line swaps those roles.
for (const words of [...bunDemo.map(s => s.words), ...bunDishes.map(d => bunReply(d)), bunReply([])])
  assert.doesNotMatch(words, /Pip (is|as) (the )?seller|baker('s| is)? (the )?(customer|buyer)/i, words);
console.log('Baker’s change: three dishes, edited replies, all 511 dishes, a 7¢ variation, Pip’s example and roles passed.');

// Spec 687 (L2-E1): Check-first stage order, next-take goal cards, and differentiated Dot help.
import {readFileSync} from 'node:fs';
import {stageGoals, checkStageOrder, dotHelpPrompt} from '../dist/world/loft-core.mjs';
import {scanCopySource} from '../scripts/check-child-copy.mjs';

const loftCoreSource = readFileSync(new URL('../dist/world/loft-core.mjs', import.meta.url), 'utf8');
assert.ok(!/\b(document|window|fetch|Phaser|localStorage|indexedDB)\b/.test(loftCoreSource),
  'loft-core.mjs must remain DOM-free and storage-free');
assert.deepEqual(scanCopySource(loftCoreSource, {path: 'dist/world/loft-core.mjs'}), []);
const loftUiSource = readFileSync(new URL('../dist/world/loft.mjs', import.meta.url), 'utf8');
assert.deepEqual(scanCopySource(loftUiSource, {path: 'dist/world/loft.mjs'}), []);

assert.deepEqual(stageGoals.map(g => g.id), ['hat-before-bow', 'light-first', 'surprise-bow']);
// Step 1: check-first -> plan -> revise sequence.
const initialOrder = Object.freeze(['hat', 'light', 'bow']);
const initialCheck = checkStageOrder(initialOrder, null);
assert.equal(initialCheck.valid, true);
assert.equal(initialCheck.goalId, null);
assert.equal(initialCheck.matchesGoal, null);
assert.equal(initialCheck.lightFirst, false);
assert.equal(initialCheck.earlyBow, false);
const plannedBeforeSwap = checkStageOrder(initialOrder, 'light-first');
assert.equal(plannedBeforeSwap.matchesGoal, false);
assert.equal(plannedBeforeSwap.lightFirst, false);
const revisedOrder = Object.freeze(['light', 'hat', 'bow']);
const revisedCheck = checkStageOrder(revisedOrder, 'light-first');
assert.equal(revisedCheck.valid, true);
assert.equal(revisedCheck.matchesGoal, true);
assert.equal(revisedCheck.lightFirst, true);

// Step 2: distinguishing 'light-first' from Mira's opening order.
const miraOpenCheck = checkStageOrder(['bow', 'light', 'hat'], 'light-first');
assert.equal(miraOpenCheck.matchesGoal, false);
assert.equal(miraOpenCheck.lightFirst, false);
assert.equal(miraOpenCheck.earlyBow, true);

// Step 3: goal checks (standard & magpie).
assert.equal(checkStageOrder(['hat', 'light', 'bow'], 'hat-before-bow').matchesGoal, true);
assert.equal(checkStageOrder(['bow', 'light', 'hat'], 'hat-before-bow').matchesGoal, false);
const magpieSurprise = checkStageOrder(['bow', 'light', 'hat'], 'surprise-bow', {magpie: true});
assert.equal(magpieSurprise.matchesGoal, true);
assert.equal(magpieSurprise.earlyBow, true);
assert.match(magpieSurprise.summary, /magpie/i);
assert.equal(checkStageOrder(['light', 'hat', 'bow'], 'unknown-goal').matchesGoal, null);

// Step 4: invalid / corrupted order input.
for (const bad of [['hat', 'hat', 'bow'], ['hat', 'light'], 'bad', null, undefined]) {
  const badRes = checkStageOrder(bad, 'light-first');
  assert.equal(badRes.valid, false);
  assert.equal(badRes.matchesGoal, null);
}

// Step 5: Asking Dot before vs after self-try.
const askBefore = dotHelpPrompt({triedSelf: false, goalId: 'light-first'});
assert.equal(askBefore.kind, 'try-first-or-watch');
assert.equal(askBefore.canOpenMira, true);
assert.match(askBefore.text, /Check my order/i);
const askAfter = dotHelpPrompt({triedSelf: true, goalId: 'light-first'});
assert.equal(askAfter.kind, 'targeted-clue');
assert.equal(askAfter.canOpenMira, true);
assert.match(askAfter.text, /Light/);
const askMagpie = dotHelpPrompt({triedSelf: true, goalId: 'surprise-bow', magpie: true});
assert.equal(askMagpie.kind, 'targeted-clue');
assert.equal(askMagpie.canOpenMira, true);
assert.match(askMagpie.text, /magpie/i);
console.log('Stage order (Spec 687 L2-E1): goals, check-first, invalid inputs, Ask Dot and copy scan passed.');
