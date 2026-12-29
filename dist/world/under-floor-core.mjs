// A different performance can fit the same line. Judge the cited word only.
export const line = ['Scritch', 'Scritch', 'The', 'floorboards', 'tickled', 'Pip’s', 'toes'];
export const actions = ['Giggle and wiggle', 'Freeze', 'Jump back'];
export const changed = 'caught';
export const plain = 'no word here does';
export const source = 'can’t tell';
export const crowded = 'pressed in from every side';
export const revision = 'were squeezed together';

export function cue(word) {
  if (word === 'Scritch') return 'Drummer';
  if (word === 'tickled' || word === changed) return 'Pip';
  return null;
}

export function hint(word, who) {
  if (!word) return 'Pick a word from the line first.';
  const clue = {
    'The': 'Which thing? Read the next word.',
    floorboards: 'Floorboards tells us where.',
    'Pip’s': 'That tells us whose toes.',
    toes: 'Toes tells us which part of Pip.',
    Scritch: 'That’s a sound.',
    tickled: 'That tells us what Pip feels.',
  };
  return clue[word] + (who === 'Drummer' ? ' Which word tells the drummer what to play?' :
    ' Which word tells us what Pip’s feet feel?');
}

// The word to pair with a move is in the printed line, not among the move cards.
export const findWord = 'Now tap a word in the line above, one you can hear or feel.';

export function direct(action, word) {
  if (!word) return findWord;
  if (!cue(word)) return '“' + word + '” doesn’t tell you what Pip hears or feels. Try another word.';
  if (word === 'Scritch') return action + ' at the scritch!';
  return action + (word === 'tickled' ? ' when it tickles!' : ' when your toes get caught!');
}

export function script(volume) {
  return 'Scritch. ' + {louder:'SCRITCH!', same:'Scritch.', softer:'scritch…'}[volume] + ' (' + volume + ')';
}

// The plain line has no feeling word, so the right answer says so.
export function plainReply(answer) {
  return {
    [plain]: '“Stood” tells us what Pip did. “Floorboards” tells us where. Nothing says how his feet felt.',
    Pip: 'Pip is his name. It doesn’t tell us what his feet feel.',
    stood: 'Stood tells us what Pip did, not what his feet feel.',
    floorboards: 'Floorboards tells us where, not what his feet feel.',
  }[answer];
}

// Both phrases at the end of room B show crowding. Every other phrase gets its own reason.
export const roomA = ['The room was quiet.', 'Six chairs', 'stood in a row'];
export const roomB = ['The room was silent.', 'Elbows and hat brims', crowded];
export function roomReply(phrase) {
  const ask = ' Which words show how little space there is?';
  const replies = {
    [crowded]: 'Pressed in from every side. There’s hardly room to move.',
    'Elbows and hat brims': 'Elbows and hat brims. People stand so close that elbows and hats are all you see.',
    'The room was quiet.': 'Quiet tells us how the room sounds.' + ask,
    'The room was silent.': 'Silent tells us how the room sounds.' + ask,
    'Six chairs': '“Six chairs” tells us how many.' + ask,
    'stood in a row': 'A row tells us how the chairs line up. It doesn’t tell us how close they are.' + ask,
  };
  return {text: replies[phrase], crowded: phrase === crowded || phrase === roomB[1]};
}
