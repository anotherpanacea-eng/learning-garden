import assert from 'node:assert/strict';
import {jobs, layout, startRack, move, countRack, stack} from '../dist/world/costume-rack-core.mjs';

function *orders(list) {
  if (!list.length) yield [];
  for (const x of list) {
    for (const suffix of orders(list.filter(y => x !== y))) yield [x, ...suffix];
  }
}

for (const [name, job] of Object.entries(jobs)) {
  const count = name === 'one' ? 3 : name === 'mira' ? 9 : 6;
  assert.deepEqual(layout(job, false), Array.from({length: count}, (_, i) => i));
  assert.deepEqual(layout(job, true), {
    3: [0, 1, 2], 6: [0, 3, 1, 4, 2, 5], 9: [0, 3, 6, 1, 4, 7, 2, 5, 8],
  }[count]);
  const initial = startRack(job);
  assert.equal(countRack(job, initial).complete, false);
  if (name === 'mira') {
    assert.deepEqual(move(job, initial, 'place', 6), initial);
    for (const guess of [1, 2, 3, 6]) for (const order of orders([6, 7, 8])) {
      let s = move(job, initial, 'guess', guess);
      assert.equal(move(job, s, 'guess', 2).guess, guess);
      assert.equal(move(job, s, 'place', 5).reply, 'occupied');
      for (const i of order) {
        s = move(job, s, 'place', i);
        assert.equal(move(job, s, 'place', i).taken.length, s.taken.length);
        assert.equal(countRack(job, s).complete, s.taken.length === 3);
      }
      assert.equal(countRack(job, s).total, 9);
    }
    continue;
  }
  for (const order of orders(job.cards.map((_, i) => i))) {
    let s = initial;
    for (const i of order) {
      assert.equal(move(job, s, 'place', 0).reply, 'choose');
      s = move(job, s, 'card', i);
      for (let pair = 0; pair < count; pair++) {
        if (job.cards[i] === pair) continue;
        const bad = move(job, s, 'place', pair);
        assert.equal(bad.hand, i);
        assert.deepEqual(bad.filed, s.filed);
        assert.equal(bad.reply, Math.floor(pair / 3) === Math.floor(job.cards[i] / 3) ? 'column' : 'row');
      }
      s = move(job, s, 'place', job.cards[i]);
      assert.deepEqual(move(job, s, 'card', i), s);
      assert.deepEqual(move(job, move(job, s, 'turn'), 'turn'), s);
    }
    if (name === 'one') {
      assert.deepEqual(countRack(job, s), {total: 3, complete: true});
      continue;
    }
    const gap = {two: 4, torn: 5, menu: 0}[name];
    assert.deepEqual(countRack(job, s), {total: 5, complete: false});
    if (name === 'two') assert.deepEqual(stack(job, s, 2).sort(), [2, 6]);
    assert.equal(move(job, s, 'place', 1).reply, 'occupied');
    s = move(job, s, 'place', gap);
    const photo = name === 'two';
    s = move(job, s, photo ? 'cross' : 'take');
    assert.equal(s.target, gap);
    assert.equal(countRack(job, s).complete, false);
    s = move(job, s, photo ? 'take' : 'cross');
    assert.deepEqual(countRack(job, s), {total: photo ? 6 : 5, complete: true});
  }
}
console.log('Costume rack passed both orientations, all filing orders, duplicate photos, exclusions and predictions.');
