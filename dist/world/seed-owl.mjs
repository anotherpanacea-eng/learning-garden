import {study} from './workshop.mjs';
import {mountBoxes} from './two-boxes.mjs';
import {packets, rules, sortPacket, spare, striped} from './seed-owl-core.mjs';

const cardOwl = `<svg viewBox="0 0 106 104" aria-hidden="true" width="96" height="94">
  <g fill="#eeb755" stroke="#603c25" stroke-width="3" stroke-linejoin="round">
    <path d="M8 97H98M34 87v10m37-10v10" stroke-width="5" stroke-linecap="round"/>
    <rect x="15" y="34" width="75" height="57" rx="24" fill="#568675"/>
    <circle cx="53" cy="71" r="17" fill="#ffdfa0"/>
    <path d="M53 61v20m-10-10h20m-17-7 14 14m0-14-14 14"/>
    <g class="owl-head">
      <path d="M14 19 8 4 34 13Q53 8 72 13L98 4 92 19Q107 55 53 60 0 55 14 19Z"/>
      <circle cx="33" cy="32" r="18" fill="#fff6db"/><circle cx="73" cy="32" r="18" fill="#fff6db"/>
      <circle cx="33" cy="32" r="8" fill="#28413f"/><circle cx="73" cy="32" r="8" fill="#28413f"/>
      <path d="M46 43 53 55 60 43Z" fill="#dd733e"/>
      <g fill="white" stroke="none"><circle cx="31" cy="29" r="3"/><circle cx="71" cy="29" r="3"/></g>
    </g>
    <path d="M19 54Q-1 63 9 88L26 69ZM87 54Q107 63 97 88L80 69Z"/>
  </g></svg>`;

function ruleText(feature) {
  const {match, yes, no} = rules[feature];
  return `If ${match} → ${yes}. Otherwise → ${no}.`;
}

