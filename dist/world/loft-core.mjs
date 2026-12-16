import {actTwoChapters} from '../act-two-content.mjs';
import {plans} from './garden-core.mjs';
import {hasPageOneRead} from './first-page-core.mjs';

export function offers(story) {
  if (!hasPageOneRead(story)) return [];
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

// Spec 674. At the interval Pip buys a bun with a dime and the player helps
// him check the change the baker counts out. Pip is the buyer, the baker the
// seller. The rule is the market's own; these are only the props and words.
import {offer} from './orchard-core.mjs';
export const bun = {price: 6, paid: 10};
// Each opening starts one penny short, then just right, then a nickel over.
export const bunDishes = [[1, 1, 1], [1, 1, 1, 1], [5]];
export const bunLimit = 8;

export const bunDemo = [
  {coins: [1, 1, 1], words: 'The baker hands Pip three pennies. Pip starts at 6¢, the price of his bun.'},
  {coins: [1, 1, 1], words: 'He counts on with each penny: seven, eight, nine. Only 9¢, but he paid with a dime, 10¢.'},
  {coins: [1, 1, 1, 1], words: 'The baker drops in one more penny. Ten! Now the change is right.'},
];

const cents = n => n + '¢';
export function bunTotal(coins) {
  const total = coins.reduce((sum, coin) => sum + coin, 0);
  if (!coins.length) return 'The dish is empty.';
  return (coins.length === 1 ? '1 coin, ' : coins.length + ' coins, ') + cents(total) + ' in the dish.';
}

// Words for the current dish, worked out from the rule after any edit.
export function bunReply(coins, item = bun) {
  const {total, difference, result} = offer(item, coins);
  const sum = item.price + total;
  if (result === 'empty') return 'The dish is empty. Pip paid ' + cents(item.paid) + ' and the bun is ' + cents(item.price) + '.';
  if (result === 'exact') return cents(item.price) + ' for the bun and ' + cents(total) + ' back make ' + cents(item.paid) +
    '. Pip thanks the baker and takes his bun.';
  if (result === 'short') return cents(item.price) + ' and ' + cents(total) + ' make only ' + cents(sum) +
    '. Pip needs ' + cents(-difference) + ' more.';
  return cents(item.price) + ' and ' + cents(total) + ' make ' + cents(sum) + '. That’s ' + cents(difference) +
    ' more than Pip paid. The baker has given ' + cents(difference) + ' too much.';
}
