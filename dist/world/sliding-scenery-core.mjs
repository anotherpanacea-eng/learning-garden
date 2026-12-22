// Pure deterministic state and slide tables for Pip's sliding scenery (Loft)
// and Stop the crate (Brook mill). Visit-only: no persistence or DOM access.

export const LOFT_MATS = Object.freeze(['board', 'felt', 'rug']);
export const LOFT_MARKS = Object.freeze(['high', 'low']);
export const LOFT_TILES = 8;

export const MAT_INFO = Object.freeze({
  board: Object.freeze({
    id: 'board',
    name: 'Polished board',
    lower: 'polished board',
    texture: 'smooth, straight lines',
  }),
  felt: Object.freeze({
    id: 'felt',
    name: 'Felt cloth',
    lower: 'felt cloth',
    texture: 'soft, wavy lines',
  }),
  rug: Object.freeze({
    id: 'rug',
    name: 'Rough rug',
    lower: 'rough rug',
    texture: 'bumpy, dotted',
  }),
});

export const LOFT_TABLE = Object.freeze({
  board: Object.freeze({high: 6, low: 3}),
  felt: Object.freeze({high: 4, low: 2}),
  rug: Object.freeze({high: 2, low: 1}),
});

export const WINDOW_TILES = Object.freeze({
  mats: 4,
  pip: 4,
  close: 3,
});

export const CASE_ORDER = Object.freeze(['ready', 'mats', 'pip', 'close']);
export const READING_LEVELS = Object.freeze(['short', 'longer', 'original']);
export const PIP_REPLIES = Object.freeze(['agree', 'see', 'unfair']);
export const PIP_CHANGES = Object.freeze(['mat', 'mark', 'sled']);
export const READY_STEP_COUNT = 3;
export const HELP_STEP_COUNT = 3;

export const PIP_INITIAL_MARKERS = Object.freeze([
  Object.freeze({mat: 'board', mark: 'high', tile: 6, supplied: true}),
  Object.freeze({mat: 'felt', mark: 'low', tile: 2, supplied: true}),
]);

export const MILL_MATS = Object.freeze(['a', 'b']);
export const MILL_MARKS = Object.freeze(['top', 'middle']);
export const MILL_TILES = 6;
export const MILL_MARKER_TILE = 3;
export const MILL_TOGGLES = Object.freeze(['crate', 'mark', 'mat']);
export const MILL_REASONS = Object.freeze(['before', 'farthest', 'rough']);

export const MILL_TABLE = Object.freeze({
  a: Object.freeze({top: 5, middle: 3}),
  b: Object.freeze({top: 3, middle: 2}),
});

export function slideTile(mat, mark) {
  return LOFT_TABLE[mat]?.[mark] ?? null;
}

export function crateTile(mat, mark) {
  return MILL_TABLE[mat]?.[mark] ?? null;
}

export function firstCase(prefs) {
  return prefs?.math === 'plan' ? 'close' : 'mats';
}

export function readingLevel(prefs) {
  return READING_LEVELS.includes(prefs?.reading) ? prefs.reading : 'short';
}

export function isCloseMatch(mat, mark) {
  return slideTile(mat, mark) === WINDOW_TILES.close;
}

export function anyHighStopsAt(tile) {
  return LOFT_MATS.some(mat => slideTile(mat, 'high') === tile);
}

export function changedBoth(markers, mat, mark) {
  if (!markers.length) return false;
  const previous = markers[markers.length - 1];
  return previous.mat !== mat && previous.mark !== mark;
}

export function allThreeMatsRun(markers) {
  return LOFT_MATS.every(mat => markers.some(entry => entry.mat === mat));
}

export function feltTriedBothMarks(markers) {
  return markers.some(entry => entry.mat === 'felt' && entry.mark === 'high') &&
    markers.some(entry => entry.mat === 'felt' && entry.mark === 'low');
}

