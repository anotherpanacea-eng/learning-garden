// Six supplied stories. The board takes a fictional opening and a day, never a motive.
export const stories = {
  S1: 'Just a bad storm, says miller',
  S2: 'Rain gauge overflowed',
  S3: 'Biggest storm in years',
  W1: 'We made it worse, says librarian',
  W2: 'Old map shows a marsh',
  W3: 'Orchard corner always wet',
};

export function edition(side, day) {
  const front = day === 1 ? ['S1', 'W1'] :
    day === 2 ? ['S1', 'W1', side + '2'] : [side + '1', side + '2', side + '3'];
  return {front, hidden: Object.keys(stories).filter(id => !front.includes(id))};
}

export function twoWeeks(swap) {
  return ['baker', 'keeper'].map(reader => edition(reader === swap ? 'W' : 'S', 5));
}

export const seeds = ['Plain', 'Stripe', 'Star', 'Striped star'];

export function tray(card, stripeFirst) {
  const stripe = card === 'Stripe' || card === 'Striped star';
  const star = card === 'Star' || card === 'Striped star';
  if (stripeFirst && stripe) return 'right';
  return star ? 'left' : stripe ? 'right' : 'middle';
}

export function shelf(slot) {
  return ['Poems', 'Maps'].map(kind => [1, 2, 3].map(n => n === slot ? kind : 'Dragons'));
}

// What a front shows, in the words of the day 3 prediction: both, storm or worse.
export function frontKind(front) {
  const sides = new Set(front.map(id => id[0]));
  return sides.size > 1 ? 'both' : sides.has('S') ? 'storm' : 'worse';
}

// How two day 5 fronts compare, in the words of the paired prediction.
export function compareFronts(pages) {
  const [a, b] = pages.map(page => page.front.join());
  return a === b ? 'same' : 'different';
}
