import {cases, edit, exchange, experiment, lines, loads, notes, sequence} from './returns-core.mjs';

// All values and drafts belong to this one practice table. No farm writes.
const counts = Array.from({length: 9}, (_, n) => [n, n]);
const pick = (key, title, choices = counts) => `
  <label>${title}<select name="${key}">
    <option value="">Choose…</option>
    ${choices.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
  </select></label>`;
const words = (short, extra) => short + ' <span class="detail">' + extra + '</span>';
const dots = n => n ? '●'.repeat(n) : '–';
const strip = text => `<div class="grouping" aria-hidden="true">${text}</div>`;

function cargo(index) {
  const load = loads[index];
  const {aboard, reserve, price, lot, need} = load;
  return {
    prompt: `<p>“Keep the supper baskets back,” says Dot. “Pip’s already tried a reed.”</p>
      <p class="ticket">${aboard} baskets aboard · Keep ${reserve} for supper<br>
      Trade ${price} baskets for ${lot} bundles of reeds. Whole lots only.</p>
      ${strip(dots(aboard - reserve) + ' │ ' + dots(reserve) + ' supper')}
      <p>Get at least ${need} bundles. How few extra baskets must Dot bring? ${words('She can bring zero.', 'Trade all the baskets you can spare. Keep any loose ones.')}</p>
      ${pick('extra', 'Extra baskets')}`,
    action: 'Make the trade',
    example: 'For every 2 apples I get 1 pie. For 3 pies I need 6 apples. I have 5, so I ask for 1 more.',
    check({extra}) {
      const {lots, left, minimum, bundles} = exchange(load, +extra);
      const note = bundles < need ? `Still short of ${need} bundles. Try another whole lot.` :
        +extra > minimum ? 'Enough for the fence. Try asking for fewer baskets.' :
          'That’s the smallest request that works. ' + (minimum ? 'One fewer would lose a whole lot.' : 'Dot can stay on the boat!');
      return `Traded ${lots * price} baskets in ${lots} lots. Got ${bundles} bundles. Supper · ${reserve} baskets. Left over · ${left}.
        ${strip(Array(lots).fill(dots(price) + ' → ' + dots(lot)).join(' · '))}
        ${words(note, `Each complete lot buys ${lot} bundles, even if we only need one more.`)}`;
    },
  };
}

function pour() {
  return {
    prompt: `<p>“Reeds always spill less,” says Pip. Can you find a fair test where they don’t?</p>
      <p>Each tray has 8 spaces. Bare ground takes up to 3 new drops. Reeds take up to 6. ${words('Full is full.', 'A drop with no space spills over.')}</p>
      ${[['bare', 'Bare ground'], ['reeds', 'Reeds']].map(([key, title]) => `
        <fieldset><legend>${title}</legend>${pick(key + 'Start', 'Drops already in')}${pick(key + 'Rain', 'Rain to add')}</fieldset>`).join('')}
      ${pick('guess', 'Will the reeds spill…', [['less', 'Less'], ['same', 'The same'], ['more', 'More']])}`,
    action: 'Pour both',
    example: 'Two empty cups get 4 drops each. One holds 2 and spills 2. The other holds 3 and spills 1. Try the same cups with only 1 drop each. Both keep it.',
    check(v) {
      const run = experiment(Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'guess').map(([k,n]) => [k, +n])));
      const record = (title, tray) => `<div>${title} · ${tray.priorStored} in, ${tray.storedNew} more kept, ${tray.runoffNew} spilled.</div>
        ${strip('▰'.repeat(tray.priorStored) + '●'.repeat(tray.storedNew) + '○'.repeat(tray.emptySlots) + ' │ ' + dots(tray.runoffNew) + ' spill')}`;
      const difference = [!run.sameStart && 'starting water', !run.sameRain && 'rain'].filter(Boolean).join(' and ');
      const verdict = !run.fair ? `Match the ${difference} to test the cover. Change either tray.` :
        +v.bareRain === 0 ? 'No rain fell. Try a shower before testing Pip’s bet.' :
        run.tie && !run.bare.runoffNew ? 'A fair tie! Neither spilled. Can you make a tie where both spill?' :
        run.tie ? 'A fair tie! That settles “always” for these trays.' :
          'Fair test. Reeds spilled less this time. Can you make a tie?';
      return record('Bare', run.bare) + record('Reeds', run.reeds) +
        (v.guess === run.spill ? 'As you predicted. ' : 'That went differently. ') +
        words(verdict, 'Keep the start and the rain alike. These trays cannot tell us what flooded the town.');
    },
  };
}

