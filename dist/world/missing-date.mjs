// LG-133 field study. Act IV orders Hollis's notes and tests Pip's claim.
// Act V files the fair pages before and after Mira's dry copy turns up.
import {
  drained, flood, markAt, orderFeedback, claimFeedback, requestFeedback,
  sharedFeedback, fileFeedback, recordFeedback, causeFeedback,
} from './missing-date-core.mjs'

const more = text => text ? `<span class="missing-date-more"> ${text}</span>` : ''
const status = name => `<p class="missing-date-feedback" role="status" data-out="${name}"></p>`
const choices = (label, attr, items) => `<div class="missing-date-choices" role="group" aria-label="${label}" data-group>${items
  .map(([v, text]) => `<button type="button" class="missing-date-choice" aria-pressed="false" ${attr}="${v}">${text}</button>`).join('')}</div>`
const options = (first, items) => `<option value="">${first}</option>` + items.map(([v, text]) => `<option value="${v}">${text}</option>`).join('')
const example = (title, text) => `<details class="missing-date-example"><summary>Example · ${title}</summary><p>${text}</p></details>`

const page = (year, place, text) => `<li class="missing-date-page" data-year="${year}">
  <p class="missing-date-label">Hollis · ${place} · Year ${year}</p><p>${text}</p>
  <button type="button" class="missing-date-choice" aria-pressed="false" data-earlier="${year}">Year ${year} came first</button></li>`

const claim = (part, words) => `<div class="missing-date-claim" data-claim="${part}"><q>${words}</q>
  ${choices(words, 'data-mark', [['backed', 'Ledger shows it'], ['check', 'I’d check it']])}${status(part)}</div>`

const source = (key, who, date, end, extra = '') => `<article class="missing-date-source" data-source="${key}"${key === 'copy' ? ' hidden' : ''}>
  <p class="missing-date-label">${who}</p><p class="missing-date-dated">${date}</p>
  <p>Today the geese rushed past the band. ${end}</p>${extra}</article>`

const days = options('Choose a day', [['8', 'June 8'], ['9', 'June 9'], ['10', 'June 10'], ['open', 'Leave open (June 8–10)']])

const apples = `
  <p class="missing-date-pip">Pip says, “The orchard came first. Then the water rose. That settles it. Draining the Sponge did it.”</p>
  <h3 class="missing-date-ask">Which came first?</h3>
  <p>Two notes from Hollis’s ledger, one source. Pick the earlier note.${more('A source is a record we can check. Both notes were written by Hollis.')}</p>
  <ol class="missing-date-pages" data-group>
    ${page(flood, 'Mill post', `The brook reached ${markAt(flood)} cm on the post. My highest mark yet.`)}
    ${page(drained, 'Orchard', 'They drained the Sponge and planted the apple orchard. They straightened the brook too.')}
  </ol>${status('order')}
  <h3 class="missing-date-ask">Which part could you print?</h3>
  <p>Mark what the ledger shows and what you would check.${more('A claim is what someone says happened. A record can back part of a claim and leave the rest open.')}</p>
  ${claim('timing', 'The orchard came before the 120 cm mark.')}
  ${claim('cause', 'Draining the Sponge did it.')}
  <h3 class="missing-date-ask">Send for another record</h3>
  <p>What would you ask for, and what would you compare?${more('A useful request names a record and what to compare in it.')}</p>
  <label class="missing-date-pick">Ask for <select data-pick="record">${options('Choose a record', [['rain', 'Rain notes from upstream'], ['marks', 'Older mill post marks'], ['harvest', 'Apple harvest notes']])}</select></label>
  <label class="missing-date-pick">Compare <select data-pick="compare">${options('Choose a comparison', [['rain', `Rain before and after ${drained}`], ['heights', 'Post heights in similar rain'], ['trees', 'Number of trees']])}</select></label>
  ${status('request')}
  ${example('A baker’s notebook', '“On Monday I moved the bun stall. On Tuesday I sold twice as many buns.” Monday comes before Tuesday, so the move came first. That is the timeline. Before saying the new spot helped, the baker would check how many people came to market each day.')}`

