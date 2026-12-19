import {histories, knocks, pathsAt, rainOrder} from './sound-paths-core.mjs';

function add(root, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  root.append(el);
  return el;
}
function button(root, text, act, cls) {
  const b = add(root, 'button', text, cls);
  b.type = 'button';
  b.onclick = act;
  return b;
}
function reply(root) {
  const p = add(root, 'p');
  p.setAttribute('role', 'status');
  return p;
}
function help(root, title, text) {
  const d = add(root, 'details');
  add(d, 'summary', title);
  add(d, 'p', text);
  return d;
}

// Authored paper cutouts. Every illustration has an adjacent text equivalent.
const land = '<path fill="#91ab69" d="M-2 48Q24 34 60 46T122 43V72H-2Z"/>';
const pool = '<path fill="#ba9765" d="M-2 22Q60 76 122 22V72H-2Z"/>';
const hill = '<path fill="#d1bc7e" d="M-2 59Q28 43 72 59L122 51V72H-2Z"/>';
const pictures = {
  pot: land + '<path fill="#d37849" d="M35 20H85L76 58H44Z"/><rect fill="#f69e63" x="29" y="16" width="62" height="10" rx="4"/>',
  picnic: land + '<path fill="#d59e63" d="M21 22H27V56H21ZM93 22H99V56H93Z"/><path fill="#b15139" d="M9 24L60 5L111 24Z"/><path d="M38 39H82M44 39V56M76 39V56"/>',
  window: '<path fill="#ffe4a0" d="M-1-1H121V71H-1Z"/><path fill="#93d6e2" d="M21 4H99V43H21ZM60 4V43M21 23H99"/><rect x="16" y="46" width="88" height="15" fill="#ad734c" rx="5"/>',
  school: '<path fill="#a7bd84" d="M-1-1H121V71H-1Z"/><path fill="#fbdda6" d="M6 5H114V65H6ZM19 5V65M101 5V65M6 35H40M80 35H114M60 5V21M60 49V65"/>',
  house: '<path fill="#a7bd84" d="M-1-1H121V71H-1Z"/><path fill="#f8ce99" d="M15 5H105V65H15ZM15 32H40M80 38H105M35 5V32M84 38V65M59 5V21M59 49V65"/>',
  join: '<g fill="#3695bc"><circle cx="17" cy="24" r="5"/><circle cx="27" cy="41" r="5"/><circle cx="39" cy="16" r="5"/><circle cx="92" cy="33" r="17"/></g><path d="M45 33H66L58 25M66 33L58 41"/>',
  rain: '<path fill="#fdfcf2" d="M8 27Q2 7 31 12Q48 -6 68 12Q93 4 109 27Z"/><path stroke="#1d628c" stroke-width="4" d="M24 37L19 52M47 45L42 60M70 37L65 52M93 45L88 60"/>',
  fill: pool + '<path fill="#4a9fc5" d="M20 38Q60 60 100 38Z"/>',
  shrink: pool + '<path fill="#4a9fc5" d="M42 46Q60 53 78 46Z"/><path stroke-dasharray="4 5" d="M20 38H100"/>',
  heaps: land + hill + '<path fill="#fffceb" d="M13 37Q6 19 28 21C34 -4 64 0 70 17Q92 6 93 24Q108 19 109 37Z"/>',
  puffs: hill + '<path fill="#fffceb" d="M4 33Q6 19 18 20Q24 -7 40 12Q57 8 58 33ZM66 44Q61 31 76 31Q85 7 98 25Q113 23 115 44Z"/>',
  sheet: land + hill + '<path fill="#ebe9ea" d="M-5 13Q35 10 65 13T125 13V36Q82 39 63 36T-5 36Z"/>',
  blanket: hill + '<path fill="#dedce4" d="M-4 20Q20 17 48 20T124 20V44Q80 41 53 44T-4 44Z"/>',
  crop: '<path fill="#fbf6e9" d="M-2 -2H122V72H-2Z"/><path d="M13 21V10H24M96 10H107V21M13 49V60H24M96 60H107V49"/>',
};
const centerRoom = '<rect fill="#fffde3" x="40" y="21" width="40" height="28"/>';
function sketch(root, ink) {
  const frame = add(root, 'span', '', 'sp-ink');
  frame.setAttribute('aria-hidden', 'true');
  // Only local SVG constants. No form values, stored data or user text.
  frame.innerHTML = '<svg viewBox="0 0 120 70" fill="none" stroke="#553e32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' + ink + '</svg>';
  return frame;
}
function choose(root, items, answer) {
  const tray = add(root, 'div', '', 'sp-picks');
  const buttons = items.map(([text, ink], i) => {
    const b = button(tray, '', () => {
      buttons.forEach((part, n) => part.setAttribute('aria-pressed', String(n === i)));
      answer(i);
    });
    b.setAttribute('aria-pressed', 'false');
    if (ink) sketch(b, ink);
    add(b, 'span', text);
    return b;
  });
  return buttons;
}

