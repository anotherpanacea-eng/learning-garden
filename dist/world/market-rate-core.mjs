// A mat holds only a partial lot. Each complete lot is exchanged at once.
const count = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => count(n) && n > 0;
export const rate = Object.freeze({baskets: 3, bundles: 2});
export const fresh = bank => count(bank) ? {bank, mat: 0, lots: 0} : null;

export function tally(state, price) {
  if (!positive(price?.baskets) || !positive(price.bundles) ||
      !count(state?.bank) || !count(state.mat) || state.mat >= price.baskets || !count(state.lots)) return null;
  const {bank, mat, lots} = state;
  const waiting = bank + mat, baskets = waiting + lots * price.baskets, bundles = lots * price.bundles;
  return count(baskets) && count(bundles) ? {baskets, lots, bundles, waiting} : null;
}

export function place(state, price) {
  if (!tally(state, price) || !state.bank) return null;
  const {bank, mat, lots} = state;
  const next = mat + 1 === price.baskets
    ? {bank: bank - 1, mat: 0, lots: lots + 1}
    : {bank: bank - 1, mat: mat + 1, lots};
  return tally(next, price) ? next : null;
}

export function lift(state, price) {
  if (!tally(state, price) || !state.mat) return null;
  return {...state, bank: state.bank + 1, mat: state.mat - 1};
}

export function pullApart(state, price) {
  if (!tally(state, price) || !state.lots) return null;
  return {...state, bank: state.bank + price.baskets, lots: state.lots - 1};
}

export function bring(state, price, n) {
  const totals = tally(state, price);
  if (!totals || !positive(n) || !count(totals.baskets + n)) return null;
  return {...state, bank: state.bank + n};
}

export function spareOffered(state, price) {
  if (!tally(state, price)) return null;
  return !state.bank && state.lots > 0 && state.mat > 0;
}

export const opening = () => ({day: 'opening', mat: fresh(9), parked: false, answer: null});

// A fresh day is a rehearsal on this mat. Only the handback outlives the panel.
export function choices({day, mat, parked, answer}, pending) {
  const {baskets, waiting} = tally(mat, rate);
  const first = day === 'opening', nine = baskets === 9 && !waiting;
  const trading = !answer && !parked;
  const spare = trading && first && baskets === 10 && waiting === 1 && spareOffered(mat, rate);
  return {
    place: trading && mat.bank > 0, lift: trading && mat.mat > 0, pull: trading && mat.lots > 0,
    supper: first && !answer && mat.bank === 3 && mat.mat === 0 && mat.lots === 2,
    keeper: first && trading && nine, pip: !first && nine,
    later: spare, landing: spare && !pending, orchard: spare && !pending,
    fresh: !first || Boolean(answer),
  };
}

export function move(visit, action, pending) {
  if (choices(visit, pending)[action] !== true) return null;
  switch (action) {
    case 'supper': return {...visit, parked: !visit.parked};
    case 'fresh': return {...opening(), day: 'fresh'};
    case 'landing': case 'orchard': case 'later': return {...visit, answer: action};
    case 'keeper': case 'pip': return {...visit, mat: bring(visit.mat, rate, action === 'pip' ? 3 : 1)};
    case 'place': case 'lift': case 'pull':
      return {...visit, mat: ({place, lift, pull: pullApart})[action](visit.mat, rate)};
    default: return null;
  }
}

export function example() {
  let state = fresh(6);
  while (state.bank) state = place(state, rate);
  return [state, pullApart(state, rate), state];
}
