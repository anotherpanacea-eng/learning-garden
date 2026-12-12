export const pitches = {red: 392, blue: 523.25, gold: 659.25};
export const colours = ['red', 'blue', 'gold'];

export function repeatPart({part, repeats}) {
  return Array.from({length: repeats * part.length}, (_, i) => part[i % part.length]);
}

export function firstTangle(row, sample) {
  const expected = repeatPart(sample);
  const wrong = expected.findIndex((colour, i) => row[i] !== colour);
  if (wrong !== -1) return wrong;
  return row.length > expected.length ? expected.length : -1;
}

// The saved melody belongs to the gate. It need not match a puzzle.
export function readRibbons(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const {part, repeats} = value;
  if (!Array.isArray(part) || !part.length || part.length > 3 || !Number.isInteger(repeats) ||
      repeats < 1 || repeats * part.length > 9) return;
  for (const colour of part) if (!colours.includes(colour)) return;
  return {part: [...part], repeats};
}