function shelter(root, home) {
  add(root, 'p', 'Hear thunder? Go inside a fully enclosed building like a school or house right away. Stay inside for at least 30 minutes after the last thunder.', 'sp-paper');
  add(root, 'p', 'Stay away from windows, doors, plumbing and corded devices.');
  add(root, 'p', home ? 'Pick the inner room in the sturdy house with plumbing. The open picnic shelter leaves you outside.' :
    'Pick the inner room in the sturdy school with electricity. The pot is only for our story.');
  add(root, 'p', 'Look down through the roof to find the inner room.');
  const inside = [home ? 'Inner room at home' : 'Inner room at school', (home ? pictures.house : pictures.school) + centerRoom];
  const seat = ['Seat by a window', pictures.window];
  const choices = home ? [seat, ['Picnic shelter', pictures.picnic], inside] : [inside, ['Pot outside', pictures.pot], seat];
  choose(root, choices, i => {
    note.textContent = choices[i] === inside ? 'This fully enclosed ' + (home ? 'house' : 'school') + ' gives shelter. Stay away from windows and doors. Lightning can travel through pipes and wires. Avoid plumbing and corded devices.' :
      choices[i] === seat ? 'Glass is too close. Move to the inner room, away from windows.' :
        'That’s still outside. Go inside the building right away, away from windows.';
  });
  const note = reply(root);
}

function rain(root) {
  add(root, 'p', 'Tiny cloud drops join into drops big enough to fall. Rainwater gathers in a dip. Tap the pictures in order.');
  const tray = add(root, 'div', '', 'sp-picks');
  const picked = [];
  const cards = [2, 0, 1].map(i => {
    const b = button(tray, '', () => {
      picked.push(i);
      const next = cards.find(part => !picked.includes(Number(part.dataset.stage)));
      update();
      (next ?? undo).focus();
    });
    sketch(b, [pictures.join, pictures.rain, pictures.fill][i]);
    add(b, 'span', rainOrder[i]);
    b.dataset.stage = i;
    return b;
  });
  const note = reply(root);
  const undo = button(root, 'Take one back', () => {
    const last = picked.pop();
    update();
    cards.find(part => Number(part.dataset.stage) === last).focus();
  });
  function update() {
    undo.disabled = !picked.length;
    cards.forEach(b => {
      const n = picked.indexOf(Number(b.dataset.stage));
      b.disabled = n >= 0;
      b.lastChild.textContent = (n < 0 ? '' : n + 1 + ' · ') + rainOrder[b.dataset.stage];
    });
    note.textContent = picked.map(i => rainOrder[i]).join(' → ');
    if (picked.length === 3) note.textContent += picked.every((n, i) => i === n) ?
      '. Water from the cloud reached the dip.' : '. Trace a drop from the cloud to the dip. What comes first?';

  }
  update();
  const later = add(root, 'div', '', 'sp-later');
  sketch(later, pictures.shrink);
  add(later, 'p', 'Later, the puddle is smaller. Dashes mark its old edge. The picture doesn’t tell us why it shrank.');
}

