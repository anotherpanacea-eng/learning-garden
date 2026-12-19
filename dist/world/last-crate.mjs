import {trip, play, compareClaims, slips, checkSlip} from './last-crate-core.mjs';

function note(where, text) {
  where.textContent = text;
  where.scrollIntoView({block: 'nearest'});
}

function record(source, show) {
  const {key, title, text, count} = source;
  const unit = show ? 'actors' : count === 1 ? 'crate' : 'crates';
  return `<div class="crate-page">
    <strong>${title}</strong>
    <p>${text}</p>
    <span class="crate-count" aria-hidden="true">${(show ? '<i class="crate-actor"></i>' : '<i class="crate-box"></i>').repeat(count)}</span>
    <b>${count} ${unit}</b>
    <label>File the ${title}
      <select data-file-card="${key}">
        <option value="">${show ? "Choose a day" : "Choose a stop"}</option>
        ${show ? '<option value="finish">Tuesday · stage</option><option value="start">Monday · practice</option>' :
          '<option value="start">Dawn · quay</option><option value="finish">Noon · shop</option>'}
      </select>
    </label>
    <p role="status" data-slot-note></p>
  </div>`;
}

function compare(root, show) {
  const records = show ? play : trip;
  root.innerHTML = `
    <p><strong>${show ? 'Gazette exercise' : 'Lucie’s practice file'}</strong> · Made-up records</p>
    <p>${show ? 'How many actors were on stage at the first bell on opening night? File the notes for the Gazette.' :
      '“How many crates reached the bookshop?” asks Lucie. “I have to put something on this label.”'}</p>
    <label><input type="checkbox" data-crate-words> More words</label>
    <p data-more-file>${show ?
      'One play, two days. The rehearsal was on Monday. The very first performance was on Tuesday.' :
      'Quay means the place where they load the boat. Each shopkeeper kept a separate diary.'}</p>
    <p>${show ? 'One play. Two days. Match each record to its day.' :
      'Trip 7. One bookshop. Match each record to a stop.'}</p>
    <div class="crate-sleeves">${records.slice(0,2).map(source => record(source, show)).join('')}</div>
    <button type="button" data-first-check>Compare these two</button>
    <p role="status" data-first-note></p>
    <details data-third-card>
      <summary>${show ? 'Open the artist’s note' : 'Open the other shopkeeper’s diary'}</summary>
      ${record(records[2], show)}
      <fieldset>
        <legend>Which two counts clash?</legend>
        ${records.map(({key, title}) =>
          `<button type="button" data-pair-card="${key}" aria-pressed="false">${title}</button>`).join('')}
        <p role="status" data-pair-note>Pick two. Tap one again to put it back.</p>
      </fieldset>
    </details>
    <div class="crate-next"></div>
    <details><summary>Hint</summary>
      <p>${show ? 'Match the day and the bell. A rehearsal list tells you who had a part that day.' :
        '“Loaded” goes by the boat. “Arrived” goes at the shop. Look for two different counts of the very same thing.'}</p>
    </details>
    <details data-spare-diary><summary>Show me on a spare diary page</summary>
      <div class="crate-page">
        <strong>Writer · Dot</strong><p>Source · Ferry diary</p>
        <p>Event · One guest got on at the farm. Two got off at the mill.</p>
        <p>Later copy · The Gazette prints Dot’s words again.</p>
        <p>“One must have swum,” says Pip.</p>
        <fieldset>
          <legend>Which line can you find in Dot’s diary?</legend>
          <button type="button" data-swimmer>One swam</button>
          <button type="button" data-event>Two got off</button>
          <p role="status" data-spare-note></p>
        </fieldset>
        <details><summary>Look at the middle stop</summary>
          <p>A second guest got on at the orchard. Now both totals fit. The paper still has just Dot’s account.</p>
        </details>
      </div>
    </details>`;
  const find = selector => root.querySelector(selector);
  const slot = source => find('[data-file-card=' + source.key + ']');
  const first = find('[data-first-note]'), pair = find('[data-pair-note]');
  const spare = find('[data-spare-note]');
  find('[data-swimmer]').onclick = () => note(spare, 'That’s Pip’s guess. Which words did Dot write?');
  find('[data-event]').onclick = () => note(spare, 'Dot saw two get off. Try the middle stop to see where they got on.');
  const selected = new Set();
  const distinct = show ? 'The rehearsal list names four actors. The usher counts four on stage at Tuesday’s first bell. Matching numbers count different things. The list can’t confirm the usher’s count.' :
    'The boat loaded two. The shop could still have received one. What happened in between?';
  function explain() {
    if (selected.size !== 2) return 'Pick two. Tap one again to put it back.';
    const [a,b] = selected;
    if (compareClaims(a,b) === 'different') {
      if (a.count !== b.count) return show ? 'Four in the rehearsal cast and three on stage the next day could both be true.' : distinct;
      return show ? distinct :
        'Both say two. One counts the loading, the other the arrival. Which two count only the arrival?';
    }
    return show ? 'Three and four at the same bell. Both can’t be the exact total. Which record could check it?' :
      'One and two for the same delivery. Both can’t be exact. We can’t tell where the error is or whether anything went missing.';
  }
  for (const source of records) {
    slot(source).onchange = () => {
      if (source !== records[2]) first.textContent = '';
      const feedback = slot(source).closest('.crate-page').querySelector('[data-slot-note]');
      feedback.textContent = '';
      if (!slot(source).value) return;
      const match = slot(source).value === source.when;
      const tip = show ? 'Check the day on the note.' : 'Did it say loaded or arrived?';
      note(feedback, match ? source.title + ' filed.' : tip);
    };
    const button = find('[data-pair-card=' + source.key + ']');
    button.onclick = () => {
      if (selected.has(source)) selected.delete(source);
      else if (selected.size === 2) {
        note(pair, 'Put one back before choosing another.');
        return;
      } else selected.add(source);
      button.setAttribute('aria-pressed', String(selected.has(source)));
      note(pair, explain());
    };
  }
  find('[data-first-check]').onclick = () => {
    const missed = records.slice(0,2).find(source => slot(source).value !== source.when);
    note(first, missed ? 'Check where you filed the ' + missed.title + '.' : distinct);
  };
}

