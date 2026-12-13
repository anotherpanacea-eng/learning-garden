import assert from 'node:assert/strict';
import {makeTrail} from '../dist/world/star-trail.mjs';

const point = (x, y = 0) => ({x, y});
const stars = [{id: 'bow', x: 50, y: 0}, {id: 'crown', x: 0, y: 0}, {id: 'flower', x: 20, y: 3}];
const trail = (...points) => makeTrail(points, stars, 5);

// One straight tap crosses the flower between samples. Its chord is 8 pixels.
assert.deepEqual(trail(point(0), point(50)).visits, [
  {id: 'crown', start: 0, end: 5},
  {id: 'flower', start: 16, end: 24},
  {id: 'bow', start: 45, end: 50},
]);
assert.deepEqual(trail(point(50), point(0)).visits, [
  {id: 'bow', start: 0, end: 5},
  {id: 'flower', start: 26, end: 34},
  {id: 'crown', start: 45, end: 50},
]);

// The connecting line and each bend count. No shortcut through the flower.
const bent = trail(point(-10), point(8), point(8, 12), point(50, 12), point(50));
assert.equal(bent.length, 84);
assert.deepEqual(bent.visits, [{id: 'crown', start: 5, end: 15}, {id: 'bow', start: 79, end: 84}]);
assert.deepEqual(bent.at(95), point(50));
assert.deepEqual(bent.at(40), point(18, 12));
assert.deepEqual(bent.at(30), point(8, 12));
assert.deepEqual(bent.at(-1), point(-10));
assert.deepEqual(trail(point(0), point(6, 8)).at(5), point(3, 4));

// A turn inside a star stays one visit. Leaving and returning counts again.
assert.deepEqual(trail(point(-8), point(0), point(0), point(0, 5), point(0), point(9), point(4)).visits, [
  {id: 'crown', start: 3, end: 23},
  {id: 'crown', start: 31, end: 32},
]);
assert.deepEqual(trail(point(-8, 5), point(8, 5)).visits, [{id: 'crown', start: 8, end: 8}]);
assert.deepEqual(trail(point(-8, 5.01), point(8, 5.01)).visits, []);
assert.deepEqual(trail(point(6), point(7)).visits, []);
// An oblique leg touching the rim starts or ends exactly on the route boundary.
const outward = trail(point(3, 4), point(-10, 2));
const back = trail(point(-10, 2), point(3, 4));
assert.equal(outward.visits[0].start, 0);
assert.equal(back.visits[0].end, back.length);
const still = trail(point(3, 4), point(3, 4));
assert.equal(still.length, 0);
assert.deepEqual(still.at(9), point(3, 4));
assert.deepEqual(still.visits, [{id: 'crown', start: 0, end: 0}]);
assert.deepEqual(trail(point(10)).visits, []);
console.log('Whale trail crossings, bends, reversals and stationary taps passed.');