const clouds = [
  ['heaps', 'Several rounded tops share a flat bottom', 'cumulus'],
  ['sheet', 'A low, even layer across the sky', 'stratus'],
  ['blanket', 'Low, smooth cover from edge to edge', 'stratus'],
  ['crop', 'Only white fills this little square', 'too little'],
  ['puffs', 'Curved tops sit above short straight lines', 'cumulus'],
];
function classify(root, set) {
  add(root, 'p', 'Look at the whole shape. Cumulus clouds make puffy heaps with flatter bases. Stratus clouds lie low like a blanket.');
  add(root, 'p', 'Pick the feature that helps you tell, or say when the picture shows too little.');
  const holder = add(root, 'div');
  for (const [key, label, fit] of set) {
    const frame = add(holder, 'fieldset');
    add(frame, 'legend', 'Sky ' + holder.childElementCount);
    const drawing = sketch(frame, pictures[key]);
    drawing.removeAttribute('aria-hidden');
    drawing.setAttribute('role', 'img');
    drawing.setAttribute('aria-label', label);
    const kinds = ['cumulus', 'stratus', 'too little'];
    const labels = [['Puffy heaps'], ['Low blanket'], ['Too little']];
    choose(frame, labels, i => {
      note.textContent = fit === kinds[i] ? fit === 'too little' ? 'The edges are missing. Either shape could fit.' :
        label + ' → ' + fit + '.' : fit === 'too little' ? 'Can you see the whole shape in this crop?' :
          'Look again. Which edge can you trace? ' + label + '.';
    });
    const note = reply(frame);
  }
}

function strips(root, lengths, steps, names) {
  root.replaceChildren();
  const states = pathsAt(lengths, steps);
  states.forEach(({walked, left, first}, i) => {
    const line = add(root, 'div', '', 'sp-line');
    const caption = add(line, 'b', names[i] + ' · ' + (left ? left + ' left' : 'Arrived at ' + walked));
    if (first) caption.append(states.every(state => state.first) ? ' · Together' : ' · First');
    const tiles = add(line, 'div', '', 'sp-track');
    tiles.setAttribute('aria-hidden', 'true');
    for (let j = 5; j >= 0; j--) {
      const spot = add(tiles, 'span', j === 0 ? 'Dot' : j === lengths[i] ? 'Start' : '', j <= lengths[i] ? 'sp-route' : '');
      if (j === left) spot.classList.add('sp-marker');
    }
  });
}
function compare(root) {
  add(root, 'p', '“Can a longer wait tell me where the next flash will be?” asks Dot.');
  add(root, 'p', 'Thunder comes from all along a flash. The first sound gives a clue to its nearest part. Light gets to Dot almost at once.');
  add(root, 'p', 'Compare two drawings. Dot stays put. The air stays the same. Start both at their flashes and move one equal step per tap.');
  add(root, 'p', 'Look for the first sound, however loud or soft. The last rumble can come from farther along the flash.', 'sp-more');
  const board = add(root, 'div', '', 'sp-board');
  const lengths = [1, 3];
  const inputs = add(root, 'div', '', 'wb-row');
  let steps = 0;
  const names = ['A', 'B'];
  for (const [i, name] of names.entries()) {
    const label = add(inputs, 'label', 'Path ' + name + ' ');
    const pick = add(label, 'select');
    for (let j = 1; j <= 5; j++) add(pick, 'option', String(j));
    pick.value = lengths[i];
    pick.onchange = () => { lengths[i] = Number(pick.value); reset(); };
  }
  const row = add(root, 'div', '', 'wb-row');
  const next = button(row, 'Move both', () => { steps++; draw(); }, 'sp-go');
  const again = button(row, 'Reset', reset);
  const note = reply(root);
  function reset() { steps = 0; draw(); }
  function draw() {
    strips(board, lengths, steps, names);
    const end = Math.max(...lengths);
    const tie = lengths[0] === lengths[1];
    note.textContent = !steps ? 'Pick two lengths. Which sound will reach Dot first?' :
      steps < Math.min(...lengths) ? 'Step ' + steps + '. Both are still traveling.' :
      tie ? (end === 1 ? 'They arrive together. Try a longer path for B.' : 'They arrive together. Try a shorter path for B.') :
      steps < end ? 'One sound has arrived. Keep moving the other.' :
        (lengths[0] > lengths[1] ? 'A' : 'B') + ' took longer. Its nearest part was farther from Dot. Try trading lengths.';
    next.disabled = steps === end;
    if (next.disabled) again.focus();
  }
  reset();
  help(root, 'Hint', 'Line up the starts in time. Each tap moves both sounds one space until they reach Dot.');
  const demo = help(root, 'Show me two and four', 'Two steps have gone by. The first sound has reached Dot. The other still has two spaces to go.');
  strips(add(demo, 'div', '', 'sp-board'), [2, 4], 2, ['Two', 'Four']);
}

