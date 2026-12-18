// The last dish travels with Ember. Never pass it to the guest bell.
import {anotherTable, move, scoop, serve} from './supper-core.mjs';

export function offers(order) {
  const next = anotherTable(order);
  return next?.guests === order.guests - 1 ? next : null;
}

export function liftPlate(plates) {
  return plates.length < 2 ? null : {dishes: [...plates], guests: plates.length - 1};
}

export const guests = state => state.dishes.slice(0, state.guests);
export const tray = state => state.dishes[state.guests];
export const total = state => state.dishes.reduce((sum, n) => sum + n, 0);
export const ring = (state, bites) => serve(guests(state), bites);

function update(state, dishes) {
  return dishes === state.dishes ? state : {...state, dishes};
}

export const shift = (state, from, to) => update(state, move(state.dishes, from, to));
export const bake = state => update(state, scoop(state.dishes, state.guests, 1));

export function adjust(state, i, amount) {
  if (!Number.isInteger(i) || i < 0 || i >= state.guests) return state;
  if (amount === -1) return shift(state, i, state.guests);
  if (amount !== 1 && amount !== 2) return state;
  if (tray(state) < amount || state.dishes[i] + amount > 5) return state;
  const first = shift(state, state.guests, i);
  return amount === 2 ? shift(first, state.guests, i) : first;
}

export function fillFromTray(state, bites) {
  while (tray(state)) {
    const i = guests(state).findIndex(n => n < bites);
    if (i < 0) break;
    const after = shift(state, state.guests, i);
    if (after === state) break;
    state = after;
  }
  return state;
}
