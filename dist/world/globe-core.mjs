// Spec 677 · Dot's globe. Pure geometry and rules, with no screen.
// A view is {spin, tip} in degrees. Spin turns the Earth around the pin (its
// axis). Tip turns the whole globe, pin and all, around the viewer's
// left-right line. Only tipping moves where the pin's ends point.

export const CODES = Object.freeze(['ocean', 'arctic', 'antarctic', 'canopy']);
export const START = Object.freeze({spin: -60, tip: 20});
export const STEP = 30;

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const wrap = d => ((d + 180) % 360 + 360) % 360 - 180;

export function view(spin = START.spin, tip = START.tip) {
  return {spin: wrap(spin), tip: wrap(tip)};
}
export const spin = (v, by) => view(v.spin + by, v.tip);
export const tip = (v, by) => view(v.spin, v.tip + by);

// x to the right, y up, z towards the viewer; unit sphere.
export function project({lat, lon}, v) {
  const p = rad(lat), l = rad(lon - v.spin), t = rad(v.tip);
  const x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
  return {x, y: y * Math.cos(t) - z * Math.sin(t), z: y * Math.sin(t) + z * Math.cos(t)};
}

// The point of the globe drawn at (x, y) on the facing side, or null off the disc.
export function unproject(x, y, v) {
  const r2 = x * x + y * y;
  if (r2 > 1) return null;
  const z = Math.sqrt(1 - r2), t = rad(v.tip);
  const y0 = y * Math.cos(t) + z * Math.sin(t), z0 = -y * Math.sin(t) + z * Math.cos(t);
  return {lat: deg(Math.asin(Math.max(-1, Math.min(1, y0)))), lon: wrap(deg(Math.atan2(x, z0)) + v.spin)};
}

export const poles = v => ({north: project({lat: 90, lon: 0}, v), south: project({lat: -90, lon: 0}, v)});
export const facing = v => unproject(0, 0, v);
export const visible = (point, v) => project(point, v).z > .2;

// Bring a place to the middle of the view. The tip that centres latitude φ is φ.
export const turnTo = ({lat, lon}) => view(lon, lat);

function distance(a, b) {
  const p1 = rad(a.lat), p2 = rad(b.lat), dl = rad(a.lon - b.lon);
  return Math.acos(Math.max(-1, Math.min(1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl))));
}

// One sentence for the live region: which pole or which named area faces the player.
// surface(lat, lon) is what the globe draws there (0 sea, 1 land, 2 ice), the same test as the sea cup.
// A name is used only when it is close and of the same kind; otherwise the cue is just sea, land or ice.
const NAMED = rad(20);
export function describe(v, areas, surface = () => null) {
  const centre = facing(v);
  const {north} = poles(v);
  let where;
  if (centre.lat > 62) where = 'The North Pole faces you.';
  else if (centre.lat < -62) where = 'The South Pole faces you.';
  else {
    const kind = surface(centre.lat, centre.lon);
    const fits = areas.filter(area => kind === null || (kind === 0) === / Ocean$/.test(area.name));
    const near = kind === 2 ? null : fits.reduce((best, area) => !best || distance(area, centre) < distance(best, centre) ? area : best, null);
    where = near && (kind === null || distance(near, centre) < NAMED) ? 'You are looking at ' + near.name + '.'
      : 'You are looking at ' + ['the open ocean', 'land', 'ice'][kind] + '.';
  }
  const up = north.y > .2 ? 'North is up.' : north.y < -.2 ? 'North is down, below the South Pole.' :
    north.z > 0 ? 'The north end of the pin points at you.' : 'The north end of the pin points away.';
  return where + ' ' + up;
}

// Placements are [card, pin] pairs. The same pair is never added twice.
export function place(list, card, pin) {
  return list.some(([c, p]) => c === card && p === pin) ? list : [...list, [card, pin]];
}
export function remove(list, card, pin) {
  return list.filter(([c, p]) => !(c === card && p === pin));
}

export function reply(content, card, pin) {
  return content.replies?.[card]?.[pin] ?? null;
}

// Lenient: a postcard is one of four codes or nothing.
export function readGlobe(value) {
  return CODES.includes(value) ? value : undefined;
}
