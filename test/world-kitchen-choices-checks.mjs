import assert from 'node:assert/strict';
import {batchResult} from '../dist/world/batch-planner.mjs';

for (const [guests, batches, made, needed, extra] of [
  [7, 1, 6, 14, -8], [7, 2, 12, 14, -2], [7, 3, 18, 14, 4], [7, 4, 24, 14, 10],
  [9, 2, 12, 18, -6], [9, 3, 18, 18, 0], [9, 4, 24, 18, 6],
]) assert.deepEqual(batchResult(guests, batches), {made, needed, extra, minimum: 3});
assert.deepEqual(batchResult(4, 2, 5), {made: 10, needed: 8, extra: 2, minimum: 2});
