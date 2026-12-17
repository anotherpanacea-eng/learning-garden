import {colours} from './ribbon-core.mjs';

export const BOW_COLOURS = Object.freeze([...colours, 'plain']);
export const BRAMBLE_STRIP = Object.freeze(['red', 'gold', 'blue', 'red', 'gold', 'blue']);
export const SHAPE_MARKS = Object.freeze({red: 'circle', blue: 'triangle', gold: 'diamond'});

function validSquares(squares) {
  if (!Array.isArray(squares) || squares.length < 1 || squares.length > 9) return false;
  for (let i = 0; i < squares.length; i++) {
    if (!Object.hasOwn(squares, i) || !colours.includes(squares[i])) return false;
  }
  return true;
}

export function readBow(value) {
  return typeof value === 'string' && BOW_COLOURS.includes(value) ? value : undefined;
}

// Spec 678 §4: pair square i with n - 1 - i; odd length leaves the middle square as the knot.
export function foldBow(squares) {
  if (!validSquares(squares)) return null;
  const n = squares.length;
  const half = Math.floor(n / 2);
  const pairs = [];
  const matches = [];
  for (let i = 0; i < half; i++) {
    const a = squares[i];
    const b = squares[n - 1 - i];
    pairs.push([a, b]);
    if (a === b && !matches.includes(a)) matches.push(a);
  }
  const knot = n % 2 === 1 ? squares[half] : null;
  const mirror = pairs.every(([a, b]) => a === b);
  return {pairs, matches, knot, mirror};
}

// Positive `by` moves the first square to the end (one square around the loop).
export function slide(squares, by = 1) {
  if (!validSquares(squares) || !Number.isInteger(by)) return null;
  const n = squares.length;
  const shift = ((by % n) + n) % n;
  return squares.slice(shift).concat(squares.slice(0, shift));
}

// Remove one square; a one-square strip is returned unchanged (exact same array reference, Spec 678 §4).
export function lend(squares, index) {
  if (!validSquares(squares) || !Number.isInteger(index) || index < 0 || index >= squares.length) return null;
  if (squares.length === 1) return squares;
  return squares.filter((_, i) => i !== index);
}

// Whether `colour` can shine on `squares`: 'slide', 'magpie' (slide then one lend), or null.
export function reach(squares, colour) {
  if (!validSquares(squares) || !colours.includes(colour)) return null;
  const n = squares.length;
  for (let s = 0; s < n; s++) {
    if (foldBow(slide(squares, s)).matches.includes(colour)) return 'slide';
  }
  if (n > 1) {
    for (let s = 0; s < n; s++) {
      const turned = slide(squares, s);
      for (let k = 0; k < n; k++) {
        if (foldBow(lend(turned, k)).matches.includes(colour)) return 'magpie';
      }
    }
  }
  return null;
}

export function canAnySlideMatch(squares) {
  if (!validSquares(squares)) return false;
  for (let s = 0; s < squares.length; s++) {
    if (foldBow(slide(squares, s)).matches.length > 0) return true;
  }
  return false;
}

export function canMagpieHelp(squares) {
  if (!validSquares(squares) || squares.length <= 1) return false;
  for (let s = 0; s < squares.length; s++) {
    const turned = slide(squares, s);
    for (let k = 0; k < squares.length; k++) {
      if (foldBow(lend(turned, k)).matches.length > 0) return true;
    }
  }
  return false;
}

export function isAlternatingTwoColour(squares) {
  if (!validSquares(squares) || squares.length < 2 || squares.length % 2 !== 0) return false;
  if (squares[0] === squares[1]) return false;
  return squares.every((c, i) => c === squares[i % 2]);
}

// Spec 678 §6: first colour in red, blue, gold order != tiedBow that `reach` can make shine;
// if none can shine on this copy, the first colour != tiedBow with via: null.
export function reactionTarget(squares, tiedBow) {
  if (!validSquares(squares)) return null;
  const candidates = colours.filter(c => c !== tiedBow);
  for (const colour of candidates) {
    const via = reach(squares, colour);
    if (via) return {colour, via};
  }
  return {colour: candidates[0], via: null};
}
