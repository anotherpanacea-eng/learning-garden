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

// All tied peak visits plus the count of lost notes included in this plan.
// Rail counts are bounded 0..5 (Spec 635), so a lost note can tie 5 or beat any peak below 5.
export function busiestAll(week, plan) {
  const cols = times[plan];
  if (!cols) return null;
  let max = -1, cells = [], lost = 0;
  week.forEach((row, day) => {
    for (const time of cols) {
      const count = row[time];
      if (count === null) { lost++; continue; }
      if (count > max) { max = count; cells = [{day, time}]; }
      else if (count === max) cells.push({day, time});
    }
  });
  return cells.length ? {count: max, cells, lost} : null;
}

export const CLAIM_STEPS = ['spring-morning', 'spring-zero', 'spring-noon', 'autumn-return'];

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_NAMES = ['morning', 'noon', 'teatime'];
const PLAN_NAMES = {morning: 'Mornings', tea: 'Teatimes', both: 'Mornings and teatimes', all: 'All three times'};
const whenText = (d, t) => DAY_NAMES[d] + ' ' + (t === 1 ? 'at ' : '') + TIME_NAMES[t];
const birdText = n => n + (n === 1 ? ' sparrow' : ' sparrows');

// Pure evaluation of a table tap during the optional "Check Dot's claim" challenge.
// Computes actual peaks and labels dynamically for any selected plan; never scores or says "wrong".
export function claimStepResponse(week, plan, step, day, time) {
  const item = sighting(week, plan, day, time);
  const peak = busiestAll(week, plan);
  const at = whenText(day, time);
  const isPeak = Boolean(peak && item.state === 'seen' && item.count === peak.count);
  const peakList = peak ? peak.cells.map(c => whenText(c.day, c.time)).join(' and ') : '';
  if (step === 'spring-morning') {
    if (item.state === 'skipped') return {kind: 'skipped', challenged: false, text: 'We didn’t plan to look then (—). Check the morning column first.'};
    if (item.state === 'lost') return {kind: 'lost', challenged: true, text: 'Missing note — ' + at + ' could have been 0, 2, or up to 5 sparrows. We can’t be sure.'};
    if (item.count === 0) return {kind: 'zero', challenged: false, text: 'Dot looked on ' + at + ' and saw 0 sparrows. A zero is a real check, not a missing note.'};
    if (time !== 0) {
      if (item.count > 2) return {kind: 'other-time', challenged: true, text: at + ' had ' + birdText(item.count) + ' — looking outside mornings finds even more than Thursday morning’s 2.'};
      if (item.count === 2) return {kind: 'other-time', challenged: true, text: at + ' also had 2 sparrows — Thursday morning isn’t the only visit with 2.'};
      return {kind: 'other', challenged: false, text: at + ' had ' + birdText(item.count) + ' — fewer than Thursday morning’s 2. Keep scanning for a tie, a higher count, or a missing note.'};
    }
    if (day === 3) return {kind: 'claim', challenged: false, text: 'Thursday morning has 2. Scan the rest of the morning column — is there another 2, or a missing note?'};
    if (item.count === 2) return {kind: 'tie', challenged: true, text: at + ' also had 2 sparrows — so Thursday wasn’t the only morning.'};
    return {kind: 'other', challenged: false, text: at + ' had ' + birdText(item.count) + '. Keep scanning the morning column for a tie or a missing note.'};
  }
  if (step === 'spring-zero') {
    if (item.state === 'skipped') return {kind: 'skipped', challenged: false, text: 'Skipped on this plan (—). Try switching plans if you want to inspect that hour.'};
    if (item.state === 'lost') return {kind: 'lost', challenged: false, text: at + ' is missing (◩). We don’t know how many sparrows came then.'};
    if (plan !== 'morning' && isPeak) {
      const tieNote = peak.cells.length > 1 ? ' (' + peakList + ' tie for the most seen on ' + PLAN_NAMES[plan] + ')' : ' (the most seen on ' + PLAN_NAMES[plan] + ')';
      return {kind: 'peak', challenged: true, text: at + ' had ' + birdText(item.count) + tieNote + ' — even though Monday morning was 0.'};
    }
    if (item.count === 0) return {kind: 'zero', challenged: false, text: 'Dot looked on ' + at + ' and saw 0 sparrows.'};
    return {kind: 'seen', challenged: false, text: at + ' had ' + birdText(item.count) + '.' + (plan === 'morning' ? '' : ' Is there a busier visit in the table?')};
  }
  if (step === 'spring-noon') {
    if (item.state === 'skipped') return {kind: 'skipped', challenged: false, text: at + ' is marked — (we didn’t plan to look). Switch to All three to check noon.'};
    if (item.state === 'lost') return {kind: 'lost', challenged: false, text: at + ' is still missing (◩), so it could still tie 5.'};
    if (plan === 'all' && isPeak) {
      return {kind: 'peak', challenged: true, text: at + ' had ' + birdText(item.count) + '! A dash (—) meant we hadn’t looked yet, not 0. Wednesday morning is still missing and could tie 5.'};
    }
    if (item.count === 0) return {kind: 'zero', challenged: false, text: at + ' had 0 sparrows — quiet at this hour, not necessarily all day.'};
    return {kind: 'seen', challenged: false, text: at + ' had ' + birdText(item.count) + '.' + (plan === 'all' ? ' Keep scanning for the highest count in the table.' : ' Try All three to see what noon holds.')};
  }
  if (step === 'autumn-return') {
    if (item.state === 'skipped') return {kind: 'skipped', challenged: false, text: at + ' is marked — (not checked on ' + PLAN_NAMES[plan] + ').'};
    if (item.state === 'lost') return {kind: 'lost', challenged: true, text: at + ' is missing (◩) — we don’t know how many came then.'};
    if (plan === 'all' && isPeak) {
      return {kind: 'peak', challenged: true, text: at + ' had ' + birdText(item.count) + ' — the busiest visit on All three, and Tuesday morning is still missing.'};
    }
    if (isPeak) {
      const tie = peak.cells.length > 1 ? ' (' + peakList + ' tie)' : '';
      return {kind: 'plan-peak', challenged: true, text: 'On ' + PLAN_NAMES[plan] + ', ' + birdText(item.count) + ' on ' + at + tie + ' is the most seen.'};
    }
    return {kind: 'seen', challenged: false, text: at + ' had ' + birdText(item.count) + '.'};
  }
  return {kind: 'other', challenged: false, text: ''};
}
