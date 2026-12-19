// The same three pushes as the regatta. Only the selection of a tile is random.
export const starter = Object.freeze([1, 2, 2, 3]);

export function swap(slot, wind) {
  return starter.map((value, index) => slot === index ? wind : value);
}

export function tally(tiles) {
  const counts = {duck: 0, tie: 0, boat: 0};
  for (const wind of tiles) {
    if (wind === 1) counts.duck++;
    if (wind === 2) counts.tie++;
    if (wind === 3) counts.boat++;
  }
  return counts;
}

// A bag's latest four races and totals are enough, however long the visit.
export function draw(bag, record, number, random = Math.random) {
  const latest = Array.from({length: number}, () => bag[Math.floor(random() * bag.length)]);
  const {duck, tie, boat} = tally(latest);
  return {
    duck: record.duck + duck, tie: record.tie + tie, boat: record.boat + boat,
    recent: [...record.recent, ...latest].slice(-4),
  };
}
