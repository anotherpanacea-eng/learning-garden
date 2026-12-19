import {strips, testLoad, fits, planTrips} from './bridge-deck-core.mjs';

export function mountDeck(root, prefs, transfer = false) {
  root.innerHTML = `
    <p>${transfer ? 'Can Pip take four counters across on a three-token deck?' :
      'Which strip can carry three counters for four tokens or less? Pip needs the rest for wheels.'}</p>
    <p>Try it on Pip’s toy bridge. These rules are only for his model.</p>
    <div class="wb-row deck-help">
      <label><input type="checkbox" data-words> More words</label>
      <label><input type="checkbox" data-dots> Counter pictures</label>
    </div>
    <p data-extra>${transfer ?
      'The supports stay four squares apart. Pip buys one strip and keeps it for the whole job.' :
      'The two strips are the same size. Try the same load at the center of each. Change just the strip to see what happens.'}</p>
    <div class="deck-bench"></div>
    <details><summary>Hint</summary><p>${transfer ?
      'Count the tokens first. Can you leave one counter behind for the next trip?' :
      'Check the ruler. Try one more counter each time. When the strip dips, mark the load just before that.'}</p></details>
    <details><summary>Show me on paper</summary>
      <p>On a spare paper strip, one counter stays level. The second makes it sag. Pip marks 1 on the paper card.</p>
      <div class="deck-paper"></div>
    </details>`;
  const find = selector => root.querySelector(selector);
  const words = find('[data-words]'), dots = find('[data-dots]');
  words.checked = ['longer', 'original'].includes(prefs.reading);
  dots.checked = prefs.math === 'pictures';
  const support = () => {
    find('[data-extra]').hidden = !words.checked;
    root.classList.toggle('deck-pictures', dots.checked);
  };
  words.onchange = dots.onchange = support;
  support();
  find('.deck-paper').innerHTML = drawing('paper', 4, 2, true);
  if (transfer) trips(find('.deck-bench'));
  else bench(find('.deck-bench'));
}

// Five ruler ticks, one square between ticks. The two stands always flank the center.
function drawing(key, span, load, sag) {
  const ink = '#563925', deck = {pine: '#d38a45', reed: '#8db664', paper: '#fff8ce'}[key];
  const dip = sag ? 18 : 0;
  const stand = (x, letter) => `
    <path d="M${x-7} 64 h14 l4 20 h-22 Z" fill="#ba6850" stroke="${ink}"/>
    <text x="${x}" y="81" fill="#fff9df">${letter}</text>`;
  return `<svg class="deck-model" viewBox="0 0 240 118" role="img"
    aria-label="Supports A and B, ${span} squares apart. Center load ${load}.${sag ? ' Strip sags.' : ''}">
    <rect width="240" height="118" rx="10" fill="#fff4d5"/>
    <g stroke="${ink}" stroke-width="1.5">
      <path d="M0 85 H240 V118 H0Z" fill="#f6d593"/>
      <path d="M20 57 H40 Q120 ${57+2*dip} 200 57 H220 v8 H200 Q120 ${65+2*dip} 40 65 H20 Z" fill="${deck}"/>
      <path d="M40 60 Q120 ${60+2*dip} 200 60" fill="none" stroke-dasharray="${key==='reed' ? '4 4' : '23 7'}"/>
      ${Array.from({length: load}, (_,i) => `<rect x="101" y="${47+dip-i*10}" width="38" height="9" fill="${i%2 ? '#4eacae' : '#f3b437'}" rx="4"/>`).join('')}
      ${[40,80,120,160,200].map(x => `<path d="M${x} 86v10"/>`).join('')}
    </g>
    <g text-anchor="middle" font-size="15" font-weight="bold" fill="${ink}">
      ${stand(120-span*20,'A')}${stand(120+span*20,'B')}
      ${[0,1,2,3,4].map(i => `<text x="${40+i*40}" y="112">${i}</text>`).join('')}
    </g>
  </svg>`;
}

