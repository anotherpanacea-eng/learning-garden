import {crossing} from './mill-core.mjs';

// Six stops, numbered 0–5. Wind counts gaps from Bobbin towards Bear.
export function trip(at, bear, wind) {
  if (!Number.isInteger(at) || at < 0 || at > 5 ||
      !Number.isInteger(bear) || bear < 0 || bear > 5 || at === bear) return null;
  const direction = bear > at ? 1 : -1;
  const distance = Math.abs(bear - at);
  const limit = direction === 1 ? 5 - at : at;
  if (!Number.isInteger(wind) || wind < 0 || wind > limit) return null;
  const crossed = crossing(distance, wind);
  const result = wind === 0 ? 'sleep' : crossed === 'short' ? 'short' : crossed === 'long' ? 'past' : 'catch';
  return {direction, distance, limit, end: at + direction * wind, result};
}
