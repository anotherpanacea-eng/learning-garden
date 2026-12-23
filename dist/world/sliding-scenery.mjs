import {
  slide, visit, chooseCase, record, changedBoth, byWindow, recordCrate, crate, give, windows, flourTile,
} from './sliding-scenery-core.mjs';

const mats = {board: 'Polished board', felt: 'Felt cloth', rug: 'Rough rug'};
const millMats = {a: 'Mat A', b: 'Mat B'};
const cases = {ready: 'Get ready', mats: 'Three mats', pip: 'Pip’s longer run', close: 'A close entrance'};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}

function button(parent, hook, text, act) {
  const el = add(parent, 'button', text);
  el.type = 'button';
  el.setAttribute('data-' + hook, '');
  el.addEventListener('click', act);
  return el;
}

function choices(parent, hook, labels, selected, act) {
  const row = add(parent, 'div', '', 'wb-row');
  function press(value) {
    for (const el of row.children) el.setAttribute('aria-pressed', String(el.getAttribute('data-' + hook) === value));
  }
  for (const [key, text] of Object.entries(labels)) {
    const el = button(row, hook, '', () => {
      press(key);
      act(key);
    });
    el.setAttribute('data-' + hook, key);
    if (typeof text === 'string') el.textContent = text;
    else el.append(...text);
  }
  press(selected);
  return row;
}

// One reading choice per fold. say(el, copy) writes plain text, or the
// short/longer/original version of a three-part copy, and rewrites it when the
// choice changes. Runs, markers and choices are never touched by a rewrite.
function reading(root, prefs) {
  const shown = new Map();
  let level = ['short', 'longer', 'original'].includes(prefs.reading) ? prefs.reading : 'original';
  const pick = copy => typeof copy === 'string' ? copy : copy[['short', 'longer', 'original'].indexOf(level)];
  const bar = add(root, 'div', '', 'wb-row ss-reading');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Words');
  add(bar, 'span', 'Words', 'ss-reading-label');
  const row = choices(bar, 'reading', {short: 'Short', longer: 'Longer', original: 'Original'}, level, key => {
    level = key;
    for (const [el, copy] of shown) el.textContent = pick(copy);
  });
  row.classList.remove('wb-row');
  row.classList.add('ss-reading-choices');
  const say = (el, copy) => {
    shown.set(el, copy);
    el.textContent = pick(copy);
    return el;
  };
  say.line = (parent, copy, cls = '') => say(add(parent, 'p', '', cls), copy);
  return say;
}

function status(parent) {
  const el = add(parent, 'p', '', 'ss-status');
  el.setAttribute('role', 'status');
  return el;
}

// ---- Pictures. Every one is decorative (aria-hidden): the status line and
// marker cards carry the same facts in words.

const pattern = {
  board: (x0, x1, y) => `<path d="M${x0 + 4} ${y + 4}H${x1 - 4}M${x0 + 4} ${y + 8}H${x1 - 4}M${x0 + 4} ${y + 11}H${x1 - 4}" stroke="#9a6431" stroke-width="1.2"/>`,
  felt(x0, x1, y) {
    let d = '';
    for (let x = x0 + 4; x < x1 - 12; x += 16) {
      d += `M${x} ${y + 5}q4 -3.5 8 0t8 0M${x} ${y + 10.5}q4 -3.5 8 0t8 0`;
    }
    return `<path d="${d}" fill="none" stroke="#23574f" stroke-width="1.3"/>`;
  },
  rug(x0, x1, y) {
    let dots = '';
    for (let x = x0 + 7; x < x1 - 4; x += 11) dots += `<circle cx="${x}" cy="${y + 4.5}" r="1.7"/><circle cx="${x + 5}" cy="${y + 10}" r="1.7"/>`;
    return `<g fill="#6d3823">${dots}</g>`;
  },
  plain: (x0, x1, y) => `<path d="M${x0 + 6} ${y + 7}H${x1 - 6}" stroke="#9b8667" stroke-width="1.2" stroke-dasharray="6 5"/>`,
};
const fills = {board: ['#f3d293', '#6c4526'], felt: ['#9fd2c3', '#23574f'], rug: ['#e5a277', '#6d3823'], plain: ['#e4d6b8', '#5b432b']};

function track(mat, x0, x1, y) {
  const kind = pattern[mat] ? mat : 'plain';
  const [fill, edge] = fills[kind];
  return `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="14" rx="2" fill="${fill}" stroke="${edge}" stroke-width="1.5"/>${pattern[kind](x0, x1, y)}`;
}

function swatch(mat) {
  const kind = pattern[mat] ? mat : 'plain';
  const art = kind === 'plain' ?
    `<text x="18" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="#3a291a">${mat.toUpperCase()}</text>` :
    pattern[kind](1, 35, 2);
  return `<svg class="ss-swatch" aria-hidden="true" viewBox="0 0 36 18"><rect x="1" y="1" width="34" height="16" rx="3" fill="${fills[kind][0]}" stroke="${fills[kind][1]}" stroke-width="1.5"/>${art}</svg>`;
}

function matLabel(key) {
  const art = document.createElement('span');
  art.innerHTML = swatch(key);
  return [art.firstChild, mats[key] ?? millMats[key]];
}

