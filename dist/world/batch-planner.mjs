// batch-planner.mjs: Ember's sample tray (spec 696 §Ember's supper). Practice only: never rings the real supper bell.
export function batchResult(guests, batches, size = 6, each = 2) {
  const made = batches * size, needed = guests * each;
  return { made, needed, extra: made - needed, minimum: Math.ceil(needed / size) };
}

const ORDERS = {
  seven: { guests: 7, size: 6, tab: 'Seven guests' },
  nine: { guests: 9, size: 6, tab: 'Nine guests' },
  example: { guests: 4, size: 5, tab: 'Example tray' },
};
const SPOTS = [['rack', 'the cooling rack'], ['tin', 'Ember’s tin'], ['basket', 'Pip’s basket']];
const TEXT = {
  short: {
    seven: '7 guests. 2 each. Bake 6 at once. How few batches?',
    nine: '7 guests become 9. Still 2 each. Bake 6 at once. Any left?',
    example: 'Example only. Four guests, two each. This oven bakes five at a time.',
  },
  longer: {
    seven: 'Seven guests are coming to supper, and each would like two puffs. Ember’s oven bakes six puffs at once, always a whole batch. What is the smallest number of batches that feeds everyone? Where will any extras go?',
    nine: 'Two more guests arrive, so now nine are at the table, two puffs each. The oven still bakes six at once. Try it, then look closely at the tray afterwards. Why might nothing be left over?',
    example: 'This is a practice tray, separate from supper. Four guests want two puffs each, and this small oven bakes five at a time. Watch what one batch and two batches do.',
  },
  original: {
    seven: 'Ember’s slate reads: “7 at table · 2 apiece · oven holds 6 · bake whole trays only.” How few batches? Where can we keep the spares?',
    nine: 'A second line is chalked below: “7 at table becomes 9 · 2 each · 6 per batch.” Ember has underlined “no spares?” Find out why.',
    example: 'An old note pinned by the stove: “4 at table · 2 apiece · the little oven holds 5.” A worked example, not tonight’s supper.',
  },
};
const sum = a => a.reduce((s, n) => s + n, 0);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const blank = () => Object.fromEntries(Object.entries(ORDERS).map(([k, o]) =>
  [k, { guess: 1, baked: 0, plates: Array(o.guests).fill(0), aside: {} }]));

