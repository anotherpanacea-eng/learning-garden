// The story belongs to this farm. Free play and the Library have their own records.
import {plans as gardenPlans} from './garden-core.mjs';
import {readBow} from './bow-core.mjs';
import {readCards} from './clockwork-core.mjs';

export const readings = ['short', 'longer', 'original'];
const neighbours = ['cafe', 'bakery', 'library', 'post', 'gate', 'mill'];
export function readStory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const story = {};
  if (value.parcel === true) story.parcel = true;
  if (Number.isInteger(value.tables) && value.tables > 0 && value.tables <= 6) story.tables = value.tables;
  if (value.page === true) story.page = true;
  if (value.show === true) story.show = true;
  if (value.celebrated === true) story.celebrated = true;
  if (value.birthday === true) story.birthday = true;
  if (value.market === true) story.market = true;
  // Spec 672: this farm has seen Lucie's new Nile label. Not an offer.
  if (value.nile === true) story.nile = true;
  // Spec 678: colour of Pip's tail bow at Bramble's gate. Not an Act II offer.
  const bow = readBow(value.bow);
  if (bow) story.bow = bow;
  // Spec 675: a pinned Bobbin card row (whole-field lenient). Not an Act II offer.
  const cards = readCards(value.cards);
  if (cards) story.cards = cards;
  if (gardenPlans.includes(value.garden)) story.garden = value.garden;
  if (readings.includes(value.reading)) story.reading = value.reading;
  if (Array.isArray(value.asked)) {
    const asked = [...new Set(value.asked.filter(id => neighbours.includes(id)))];
    if (asked.length) story.asked = asked;
  }
  if (Object.keys(story).length) return story;
}

// Return to a kept page directly. No time, repair, or question check.
export function openAt(story) {
  if (story?.page || story?.celebrated) return 'map';
  if (story?.tables === 6) return 'feast';
  if (story?.tables) return 'supper';
  return story?.parcel ? 'drying' : 'storm';
}
