// All phrases start at the left clasp. In particular, ABA and AAB are
// rotations of one another, so the starting position matters.
export const repeats = {
  aba: ['red', 'gold', 'red'],
  aab: ['red', 'red', 'gold'],
  abc: ['red', 'gold', 'blue'],
  spare: ['blue', 'blue', 'red'],
};

export const puzzles = [
  {name: 'Grandmother’s sash', rule: 'aba', gap: 8, choices: ['aab', 'aba', 'abc'], tray: ['red', 'blue', 'gold']},
  {name: 'Pip’s hatband', rule: 'aab', gap: 5, choices: ['abc', 'aba', 'aab'], tray: ['blue', 'gold', 'red']},
  {name: 'Bramble’s belt', rule: 'abc', gap: 2, choices: ['abc', 'aab', 'aba'], tray: ['gold', 'red', 'blue']},
];

export const ford = {name: 'Faded ford ribbon', rule: 'abc', gap: 4,
  choices: ['aba', 'abc', 'aab'], tray: ['blue', 'red', 'gold']};

export function ribbonStrip(puzzle, tile = null) {
  const unit = repeats[puzzle.rule];
  return Array.from({length: 9}, (_, i) => i === puzzle.gap ? tile : unit[i % unit.length]);
}

export function matchRibbon(puzzle, tile, phrase) {
  const unit = repeats[puzzle.rule];
  return {
    tileFits: tile === unit[puzzle.gap % unit.length],
    phraseFits: phrase === puzzle.rule,
    // A whole repeat is available for comparison even on the faded strip.
    compare: puzzle.gap < unit.length ? puzzle.gap + unit.length : puzzle.gap - unit.length,
  };
}
