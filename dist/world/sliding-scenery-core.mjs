// Pip's sliding scenery (spec 707). Pure, visit-only state for the Loft fold
// and the mill crate fold. Nothing here is saved. The stopping tiles are an
// invented model that shows only the direction of the effect.

export const mats = {
  board: {name: 'Polished board', texture: 'smooth, straight lines'},
  felt: {name: 'Felt cloth', texture: 'soft, wavy lines'},
  rug: {name: 'Rough rug', texture: 'bumpy dots'},
};
export const marks = {high: 'high mark', low: 'low mark'};
export const tiles = 8;
const table = {
  board: {high: 6, low: 3},
  felt: {high: 4, low: 2},
  rug: {high: 2, low: 1},
};
export const cases = ['ready', 'mats', 'pip', 'close'];
export const windowTile = {mats: 4, close: 3};
export const pipPair = [
  {mat: 'board', mark: 'high', tile: 6},
  {mat: 'felt', mark: 'low', tile: 2},
];

export function stopTile(mat, mark) {
  return table[mat]?.[mark] ?? null;
}

export function firstCase(prefs) {
  return prefs?.math === 'plan' ? 'close' : 'mats';
}

export function startScenery(prefs) {
  return {
    shown: firstCase(prefs),
    ready: {step: 0, nudges: {}, arrow: null, reply: null},
    mats: {predict: null, mat: 'board', runs: [], used: null, reply: null},
    pip: {mat: 'felt', runs: pipPair.map(run => ({...run})), said: null, revealed: false, changed: null, reply: null},
    close: {answer: null, mat: 'board', mark: 'high', runs: [], used: null, reply: null},
    help: {mats: 0, pip: 0, close: 0},
  };
}

// One marker per mat and mark. A repeat run moves its marker to the end.
export function addRun(runs, run) {
  return [...runs.filter(r => r.mat !== run.mat || r.mark !== run.mark), run];
}

export function allMats(runs) {
  return Object.keys(mats).every(mat => runs.some(r => r.mat === mat));
}

export function twoChanges(before, run) {
  return Boolean(before && before.mat !== run.mat && before.mark !== run.mark);
}

export function closeAccepted(run) {
  return run.tile === windowTile.close;
}

export function feltBoth(runs) {
  return ['high', 'low'].every(mark => runs.some(r => r.mat === 'felt' && r.mark === mark));
}

export const nudgeForce = {away: 'push', toward: 'pull'};

function update(state, id, changes) {
  return {...state, [id]: {...state[id], ...changes}};
}

export function act(state, action, value) {
  const s = state;
  if (action === 'show') return cases.includes(value) ? {...s, shown: value} : s;
  if (action === 'help') {
    if (!(value in s.help)) return s;
    return {...s, help: {...s.help, [value]: s.help[value] % 3 + 1}};
  }
  const id = s.shown, c = s[id];
  if (id === 'ready') {
    if (action === 'next') return update(s, id, {step: (c.step + 1) % 4, reply: {code: 'step'}});
    if (action === 'nudge' && value && value.nudge in nudgeForce && ['push', 'pull'].includes(value.force)) {
      const right = nudgeForce[value.nudge] === value.force;
      const nudges = right ? {...c.nudges, [value.nudge]: value.force} : c.nudges;
      return update(s, id, {nudges, reply: {code: right ? 'nudge-right' : 'nudge-wrong', ...value}});
    }
    if (action === 'arrow' && ['along', 'against'].includes(value)) {
      const right = value === 'against';
      return update(s, id, {arrow: right ? value : c.arrow, reply: {code: right ? 'arrow-right' : 'arrow-wrong'}});
    }
    return s;
  }
  if (action === 'mat' && value in mats) return update(s, id, {mat: value});
  if (action === 'release') {
    const mark = id === 'close' ? c.mark : 'high';
    const run = {mat: c.mat, mark, tile: stopTile(c.mat, mark)};
    const before = c.runs.at(-1);
    return update(s, id, {runs: addRun(c.runs, run), reply: {code: 'run', run, before}});
  }
  if (id === 'mats') {
    if (action === 'predict' && !c.runs.length && ['board', 'felt', 'rug', 'unsure'].includes(value)) {
      return update(s, id, {predict: value, reply: {code: 'predict'}});
    }
    if (action === 'use') return update(s, id, {used: c.mat, reply: {code: 'use', mat: c.mat}});
  }
  if (id === 'pip') {
    if (action === 'reply' && ['agree', 'see', 'unfair'].includes(value)) {
      return update(s, id, {said: value, revealed: c.revealed || value !== 'agree', reply: {code: 'reply-' + value}});
    }
    if (action === 'check') return update(s, id, {revealed: true, reply: {code: 'reply-see'}});
    if (action === 'changed' && ['mat', 'mark', 'sled'].includes(value)) {
      return update(s, id, {changed: value, revealed: true, reply: {code: 'changed-' + value}});
    }
  }
  if (id === 'close') {
    if (action === 'mark' && value in marks) return update(s, id, {mark: value});
    if (action === 'answer' && ['yes', 'no', 'unsure'].includes(value)) {
      return update(s, id, {answer: value, reply: {code: 'answer-' + value}});
    }
    if (action === 'use') {
      const used = {mat: c.mat, mark: c.mark, tile: stopTile(c.mat, c.mark)};
      return update(s, id, {used, reply: {code: 'use', ...used}});
    }
  }
  return s;
}

// The mill crate: a fully supplied fair-test problem with two unnamed mats.
export const crateMats = {a: 'Mat A', b: 'Mat B'};
export const chuteMarks = {top: 'top mark', middle: 'middle mark'};
export const flourTile = 3;
const crateTable = {a: {top: 5, middle: 3}, b: {top: 3, middle: 2}};
export const toggleNames = ['crate', 'mark', 'mat'];

export function crateTile(mat, mark) {
  return crateTable[mat]?.[mark] ?? null;
}

export function fairTest(toggles) {
  return toggleNames.every(name => toggles?.[name] === true);
}

export function startCrate() {
  return {toggles: {crate: false, mark: false, mat: false}, mat: 'a', mark: 'top', runs: [], pick: null, reply: null};
}

export function crateKey(run) {
  return [run.mat, run.mark, run.fair, ...run.changed].join(' ');
}

export function crateAct(state, action, value) {
  const s = state;
  if (action === 'toggle' && toggleNames.includes(value)) {
    const toggles = {...s.toggles, [value]: !s.toggles[value]};
    // Keeping the same chute mark means the top mark, where the miller lets go.
    return {...s, toggles, mark: value === 'mark' && toggles.mark ? 'top' : s.mark};
  }
  if (action === 'mat' && value in crateMats) return {...s, mat: value};
  if (action === 'mark' && value in chuteMarks && !s.toggles.mark) return {...s, mark: value};
  if (action === 'release') {
    const fair = fairTest(s.toggles);
    const changed = toggleNames.filter(name => !s.toggles[name]);
    const run = {mat: s.mat, mark: s.mark, tile: crateTile(s.mat, s.mark), fair, changed};
    const runs = [...s.runs.filter(r => crateKey(r) !== crateKey(run)), run];
    return {...s, runs, reply: {code: 'run', run}};
  }
  if (action === 'reason' && ['before', 'farthest', 'rough'].includes(value)) {
    const pick = {mat: s.mat, reason: value, tile: crateTile(s.mat, 'top')};
    const code = value !== 'before' ? 'ask' : pick.tile <= flourTile ? 'fits' : 'past';
    return {...s, pick, reply: {code, ...pick}};
  }
  return s;
}
