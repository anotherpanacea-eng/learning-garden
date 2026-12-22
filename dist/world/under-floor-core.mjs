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

export function direct(action, word) {
  if (!cue(word)) return 'Which word can you hear or feel?';
  if (word === 'Scritch') return action + ' at the scritch!';
  return action + (word === 'tickled' ? ' when it tickles!' : ' when your toes get caught!');
}

export function script(volume) {
  return 'Scritch. ' + {louder:'SCRITCH!', same:'Scritch.', softer:'scritch…'}[volume] + ' (' + volume + ')';
}
