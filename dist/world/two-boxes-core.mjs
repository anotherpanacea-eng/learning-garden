// Bobbin's four paper cards (710 §§3–4). These are invented examples, never player text.
// A null suggestion means the helper let the word through without a beep.
export const cards = {
  bridge: {sign: 'Willow brige', list: 'bridge', guess: 'bridge'},
  apples: {sign: 'Apples from the orchrd', list: 'orchard', guess: 'orchard'},
  hay: {sign: 'Up in the hayloft', list: 'haylofts', guess: null},
  ferry: {sign: 'The ferry leaves from Dot’s landng', list: 'landing', guess: 'planting'},
};

// What could we infer from this card alone, before turning over a strip?
export function identify(card, suggestion) {
  if (card.list === suggestion && card.guess === suggestion) return 'unknown';
  if (card.list === suggestion) return 'list';
  if (card.guess === suggestion) return 'guess';
  return null;
}
