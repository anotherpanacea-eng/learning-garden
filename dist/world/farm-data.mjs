import {BUSINESSES, COLOURS, INGREDIENTS, SCHOOLS, SITES, readSave} from './core.mjs';

export const farmVersion = 1;
export const copyFormat = 'learning-garden-world-farm';
const bagIds = Object.keys(INGREDIENTS);
const siteIds = SITES.map(site => site.id);
const schoolIds = SCHOOLS.map(school => school.id);
const businessIds = BUSINESSES.map(business => business.id);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const count = value => Number.isSafeInteger(value) && value >= 0;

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

export function applyRound(previous, round) {
  const places = {...previous.places};
  if (round.repaired && places.barn?.state !== 'mended') {
    places.barn = {...places.barn, version: places.barn?.version ?? 1, state: 'mended'};
  }
  return {...previous,
    bag: {...previous.bag, petal: round.bag.petal + round.pot.petal, acorn: round.bag.acorn + round.pot.acorn},
    picked: [...round.picked], potion: round.potion, places};
}

export function loadRound(round, progress) {
  round.close();
  round.bag = {petal: progress.bag?.petal ?? 0, acorn: progress.bag?.acorn ?? 0};
  round.picked = new Set(progress.picked ?? []);
  round.potion = progress.potion === true;
  round.repaired = progress.places?.barn?.state === 'mended';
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
  return {bag, places, picked: [...new Set(progress.picked ?? [])], potion: progress.potion === true,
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