function guess(root) {
  add(root, 'p', 'Dot has two waits to the first thunder. One step, then three. What would you guess for the third?');
  const trial = add(root, 'div', '', 'sp-paper');
  add(trial, 'b', 'First · 1      Second · 3');
  const echo = reply(trial);
  echo.textContent = 'You can skip the guess.';
  const options = [['Shorter than 3'], ['About 3'], ['Longer than 3']];
  const picks = choose(root, options, i => { echo.textContent = 'Your guess · ' + options[i][0]; });
  const reveal = button(root, 'Open both endings', () => {
    endings.hidden = false;
    picks.forEach(b => { b.disabled = true; });
    reveal.hidden = true;
    title.focus();
  }, 'sp-go');
  const endings = add(root, 'div');
  endings.hidden = true;
  const title = add(endings, 'h3', 'Two endings and another try');
  title.tabIndex = -1;
  histories.forEach((row, i) => {
    if (i === 2) add(endings, 'b', 'Now change the middle wait');
    const strip = add(endings, 'div', '', 'sp-history');
    add(strip, 'b', row.join(' → '));
    add(strip, 'span', ['Two more than 3.', 'One less than 3.', 'Up to 4, then down to 2.'][i]);
  });
  add(endings, 'p', 'Even if your guess matched one ending, the other could happen too. Each flash can be in a different place. These waits can’t tell Dot which way a storm is going or what comes next.');
  add(endings, 'p', 'The first two rows begin exactly alike. The last row changes the middle wait to four.', 'sp-more');
}

