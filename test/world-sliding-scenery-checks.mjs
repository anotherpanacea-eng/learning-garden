import assert from 'node:assert/strict';
import {
  mats, marks, stopTile, startScenery, act, firstCase, allMats, twoChanges, closeAccepted, feltBoth, pipPair,
  crateTile, fairTest, startCrate, crateAct, flourTile,
} from '../dist/world/sliding-scenery-core.mjs';

// Every mat and mark returns the spec 707 tile, and more rubbing stops sooner.
const expected = {board: {high: 6, low: 3}, felt: {high: 4, low: 2}, rug: {high: 2, low: 1}};
for (const mat of Object.keys(mats)) for (const mark of Object.keys(marks)) {
  assert.equal(stopTile(mat, mark), expected[mat][mark], mat + ' ' + mark);
}
for (const mark of Object.keys(marks)) {
  assert.ok(stopTile('board', mark) > stopTile('felt', mark) && stopTile('felt', mark) > stopTile('rug', mark));
}
assert.equal(stopTile('ice', 'high'), null);

// Math choice picks only the first case.
assert.equal(firstCase({math: 'pictures'}), 'mats');
assert.equal(firstCase({math: 'work'}), 'mats');
assert.equal(firstCase({math: 'plan'}), 'close');
assert.equal(firstCase(undefined), 'mats');

function play(s, ...moves) {
  return moves.reduce((state, [action, value]) => act(state, action, value), s);
}

// Three mats: high mark only, prediction kept and locked once runs start.
let s = play(startScenery({math: 'work'}), ['predict', 'rug']);
s = play(s, ['mat', 'board'], ['release'], ['mat', 'rug'], ['release']);
assert.equal(allMats(s.mats.runs), false);
s = play(s, ['mat', 'felt'], ['release'], ['predict', 'felt']);
assert.equal(s.mats.predict, 'rug');
assert.ok(allMats(s.mats.runs));
assert.deepEqual(s.mats.runs.map(r => [r.mat, r.mark, r.tile]), [['board', 'high', 6], ['rug', 'high', 2], ['felt', 'high', 4]]);
// A repeat run keeps one marker per mat and mark, moved to the end.
s = play(s, ['mat', 'board'], ['release']);
assert.deepEqual(s.mats.runs.map(r => r.mat), ['rug', 'felt', 'board']);

// Case switching round-trips each case's state exactly.
const kept = s.mats;
s = play(s, ['show', 'pip'], ['reply', 'unfair'], ['show', 'close'], ['answer', 'no'], ['show', 'ready'], ['next'], ['show', 'mats']);
assert.equal(s.mats, kept);
assert.equal(s.pip.said, 'unfair');
assert.equal(s.close.answer, 'no');
assert.equal(s.ready.step, 1);
s = play(s, ['show', 'nowhere']);
assert.equal(s.shown, 'mats');

// Pip's supplied pair is board-high 6 and cloth-low 2.
assert.deepEqual(startScenery().pip.runs, [{mat: 'board', mark: 'high', tile: 6}, {mat: 'felt', mark: 'low', tile: 2}]);
assert.deepEqual(pipPair.map(r => stopTile(r.mat, r.mark)), [6, 2]);
let p = play(startScenery(), ['show', 'pip'], ['reply', 'agree']);
assert.equal(p.pip.revealed, false);
p = play(p, ['check']);
assert.equal(p.pip.revealed, true);
p = play(p, ['changed', 'mark'], ['mat', 'felt'], ['release']);
assert.deepEqual(p.pip.runs.at(-1), {mat: 'felt', mark: 'high', tile: 4});
assert.equal(p.pip.runs.length, 3);
// Pip's case lets go from the high mark only; a stray mark change is ignored.
assert.equal(play(p, ['mark', 'low'], ['release']).pip.runs.at(-1).mark, 'high');

