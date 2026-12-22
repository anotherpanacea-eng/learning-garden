import {
  mats, marks, tiles, windowTile, startScenery, act, allMats, twoChanges, closeAccepted, feltBoth, stopTile,
  crateMats, chuteMarks, flourTile, startCrate, crateAct,
} from './sliding-scenery-core.mjs';

// Pip's sliding scenery (spec 707): a side-on toy runway in the Loft and a
// crate chute at the mill. Everything lives in memory for one opening.

const readingNames = {short: 'Short', longer: 'Full story', original: 'Original clues'};
const lower = mat => mats[mat].name.toLowerCase();
const markName = mark => marks[mark] || chuteMarks[mark];

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, text, click, data = {}) {
  const el = add(parent, 'button', text);
  el.type = 'button';
  el.onclick = click;
  Object.assign(el.dataset, data);
  return el;
}
function pressed(el, on) {
  el.setAttribute('aria-pressed', String(Boolean(on)));
}
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function readingOf(prefs) {
  return prefs?.reading in readingNames ? prefs.reading : 'longer';
}

// The reading choice changes words only. It is offered inside the fold so a
// player can switch without leaving the attempt.
function readingRow(parent, get, set) {
  const row = add(parent, 'div', '', 'wb-row ss-reading');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Reading');
  const buttons = Object.entries(readingNames).map(([id, label]) =>
    button(row, label, () => set(id), {reading: id}));
  return () => buttons.forEach(b => pressed(b, b.dataset.reading === get()));
}

// ----- Runway drawing --------------------------------------------------------

const NS = 'http://www.w3.org/2000/svg';
const RAMP = {x0: 6, y0: 34, x1: 86, y1: 96};
const TILE = 33;
const tileX = n => RAMP.x1 + TILE * (n - .5);
function svg(parent, cls, view) {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', view);
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('class', cls);
  parent.append(el);
  return el;
}
function draw(parent, html) {
  parent.insertAdjacentHTML('beforeend', html);
  return parent.lastElementChild;
}
const markAt = {high: .14, low: .56, top: .14, middle: .56};
function rampPoint(mark) {
  const t = markAt[mark];
  return [RAMP.x0 + (RAMP.x1 - RAMP.x0) * t, RAMP.y0 + (RAMP.y1 - RAMP.y0) * t];
}

// Texture shapes carry the mat's identity alongside its label.
function texture(kind, x0, x1, y) {
  if (kind === 'board' || kind === 'a') {
    return kind === 'board'
      ? `<path d="M${x0} ${y + 1.5}H${x1}M${x0} ${y + 4}H${x1}" stroke="#7a4a20" stroke-width="1"/>`
      : Array.from({length: Math.floor((x1 - x0) / 7)}, (_, i) =>
        `<path d="M${x0 + i * 7} ${y + 5}l5 -5" stroke="#4b3b2a" stroke-width="1.2"/>`).join('');
  }
  if (kind === 'felt') {
    let d = `M${x0} ${y + 3}`;
    for (let x = x0; x < x1; x += 8) d += `q2 -3 4 0t4 0`;
    return `<path d="${d}" fill="none" stroke="#5b2d5e" stroke-width="1.2"/>`;
  }
  const step = kind === 'rug' ? 5 : 8;
  return Array.from({length: Math.floor((x1 - x0) / step)}, (_, i) => kind === 'rug'
    ? `<circle cx="${x0 + 2 + i * step}" cy="${y + 3}" r="1.4" fill="#5a3216"/>`
    : `<path d="M${x0 + 2 + i * step} ${y + 1}l3 4M${x0 + 5 + i * step} ${y + 1}l-3 4" stroke="#2c4b3f" stroke-width="1.1"/>`).join('');
}
const matFill = {board: '#e9c48c', felt: '#d8c1dc', rug: '#c9966a', a: '#d9cfb8', b: '#c4d8c6'};
const matLetter = {board: 'B', felt: 'F', rug: 'R', a: 'A', b: 'B'};

function sledArt(crate) {
  const load = crate
    ? '<rect x="-12" y="-24" width="24" height="18" rx="2" fill="#c98b4a" stroke="#4d2a14" stroke-width="2"/><path d="M-12 -15H12M0 -24V-6" stroke="#4d2a14" stroke-width="1.5"/>'
    : '<path d="M3 -32a12 12 0 1 0 0 24a9 9 0 1 1 0 -24Z" fill="#fff2a8" stroke="#6b5216" stroke-width="2"/>';
  return `${load}<path d="M-15 -6H13Q18 -6 17 -1H-15Z" fill="#9a6232" stroke="#4d2a14" stroke-width="2"/>`;
}
function arrows() {
  return `<g class="ss-arrows" font-size="10" font-weight="bold" fill="#21323a">
    <path d="M-10 -40H20M14 -45L21 -40 14 -35" stroke="#21323a" stroke-width="2.4" fill="none"/>
    <text x="-10" y="-46">moving</text>
    <path d="M-4 4H-28M-22 -1L-29 4 -22 9" stroke="#8a1f2b" stroke-width="2.4" fill="none"/>
    <text x="-52" y="18">friction</text></g>`;
}

