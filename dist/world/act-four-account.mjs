import {ledgerComparison} from './act-four-core.mjs';

// The map, the harvest note and one entry from the ledger tell a sequence.
// The whole ledger stays in view for choosing evidence on either side.
export function mountAccount({root, content, rows, complete}) {
  const {before, after, decades} = ledgerComparison(rows, content.rain);
  const floodYear = rows.find(([year]) => year > 22)[0];
  const pages = {
    map: 'Page 1 · The brook winds through the Sponge',
    harvest: 'Page 4 · Year 22. The town drains the Sponge for apple trees',
    flood: 'Page 2 · Year ' + floodYear + '. Water climbs the mill post',
  };
  const order = ['map', 'harvest', 'flood'];
  const chosen = [];
  const work = document.createElement('div');
  work.innerHTML = `
    <p>“The orchard came first. Then the water rose,” says Pip. “That settles it. Draining the Sponge did it.”</p>
    <div class="a4-box">
      <strong>Tap the events from earliest to latest.</strong>
      <div class="a4-actions">
        ${['flood', 'map', 'harvest'].map(id =>
          `<button type="button" data-page-event="${id}">${pages[id]}</button>`).join('')}
      </div>
      <p data-sequence class="a4-note" role="status">Which happened first?</p>
      <button type="button" data-again hidden>Try another order</button>
    </div>
    <button type="button" data-example aria-expanded="false">Show me</button>
    <div class="a4-box" data-picnic hidden>
      <strong>Bramble’s example</strong>
      <p>“We ate breakfast. It rained. We called off the picnic. Breakfast came first. Did breakfast spoil our picnic?”</p>
    </div>
    <section data-records hidden>
      <h3 tabindex="-1">Hollis’s ledger and Nuria’s rain notes</h3>
      <p>Hollis marked ${before} floods before year 22 and ${after} after it. Those two stretches of time are different lengths. A blank year means we don’t know how high the brook rose.</p>
      <p>Nuria counted big rains upstream in groups of ten years. The group from 21 to 30 covers both sides of the drainage.</p>
      <strong>Pick a year from the ledger. What would you tell Pip?</strong>
      ${decades.map(({first, last, storms, entries}) => `
        <div class="a4-box">
          <b>Years ${first}–${last}</b>
          <p>Hollis · ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}<br>Nuria · ${storms} big rains</p>
          <div class="a4-actions">
            ${entries.map(([year, cm]) => `<button type="button" data-ledger-year="${year}" aria-pressed="false">Year ${year} · ${cm} cm</button>`).join('')}
          </div>
        </div>`).join('')}
      <div class="a4-box" data-case hidden>
        <p class="a4-note" data-clue tabindex="-1"></p>
        <div class="a4-actions">
          <button type="button" data-account-side="question">Question Pip’s idea</button>
          <button type="button" data-account-side="defend">Make a case for Pip</button>
        </div>
        <p class="a4-note" role="status" data-reply></p>
      </div>
    </section>`;
  root.append(work);
  const find = selector => work.querySelector(selector);
  const sequence = find('[data-sequence]');
  const again = find('[data-again]');
  const records = find('[data-records]');
  const example = find('[data-example]');
  const entry = find('[data-case]');
  const reply = find('[data-reply]');
  const labels = {map: 'Marsh', harvest: 'Orchard', flood: 'Flood'};
  let year, side;

  example.onclick = () => {
    const picnic = find('[data-picnic]');
    picnic.hidden = !picnic.hidden;
    example.setAttribute('aria-expanded', String(!picnic.hidden));
    example.textContent = picnic.hidden ? 'Show me' : 'Back to the pages';
  };
  again.onclick = () => {
    chosen.length = 0;
    for (const button of work.querySelectorAll('[data-page-event]')) button.disabled = false;
    again.hidden = true;
    sequence.textContent = 'Which happened first?';
    find('[data-page-event]').focus();
  };
  for (const button of work.querySelectorAll('[data-page-event]')) {
    button.onclick = () => {
      chosen.push(button.dataset.pageEvent);
      button.disabled = true;
      const path = chosen.map(key => labels[key]).join(' → ');
      if (chosen.length < order.length) {
        sequence.textContent = path + '. What came next?';
        find('[data-page-event]:enabled').focus();
      } else if (chosen.some((key, i) => key !== order[i])) {
        sequence.textContent = path + '. The trees grew where the marsh had been. Check the years on the other two pages.';
        again.hidden = false;
        again.focus();
      } else {
        sequence.textContent = path + '. Bramble puts her damp hat on Pip. “My hat and boots got wet that same year. Did the hat do it?”';
        records.hidden = false;
        find('h3').focus();
      }
    };
  }

  for (const button of work.querySelectorAll('[data-ledger-year]')) {
    button.onclick = () => {
      year = Number(button.dataset.ledgerYear);
      const [, cm] = rows.find(([y]) => y === year);
      const group = decades.find(d => year >= d.first && year <= d.last);
      for (const other of work.querySelectorAll('[data-ledger-year]')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      entry.hidden = false;
      const clue = find('[data-clue]');
      const match = rows.find(([y, height]) => y !== year && height === cm);
      const detail = match ? `Year ${match[0]} reached the same mark. `
        : cm === Math.max(...rows.map(([, height]) => height)) ? 'That’s the highest mark in the ledger. ' : '';
      clue.textContent = `Year ${year} · ${cm} cm at the mill. ${detail}Nuria counted ${group.storms} big rains in years ${group.first}–${group.last}. How many fell in year ${year}? Her notes don’t say.`;
      if (side) presentReply();
      clue.focus();
    };
  }

  function presentReply() {
    const earlier = year < 22;
    let reason;
    if (side === 'question') {
      reason = earlier
        ? 'The brook flooded while the Sponge was still there. What else could have made it rise?'
        : 'It came after the drainage. How hard did it rain that year? Nuria counted storms, but a count can’t tell us their strength.';
    } else {
      const highBefore = Math.max(...rows.filter(([y]) => y < 22).map(([, cm]) => cm));
      const highAfter = Math.max(...rows.filter(([y]) => y > 22).map(([, cm]) => cm));
      const mark = rows.find(([y]) => y === year)[1];
      if (earlier) {
        reason = highAfter > mark
          ? 'The brook flooded even with the Sponge. A later mark is higher. Could the marsh have held some water back?'
          : 'The brook could flood even with the Sponge. Could it still have slowed some of the water?';
      } else {
        reason = mark > highBefore
          ? 'The water rose higher than any early mark. Without the marsh, could more water have reached the mill at once?'
          : 'This mark is no higher than the highest early one. How might we test the two surfaces with the same rain?';
      }
    }
    reply.textContent = `Year ${year}. ${reason} Pip tips the hat. “What if we tried the same rain on two bits of ground?”`;
  }

  const sides = work.querySelectorAll('[data-account-side]');
  for (const button of sides) {
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      side = button.dataset.accountSide;
      for (const other of sides) other.setAttribute('aria-pressed', String(other === button));
      presentReply();
      complete();
    };
  }
}
