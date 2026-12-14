// Isolated prototype: A sign you can hear at Bramble's gate (I2-kinds-of-play.md).
// Renderer-free rule module importing only dist/world/ribbon-core.mjs.
// Changes no runtime files, DOM, or saved farm state.

import {colours, pitches, readRibbons, repeatPart} from '../../../../dist/world/ribbon-core.mjs';

export const DEFAULT_BORDER_CONTENT = Object.freeze({
  borrowedTune: Object.freeze({part: Object.freeze(['red', 'red', 'blue']), repeats: 2}),
  demoTune: Object.freeze({part: Object.freeze(['blue', 'gold']), repeats: 2}),
  colourNames: Object.freeze({red: 'red', blue: 'blue', gold: 'gold'}),
  shapeKey: Object.freeze({red: 'circle', blue: 'triangle', gold: 'diamond'}),
  gapIndex: null, // null => default to the last tile of the final copy
});

const FOCUS_ORDER = Object.freeze([
  'frame-1',
  'frame-2',
  'frame-3',
  'slide-prev',
  'slide-next',
  'check-frame',
  'stamp-red',
  'stamp-blue',
  'stamp-gold',
  'clear-stamp',
  'check-sign',
  'switch-mode',
  'demo',
  'demo-step',
  'exit-demo',
  'fresh',
  'close',
]);

/**
 * Compute the true shortest exact repeating unit (primitive period) of `strip`.
 * Example: ['red','red','red','red','red','red'] -> {part: ['red'], repeats: 6}
 * Example: ['red','red','blue','red','red','blue'] -> {part: ['red','red','blue'], repeats: 2}
 */
export function primitiveUnit(strip) {
  const n = strip.length;
  if (!n) return {part: [], repeats: 0};
  for (let p = 1; p <= n; p++) {
    if (n % p !== 0) continue;
    let matches = true;
    for (let i = 0; i < n; i++) {
      if (strip[i] !== strip[i % p]) {
        matches = false;
        break;
      }
    }
    if (matches) return {part: strip.slice(0, p), repeats: n / p};
  }
  return {part: [...strip], repeats: 1};
}

/**
 * Evaluate a candidate frame length against `strip`.
 * Distinguishes:
 * - 'shortest-match': exact repeating unit and smallest possible
 * - 'repeats-but-not-shortest': tiles the strip, but a smaller unit exists (e.g. len 3 on AAA x 2)
 * - 'mismatch': fails at an explicit firstMismatchIndex (e.g. len 2 [R,R] on R R B R R B fails at index 2)
 * - 'uneven-length': frame does not divide strip length (reports mismatch or overhanging tail)
 */
export function evaluateFrame(strip, frameLength) {
  const n = strip.length;
  if (!Number.isInteger(frameLength) || frameLength < 1 || frameLength > n) {
    return {status: 'invalid', frameLength, unit: [], firstMismatchIndex: -1};
  }
  const unit = strip.slice(0, frameLength);
  let firstMismatchIndex = -1;
  for (let i = frameLength; i < n; i++) {
    if (strip[i] !== unit[i % frameLength]) {
      firstMismatchIndex = i;
      break;
    }
  }
  if (firstMismatchIndex !== -1) {
    return {
      status: 'mismatch',
      frameLength,
      unit,
      firstMismatchIndex,
      expectedAtMismatch: unit[firstMismatchIndex % frameLength],
      actualAtMismatch: strip[firstMismatchIndex],
    };
  }
  if (n % frameLength !== 0) {
    return {
      status: 'uneven-length',
      frameLength,
      unit,
      firstMismatchIndex: -1,
      remainder: n % frameLength,
    };
  }
  const minimal = primitiveUnit(strip);
  if (frameLength > minimal.part.length) {
    return {
      status: 'repeats-but-not-shortest',
      frameLength,
      unit,
      minimalLength: minimal.part.length,
      repeats: n / frameLength,
      firstMismatchIndex: -1,
    };
  }
  return {
    status: 'shortest-match',
    frameLength,
    unit,
    minimalLength: minimal.part.length,
    repeats: n / frameLength,
    firstMismatchIndex: -1,
  };
}

/**
 * Prepare a border working copy from a saved farm tune (or null for visitors).
 * Legacy `repeats: 1` non-repeating saves are doubled in the working copy so
 * the border actually repeats (leaving the caller's saved tune untouched).
 */
