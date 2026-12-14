// Isolated prototype: Pip's tail bow at Bramble's gate (Willowbank-model-trial.md).
// Renderer-free rule module importing only dist/world/ribbon-core.mjs.
// Changes no runtime files, DOM, or saved farm state.

import {colours, pitches, readRibbons, repeatPart} from '../../../../dist/world/ribbon-core.mjs';

export const DEFAULT_BOW_CONTENT = Object.freeze({
  borrowedTune: Object.freeze({part: Object.freeze(['red', 'gold', 'blue']), repeats: 2}),
  demoTune: Object.freeze({part: Object.freeze(['red', 'gold', 'blue']), repeats: 2}),
  colourNames: Object.freeze({red: 'red', blue: 'blue', gold: 'gold'}),
  shapeLabels: Object.freeze({red: 'circle', blue: 'triangle', gold: 'diamond'}),
});

const FOCUS_ORDER = Object.freeze([
  'rotate-left',
  'rotate-right',
  'fold',
  'aim-red',
  'aim-blue',
  'aim-gold',
  'wag',
  'wag-step',
  'magpie',
  'demo',
  'demo-step',
  'exit-demo',
  'fresh',
  'close',
]);

/** Rotate a strip left by `shift` positions without mutating input. */
export function rotateStrip(strip, shift) {
  const n = strip.length;
  if (!n) return [];
  const s = ((Math.trunc(shift) % n) + n) % n;
  return [...strip.slice(s), ...strip.slice(0, s)];
}

/** Fold a strip end-to-end: pairs (i, n - 1 - i) and optional centre knot when odd. */
export function foldStrip(strip) {
  const n = strip.length;
  const pairs = [];
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const left = strip[i];
    const right = strip[n - 1 - i];
    pairs.push({
      pairIndex: i,
      leftIndex: i,
      rightIndex: n - 1 - i,
      left,
      right,
      match: left === right,
    });
  }
  const knot = n % 2 === 1 ? {index: Math.floor(n / 2), colour: strip[Math.floor(n / 2)]} : null;
  const matchingColours = [];
  for (const pair of pairs) {
    if (pair.match && !matchingColours.includes(pair.left)) matchingColours.push(pair.left);
  }
  const matchCount = pairs.filter(p => p.match).length;
  const isPalindrome = matchCount === pairs.length;
  return {pairs, knot, matchCount, matchingColours, isPalindrome};
}

/**
 * Exhaustively inspect every rotation of `strip` so the host never asks an
 * impossible question (e.g. "which colour will match?" on Case 0: R B x 4).
 */
export function classifyBowStrip(strip) {
  const n = strip.length;
  const distinctColours = [...new Set(strip)];
  const rotations = Array.from({length: n}, (_, shift) => {
    const rotated = rotateStrip(strip, shift);
    return {shift, strip: rotated, ...foldStrip(rotated)};
  });
  const minMatches = Math.min(...rotations.map(r => r.matchCount));
  const maxMatches = Math.max(...rotations.map(r => r.matchCount));
  const reachableMatchColours = [];
  for (const r of rotations) {
    for (const c of r.matchingColours) {
      if (!reachableMatchColours.includes(c)) reachableMatchColours.push(c);
    }
  }
  const palindromeShifts = rotations.filter(r => r.isPalindrome).map(r => r.shift);

  let category;
  if (n === 1) {
    category = 'single-tile';
  } else if (distinctColours.length === 1) {
    category = 'monochrome';
  } else if (maxMatches === 0) {
    category = 'no-match-even';
  } else if (minMatches === 0 && maxMatches > 0) {
    category = 'toggle-match';
  } else if (minMatches === 1 && maxMatches === 1 && reachableMatchColours.length >= 2) {
    category = 'cycle-colours';
  } else {
    category = 'palindrome-unlock';
  }

  // Check whether borrowing 1 square unlocks a matching pair on a zero-match strip.
  let magpieRescuesMatch = false;
  if (category === 'no-match-even' && n >= 2) {
    const trimmed = strip.slice(1);
    magpieRescuesMatch = Array.from({length: trimmed.length}, (_, s) =>
      foldStrip(rotateStrip(trimmed, s)).matchCount > 0,
    ).some(Boolean);
  }

  return {
    length: n,
    distinctColours,
    minMatches,
    maxMatches,
    reachableMatchColours,
    palindromeShifts,
    category,
    magpieRescuesMatch,
    recommendAction:
      category === 'single-tile' || category === 'monochrome'
        ? 'wag'
        : category === 'no-match-even'
          ? 'invite-magpie'
          : 'fold-and-aim',
  };
}

