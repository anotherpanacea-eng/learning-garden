import assert from 'node:assert/strict';
import {raceAt, raceTime, windChoice} from '../dist/world/regatta-core.mjs';

for (const direction of [-1, 1]) {
  const results = [1, 2, 3].map(push => {
    const start = raceAt(direction, push, 0);
    assert.equal(start.bow, start.beak);
    assert.ok(direction * (start.finish - start.bow) > 400);
    const end = raceAt(direction, push, raceTime(push));
    const win = push === 1 ? end.beak : end.bow;
    assert.ok(Math.abs(win - start.finish) < .01);
    assert.equal(end.reveal, 1);
    assert.deepEqual(end, raceAt(direction, push, raceTime(push) + 1000));
    return (end.bow - end.beak) * direction;
  });
  assert.ok(results[0] < -90);
  assert.equal(Math.abs(results[1]), 0);
  assert.ok(results[2] > 90);

  // Sample by elapsed time, independent of each film's length. The duckling
  // must paddle just as far in all three races while both are still running.
  for (const ms of [180, 600, 1000, 1550]) {
    const [puff, breeze, gust] = [1, 2, 3].map(n => raceAt(direction, n, ms));
    assert.equal(puff.beak, breeze.beak);
    assert.equal(gust.beak, breeze.beak);
    assert.ok((breeze.bow - puff.bow) * direction > 0);
    assert.ok((gust.bow - breeze.bow) * direction > 0);
    assert.ok((gust.finish - gust.bow) * direction > 0);
  }
}

for (const width of [192, 280, 610, 800]) {
  for (const side of [-1, 1]) {
    assert.equal(windChoice(7 * side, 4, width), 0);
    assert.equal(windChoice(17 * side, 29, width), -1);
    for (const [distance, expected] of [[.1, 1], [.3, 2], [.55, 3]]) {
      assert.equal(windChoice(distance * width * side, 4, width), expected);
    }
  }
}
console.log('Regatta: equal starts, shared paddle, wind comparison, both finishes and gesture choices passed.');