const star = `<path d="M-20 12H18Q24 12 25 7" fill="none" stroke="#633a1d" stroke-width="3" stroke-linecap="round"/>
  <rect x="-18" y="4" width="34" height="7" rx="2" fill="#cf8a49" stroke="#593218" stroke-width="1.6"/>
  <path d="M0 -17L4 -7L15 -6L7 1L9 11L0 5L-9 11L-7 1L-15 -6L-4 -7Z" fill="#ffd85e" stroke="#6c4516" stroke-width="1.6" stroke-linejoin="round"/>`;
const moon = `<path d="M-15 8H14Q19 8 20 4" fill="none" stroke="#61371c" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="-14" y="1" width="27" height="6" rx="2" fill="#cf8a49" stroke="#593218" stroke-width="1.4"/>
  <circle cy="-12" r="11" fill="#ffe78c" stroke="#6c4516" stroke-width="1.5"/>
  <path d="M4 -20A9 9 0 0 0 4 -4A7 7 0 0 1 4 -20Z" fill="#f2bd48"/><circle cx="-4" cy="-14" r="1.4" fill="#6c4516"/>
  <path d="M-6 -9Q-2 -6 2 -9" fill="none" stroke="#6c4516" stroke-width="1.2" stroke-linecap="round"/>`;
const box = `<rect x="-14" y="-14" width="28" height="22" rx="2.5" fill="#d99752" stroke="#5c361a" stroke-width="1.8"/>
  <path d="M-14 -3H14M-4 -14V8M4 -14V8M-11 -11L11 5" stroke="#855025" stroke-width="1.4"/>`;
const at = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const paw = `<g fill="#d9874c" stroke="#5b341e" stroke-width="1.6"><ellipse cy="4" rx="11" ry="9"/>
  <circle cx="-7" cy="-6" r="4"/><circle cy="-9" r="4"/><circle cx="7" cy="-6" r="4"/></g>`;
const ink = {moving: '#145f55', friction: '#9e2a2b', push: '#145f55', pull: '#6f2f63'};

// A labelled arrow from x1 to x2 at height y.
function arrow(x1, x2, y, label, color, size = 12) {
  const dir = Math.sign(x2 - x1);
  return `<g class="ss-arrow" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${x1} ${y}H${x2}M${x2 - dir * 8} ${y - 6}L${x2} ${y}L${x2 - dir * 8} ${y + 6}"/>
    ${label ? `<text x="${(x1 + x2) / 2}" y="${y - 7}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${color}" stroke="#fffdf3" stroke-width="4" paint-order="stroke">${label}</text>` : ''}</g>`;
}

// Moving points along the run above the sled; friction points back under it.
const forces = `${arrow(-10, 26, -40, 'moving', ink.moving)}${arrow(14, -22, 29, '', ink.friction)}
  <text x="-4" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="${ink.friction}">friction</text>`;

const geometry = {
  loft: {x0: 80, w: 33, tiles: 8, y: 98, rest: 92, marks: {high: [26, 50], low: [54, 72]}, names: {high: 'High', low: 'Low'}},
  mill: {x0: 86, w: 42, tiles: 6, y: 96, rest: 88, marks: {top: [28, 48], middle: [56, 70]}, names: {top: 'Top', middle: 'Middle'}},
};
const tileX = (g, tile) => g.x0 + (tile - .5) * g.w;
const shapes = {board: 'square', felt: 'circle', rug: 'triangle', a: 'circle', b: 'square'};

function pins(g, runs, showMarks) {
  return runs.map((run, i) => {
    const same = runs.slice(0, i).filter(r => r.tile === run.tile).length;
    const x = tileX(g, run.tile) - 8 + same * 10, y = 168;
    const color = run.fair === false ? ink.friction : fills[pattern[run.mat] ? run.mat : 'plain'][1];
    const shape = {
      square: `<rect x="${x - 4}" y="${y - 4}" width="8" height="8"/>`,
      circle: `<circle cx="${x}" cy="${y}" r="4.5"/>`,
      triangle: `<path d="M${x} ${y - 5}L${x + 5} ${y + 4}H${x - 5}Z"/>`,
    }[shapes[run.mat]];
    const tag = run.mat.length === 1 ? run.mat.toUpperCase() : showMarks ? run.mark[0].toUpperCase() : '';
    return `<g fill="${color}" stroke="#fff" stroke-width="1">${shape}</g>` +
      (tag ? `<text x="${x}" y="${y + 16}" text-anchor="middle" font-size="10" font-weight="700" fill="${color}">${tag}</text>` : '');
  }).join('');
}