export function isFairMillTest(toggles) {
  return Boolean(toggles?.crate && toggles?.mark && toggles?.mat);
}

export function unfairMillReasons(toggles) {
  return MILL_TOGGLES.filter(key => !toggles?.[key]);
}

export function millReasonMatches(reason) {
  return reason === 'before';
}

export function millAnswerMatches(mat, reason) {
  return mat === 'b' && reason === 'before';
}

export function createSceneryState(prefs) {
  return {
    activeCase: firstCase(prefs),
    reading: readingLevel(prefs),
    ready: {
      step: 0,
      nudgeAway: null,
      nudgeToward: null,
      frictionArrow: null,
      lastAction: 'init',
    },
    mats: {
      prediction: null,
      selectedMat: 'board',
      markers: [],
      used: null,
      helpStep: 0,
      lastAction: 'init',
    },
    pip: {
      markers: PIP_INITIAL_MARKERS.map(entry => ({...entry})),
      reply: null,
      revealed: false,
      changed: null,
      selectedMat: 'felt',
      reranFeltHigh: false,
      helpStep: 0,
      lastAction: 'init',
    },
    close: {
      answer: null,
      selectedMat: 'board',
      selectedMark: 'high',
      markers: [],
      used: null,
      helpStep: 0,
      lastAction: 'init',
    },
  };
}

export function selectCase(state, caseId) {
  if (!CASE_ORDER.includes(caseId)) return state;
  return {...state, activeCase: caseId};
}

export function setReading(state, level) {
  if (!READING_LEVELS.includes(level)) return state;
  return {...state, reading: level};
}

export function advanceReady(state) {
  const nextStep = state.ready.step < READY_STEP_COUNT ? state.ready.step + 1 : 0;
  return {
    ...state,
    ready: {...state.ready, step: nextStep, lastAction: 'step'},
  };
}

export function answerNudge(state, direction, force) {
  if (force !== 'push' && force !== 'pull') return state;
  if (direction === 'away') {
    return {
      ...state,
      ready: {...state.ready, nudgeAway: force, lastAction: 'nudge-away'},
    };
  }
  if (direction === 'toward') {
    return {
      ...state,
      ready: {...state.ready, nudgeToward: force, lastAction: 'nudge-toward'},
    };
  }
  return state;
}

export function placeFriction(state, arrow) {
  if (arrow !== 'along' && arrow !== 'against') return state;
  return {
    ...state,
    ready: {...state.ready, frictionArrow: arrow, lastAction: 'friction'},
  };
}

export function predictMat(state, choice) {
  if (![...LOFT_MATS, 'unsure'].includes(choice)) return state;
  return {
    ...state,
    mats: {...state.mats, prediction: choice, lastAction: 'predict'},
  };
}

export function chooseMat(state, caseId, mat) {
  if (!LOFT_MATS.includes(mat)) return state;
  if (caseId !== 'mats' && caseId !== 'pip' && caseId !== 'close') return state;
  return {
    ...state,
    [caseId]: {...state[caseId], selectedMat: mat},
  };
}

export function chooseMark(state, mark) {
  if (!LOFT_MARKS.includes(mark)) return state;
  return {
    ...state,
    close: {...state.close, selectedMark: mark},
  };
}

export function releaseSled(state, caseId) {
  if (caseId === 'mats') {
    const mat = state.mats.selectedMat;
    const tile = slideTile(mat, 'high');
    if (tile === null) return state;
    const markers = [...state.mats.markers, {mat, mark: 'high', tile}];
    return {
      ...state,
      mats: {...state.mats, markers, lastAction: 'run'},
    };
  }
  if (caseId === 'pip') {
    const mat = state.pip.selectedMat;
    const tile = slideTile(mat, 'high');
    if (tile === null) return state;
    const markers = [...state.pip.markers, {mat, mark: 'high', tile, supplied: false}];
    return {
      ...state,
      pip: {
        ...state.pip,
        markers,
        reranFeltHigh: state.pip.reranFeltHigh || mat === 'felt',
        lastAction: 'run',
      },
    };
  }
  if (caseId === 'close') {
    const mat = state.close.selectedMat;
    const mark = state.close.selectedMark;
    const tile = slideTile(mat, mark);
    if (tile === null) return state;
    const twoChanges = changedBoth(state.close.markers, mat, mark);
    const markers = [...state.close.markers, {mat, mark, tile, twoChanges}];
    return {
      ...state,
      close: {...state.close, markers, lastAction: 'run'},
    };
  }
  return state;
}

