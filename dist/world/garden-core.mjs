// Storybook seasons use the same northern calendar as Willowbank in Act II.
export function seasonForMonth(month) {
  if (!Number.isInteger(month) || month < 0 || month > 11) return null;
  if (month < 2 || month === 11) return 'winter';
  if (month < 5) return 'spring';
  if (month < 8) return 'summer';
  return 'autumn';
}

export const plans = ['morning', 'tea', 'both', 'all'];
const times = {morning: [0], tea: [2], both: [0, 2], all: [0, 1, 2]};

// A missing page corner matters only if we planned to look then.
export function sighting(week, plan, day, time) {
  if (!times[plan].includes(time)) return {state: 'skipped', count: null};
  const count = week[day][time];
  return {state: count === null ? 'lost' : 'seen', count};
}

export function busiest(week, plan) {
  let best = null;
  week.forEach((row, day) => {
    for (const time of times[plan]) {
      const count = row[time];
      if (count !== null && (!best || count > best.count)) best = {day, time, count};
    }
  });
  return best;
}
