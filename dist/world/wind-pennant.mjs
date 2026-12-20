import {raceLog, raceExample} from './wind-bag.mjs';
import {tally} from './wind-bag-core.mjs';

const names = {puff: 'Puff', gust: 'Gust'};
const keys = Object.keys(names);
const bags = {puff: [1, 2, 1, 2], gust: [2, 3, 2, 3]};
const labels = ['', 'Puff', 'Breeze', 'Gust'];
const headlines = {boat: 'Boat wins', tie: 'A tie', duck: 'Duckling wins'};

function flag(key) {
  const curls = key === 'puff' ? 'M19 22h17q8 0 5-5' : 'M19 18h16q6 0 5-4 M19 24h22q7 0 4 4 M19 30h11';
  return `<svg aria-hidden="true" width="60" height="46" viewBox="0 0 60 46">
    <path d="M10 43V4" stroke="#623f25" stroke-width="5" stroke-linecap="round"/>
    <path d="M11 6 L56 11 L${key === 'puff' ? '56 31' : '48 22 L56 34'} L11 37Z"
      fill="${key === 'puff' ? '#16716c' : '#a54423'}" stroke="#513628" stroke-width="2"/>
    <path d="${curls}" fill="none" stroke="#fff6d8" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

function buttons(row, click) {
  for (const key of keys) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.pennant = key;
    b.innerHTML = flag(key) + names[key];
    b.onclick = () => click(key);
    row.append(b);
  }
}

function select(row, key) {
  for (const b of row.querySelectorAll('[data-pennant]')) {
    b.setAttribute('aria-pressed', String(b.dataset.pennant === key));
  }
}

export function offerPennant(root, round, farms) {
  const dock = document.createElement('details');
  dock.id = 'ferry-pennant';
  dock.innerHTML = `
    <summary></summary>
    <p>Rabbit will pack a spare bag for the Gazette at the Paris archive. Which wind goes in with the Breezes?</p>
    <div class="wb-row"></div>
    <button type="button" id="pennant-remove">Take it back</button>
    <p role="status"></p>`;
  const row = dock.querySelector('.wb-row');
  const remove = dock.querySelector('#pennant-remove');
  const current = () => round.worldMarks?.windBag;
  function show() {
    const key = current();
    select(row, key);
    dock.querySelector('summary').textContent = key ? names[key] + ' pennant for Rabbit' : 'Send Rabbit a pennant';
    remove.setAttribute('aria-disabled', String(!key));
    dock.querySelector('[role=status]').textContent = (key ?
      'For the Gazette · ' + names[key] + '.' : 'No pennant. You can still try both bags.') +
      (farms.temporary ? ' Just for this visit.' : '');
  }
  function choose(key) {
    if (!dock.closest('dialog[open]') || !dock.isConnected || current() === key) return;
    const marks = {...round.worldMarks};
    if (key) marks.windBag = key;
    else delete marks.windBag;
    round.worldMarks = Object.keys(marks).length ? marks : undefined;
    farms.changed();
    show();
  }
  buttons(row, choose);
  remove.onclick = () => choose(undefined);
  show();
  root.prepend(dock);
}

export function pennantTitle(key) {
  return keys.includes(key) ? 'Your ' + names[key] + ' pennant · Check Rabbit’s bag' : 'Check Rabbit’s spare bag';
}

export function checkBag(root, invitation, prefs) {
  root.classList.add('pennant-news');
  root.innerHTML = `
    <p>“I wrote three headlines,” says Rabbit. “One of them can’t happen.”</p>
    <p>Old race log · ${raceLog} No ties.</p>
    <p>Choose a spare bag. These are its four tiles, not the race log.</p>
    <label><input type="checkbox" class="pennant-more"> More words</label>
    <p class="pennant-extra">After every race, the tile goes back in the bag. A tile can come up twice. A tile can also stay at the bottom.</p>
    <div class="wb-row"></div>
    <p>Puff lets Duckling win. Breeze gives a tie. Gust lets Boat win.</p>
    <p>Pick every headline that could happen on the next draw.</p>
    <details><summary>Show me another bag</summary>
    <p>${raceExample} With no Breeze in that bag, a tie is impossible.</p></details>`;
  const row = root.querySelector('.wb-row');
  const more = root.querySelector('.pennant-more');
  more.checked = prefs?.reading === 'longer' || prefs?.reading === 'original';
  more.onchange = () => { root.querySelector('.pennant-extra').hidden = !more.checked; };
  more.onchange();
  const example = root.querySelector('details');
  const cases = new Map();
  for (const key of keys) {
    const box = document.createElement('div');
    box.dataset.bag = key;
    const tiles = bags[key];
    const counts = tally(tiles);
    box.innerHTML = `
      <div class="pennant-tiles">${tiles.map(n => '<span>' + labels[n] + '</span>').join('')}</div>
      <div class="wb-row"></div>
      <button type="button" data-print>Check the headlines</button>
      <p role="status"></p>`;
    const reply = box.querySelector('[role=status]');
    const selected = new Set();
    for (const [finish, text] of Object.entries(headlines)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.dataset.finish = finish;
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        if (selected.has(finish)) selected.delete(finish);
        else selected.add(finish);
        b.setAttribute('aria-pressed', String(selected.has(finish)));
        reply.textContent = '';
      };
      box.querySelector('.wb-row').append(b);
    }
    box.querySelector('[data-print]').onclick = () => {
      const impossible = [...selected].find(id => !counts[id]);
      if (impossible) {
        reply.textContent = impossible === 'boat' ? 'No Gust in this bag. Can Boat win?' :
          'No Puff in this bag. Can Duckling win?';
      } else if (!selected.has('tie')) {
        reply.textContent = 'Find a Breeze. Could the next race end differently from the old races?';
      } else if (selected.size < 2) {
        reply.textContent = 'A tie can happen. What about the ' + names[key] + ' tiles?';
      } else {
        reply.textContent = 'Ready to print. ' + (counts.duck ? 'Duckling' : 'Boat') +
          ' can win on two tiles. The two Breezes can give a tie, even though the old record has none.';
      }
    };
    cases.set(key, box);
    root.insertBefore(box, example);
  }
  function open(key) {
    select(row, key);
    for (const [id, box] of cases) box.hidden = key !== id;
  }
  buttons(row, open);
  open(invitation);
}
