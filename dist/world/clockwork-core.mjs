import {crossing} from './mill-core.mjs';

export const CARD_CODES = Object.freeze(['forward', 'turn', 'pickup', 'give']);
export const MAX_CARDS = 8;

const validStop = n => Number.isInteger(n) && n >= 0 && n <= 5;

// Six stops, numbered 0–5. Wind counts gaps from Bobbin towards Bear.
export function trip(at, bear, wind) {
  if (!validStop(at) || !validStop(bear) || at === bear) return null;
  const direction = bear > at ? 1 : -1;
  const distance = Math.abs(bear - at);
  const limit = direction === 1 ? 5 - at : at;
  if (!Number.isInteger(wind) || wind < 0 || wind > limit) return null;
  const crossed = crossing(distance, wind);
  const result = wind === 0 ? 'sleep' : crossed === 'short' ? 'short' : crossed === 'long' ? 'past' : 'catch';
  return {direction, distance, limit, end: at + direction * wind, result};
}

function isDenseCardRow(value, minLen, maxLen) {
  if (!Array.isArray(value) || value.length < minLen || value.length > maxLen) return false;
  for (let i = 0; i < value.length; i++) {
    if (!Object.hasOwn(value, i) || !CARD_CODES.includes(value[i])) return false;
  }
  return true;
}

// Spec 675: whole-field lenient read for a pinned card row (1–8 valid codes).
// Never filters or truncates a saved program into a different one.
export function readCards(value) {
  if (!isDenseCardRow(value, 1, MAX_CARDS)) return;
  return [...value];
}

// Spec 675: pure card-row runner on the six-stop rail. Every card runs in order.
export function runCards(round, row) {
  if (!round || typeof round !== 'object' || Array.isArray(round)) return null;
  const {start, facing: initialFacing, parcel: initialParcel, bear} = round;
  if (!validStop(start) || !validStop(bear) || start === bear) return null;
  if (initialFacing !== 1 && initialFacing !== -1) return null;
  if (initialParcel !== 'carried' && (!validStop(initialParcel) || initialParcel === bear)) return null;
  if (!isDenseCardRow(row, 0, MAX_CARDS)) return null;
  if (!row.length) return {steps: [], result: 'sleep'};

  let at = start;
  let facing = initialFacing;
  let carrying = initialParcel === 'carried';
  let parcel = initialParcel;
  let delivered = false;
  const steps = [];

  for (const card of row) {
    let event;
    if (card === 'forward') {
      const next = at + facing;
      if (next >= 0 && next <= 5) {
        at = next;
        event = 'move';
      } else {
        event = 'bump';
      }
    } else if (card === 'turn') {
      facing = -facing;
      event = 'turn';
    } else if (card === 'pickup') {
      if (carrying) {
        event = 'full';
      } else if (typeof parcel === 'number' && parcel === at) {
        carrying = true;
        parcel = 'carried';
        event = 'lift';
      } else {
        event = 'grab-air';
      }
    } else if (card === 'give') {
      if (!carrying) {
        event = 'empty-paws';
      } else if (at === bear) {
        carrying = false;
        parcel = 'bear';
        delivered = true;
        event = 'delivered';
      } else {
        carrying = false;
        parcel = at;
        event = 'put-down';
      }
    }
    steps.push({card, at, facing, carrying, parcel, event});
  }
  return {steps, result: delivered ? 'delivered' : 'waiting'};
}
