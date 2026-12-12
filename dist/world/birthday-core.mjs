// Volumes in mL. One party tray holds two independent jars.
const capacity = 500;
export const portion = {cloud: 100, star: 150};

export function adjust(tray, kind, delta) {
  const amount = tray[kind] + 50 * delta;
  if (amount < 0 || amount > capacity) return null;
  return {...tray, [kind]: amount};
}

export function addBatch(tray) {
  const cloud = tray.cloud + portion.cloud, star = tray.star + portion.star;
  return cloud <= capacity && star <= capacity ? {cloud, star} : null;
}

export function checkTray(tray, guests) {
  const cloud = tray.cloud - guests / 2 * portion.cloud;
  const star = tray.star - guests / 2 * portion.star;
  return {cloud, star, matches: cloud === 0 && star === 0};
}