function runwaySvg({mill, mat, mark, target, runs, last, secret}) {
  const g = geometry[mill ? 'mill' : 'loft'];
  const x1 = g.x0 + g.tiles * g.w;
  const tx = tileX(g, target);
  const pos = last ? [tileX(g, last.tile), g.rest] : g.marks[mark];
  const [hi, lo] = Object.keys(g.marks);
  const sign = mill ?
    `<g transform="translate(${tx} 10)">
      <path d="M0 24V${g.y}" stroke="#9e2a2b" stroke-width="2.2" stroke-dasharray="4 3"/>
      <path d="M-15 24Q-17 8 -8 4H8Q17 8 15 24Z" fill="#fbf4e2" stroke="#8a5a2e" stroke-width="1.6"/>
      <path d="M-6 4L-4 -1H4L6 4" fill="none" stroke="#8a5a2e" stroke-width="1.6"/>
      <text y="18" text-anchor="middle" font-size="9" font-weight="700" fill="#9e2a2b">FLOUR</text></g>` :
    `<g transform="translate(${tx - 16} 12)">
      <rect width="32" height="28" rx="4" fill="#d9eef2" stroke="#533120" stroke-width="2"/>
      <path d="M16 0V28M0 14H32" stroke="#533120" stroke-width="1.6"/>
      <path d="M16 28V${g.y - 12}" stroke="#533120" stroke-width="1.5" stroke-dasharray="3 3"/></g>`;
  const backdrop = mill ?
    `<rect width="360" height="190" rx="10" fill="#efdcb8"/>
     <path d="M0 22H360M0 46H360M0 70H360" stroke="#d8bf92" stroke-width="2"/>
     <path d="M300 8a26 26 0 1 0 1 0ZM301 8V60M275 34H327M283 16L319 52M319 16L283 52" fill="none" stroke="#b98d59" stroke-width="3"/>` :
    `<rect width="360" height="190" rx="10" fill="#fff9e7"/>
     <path d="M0 0H22Q14 50 22 92H0ZM360 0H338Q346 50 338 92H360Z" fill="#a8364c" opacity=".85"/>`;
  return `<svg viewBox="0 0 360 190" aria-hidden="true">${backdrop}${sign}
    <path d="M12 ${g.marks[hi][1] - 10}L${g.x0} ${g.y}H${x1}V${g.y + 14}H12Z" fill="${mill ? '#c99a63' : '#dfba80'}" stroke="#643e21" stroke-width="1.8" stroke-linejoin="round"/>
    ${track(secret ? 'plain' : mat, g.x0, x1, g.y)}
    ${secret ? '' : `<g font-size="12" font-weight="700">
      <circle cx="${g.marks[hi][0]}" cy="${g.marks[hi][1] + 4}" r="${mark === hi ? 6.5 : 4.5}" fill="${mark === hi ? ink.push : '#fff4d2'}" stroke="${ink.push}" stroke-width="2"/>
      <text x="24" y="16" fill="${ink.push}">${g.names[hi]}</text>
      <rect x="${g.marks[lo][0] - 5}" y="${g.marks[lo][1] - 1}" width="${mark === lo ? 11 : 8}" height="${mark === lo ? 11 : 8}" transform="rotate(45 ${g.marks[lo][0]} ${g.marks[lo][1] + 4})" fill="${mark === lo ? ink.pull : '#fff4d2'}" stroke="${ink.pull}" stroke-width="2"/>
      <text x="${g.marks[lo][0] - 16}" y="${g.marks[lo][1] + 26}" fill="${ink.pull}">${g.names[lo]}</text>
    </g>`}
    ${Array.from({length: g.tiles}, (_, i) => `<path d="M${g.x0 + (i + 1) * g.w} ${g.y}V${g.y + 14}" stroke="#7b5231"/>
      <text x="${tileX(g, i + 1)}" y="${g.y + 56}" text-anchor="middle" font-size="13" font-weight="700" fill="#4f311b">${i + 1}</text>`).join('')}
    ${secret ? '' : `<g class="ss-prop">${at(pos[0], pos[1], mill ? box : moon)}</g>`}
    ${last ? `<g class="ss-forces">${at(pos[0], pos[1], forces)}</g>` : ''}
    ${pins(g, runs, !secret)}
  </svg>`;
}

// Draw the finished run once, then slide the drawing from the release mark.
function animateRun(picture, mill, run) {
  if (reduced()) return;
  const g = geometry[mill ? 'mill' : 'loft'];
  const [sx, sy] = g.marks[run.mark];
  const ex = tileX(g, run.tile), ey = g.rest;
  const foot = `translate(${g.x0 - ex}px,0)`;
  const options = {duration: 1000};
  picture.querySelector('.ss-prop').animate([
    {transform: `translate(${sx - ex}px,${sy - ey}px) rotate(36deg)`, easing: 'ease-in'},
    {transform: foot, offset: .3, easing: 'ease-out'},
    {transform: 'none'},
  ], options);
  picture.querySelector('.ss-forces').animate([
    {transform: foot, opacity: 0},
    {transform: foot, opacity: 1, offset: .3, easing: 'ease-out'},
    {transform: 'none', opacity: 1},
  ], options);
}

