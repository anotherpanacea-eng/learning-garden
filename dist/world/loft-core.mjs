import {actTwoChapters} from '../act-two-content.mjs';
import {plans} from './garden-core.mjs';

export function offers(story) {
  if (story?.page !== true) return [];
  return actTwoChapters.filter(key => key === 'garden' ? plans.includes(story.garden) : story[key] === true);
}

export function canCelebrate(story) {
  return story?.celebrated === true || offers(story).length >= 3;
}

// Spec 673. At the interval two late ducks arrive after four cups. Only ducks
// in the audience are guests. Dot, Mira, Pip and the magpie perform and are
// never counted. Ember's card makes one batch for this pair.
export const lateGuests = 2;

// Ember's example on its own tray: an uneven pour, then its correction.
export const lateDemo = [
  {tray: {cloud: 0, star: 0},
    words: 'Ember’s card says one batch for a pair is 100 mL of cloud-water and 150 mL of star-water. Dot starts with two empty jars.'},
  {tray: {cloud: 150, star: 100},
    words: 'Dot pours three scoops of cloud-water and two of star-water. That makes 150 mL and 100 mL. She has swapped them!'},
  {tray: {cloud: 100, star: 150},
    words: 'Dot takes one scoop of cloud-water back and adds one of star-water. 100 mL and 150 mL. One batch, just right for the pair.'},
];

function scoops(name, difference) {
  if (!difference) return name + ' is just right.';
  const n = Math.abs(difference) / 50;
  return name + ' is ' + n + (n === 1 ? ' scoop ' : ' scoops ') + (difference > 0 ? 'over.' : 'short.');
}

// Words for checkTray(tray, lateGuests). A match fills two glasses; it never adds cups.
export function lateReply({cloud, star, matches}) {
  if (matches) return 'Two glasses filled. “Save those two for us!” say the late ducks.';
  return scoops('Cloud-water', cloud) + ' ' + scoops('Star-water', star);
}
