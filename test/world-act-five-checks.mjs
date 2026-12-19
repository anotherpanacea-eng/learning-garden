import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {scanCopySource} from '../scripts/check-child-copy.mjs';
import {emptyProgress, makeCopy, previewCopy} from '../dist/world/farm-data.mjs';
import {ACT5_CHANGES, ACT5_LIMITS, ACT5_PATHS, readStory} from '../dist/world/first-page-core.mjs';
import {
  chooseActFivePath, endActFive, mergeStory, recordActFiveStep, revealPage, startAct,
} from '../dist/world/story-layer-core.mjs';
import {
  actFiveWorldView, bindablePaths, pathProgress, seasonCodeForMonth,
} from '../dist/world/act-five-core.mjs';

const byMonth = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
  'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
byMonth.forEach((code, month) => assert.equal(seasonCodeForMonth(month), code));
for (const invalid of [null, 2.5, -1, 12]) assert.equal(seasonCodeForMonth(invalid), null);

const waiting = {acts: {IV: {started: true}}};
assert.equal(startAct(waiting, 'V'), null);
assert.equal(revealPage(waiting, 5), null);
assert.equal(chooseActFivePath(waiting, 'gazette'), null);
const ready = {acts: {IV: {started: true, ended: true, plan: 'wall'}}};
assert.ok(actFiveWorldView(ready).canStart);
const started = startAct(ready, 'V');
assert.deepEqual(started.acts.V, {started: true, page: true});
assert.equal(actFiveWorldView(started).paths.length, 6);
const missingPage = {acts: {V: {started: true}}};
assert.ok(actFiveWorldView(missingPage).pageNeedsRecovery);
assert.equal(actFiveWorldView(revealPage(missingPage, 5)).pageNeedsRecovery, false);
assert.equal(recordActFiveStep(started, 'gazette', 'made', true), null);

// Every first version can be kept or revised. Each limit works with either.
for (const path of ACT5_PATHS) {
  const chosen = chooseActFivePath(started, path);
  const other = ACT5_PATHS.find(p => p !== path);
  assert.equal(actFiveWorldView(chosen).activePath, path);
  assert.equal(recordActFiveStep(chosen, other, 'made', true), null);
  assert.equal(recordActFiveStep(chosen, path, 'change', 'kept'), null);
  const made = recordActFiveStep(chosen, path, 'made', true);
  assert.equal(recordActFiveStep(made, path, 'limit', ACT5_LIMITS[path][0]), null);
  assert.equal(recordActFiveStep(made, path, 'change', 'old-choice'), null);
  assert.equal(endActFive(made, path), null);
  for (const change of ACT5_CHANGES) {
    const revised = recordActFiveStep(made, path, 'change', change);
    assert.equal(recordActFiveStep(revised, path, 'limit', ACT5_LIMITS[other][0]), null);
    assert.deepEqual(bindablePaths(revised), []);
    for (const limit of ACT5_LIMITS[path]) {
      const finished = recordActFiveStep(revised, path, 'limit', limit);
      const summary = {made: true, change, limit, complete: true, historical: false};
      assert.deepEqual(pathProgress(finished, path), summary);
      const switched = chooseActFivePath(finished, other);
      assert.deepEqual(bindablePaths(switched), [path]);
      assert.ok(actFiveWorldView(switched).canEnd);
      assert.equal(endActFive(switched, other), null);
      const ended = endActFive(switched, path);
      const copy = previewCopy(makeCopy({...emptyProgress(), story: ended})).progress;
      const replay = actFiveWorldView(copy.story);
      assert.equal(replay.activePath, other);
      assert.deepEqual(replay.keptSummary, {id: path, ...summary});
      assert.ok(replay.frozen && !replay.canEnd);
      assert.equal(chooseActFivePath(ended, path), null);
      assert.equal(recordActFiveStep(ended, other, 'made', true), null);
      assert.equal(endActFive(ended, path), null);
    }
  }
}