function runway(parent, target, {mill = false} = {}) {
  const stage = add(parent, 'div', '', 'ss-stage');
  const label = add(stage, 'strong', mill ? 'Flour marker · tile ' + target : 'Mira’s window · tile ' + target);
  label.dataset.window = '';
  label.dataset.tile = target;
  const picture = add(stage, 'div', '', 'ss-picture');
  // Keep a growing pile of markers out of the space between Let go and the slide.
  const cards = add(parent, 'div', '', 'ss-cards');
  function paint(mat, mark, runs, {animate = false, secret = false, preview = false} = {}) {
    const last = preview || secret ? null : runs.at(-1);
    picture.innerHTML = runwaySvg({mill, mat: last ? last.mat : mat, mark: last ? last.mark : mark, target, runs, last, secret});
    if (animate && last) animateRun(picture, mill, last);
    cards.replaceChildren();
    for (const run of runs) {
      const name = (mill ? millMats : mats)[run.mat];
      const card = add(cards, 'div', '', 'ss-marker' + (run.fair === false ? ' ss-unfair' : ''));
      card.innerHTML = swatch(run.mat);
      add(card, 'span', [name, secret ? '' : run.mark + ' mark', 'tile ' + run.tile, run.note].filter(Boolean).join(' · '));
      card.dataset.marker = '';
      card.dataset.mat = run.mat;
      if (!secret) card.dataset.mark = run.mark;
      card.dataset.tile = run.tile;
    }
    if (animate) stage.scrollIntoView({block: 'nearest'});
  }
  return {paint, stage, cards};
}

// ---- Get ready: the hard prerequisites on a spare star sled.

const table = '<rect x="8" y="84" width="344" height="16" rx="4" fill="#d9ad74" stroke="#674122" stroke-width="1.8"/>';
const readyArt = [
  `${at(56, 74, paw)}<g class="ss-star">${at(198, 72, star)}</g>${arrow(84, 150, 58, 'push', ink.push, 14)}
   <text x="56" y="116" text-anchor="middle" font-size="12" font-weight="700" fill="#59351e">Pip’s paw</text>`,
  `${at(56, 74, paw)}<path d="M68 74Q126 80 186 76" fill="none" stroke="#6e4425" stroke-width="2.2" stroke-dasharray="4 3"/>
   <g class="ss-star">${at(204, 72, star)}</g>${arrow(168, 102, 50, 'pull', ink.pull, 14)}
   <text x="56" y="116" text-anchor="middle" font-size="12" font-weight="700" fill="#59351e">Pip’s paw</text>`,
  `${track('rug', 86, 326, 76)}${at(46, 72, paw)}<g class="ss-star">${at(206, 65, star)}</g>
   ${arrow(232, 286, 50, 'moving', ink.moving, 13)}${arrow(214, 156, 102, '', ink.friction)}
   <text x="185" y="120" text-anchor="middle" font-size="13" font-weight="700" fill="${ink.friction}">friction</text>`,
];
const readyFrom = ['translate(-120px,0)', 'translate(70px,0)', 'translate(-110px,0)'];

function nudgeArt(toward) {
  return `<svg viewBox="0 0 240 84" aria-hidden="true"><rect width="240" height="84" rx="8" fill="#fffaf0"/>
    <rect x="6" y="64" width="228" height="12" rx="3" fill="#d9ad74" stroke="#674122" stroke-width="1.5"/>${at(38, 54, paw)}
    ${toward ? `<path d="M50 54Q102 60 156 56" fill="none" stroke="#6e4425" stroke-width="2" stroke-dasharray="4 3"/>${at(172, 52, star)}${arrow(136, 86, 34, '', ink.pull)}` :
    `${at(146, 52, star)}${arrow(62, 114, 34, '', ink.push)}`}</svg>`;
}

function frictionArt(placed) {
  return `<svg viewBox="0 0 320 112" aria-hidden="true"><rect width="320" height="112" rx="8" fill="#fffaf0"/>
    <rect x="8" y="66" width="304" height="14" rx="3" fill="#d9ad74" stroke="#674122" stroke-width="1.5"/>
    ${track('rug', 44, 290, 60)}${at(154, 49, star)}
    ${arrow(180, 248, 32, placed === 'against' ? 'Arrow 1 · moving' : 'Arrow 1', ink.moving)}
    ${arrow(162, 96, 92, '', ink.friction)}
    <text x="130" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="${ink.friction}">${placed === 'against' ? 'Arrow 2 · friction' : 'Arrow 2'}</text></svg>`;
}