function runway(parent, {crate = false, window: win}) {
  const pic = svg(parent, 'ss-runway', '0 0 360 178');
  const [hx, hy] = rampPoint(crate ? 'top' : 'high'), [lx, ly] = rampPoint(crate ? 'middle' : 'low');
  const words = crate ? ['top', 'mid'] : ['high', 'low'];
  draw(pic, `<g stroke-linejoin="round">
    <path d="M${RAMP.x0} ${RAMP.y0}L${RAMP.x1} ${RAMP.y1}H${RAMP.x0}Z" fill="#b98352" stroke="#4d2a14" stroke-width="2"/>
    <rect x="${RAMP.x1}" y="102" width="${TILE * tiles}" height="14" fill="#fff4d6" stroke="#4d2a14" stroke-width="1.5"/>
    ${Array.from({length: tiles}, (_, i) => `<path d="M${RAMP.x1 + TILE * (i + 1)} 102V116" stroke="#4d2a14"/>
      <text x="${tileX(i + 1)}" y="129" text-anchor="middle" font-size="12" font-weight="bold" fill="#2b1d12">${i + 1}</text>`).join('')}
    <path d="M${hx} ${hy}l-6 -8M${lx} ${ly}l-6 -8" stroke="#2b1d12" stroke-width="2"/>
    <text x="${hx - 6}" y="${hy - 11}" font-size="10" font-weight="bold" fill="#2b1d12" text-anchor="middle">${words[0]}</text>
    <text x="${lx - 12}" y="${ly - 10}" font-size="10" font-weight="bold" fill="#2b1d12" text-anchor="middle">${words[1]}</text>
  </g>`);
  const mat = draw(pic, '<g class="ss-mat"></g>');
  const goal = draw(pic, '<g class="ss-goal"></g>');
  const flags = draw(pic, '<g class="ss-flags"></g>');
  const sled = draw(pic, `<g class="ss-sled">${sledArt(crate)}${arrows()}</g>`);
  const motion = sled.querySelector('.ss-arrows');
  let timer = 0;
  function at([x, y]) {
    sled.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.2)`);
  }
  function setMat(kind) {
    mat.innerHTML = `<rect x="${RAMP.x1}" y="96" width="${TILE * tiles}" height="6" fill="${matFill[kind]}" stroke="#4d2a14"/>${texture(kind, RAMP.x1 + 2, RAMP.x1 + TILE * tiles - 2, 96.5)}`;
  }
  function setGoal(tile) {
    const x = tileX(tile);
    goal.innerHTML = crate
      ? `<path d="M${x + TILE / 2} 30V102" stroke="#2b1d12" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="M${x + TILE / 2 - 9} 30h18l-3 -14h-12Z" fill="#fffdf4" stroke="#2b1d12" stroke-width="2"/>
        <text x="${x + TILE / 2}" y="12" font-size="10" font-weight="bold" text-anchor="middle" fill="#2b1d12">flour</text>`
      : `<path d="M${x} 26V96" stroke="#2b1d12" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="${x - 10}" y="2" width="20" height="22" rx="9" fill="#bfe3f0" stroke="#2b1d12" stroke-width="2"/>
        <path d="M${x} 3V24M${x - 10} 14H${x + 10}" stroke="#2b1d12" stroke-width="1.5"/>`;
  }
  function setFlags(runs) {
    const stacks = {};
    flags.innerHTML = runs.map(run => {
      const n = stacks[run.tile] = (stacks[run.tile] || 0) + 1;
      const x = tileX(run.tile), y = 120 + n * 14;
      const low = run.mark === 'low' || run.mark === 'middle';
      return `<g>${n === 1 ? `<path d="M${x} 131l-4 4h8Z" fill="#2b1d12"/>` : ''}
        <rect x="${x - 14}" y="${y}" width="26" height="13" rx="2" fill="${low ? '#fffdf4' : '#ffe08a'}" stroke="#2b1d12" stroke-width="1.5" stroke-dasharray="${low ? '3 2' : 'none'}"/>
        <text x="${x - 1}" y="${y + 10}" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#2b1d12">${matLetter[run.mat]}${low ? '↓' : '↑'}${run.tile}</text></g>`;
    }).join('');
  }
  function rest(run, mark) {
    cancelAnimationFrame(timer);
    if (run) {
      at([tileX(run.tile), 96]);
      motion.style.display = still() ? '' : 'none';
    } else {
      at(rampPoint(mark));
      motion.style.display = 'none';
    }
  }
  // Slide from the mark down the ramp and along the mat, then call done().
  function slide(mark, tile, done) {
    if (still()) {
      at([tileX(tile), 96]);
      motion.style.display = '';
      done();
      return;
    }
    const from = rampPoint(mark), foot = [RAMP.x1 + 4, 96], to = [tileX(tile), 96];
    const ramp = 320, run = 220 + tile * 90, begin = performance.now();
    motion.style.display = 'none';
    const frame = now => {
      const t = now - begin;
      if (t < ramp) {
        const k = t / ramp;
        at([from[0] + (foot[0] - from[0]) * k * k, from[1] + (foot[1] - from[1]) * k * k]);
      } else if (t < ramp + run) {
        const k = (t - ramp) / run, ease = 1 - (1 - k) * (1 - k);
        motion.style.display = '';
        at([foot[0] + (to[0] - foot[0]) * ease, 96]);
      } else {
        at(to);
        motion.style.display = 'none';
        done();
        return;
      }
      timer = requestAnimationFrame(frame);
    };
    timer = requestAnimationFrame(frame);
  }
  return {setMat, setGoal, setFlags, rest, slide};
}

