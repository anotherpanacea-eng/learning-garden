import assert from 'node:assert/strict';
import {cases, edit, exchange, experiment, loads, sequence} from '../dist/world/returns-core.mjs';

for (const [i, load] of loads.entries()) {
  for (let extra = 0; extra <= 8; extra++) {
    const result = exchange(load, extra);
    const sufficient = i === 0 ? extra >= 5 : true;
    assert.equal(result.bundles >= load.need, sufficient);
    assert.equal(result.minimum, i === 0 ? 5 : 0);
    assert.equal(result.lots * load.price + result.left + load.reserve, load.aboard + extra);
    assert.ok(result.left >= 0 && result.left < load.price);
  }
}
assert.deepEqual(exchange(loads[0], 5), {lots: 3, bundles: 9, left: 0, minimum: 5});
assert.equal(exchange(loads[0], 6).left, 1);
assert.equal(exchange(loads[1], 0).bundles, 12);

const range = Array.from({length: 9}, (_, i) => i);
for (const bareStart of range) for (const bareRain of range) {
  for (const reedsStart of range) for (const reedsRain of range) {
    const trial = experiment({bareStart, bareRain, reedsStart, reedsRain});
    const bare = Math.max(0, bareRain - 3, bareStart + bareRain - 8);
    const reeds = Math.max(0, reedsRain - 6, reedsStart + reedsRain - 8);
    assert.equal(trial.bare.runoffNew, bare);
    assert.equal(trial.reeds.runoffNew, reeds);
    assert.equal(trial.spill, reeds < bare ? 'less' : reeds === bare ? 'same' : 'more');
    assert.equal(trial.fair, bareStart === reedsStart && bareRain === reedsRain);
    if (trial.fair) assert.ok(reeds <= bare);
  }
}
for (const time of ['noon', 'six this evening']) {
  for (const who of ['dot', 'keeper', 'hold']) for (const claim of ['none', 'past']) {
    const noon = time === 'noon';
    assert.equal(edit(time, who, claim), who === 'hold' ? 'hold' :
      (who === 'keeper') !== noon ? 'time' : (claim === 'past') !== noon ? 'words' : 'print');
  }
}
assert.deepEqual(cases.map(c => sequence(c).first), ['cart', 'bell']);
for (const c of cases) {
  const {first, later} = sequence(c);
  assert.ok(c[first] < c.rush && c.rush < c[later]);
}
console.log('Returns passed both rates, all 6,561 tray pairs, both editions and both timelines.');