export function attachBatchPlanner({ audio, puff = '', farms, onPreferences, onBack } = {}) {
  let drafts = blank(), tab = 'seven', note = '';
  const dlg = document.createElement('dialog');
  dlg.id = 'batch-planner';
  dlg.setAttribute('aria-labelledby', 'bp-title');
  dlg.innerHTML = `<div class="bp-head"><h2 id="bp-title">Ember’s sample tray</h2>
<button type="button" id="bp-listen" hidden>Listen</button><button type="button" id="bp-prefs">How I like to play</button>
<button type="button" id="bp-back">Back to the table</button></div>
<div id="bp-body"></div>
<p class="bp-foot" id="bp-foot">The supper plates are waiting for you.</p>`;
  document.body.append(dlg);
  const body = dlg.querySelector('#bp-body');
  const statusEl = document.createElement('p');
  statusEl.id = 'bp-status';
  statusEl.setAttribute('role', 'status');
  statusEl.tabIndex = -1;
  const board = document.createElement('div');
  body.after(statusEl, board);
  const reading = () => (TEXT[farms?.preferences?.reading] ? farms.preferences.reading : 'short');
  const pile = n => `<span class="bp-puffs" aria-hidden="true">${puff.repeat(Math.max(0, n))}</span>`;
  const left = d => batchResult(ORDERS[tab].guests, d.baked, ORDERS[tab].size).made - sum(d.plates) - sum(Object.values(d.aside));

  function status() {
    const o = ORDERS[tab], d = drafts[tab];
    if (tab === 'example') return '4 × 2 = 8. One batch of 5 is 3 short. Two batches make 10. I put two on each plate and keep 2 for later.';
    const prediction = 'My prediction is ' + plural(d.guess, 'batch', 'batches') + '. ';
    if (!d.baked) return note + prediction + 'Tap Bake to try it.';
    const r = batchResult(o.guests, d.baked, o.size), tray = left(d), aside = sum(Object.values(d.aside));
    const empty = sum(d.plates.map(n => Math.max(0, 2 - n))), over = d.plates.some(n => n > 2);
    const head = `${plural(d.baked, 'batch makes', 'batches make')} ${r.made}. ${r.needed} are needed. `;
    const plan = r.extra < 0 ? `That is ${-r.extra} short, so some places must stay empty.`
      : r.extra === 0 ? `Exactly enough: ${r.needed} is ${d.baked} whole batches of ${o.size}, so nothing is left over.`
      : d.baked > r.minimum ? `Everyone can eat, but that bakes more than needed. ${plural(r.minimum, 'batch', 'batches')} would be enough.`
      : `Smallest plan that feeds everyone: ${plural(r.extra, 'extra puff', 'extra puffs')} to put aside.`;
    const count = ` ${sum(d.plates)} on plates, ${aside} aside, ${tray} on the tray.`;
    const done = over ? ' One plate has more than two.' : empty ? ` ${plural(empty, 'space left on the plates', 'spaces left on the plates')}.`
      : tray ? ' Everyone has two. Move the extras aside.' : ' All shared!';
    return note + (d.guess === d.baked ? '' : prediction + 'Last bake · ') + head + plan + count + done;
  }

  function render() {
    dlg.querySelector('#bp-listen').hidden = !audio.localVoice();
    const d = drafts[tab], focusId = dlg.contains(document.activeElement) ? document.activeElement.id : '';
    const tabs = Object.entries(ORDERS).map(([k, v]) =>
      `<button type="button" id="bp-tab-${k}" aria-pressed="${k === tab}">${v.tab}</button>`).join('');
    if (tab === 'example') {
      board.replaceChildren();
      body.innerHTML = `<div role="group" class="bp-tabs" aria-label="Orders">${tabs}</div>
        <p id="bp-prompt">${TEXT[reading()].example}</p>
        <div class="bp-oven">${pile(5)} + ${pile(5)}</div>
        <div class="bp-aside">${('<span class="bp-example">' + pile(2) + '</span>').repeat(4)}<span>Aside ${pile(2)}</span></div>`;
    } else {
      const plates = d.plates.map((n, i) => `<li class="bp-place${n < 2 ? ' bp-empty' : ''}">
<button type="button" id="bp-plate-${i}" aria-label="Guest ${i + 1}: ${plural(n, 'puff', 'puffs')}. Add one from the tray.">${pile(n)}<span>Guest ${i + 1} · ${n}</span></button>
<button type="button" id="bp-take-${i}" aria-label="Take one back from guest ${i + 1}">−</button></li>`).join('');
      const spots = SPOTS.map(([k, n]) => `<button type="button" id="bp-aside-${k}" aria-label="Put one extra on ${n}, now ${d.aside[k] || 0}">${pile(d.aside[k] || 0)}<span>${n} · ${d.aside[k] || 0}</span></button>`).join('');
      const tray = d.baked ? left(d) : 0;
      body.innerHTML = `<div role="group" class="bp-tabs" aria-label="Orders">${tabs}</div>
<p id="bp-prompt">${TEXT[reading()][tab]}</p>
<div class="bp-oven" role="group" aria-labelledby="bp-guess-label"><span id="bp-guess-label">My prediction:</span>
<button type="button" id="bp-less" aria-label="One batch fewer">−</button><output id="bp-guess" aria-live="off">${plural(d.guess, 'batch', 'batches')}</output>
<button type="button" id="bp-more" aria-label="One batch more">+</button><button type="button" id="bp-bake">Bake ${d.guess}</button></div>`;
      board.innerHTML = `<div id="bp-tray" class="bp-tray" aria-label="Tray: ${plural(tray, 'puff', 'puffs')}">${pile(tray)}<span>Tray · ${tray}</span></div>
<button type="button" id="bp-deal">Deal one to each place</button>
<ul class="bp-plates" aria-label="Guests at the sample table">${plates}</ul>
<div class="bp-aside" role="group" aria-label="Where should the extras go?">${spots}
<button type="button" id="bp-unaside">Bring the extras back to the tray</button></div>`;
    }
    statusEl.textContent = status();
    note = '';
    const back = focusId && dlg.querySelector(`#${focusId}`);
    if (focusId) (back || statusEl).focus();
  }

  function act(id) {
    const d = drafts[tab], o = ORDERS[tab];
    const at = p => Number(id.slice(p.length));
    if (id.startsWith('bp-tab-')) tab = id.slice(7);
    else if (id === 'bp-less') d.guess = Math.max(1, d.guess - 1);
    else if (id === 'bp-more') d.guess = Math.min(6, d.guess + 1);
    else if (id === 'bp-bake') Object.assign(d, { baked: d.guess, plates: Array(o.guests).fill(0), aside: {} });
    else if (!d.baked && /^bp-(deal|plate|aside)/.test(id)) note = 'Bake first. ';
    else if (id === 'bp-deal') d.plates.forEach((n, i) => { if (n < 2 && left(d) > 0) d.plates[i]++; });
    else if (id.startsWith('bp-plate-')) {
      const i = at('bp-plate-');
      if (!left(d)) note = 'The tray is empty. ';
      else if (d.plates[i] >= 3) note = 'That plate is full. ';
      else d.plates[i]++;
    } else if (id.startsWith('bp-take-')) { const i = at('bp-take-'); if (d.plates[i]) d.plates[i]--; }
    else if (id.startsWith('bp-aside-')) {
      const k = id.slice(9);
      if (left(d)) d.aside[k] = (d.aside[k] || 0) + 1; else note = 'The tray is empty. ';
    } else if (id === 'bp-unaside') d.aside = {};
    else if (id === 'bp-listen') return speak();
    else if (id === 'bp-prefs') return onPreferences?.();
    else if (id === 'bp-back') { close(); return onBack?.(); }
    else return;
    audio.stopHearing();
    render();
  }

  function speak() {
    audio.speak(`${TEXT[reading()][tab]} ${statusEl.textContent}`);
  }
  function close() {
    if (!dlg.open) return;
    audio.stopHearing();
    dlg.close();
  }
  dlg.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.id) act(b.id); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); onBack?.(); });

  return {
    open() {
      if (!dlg.open) dlg.showModal();
      render();
      dlg.querySelector(`#bp-tab-${tab}`)?.focus();
    },
    close,
    reset() { close(); drafts = blank(); tab = 'seven'; note = ''; body.innerHTML = ''; },
    refresh() { if (dlg.open) render(); },
  };
}
