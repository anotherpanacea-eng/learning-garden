import {runTrayComparison} from './act-four-core.mjs';

// Live orchard numbers. Every tray has eight spaces. Per shower the bare
// slope keeps at most three new drops and the reeds six.
export const SPACES = 8;
export const LIMIT = {bare: 3, reeds: 6};
export const FRESH = {start: 7, rain: 6};
export const TESTS = {
  A: {bare: {start: 7, rain: 6}, reeds: {start: 2, rain: 6}},
  B: {bare: {start: 2, rain: 5}, reeds: {start: 2, rain: 5}},
  C: {bare: {start: 2, rain: 4}, reeds: {start: 2, rain: 6}},
};

// One cover, its own start and rain, poured by the orchard rule.
export function pourCover(cover, start, rain) {
  const run = runTrayComparison({capacity: SPACES, priorStored: start,
    newRain: rain, bare: LIMIT.bare, sponge: LIMIT.reeds});
  return run && (cover === 'bare' ? run.bare : run.sponge);
}

// Any guess from none kept to all kept is judged as given, never trimmed.
export function checkPrediction(cover, kept, {start, rain} = FRESH) {
  const actual = pourCover(cover, start, rain);
  if (!actual || !Number.isSafeInteger(kept) || kept < 0 || kept > rain) return null;
  const kind = kept === actual.storedNew ? 'right' : kept > actual.storedNew ? 'over' : 'under';
  return {kind, kept, spilled: rain - kept, room: SPACES - start, actual};
}

// The orchard rule only pours. Starts and rain are compared here.
export function compareTest(test) {
  const bare = pourCover('bare', test?.bare?.start, test?.bare?.rain);
  const reeds = pourCover('reeds', test?.reeds?.start, test?.reeds?.rain);
  if (!bare || !reeds) return null;
  const sameStart = test.bare.start === test.reeds.start;
  const sameRain = test.bare.rain === test.reeds.rain;
  const fair = sameStart && sameRain;
  const tie = bare.runoffNew === reeds.runoffNew;
  return {bare, reeds, sameStart, sameRain, fair, tie,
    spaceHides: fair && tie && test.bare.rain > SPACES - test.bare.start};
}

// Worked examples. Same rule, different containers.
export const CUP = runTrayComparison({capacity: 5, priorStored: 4, newRain: 2, bare: 5, sponge: 5}).bare;
export const LIDS = runTrayComparison({capacity: 5, priorStored: 0, newRain: 4, bare: 1, sponge: 3});