export function prepareBorderStrip(savedRibbons, fallbackTune = DEFAULT_BORDER_CONTENT.borrowedTune) {
  const validated = readRibbons(savedRibbons);
  const usingBorrowed = !validated;
  const sourceTune = validated
    ? {part: [...validated.part], repeats: validated.repeats}
    : {part: [...fallbackTune.part], repeats: fallbackTune.repeats};
  const rawStrip = repeatPart(sourceTune);
  const rawPrimitive = primitiveUnit(rawStrip);
  const doubledForBorder = rawPrimitive.repeats < 2;
  const borderStrip = doubledForBorder ? [...rawStrip, ...rawStrip] : rawStrip;
  const primitive = primitiveUnit(borderStrip);
  return {
    usingBorrowed,
    sourceTune,
    doubledForBorder,
    savedPartWasNonPrimitive: rawPrimitive.part.length !== sourceTune.part.length,
    borderStrip,
    primitive,
  };
}

function normalizeContent(overrides) {
  if (!overrides || typeof overrides !== 'object') return DEFAULT_BORDER_CONTENT;
  const borrowed = readRibbons(overrides.borrowedTune) ?? DEFAULT_BORDER_CONTENT.borrowedTune;
  const demo = readRibbons(overrides.demoTune) ?? DEFAULT_BORDER_CONTENT.demoTune;
  return {
    borrowedTune: {part: [...borrowed.part], repeats: borrowed.repeats},
    demoTune: {part: [...demo.part], repeats: demo.repeats},
    colourNames: {...DEFAULT_BORDER_CONTENT.colourNames, ...(overrides.colourNames || {})},
    shapeKey: {...DEFAULT_BORDER_CONTENT.shapeKey, ...(overrides.shapeKey || {})},
    gapIndex: Number.isInteger(overrides.gapIndex) ? overrides.gapIndex : null,
  };
}

function tileCue(colour, content) {
  if (!colour) return {colour: null, label: 'empty', shape: 'blank', pitch: null};
  return {
    colour,
    label: content.colourNames[colour] ?? colour,
    shape: content.shapeKey[colour] ?? colour,
    pitch: pitches[colour],
  };
}

function pickValidFocus(preferred, enabled) {
  if (preferred && enabled.has(preferred)) return preferred;
  const idx = FOCUS_ORDER.indexOf(preferred);
  if (idx >= 0) {
    for (let offset = 1; offset < FOCUS_ORDER.length; offset++) {
      const right = FOCUS_ORDER[idx + offset];
      if (right && enabled.has(right)) return right;
      const left = FOCUS_ORDER[idx - offset];
      if (left && enabled.has(left)) return left;
    }
  }
  for (const id of FOCUS_ORDER) if (enabled.has(id)) return id;
  return 'close';
}

/**
 * Create a standalone, renderer-free "A sign you can hear" visit at Bramble's gate.
 * Supports two modes:
 * - 'discover': find the shortest repeating unit and slide a frame across copies.
 * - 'repair': return visit with a silent shape-keyed sign missing one pinched tile.
 * @param {{savedRibbons?: unknown, mode?: 'discover'|'repair', content?: Partial<typeof DEFAULT_BORDER_CONTENT>, silent?: boolean}} [options]
 */
