import {actTwoChapters} from '../act-two-content.mjs';
import {plans} from './garden-core.mjs';

export function offers(story) {
  if (story?.page !== true) return [];
  return actTwoChapters.filter(key => key === 'garden' ? plans.includes(story.garden) : story[key] === true);
}

export function canCelebrate(story) {
  return story?.celebrated === true || offers(story).length >= 3;
}