function archive(root) {
  root.innerHTML = `
    <details data-clipping>
      <summary>Does the clipping give us another witness?</summary>
      <div class="crate-page">
        <strong>Gazette · One crate reached the bookshop</strong>
        <button type="button" data-flip aria-expanded="false">Turn the clipping over</button>
        <div data-back hidden>
          <p>On the back · Copied from the first shop diary.</p>
          <button type="button" data-new>Another witness</button>
          <button type="button" data-copy>Same witness</button>
          <p role="status" data-copy-note></p>
        </div>
      </div>
    </details>
    <fieldset>
      <legend>What can Lucie do now?</legend>
      <button type="button" data-choice="quay">Label just the loading</button>
      <button type="button" data-choice="exact">Label the arrival “one”</button>
      <button type="button" data-choice="wait">Leave the total blank</button>
      <button type="button" data-choice="slip">Ask for a signed slip</button>
      <p role="status" data-choice-note></p>
      <div data-slips hidden>
        <label>Signed unloading slips
          <select data-pick-slip>
            <option value="">Check one</option>
            ${slips.map((slip,i) => `<option value="${i}">${slip.trip} · ${slip.place} · ${slip.item}</option>`).join('')}
          </select>
        </label>
        <p role="status" data-slip-note></p>
      </div>
    </fieldset>`;
  const find = selector => root.querySelector(selector);
  const flip = find('[data-flip]'), back = find('[data-back]');
  flip.onclick = () => {
    back.hidden = !back.hidden;
    flip.setAttribute('aria-expanded', String(!back.hidden));
    flip.textContent = back.hidden ? 'Turn the clipping over' : 'Turn it face up';
  };
  const copy = find('[data-copy-note]');
  find('[data-new]').onclick = () => note(copy, 'The writer read the diary. Who saw the delivery?');
  find('[data-copy]').onclick = () => note(copy, 'One account, printed twice. Nobody else counted for the paper.');
  const choices = {
    quay:'“Two crates loaded, according to the quay tally.” Lucie leaves the arrival count open.',
    exact:'The first diary says one crate arrived. The other diary says two for the same delivery. Which count could we check?',
    wait:'Lucie writes “Delivery count uncertain” and keeps both diaries.',
    slip:'Four signatures. Check the trip number, shop and item on each slip.',
  };
  for (const button of root.querySelectorAll('[data-choice]')) {
    button.onclick = () => {
      find('[data-slips]').hidden = button.dataset.choice !== 'slip';
      note(find('[data-choice-note]'), choices[button.dataset.choice]);
    };
  }
  const pick = find('[data-pick-slip]');
  pick.onchange = () => {
    const reason = {
      trip:'Trip 8 was a different delivery. Look for 7.',
      place:'The bakery is next door. We need the bookshop.',
      item:'Those were bags. We need crates.',
      match:'Trip 7, bookshop, crates. Ask the signer who counted. A signature alone cannot settle the number.',
    };
    note(find('[data-slip-note]'), pick.value ? reason[checkSlip(slips[pick.value])] : '');
  };
}

function cast(root) {
  root.innerHTML = `
    <fieldset>
      <legend>Ask for another record</legend>
      <button type="button" data-ask="stage">Tuesday’s first bell stage log</button>
      <button type="button" data-ask="hall">Tuesday’s ticket count</button>
      <button type="button" data-ask="practice">Monday’s stage log</button>
      <p role="status"></p>
    </fieldset>`;
  const reply = {
    stage:'The stage manager counted four on stage at Tuesday’s first bell. That backs the usher’s note. Keep the artist’s account beside it.',
    hall:'Twenty tickets tell us about the audience. Who counted the actors?',
    practice:'That log records four at practice. Does it tell us who went on the next night?',
  };
  for (const button of root.querySelectorAll('[data-ask]')) {
    button.onclick = () => note(root.querySelector('[role=status]'), reply[button.dataset.ask]);
  }
}

export function mountCrate(root, prefs, transfer = false) {
  root.classList.add('crate-file');
  compare(root, transfer);
  const toggle = root.querySelector('[data-crate-words]');
  toggle.checked = ['original','longer'].includes(prefs.reading);
  toggle.onchange = () => { root.querySelector('[data-more-file]').hidden = !toggle.checked; };
  toggle.onchange();
  const next = root.querySelector('.crate-next');
  if (transfer) cast(next);
  else archive(next);
}
