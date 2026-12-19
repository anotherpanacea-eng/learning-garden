import {compareTest} from './second-shower-core.mjs';

export const loads = [
  {aboard: 10, reserve: 3, price: 4, lot: 3, need: 8},
  {aboard: 11, reserve: 2, price: 2, lot: 3, need: 11},
];

export function exchange(load, extra) {
  const {aboard, reserve, price, lot, need} = load;
  const free = aboard - reserve;
  const minimum = Math.max(0, Math.ceil(need / lot) * price - free);
  const lots = Math.floor((free + extra) / price);
  const left = free + extra - lots * price;
  return {lots, left, minimum, bundles: lots * lot};
}

export function experiment({bareStart, bareRain, reedsStart, reedsRain}) {
  const run = compareTest({
    bare: {start: bareStart, rain: bareRain},
    reeds: {start: reedsStart, rain: reedsRain},
  });
  const diff = run.reeds.runoffNew - run.bare.runoffNew;
  return {...run, spill: diff === 0 ? 'same' : diff < 0 ? 'less' : 'more'};
}

export const notes = {
  keeper: {who: 'The orchard keeper', time: 'noon', claim: 'past'},
  dot: {who: 'Dot', time: 'six this evening', claim: 'none'},
};
export const lines = {past: 'Reeds reached past the post', none: 'No reeds reached past the post'};

export function edit(time, source, claim) {
  if (source === 'hold') return 'hold';
  if (notes[source].time !== time) return 'time';
  return notes[source].claim === claim ? 'print' : 'words';
}

// The time of the commotion appears only when the third record arrives.
export const cases = [
  {place: 'pond', cart: 1, bell: 3, rush: 2},
  {place: 'mill', cart: 4, bell: 2, rush: 3},
];
export function sequence(record) {
  const first = record.cart < record.bell ? 'cart' : 'bell';
  return {first, later: first === 'cart' ? 'bell' : 'cart'};
}
