import {BUSINESSES, COLOURS, INGREDIENTS, SCHOOLS, SITES, valley, brew as prototypeBrew} from './core.mjs';

export const ingredients = Object.freeze(Object.keys(INGREDIENTS));
export const recipes = Object.freeze(Object.fromEntries(SITES.map(({id, recipe}) => [id, recipe])));

export const pickups = Object.freeze([
  ...valley.barn.pickups,
  {id: 'petal-meadow', item: 'petal', x: 648, y: 408},
  {id: 'acorn-meadow', item: 'acorn', x: 744, y: 312},
  ...[
    ['petal', [[888, 312], [1032, 408], [1176, 312], [1320, 408], [1464, 312]]],
    ['acorn', [[648, 312], [792, 408], [984, 312], [1128, 408]]],
    ['mushroom', [[1608, 216], [1704, 216], [1800, 216], [1752, 264], [1848, 216]]],
    ['shell', [[888, 888], [936, 888], [984, 888], [1032, 888], [1080, 888], [1128, 888]]],
  ].flatMap(([item, spots]) => spots.map(([x, y], index) => ({id: `${item}-valley-${index + 1}`, item, x, y}))),
]);

const reserves = {
  petal: {x: 792, y: 312},
  acorn: {x: 504, y: 408},
  mushroom: {x: 1656, y: 264},
  shell: {x: 840, y: 888},
};

export function nextRequest(places) {
  return SITES.find(site => places[site.id]?.state !== 'mended')?.id ?? null;
}

export function brew(items, water, request = 'barn') {
  return prototypeBrew(recipes[request], {items, water});
}

export function availablePickups(round) {
  const spots = pickups.filter(spot => !round.picked.has(spot.id));
  const unfinished = SITES.filter(site => round.places[site.id]?.state !== 'mended' && !(round.potion && round.job === site.id));
  for (const item of ingredients) {
    const needed = unfinished.reduce((total, site) => total + (site.recipe.items[item] ?? 0), 0);
    const held = (round.bag[item] ?? 0) + (round.pot[item] ?? 0);
    const available = spots.filter(spot => spot.item === item).length;
    let shortage = Math.max(0, needed - held - available);
    for (let number = 1; shortage > 0; number++) {
      const id = `${item}-reserve-${number}`;
      if (round.picked.has(id)) continue;
      spots.push({id, item, ...reserves[item]});
      shortage--;
    }
  }
  return spots;
}

function validColour(colour) {
  return Number.isInteger(colour) && colour >= 0 && colour < COLOURS.length;
}

export class CauldronRound {
  bag = {petal: 0, acorn: 0};
  picked = new Set();
  pot = {petal: 0, acorn: 0};
  jug = 0;
  water = 0;
  potion = false;
  job = 'barn';
  places = {};
  school = null;
  broom = false;
  egg = false;
  attemptedWater = null;

  get repaired() { return this.isMended('barn'); }
  get recipe() { return this.job ? recipes[this.job] : null; }
  isMended(id) { return this.places[id]?.state === 'mended'; }

  chooseRequest(id) {
    if (this.potion || this.job === id || !Object.hasOwn(recipes, id) || this.isMended(id)) return false;
    this.close();
    this.job = id;
    return true;
  }

  chooseSchool(id) {
    if (this.school || !SCHOOLS.some(school => school.id === id)) return false;
    this.school = id;
    return true;
  }

  pick(id) {
    if (this.picked.has(id)) return false;
    const spot = pickups.find(pickup => pickup.id === id) ?? availablePickups(this).find(pickup => pickup.id === id);
    if (!spot || (this.bag[spot.item] ?? 0) + (this.pot[spot.item] ?? 0) >= Number.MAX_SAFE_INTEGER) return false;
    this.picked.add(id);
    this.bag[spot.item] = (this.bag[spot.item] ?? 0) + 1;
    return true;
  }

