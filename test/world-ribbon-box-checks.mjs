import assert from 'node:assert/strict';
import {repeats, puzzles, ford, ribbonStrip, matchRibbon} from '../dist/world/ribbon-box-core.mjs';

const letters = {red:'R', blue:'B', gold:'G'};
for (const [puzzle, strip, answer] of [
  [puzzles[0], 'RGRRGRRG_', 'red'],
  [puzzles[1], 'RRGRR_RRG', 'gold'],
  [puzzles[2], 'RG_RGBRGB', 'blue'],
  [ford, 'RGBR_BRGB', 'gold'],
]) {
  const visible = ribbonStrip(puzzle);
  assert.equal(visible.map(t => letters[t] ?? '_').join(''), strip);
  assert.deepEqual([...puzzle.tray].sort(), ['blue','gold','red']);
  assert.deepEqual([...puzzle.choices].sort(), ['aab','aba','abc']);
  for (const phrase of [null, ...puzzle.choices]) {
    const fitsFromClasp = Boolean(phrase && visible.every((tile,i) => !tile || tile === repeats[phrase][i % 3]));
    for (const tile of [null, ...puzzle.tray]) {
      const result = matchRibbon(puzzle, tile, phrase);
      assert.equal(result.tileFits, tile === answer);
      assert.equal(result.phraseFits, fitsFromClasp);
      assert.equal(visible[result.compare], answer);
      assert.equal(ribbonStrip(puzzle, tile)[puzzle.gap], tile);
    }
  }
  assert.deepEqual(ribbonStrip(puzzle), visible);
}
assert.deepEqual(ribbonStrip({rule:'spare',gap:8}), ['blue','blue','red','blue','blue','red','blue','blue',null]);
console.log('Ribbon box: independent stamp and phrase choices, early, middle and late gaps, faded ford and spare lid passed.');
