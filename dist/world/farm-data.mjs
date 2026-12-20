import {BUSINESSES, COLOURS, INGREDIENTS, SCHOOLS, SITES, readSave} from './core.mjs';
import {nextRequest} from './cauldron-core.mjs';
import {readTrip} from './jug-core.mjs';
import {readBridge} from './mill-core.mjs';
import {readSupper} from './supper-core.mjs';
import {readRibbons} from './ribbon-core.mjs';
import {readings, readStory} from './first-page-core.mjs';
import {mergeStory} from './story-layer-core.mjs';
import {readBookmark} from './archive-core.mjs';
import {readQuay} from './quay-core.mjs';
import {readMail, readMarsh} from './reed-core.mjs';
import {readDay} from './valley-core.mjs';

export const farmVersion = 1;
export const copyFormat = 'learning-garden-world-farm';
const bagIds = Object.keys(INGREDIENTS);
const siteIds = SITES.map(site => site.id);
const schoolIds = SCHOOLS.map(school => school.id);
const businessIds = BUSINESSES.map(business => business.id);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const count = value => Number.isSafeInteger(value) && value >= 0;

const mathChoices = ['pictures', 'work', 'plan'];

// Defaults are presentation only. Keep absent and unfamiliar values intact on disk.
export function playPreferences(source) {
  const reading = source.story?.reading;
  return {
    math: mathChoices.includes(source.mathChoice) ? source.mathChoice : 'pictures',
    reading: readings.includes(reading) ? reading : 'short',
  };
}

export function emptyProgress() {
  return {bag: {}, picked: [], potion: false, places: {}};
}

export function readableProgress(value) {
  if (!object(value)) return false;
  const {bag, picked, potion, places} = value;
  if (bag !== undefined && (!object(bag) || bagIds.some(id => Object.hasOwn(bag, id) && !count(bag[id])))) return false;
  if (picked !== undefined && (!Array.isArray(picked) || picked.some(id => typeof id !== 'string'))) return false;
  if (potion !== undefined && typeof potion !== 'boolean') return false;
  if (places !== undefined && !object(places)) return false;
  const barn = places?.barn;
  if (barn !== undefined && (!object(barn) || typeof barn.state !== 'string')) return false;
  return true;
}

export function readableFarm(farm) {
  return object(farm) && typeof farm.id === 'string' && typeof farm.picture === 'string' &&
    count(Number(farm.picture)) && String(Number(farm.picture)) === farm.picture &&
    farm.version === farmVersion && count(farm.revision) && readableProgress(farm.progress);
}

// These voluntary objects are keepsakes, never scores or saved answers.
function readWorldMarks(raw) {
  if (!object(raw)) return;
  const marks = {};
  if (Object.hasOwn(raw, 'windowRule') && raw.windowRule === true) marks.windowRule = true;
  if (Object.hasOwn(raw, 'boxPatternRule') && raw.boxPatternRule === true) marks.boxPatternRule = true;
  if (Object.hasOwn(raw, 'windBag') && (raw.windBag === 'puff' || raw.windBag === 'gust')) marks.windBag = raw.windBag;
  return Object.keys(marks).length ? marks : undefined;
}

export function applyRound(previous, round) {
  // The loaded round owns our three keys. Merging the old pennant back in
  // would undo a child's decision to take it home. Leave future marks alone.
  const {worldMarks, ...rest} = previous;
  const marks = object(worldMarks) ? {...worldMarks} : {};
  delete marks.windowRule;
  delete marks.boxPatternRule;
  delete marks.windBag;
  Object.assign(marks, readWorldMarks(round.worldMarks));
  const bag = {...previous.bag};
  for (const id of bagIds) {
    if (id in round.bag || id in round.pot) bag[id] = (round.bag[id] ?? 0) + (round.pot[id] ?? 0);
  }
  // An offline build may know only part of a later farm's story. Merge only
  // explicitly written story keys/children locally; portableProgress exports known codes only.
  const story = round.story ? mergeStory(previous.story, round.story) : previous.story;
  return {...rest, ...(round.day && {day: round.day}), ...(round.bridge && {bridge: round.bridge}),
    ...(Object.keys(marks).length && {worldMarks: marks}),
    ...(mathChoices.includes(round.mathChoice) && {mathChoice: round.mathChoice}),
    ...(round.trip && {trip: round.trip}),
    ...(round.supper && {supper: round.supper}), ...(round.ribbons && {ribbons: round.ribbons}),
    ...(round.marsh && {marsh: round.marsh}), ...(round.mail && {mail: round.mail}),
    ...(round.quay && {quay: round.quay}), ...(round.bookmark && {bookmark: round.bookmark}),
    ...(story !== undefined && {story}),
    bag, picked: [...round.picked], potion: round.potion, places: {...previous.places, ...round.places},
    job: round.job, school: round.school ?? previous.school ?? null, broom: round.broom, egg: round.egg};
}