function press(index) {
  const time = index ? notes.dot.time : notes.keeper.time;
  const sources = [['dot','Dot'], ['keeper','The orchard keeper'], ['hold','Hold for a witness']];
  return {
    prompt: `<p>Same post, same day. ${words('Watch the times.', 'The reeds can move between visits.')}</p>
      <p class="ticket">Noon · Orchard keeper<br>“The reeds poked past the post.”</p>
      <p class="ticket">Six this evening · Dot<br>“Every reed stopped short.”</p>
      <p>File a report for <strong>${time}</strong>.</p>
      ${pick('source', 'Whose report?', index ? sources.reverse() : sources)}
      ${pick('claim', 'Draft line', [['past','Reeds past the post'], ['none','None past the post']])}`,
    action: 'Check my draft',
    example: 'At dawn Mira saw a kite in the oak. By lunch it was gone. “Mira saw a kite at dawn” fits. “It was there all day” goes too far.',
    check({source, claim}) {
      if (source === 'hold') return `Hold the line. Ask another witness, “Did any reeds reach past the post at ${time}?”`;
      const note = notes[source];
      const reply = {
        time: `That note is from ${note.time}. Find the one for ${time}, or hold the line.`,
        words: 'Read the note again. Did any reed go past? Try changing the line.',
        print: 'Ready to print. The name, time and sighting match.',
      };
      return `${note.who} says, “${lines[claim]} at ${time}.”<br>` +
        words(reply[edit(time, source, claim)], 'Two sightings at different times can both be true. Neither covers the whole day.');
    },
  };
}

function ledger(index) {
  const record = cases[index];
  const {first, later} = sequence(record);
  const names = {cart: 'The cart', bell: 'The bell'};
  const options = Object.entries(names);
  return {
    prompt: `<p>What startled the geese by the ${record.place}? ${words('Put the notes in order.', 'Both notes are from the same afternoon.')}</p>
      <p class="ticket">June ${index + 11} · Baker · ${record.cart} pm<br>“My cart rattled past.”</p>
      <p class="ticket">June ${index + 11} · Dot · ${record.bell} pm<br>“I rang the bell once.”</p>
      ${pick('first', 'Which came first?', options)}
      <div hidden class="record"><p class="ticket">June ${index + 11} · Mira · ${record.rush} pm<br>“The geese just bolted!”</p>
      ${pick('theory', 'Which could have started this rush?', [...options, ['both','Either one'], ['neither','Neither one']])}</div>`,
    action: 'Open Mira’s note',
    example: 'A door slammed at 2. Pip jumped at 3. A cup fell at 4. The cup fell too late. Was it the door? We still need to ask Pip.',
    check(v) {
      const order = v.first === first ? 'You have the order. ' : `Look again. ${names[first]} came first. `;
      if (!v.theory) return order + 'Mira saw the rush. Check her time against both notes.';
      return order + words((v.theory === first ? 'That’s possible. ' : 'Try the times again. ') +
        `${names[later]} came too late. ${names[first]} came earlier, but something else could have startled the geese.`,
        'Ask someone who saw what the geese did just before they ran.');
    },
  };
}

function mount(table, prefs, id, title, make, nextLabel) {
  const math = id === 'trade' || id === 'pour';
  const box = document.createElement('details');
  box.dataset.return = id;
  box.open = math && prefs.math === 'plan';
  box.innerHTML = `<summary>${title}</summary>
    <div class="a5-actions">
      <label><input class="extra" type="checkbox"> More words</label>
      ${math ? '<label><input class="pictures" type="checkbox"> Pictures</label>' : ''}
    </div>
    <div class="task"></div>
    <div class="a5-actions">
      <button type="button" data-check class="a5-primary"></button>
      ${nextLabel ? `<button type="button" data-next>${nextLabel}</button>` : ''}
    </div>
    <div role="status" aria-live="polite"></div>
    <details class="example"><summary>Show me another example</summary><p></p></details>`;
  const find = s => box.querySelector(s);
  const task = find('.task'), status = find('[role=status]'), check = find('[data-check]');
  find('.extra').checked = prefs.reading !== 'short';
  if (math) find('.pictures').checked = prefs.math === 'pictures';
  let index = 0;
  function draw() {
    const round = make(index);
    task.innerHTML = round.prompt;
    status.textContent = '';
    find('.example').open = false;
    find('.example p').textContent = round.example;
    check.textContent = round.action;
    task.onchange = () => { status.textContent = ''; };
    check.onclick = () => {
      const fields = Array.from(task.querySelectorAll('select'));
      const values = Object.fromEntries(fields.map(s => [s.name, s.value]));
      const missing = fields.find(s => !s.value && !s.closest('[hidden]') &&
        !(values.source === 'hold' && s.name === 'claim'));
      if (missing) {
        status.textContent = 'Make a choice in the empty box first.';
        missing.focus();
        return;
      }
      const record = find('.record');
      const reveal = record?.hidden;
      if (reveal) {
        record.hidden = false;
        check.textContent = 'Check my account';
        record.querySelector('select').focus();
      }
      status.innerHTML = round.check(values);
      if (!reveal) status.scrollIntoView({block: 'nearest'});
    };
  }
  if (nextLabel) find('[data-next]').onclick = () => {
    index = 1 - index;
    draw();
    task.tabIndex = -1;
    task.focus();
  };
  draw();
  table.append(box);
}

export function mountReturns(table, prefs, project) {
  if (project === 'sponge-again') {
    mount(table, prefs, 'trade', 'Dot’s new rate', cargo, 'Swap loads');
    mount(table, prefs, 'pour', 'Test Pip’s bet', pour);
  } else if (project === 'gazette') {
    mount(table, prefs, 'press', 'Two editions, one post', press, 'Swap editions');
    mount(table, prefs, 'case', 'Who startled the geese?', ledger, 'Swap cases');
  }
}
