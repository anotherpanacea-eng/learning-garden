// All orders share one physical scale, even those with different markings.
export const RIM = 12, HEADROOM = 5;

export function height(water) {
  if (!Array.isArray(water)) return null;
  const [parts, whole] = water;
  if (!Number.isInteger(parts) || !Number.isInteger(whole) || parts < 1 || parts > whole) return null;
  const units = RIM * parts / whole;
  return Number.isInteger(units) ? units : null;
}

export function board(orders) {
  const rows = [];
  for (const {site, water, jug} of orders) {
    const units = height(water);
    if (!units || !Number.isInteger(jug) || jug < 1) continue;
    const marks = units * jug / RIM;
    if (Number.isInteger(marks)) rows.push({site, units, marks, jug});
  }
  return rows;
}

export function add(stack, site, slot = stack.length) {
  return stack.length >= 2 || stack.includes(site) || slot !== stack.length ? stack : [...stack, site];
}

export function mode(stack) {
  return ['idle', 'alone', 'pair'][stack.length];
}

export function pour(units) {
  const total = units.reduce((sum, amount) => sum + amount, 0);
  return {total, result: total === RIM ? 'exact' : total < RIM ? 'short' : 'over',
    gap: Math.max(0, RIM - total), spill: Math.max(0, total - RIM)};
}

// Where b ends against a on the shared scale. Only height decides, never the count of marks.
export function compare(a, b) {
  return b.units < a.units ? 'lower' : b.units > a.units ? 'higher' : 'level';
}

export function pairs(rows) {
  return rows.flatMap(({site: a, units}, i) => rows.slice(i + 1).map(row => {
    const {total, result} = pour([units, row.units]);
    return {a, b: row.site, total, result};
  }));
}

const matching = (rows, units) => rows.filter(row => row.units === units).map(row => row.site);

export function alone(rows, site) {
  const gap = RIM - rows.find(row => row.site === site).units;
  return {gap, fillers: matching(rows, gap).filter(id => id !== site)};
}

export function split(rows, edge) {
  return {below: matching(rows, edge), above: matching(rows, RIM - edge)};
}

export function fitsFrame(rows) {
  return pairs(rows).every(({total}) => total <= RIM + HEADROOM);
}

export function readTrip(value, siteIds) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      typeof value.site !== 'string' || !siteIds.includes(value.site) ||
      (value.morning !== undefined && typeof value.morning !== 'boolean')) return;
  return {site: value.site, morning: value.morning === true};
}

// A flask adds room, never changes the whole used to read an order.
export function flaskTrip(order, choice) {
  const part = order.whole / RIM;
  const marks = [height(order.magpie), height(order.baker)];
  const amounts = marks.map(n => n * part);
  const total = amounts[0] + amounts[1];
  const needed = Math.max(0, total - order.whole);
  const room = choice === 'twice' ? null : order.whole + choice - total;
  return {part, marks, amounts, total, needed, room};
}
