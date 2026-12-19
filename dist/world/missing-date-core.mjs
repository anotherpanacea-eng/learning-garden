// LG-133 rules. Hollis's ledger, the Gazette fair pages and feedback for every choice.
// Each feedback is {ok, say, more}. Short reading shows say. Longer reading adds more.

import {actTwoContent} from '../act-two-content.mjs'

export const hollis = actTwoContent.page.rows
export const drained = 22
export const flood = 27

const fb = (ok, say, more = '') => ({ok, say, more})

export const markAt = year => hollis.find(([y]) => y === year)?.[1]

export function unknownYears(from, to) {
  const years = []
  for (let y = from + 1; y < to; y++) if (markAt(y) === undefined) years.push(y)
  return years
}

const gap = unknownYears(drained, flood)
const gapYears = `years ${gap[0]} to ${gap.at(-1)}`
const prior = hollis.filter(([y]) => y < drained).map(([y, cm]) => `${cm} cm in year ${y}`).join(' and ')
const split = 'We still can’t separate draining the marsh from straightening the brook.'

export function orderFeedback(first) {
  const later = first === drained ? flood : drained
  const years = Math.abs(flood - drained)
  return first < later
    ? fb(true, `Year ${first} comes first. Year ${later} is ${years} years later.`, 'The order is clear now. Order alone cannot tell us why the water rose.')
    : fb(false, `Year ${first} is ${years} years after year ${later}. Try the other page first.`, 'Bigger year numbers come later.')
}

const claims = {
  timing: {
    backed: [true, `Year ${drained} comes before year ${flood}, and ${markAt(flood)} cm was the highest mark so far.`, `Hollis has no marks for ${gapYears}, so we cannot say when the rise began.`],
    check: [false, `The ledger already shows this part. Year ${drained} comes before year ${flood}.`, 'Checking is good. Save your question mark for what the ledger cannot show.'],
  },
  cause: {
    backed: [false, `Look again at year ${drained}. They straightened the brook that same year.`, 'Two changes came together, so the ledger cannot tell which one raised the water, or if rain did.'],
    check: [true, `Both changes happened in year ${drained}. Which one mattered?`, 'A high mark after a change does not show the change caused it.'],
  },
}
export const claimFeedback = (part, mark) => fb(...claims[part][mark])

export function requestFeedback(record, compare) {
  if (!record || !compare) return null
  if (record === 'harvest' || compare === 'trees') return fb(false, 'Apples and trees tell us about the orchard, not the water.', 'Pick a record of rain or of the brook.')
  if (record === 'rain' && compare === 'rain') return fb(true, `Compare storms before and after the work. Did the rain change too? ${split}`, `If more rain fell after year ${drained}, rain could explain some of the rise.`)
  if (record === 'marks' && compare === 'heights') return fb(true, `Compare 120 cm with ${prior}. ${split}`, `We would still need the rain for those years. Hollis has no entry for ${gapYears}, so those years are unknown, not low.`)
  return record === 'rain'
    ? fb(false, 'Rain notes show rain, not heights on the post.', 'Compare the rain itself, or ask for post marks.')
    : fb(false, 'Post marks show heights, not rain.', 'Compare heights in similar rain, or ask for rain notes.')
}

const shared = {
  geese: fb(true, 'Both saw geese rush past the band.', 'Dot kept a fair log. Mira kept a diary. Two writers, one detail.'),
  bell: fb(false, 'Only Dot mentions the bell.'),
  dog: fb(false, 'Only Mira mentions the dog.'),
  date: fb(false, 'Only Dot’s original page still shows a date.', 'Mira’s date washed away.'),
}
export const sharedFeedback = detail => shared[detail]

export function fileFeedback({dot, mira}, copySeen) {
  if (!dot || !mira) return fb(false, 'File each page on a day, or leave it open.')
  const dotSay = dot === '9' ? 'Dot’s log goes on June 9.'
    : dot === 'open' ? 'Dot’s log still shows June 9, so it can go there.'
    : `Dot’s log says June 9, not June ${dot}.`
  const ok = dot === '9' && mira === (copySeen ? '9' : 'open')
  if (copySeen) {
    return mira === '9'
      ? fb(ok, `${dotSay} Mira’s copy gives June 9 too. There could be two rushes that day.`, 'If the geese ran twice, which dash did each writer see?')
      : fb(false, `${dotSay} Mira’s dry copy says June 9. Look at her page again.`)
  }
  if (mira === '9') return fb(false, `${dotSay} Only the geese link Mira’s page to June 9, and geese rushed past every day.`, 'Sometimes twice a day. That detail fits June 8 and 10 just as well.')
  if (mira === 'open') return fb(ok, `${dotSay} Fair. Mira’s page stays open within June 8 to 10.`, 'A missing date is unknown, not wrong.')
  return fb(false, `${dotSay} Nothing left on Mira’s page points to June ${mira}.`, 'The geese rushed past every day.')
}

const records = {
  copy: fb(true, 'Mira copied her page for the fair book that evening, and this copy stayed dry. It says June 9. Look at your filing again.', 'Mira’s diary says she saw the geese that day. A date alone can’t tell us what scared them.'),
  undated: fb(false, 'Another page with no date still lacks a day.', 'The geese rushed past every day, so one more sighting cannot pick the day.'),
  dot: fb(false, 'Dot’s log has its own date. It cannot show Mira’s day.', 'Two people can watch geese on different days.'),
}
export const recordFeedback = kind => records[kind]

const asks = {
  before: fb(true, 'Check which came first. Did the geese start running before the bell rang?', 'A sure date tells when, not why. One day can have two rushes.'),
  bell: fb(true, 'Did the bell ring just before this rush, or before a different one?', 'Dot had just rung it. Mira might have seen another rush that day.'),
  dog: fb(true, 'Was the dog chasing before the geese ran, or only after?', 'Mira saw the dog behind them. Behind is not the same as first.'),
  date: fb(false, 'The day is settled now. It still does not say why the geese ran.', 'Ask about the moments just before the rush.'),
  trust: fb(false, 'Trusting Dot or Mira does not show what scared the geese.', 'Ask what happened just before the rush.'),
}
export const causeFeedback = question => asks[question]
