// A tile is one performed beat in this reading. A rest still takes a place.
export const rest = '(rest)';
export const limit = 8;
export const first = {
  march: ['Duck in a', 'bucket,', 'duck in a', 'hat,'],
  farewell: ['Boots by the', 'doorway,', 'moon on the', 'mat,'],
};
export const march = ['quack went the', 'teapot', 'and that', 'was that.'];
export const quiet = ['quiet, the', 'teapot', 'left where you', 'sat.'];
export const repeat = ['wings up,', 'wings down,', 'wings up,', 'wings down.'];
export const bank = [...new Set([rest, 'splat!', ...march, ...quiet, ...repeat])];

export function rehearsal() {
  const drafts = {march: [...march]};
  let mood = 'march', position = 0, picked = -1;
  const poem = {
    get mood() { return mood; },
    get line() { return drafts[mood]; },
    get picked() { return picked; },
    get position() { return position; },
    get done() { return position === 4 + poem.line.length; },
    step() { if (!poem.done) position++; },
    rewind() { position = 0; },
    switchTo(next) {
      if (next === mood) return;
      drafts[next] ??= [...poem.line];
      mood = next;
      picked = -1;
      position = 0;
    },
    use(line) {
      drafts[mood] = [...line];
      picked = -1;
      position = 0;
    },
    pick(index) { picked = index; },
    edit(action, tile) {
      const line = poem.line;
      if (action !== 'add' && picked < 0) return 'Pick a beat in line two first.';
      if (action === 'add' || action === 'double') {
        if (line.length === limit) return 'All eight places are full. Take a beat out to add another.';
        const at = action === 'add' ? line.length : picked + 1;
        line.splice(at, 0, action === 'add' ? tile : line[picked]);
        picked = at;
      } else if (action === 'remove') {
        line.splice(picked, 1);
        picked = Math.min(picked, line.length - 1);
      } else {
        const to = picked + (action === 'earlier' ? -1 : 1);
        if (to < 0 || to >= line.length) return 'That beat is already at the end on this side.';
        [line[to], line[picked]] = [line[picked], line[to]];
        picked = to;
      }
      position = 0;
    },
  };
  return poem;
}
