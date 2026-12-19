import {ACT4_CHAPTERS} from './first-page-core.mjs';
import {worldStoryView} from './story-layer-core.mjs';

// Each cover can admit only so much new water. A full tray admits none,
// regardless of the cover. Runoff never counts toward stored water.
export function runTrayComparison(config) {
  const {capacity, priorStored, newRain, bare, sponge} = config ?? {};
  const count = n => Number.isSafeInteger(n) && n >= 0;
  if (![capacity, priorStored, newRain, bare, sponge].every(count) ||
      !capacity || priorStored > capacity) return null;
  function pour(cap) {
    const storedNew = Math.min(cap, newRain, capacity - priorStored);
    return {priorStored, storedNew, runoffNew: newRain - storedNew,
      emptySlots: capacity - priorStored - storedNew};
  }
  const slopes = [pour(bare), pour(sponge)];
  return {
    bare: slopes[0], sponge: slopes[1],
    conserved: slopes.every(s => s.storedNew + s.runoffNew === newRain),
    capacityValid: slopes.every(s => s.emptySlots >= 0 &&
      s.priorStored + s.storedNew + s.emptySlots === capacity),
    singleVariableIsolated: bare !== sponge,
  };
}

export function classifyEvidenceCards(placements, fixture) {
  const missing = [], mismatched = [];
  for (const {id, kind} of fixture) {
    const choice = placements?.[id];
    if (choice !== 'saw' && choice !== 'guessed') missing.push(id);
    else if (choice !== kind) mismatched.push(id);
  }
  const complete = fixture.length > 0 && missing.length === 0;
  return {complete, ok: complete && mismatched.length === 0, missing, mismatched};
}

// A kept chapter is a story receipt. A speaker can cite the work only
// when it was also offered from that comparison during this visit.
export function selectMindChange(offers, visitWork = {}) {
  if (offers.includes('orchard') && visitWork?.suppliedTray === true) return 'orchard';
  if (offers.includes('account') && visitWork?.ledgerRainCompare === true) return 'account';
  return 'fallback';
}

export function actFourWorldView(story, rawStory = story, visitWork = {}) {
  const {act3, act4} = worldStoryView(story, rawStory);
  const {offers, started, ended} = act4;
  const planKind = act4.planKind.kind;
  return {
    ...act4, planKind,
    offerCount: offers.length,
    chapters: ACT4_CHAPTERS.map(id => ({id, offered: offers.includes(id)})),
    seedsOffered: act3.started && act3.offers.includes('seeds'),
    canKeepPlan: started && !ended && (planKind === 'absent' || planKind === 'known'),
    canEnd: act4.canEnd && planKind === 'known' && act4.plan === act4.planKind.plan,
    meetingFrozen: ended,
    guideBeat: !started ? null : ended ? 'ending' : offers.includes('account') ? 'intermediate' : 'opening',
    mindChangeSpeaker: selectMindChange(offers, visitWork),
  };
}

// Compare entries in the same ten-year windows as the rain record. Only
// the count of flood entries splits at drainage, never Nuria's rain bins.
export function ledgerComparison(rows, rain) {
  return {
    before: rows.filter(([year]) => year < 22).length,
    after: rows.filter(([year]) => year > 22).length,
    decades: rain.map((storms, i) => {
      const first = 10 * i + 1, last = first + 9;
      const entries = rows.filter(([year]) => year >= first && year <= last);
      return {first, last, storms, entries};
    }),
  };
}