function ready(parent, state, say) {
  say.line(parent, ['Try a star sled first.', 'Before the moon goes on stage, try pushes, pulls and rubbing on Pip’s spare star sled.',
    'Backstage, on Pip’s worktable, a spare star sled waits. Check push, pull and friction before stepping onto the runway.']);
  const lesson = add(parent, 'div', '', 'ss-picture');
  const words = status(parent);
  const steps = [
    ['Push sends the star sled away from Pip’s paw.', 'Push sends the star sled away from Pip’s paw. The arrow labelled push points away.',
      'Pip’s paw gives a push, and the star sled skims away across the table.'],
    ['Pull on the string brings the sled back to Pip.', 'Pull on the string brings the star sled back toward Pip. The arrow labelled pull points back.',
      'A tug on the string, a pull, draws the star sled back to Pip.'],
    ['Pip pushes again. The cloth rubs on the sled. This rubbing is friction. It slows the sled down.',
      'Pip pushes again, onto a rough cloth. The sled slows and stops. The cloth rubs against the sled. That rubbing is friction. It works against the way the sled moves.',
      'One more push, onto rough cloth. The sled slows and stops. The cloth rubs against the sled. That rubbing is friction. It works against the way the sled moves.'],
  ];
  function teach() {
    say(words, steps[state.step]);
    lesson.innerHTML = `<svg viewBox="0 0 360 124" aria-hidden="true"><rect width="360" height="124" rx="10" fill="#fff9e7"/>${table}${readyArt[state.step]}</svg>`;
    if (!reduced()) {
      lesson.querySelector('.ss-star').animate([{transform: readyFrom[state.step]}, {transform: 'none'}],
        {duration: 900, easing: state.step === 2 ? 'ease-out' : 'ease-in-out'});
    }
  }
  teach();
  const next = button(parent, 'next', 'Next', () => {
    if (++state.step < 3) return teach();
    next.hidden = true;
    lesson.replaceChildren();
    say(words, ['Is each nudge a push or a pull?', 'Look at each picture. Is the star sled moving away from Pip or coming back? Pick push or pull.',
      'Two cue cards. For each, is it a push or a pull?']);
    for (const direction of ['away', 'toward']) {
      const toward = direction === 'toward';
      const set = add(parent, 'fieldset', '', 'ss-nudge');
      set.dataset.nudge = direction;
      add(set, 'legend', toward ? 'Sled coming toward Pip' : 'Sled moving away from Pip');
      add(set, 'div').innerHTML = nudgeArt(toward);
      choices(set, 'force', {push: 'Push', pull: 'Pull'}, null, key => {
        const cue = toward ? 'The arrow points back to Pip’s paw.' : 'The arrow points away from Pip’s paw.';
        set.append(words);
        say(words, cue + (key === (toward ? 'pull' : 'push') ? ' That’s a ' + key + '.' : ' Try again.'));
        words.scrollIntoView({block: 'nearest'});
      });
    }
    const quiz = add(parent, 'fieldset', '', 'ss-nudge');
    add(quiz, 'legend', 'The star moves right. Which arrow gets the friction label?');
    const art = add(quiz, 'div');
    art.innerHTML = frictionArt(null);
    const arrows = choices(quiz, 'arrow', {along: 'Arrow 1 →', against: '← Arrow 2'}, null, key => {
      art.innerHTML = frictionArt(key);
      quiz.append(words);
      say(words, key === 'against' ? 'Friction works against the moving sled. Arrow 2 points back.' :
        'Arrow 1 shows the way the sled moves. Friction works against that. Try again.');
      words.scrollIntoView({block: 'nearest'});
    });
    arrows.querySelector('[data-arrow=along]').setAttribute('aria-label', 'Arrow 1, right');
    arrows.querySelector('[data-arrow=against]').setAttribute('aria-label', 'Arrow 2, left');
    parent.querySelector('[data-force]').focus();
  });
}

// ---- Help: a separate worked example that builds one step at a time.

function helpArt(step) {
  const x0 = 58, w = 46, x1 = x0 + 5 * w;
  const lane = (y, mat, tile, label) => `<path d="M12 ${y - 26}L${x0} ${y}V${y + 14}H12Z" fill="#e6c38d" stroke="#6f4725" stroke-width="1.5"/>
    <circle cx="24" cy="${y - 13}" r="4.5" fill="${ink.push}"/>${track(mat, x0, x1, y)}
    ${[1, 2, 3, 4].map(t => `<path d="M${x0 + t * w} ${y}V${y + 14}" stroke="#855a36"/>`).join('')}
    <text x="12" y="${y - 32}" font-size="12" font-weight="700" fill="${fills[mat][1]}">${label}</text>
    <g class="ss-example">${at(x0 + (tile - .5) * w, y - 10, star)}</g>`;
  return `<svg viewBox="0 0 300 168" aria-hidden="true"><rect width="300" height="168" rx="8" fill="#fffdf3" stroke="#caa26b" stroke-width="1.2"/>
    ${lane(62, 'board', 4, 'Smooth tray')}
    ${step >= 1 ? lane(124, 'felt', 2, 'Woolly sock') : ''}
    ${[1, 2, 3, 4, 5].map(t => `<text x="${x0 + (t - .5) * w}" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="#543620">${t}</text>`).join('')}
    ${step >= 2 ? `<path d="M${x0 + 3.5 * w} 78V146M${x0 + 1.5 * w} 140V146" stroke="#59351e" stroke-width="2" stroke-dasharray="3 3"/>` : ''}
  </svg>`;
}

