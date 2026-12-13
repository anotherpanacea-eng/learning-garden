// The puppet is halfway from a point light to the screen. A ray through
// its centre continues just as far again. Coordinates are in stage units.
export const stops = [208, 480, 752];
export const lampY = 505;
export const puppet = {x: 480, y: 318};
export const projection = x => ({x: 2 * puppet.x - x, y: 2 * puppet.y - lampY});

export function lampStop(x, y) {
  if (y < 398 || y > 580) return -1;
  return stops.findIndex(spot => Math.abs(spot - x) <= 112);
}

export function cast(hats, lamp, school) {
  const friend = 2 - lamp;
  const previous = hats[friend];
  const next = hats.slice();
  next[friend] = {school, encore: previous?.school === school && !previous.encore};
  return next;
}
