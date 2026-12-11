export const recipe = Object.freeze({petal: 2, acorn: 1, water: 1});
export const ingredients = Object.freeze(['petal', 'acorn']);
export const pickups = Object.freeze([
  {id: 'petal-farm', item: 'petal', x: 312, y: 312},
  {id: 'acorn-path', item: 'acorn', x: 456, y: 408},
  {id: 'petal-path', item: 'petal', x: 552, y: 312},
  {id: 'petal-meadow', item: 'petal', x: 648, y: 408},
  {id: 'acorn-meadow', item: 'acorn', x: 744, y: 312},
]);

export function brew(items, water) {
  if (!items.petal && !items.acorn && !water) return {ok: false, problem: 'empty'};
  if (water > recipe.water) return {ok: false, problem: 'water-more'};
  for (const item of ingredients) {
    if (items[item] > recipe[item]) return {ok: false, problem: 'more', item};
  }
  for (const item of ingredients) {
    if (items[item] < recipe[item]) return {ok: false, problem: 'less', item};
  }
  if (water < recipe.water) return {ok: false, problem: 'water-less'};
  return {ok: true};
}

export class CauldronRound {
  bag = {petal: 0, acorn: 0};
  picked = new Set();
  pot = {petal: 0, acorn: 0};
  jug = 0;
  water = 0;
  potion = false;
  repaired = false;
  attemptedWater = null;

  pick(id) {
    const spot = pickups.find(spot => spot.id === id);
    if (!spot || this.picked.has(id)) return false;
    this.picked.add(id);
    this.bag[spot.item]++;
    return true;
  }

  add(item) {
    if (this.potion || this.repaired || !this.bag[item] || !ingredients.includes(item)) return false;
    this.attemptedWater = null;
    this.bag[item]--;
    this.pot[item]++;
    return true;
  }

  takeOut(item) {
    if (!this.pot[item] || !ingredients.includes(item)) return false;
    this.attemptedWater = null;
    this.pot[item]--;
    this.bag[item]++;
    return true;
  }

  fill(units) {
    if (this.potion || this.repaired || (units !== 1 && units !== 2)) return false;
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
    for (const item of ingredients) {
      if (refund) this.bag[item] += this.pot[item];
      this.pot[item] = 0;
    }
    this.jug = 0;
    this.water = 0;
  }

  close() {
    this.emptyPot(true);
    this.attemptedWater = null;
  }

  stir() {
    if (this.potion || this.repaired) return null;
    const result = brew(this.pot, this.water);
    this.attemptedWater = this.water === recipe.water ? null : this.water;
    this.emptyPot(!result.ok);
    this.potion = result.ok;
    return result;
  }

  deliver() {
    if (!this.potion || this.repaired) return false;
    this.potion = false;
    this.repaired = true;
    return true;
  }
}
