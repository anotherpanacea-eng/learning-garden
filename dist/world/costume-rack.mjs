import {jobs, startRack, layout, move, countRack, stack, filled} from './costume-rack-core.mjs';

// Tiny costume portraits for the Loft. The same shape and text identify each
// pairing on the photo and the rack, even with no color or no artwork.
const hats = [
  '<path fill="#e88749" d="M9 23Q10 3 27 4T45 21L40 25H12Z"/><path fill="#ffd65c" d="M13 20Q33 15 55 23Q48 29 13 24Z"/><circle cx="26" cy="4" r="3" fill="#ffd65c"/>',
  '<path fill="#ffd65c" d="M13 25L9 6 21 14 30 2 39 14 51 6 47 25Z"/><path fill="#bb382f" d="M26 16L30 11 34 16 30 21Z"/>',
  '<path fill="#694567" d="M16 23L12 3H48L44 23Z"/><path fill="#ffba50" d="M15 16H45V23H15Z"/><rect fill="#513454" x="6" y="22" rx="3" width="48" height="5"/>',
];
const patterns = [
  '<g fill="#fffbe4" stroke="none"><circle cx="14" cy="37" r="3"/><circle cx="20" cy="43" r="3"/><circle cx="40" cy="38" r="3"/><circle cx="46" cy="44" r="3"/></g>',
  '<path stroke="#fffbe4" stroke-width="4" d="M16 32L14 48M23 36L22 45M38 36L37 45M46 32L44 48"/>',
  '<path stroke="#fffbe4" stroke-width="2.5" d="M16 32V48M22 36V45M38 36V45M44 32V48M9 38H51M9 43H51"/>',
];
const inks = ['#aa3447', '#286d67', '#503970'];
function portrait(menu, pair) {
  const row = Math.floor(pair / 3), col = pair % 3;
  const bread = row ? 27 : 19;
  const art = menu ?
    `<ellipse cx="30" cy="35" rx="${bread}" ry="11" fill="#e6944a"/>
     <ellipse cx="30" cy="28" rx="${bread}" ry="10" fill="${['#a72c4a','#ffc62d','#509959'][col]}"/>
     <ellipse cx="30" cy="20" rx="${bread}" ry="13" fill="#f6bb6d"/>
     <path d="M20 19L24 14M29 19L33 14M38 19L42 14" stroke="#935026"/>` :
    `${hats[row]}<path fill="${inks[col]}" d="M30 40Q5 18 8 40Q5 62 30 40Q55 62 52 40Q55 18 30 40Z"/>
     ${patterns[col]}<rect fill="#ffd875" x="25" y="35" width="10" height="11" rx="3"/>`;
  return `<svg aria-hidden="true" viewBox="0 0 60 54" stroke="#462337" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
}

const brief = {
  one: ['Dot wants a picture of the cap with each bow.', 'Keep the hat still. Change just the bow.'],
  two: ['Dot needs every hat with every bow. Two photos show the same outfit.', 'Stack those photos together. Six pictures can hide a missing outfit.'],
  torn: ['The checked bow tore. It fits only the cap.', 'Dot still needs a photo of every outfit Pip can wear.'],
  menu: ['The café has round and long buns. Jam leaks through the round ones. Leave that order off the menu.', 'Sort the order cards by shape or filling. Which buns can the baker sell?'],
  mira: ['Mira brings a top hat. The cap and crown each have three photos. How many new ones do we need?', 'Use the same three bows again. Make each new outfit once.'],
};

function message(job, s, menu) {
  const {total, complete} = countRack(job, s);
  const pair = s.target ?? s.occupied;
  const noun = menu ? 'order' : 'photo';
  if (complete) {
    if (job.supplied) return 'You guessed ' + s.guess + '. You took 3 new photos, one for each bow. That makes 9 in all.';
    if (s.crossed !== null) return menu ? 'Five orders. No jam dripping through the round buns!' :
      'Five outfits. The cap gets the torn bow all to itself.';
    return total === 3 ? 'Three photos for one cap. Try two hats.' : 'Click! Six different outfits. Dot hangs the last picture.';
  }
  if (s.reply === 'predict') return 'Make a guess. Then fill the rack.';
  if (s.reply === 'occupied') {
    const numbers = stack(job, s, pair);
    return numbers.length ? 'Already here · ' + numbers.join(' and ') + '. Find the empty place.' : 'That photo is already here. Try an empty place.';
  }
  if (job.supplied) return 'You guessed ' + s.guess + '. Tap a new outfit to take a photo. New photos so far · ' + s.taken.length + '.';
  if (s.reply === 'possible') return 'That bow fits both hats. Add the missing photo.';
  if (s.reply === 'impossible') return menu ? 'The jam would leak. Cross out that order.' : 'The checked bow won’t reach around the crown. Cross it out.';
  if (s.target !== null) return menu ? 'Should the baker add that order or cross it out?' : 'Should Dot add that photo or cross it out?';
  const next = s.filed.length === job.cards.length ? 'Five different pairs. Tap the empty place.' : 'Pick a ' + (menu ? 'card' : 'photo') + ', then tap its place below.';
  if (s.reply === 'double') return 'Two photos, one outfit. ' + next;
  if (s.hand === null) return next;
  const compare = s.reply === 'row' ? (menu ? 'bun shape' : 'hat') : s.reply === 'column' ? (menu ? 'filling' : 'bow') : '';
  return compare ? 'Check the ' + compare + '. Keep holding ' + noun + ' ' + (s.hand + 1) + '.' :
    'Find both parts of ' + noun + ' ' + (s.hand + 1) + ' on the rack.';
}

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, text, click) {
  const el = add(parent, 'button', text);
  el.type = 'button';
  el.onclick = click;
  return el;
}

function board(root, id) {
  const job = jobs[id], menu = id === 'menu';
  let state = startRack(job);
  add(root, 'p', brief[id][0]);
  add(root, 'p', brief[id][1], 'cr-more');
  const turn = button(root, '', () => play('turn'));
  turn.dataset.turn = '';
  const guess = add(root, 'div', '', 'wb-row');
  if (job.supplied) for (const n of [1, 2, 3, 6]) button(guess, String(n), () => play('guess', n));
  const photos = add(root, 'div', '', 'cr-grid');
  const names = layout(job, false).map(i => job.rows[Math.floor(i / 3)] + ' · ' + job.cols[i % 3]);
  const cards = job.cards.map((pair, index) => {
    const b = button(photos, '', () => play('card', index));
    b.dataset.photo = index;
    b.innerHTML = portrait(menu, pair);
    add(b, 'span', (index + 1) + '. ' + names[pair]);
    return b;
  });
  const text = add(root, 'p');
  text.setAttribute('role', 'status');
  const count = add(root, 'p', '', 'cr-sum');
  const rack = add(root, 'div', '', 'cr-grid cr-rack');
  const places = names.map((name, pair) => {
    const b = button(rack, '', () => play('place', pair));
    b.dataset.place = pair;
    add(b, 'span', name);
    add(b, 'strong');
    return b;
  });
  const decide = add(root, 'div', '', 'wb-row');
  for (const action of (menu ? ['cross', 'take'] : ['take', 'cross'])) {
    const label = action === 'cross' ? 'Cross it out' : menu ? 'Add order' : 'Take photo';
    button(decide, label, () => play(action)).dataset.decision = action;
  }
  const reset = button(root, 'Start this rack again', () => {
    state = startRack(job);
    paint();
    turn.focus();
  });

  function play(action, value) {
    state = move(job, state, action, value);
    paint();
    if ((action === 'take' || action === 'cross') && decide.hidden) reset.focus();
  }
  function paint() {
    const {total, complete} = countRack(job, state);
    turn.textContent = state.turned ? (menu ? 'Group by bun' : 'Group by hat') : (menu ? 'Group by filling' : 'Group by bow');
    cards.forEach((card, i) => {
      card.setAttribute('aria-pressed', String(i === state.hand));
      card.setAttribute('aria-disabled', String(state.filed.includes(i)));
    });
    for (const b of guess.children) {
      b.setAttribute('aria-pressed', String(state.guess === Number(b.textContent)));
      b.setAttribute('aria-disabled', String(state.guess !== null));
    }
    const order = layout(job, state.turned);
    rack.style.setProperty('--columns', state.turned ? job.rows.length : job.cols.length);
    if (rack.dataset.turned !== String(state.turned)) {
      rack.append(...order.map(i => places[i]));
      rack.dataset.turned = state.turned;
    }
    places.forEach((b, i) => {
      const pile = stack(job, state, i);
      const crossed = state.crossed === i;
      b.setAttribute('aria-pressed', String(i === state.target));
      b.classList.toggle('cr-filled', filled(job, state, i));
      b.classList.toggle('cr-crossed', crossed);
      b.lastChild.textContent = crossed ? '× Off' : pile.length ? pile.join(' + ') : filled(job, state, i) ? '✓ Photo' : 'Empty';
    });
    count.textContent = job.rows.length + ' × 3 = ' + names.length + ' places. Different pairs so far · ' + total + '.';
    text.textContent = message(job, state, menu);
    decide.hidden = state.target === null;
    reset.hidden = !complete && !state.filed.length && state.hand === null && state.guess === null;
  }
  paint();
}

export function mountCostume(root, prefs) {
  const tabs = add(root, 'div', '', 'wb-row');
  const supports = add(root, 'div', '', 'wb-row');
  function option(label, cls, checked) {
    const node = add(supports, 'label');
    const box = add(node, 'input');
    box.type = 'checkbox';
    box.checked = checked;
    node.append(label);
    box.onchange = () => root.classList.toggle(cls, box.checked);
    box.onchange();
  }
  option('Pictures', 'cr-pictures', prefs?.math === 'pictures');
  option('Work it out', 'cr-work', prefs?.math === 'work');
  option('More words', 'cr-words', prefs?.reading !== 'short');
  const help = add(root, 'details');
  add(help, 'summary', 'Pip shows two coats');
  add(help, 'p', 'Keep the coat. Change the button. Then try the next coat.');
  const steps = add(help, 'div');
  steps.setAttribute('aria-live', 'polite');
  let step = 0;
  const example = ['Short coat · round button', 'Short coat · star button', 'Long coat · round button', 'Long coat · star button'];
  button(help, 'Next picture', () => {
    if (step === example.length) {
      step = 0;
      steps.replaceChildren();
    }
    const pic = add(steps, 'div', '', 'wb-row');
    const buttonMark = step % 2 ? '<path d="M30 19l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>' : '<circle cx="30" cy="29" r="8"/>';
    pic.innerHTML = `<svg aria-hidden="true" viewBox="0 0 60 54" stroke="#462337" stroke-width="2">
      <path fill="${step < 2 ? '#41998a' : '#b46954'}" d="M23 4l7 9 7-9 13 5 8 22-10 4-6-12 3 ${step < 2 ? 15 : 27}H15L18 23l-6 12-10-4 8-22Z"/>
      <g fill="#ffd65c">${buttonMark}</g></svg>`;
    add(pic, 'span', example[step++]);
    if (step === example.length) add(steps, 'p', 'Both coats got both buttons. Four pairs!');
  });

  const panels = Object.keys(jobs).map(id => {
    const tab = button(tabs, jobs[id].title, () => show(id));
    tab.dataset.job = id;
    const pane = add(root, 'div');
    pane.dataset.rack = id;
    board(pane, id);
    return {id, tab, pane};
  });
  function show(id) {
    for (const panel of panels) {
      panel.pane.hidden = panel.id !== id;
      panel.tab.setAttribute('aria-pressed', String(!panel.pane.hidden));
    }
  }
  show(prefs?.math === 'plan' ? 'torn' : 'one');
}