export function loadRound(round, progress) {
  round.spareVisit = undefined;
  round.close();
  round.mathChoice = mathChoices.includes(progress.mathChoice) ? progress.mathChoice : undefined;
  round.worldMarks = readWorldMarks(progress.worldMarks);
  round.trip = readTrip(progress.trip, siteIds);
  round.day = readDay(progress.day);
  round.bridge = readBridge(progress.bridge);
  round.supper = readSupper(progress.supper);
  round.ribbons = readRibbons(progress.ribbons);
  round.marsh = readMarsh(progress.marsh);
  round.mail = readMail(progress.mail);
  round.storyRaw = progress.story === undefined ? undefined : structuredClone(progress.story);
  round.story = readStory(progress.story);
  round.bookmark = readBookmark(progress.bookmark);
  round.quay = readQuay(progress.quay);
  round.bag = {petal: 0, acorn: 0};
  for (const id of bagIds) if (count(progress.bag?.[id])) round.bag[id] = progress.bag[id];
  round.picked = new Set(progress.picked ?? []);
  round.potion = progress.potion === true;
  round.places = {...progress.places};
  round.school = schoolIds.includes(progress.school) ? progress.school : null;
  round.broom = progress.broom === true;
  round.egg = progress.egg === true;
  round.job = siteIds.includes(progress.job) && !round.isMended(progress.job)
    ? progress.job : nextRequest(round.places);
}

export function previewLegacy(raw) {
  if (raw === null) return {status: 'missing'};
  let parsed;
  try { parsed = JSON.parse(raw); } catch { return {status: 'damaged'}; }
  if (!object(parsed)) return {status: 'damaged'};
  const town = readSave(raw);
  const places = Object.fromEntries(Object.entries(town.repaired).map(([id, repair]) =>
    [id, {version: 1, state: 'mended', ...repair}]));
  return {status: 'ready', progress: {...emptyProgress(), bag: town.bag, places, potion: town.potion,
    school: town.school, broom: town.broom, egg: town.egg, job: town.job}};
}

function portableProgress(progress) {
  const bag = Object.fromEntries(bagIds.filter(id => count(progress.bag?.[id])).map(id => [id, progress.bag[id]]));
  const places = {};
  for (const id of siteIds) {
    const place = progress.places?.[id];
    if (place?.state !== 'mended') continue;
    const repair = {version: 1, state: 'mended'};
    if (count(place.colour) && place.colour < COLOURS.length) repair.colour = place.colour;
    if (businessIds.includes(place.business)) repair.business = place.business;
    places[id] = repair;
  }
  const worldMarks = readWorldMarks(progress.worldMarks);
  const trip = readTrip(progress.trip, siteIds);
  const bridge = readBridge(progress.bridge);
  const supper = readSupper(progress.supper), ribbons = readRibbons(progress.ribbons);
  const story = readStory(progress.story, {portable: true});
  const bookmark = readBookmark(progress.bookmark);
  const quay = readQuay(progress.quay);
  const marsh = readMarsh(progress.marsh), mail = readMail(progress.mail);
  return {day: readDay(progress.day), ...(bridge && {bridge}), ...(supper && {supper}), ...(ribbons && {ribbons}),
    ...(marsh && {marsh}), ...(mail && {mail}), ...(quay && {quay}), ...(bookmark && {bookmark}),
    ...(mathChoices.includes(progress.mathChoice) && {mathChoice: progress.mathChoice}),
    ...(story && {story}), ...(trip && {trip}), ...(worldMarks && {worldMarks}),
    bag, places, picked: [...new Set(progress.picked ?? [])], potion: progress.potion === true,
    school: schoolIds.includes(progress.school) ? progress.school : null,
    job: siteIds.includes(progress.job) ? progress.job : null,
    broom: progress.broom === true, egg: progress.egg === true};
}

