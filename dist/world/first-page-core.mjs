// The story belongs to this farm. Free play and the Library have their own records.
import {plans as gardenPlans} from './garden-core.mjs';
import {readBow} from './bow-core.mjs';
import {readCards} from './clockwork-core.mjs';
import {readGlobe} from './globe-core.mjs';

export const readings = ['short', 'longer', 'original'];
const neighbours = ['cafe', 'bakery', 'library', 'post', 'gate', 'mill'];

export const ARRIVALS = Object.freeze(['storm', 'mended', 'letter']);
export const INHERITED_READS = Object.freeze(['page1', 'page2', 'letter']);
export const ACT3_CHAPTERS = Object.freeze(['market', 'seeds', 'route', 'letters']);
export const ACT4_CHAPTERS = Object.freeze(['account', 'orchard', 'gazette']);
export const ACT4_PLANS = Object.freeze(['wall', 'sponge', 'some-of-each']);
export const ACT5_PATHS = Object.freeze([
  'night-garden', 'gazette', 'sky-night', 'travelling-show', 'courier-route', 'sponge-again',
]);
export const ACT5_CHANGES = Object.freeze(['changed', 'kept']);
export const ACT5_LIMITS = Object.freeze({
  'night-garden': Object.freeze(['one-hedge', 'fell-asleep', 'smallest-visitors']),
  gazette: Object.freeze(['few-people', 'news-after', 'column-unchecked']),
  'sky-night': Object.freeze(['cloudy', 'one-roof', 'blurry']),
  'travelling-show': Object.freeze(['local-jokes', 'spanish-words', 'one-town']),
  'courier-route': Object.freeze(['one-season', 'goat', 'spring-floods']),
  'sponge-again': Object.freeze(['daytime', 'few-months', 'frogs-hide']),
});
export const ACT6_PLANS = Object.freeze(['full', 'small']);

const PATH_CODE = /^[a-z][a-z0-9-]{0,63}$/;
const plain = value => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

function canonicalList(value, allowed) {
  if (!Array.isArray(value)) return undefined;
  const set = new Set(value.filter(item => allowed.includes(item)));
  const ordered = allowed.filter(item => set.has(item));
  return ordered.length ? ordered : undefined;
}

export function readArrival(value) {
  if (!plain(value) || !ARRIVALS.includes(value.choice)) return undefined;
  const out = {choice: value.choice};
  const pages = canonicalList(value.pages, INHERITED_READS);
  if (pages) out.pages = pages;
  return out;
}

function readActFiveProjects(value, portable) {
  if (!plain(value)) return undefined;
  const projects = {};
  for (const [key, entry] of Object.entries(value)) {
    const validPath = portable ? ACT5_PATHS.includes(key) : PATH_CODE.test(key);
    if (!validPath || !plain(entry)) continue;
    const item = {};
    if (entry.made === true) item.made = true;
    if (portable) {
      if (ACT5_CHANGES.includes(entry.change)) item.change = entry.change;
      if (ACT5_LIMITS[key]?.includes(entry.limit)) item.limit = entry.limit;
    } else {
      if (typeof entry.change === 'string' && PATH_CODE.test(entry.change)) item.change = entry.change;
      if (typeof entry.limit === 'string' && PATH_CODE.test(entry.limit)) item.limit = entry.limit;
    }
    if (Object.keys(item).length) projects[key] = item;
  }
  return Object.keys(projects).length ? projects : undefined;
}

export function readActs(value, {portable = false} = {}) {
  if (!plain(value)) return undefined;
  const acts = {};
  if (plain(value.III)) {
    const src = value.III, act = {};
    if (src.letterOpened === true) act.letterOpened = true;
    if (src.started === true) act.started = true;
    const offers = canonicalList(src.offers, ACT3_CHAPTERS);
    if (offers) act.offers = offers;
    if (src.ended === true) act.ended = true;
    if (src.page === true) act.page = true;
    if (Object.keys(act).length) acts.III = act;
  }
  if (plain(value.IV)) {
    const src = value.IV, act = {};
    if (src.started === true) act.started = true;
    const offers = canonicalList(src.offers, ACT4_CHAPTERS);
    if (offers) act.offers = offers;
    if (ACT4_PLANS.includes(src.plan)) act.plan = src.plan;
    if (src.ended === true) act.ended = true;
    if (src.page === true) act.page = true;
    if (Object.keys(act).length) acts.IV = act;
  }
  if (plain(value.V)) {
    const src = value.V, act = {};
    if (src.started === true) act.started = true;
    if (typeof src.path === 'string' && (portable ? ACT5_PATHS.includes(src.path) : PATH_CODE.test(src.path))) {
      act.path = src.path;
    }
    const projects = readActFiveProjects(src.projects, portable);
    if (projects) act.projects = projects;
    if (typeof src.kept === 'string' && (portable ? ACT5_PATHS.includes(src.kept) : PATH_CODE.test(src.kept))) {
      act.kept = src.kept;
    }
    if (src.ended === true) act.ended = true;
    if (src.page === true) act.page = true;
    if (Object.keys(act).length) acts.V = act;
  }
  if (plain(value.VI)) {
    const src = value.VI, act = {};
    if (src.started === true) act.started = true;
    if (ACT6_PLANS.includes(src.plan)) act.plan = src.plan;
    if (src.warned === true) act.warned = true;
    if (src.journey === true) act.journey = true;
    if (src.ended === true) act.ended = true;
    if (src.page === true) act.page = true;
    if (Object.keys(act).length) acts.VI = act;
  }
  return Object.keys(acts).length ? acts : undefined;
}

export function hasPageOneRead(story) {
  const arrival = story?.arrival;
  return story?.page === true || ((arrival?.choice === 'mended' || arrival?.choice === 'letter')
    && Array.isArray(arrival.pages) && arrival.pages.includes('page1'));
}

export function readStory(value, options = {}) {
  if (!plain(value)) return;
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
  // Spec 677: Dot's postcard from the globe. Not an Act II offer.
  const globe = readGlobe(value.globe);
  if (globe) story.globe = globe;
  if (gardenPlans.includes(value.garden)) story.garden = value.garden;
  if (readings.includes(value.reading)) story.reading = value.reading;
  if (Array.isArray(value.asked)) {
    const asked = [...new Set(value.asked.filter(id => neighbours.includes(id)))];
    if (asked.length) story.asked = asked;
  }
  const arrival = readArrival(value.arrival);
  if (arrival) story.arrival = arrival;
  const acts = readActs(value.acts, options);
  if (acts) story.acts = acts;
  if (Object.keys(story).length) return story;
}

// Return to a kept page directly. No time, repair, or question check.
export function openAt(story) {
  if (story?.page || story?.celebrated || story?.arrival?.choice === 'mended' || story?.arrival?.choice === 'letter') return 'map';
  if (story?.tables === 6) return 'feast';
  if (story?.tables) return 'supper';
  return story?.parcel ? 'drying' : 'storm';
}