function normalizeContent(overrides) {
  if (!overrides || typeof overrides !== 'object') return DEFAULT_BOW_CONTENT;
  const borrowed = readRibbons(overrides.borrowedTune) ?? DEFAULT_BOW_CONTENT.borrowedTune;
  const demo = readRibbons(overrides.demoTune) ?? DEFAULT_BOW_CONTENT.demoTune;
  return {
    borrowedTune: {part: [...borrowed.part], repeats: borrowed.repeats},
    demoTune: {part: [...demo.part], repeats: demo.repeats},
    colourNames: {...DEFAULT_BOW_CONTENT.colourNames, ...(overrides.colourNames || {})},
    shapeLabels: {...DEFAULT_BOW_CONTENT.shapeLabels, ...(overrides.shapeLabels || {})},
  };
}

function buildCue(colour, content) {
  return {
    colour,
    label: content.colourNames[colour] ?? colour,
    shape: content.shapeLabels[colour] ?? colour,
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
 * Create a standalone, renderer-free Pip's Tail Bow visit.
 * @param {{savedRibbons?: unknown, content?: Partial<typeof DEFAULT_BOW_CONTENT>, silent?: boolean}} [options]
 */
export function createBowFoldVisit(options = {}) {
  const content = normalizeContent(options.content);
  const validated = readRibbons(options.savedRibbons);
  const usingBorrowed = !validated;
  const sourceTune = validated
    ? {part: [...validated.part], repeats: validated.repeats}
    : {part: [...content.borrowedTune.part], repeats: content.borrowedTune.repeats};
  const baseStrip = Object.freeze(repeatPart(sourceTune));

  let closed = false;
  let shift = 0;
  let magpieIndex = null; // null = off, 0..baseStrip.length-1 = borrowed square index
  let folded = false;
  let aimedColour = null;
  let wagCursor = null; // null = not wagging; 0..active.length = steps unwound so far
  let demo = null; // null = inactive; {step, strip, shift, folded, savedFocus}
  let focus = 'fold';
  let lastEvent = usingBorrowed ? 'borrowed-strip' : 'loaded-farm-strip';
  const silent = Boolean(options.silent);

  function activeBase() {
    if (magpieIndex === null) return [...baseStrip];
    return [...baseStrip.slice(0, magpieIndex), ...baseStrip.slice(magpieIndex + 1)];
  }

  function currentStrip() {
    return rotateStrip(activeBase(), shift);
  }

  function enabledControls() {
    if (closed) return new Set();
    if (demo) {
      const set = new Set(['exit-demo', 'close']);
      if (demo.step < 3) set.add('demo-step');
      return set;
    }
    const strip = currentStrip();
    const info = classifyBowStrip(strip);
    const set = new Set(['fold', 'wag', 'magpie', 'demo', 'fresh', 'close']);
    if (strip.length > 1) {
      set.add('rotate-left');
      set.add('rotate-right');
    }
    for (const c of info.distinctColours) set.add('aim-' + c);
    if (wagCursor !== null && wagCursor < strip.length) set.add('wag-step');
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
    const strip = rotateStrip(demo.strip, demo.shift);
    const fold = demo.folded ? foldStrip(strip) : null;
    const codes = ['demo-open', 'demo-folded-first', 'demo-rotated-second', 'demo-done'];
    return {
      step: demo.step,
      totalSteps: 3,
      code: codes[demo.step],
      strip,
      cues: strip.map(c => buildCue(c, content)),
      shift: demo.shift,
      fold,
      done: demo.step >= 3,
    };
  }

  function snapshot() {
    const strip = currentStrip();
    const analysis = classifyBowStrip(strip);
    const fold = folded ? foldStrip(strip) : null;
    const reversed = [...strip].reverse();
    const wagUnwound = wagCursor === null ? [] : reversed.slice(0, wagCursor);
    const wagComplete = wagCursor !== null && wagCursor >= strip.length;
    const aimMet = Boolean(fold && aimedColour && fold.matchingColours.includes(aimedColour));
    const enabled = [...enabledControls()];

    return {
      closed,
      silent,
      usingBorrowed,
      sourceTune: {part: [...sourceTune.part], repeats: sourceTune.repeats},
      baseLength: baseStrip.length,
      magpie: {
        active: magpieIndex !== null,
        borrowedIndex: magpieIndex,
        borrowedColour: magpieIndex === null ? null : baseStrip[magpieIndex],
      },
      shift,
      strip,
      cues: strip.map(c => buildCue(c, content)),
      analysis,
      folded,
      fold,
      aimedColour,
      aimMet,
      wag: {
        active: wagCursor !== null,
        step: wagCursor ?? 0,
        total: strip.length,
        unwound: wagUnwound,
        unwoundCues: wagUnwound.map(c => buildCue(c, content)),
        complete: wagComplete,
        mirrorJoke: wagComplete && foldStrip(strip).isPalindrome,
      },
      demo: demoSnapshot(),
      focus,
      enabledControls: enabled,
      lastEvent,
    };
  }

  // Pick initial focus cleanly based on the tune analysis.
  syncFocus(classifyBowStrip([...baseStrip]).recommendAction === 'wag' ? 'wag' : 'fold');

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
          shift: 0,
          folded: false,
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
        demo.folded = true;
        lastEvent = 'demo-folded';
      } else if (demo.step === 1) {
        demo.step = 2;
        demo.shift = 1;
        demo.folded = true;
        lastEvent = 'demo-rotated';
      } else if (demo.step === 2) {
        demo.step = 3;
        lastEvent = 'demo-finished';
      }
      syncFocus(demo.step >= 3 ? 'exit-demo' : 'demo-step');
      return snapshot();
    }

    // While the worked example is open, gameplay actions do not mutate the player's strip.
    if (demo) {
      lastEvent = 'demo-blocks-edit';
      return snapshot();
    }

    const active = activeBase();
    switch (command.type) {
      case 'rotate': {
        const delta = Number.isInteger(command.delta) ? command.delta : 0;
        if (active.length <= 1 || delta === 0) {
          lastEvent = 'rotate-noop';
          syncFocus(focus);
          return snapshot();
        }
        shift = ((shift + delta) % active.length + active.length) % active.length;
        wagCursor = null;
        lastEvent = folded ? 'rotated-and-refolded' : 'rotated';
        syncFocus(delta < 0 ? 'rotate-left' : 'rotate-right');
        return snapshot();
      }
      case 'fold': {
        folded = true;
        wagCursor = null;
        const f = foldStrip(currentStrip());
        if (aimedColour && f.matchingColours.includes(aimedColour)) {
          lastEvent = 'folded-aim-met';
        } else if (f.matchCount === 0) {
          lastEvent = 'folded-no-match';
        } else {
          lastEvent = f.isPalindrome ? 'folded-palindrome' : 'folded-match';
        }
        syncFocus('fold');
        return snapshot();
      }
      case 'aim-colour': {
        const colour = command.colour;
        if (!colours.includes(colour)) {
          lastEvent = 'invalid-colour';
          return snapshot();
        }
        const info = classifyBowStrip(currentStrip());
        if (!info.distinctColours.includes(colour)) {
          lastEvent = 'colour-absent';
          return snapshot();
        }
        if (!info.reachableMatchColours.includes(colour)) {
          aimedColour = colour;
          const baseCanMatch = magpieIndex !== null &&
            classifyBowStrip([...baseStrip]).reachableMatchColours.includes(colour);
          if (baseCanMatch) {
            lastEvent = 'aim-needs-magpie-return';
            syncFocus('magpie');
          } else {
            lastEvent = info.magpieRescuesMatch ? 'aim-needs-magpie' : 'aim-unreachable';
            syncFocus(info.magpieRescuesMatch ? 'magpie' : 'aim-' + colour);
          }
          return snapshot();
        }
        aimedColour = colour;
        const f = folded ? foldStrip(currentStrip()) : null;
        lastEvent = f && f.matchingColours.includes(colour) ? 'aim-already-met' : 'aim-set';
        syncFocus('aim-' + colour);
        return snapshot();
      }
      case 'wag': {
        const len = currentStrip().length;
        if (command.still === true) {
          wagCursor = Math.min(1, len);
          lastEvent = wagCursor >= len ? 'wag-complete' : 'wag-stepped';
          syncFocus(wagCursor >= len ? 'wag' : 'wag-step');
        } else {
          wagCursor = len;
          lastEvent = 'wag-complete';
          syncFocus('wag');
        }
        return snapshot();
      }
      case 'wag-step': {
        const len = currentStrip().length;
        if (wagCursor === null) wagCursor = 0;
        if (wagCursor < len) {
          wagCursor += 1;
          lastEvent = wagCursor >= len ? 'wag-complete' : 'wag-stepped';
        } else {
          lastEvent = 'wag-already-complete';
        }
        syncFocus(wagCursor >= len ? 'wag' : 'wag-step');
        return snapshot();
      }
      case 'toggle-magpie': {
        if (magpieIndex !== null) {
          magpieIndex = null;
          shift = 0;
          wagCursor = null;
          if (aimedColour && !baseStrip.includes(aimedColour)) aimedColour = null;
          lastEvent = 'magpie-returned';
          syncFocus('magpie');
          return snapshot();
        }
        if (baseStrip.length === 1) {
          // Rule from Willowbank-model-trial.md: give the only square back.
          lastEvent = 'magpie-returned-only-square';
          syncFocus('wag');
          return snapshot();
        }
        const idx = Number.isInteger(command.index) && command.index >= 0 && command.index < baseStrip.length
          ? command.index
          : 0;
        magpieIndex = idx;
        shift = 0;
        wagCursor = null;
        const remaining = activeBase();
        if (aimedColour && !remaining.includes(aimedColour)) aimedColour = null;
        lastEvent = 'magpie-borrowed';
        syncFocus('magpie');
        return snapshot();
      }
      case 'fresh-start': {
        shift = 0;
        magpieIndex = null;
        folded = false;
        aimedColour = null;
        wagCursor = null;
        lastEvent = 'fresh-start';
        syncFocus(classifyBowStrip([...baseStrip]).recommendAction === 'wag' ? 'wag' : 'fold');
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
