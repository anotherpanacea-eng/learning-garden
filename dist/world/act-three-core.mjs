// Pure rules for Act III (Beyond Willow Bridge). Zero DOM, window, fetch, or Phaser.
import {readings} from './first-page-core.mjs';
import {ACT3_CHAPTERS, worldStoryView} from './story-layer-core.mjs';

export {ACT3_CHAPTERS, readings};

// Fallback-only market rate fixtures when Spec 680 Slice 1 is not yet landed.
export const TRADE_RATES = Object.freeze([
  Object.freeze({
    id: 'loaves',
    fromUnit: 'apple',
    fromPer: 5,
    toUnit: 'loaf',
    toPer: 1,
    cases: Object.freeze([
      Object.freeze({givenFrom: 5, expectedTo: 1}),
      Object.freeze({givenFrom: 10, expectedTo: 2}),
      Object.freeze({givenFrom: 15, expectedTo: 3}),
    ]),
  }),
  Object.freeze({
    id: 'reeds',
    fromUnit: 'apple-basket',
    fromPer: 3,
    toUnit: 'reed-bundle',
    toPer: 2,
    cases: Object.freeze([
      Object.freeze({givenFrom: 9, expectedTo: 6}),
      Object.freeze({givenFrom: 12, expectedTo: 8}),
    ]),
  }),
]);

export const SEED_BUNDLES = Object.freeze({
  perBundle: 4,
  totals: Object.freeze([8, 12, 16, 20]),
});

export const FORD_TIMETABLE = Object.freeze({
  departMinutes: 480,
  walkMinutes: 45,
});

export const RIVER_REPLY_SLOTS = Object.freeze(['greeting', 'topic', 'question']);

export const RIVER_REPLY_FIXTURES = Object.freeze({
  valid: Object.freeze({
    greeting: 'hola-nuria',
    topic: 'storm-post',
    question: 'how-high-vadoalto',
  }),
  downstream: Object.freeze({
    greeting: 'bonjour-leon',
    topic: 'bridge',
    question: 'weather-yesterday',
  }),
  wrongQuestion: Object.freeze({
    greeting: 'hola-nuria',
    topic: 'storm-post',
    question: 'weather-yesterday',
  }),
});

export function checkTradeRate(rateId, givenFrom, receivedTo) {
  const rate = TRADE_RATES.find(entry => entry.id === rateId);
  if (!rate) {
    return {ok: false, fromUnit: null, toUnit: null, expectedTo: null, relation: 'invalid'};
  }
  const validGiven = Number.isInteger(givenFrom) && givenFrom > 0 && givenFrom % rate.fromPer === 0;
  const validReceived = Number.isInteger(receivedTo) && receivedTo >= 0;
  if (!validGiven || !validReceived) {
    return {
      ok: false,
      fromUnit: rate.fromUnit,
      toUnit: rate.toUnit,
      expectedTo: null,
      relation: 'invalid',
    };
  }
  const expectedTo = (givenFrom / rate.fromPer) * rate.toPer;
  const relation = receivedTo === expectedTo ? 'exact' : receivedTo < expectedTo ? 'short' : 'over';
  return {
    ok: relation === 'exact',
    fromUnit: rate.fromUnit,
    toUnit: rate.toUnit,
    expectedTo,
    relation,
  };
}

export function checkSeedBundles(total, bundles, perBundle) {
  const valid = Number.isInteger(total) && total > 0 &&
    Number.isInteger(bundles) && bundles > 0 &&
    Number.isInteger(perBundle) && perBundle > 0;
  const wrongBundleSize = perBundle !== SEED_BUNDLES.perBundle;
  if (!valid) {
    return {ok: false, product: null, wrongBundleSize, relation: 'invalid'};
  }
  const product = bundles * perBundle;
  const relation = product === total ? 'exact' : product < total ? 'short' : 'over';
  return {
    ok: !wrongBundleSize && relation === 'exact',
    product,
    wrongBundleSize,
    relation,
  };
}

export function checkFordArrival(departMin, walkMin, guessMin) {
  if (!Number.isFinite(departMin) || !Number.isFinite(walkMin) || !Number.isFinite(guessMin)) {
    return {ok: false, arrivalMin: null, diffMin: null};
  }
  const arrivalMin = Math.round(departMin + walkMin);
  const diffMin = Math.round(guessMin) - arrivalMin;
  return {
    ok: diffMin === 0,
    arrivalMin,
    diffMin,
  };
}

export function formatClockMinutes(totalMinutes) {
  if (!Number.isFinite(totalMinutes)) return '';
  const mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return hours + ':' + String(rem).padStart(2, '0');
}

export function checkRiverReply(cards) {
  const input = cards && typeof cards === 'object' && !Array.isArray(cards) ? cards : {};
  const missingSlots = [];
  const mismatchSlots = [];
  const recipient = input.greeting === 'bonjour-leon' ? RIVER_REPLY_FIXTURES.downstream : RIVER_REPLY_FIXTURES.valid;
  for (const slot of RIVER_REPLY_SLOTS) {
    const value = input[slot];
    if (typeof value !== 'string' || !value) {
      missingSlots.push(slot);
    } else if (value !== recipient[slot]) {
      mismatchSlots.push(slot);
    }
  }
  return {
    ok: missingSlots.length === 0 && mismatchSlots.length === 0,
    missingSlots,
    mismatchSlots,
  };
}

export function seasonCodeForMonth(visitMonth = 0) {
  const num = Number.isFinite(visitMonth) ? Math.trunc(visitMonth) : 0;
  const month = ((num % 12) + 12) % 12;
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

export function actThreeWorldView(story, rawStory = story, visitMonth = 0) {
  const world = worldStoryView(story, rawStory);
  const act = world.act3;
  return {
    started: act.started,
    letterOpened: act.letterOpened,
    offers: [...act.offers],
    offerCount: act.offers.length,
    neededOffers: 3,
    chapters: ACT3_CHAPTERS.map(id => ({id, offered: act.offers.includes(id)})),
    canStart: act.canStart,
    canEnd: act.canEnd,
    ended: act.ended,
    canRevealPage: act.canRevealPage,
    pageRevealed: act.page,
    seasonCode: seasonCodeForMonth(visitMonth),
    nextActions: world.nextActions,
  };
}
