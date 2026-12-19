// Visit-only tests. The pinned row and the farm are never inputs.
import {runCards} from './clockwork-core.mjs';
import {packets, striped, sortPacket} from './seed-owl-core.mjs';

export const doorstep = {start: 0, facing: 1, parcel: 1, bear: 2};
export const original = ['pickup', 'forward', 'forward', 'give'];
export const repaired = ['forward', 'pickup', 'forward', 'give'];
export const demo = {start: 3, facing: 1, parcel: 'carried', bear: 2};
export const demoRow = ['turn', 'forward', 'give'];

export const shifted = {start: 1, facing: 1, parcel: 2, bear: 3};
export function compareRows(parcel) {
  const round = {...shifted, parcel};
  const a = runCards(round, original);
  const b = runCards(round, repaired);
  if (!a || !b) return null;
  return {round, a, b, split: a.result !== b.result};
}

// Both sets include two packets on which the rules agree.
export const tests = {
  colour: [packets[0], packets[3], packets[1]],
  shape: [striped, packets[2], packets[0]],
};

export function compareBeds(packet, feature) {
  const a = sortPacket(packet, feature);
  const b = sortPacket(packet, 'water');
  return {a, b, split: a !== b, plan: packet.bed};
}