// A close entrance: only board from the low mark reaches tile 3.
const hits = [];
for (const mat of Object.keys(mats)) for (const mark of Object.keys(marks)) {
  if (closeAccepted({mat, mark, tile: stopTile(mat, mark)})) hits.push(mat + '-' + mark);
}
assert.deepEqual(hits, ['board-low']);
let c = play(startScenery({math: 'plan'}), ['answer', 'no'], ['mat', 'felt'], ['release']);
assert.equal(c.shown, 'close');
c = play(c, ['mat', 'board'], ['mark', 'low'], ['release']);
assert.ok(twoChanges(c.close.reply.before, c.close.reply.run));
assert.equal(twoChanges({mat: 'felt', mark: 'high'}, {mat: 'felt', mark: 'low'}), false);
assert.equal(twoChanges(undefined, {mat: 'felt', mark: 'low'}), false);
assert.equal(feltBoth(c.close.runs), false);
c = play(c, ['mat', 'felt'], ['release']);
assert.ok(feltBoth(c.close.runs));
c = play(c, ['mat', 'board'], ['use']);
assert.deepEqual(c.close.used, {mat: 'board', mark: 'low', tile: 3});

// Get ready: wrong picks change nothing but the reply.
let r = play(startScenery(), ['show', 'ready'], ['nudge', {nudge: 'away', force: 'pull'}]);
assert.deepEqual(r.ready.nudges, {});
assert.equal(r.ready.reply.code, 'nudge-wrong');
r = play(r, ['nudge', {nudge: 'away', force: 'push'}], ['nudge', {nudge: 'toward', force: 'pull'}], ['arrow', 'along']);
assert.deepEqual(r.ready.nudges, {away: 'push', toward: 'pull'});
assert.equal(r.ready.arrow, null);
assert.equal(play(r, ['arrow', 'against']).ready.arrow, 'against');
assert.equal(play(r, ['next'], ['next'], ['next'], ['next']).ready.step, 0);

// Help steps cycle on their own and never touch a runway.
let h = play(s, ['help', 'mats'], ['help', 'mats'], ['help', 'mats']);
assert.equal(h.help.mats, 3);
assert.equal(h.mats, s.mats);
assert.equal(play(h, ['help', 'mats']).help.mats, 1);

// Mill: fair only with all three toggles on.
for (let bits = 0; bits < 8; bits++) {
  const toggles = {crate: Boolean(bits & 1), mark: Boolean(bits & 2), mat: Boolean(bits & 4)};
  assert.equal(fairTest(toggles), bits === 7);
}
assert.deepEqual([crateTile('a', 'top'), crateTile('b', 'top'), crateTile('a', 'middle'), crateTile('b', 'middle')], [5, 3, 3, 2]);
let m = crateAct(crateAct(startCrate(), 'toggle', 'crate'), 'toggle', 'mat');
m = crateAct(m, 'release');
assert.equal(m.runs[0].fair, false);
assert.deepEqual(m.runs[0].changed, ['mark']);
m = crateAct(m, 'mark', 'middle');
m = crateAct(m, 'toggle', 'mark');
assert.equal(m.mark, 'top');
assert.equal(crateAct(m, 'mark', 'middle').mark, 'top');
m = crateAct(crateAct(m, 'release'), 'mat', 'b');
m = crateAct(m, 'release');
assert.deepEqual(m.runs.map(x => [x.mat, x.tile, x.fair]), [['a', 5, false], ['a', 5, true], ['b', 3, true]]);
assert.equal(crateAct(m, 'reason', 'farthest').reply.code, 'ask');
assert.equal(crateAct(m, 'reason', 'rough').reply.code, 'ask');
assert.equal(crateAct(m, 'reason', 'before').reply.code, 'fits');
assert.equal(crateAct(crateAct(m, 'mat', 'a'), 'reason', 'before').reply.code, 'past');
assert.ok(crateTile('b', 'top') <= flourTile && crateTile('a', 'top') > flourTile);

console.log('Sliding scenery core checks passed.');
