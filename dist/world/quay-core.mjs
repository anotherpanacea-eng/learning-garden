// Left to right as seen from Léon's boat. Window addresses are relative
// to a sign, in the viewer's frame. They do not use world coordinates.
export const signs = Object.freeze(['loaf', 'flower', 'moon']);
export const gifts = Object.freeze(['pinwheel', 'star', 'flowers']);
export const levels = Object.freeze(['above', 'below']);

// The keepsake can be any posted picture, including one of the player's
// own addresses. Never check it against the current list of requests.
export function readQuay(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const {sign, level, gift} = value;
  if (signs.includes(sign) && levels.includes(level) && gifts.includes(gift)) return {sign, level, gift};
}

export function address(card) {
  if (!card || !signs.includes(card.from) || ![-1, 0, 1].includes(card.across)) return;
  const sign = signs[signs.indexOf(card.from) + card.across];
  return readQuay({sign, level: card.level, gift: card.gift});
}

// Compare the destination, not the first sign read on the card.
export function exampleFor(examples, request) {
  const destination = address(request);
  if (!destination) return;
  return examples.find(card => {
    const other = address(card);
    return other && other.sign !== destination.sign;
  });
}

export function atWindow(wanted, sign, level) {
  if (!readQuay(wanted) || !signs.includes(sign) || !levels.includes(level)) return;
  if (wanted.sign !== sign) return 'pigeon';
  return wanted.level !== level ? 'washing' : 'gift';
}

export function samePicture(a, b) {
  return !!a && !!b && a.sign === b.sign && a.level === b.level && a.gift === b.gift;
}
