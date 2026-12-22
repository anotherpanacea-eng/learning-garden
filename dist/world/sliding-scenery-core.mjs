// Invented distances on the level part of the two runways (707 §3 and §6).
const stops = {
  board: {high: 6, low: 3},
  felt: {high: 4, low: 2},
  rug: {high: 2, low: 1},
  a: {top: 5, middle: 3},
  b: {top: 3, middle: 2},
};

export const windows = {mats: 4, pip: 4, close: 3};
export const flourTile = 4;

export function slide(mat, mark) {
  return {mat, mark, tile: stops[mat][mark]};
}

export function visit(math) {
  return {
    current: math === 'plan' ? 'close' : 'mats',
    ready: {step: 0},
    mats: {runs: [], mat: 'board', mark: 'high'},
    pip: {runs: [slide('board', 'high'), slide('felt', 'low')], mat: 'felt', mark: 'high', revealed: false},
    close: {runs: [], mat: 'board', mark: 'high'},
  };
}

export function chooseCase(state, name) {
  state.current = name;
  return state[name];
}

// Keep one marker per mat and mark. A repeat moves its marker to the end, so
// the last entry is always the most recent run. Returns the run before it.
export function record(runs, run) {
  const previous = runs.at(-1) ?? null;
  const same = runs.findIndex(r => r.mat === run.mat && r.mark === run.mark);
  if (same >= 0) runs.splice(same, 1);
  runs.push(run);
  return previous;
}

export function changedBoth(previous, run) {
  return Boolean(previous) && previous.mat !== run.mat && previous.mark !== run.mark;
}

export function atCloseWindow(run) {
  return run.tile === windows.close;
}

export function beforeFlour(run) {
  return run.tile < flourTile;
}

export function fairTest({crate, mark, mat}) {
  return Boolean(crate && mark && mat);
}

export function crate() {
  return {mat: 'a', mark: 'top', runs: [], same: {crate: false, mark: false, mat: false}};
}

// The miller takes a mat only after fair top-mark runs of both mats and the
// reason that matches them (707 §6). Nothing is given on any other answer.
export function give(runs, mat, reason) {
  const fair = m => runs.some(r => r.mat === m && r.mark === 'top' && r.fair);
  if (!fair('a') || !fair('b')) return 'test first';
  if (reason !== 'before') return 'evidence';
  return mat === 'b' ? 'given' : 'look again';
}