function help(parent, say) {
  const fold = add(parent, 'details', '', 'ss-help');
  fold.dataset.help = '';
  const opener = add(fold, 'summary', 'Check where Pip let go');
  fold.addEventListener('toggle', () => { if (!fold.open && parent.isConnected) opener.focus({preventScroll: true}); });
  say.line(fold, ['A spare star sled on its own little runway.', 'Pip tests two spare mats with a second star sled. Your runway stays as it is.',
    'Pip’s rehearsal card: a second star sled on its own spare runway.']);
  const example = add(fold, 'div', '', 'ss-picture');
  const words = add(fold, 'p');
  const copy = [
    ['1. Start at the dot. Try the smooth tray.', '1. Let the sled go from the dot onto the smooth tray.', '1. Pip starts the star sled at the dot and lets it slide onto the smooth tray.'],
    ['2. Same sled. Same dot. Now try the woolly sock.', '2. Now the woolly sock, from that same mark. The only change is the mat.', '2. Then the woolly sock, from that same mark. The only change is the mat.'],
    ['3. The sled stopped at 4 on the tray and 2 on the sock. Only the mat changed.', '3. The sled stopped at 4 on the tray and 2 on the sock. The sock rubbed more, so the sled stopped sooner.', '3. Compare where the sled stopped on the tray and the sock. Only the mat changed, so the mat made the difference between 4 and 2.'],
  ];
  let step = 0;
  const paint = () => {
    example.innerHTML = helpArt(step);
    say(words, copy[step]);
    next.textContent = step === 2 ? 'Start again' : 'Next';
  };
  const next = button(fold, 'help-next', 'Next', () => {
    step = (step + 1) % 3;
    paint();
  });
  paint();
}

// ---- The three Loft cases.

function pip(parent, state, say) {
  say.line(parent, ['Pip tried two mats.', 'Pip pinned up two stops from an earlier rehearsal. Look at the tiles.',
    'Pip pins up two chalk cards from an earlier rehearsal: the polished board, and the felt cloth.']);
  const {paint, stage, cards} = runway(parent, windows.pip);
  paint('felt', 'high', state.runs, {secret: !state.revealed});
  add(parent, 'p', 'Pip says, “The board slides three times as far!”', 'ss-quote');
  choices(parent, 'reply', {agree: 'I agree', see: 'I need to see where you let go', unfair: 'That wasn’t fair'}, null, key => {
    check.hidden = key !== 'agree' || state.revealed;
    if (key === 'agree' && !state.revealed) say(words, 'Shall we check where I let go?');
    else reveal();
  });
  const words = status(parent);
  say(words, 'What would you say to Pip?');
  const check = button(parent, 'check', 'Show Pip’s marks', () => {
    reveal();
    question.querySelector('button').focus();
  });
  check.hidden = true;
  const question = add(parent, 'div');
  question.hidden = true;
  function reveal() {
    check.before(words);
    check.hidden = true;
    state.revealed = true;
    if (retry.hidden) paint('felt', 'low', state.runs);
    question.hidden = false;
    say(words, 'The board went from the high mark. The cloth went from the low mark.');
  }
  say.line(question, ['Pip changed the mat. Did anything else change?', 'For a fair test only the mat should change. What did Pip change besides the mat?',
    'Check Pip’s setup. What did Pip change besides the mat?']);
  choices(question, 'changed', {mat: 'Only the mat', mark: 'The release mark', sled: 'The sled'}, null, key => {
    retry.before(words);
    say(words, {
      mat: 'The mat did change. Look at where Pip let go, too.',
      sled: 'It was the same moon sled. Look at the two marks.',
      mark: 'Two things changed. We can’t tell which one made the difference.',
    }[key]);
    retry.hidden = key !== 'mark';
    if (retry.hidden) {
      cards.before(stage);
      paint('felt', 'low', state.runs);
    } else {
      release.before(stage);
      paint('felt', 'high', state.runs, {preview: true});
    }
    words.scrollIntoView({block: 'nearest'});
  });
  const retry = add(question, 'div');
  retry.hidden = true;
  say.line(retry, ['Run the felt cloth from high.', 'Rerun the felt cloth from the high mark, so both mats start from the same spot.',
    'Give the felt cloth a fair run from the high mark, and compare.']);
  const release = button(retry, 'release', 'Let go from the high mark', () => {
    release.after(words);
    record(state.runs, slide('felt', 'high'));
    paint('felt', 'high', state.runs, {animate: true});
    say(words, ['Felt cloth stopped on tile 4. Both started high. Now it’s 6 and 4. The board went farther, but not three times as far.',
      'Felt cloth · high mark · stopped on tile 4. From the same mark it’s 6 and 4. The board still went farther, but not three times as far.',
      'Felt cloth · high mark · stopped on tile 4. The board still went farther, but 6 and 4. Three times as far came from changing two things.']);
    words.scrollIntoView({block: 'nearest'});
  });
  help(parent, say);
}

function controls(parent, state, marks, {paint, stage}, release, say, mill = false) {
  function select(key, value) {
    state[key] = value;
    paint(state.mat, state.mark, state.runs, {preview: true});
  }
  say.line(parent, mill ? 'Choose a mat for the chute.' : ['Choose a mat.', 'Choose a mat: straight lines, wavy lines or bumpy dots.',
    'Choose a stage mat: the polished board’s straight lines, the felt’s soft waves, or the rug’s bumps.']);
  const labels = Object.fromEntries(Object.keys(mill ? millMats : mats).map(key => [key, matLabel(key)]));
  choices(parent, 'mat', labels, state.mat, key => select('mat', key)).classList.add('ss-mats');
  if (marks) choices(parent, 'mark', marks, state.mark, key => select('mark', key));
  parent.append(stage);
  button(parent, 'release', marks ? 'Let go' : 'Let go from the high mark', () => release(slide(state.mat, state.mark)));
}

