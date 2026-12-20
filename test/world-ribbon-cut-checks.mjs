import assert from 'node:assert/strict';
import {orders, model} from '../dist/world/ribbon-cut-core.mjs';

for (const [key, first, second, answers] of [
  ['roll', 6, 9, [[2,3,3], [4,6,1.5]]],
  ['pip', 8, 12, [[2,3,4], [4,6,2]]],
  ['long', 10, 15, [[2,3,5], [4,6,2.5]]],
  ['apples', 9, 6, [[3,2,3]]],
]) {
  const hits = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let size = .5; size <= 5; size += .5) {
    const cut = model(orders[key], a, b, size);
    if (key === 'apples' && !Number.isInteger(size)) {
      assert.equal(cut, null);
      continue;
    }
    assert.equal(cut.whole, (a + b) * size);
    assert.equal(cut.share, a * second === b * first);
    assert.equal(cut.fits, key === 'apples' ? a * size === 9 && b * size === 6 :
      key === 'pip' ? a * size === 8 : cut.whole === first + second);
    if (cut.fits && cut.share) {
      hits.push([a,b,size]);
      assert.equal(cut.first, first);
      assert.equal(cut.second, second);
    }
  }
  assert.deepEqual(hits, answers);
}
for (const args of [[0,2,3], [2,7,3], [1.5,2,2], [2,3,5.5], [2,3,1.25], [2,3,0], [2,3,'3']]) {
  assert.equal(model(orders.roll, ...args), null);
}
console.log('Ribbon cut passed both scales, partial brace, repeat order and whole apples.');