function table() {
  return `<table id="owl-grid" hidden>
    <caption>Bobbin’s planting plan</caption>
    <thead><tr><th>Seed</th><th>Colour</th><th>Water</th><th>Pod</th><th>Bed</th></tr></thead>
    <tbody>${packets.map(p => `<tr><th scope="row">${p.name}</th><td>${p.colour}</td><td>${p.water}</td><td>${p.shape}</td><td>${p.bed}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="5">${['dry', 'wet'].map(tag => {
      const n = packets.filter(packet => packet.water === tag).length;
      return `<i aria-hidden="true">${'Ⅰ'.repeat(n)}</i> ${n} ${tag}`;
    }).join(' · ')}</td></tr></tfoot>
  </table>`;
}

export function attachSeedOwl(round, farms, audio) {
  let dialog, origin;
  const el = id => dialog.querySelector('#owl-' + id);

  function open(trigger) {
    if (dialog?.open) return;
    origin = trigger;
    const returning = round.worldMarks?.windowRule === true;
    let feature = null;
    dialog = document.createElement('dialog');
    dialog.id = 'seed-owl';
    dialog.setAttribute('aria-labelledby', 'owl-title');
    dialog.innerHTML = `
      <div class="dialog-heading"><h1 id="owl-title" tabindex="-1">The Guessing Owl</h1>
        <button id="owl-close" aria-label="Close the Guessing Owl">×</button>
      </div>
      <div class="owl-scroll">
        <div id="owl-window">${cardOwl}<div><strong>Bobbin’s window</strong>
          <p>A made-up clockwork sorter. It only follows your rule.</p>
          <p>For our pretend seeds, dry tags mean orchard. Wet tags mean marsh.</p>
        </div></div>
        <div id="owl-return" ${returning ? '' : 'hidden'}>
          <strong>Nuria’s note</strong> · “I found a striped hull! It has a long pod and a dry tag. Which rule will send it to the orchard?”
        </div>
        <p>Pip says, “Red means apple!” Will his rule work on every packet?</p>
        <div id="owl-packets">${packets.map(p => `<div class="owl-packet ${p.colour}"><b>${p.name}</b><small>${p.colour} · ${p.shape}</small><small class="owl-tag"><i aria-hidden="true">Ⅰ</i> ${p.water}</small></div>`).join('')}</div>
        <button id="owl-table" aria-expanded="false" aria-controls="owl-grid">Sort the tags into a table</button>
        ${table()}
        <p><strong>Which clue should the owl read?</strong></p>
        <div class="owl-row">${Object.entries(rules).map(([id, rule]) =>
          `<button id="owl-${id}" aria-pressed="false">${rule.label}</button>`).join('')}</div>
        <p id="owl-rule" aria-live="polite">Pick a clue to set the gears.</p>
        <div class="owl-row">
          <button id="owl-run" disabled>Wind the owl</button>
          <button id="owl-bonus" ${returning ? '' : 'hidden'} disabled>Test the striped hull</button>
        </div>
        <div id="owl-result" role="status"></div>
        <div class="owl-row">
          <button id="owl-hint">A hint</button><button id="owl-demo">Show me</button>
          <button id="owl-how">How it works</button>
        </div>
        <div id="owl-support" aria-live="polite"></div>
        <div class="owl-row"><button id="owl-pin">Pin this rule card</button></div>
        <p id="owl-note" role="status"></p>
      </div>`;
    study(dialog.querySelector('.owl-scroll'), 'two-boxes', 'Two boxes, one beep',
      node => mountBoxes(node, farms.preferences, audio));
    // Keep the working card in place if the painted strip is unavailable.
    const card = el('window').querySelector('svg');
    const owl = new Image();
    owl.alt = '';
    owl.onload = () => card.replaceWith(owl);
    owl.src = new URL('./art/guessing-owl.png', import.meta.url);
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    el('close').onclick = close;
    el('table').onclick = () => {
      const show = el('grid').hidden;
      el('grid').hidden = !show;
      el('packets').hidden = show;
      el('table').setAttribute('aria-expanded', String(show));
      el('table').textContent = show ? 'Show the packets' : 'Sort the tags into a table';
    };
    for (const key of Object.keys(rules)) {
      el(key).onclick = () => {
        feature = key;
        for (const clue of Object.keys(rules)) el(clue).setAttribute('aria-pressed', String(clue === key));
        el('rule').textContent = ruleText(feature);
        el('run').disabled = el('bonus').disabled = false;
        el('result').replaceChildren();
        el('window').dataset.clue = key;
      };
    }

    el('run').onclick = () => {
      const bins = ['orchard', 'marsh'].map(bed => {
        const rows = packets.filter(p => sortPacket(p, feature) === bed);
        return `<div><strong>${bed === 'orchard' ? 'Orchard' : 'Marsh'}</strong>
          ${rows.map(p => `<span>${p.name} · ${p[feature]}</span>`).join('')}</div>`;
      });
      const result = feature === 'colour'
        ? 'Clunk! Pip’s rule worked three times. The red beans landed with the apple, but their tag says wet. Try a different clue.'
        : 'All packets tucked in bed. Can another rule make the same piles?';
      el('result').innerHTML = `<div class="owl-bins">${bins.join('')}</div><p>${result}</p>`;
      el('result').scrollIntoView({block: 'nearest'});
    };
    el('bonus').onclick = () => {
      const bed = sortPacket(striped, feature);
      const why = bed === striped.bed ? 'The dry tag still works, even with new stripes.'
        : 'The hull needs dry soil. Try another clue.';
      el('result').textContent = `Nuria’s striped hull · ${striped[feature]} → ${bed}. ${why}`;
      el('result').scrollIntoView({block: 'nearest'});
    };
    const help = {
      hint: 'Look at the apple and the red beans. They share a colour. Do they need the same bed?',
      demo: `Bobbin’s spare slate · “My ${spare.name} have a round pod and a wet tag. I choose water. ${ruleText('water')} The gears send them to the ${sortPacket(spare, 'water')}.”`,
      how: 'A shop computer can read a tag, follow a rule, then print a label. A plain stamp makes the same mark every time. Some computers learn from examples and guess what is likely. This pretend owl follows the exact steps you pick.',
    };
    for (const [key, text] of Object.entries(help)) {
      const button = el(key);
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', 'owl-support');
      button.onclick = () => {
        const show = button.getAttribute('aria-expanded') !== 'true';
        for (const id of Object.keys(help)) el(id).setAttribute('aria-expanded', String(show && key === id));
        el('support').textContent = show ? text : '';
        if (show) el('support').scrollIntoView({block: 'nearest'});
      };
    }
    el('pin').onclick = () => {
      if (round.worldMarks?.windowRule !== true) {
        round.worldMarks = {...round.worldMarks, windowRule: true};
        farms.changed();
      }
      el('note').textContent = 'A card hangs in the window.' + (farms.temporary ? ' Just for this visit.' : '') +
        (returning ? '' : ' Come back for Nuria’s note.');
      el('note').scrollIntoView({block: 'nearest'});
    };
    document.body.append(dialog);
    dialog.showModal();
    el('title').focus({preventScroll: true});
  }

  function close() {
    if (!dialog) return;
    dialog.close();
    dialog.remove();
    dialog = null;
    origin?.focus({preventScroll: true});
    origin = null;
  }

  return {open, close, active: () => Boolean(dialog?.open)};
}