// ----- Loft words ------------------------------------------------------------

const intro = {
  ready: {
    short: 'Pip has a spare star sled on a plain table.',
    longer: 'Before the runway, Pip shows what a push, a pull and friction look like with a spare star sled on a plain table.',
  },
  mats: {
    short: 'Mira wants the moon to stop at the window, tile 4. Pip keeps sending it past.',
    longer: 'Mira wants the painted moon to glide onto the stage and stop at the window mark on tile 4. Pip keeps sending it sailing past. Try three mats with the same sled from the same high mark.',
    original: 'Mira’s stage note: “Moon glides in from the left. Stops under the window, tile 4. Not past it!”',
  },
  pip: {
    short: 'Pip ran two mats. Pip says: “The board slides three times as far!”',
    longer: 'Pip shows two marker cards already on the runway: the polished board stopped on tile 6, the felt cloth stopped on tile 2. Pip says: “The board slides three times as far!”',
    original: 'Pip’s marker cards, in Pip’s scrawl: “Board 6. Felt 2. Board wins!”',
  },
  close: {
    short: 'Mira moves the window to tile 3. You may change the mat and the mark.',
    longer: 'Mira moves the window mark to tile 3, nearer the wings. Now you may change the mat and the release mark.',
    original: 'Mira’s stage note, crossed out and written again: “Window at tile 3 now. Nearer the wings.”',
  },
};
function introText(id, reading) {
  const words = intro[id];
  if (reading === 'short') return words.short;
  return reading === 'original' && words.original ? words.longer + ' ' + words.original : words.longer;
}
const steps = [
  {short: 'Push. The sled goes away from Pip’s paw.', longer: 'Push. Pip pushes the star sled and it goes away from Pip’s paw. The arrow labelled push points away.'},
  {short: 'Pull. The string brings the sled back.', longer: 'Pull. Pip pulls the string and the sled comes back. The arrow labelled pull points toward Pip.'},
  {short: 'On a rough cloth the sled slows and stops. The cloth rubs against the sled. That rubbing works against the way it moves.',
    longer: 'Pip gives one more push, this time on a rough cloth. The sled slows and stops. The arrow along its path says moving. The short arrow against it says friction. The cloth rubs against the sled. That rubbing works against the way it moves.'},
  {short: 'Your turn. Push or pull? Then find friction.', longer: 'Your turn. Tap push or pull for each nudge below. Then put the friction label on one of the two arrows.'},
];
const helpSteps = [
  'A second star sled has its own little runway with two mats: felt cloth and rough rug.',
  '1. Both mats get a run from the same mark, the low mark.',
  '2. The only change is the mat. Same star sled, same low mark.',
  '3. Compare where each stopped. Felt cloth: tile 2. Rough rug: tile 1. The rug rubbed more and stopped the sled sooner.',
];

function runLine(run) {
  return mats[run.mat].name + ' · ' + marks[run.mark] + ' · stopped on tile ' + run.tile + '.';
}
function sideOf(tile, goal) {
  return tile === goal ? 'at the window' : tile > goal ? 'past the window' : 'short of the window';
}

