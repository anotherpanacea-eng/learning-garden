// Invented distances on the level part of the two runways.
const stops = {
  board: {high: 6, low: 3},
  felt: {high: 4, low: 2},
  rug: {high: 2, low: 1},
  a: {top: 5, middle: 3},
  b: {top: 3, middle: 2},
};

export function slide(mat, mark) {
  return {mat, mark, tile: stops[mat][mark]};
}

export function visit(math) {
  return {
    current: math === 'plan' ? 'close' : 'mats',
    ready: {step: 0},
    mats: {runs: [], mat: 'board', mark: 'high'},
    pip: {runs: [slide('board', 'high'), slide('felt', 'low')], mat: 'felt', mark: 'high'},
    close: {runs: [], mat: 'board', mark: 'high'},
  };
}

export function chooseCase(state, name) {
  state.current = name;
  return state[name];
}

export function atCloseWindow(run) {
  return run.tile === 3;
}

export function fairTest({crate, mark, mat}) {
  return crate && mark && mat;
}
