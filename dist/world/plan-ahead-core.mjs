import {compareTest} from './second-shower-core.mjs';

export const ORDERS = [
  {price: 6, paid: 10, pennies: 3, nickels: 0},
  {price: 8, paid: 20, pennies: 0, nickels: 3},
];

export function change({price, paid}, pennies, nickels) {
  const total = pennies + 5 * nickels;
  return {total, extra: total + price - paid};
}

export const SAILINGS = [
  {goal: 6, costA: 3, loadA: 2, costB: 4, loadB: 3},
  {goal: 5, costA: 2, loadA: 1, costB: 5, loadB: 4},
];

export function trade({goal, costA, loadA, costB, loadB}, a, b) {
  const left = 9 - costA * a - costB * b;
  const bundles = loadA * a + loadB * b;
  return {left, bundles, enough: left >= 0 && bundles >= goal};
}

export function bestReserve(sailing) {
  let best = -1;
  for (let a = 0; a <= 5; a++) {
    for (let b = 0; b <= 5; b++) {
      const {left, enough} = trade(sailing, a, b);
      if (enough) best = Math.max(best, left);
    }
  }
  return best;
}

export function pour(bare, reeds, bareRain = 6, reedsRain = 6) {
  return compareTest({bare: {start: bare, rain: bareRain}, reeds: {start: reeds, rain: reedsRain}});
}

export const FIRST_TIE = Array.from({length: 9}, (_, i) => i).find(i => pour(i, i).tie);

export function trip(second, start, delay) {
  const out = second ? 2 : 3, shore = Number(second) + Number(delay), back = 3;
  const deadline = second ? 15 : 16;
  const home = start + out + shore + back;
  return {out, shore, back, home, slack: deadline - home};
}