  add(item) {
    if (this.potion || !this.recipe || !ingredients.includes(item) || !this.bag[item]) return false;
    this.attemptedWater = null;
    this.bag[item]--;
    this.pot[item] = (this.pot[item] ?? 0) + 1;
    return true;
  }

  takeOut(item) {
    if (!ingredients.includes(item) || !this.pot[item]) return false;
    this.attemptedWater = null;
    this.pot[item]--;
    this.bag[item] = (this.bag[item] ?? 0) + 1;
    return true;
  }

  fill(units) {
    if (this.potion || !this.recipe || !Number.isInteger(units) || units < 1 || units > this.recipe.jug) return false;
    this.attemptedWater = null;
    this.jug = units;
    return true;
  }

  pour() {
    if (!this.jug) return false;
    this.water += this.jug;
    this.jug = 0;
    return true;
  }

  emptyPot(refund) {
    for (const [item, amount] of Object.entries(this.pot)) {
      if (refund && amount) this.bag[item] = (this.bag[item] ?? 0) + amount;
    }
    this.pot = {petal: 0, acorn: 0};
    this.jug = 0;
    this.water = 0;
  }

  close() {
    this.emptyPot(true);
    this.attemptedWater = null;
  }

  stir() {
    if (this.potion || !this.recipe) return null;
    const result = brew(this.pot, this.water, this.job);
    // Excess is checked first. A short mix can still be finished by adding to it.
    if (result.problem === 'less' || result.problem === 'water-less') return result;
    this.attemptedWater = this.water;
    this.emptyPot(!result.ok);
    this.potion = result.ok;
    return result;
  }

  deliver(id = this.job, colour = 0, business = null) {
    if (!this.potion || !id || id !== this.job || this.isMended(id) || !validColour(colour)) return false;
    const site = SITES.find(place => place.id === id);
    if (!site || (site.kind === 'shop' && !BUSINESSES.some(choice => choice.id === business))) return false;
    this.recordRepair(id, colour, site.kind === 'shop' ? business : null);
    this.potion = false;
    this.job = nextRequest(this.places);
    return true;
  }

  repaint(id, colour, business = null) {
    const site = SITES.find(place => place.id === id);
    if (!site || site.kind === 'boat' || !this.isMended(id) || !validColour(colour)) return false;
    const previous = this.places[id].business;
    const existing = BUSINESSES.some(choice => choice.id === previous);
    const chosen = site.kind === 'shop' && !existing && BUSINESSES.some(choice => choice.id === business)
      ? business : previous ?? null;
    this.recordRepair(id, colour, chosen);
    return true;
  }

  recordRepair(id, colour, business) {
    const earlier = this.places[id];
    this.places[id] = {...earlier, version: earlier?.version ?? 1, state: 'mended', colour, business};
  }

  learnBroom() {
    if (this.broom || nextRequest(this.places)) return false;
    this.broom = true;
    return true;
  }

  discoverEgg() {
    if (this.egg) return false;
    this.egg = true;
    return true;
  }
}

// The guide line's next step, as a code the UI turns into words. `seen` holds
// the places whose request the player has opened during this visit.
export function nextStep(round, seen = new Set()) {
  const job = round.job;
  if (!job) {
    if (!round.broom) return {code: 'coven', target: 'coven'};
    if (!round.egg) return {code: 'egg', target: 'egg'};
    return {code: 'free', target: null};
  }
  if (round.potion) return {code: 'deliver', site: job, target: job};
  if (!seen.has(job)) return {code: job === 'barn' ? 'first-visit' : 'visit', site: job, target: job};
  const missing = Object.entries(recipes[job].items)
    .map(([item, count]) => ({item, count: count - (round.bag[item] ?? 0) - (round.pot[item] ?? 0)}))
    .filter(need => need.count > 0);
  // The arrow goes to the nearest pickup of any missing kind (see guideTarget).
  if (missing.length) return {code: 'gather', site: job, missing, target: 'ingredients'};
  return {code: 'mix', site: job, target: 'cauldron'};
}