const gazette = `
  <p class="missing-date-pip">Pip asks, “Did the bell scare the geese?”</p>
  <h3 class="missing-date-ask">When did the geese run?</h3>
  <p>The fair ran June 8 to 10. Geese rushed past the band every day, sometimes twice. Rain washed the date off Mira’s diary page.${more('Dot’s fair log still has its date. Both writers say “today.” Can we tell which day each writer meant?')}</p>
  <div class="missing-date-sources">
    ${source('dot', 'Dot · fair log', 'June 9', 'I had just rung the bell.')}
    ${source('mira', 'Mira · diary', 'Date washed away', 'I saw a dog behind them.')}
    ${source('copy', 'Mira · dry copy for the fair book', 'June 9', 'I saw a dog behind them.', '<p>Mira wrote this copy that evening.</p>')}
  </div>
  <p>What do the two original pages agree on?</p>
  ${choices('Detail in both notes', 'data-shared', [['geese', 'Geese rush past the band'], ['bell', 'A bell'], ['dog', 'A dog'], ['date', 'June 9']])}${status('shared')}
  <p>File each page on a day. You can leave a date open.</p>
  <div class="missing-date-filing">
    <label class="missing-date-pick">File Dot’s log <select data-file="dot">${days}</select></label>
    <label class="missing-date-pick">File Mira’s page <select data-file="mira">${days}</select></label>
    <button type="button" class="missing-date-file" data-act="file">File the pages</button>
  </div>${status('file')}
  <section class="missing-date-step" data-step="envelope" hidden>
    <h3 class="missing-date-ask">One more envelope</h3>
    <label class="missing-date-pick">What could date Mira’s page? <select data-pick="envelope">${options('Choose a record', [['copy', 'A copy Mira dated herself'], ['undated', 'Another undated note'], ['dot', 'Dot’s log again']])}</select></label>
    ${status('envelope')}
  </section>
  <section class="missing-date-step" data-step="cause" hidden>
    <h3 class="missing-date-ask">Did the bell scare the geese?</h3>
    <p>What would you ask before answering Pip?${more('A sure date tells when, not why.')}</p>
    ${choices('Question before answering Pip', 'data-ask', [['before', 'What happened just before the rush?'], ['bell', 'When did Dot ring the bell?'], ['dog', 'Was the dog there first?'], ['date', 'Which day was it?'], ['trust', 'Who is more honest, Dot or Mira?']])}
    ${status('cause')}
  </section>
  ${example('The late bus', 'Ana’s class note, dated Tuesday, says the bus came late in the snow. Ben’s note has no day. It says the bus came late and a plow passed it. The bus is late on lots of days, so that alone cannot date Ben’s note. Ben’s class calendar, written that afternoon, says Tuesday. Now both notes sit on Tuesday. Did the snow make the bus late? We would still ask what happened on the road just before.')}`

const press = b => {
  for (const x of b.closest('[data-group]').querySelectorAll('[aria-pressed]')) x.setAttribute('aria-pressed', x === b)
}

export function mountLedger(parent, prefs, challenge = false) {
  const box = document.createElement('details')
  box.className = 'field-study missing-date'
  box.dataset.act = challenge ? 'v' : 'iv'
  box.innerHTML = `<summary>${challenge ? 'The missing date' : 'The year of the apples'}</summary>
    <img src="./art/missing-date.webp" alt="" class="study-art" width="640" height="360">
    <button type="button" class="missing-date-reading" aria-pressed="false">Longer reading</button>
    ${challenge ? gazette : apples}`
  const toggle = box.querySelector('.missing-date-reading')
  const out = name => box.querySelector(`[data-out="${name}"]`)
  const field = selector => box.querySelector(selector).value
  let long = false
  let copySeen = false

  const show = root => root.querySelectorAll('.missing-date-more').forEach(s => { s.hidden = !long })
  const read = on => {
    long = on
    toggle.setAttribute('aria-pressed', on)
    box.dataset.reading = on ? 'longer' : 'short'
    show(box)
  }
  const say = (el, f) => {
    el.innerHTML = f ? f.say + more(f.more) : ''
    if (f) el.dataset.ok = f.ok
    else delete el.dataset.ok
    show(el)
    if (f) el.scrollIntoView({block: 'nearest'})
  }

  box.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    if (b === toggle) return read(!long)
    if (b.closest('[data-group]')) press(b)
    const {earlier, mark, shared, ask, act} = b.dataset
    if (earlier) {
      const item = b.closest('li')
      item.parentElement.prepend(item)
      b.focus()
      say(out('order'), orderFeedback(+earlier))
    }
    if (mark) {
      const part = b.closest('[data-claim]').dataset.claim
      say(out(part), claimFeedback(part, mark))
    }
    if (shared) say(out('shared'), sharedFeedback(shared))
    if (ask) say(out('cause'), causeFeedback(ask))
    if (act === 'file') {
      const pages = {dot: field('[data-file=dot]'), mira: field('[data-file=mira]')}
      const filing = fileFeedback(pages, copySeen)
      say(out('file'), filing)
      if (filing.ok) box.querySelector(copySeen ? '[data-step=cause]' : '[data-step=envelope]').hidden = false
    }
  })

  box.addEventListener('change', e => {
    const {file, pick} = e.target.dataset
    if (file) {
      say(out('file'), null)
      box.querySelector('[data-step=cause]').hidden = true
      if (!copySeen) box.querySelector('[data-step=envelope]').hidden = true
    }
    if (pick === 'envelope') {
      if (e.target.value === 'copy' && !copySeen) {
        copySeen = true
        box.querySelector('[data-source=copy]').hidden = false
        say(out('file'), null)
        e.target.closest('label').hidden = true
      }
      say(out('envelope'), recordFeedback(e.target.value))
      if (copySeen) {
        out('file').textContent = 'Mira made a copy that evening for the fair book. It says June 9. File her page again.'
        box.querySelector('[data-file=mira]').focus()
        out('file').scrollIntoView({block: 'nearest'})
      }
    } else if (pick) {
      say(out('request'), requestFeedback(field('[data-pick=record]'), field('[data-pick=compare]')))
    }
  })

  read(prefs?.reading !== 'short')
  parent.append(box)
  return box
}
