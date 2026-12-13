// Snap roundoff at tangencies and shared endpoints, in CSS pixels.
const epsilon = 1e-9;
function clip(distance, size) {
  if (distance <= epsilon) return 0;
  if (distance >= size - epsilon) return size;
  return distance;
}

// Distances start at the whale, including the line to the first touch.
// A visit starts at its near edge going out and its far edge coming back.
export function makeTrail(points, stars, radius) {
  const legs = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const {x, y} = points[i - 1];
    const dx = points[i].x - x, dy = points[i].y - y;
    const size = Math.hypot(dx, dy);
    if (!size) continue;
    legs.push({x, y, ux: dx / size, uy: dy / size, start: length, size});
    length += size;
  }

  const first = points[0], last = points[points.length - 1];
  function at(distance) {
    if (distance <= 0) return {x: first.x, y: first.y};
    if (distance >= length) return {x: last.x, y: last.y};
    let low = 0, high = legs.length;
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      if (legs[mid].start <= distance) low = mid;
      else high = mid;
    }
    const {x, y, ux, uy, start} = legs[low];
    return {x: x + ux * (distance - start), y: y + uy * (distance - start)};
  }

  const visits = [];
  for (const star of stars) {
    const {id} = star;
    if (!length && Math.hypot(first.x - star.x, first.y - star.y) <= radius) {
      visits.push({id, start: 0, end: 0});
    }
    let previous;
    for (const leg of legs) {
      // Project the centre onto the line, then clip the chord to this leg.
      const x = star.x - leg.x, y = star.y - leg.y;
      const across = Math.abs(x * leg.uy - y * leg.ux);
      if (across > radius + epsilon) continue;
      const along = x * leg.ux + y * leg.uy;
      const half = Math.abs(radius - across) <= epsilon ? 0 : Math.sqrt(radius ** 2 - across ** 2);
      if (along + half < -epsilon || along - half > leg.size + epsilon) continue;
      const start = leg.start + clip(along - half, leg.size);
      const end = leg.start + clip(along + half, leg.size);
      if (previous && start <= previous.end + epsilon) {
        previous.end = end;
      } else {
        previous = {id, start, end};
        visits.push(previous);
      }
    }
  }
  visits.sort((a, b) => a.start - b.start);
  return {length, at, visits};
}