export function createBorderRepairVisit(options = {}) {
  const content = normalizeContent(options.content);
  const prepared = prepareBorderStrip(options.savedRibbons, content.borrowedTune);
  const borderStrip = Object.freeze(prepared.borderStrip);
  const maxFrame = Math.min(3, Math.floor(borderStrip.length / 2));
  const defaultGap = borderStrip.length - 1;
  const gapIndex = content.gapIndex !== null && content.gapIndex >= 0 && content.gapIndex < borderStrip.length
    ? content.gapIndex
    : defaultGap;

  let closed = false;
  let mode = options.mode === 'repair' ? 'repair' : 'discover';
  let frameLength = Math.min(2, maxFrame);
  let frameCopy = 0;
  let lastEvaluation = null;
  let stampedColour = null;
  let repairStatus = 'empty';
  let demo = null; // null = inactive; {step, strip, frameLength, copyIndex, savedFocus}
  let focus = mode === 'repair' ? 'stamp-red' : 'frame-' + frameLength;
  let lastEvent = prepared.usingBorrowed ? 'borrowed-strip' : 'loaded-farm-strip';
  const silent = Boolean(options.silent);

  function maxCopyIndex() {
    return Math.max(0, Math.ceil(borderStrip.length / frameLength) - 1);
  }

  function enabledControls() {
    if (closed) return new Set();
    if (demo) {
      const set = new Set(['exit-demo', 'close']);
      if (demo.step < 2) set.add('demo-step');
      return set;
    }
    const set = new Set(['switch-mode', 'demo', 'fresh', 'close']);
    if (mode === 'discover') {
      for (let len = 1; len <= maxFrame; len++) set.add('frame-' + len);
      if (frameCopy > 0) set.add('slide-prev');
      if (frameCopy < maxCopyIndex()) set.add('slide-next');
      set.add('check-frame');
    } else {
      for (const c of colours) set.add('stamp-' + c);
      if (stampedColour !== null) set.add('clear-stamp');
      set.add('check-sign');
    }
    return set;
  }

  function syncFocus(preferred) {
    if (closed) {
      focus = null;
      return;
    }
    focus = pickValidFocus(preferred ?? focus, enabledControls());
  }

  function demoSnapshot() {
    if (!demo) return null;
    const start = demo.copyIndex * demo.frameLength;
    const codes = ['demo-frame-first-copy', 'demo-frame-second-copy', 'demo-done'];
    return {
      step: demo.step,
      totalSteps: 2,
      code: codes[demo.step],
      strip: [...demo.strip],
      cues: demo.strip.map(c => tileCue(c, content)),
      frameLength: demo.frameLength,
      copyIndex: demo.copyIndex,
      windowIndices: Array.from({length: demo.frameLength}, (_, i) => start + i),
      done: demo.step >= 2,
    };
  }

  function signTiles() {
    return borderStrip.map((colour, index) => (index === gapIndex ? stampedColour : colour));
  }

  function snapshot() {
    const start = frameCopy * frameLength;
    const windowIndices = [];
    for (let i = start; i < Math.min(borderStrip.length, start + frameLength); i++) {
      windowIndices.push(i);
    }
    const currentSign = signTiles();
    return {
      closed,
      silent,
      mode,
      usingBorrowed: prepared.usingBorrowed,
      doubledForBorder: prepared.doubledForBorder,
      savedPartWasNonPrimitive: prepared.savedPartWasNonPrimitive,
      sourceTune: {part: [...prepared.sourceTune.part], repeats: prepared.sourceTune.repeats},
      borderStrip: [...borderStrip],
      cues: borderStrip.map(c => tileCue(c, content)),
      primitive: {part: [...prepared.primitive.part], repeats: prepared.primitive.repeats},
      discover: {
        maxFrame,
        frameLength,
        frameCopy,
        maxCopy: maxCopyIndex(),
        windowIndices,
        windowColours: windowIndices.map(i => borderStrip[i]),
        evaluation: lastEvaluation ? {...lastEvaluation, unit: [...lastEvaluation.unit]} : null,
      },
      repair: {
        gapIndex,
        expectedColour: borderStrip[gapIndex],
        stampedColour,
        sign: currentSign,
        signCues: currentSign.map(c => tileCue(c, content)),
        shapeKey: {...content.shapeKey},
        status: repairStatus,
      },
      demo: demoSnapshot(),
      focus,
      enabledControls: [...enabledControls()],
      lastEvent,
    };
  }

  syncFocus(focus);

  function send(command) {
    if (closed) return snapshot();
    if (!command || typeof command !== 'object' || typeof command.type !== 'string') {
      lastEvent = 'ignored-command';
      return snapshot();
    }

    if (command.type === 'close') {
      closed = true;
      demo = null;
      focus = null;
      lastEvent = 'closed';
      return snapshot();
    }

    if (command.type === 'start-demo') {
      if (!demo) {
        demo = {
          step: 0,
          strip: repeatPart(content.demoTune),
          frameLength: primitiveUnit(repeatPart(content.demoTune)).part.length,
          copyIndex: 0,
          savedFocus: focus,
        };
      }
      lastEvent = 'demo-started';
      syncFocus('demo-step');
      return snapshot();
    }

    if (command.type === 'exit-demo') {
      if (demo) {
        const restore = demo.savedFocus;
        demo = null;
        lastEvent = 'demo-exited';
        syncFocus(restore);
      } else {
        lastEvent = 'ignored-command';
      }
      return snapshot();
    }

    if (command.type === 'demo-step') {
      if (!demo) {
        lastEvent = 'ignored-command';
        return snapshot();
      }
      if (demo.step === 0) {
        demo.step = 1;
        demo.copyIndex = 1;
        lastEvent = 'demo-slid-second-copy';
      } else if (demo.step === 1) {
        demo.step = 2;
        lastEvent = 'demo-finished';
      }
      syncFocus(demo.step >= 2 ? 'exit-demo' : 'demo-step');
      return snapshot();
    }

    if (demo) {
      lastEvent = 'demo-blocks-edit';
      return snapshot();
    }

    switch (command.type) {
      case 'switch-mode': {
        const nextMode = command.mode === 'discover' || command.mode === 'repair'
          ? command.mode
          : mode === 'discover' ? 'repair' : 'discover';
        mode = nextMode;
        lastEvent = 'mode-' + mode;
        syncFocus(mode === 'repair' ? 'stamp-red' : 'frame-' + frameLength);
        return snapshot();
      }
      case 'set-frame-length': {
        if (mode !== 'discover') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        const len = command.length;
        if (!Number.isInteger(len) || len < 1 || len > maxFrame) {
          lastEvent = 'invalid-frame-length';
          return snapshot();
        }
        frameLength = len;
        frameCopy = 0;
        lastEvaluation = null;
        lastEvent = 'frame-length-set';
        syncFocus('frame-' + len);
        return snapshot();
      }
      case 'slide-frame': {
        if (mode !== 'discover') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        const delta = Number.isInteger(command.delta) ? command.delta : 0;
        const maxCopy = maxCopyIndex();
        const nextCopy = Math.max(0, Math.min(maxCopy, frameCopy + delta));
        if (nextCopy === frameCopy) {
          lastEvent = 'slide-boundary';
        } else {
          frameCopy = nextCopy;
          lastEvent = 'frame-slid';
        }
        syncFocus(delta < 0 ? 'slide-prev' : 'slide-next');
        return snapshot();
      }
      case 'check-frame': {
        if (mode !== 'discover') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        lastEvaluation = evaluateFrame([...borderStrip], frameLength);
        lastEvent = 'frame-' + lastEvaluation.status;
        syncFocus('check-frame');
        return snapshot();
      }
      case 'stamp': {
        if (mode !== 'repair') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        if (!colours.includes(command.colour)) {
          lastEvent = 'invalid-colour';
          return snapshot();
        }
        stampedColour = command.colour;
        repairStatus = 'placed';
        lastEvent = 'stamped-' + command.colour;
        syncFocus('stamp-' + command.colour);
        return snapshot();
      }
      case 'clear-stamp': {
        if (mode !== 'repair') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        if (stampedColour === null) {
          lastEvent = 'already-empty';
          syncFocus('stamp-red');
          return snapshot();
        }
        stampedColour = null;
        repairStatus = 'empty';
        lastEvent = 'stamp-cleared';
        syncFocus('stamp-red');
        return snapshot();
      }
      case 'check-sign': {
        if (mode !== 'repair') {
          lastEvent = 'wrong-mode';
          return snapshot();
        }
        if (stampedColour === null) {
          repairStatus = 'empty';
          lastEvent = 'sign-empty';
        } else if (stampedColour === borderStrip[gapIndex]) {
          repairStatus = 'repaired';
          lastEvent = 'sign-repaired';
        } else {
          repairStatus = 'still-tangled';
          lastEvent = 'sign-tangled';
        }
        syncFocus('check-sign');
        return snapshot();
      }
      case 'fresh-start': {
        frameLength = Math.min(2, maxFrame);
        frameCopy = 0;
        lastEvaluation = null;
        stampedColour = null;
        repairStatus = 'empty';
        lastEvent = 'fresh-start';
        syncFocus(mode === 'repair' ? 'stamp-red' : 'frame-' + frameLength);
        return snapshot();
      }
      default:
        lastEvent = 'ignored-command';
        return snapshot();
    }
  }

  return {
    snapshot,
    send,
  };
}