function rehearsal(parent, state, close, say) {
  if (close) {
    say.line(parent, ['Mira moves the window to tile 3.', 'Mira moves the window nearer the wings, to tile 3. Now you can change the mat and where you let go.',
      'New stage blocking: Mira shifts the window nearer the wings, to tile 3. This time you may change where you let go.']);
  } else {
    say.line(parent, ['Pip goes too far! Mira needs the moon on tile 4.', 'Mira wants the painted moon to stop at the window on tile 4, but Pip keeps sending it past. Test the three mats with the same sled from the same mark.',
      'Rehearsal note from Mira: the painted moon must glide onto the stage and stop by the window on tile 4, not sail into the wings.']);
  }
  const target = close ? windows.close : windows.mats;
  add(parent, 'strong', close ? 'Can any mat stop at tile 3 from the high mark?' : 'Which mat will stop the moon at the window?');
  const guesses = close ? {yes: 'Yes', no: 'No', unsure: 'Not sure'} : {...mats, unsure: 'Not sure'};
  const predictions = choices(parent, close ? 'answer' : 'predict', guesses, state.predict ?? null, key => {
    state.predict = key;
    panel.hidden = false;
    say(words, close ? 'Try it and see.' : 'Your prediction · ' + guesses[key] + '. Now try a run.');
  });
  const lane = runway(parent, target);
  lane.paint(state.mat, state.mark, []);
  const panel = add(parent, 'div');
  panel.hidden = true;
  controls(panel, state, close && {high: 'High mark', low: 'Low mark'}, lane, run => {
    for (const el of predictions.children) el.disabled = true;
    const previous = record(state.runs, run);
    lane.paint(run.mat, run.mark, state.runs, {animate: true});
    const has = (mat, mark) => state.runs.some(r => r.mat === mat && r.mark === mark);
    const allHigh = Object.keys(mats).every(mat => has(mat, 'high'));
    // Every run says where it stopped against the window, so a hit is
    // confirmed the moment it happens, not only after all three mats.
    let said = `${mats[run.mat]} · ${run.mark} mark · stopped on tile ${run.tile}. ` +
      {at: 'Right at the window!', past: 'Past the window.', short: 'Short of the window.'}[byWindow(run.tile, target)];
    if (close) {
      if (changedBoth(previous, run)) said += ' That changed the mat and the mark together.';
      if (allHigh) {
        finding.textContent = 'From the high mark the stops are 6, 4 and 2. None stops at tile 3.';
        const low = has('board', 'low') ? ' The low mark is what made tile 3 possible.' : ' Try the low mark too.';
        answer.textContent = {
          yes: 'You said yes. The runs show none can from the high mark.' + low,
          no: 'You said no. The runs show the same.',
          unsure: 'You weren’t sure. Now the runs show it.',
        }[state.predict] ?? '';
      }
      if (has('felt', 'high') && has('felt', 'low')) other.textContent = 'Felt cloth can’t stop at 3 from either mark (4 or 2).';
      use.textContent = `Keep ${mats[run.mat].toLowerCase()} from ${run.mark} for the rehearsal`;
      use.hidden = false;
    } else {
      if (run.mat === state.predict && !state.met) {
        state.met = true;
        said += ' That was your prediction.';
      }
      if (allHigh) {
        finding.textContent = 'More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.';
        answer.textContent = {
          rug: 'You picked the rough rug. It stopped on tile 2, short of the window.',
          board: 'You picked the polished board. It stopped on tile 6, past the window.',
          felt: 'You picked the felt cloth. It stopped on tile 4, at the window.',
          unsure: 'You weren’t sure at first. Now the runs show it.',
        }[state.predict] ?? '';
        use.hidden = false;
      }
    }
    say(words, said);
    words.scrollIntoView({block: 'nearest'});
  }, say);
  const words = status(parent);
  say(words, close ? 'Answer first. Not sure is fine.' : 'Make a prediction first. Not sure is fine.');
  const finding = add(parent, 'p', '', 'ss-finding'), answer = add(parent, 'p'), other = add(parent, 'p');
  answer.dataset.predictionReply = '';
  const use = button(parent, 'use', 'Use the felt cloth for the show', () => {
    state.kept = close ? state.runs.at(-1) : slide('felt', 'high');
    // Mira still keeps what the player chose (707 §4), but a miss is named,
    // with the hit the player already found, if there is one.
    const where = byWindow(state.kept.tile, target);
    const hit = state.runs.find(r => byWindow(r.tile, target) === 'at');
    let said = `Mira keeps the ${mats[state.kept.mat].toLowerCase()} from the ${state.kept.mark} mark for the rehearsal. It stops on tile ${state.kept.tile}`;
    said += where === 'at' ? ', right at the window.' : `, ${where === 'past' ? 'past' : 'short of'} the window.`;
    if (where !== 'at' && hit) said += ` The ${mats[hit.mat].toLowerCase()} from the ${hit.mark} mark stopped right at it.`;
    say(words, said);
    words.scrollIntoView({block: 'nearest'});
  });
  use.hidden = true;
  parent.append(lane.cards);
  help(parent, say);
}