function counters(n) {
  return `<span class="deck-dots" aria-hidden="true">${'●'.repeat(n)}</span>`;
}

function bench(root) {
  root.innerHTML = `
    <p>Read the ruler under the sketch. Put A on 0 and B on 4. Add counters until each strip sags.</p>
    <div class="wb-row">
      <button type="button" data-span="4">Set both at 0 and 4</button>
      <button type="button" data-span="2">Move reed to 1 and 3</button>
    </div>
    <p data-fair role="status"></p>
    <div class="deck-pair">
      ${Object.entries(strips).map(([key, strip]) => `<fieldset data-sample="${key}">
        <legend>${strip.name} · ${strip.cost} tokens</legend>
        <div data-art></div>
        <div class="wb-row">
          <button type="button" data-add aria-label="Add one to ${key}">Add one</button>
          <button type="button" data-remove aria-label="Take one off ${key}">Take one off</button>
          <button type="button" data-mark aria-label="Mark last held, ${key}">Mark last held</button>
        </div>
        <p role="status" data-test></p>
        <p>Most marked at 4 squares <b data-card></b></p>
      </fieldset>`).join('')}
    </div>
    <fieldset>
      <legend>Choose a deck</legend>
      <label>Load and budget
        <select data-order>
          <option>3 counters · 4 tokens</option>
          <option>3 counters · 5 tokens</option>
          <option>4 counters · 5 tokens</option>
        </select>
      </label>
      <div class="wb-row">
        <button type="button" data-buy="pine">Try pine</button>
        <button type="button" data-buy="reed">Try reed</button>
      </div>
      <p role="status" data-verdict></p>
    </fieldset>`;
  const find = selector => root.querySelector(selector);
  const order = find('[data-order]'), verdict = find('[data-verdict]');
  let span = 4;
  const reset = {};
  for (const [key, strip] of Object.entries(strips)) {
    const panel = find('[data-sample=' + key + ']');
    const get = selector => panel.querySelector(selector);
    let load = 0, marked = null, sagged = false;
    const note = get('[data-test]');
    function draw() {
      const width = key === 'reed' ? span : 4;
      const result = testLoad(key, width, load);
      get('[data-art]').innerHTML = drawing(key, width, load, result === 'sag');
      get('[data-card]').innerHTML = marked === null ? '—' : marked + counters(marked);
      note.textContent = width !== 4 ? '2 squares. No test here yet. Reset the supports.' :
        !load ? '4 squares. Center empty.' : result === 'sag' ?
          load + ' made it sag. Take one off. Mark what held.' :
          load + (sagged ? ' held. Mark this load.' : ' held. Try one more.');
      get('[data-add]').disabled = width !== 4 || result === 'sag';
      get('[data-remove]').disabled = !load;
      get('[data-mark]').disabled = result !== 'level';
    }
    get('[data-add]').onclick = () => { sagged = false; load++; draw(); note.scrollIntoView({block: 'nearest'}); };
    get('[data-remove]').onclick = () => { sagged = testLoad(key, 4, load) === 'sag'; load--; draw(); };
    get('[data-mark]').onclick = () => {
      marked = Math.max(marked ?? 0, load);
      draw();
      note.textContent = 'The card shows the most you marked. ' + marked + (marked === 1 ? ' counter.' : ' counters.');
      get('[data-card]').scrollIntoView({block: 'nearest'});
    };
    reset[key] = () => { sagged = false; load = 0; draw(); };
    draw();
  }
  for (const btn of root.querySelectorAll('[data-span]')) {
    btn.onclick = () => {
      span = Number(btn.dataset.span);
      reset.reed();
      reset.pine();
      verdict.textContent = '';
      find('[data-fair]').textContent = span === 4 ?
        'Both gaps are four squares. Load the centers again.' :
        'Pip changed two things. The strip and the gap! Put both supports back for a fair test.';
    };
  }
  order.onchange = () => { verdict.textContent = ''; };
  for (const btn of root.querySelectorAll('[data-buy]')) {
    btn.onclick = () => {
      const key = btn.dataset.buy, strip = strips[key];
      const [load, tokens] = [[3,4],[3,5],[4,5]][order.selectedIndex];
      if (span !== 4) verdict.textContent = 'The gaps differ. Set both at 0 and 4 before comparing.';
      else if (strip.cost > tokens) verdict.textContent = 'Pine costs 5 tokens. Pip only has 4.';
      else if (!fits(key, tokens, load)) verdict.textContent = 'Four counters make the reed sag. Try the fourth on pine.';
      else verdict.textContent = strip.name + ' holds ' + load + '. Deck tokens left over: ' +
        (tokens - strip.cost) + (order.selectedIndex === 1 ? '. Both strips fit this order.' : '.');
      verdict.scrollIntoView({block: 'nearest'});
    };
  }
}