function mallets(root) {
  add(root, 'p', 'A clear day in the valley. Which worker is farther from Dot? Dot stays put. The air stays the same.');
  add(root, 'p', 'Both mallets touch wood at Strike. Tap one step at a time until both knocks reach Dot. These waits are stretched for the drawing.');
  add(root, 'p', 'This isn’t a map to scale. It can’t tell us how far real knocks carry.');
  add(root, 'p', 'Dot sees each mallet strike almost at once. The sound still has air to cross.', 'sp-more');
  const workers = ['Pip', 'Bear'];
  let pair = 0, steps = 0;
  const images = add(root, 'div', '', 'sp-workers');
  const readouts = workers.map((name, i) => {
    const tile = add(images, 'div');
    add(tile, 'b', name + ' · Strike');
    const ears = i ? '<circle cx="20" cy="15" r="8"/><circle cx="44" cy="15" r="8"/>' : '<path d="M12 24L14 4L32 20L50 4L52 24Z"/>';
    sketch(tile, '<g fill="' + (i ? '#bd8051' : '#ed7c36') + '">' + ears +
      '<circle cx="32" cy="33" r="20"/></g><ellipse fill="#fff3cc" cx="38" cy="41" rx="11" ry="7"/><circle fill="#402c24" cx="41" cy="37" r="3"/><circle cx="37" cy="28" r="2" fill="#402c24"/>' +
      '<rect fill="#b66a39" x="66" y="41" width="48" height="22" rx="3"/><path d="M77 51H98M82 56H104"/><path stroke-width="6" d="M46 57L85 29"/><rect fill="#e5ad59" x="75" y="15" width="27" height="26" rx="4"/><path d="M65 28L59 23M108 30L115 24"/>');
    return add(tile, 'span');
  });
  const row = add(root, 'div', '', 'wb-row');
  const advance = button(row, 'One step', () => { steps++; draw(); }, 'sp-go');
  button(row, 'Replay', () => { steps = 0; draw(); });
  const caption = reply(root);
  const choices = choose(root, [['Pip is farther'], ['Bear is farther']], i => {
    const lengths = knocks[pair];
    const far = lengths.indexOf(4);
    answer.hidden = false;
    note.textContent = (i === far ? 'You picked the longer wait.' : 'That knock arrived first.') +
      ' The four-step wait belongs to ' + workers[far] + ', farther up the valley.';
    strips(board, lengths, 4, workers);
    const valley = add(board, 'div', '', 'sp-valley');
    add(valley, 'span', workers[far]);
    add(valley, 'span', workers[1 - far]);
    add(valley, 'span', 'Dot');
  });
  const answer = add(root, 'div');
  const note = reply(answer);
  const board = add(answer, 'div', '', 'sp-board');
  button(answer, 'Swap workers', () => { pair = 1 - pair; steps = 0; draw(); advance.focus(); });
  function draw() {
    const waits = knocks[pair];
    answer.hidden = true;
    readouts.forEach((field, i) => {
      field.textContent = steps >= waits[i] ? 'Knock! Step ' + waits[i] : !steps ? 'Contact' : 'Waiting…';
    });
    caption.textContent = !steps ? 'Start at contact.' : 'Step ' + steps + '. ' +
      workers.map((w, i) => w + (steps < waits[i] ? ' is waiting.' : ' · Knock at ' + waits[i] + '.')).join(' ') +
      (steps === 4 ? ' Who is farther?' : '');
    choices.forEach(b => {
      b.disabled = steps < 4;
      b.setAttribute('aria-pressed', 'false');
    });
    advance.disabled = steps === 4;
    if (advance.disabled) choices[0].focus();
  }
  draw();
  help(root, 'Hint', 'Compare the waits from contact to the first knock.');
  help(root, 'Show me two other workers', 'A knock from the barn takes two steps. One from the gate takes three. The gate is farther from our listener.');
}

export function mountSound(root, prefs, transfer = false) {
  const lab = add(root, 'section', '', 'sp-lab');
  const support = add(lab, 'label', '', 'sp-support');
  const more = add(support, 'input');
  more.type = 'checkbox';
  more.checked = prefs.reading !== 'short';
  support.append(' More words');
  more.onchange = () => lab.classList.toggle('sp-short', !more.checked);
  more.onchange();
  if (transfer) return mallets(lab);

  const pages = [
    ['Shelter at school', el => shelter(el, false)],
    ['Shelter at home', el => shelter(el, true)],
    ['From cloud to puddle', rain],
    ['Cloud shapes', el => classify(el, clouds.slice(0, 2))],
    ['Another sky', el => classify(el, clouds.slice(2))],
    ['Sound paths', compare],
    ['Dot’s second guess', guess],
  ];
  const sheets = pages.map(([name, render], i) => {
    const page = add(lab, 'section');
    page.hidden = i !== 0;
    const title = add(page, 'h2', name);
    title.tabIndex = -1;
    render(page);
    const nav = add(page, 'div', '', 'wb-row sp-nav');
    if (i) button(nav, 'Back', () => open(i - 1));
    if (i + 1 < pages.length) button(nav, 'Next · ' + pages[i + 1][0], () => open(i + 1), 'sp-go');
    return {page, title};
  });
  function open(index) {
    sheets.forEach(({page}, i) => { page.hidden = index !== i; });
    sheets[index].title.focus({preventScroll: true});
    lab.closest('dialog').scrollTop = 0;
  }
}
