import assert from 'node:assert/strict';
import {editions, reviewEdition} from '../dist/world/lantern-time-core.mjs';

assert.ok(reviewEdition('bell', null, ['bell']).line);
assert.ok(reviewEdition('bell', null, ['reed']).hint);

for (const [key, pair, answer] of [
  ['first', ['bell', 'apple'], 'apple'],
  ['late', ['apple', 'bell'], 'blank'],
  ['stamp', ['reed', 'bell'], 'reed'],
  ['ducks', ['Wed', 'Tue'], 'Wed'],
]) {
  const edition = editions[key];
  const entries = Object.keys(edition.times || edition.counts);
  for (let mask = 0; mask < 8; mask++) {
    const marks = entries.filter((id, i) => mask & (1 << i));
    for (const phrase of [null, 'subject', 'clue']) {
      for (const choice of [null, ...edition.choices]) {
        const result = reviewEdition(key, phrase, marks, choice);
        const valid = pair.every(id => marks.includes(id)) && marks.length === 2 &&
          phrase === 'clue' && choice === answer;
        assert.equal(Boolean(result.line), valid);
        assert.equal(Boolean(result.hint), !valid);
      }
    }
  }
}
assert.match(reviewEdition('stamp', 'clue', ['apple', 'bell'], 'apple').hint, /same time/);
assert.match(reviewEdition('late', 'clue', ['bell', 'apple'], 'blank').line, /____/);
assert.match(reviewEdition('ducks', 'clue', ['Tue', 'Wed'], 'Tue').hint, /nobody checked/);
console.log('Gazette: evidence, morning cutoff, simultaneous stamps and garden blanks passed.');
