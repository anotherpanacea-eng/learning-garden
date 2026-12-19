import {storyPlanKind, worldStoryView} from './story-layer-core.mjs';

export const WAYS = Object.freeze([
  {id: 'river-path', speed: 'fast', dryInRain: false, winterSafe: true},
  {id: 'bridge-road', speed: 'slow', dryInRain: true, winterSafe: true},
  {id: 'high-ford', speed: 'short', dryInRain: false, winterSafe: false},
]);

// Accepted in docs/reviews/607-french-panel.md. The two alternatives
// change just the direction or the time of the water's arrival.
export const WARNING_CARDS = Object.freeze({
  correct: 'Le ruisseau monte. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongDirection: 'Le ruisseau baisse. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongTime: 'Le ruisseau monte. L’eau arrivera chez vous ce soir. De la part de Willowbank.',
});

export function recommendDryWay(wayId) {
  const way = WAYS.find(item => item.id === wayId);
  if (!way) return {ok: false, reason: 'Pick a Way on the map.'};
  if (way.dryInRain) return {ok: true};
  return {ok: false, reason: way.id === 'river-path'
    ? 'The river path is fast, but water can cover it. Where could Pip cross above the water?'
    : 'At the ford Pip has to wade. The parcel is nearly as tall as he is. Can he keep it dry?'};
}

export function checkCourierRoundTrip(departHour, eachWayHours, guessHour) {
  const returnHour = departHour + 2 * eachWayHours;
  return {ok: returnHour === guessHour, returnHour};
}

export function checkBoardDeadline(arrivalHour, setupHours, guessHour) {
  const latestHour = arrivalHour - setupHours;
  return {ok: latestHour === guessHour, latestHour};
}

export function checkWarningCard(choiceId) {
  if (choiceId === 'correct') return {ok: true};
  if (choiceId === 'wrongDirection') return {ok: false, hint: 'Baisse means going down. The brook is rising.'};
  if (choiceId === 'wrongTime') return {ok: false, hint: 'Ce soir means this evening. The water reaches Les Saules tomorrow morning.'};
  return {ok: false, hint: 'Choose a card for Léon.'};
}

export function isIslandEggHatched(story) {
  return story?.acts?.VI?.warned === true;
}

// Look at the effective local story. A filtered copy would make a newer
// town plan look like an empty pin and let us write over it.
export function resolveRainScene(story, rawStory = story) {
  const {kind, plan} = storyPlanKind(rawStory);
  const vi = story?.acts?.VI;
  return {
    scene: kind === 'known' ? plan : 'plain',
    canOfferReplacement: kind === 'absent' && vi?.started === true && vi.warned === true && vi.ended !== true,
    unreadableNotice: kind === 'later' || kind === 'malformed',
  };
}

export function seasonCodeForMonth(month) {
  if (!Number.isInteger(month) || month < 0 || month > 11) return null;
  if (month < 2 || month === 11) return 'winter';
  if (month < 5) return 'spring';
  return month < 8 ? 'summer' : 'autumn';
}

export function actSixWorldView(story, rawStory = story, visitMonth = 0) {
  const {act3, act6} = worldStoryView(story, rawStory);
  return {
    ...act6,
    rain: resolveRainScene(story, rawStory),
    routeOffered: act3.offers.includes('route'),
    seasonCode: seasonCodeForMonth(visitMonth),
    hatched: isIslandEggHatched(story),
    pageNeedsRecovery: act6.started && act6.ended && !act6.page,
  };
}
