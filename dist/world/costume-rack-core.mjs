// Pairs in each row share a hat (or bun). Photo numbers identify individual
// cards, so stacking two portraits cannot fill two different places.
const hats = ['Cap', 'Crown', 'Top hat'];
const bows = ['Dots', 'Stripes', 'Checks'];
export const jobs = {
  one: {title: 'One hat', rows: hats.slice(0, 1), cols: bows, cards: [2, 0, 1]},
  two: {title: 'Two hats', rows: hats.slice(0, 2), cols: bows, cards: [3, 2, 0, 1, 5, 2]},
  torn: {title: 'Torn bow', rows: hats.slice(0, 2), cols: bows, cards: [4, 0, 2, 3, 1], barred: 5},
  menu: {title: 'Café menu', rows: ['Round', 'Long'], cols: ['Jam', 'Honey', 'Mint'],
    cards: [2, 4, 5, 1, 3], barred: 0},
  mira: {title: 'Mira’s hat', rows: hats, cols: bows, cards: [], supplied: 6},
};

export function layout(job, turned) {
  const pairs = job.rows.flatMap((_, r) => job.cols.map((_, c) => r * job.cols.length + c));
  if (turned) pairs.sort((a, b) => a % job.cols.length - b % job.cols.length);
  return pairs;
}

export function startRack(job) {
  return {filed: [], hand: null, target: null, guess: null, turned: false,
    taken: [], crossed: null, reply: job.supplied ? 'predict' : 'choose'};
}

export function stack(job, state, pair) {
  return state.filed.filter(i => job.cards[i] === pair).map(i => i + 1);
}

export function filled(job, state, pair) {
  return pair < (job.supplied || 0) || state.taken.includes(pair) || stack(job, state, pair).length > 0;
}

export function countRack(job, state) {
  const total = layout(job, false).filter(pair => filled(job, state, pair)).length;
  const complete = state.filed.length === job.cards.length &&
    total + Number(state.crossed !== null) === job.rows.length * job.cols.length;
  return {total, complete};
}

export function move(job, state, action, value) {
  const s = state;
  if (action === 'turn') return {...s, turned: !s.turned};
  if (countRack(job, s).complete) return s;
  if (action === 'guess' && job.supplied && s.guess === null && [1, 2, 3, 6].includes(value)) {
    return {...s, guess: value, reply: 'build'};
  }
  if (action === 'card' && Number.isInteger(value) && job.cards[value] !== undefined && !s.filed.includes(value)) {
    return {...s, hand: value, reply: 'match'};
  }
  if (action === 'place' && layout(job, false).includes(value)) {
    if (s.hand !== null) {
      const wanted = job.cards[s.hand];
      if (wanted !== value) {
        const sameRow = Math.floor(wanted / job.cols.length) === Math.floor(value / job.cols.length);
        return {...s, reply: sameRow ? 'column' : 'row'};
      }
      const filed = [...s.filed, s.hand];
      return {...s, hand: null, filed, reply: filled(job, s, value) ? 'double' : 'filed'};
    }
    if (s.filed.length < job.cards.length) return {...s, reply: 'choose'};
    if (job.supplied && s.guess === null) return s;
    if (filled(job, s, value)) return {...s, target: null, reply: 'occupied', occupied: value};
    if (job.supplied) return {...s, taken: [...s.taken, value], reply: 'building'};
    return {...s, target: value, reply: 'decide'};
  }
  if (s.target !== null) {
    if (action === 'take') return s.target === job.barred
      ? {...s, reply: 'impossible'} : {...s, target: null, taken: [s.target], reply: 'snapped'};
    if (action === 'cross') return s.target === job.barred
      ? {...s, target: null, crossed: s.target, reply: 'struck'} : {...s, reply: 'possible'};
  }
  return s;
}
