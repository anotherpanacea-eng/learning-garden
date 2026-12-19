// Invented rules for Pip's two sample strips. Only the four-square gap has data.
export const strips = {
  pine: {cost: 5, holds: 4, name: 'Pine'},
  reed: {cost: 3, holds: 3, name: 'Reed'},
};

export function testLoad(key, span, load) {
  if (span !== 4 || load === 0) return null;
  return load <= strips[key].holds ? 'level' : 'sag';
}

export function fits(key, tokens, load) {
  return strips[key].cost <= tokens && testLoad(key, 4, load) === 'level';
}

// An unused trip carries zero. The same strip stays in place for both crossings.
export function planTrips(first, limit) {
  const second = 4 - first;
  const loads = limit === 1 ? [4] : [first, second];
  return loads.every(n => n === 0 || fits('reed', 3, n));
}