function model(root, copy) {
  const fold = add(root, 'details', '', 'ss-model');
  add(fold, 'summary', 'For grown-ups');
  add(fold, 'p', copy);
}

export function mountScenery(root, prefs) {
  root.classList.add('ss-root');
  const state = visit(prefs.math);
  const say = reading(root, prefs);
  const panes = {};
  function show(key) {
    const current = chooseCase(state, key);
    for (const [name, pane] of Object.entries(panes)) pane.hidden = name !== key;
    const pane = panes[key];
    if (pane.hasChildNodes()) return;
    if (key === 'ready') ready(pane, current, say);
    else if (key === 'pip') pip(pane, current, say);
    else rehearsal(pane, current, key === 'close', say);
  }
  choices(root, 'case', cases, state.current, show).classList.add('ss-cases');
  for (const name of Object.keys(cases)) {
    panes[name] = add(root, 'section');
    panes[name].dataset.pane = name;
  }
  show(state.current);
  model(root, 'This runway is a model. Its stopping tiles are invented to show one idea: more rubbing between sled and mat stops a moving sled sooner. They don’t predict distances on real materials.');
}

// ---- A different use at the mill (707 §6).

export function mountCrate(root, prefs) {
  root.classList.add('ss-root');
  const say = reading(root, prefs);
  say.line(root, ['The crate starts at the top mark. Stop it before the flour on tile 4.',
    'The miller sends crates from the top mark. Which mat stops the crate before the flour marker on tile 4?',
    'The miller sends crates down the chute from the top mark. Which mat will stop a crate before it reaches the flour marker on tile 4?']);
  const state = crate();
  const labels = {crate: 'Same crate', mark: 'Same chute mark', mat: 'Only the mat changes'};
  const setup = add(root, 'fieldset', '', 'ss-setup');
  add(setup, 'legend', 'Set up your test');
  say.line(setup, ['What will you keep the same?', 'What needs to stay the same when you try the other mat?',
    'Set up a fair comparison. What will you keep the same as you test the two mats?']);
  for (const [key, label] of Object.entries(labels)) {
    const el = button(setup, 'toggle', label, () => {
      state.same[key] = !state.same[key];
      el.setAttribute('aria-pressed', String(state.same[key]));
    });
    el.dataset.toggle = key;
    el.setAttribute('aria-pressed', 'false');
  }
  const chute = runway(root, flourTile, {mill: true});
  chute.paint('a', 'top', []);
  controls(root, state, {top: 'Top mark', middle: 'Middle mark'}, chute, run => {
    chute.cards.before(words);
    const previous = recordCrate(state, run);
    for (const r of state.runs) {
      const other = r.mat === 'a' ? 'b' : 'a';
      if (r.unchecked.length) r.note = 'not a fair comparison · Check “' + r.unchecked.map(key => labels[key]).join('”, “') + '”';
      else if (r.fair) r.note = 'fair test';
      else r.note = `Try ${millMats[other]} from the ${r.mark} mark too`;
    }
    chute.paint(run.mat, run.mark, state.runs, {animate: true});
    const mixed = changedBoth(previous, run) && !run.fair && !run.unchecked.length;
    say(words, `${millMats[run.mat]} · ${run.mark} mark · stopped on tile ${run.tile} · ` +
      (mixed ? 'Different marks! That’s not a fair comparison. ' : '') + run.note + '.');
    choose.hidden = false;
    words.scrollIntoView({block: 'nearest'});
  }, say, true);
  const words = status(root);
  root.append(chute.cards);
  say(words, 'Which things will you keep the same?');
  const choose = add(root, 'fieldset', '', 'ss-give');
  choose.hidden = true;
  add(choose, 'legend', 'Choose for the miller');
  let mat = null, reason = null;
  choices(choose, 'give-mat', {a: 'Mat A', b: 'Mat B'}, null, key => { mat = key; });
  say.line(choose, ['Why that mat?', 'Why that mat? Pick the reason your test shows.', 'Why that mat? Give the miller the reason your test supports.']);
  choices(choose, 'reason', {farthest: 'It went farthest', rough: 'It looked rough', before: 'It stopped before the marker'}, null, key => { reason = key; });
  button(choose, 'give', 'Give the miller this mat', () => {
    choose.append(words);
    if (!mat || !reason) say(words, mat ? 'Pick a reason too.' : 'Pick Mat A or Mat B first.');
    else say(words, {
      'test first': 'Try both mats from the top mark. Use the same crate. Change only the mat.',
      'middle only': 'That was a fair test. Both mats stopped the crate in time from the middle. The miller starts at the top mark. Try both mats from there.',
      evidence: 'Where did the crate stop from the top mark?',
      'look again': 'From the top mark, Mat A stopped on tile 5, past the marker. Look again.',
      given: 'From the top mark, Mat B stopped on tile 3, before the flour marker. The miller lays Mat B under the chute.',
    }[give(state.runs, mat, reason)]);
    words.scrollIntoView({block: 'nearest'});
  });
  model(root, 'This chute is a model. Its stopping tiles are invented for practising a fair test, not measured on real mats.');
}