export function useSetting(state, caseId) {
  if (caseId === 'mats') {
    return {
      ...state,
      mats: {
        ...state.mats,
        used: {mat: state.mats.selectedMat, mark: 'high'},
        lastAction: 'use',
      },
    };
  }
  if (caseId === 'close') {
    return {
      ...state,
      close: {
        ...state.close,
        used: {mat: state.close.selectedMat, mark: state.close.selectedMark},
        lastAction: 'use',
      },
    };
  }
  return state;
}

export function replyToPip(state, reply) {
  if (!PIP_REPLIES.includes(reply)) return state;
  const revealed = state.pip.revealed || reply === 'unfair' || reply === 'see';
  return {
    ...state,
    pip: {...state.pip, reply, revealed, lastAction: 'reply'},
  };
}

export function revealPipMarks(state) {
  return {
    ...state,
    pip: {...state.pip, revealed: true, lastAction: 'reveal'},
  };
}

export function pickPipChanged(state, changed) {
  if (!PIP_CHANGES.includes(changed)) return state;
  return {
    ...state,
    pip: {...state.pip, changed, revealed: true, lastAction: 'changed'},
  };
}

export function answerCloseQuestion(state, answer) {
  if (answer !== 'yes' && answer !== 'no' && answer !== 'unsure') return state;
  return {
    ...state,
    close: {...state.close, answer, lastAction: 'answer'},
  };
}

export function advanceHelp(state, caseId) {
  if (caseId !== 'mats' && caseId !== 'pip' && caseId !== 'close') return state;
  const nextStep = (state[caseId].helpStep + 1) % HELP_STEP_COUNT;
  return {
    ...state,
    [caseId]: {...state[caseId], helpStep: nextStep},
  };
}

export function createCrateState(prefs) {
  return {
    reading: readingLevel(prefs),
    toggles: {crate: false, mark: false, mat: false},
    selectedMat: 'a',
    selectedMark: 'top',
    markers: [],
    reason: null,
    lastAction: 'init',
  };
}

export function setCrateReading(state, level) {
  if (!READING_LEVELS.includes(level)) return state;
  return {...state, reading: level};
}

export function toggleCrateCheck(state, key) {
  if (!MILL_TOGGLES.includes(key)) return state;
  return {
    ...state,
    toggles: {...state.toggles, [key]: !state.toggles[key]},
    lastAction: 'toggle',
  };
}

export function chooseCrateMat(state, mat) {
  if (!MILL_MATS.includes(mat)) return state;
  return {...state, selectedMat: mat, lastAction: 'mat'};
}

export function chooseCrateMark(state, mark) {
  if (!MILL_MARKS.includes(mark)) return state;
  return {...state, selectedMark: mark, lastAction: 'mark'};
}

export function releaseCrate(state) {
  const mat = state.selectedMat;
  const mark = state.selectedMark;
  const tile = crateTile(mat, mark);
  if (tile === null) return state;
  const fair = isFairMillTest(state.toggles);
  const changed = unfairMillReasons(state.toggles);
  const markers = [...state.markers, {mat, mark, tile, fair, changed}];
  return {
    ...state,
    markers,
    lastAction: 'run',
  };
}

export function chooseCrateReason(state, reason) {
  if (!MILL_REASONS.includes(reason)) return state;
  return {...state, reason, lastAction: 'reason'};
}