function trips(root) {
  root.innerHTML = `
    <p>Pip has 3 tokens. Use one deck for the whole job.</p>
    <p>At four squares, reed holds 3 and costs 3. Pine holds 4 and costs 5.</p>
    <fieldset>
      <legend>Load the model cart</legend>
      <label>First trip
        <select data-cargo>
          ${[0,1,2,3,4].map(n => `<option value="${n}">${n}</option>`).join('')}
        </select>
      </label>
      <p data-crates></p>
      <button type="button" data-cross>Try the split on reed</button>
      <p role="status" data-trip-note></p>
      <div data-test-art></div>
    </fieldset>
    <fieldset>
      <legend>One trip only</legend>
      <p>What stops Pip taking all four at once?</p>
      <label>Reed
        <select data-reed>
          <option value="">Pick a reason</option>
          <option value="price">Costs too much</option>
          <option value="load">Sags under four</option>
          <option value="works">It works</option>
        </select>
      </label>
      <label>Pine
        <select data-pine>
          <option value="">Pick a reason</option>
          <option value="works">It works</option>
          <option value="price">Costs too much</option>
          <option value="load">Sags under four</option>
        </select>
      </label>
      <button type="button" data-limit>Try one trip</button>
      <p role="status" data-reason></p>
    </fieldset>`;
  const find = selector => root.querySelector(selector);
  const cargo = find('[data-cargo]'), trace = find('[data-test-art]'), note = find('[data-trip-note]');
  cargo.value = '4';
  cargo.onchange = () => {
    const n = Number(cargo.value);
    find('[data-crates]').innerHTML = 'First ' + n + counters(n) + ' · Second ' + (4 - n) + counters(4 - n);
    trace.replaceChildren();
    note.textContent = '';
  };
  cargo.onchange();
  find('[data-cross]').onclick = () => {
    const n = Number(cargo.value);
    const split = planTrips(n, 2);
    trace.innerHTML = [n, 4 - n].map(count =>
      drawing('reed', 4, count, testLoad('reed', 4, count) === 'sag')).join('');
    note.textContent = split ?
      'Both loads stay level. ' + n + ' and ' + (4 - n) + ' make four. Can you find another split?' :
      'Trip ' + (n === 4 ? 1 : 2) + ' carries four. The strip sags. Move a counter to the empty trip.';
    note.scrollIntoView({block: 'nearest'});
  };
  const reed = find('[data-reed]'), pine = find('[data-pine]'), reason = find('[data-reason]');
  reed.onchange = pine.onchange = () => { reason.textContent = ''; };
  find('[data-limit]').onclick = () => {
    reason.textContent = !reed.value || !pine.value ? 'Pick a reason for each strip.' :
      reed.value !== 'load' ? 'Reed costs 3. What happened when it carried four?' :
      pine.value !== 'price' ? 'Pine stays level. Count Pip’s tokens beside its price.' :
      'Neither fits. Reed sags on four. Pine would need two more tokens.';
    reason.scrollIntoView({block: 'nearest'});
  };
}