export function makeCopy(progress) {
  return JSON.stringify({format: copyFormat, version: farmVersion, progress: portableProgress(progress)}, null, 2);
}

export function previewCopy(text) {
  let data;
  try { data = JSON.parse(text); } catch { return {status: 'damaged'}; }
  if (!object(data) || data.format !== copyFormat) return {status: 'damaged'};
  if (data.version !== farmVersion) return {status: 'unsupported'};
  if (!readableProgress(data.progress)) return {status: 'damaged'};
  return {status: 'ready', progress: portableProgress(data.progress)};
}

const ARRIVAL_LABELS = {
  storm: 'began with the storm',
  mended: 'arrived after the mending',
  letter: 'arrived with the letter from upstream',
};

export function formatProgressPreview(progress) {
  const places = Object.values(progress?.places ?? {}).filter(place => place?.state === 'mended').length;
  const plants = Object.values(progress?.bag ?? {}).reduce((total, count) => total + count, 0);
  const day = progress?.day?.phase === 'paper' ? ' · Morning in Willowbank' : progress?.day ? ' · Willowbank day in progress' : '';
  const story = readStory(progress?.story);
  const actSummaries = [];
  for (const act of ['III', 'IV', 'V', 'VI']) {
    const state = story?.acts?.[act];
    if (state?.ended) actSummaries.push(`Act ${act} finished`);
    else if (state?.started) actSummaries.push(`Act ${act} started`);
    else if (state && Object.keys(state).length > 0) actSummaries.push(`Act ${act} notes`);
  }
  const marks = readWorldMarks(progress?.worldMarks);
  const objects = [
    marks?.windowRule && 'a rule for the owl',
    marks?.boxPatternRule && 'a ribbon pattern card',
    marks?.windBag && (marks.windBag === 'puff' ? 'a Puff pennant' : 'a Gust pennant'),
    readTrip(progress?.trip, siteIds) && 'a water trip with Pip',
    progress?.bridge && 'a bridge at the mill',
    progress?.supper && 'a table at the café',
    progress?.ribbons && 'ribbons at the gate',
    story?.page ? 'the old map' : story?.parcel && 'Pip’s parcel',
    story?.arrival?.choice && ARRIVAL_LABELS[story.arrival.choice],
    story?.nile && 'Lucie’s Nile label',
    story?.cards && 'Bobbin’s pinned cards',
    story?.bow && 'Pip’s bow',
    story?.globe && 'a postcard for Dot',
    story?.market && 'a market idea',
    story?.garden && 'a garden plan',
    story?.birthday && 'a birthday tray idea',
    story?.tables && story.tables + ' of 6 supper tables',
    ...actSummaries,
    progress?.bookmark && 'a bookmark in Paris',
    progress?.quay && 'a picture in Les Saules',
    progress?.marsh && 'the frog’s hat',
    progress?.mail?.carried && 'a parcel for Dot',
    progress?.mail?.delivered && 'a parcel delivered',
  ].filter(Boolean);
  if (!objects.length && !day && !places && !plants && !progress?.potion && !progress?.school && !progress?.broom && !progress?.egg) {
    return 'No progress in this town.';
  }
  const work = `${places} repaired ${places === 1 ? 'place' : 'places'} · ${plants} ${plants === 1 ? 'ingredient' : 'ingredients'}${progress?.potion ? ' · a potion' : ''}${day}`;
  return [work, ...objects].join(' · ');
}