// Leave a first version on the desk, finish a second project and come
// back to the first after a save. Either can be bound, but only once.
const frontPage = recordActFiveStep(chooseActFivePath(started, 'gazette'), 'gazette', 'made', true);
const sky = chooseActFivePath(frontPage, 'sky-night');
const sketch = recordActFiveStep(sky, 'sky-night', 'made', true);
const kept = recordActFiveStep(sketch, 'sky-night', 'change', 'kept');
const cloudy = recordActFiveStep(kept, 'sky-night', 'limit', 'cloudy');
const resumed = chooseActFivePath(readStory(JSON.parse(JSON.stringify(cloudy))), 'gazette');
assert.deepEqual(resumed.acts.V.projects.gazette, {made: true});
assert.equal(endActFive(resumed, 'gazette'), null);
const edited = recordActFiveStep(resumed, 'gazette', 'change', 'changed');
const both = recordActFiveStep(edited, 'gazette', 'limit', 'news-after');
assert.deepEqual(bindablePaths(both), ['gazette', 'sky-night']);
const bound = endActFive(both, 'sky-night');
assert.equal(endActFive(bound, 'gazette'), null);
assert.deepEqual(bound.acts.V.projects, both.acts.V.projects);
assert.equal(bound.acts.V.kept, 'sky-night');
assert.equal(actFiveWorldView(bound, bound, 4).seasonCode, 'spring');
assert.ok(!Object.hasOwn(bound.acts.V, 'season'));

// Only the three journal choices belong to a project on a portable farm.
const draft = structuredClone(bound);
draft.acts.V.small = true;
draft.acts.V.projects.gazette.drawing = 'a picture';
draft.acts.V.projects.gazette.question = 'a question';
assert.deepEqual(JSON.parse(makeCopy({...emptyProgress(), story: draft})).progress.story, bound);

// Earlier local choices count. A portable copy may lose their labels
// while keeping the ending. Do not silently bind the other project.
const old = structuredClone(both);
const projects = old.acts.V.projects;
projects['sky-night'] = {made: true, change: 'old-choice', limit: 'old-limit'};
projects['other-path'] = {made: true, change: 'kept', limit: 'goat'};
assert.ok(pathProgress(old, 'sky-night').historical);
assert.deepEqual(bindablePaths(old), ['gazette', 'sky-night']);
assert.equal(endActFive(old, 'other-path'), null);
assert.equal(actFiveWorldView({acts: {V: {started: true, path: 'other-path'}}}).activePath, null);
const earlier = structuredClone(old);
earlier.acts.V.projects.gazette = {made: true};
assert.deepEqual(bindablePaths(earlier), ['sky-night']);
assert.equal(endActFive(earlier, 'sky-night').acts.V.kept, 'sky-night');
earlier.acts.V.projects['sky-night'].limit = 'not a code';
assert.deepEqual(bindablePaths(earlier), []);
assert.equal(endActFive(earlier, 'sky-night'), null);
const local = mergeStory(old, endActFive(readStory(old), 'sky-night'));
assert.deepEqual(local.acts.V.projects, projects);
assert.ok(actFiveWorldView(local).keptSummary.historical);
const copy = makeCopy({...emptyProgress(), story: local});
const exported = JSON.parse(copy).progress.story.acts.V;
assert.deepEqual(exported.projects, {gazette: projects.gazette, 'sky-night': {made: true}});
const restored = previewCopy(copy).progress.story;
const replay = actFiveWorldView(restored);
assert.ok(replay.ended && replay.frozen);
assert.equal(replay.keptSummary, null);
assert.equal(endActFive(restored, 'gazette'), null);

const dir = new URL('../dist/world/', import.meta.url);
const content = JSON.parse(readFileSync(new URL('content/act-five.json', dir), 'utf8'));
assert.deepEqual(content.paths.map(p => p.id).sort(), [...ACT5_PATHS].sort());
for (const path of content.paths) {
  assert.deepEqual(path.limits.map(c => c.id).sort(), [...ACT5_LIMITS[path.id]].sort());
  for (const label of [path.title, path.ask, path.small, path.make, path.show, ...path.limits.map(c => c.text)]) {
    assert.ok(typeof label === 'string' && label.trim(), path.id);
  }
}
const modules = readdirSync(dir).filter(name => /^act-five-.*\.mjs$/.test(name));
for (const path of ['content/act-five.json', ...modules]) {
  const source = readFileSync(new URL(path, dir), 'utf8');
  assert.deepEqual(scanCopySource(source, 'dist/world/' + path), [], path);
}
console.log('Act V: six projects, both revisions, eighteen limits, recovery, binding and portable copies passed.');