function statusText(id, c, s) {
  const r = c.reply;
  if (id === 'ready') {
    if (!r) return 'Press Next to watch Pip’s star sled.';
    if (r.code === 'step') return 'Step ' + Math.min(c.step + 1, 3) + (c.step === 3 ? ' done. Your turn below.' : ' of 3.');
    if (r.code === 'nudge-wrong') return r.nudge === 'away'
      ? 'This sled is moving away from Pip’s paw. A pull would bring it toward Pip. Try again.'
      : 'This sled is coming toward Pip. A push would send it away. Try again.';
    if (r.code === 'nudge-right') return r.nudge === 'away' ? 'Push. The sled moves away from Pip’s paw.' : 'Pull. The sled comes toward Pip.';
    if (r.code === 'arrow-wrong') return 'Arrow 1 points the way the sled is going. That one shows moving. Try the other arrow.';
    return 'Friction. Arrow 2 points back against the way the sled moves.';
  }
  if (!r) {
    if (id === 'mats') return 'Make a guess, or choose Not sure. Then choose a mat and let go.';
    if (id === 'pip') return 'Pip waits for your reply.';
    return 'Mira’s window is on tile 3 now.';
  }
  if (r.code === 'predict') return c.predict === 'unsure' ? 'Not sure is a fine start. Now let the mats go.' : 'You picked the ' + lower(c.predict) + '. Now let the mats go.';
  if (id === 'mats' && r.code === 'run') {
    let line = runLine(r.run);
    if (allMats(c.runs)) {
      line += ' More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.';
      if (c.predict && c.predict !== 'unsure' && c.predict !== 'felt') {
        const tile = stopTile(c.predict, 'high');
        line += ' You picked the ' + lower(c.predict) + '. It stopped on tile ' + tile + ', ' + sideOf(tile, windowTile.mats) + '.';
      }
    } else line += ' That is ' + sideOf(r.run.tile, windowTile.mats) + '.';
    return line;
  }
  if (id === 'mats' && r.code === 'use') {
    const tile = stopTile(r.mat, 'high');
    return 'Mira lays the ' + lower(r.mat) + ' for the show rehearsal. It stops the moon on tile ' + tile + ', ' + sideOf(tile, windowTile.mats) + '.';
  }
  if (id === 'pip') {
    if (r.code === 'reply-agree') return 'Pip grins. “Shall we check where I let go?”';
    if (r.code === 'reply-see' || r.code === 'reply-unfair') {
      const reveal = 'The board went from the high mark. The cloth went from the low mark.';
      return r.code === 'reply-unfair' ? reveal + ' What did Pip change besides the mat?' : reveal;
    }
    if (r.code === 'changed-mark') return 'Two things changed. We can’t tell which one made the difference. Try the felt cloth from the high mark.';
    if (r.code === 'changed-mat') return 'The mat did change. That is the change Pip meant to test. What else changed?';
    if (r.code === 'changed-sled') return 'Pip used the same sled both times. What else changed?';
    if (r.code === 'run') {
      let line = runLine(r.run);
      if (r.run.mat === 'felt' && r.run.mark === 'high' && c.runs.some(x => x.mat === 'board' && x.mark === 'high')) {
        line += ' The board still went farther, but 6 and 4. Three times as far came from changing two things.';
      }
      return line;
    }
  }
  if (id === 'close') {
    if (r.code === 'answer-yes') return 'You said yes. Let the mats go from the high mark to check.';
    if (r.code === 'answer-no') return 'You said no. Let the mats go from the high mark to check.';
    if (r.code === 'answer-unsure') return 'Not sure is fine. Let the mats go from the high mark to find out.';
    if (r.code === 'run') {
      let line = runLine(r.run);
      line += closeAccepted(r.run) ? ' That stops at Mira’s window.' : ' That is ' + sideOf(r.run.tile, windowTile.close) + '.';
      if (twoChanges(r.before, r.run)) line += ' Pip notes: “That changed the mat and the mark together.”';
      const high = Object.keys(mats).every(mat => c.runs.some(x => x.mat === mat && x.mark === 'high'));
      if (high && r.run.mark === 'high') line += ' From the high mark the stops are 6, 4 and 2. None stops on 3.';
      if (r.run.mat === 'felt' && feltBoth(c.runs)) line += ' Felt cloth can’t stop at 3 from either mark (4 or 2).';
      return line;
    }
    if (r.code === 'use') return 'Mira keeps the ' + lower(r.mat) + ' from the ' + marks[r.mark] + ' for the rehearsal. It stops on tile ' + r.tile + ', ' + sideOf(r.tile, windowTile.close) + '.';
  }
  return '';
}

// ----- Get ready pictures ----------------------------------------------------

