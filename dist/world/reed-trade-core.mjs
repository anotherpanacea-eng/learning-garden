// Practice cargo is separate from the market offer, the spare and the Act V plan.
import {bring, fresh, lift, place, pullApart, rate, tally} from './market-rate-core.mjs';

export function startTrade(sponge) {
  return {order: sponge ? 'sponge' : 'exact', mat: fresh(sponge ? 10 : 12), ready: false};
}

export function receipt({order, mat}) {
  const {baskets, bundles, waiting} = tally(mat, rate);
  return {
    bundles, waiting, used: baskets - mat.bank,
    short: order === 'sponge' && waiting < rate.baskets && bundles < 7,
  };
}

export function trade(state, action) {
  const {order, mat, ready} = state;
  if ((action === 'exact' || action === 'minimum') && order !== 'sponge') {
    return {...state, order: action};
  }
  if (!ready) {
    if (action !== 'try') return null;
    return {...state, ready: true, mat: order === 'sponge' ? mat : fresh(mat.bank - 3)};
  }
  let next = null;
  if (action === 'one') next = place(mat, rate);
  if (action === 'back') next = lift(mat, rate);
  if (action === 'undo') next = pullApart(mat, rate);
  if (action === 'fill' && mat.bank + mat.mat >= rate.baskets) {
    next = mat;
    do { next = place(next, rate); } while (next.mat);
  }
  if (action === 'ask' && receipt(state).short) next = bring(mat, rate, 2);
  return next && {...state, mat: next};
}

// Check what the player actually did, including undoing a trade over the target.
export function response(state, action) {
  const {bundles, short} = receipt(state);
  const {order} = state;
  if (order === 'sponge') {
    if (short) return action === 'reduce' ? 'smaller' : 'short';
    if (action === 'ask') return 'arrived';
    if (action === 'send') return bundles >= 7 ? 'fence' : 'more';
  } else if (action === 'send') {
    if (bundles < 5) return 'more';
    return order === 'minimum' ? 'enough' : 'over';
  } else if (action === 'past') {
    if (bundles >= 5) return order === 'exact' ? 'over' : 'sendNow';
    if (bundles + rate.bundles <= 5) return 'next';
    return order === 'exact' ? 'gap' : 'allowed';
  } else if (order === 'exact' && action === 'undo' && bundles === 4) return 'gap';
  return '';
}
