import assert from 'node:assert/strict'
import {
  hollis, drained, flood, markAt, unknownYears, orderFeedback, claimFeedback, requestFeedback,
  sharedFeedback, fileFeedback, recordFeedback, causeFeedback,
} from '../dist/world/missing-date-core.mjs'

// Hollis's rows stay as given. Year 27 is the highest mark so far, and the gap years are unknown.
assert.deepEqual(hollis, [[4, 40], [15, 60], [27, 120], [31, 80], [34, 120], [36, 140], [38, 100]])
assert.equal(markAt(flood), 120)
assert.ok(hollis.every(([y, cm]) => y >= flood || cm < markAt(flood)))
assert.equal(markAt(drained), undefined)
assert.deepEqual(unknownYears(drained, flood), [23, 24, 25, 26])

// Either order shows the five-year interval.
assert.equal(orderFeedback(22).ok, true)
assert.match(orderFeedback(22).say, /5 years later/)
assert.equal(orderFeedback(27).ok, false)
assert.match(orderFeedback(27).say, /5 years after/)

// Timing and cause are sorted separately. Crediting drainage points to the brook.
assert.equal(claimFeedback('timing', 'backed').ok, true)
assert.equal(claimFeedback('timing', 'check').ok, false)
assert.equal(claimFeedback('cause', 'check').ok, true)
assert.equal(claimFeedback('cause', 'backed').ok, false)
assert.match(claimFeedback('cause', 'backed').say, /straightened the brook/)

// Both useful requests pass and neither isolates drainage. Mismatches explain themselves.
assert.equal(requestFeedback('rain', ''), null)
for (const [record, compare] of [['rain', 'rain'], ['marks', 'heights']]) {
  const f = requestFeedback(record, compare)
  assert.equal(f.ok, true)
  assert.match(f.say, /draining the marsh from straightening/)
}
assert.match(requestFeedback('marks', 'heights').say, /40 cm in year 4 and 60 cm in year 15/)
assert.match(requestFeedback('marks', 'heights').more, /years 23 to 26/)
assert.match(requestFeedback('rain', 'heights').say, /not heights/)
assert.match(requestFeedback('marks', 'rain').say, /not rain/)
assert.equal(requestFeedback('harvest', 'rain').ok, false)
assert.equal(requestFeedback('rain', 'trees').ok, false)

// The geese are the only shared detail.
assert.equal(sharedFeedback('geese').ok, true)
for (const detail of ['bell', 'dog', 'date']) assert.equal(sharedFeedback(detail).ok, false)

// Before the copy, Mira stays open. June 9 by the geese alone prompts how often they ran.
assert.equal(fileFeedback({dot: '9', mira: 'open'}, false).ok, true)
assert.equal(fileFeedback({dot: '9', mira: '9'}, false).ok, false)
assert.match(fileFeedback({dot: '9', mira: '9'}, false).say, /every day/)
assert.match(fileFeedback({dot: '9', mira: '10'}, false).say, /June 10/)
assert.match(fileFeedback({dot: '8', mira: 'open'}, false).say, /not June 8/)
assert.match(fileFeedback({dot: '', mira: 'open'}, false).say, /File each/)

// After the copy, the filing must change, and a shared date still leaves two rushes possible.
assert.equal(fileFeedback({dot: '9', mira: 'open'}, true).ok, false)
assert.match(fileFeedback({dot: '9', mira: 'open'}, true).say, /Look at her page again/)
const settled = fileFeedback({dot: '9', mira: '9'}, true)
assert.equal(settled.ok, true)
assert.match(settled.more, /twice/)

// A dated copy differs from another undated account.
assert.equal(recordFeedback('copy').ok, true)
assert.match(recordFeedback('copy').say, /June 9/)
assert.equal(recordFeedback('undated').ok, false)
assert.match(recordFeedback('undated').say, /no date/)
assert.equal(recordFeedback(''), undefined)

// Questions about the moments before the rush all count. Date and trust do not settle the cause.
for (const q of ['before', 'bell', 'dog']) assert.equal(causeFeedback(q).ok, true)
for (const q of ['date', 'trust']) assert.equal(causeFeedback(q).ok, false)
assert.match(causeFeedback('before').more, /two rushes/)

console.log('missing-date core ok')