const table = '<path d="M4 60H196" stroke="#4d2a14" stroke-width="3"/><path d="M14 46q-8 -8 0 -14q6 -2 10 4q8 -6 12 2q4 8 -6 10q-8 4 -16 -2Z" fill="#c98b4a" stroke="#4d2a14" stroke-width="2"/>';
const star = x => `<g transform="translate(${x} 0)"><path d="M-12 59H12" stroke="#4d2a14" stroke-width="4"/><path d="M0 34l4 8 9 1-6 6 2 9-9-4-9 4 2-9-6-6 9-1Z" fill="#ffd65c" stroke="#4d2a14" stroke-width="2"/></g>`;
const label = (x, y, text, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="12" font-weight="bold" text-anchor="${anchor}" fill="#21323a">${text}</text>`;
const arrowRight = (x0, x1, y, color = '#21323a') => `<path d="M${x0} ${y}H${x1}M${x1 - 7} ${y - 5}L${x1} ${y} ${x1 - 7} ${y + 5}" stroke="${color}" stroke-width="2.6" fill="none"/>`;
const arrowLeft = (x0, x1, y, color = '#21323a') => `<path d="M${x0} ${y}H${x1}M${x1 + 7} ${y - 5}L${x1} ${y} ${x1 + 7} ${y + 5}" stroke="${color}" stroke-width="2.6" fill="none"/>`;
const readyPictures = [
  `${table}${star(130)}${arrowRight(70, 110, 24)}${label(90, 16, 'push')}`,
  `${table}${star(80)}<path d="M36 44Q52 52 68 48" stroke="#4d2a14" stroke-width="1.6" fill="none"/>${arrowLeft(140, 100, 24)}${label(120, 16, 'pull')}`,
  `${table}<path d="M60 60H196" stroke="#5a3216" stroke-width="5" stroke-dasharray="2 4"/>${star(150)}${arrowRight(84, 132, 24)}${label(108, 16, 'moving')}${arrowLeft(182, 166, 72, '#8a1f2b')}${label(174, 90, 'friction')}`,
  `${table}${star(110)}`,
];
const nudgePicture = {
  away: `${table}${star(120)}<path d="M84 44h-14M88 52h-16" stroke="#21323a" stroke-width="2"/>${label(150, 22, 'going away')}`,
  toward: `${table}${star(120)}<path d="M146 44h14M142 52h16" stroke="#21323a" stroke-width="2"/>${label(80, 22, 'coming back')}`,
};
function arrowPicture(placed) {
  return `${table}<path d="M60 60H196" stroke="#5a3216" stroke-width="5" stroke-dasharray="2 4"/>${star(130)}
    ${arrowRight(80, 122, 24)}${label(100, 14, 'Arrow 1')}${arrowLeft(166, 148, 72)}${label(164, 92, 'Arrow 2')}
    ${placed ? label(178, 48, 'friction') : ''}`;
}

function picture(parent, html) {
  const pic = svg(parent, 'ss-picture', '0 0 200 96');
  pic.innerHTML = html;
  return pic;
}

// ----- Loft fold -------------------------------------------------------------

function helpFold(pane, getStep, next) {
  const help = add(pane, 'details', '', 'ss-help');
  help.dataset.help = '';
  const opener = add(help, 'summary', 'Check where Pip let go');
  const words = add(help, 'p');
  words.setAttribute('aria-live', 'polite');
  const pic = svg(help, 'ss-picture', '0 0 200 74');
  const go = button(help, 'Next', next, {helpNext: ''});
  help.addEventListener('toggle', () => {
    if (!help.open && help.contains(document.activeElement)) opener.focus();
  });
  return () => {
    const step = getStep();
    words.textContent = helpSteps[step];
    const row = (y, kind, tile, name) => {
      const x = 52 + 18 * (tile - .5);
      return `<path d="M8 ${y - 22}L48 ${y}H8Z" fill="#b98352" stroke="#4d2a14" stroke-width="1.5"/>
        <rect x="48" y="${y - 4}" width="144" height="5" fill="${matFill[kind]}" stroke="#4d2a14"/>${texture(kind, 50, 190, y - 4)}
        <text x="8" y="${y + 13}" font-size="10" font-weight="bold" fill="#21323a">${name}</text>
        ${Array.from({length: 8}, (_, i) => `<text x="${52 + 18 * (i + .5)}" y="${y + 13}" font-size="9" text-anchor="middle" fill="#2b1d12">${i + 1}</text>`).join('')}
        <g transform="translate(${step >= 2 ? x : 30} ${step >= 2 ? y - 5 : y - 13})"><path d="M0 -12l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1Z" fill="#ffd65c" stroke="#4d2a14" stroke-width="1.5"/></g>`;
    };
    pic.innerHTML = step ? row(32, 'felt', 2, 'felt') + row(66, 'rug', 1, 'rug') : row(32, 'felt', 0, 'felt') + row(66, 'rug', 0, 'rug');
    pic.style.display = step ? '' : 'none';
    go.textContent = step === 3 ? 'Start the example again' : 'Next';
  };
}

export function mountScenery(root, prefs) {
  let state = startScenery(prefs);
  let reading = readingOf(prefs);
  const paints = [];
  root.classList.add('ss-fold');
  const paintReading = readingRow(root, () => reading, id => {
    reading = id;
    paint();
  });
  add(root, 'p', 'For grown-ups: the stopping tiles are an invented model. They show only that more rubbing stops a sliding thing sooner, not real measurements.', 'ss-note');
  const picker = add(root, 'div', '', 'wb-row ss-cases');
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Cases');
  const caseNames = {ready: 'Get ready', mats: 'Three mats', pip: 'Pip’s longer run', close: 'A close entrance'};
  const tabs = Object.entries(caseNames).map(([id, name]) => button(picker, name, () => {
    state = act(state, 'show', id);
    paint();
  }, {case: id}));
  const panes = {};
  for (const id of Object.keys(caseNames)) {
    panes[id] = add(root, 'section', '', 'ss-pane');
    panes[id].dataset.pane = id;
    panes[id].setAttribute('aria-label', caseNames[id]);
  }
  function play(action, value) {
    state = act(state, action, value);
    paint();
  }

  // Get ready
  {
    const pane = panes.ready;
    const words = add(pane, 'p');
    const pic = picture(pane, readyPictures[0]);
    const stepWords = add(pane, 'p', '', 'ss-step');
    button(pane, 'Next', () => play('next'), {next: ''});
    const status = add(pane, 'p');
    status.setAttribute('role', 'status');
    add(pane, 'h3', 'Push or pull?');
    const nudges = Object.keys(nudgePicture).map(nudge => {
      const box = add(pane, 'div', '', 'ss-nudge');
      box.dataset.nudge = nudge;
      picture(box, nudgePicture[nudge]);
      const row = add(box, 'div', '', 'wb-row');
      const forces = ['push', 'pull'].map(force => button(row, force === 'push' ? 'Push' : 'Pull',
        () => play('nudge', {nudge, force}), {force}));
      return {nudge, forces};
    });
    add(pane, 'h3', 'Where does the friction label go?');
    const arrowPic = picture(pane, arrowPicture(false));
    const arrowRow = add(pane, 'div', '', 'wb-row');
    const arrowsButtons = [['along', 'Arrow 1 · points the way it goes'], ['against', 'Arrow 2 · points back']]
      .map(([arrow, text]) => button(arrowRow, text, () => play('arrow', arrow), {arrow}));
    paints.push(() => {
      const c = state.ready;
      words.textContent = introText('ready', reading);
      pic.innerHTML = readyPictures[c.step];
      stepWords.textContent = steps[c.step][reading === 'short' ? 'short' : 'longer'];
      status.textContent = statusText('ready', c, state);
      for (const {nudge, forces} of nudges) forces.forEach(b => pressed(b, c.nudges[nudge] === b.dataset.force));
      arrowPic.innerHTML = arrowPicture(c.arrow === 'against');
      arrowsButtons.forEach(b => pressed(b, c.arrow === b.dataset.arrow));
    });
  }

  // The three runway cases share one layout.
  for (const id of ['mats', 'pip', 'close']) {
    const pane = panes[id];
    const words = add(pane, 'p');
    let predict = [], answers = [];
    if (id === 'mats') {
      const ask = add(pane, 'fieldset');
      add(ask, 'legend', 'Which mat will stop the moon at the window?');
      const row = add(ask, 'div', '', 'wb-row');
      predict = ['board', 'felt', 'rug', 'unsure'].map(p =>
        button(row, p === 'unsure' ? 'Not sure' : mats[p].name, () => play('predict', p), {predict: p}));
    }
    if (id === 'close') {
      const ask = add(pane, 'fieldset');
      add(ask, 'legend', 'Can any mat stop at tile 3 from the high mark?');
      const row = add(ask, 'div', '', 'wb-row');
      answers = [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']].map(([a, text]) =>
        button(row, text, () => play('answer', a), {answer: a}));
    }
    let replies = [], changed = [], check = null, changedBox = null;
    if (id === 'pip') {
      const row = add(pane, 'div', '', 'wb-row');
      replies = [['agree', 'I agree'], ['see', 'I need to see where you let go'], ['unfair', 'That wasn’t fair']]
        .map(([reply, text]) => button(row, text, () => play('reply', reply), {reply}));
      check = button(pane, 'Yes, let’s check', () => play('check'));
      changedBox = add(pane, 'fieldset');
      add(changedBox, 'legend', 'What did Pip change besides the mat?');
      const pick = add(changedBox, 'div', '', 'wb-row');
      changed = [['mat', 'the mat'], ['mark', 'the release mark'], ['sled', 'the sled']]
        .map(([value, text]) => button(pick, text, () => play('changed', value), {changed: value}));
    }
    const track = runway(pane, {window: windowTile[id]});
    const goal = add(pane, 'p', '', 'ss-window');
    if (id !== 'pip') {
      goal.dataset.window = '';
      goal.dataset.tile = String(windowTile[id]);
      goal.textContent = 'Mira’s window mark · tile ' + windowTile[id];
      track.setGoal(windowTile[id]);
    } else goal.textContent = 'Pip lets go from the high mark now.';
    const matRow = add(pane, 'div', '', 'wb-row');
    matRow.setAttribute('role', 'group');
    matRow.setAttribute('aria-label', 'Mat');
    const matButtons = (id === 'pip' ? ['board', 'felt'] : Object.keys(mats)).map(mat =>
      button(matRow, mats[mat].name, () => play('mat', mat), {mat}));
    let markButtons = [];
    if (id === 'close') {
      const markRow = add(pane, 'div', '', 'wb-row');
      markRow.setAttribute('role', 'group');
      markRow.setAttribute('aria-label', 'Release mark');
      markButtons = Object.keys(marks).map(mark =>
        button(markRow, mark === 'high' ? 'High mark' : 'Low mark', () => play('mark', mark), {mark}));
    }
    const release = button(pane, id === 'close' ? 'Let go' : 'Let go from the high mark', () => {
      const c = state[id], mark = id === 'close' ? c.mark : 'high';
      release.disabled = true;
      track.slide(mark, stopTile(c.mat, mark), () => {
        release.disabled = false;
        if (state.shown === id) play('release');
        else {
          const shown = state.shown;
          state = act(act(act(state, 'show', id), 'release'), 'show', shown);
          paint();
        }
      });
    }, {release: ''});
    const status = add(pane, 'p');
    status.setAttribute('role', 'status');
    const list = add(pane, 'ul', '', 'ss-markers');
    list.setAttribute('aria-label', 'Markers on the runway');
    let use = null;
    if (id !== 'pip') use = button(pane, '', () => play('use'), {use: ''});
    const paintHelp = helpFold(pane, () => state.help[id], () => play('help', id));
    let drawn = null;
    paints.push(() => {
      const c = state[id];
      words.textContent = introText(id, reading);
      predict.forEach(b => {
        pressed(b, c.predict === b.dataset.predict);
        b.disabled = c.runs.length > 0 && c.predict !== b.dataset.predict;
      });
      answers.forEach(b => pressed(b, c.answer === b.dataset.answer));
      replies.forEach(b => pressed(b, c.said === b.dataset.reply));
      if (check) check.hidden = !(c.said === 'agree' && !c.revealed);
      if (changedBox) {
        changedBox.hidden = !c.revealed;
        changed.forEach(b => pressed(b, c.changed === b.dataset.changed));
      }
      matButtons.forEach(b => pressed(b, c.mat === b.dataset.mat));
      markButtons.forEach(b => pressed(b, c.mark === b.dataset.mark));
      track.setMat(c.mat);
      track.setFlags(c.runs);
      const last = c.runs.at(-1);
      const key = JSON.stringify([c.runs, c.mat, c.mark]);
      if (drawn !== key && !release.disabled) {
        const fresh = last && (last.mat !== c.mat || last.mark !== (c.mark || 'high'));
        track.rest(fresh ? null : last, c.mark || 'high');
        drawn = key;
      }
      status.textContent = statusText(id, c, state);
      list.replaceChildren(...c.runs.map(run => {
        const item = document.createElement('li');
        Object.assign(item.dataset, {marker: '', mat: run.mat, mark: run.mark, tile: String(run.tile)});
        item.textContent = mats[run.mat].name + ' · ' + marks[run.mark] + ' · tile ' + run.tile;
        return item;
      }));
      if (use) {
        use.textContent = id === 'mats'
          ? 'Use the ' + lower(c.mat) + ' for the show'
          : 'Keep the ' + lower(c.mat) + ' from the ' + marks[c.mark] + ' for the rehearsal';
        pressed(use, id === 'mats' ? c.used === c.mat : c.used?.mat === c.mat && c.used?.mark === c.mark);
      }
      paintHelp();
    });
  }

  function paint() {
    tabs.forEach(tab => pressed(tab, tab.dataset.case === state.shown));
    for (const [id, pane] of Object.entries(panes)) pane.hidden = id !== state.shown;
    paintReading();
    paints.forEach(fn => fn());
  }
  paint();
}

// ----- Mill fold -------------------------------------------------------------

const changedNames = {crate: 'the crate', mark: 'the chute mark', mat: 'more than the mat'};
function crateLine(run) {
  const test = run.fair ? 'fair test' : 'not a fair comparison · changed: ' + run.changed.map(n => changedNames[n]).join(', ');
  return crateMats[run.mat] + ' · ' + chuteMarks[run.mark] + ' · stopped on tile ' + run.tile + ' · ' + test;
}

export function mountCrate(root, prefs) {
  let state = startCrate();
  let reading = readingOf(prefs);
  root.classList.add('ss-fold');
  const paintReading = readingRow(root, () => reading, id => {
    reading = id;
    paint();
  });
  const words = add(root, 'p');
  add(root, 'p', 'For grown-ups: the stopping tiles are an invented model, not real measurements.', 'ss-note');
  const setup = add(root, 'fieldset');
  add(setup, 'legend', 'Set up the test');
  const toggles = [['crate', 'Same crate'], ['mark', 'Same chute mark'], ['mat', 'Only the mat changes']].map(([name, text]) => {
    const row = add(setup, 'label', '', 'ss-toggle');
    const box = add(row, 'input');
    box.type = 'checkbox';
    box.dataset.toggle = name;
    box.onchange = () => play('toggle', name);
    row.append(text);
    return box;
  });
  const test = add(setup, 'p', '', 'ss-test');
  const track = runway(root, {crate: true});
  track.setGoal(flourTile);
  const goal = add(root, 'p', 'Flour marker · tile ' + flourTile, 'ss-window');
  goal.dataset.window = '';
  goal.dataset.tile = String(flourTile);
  const matRow = add(root, 'div', '', 'wb-row');
  matRow.setAttribute('role', 'group');
  matRow.setAttribute('aria-label', 'Mat');
  const matButtons = Object.keys(crateMats).map(mat => button(matRow, crateMats[mat], () => play('mat', mat), {mat}));
  const markRow = add(root, 'div', '', 'wb-row');
  markRow.setAttribute('role', 'group');
  markRow.setAttribute('aria-label', 'Chute mark');
  const markButtons = Object.keys(chuteMarks).map(mark =>
    button(markRow, mark === 'top' ? 'Top mark' : 'Middle mark', () => play('mark', mark), {mark}));
  const release = button(root, 'Let the crate go', () => {
    release.disabled = true;
    track.slide(state.mark, crateTileOf(state), () => {
      release.disabled = false;
      play('release');
    });
  }, {release: ''});
  const status = add(root, 'p');
  status.setAttribute('role', 'status');
  const list = add(root, 'ul', '', 'ss-markers');
  list.setAttribute('aria-label', 'Markers on the chute');
  const ask = add(root, 'fieldset');
  add(ask, 'legend', 'Pick a mat above for the miller’s top mark. Why that mat?');
  const reasonRow = add(ask, 'div', '', 'wb-row');
  const reasons = [['before', 'It stopped before the marker'], ['farthest', 'It went farthest'], ['rough', 'It looked rough']]
    .map(([reason, text]) => button(reasonRow, text, () => play('reason', reason), {reason}));
  let drawn = null;

  function crateTileOf(s) {
    return crateAct(s, 'release').runs.at(-1).tile;
  }
  function play(action, value) {
    state = crateAct(state, action, value);
    paint();
  }
  function message() {
    const r = state.reply;
    if (!r) return 'Tick the setup, choose a mat and let the crate go.';
    if (r.code === 'run') return crateLine(r.run) + '.';
    if (r.code === 'ask') return 'What did the fair test show?';
    if (r.code === 'fits') return crateMats[r.mat] + ' stopped the crate on tile ' + r.tile + ' from the top mark, before the flour. The miller lays ' + crateMats[r.mat] + ' on the chute.';
    return crateMats[r.mat] + ' sent the crate to tile ' + r.tile + ' from the top mark, past the flour marker. What did the fair test show?';
  }
  function paint() {
    paintReading();
    words.textContent = reading === 'short'
      ? 'The miller needs the crate to stop before the flour marker on tile 3. Test Mat A and Mat B.'
      : 'The miller needs a crate to slide down the delivery chute and stop before the flour marker on tile 3. Two unlabelled mats, Mat A and Mat B, lie beside the chute. Set up a fair test, then pick a mat.';
    toggles.forEach(box => { box.checked = state.toggles[box.dataset.toggle]; });
    const fair = toggles.every(box => box.checked);
    test.textContent = fair ? 'This setup is a fair test.' : 'Not a fair test yet: tick all three.';
    matButtons.forEach(b => pressed(b, state.mat === b.dataset.mat));
    markButtons.forEach(b => {
      pressed(b, state.mark === b.dataset.mark);
      b.disabled = state.toggles.mark && b.dataset.mark !== state.mark;
    });
    track.setMat(state.mat);
    track.setFlags(state.runs);
    const key = JSON.stringify([state.runs, state.mat, state.mark]);
    if (drawn !== key && !release.disabled) {
      const last = state.runs.at(-1);
      track.rest(last && last.mat === state.mat && last.mark === state.mark ? last : null, state.mark);
      drawn = key;
    }
    status.textContent = message();
    list.replaceChildren(...state.runs.map(run => {
      const item = document.createElement('li');
      Object.assign(item.dataset, {marker: '', mat: run.mat, mark: run.mark, tile: String(run.tile)});
      item.textContent = crateLine(run);
      return item;
    }));
    reasons.forEach(b => pressed(b, state.pick?.reason === b.dataset.reason));
  }
  paint();
}
