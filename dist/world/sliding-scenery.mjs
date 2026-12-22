import {slide, visit, chooseCase, atCloseWindow, fairTest} from './sliding-scenery-core.mjs';

const mats = {board: 'Polished board', felt: 'Felt cloth', rug: 'Rough rug'};
const millMats = {a: 'Mat A', b: 'Mat B'};
const cases = {ready: 'Get ready', mats: 'Three mats', pip: 'Pip’s longer run', close: 'A close entrance'};

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}

function button(parent, hook, text, act) {
  const el = add(parent, 'button', text);
  el.type = 'button';
  el.setAttribute('data-' + hook, '');
  el.onclick = act;
  return el;
}

function choices(parent, hook, labels, selected, act) {
  const row = add(parent, 'div', '', 'wb-row');
  function press(value) {
    for (const el of row.children) el.setAttribute('aria-pressed', String(el.dataset[hook] === value));
  }
  for (const [key, text] of Object.entries(labels)) {
    const el = button(row, hook, text, () => {
      press(key);
      act(key);
    });
    el.dataset[hook] = key;
  }
  press(selected);
  return row;
}

function reading(root, prefs) {
  const lines = [];
  let level = prefs.reading || 'original';
  add(root, 'strong', 'Reading');
  choices(root, 'reading', {short: 'Short', longer: 'Longer', original: 'Original'}, level, key => {
    level = key;
    for (const rewrite of lines) rewrite();
  });
  return (parent, short, longer, original) => {
    const el = add(parent, 'p');
    const rewrite = () => { el.textContent = {short, longer, original}[level]; };
    lines.push(rewrite);
    rewrite();
  };
}

function status(parent, text) {
  const el = add(parent, 'p', text);
  el.setAttribute('role', 'status');
  return el;
}

const star = '<path fill="#ffce49" d="M0 -37L5 -26L17 -25L8 -16L11 -5L0 -11L-11 -5L-8 -16L-17 -25L-5 -26Z"/>';
const moon = '<path fill="#ffe390" d="M5 -42A19 19 0 1 0 19 -12Q-8 -12 5 -42Z"/><path d="M-7 -24q3 4 6 0" fill="none"/>';
const crate = '<rect x="-13" y="-28" width="26" height="27" fill="#e8a352"/><path d="M-12 -27L12 -2M12 -27L-12 -2"/>';
function sled(prop) {
  return '<g stroke="#502e2a" stroke-width="2.5" stroke-linejoin="round">' +
    (prop === crate ? crate : prop + '<path fill="#d78342" d="M-19 -8H16L22 -12Q23 0 13 0H-16Z"/>') + '</g>';
}

const tiles = Array.from({length: 8}, (_, i) => i + 1);
const center = tile => 75 + tile * 32;
const textures = {
  board: 'M0 4h32M0 9h32',
  felt: 'M0 6q4 -7 8 0t8 0t8 0t8 0',
  rug: 'M4 4h1M12 9h1M20 4h1M28 9h1',
};

// Coordinates share the same 32-unit tiles for the prop, target and flags.
function runway(parent, target, mill = false) {
  const box = add(parent, 'div', '', 'ss-stage');
  const label = add(box, 'strong', mill ? 'Flour line · far edge of tile 3' : 'Mira’s window · tile ' + target);
  label.dataset.window = '';
  label.dataset.tile = target;
  const picture = add(box, 'div');
  const cards = add(box, 'div', '', 'ss-cards');
  return (mat, mark, runs, {animate = false, secret = false, preview = false} = {}) => {
    const low = mark === 'low' || mark === 'middle';
    const start = low ? [60, 92] : [20, 63];
    const last = preview || secret ? null : runs.at(-1);
    const x = last ? center(last.tile) : start[0];
    const y = last ? 114 : start[1];
    const flags = runs.slice(-3);
    const targetX = center(target);
    picture.innerHTML = `<svg viewBox="0 0 356 260" aria-hidden="true">
      <path fill="#263854" d="M0 0H356V260H0Z"/>
      <path fill="#394e70" d="M0 102Q96 34 160 87T356 63V114H0Z"/>
      <path fill="#ffdf90" d="M118 20l3 6 6 3-6 3-3 6-3-6-6-3 6-3ZM327 42l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      ${mill ? `<path d="M${targetX + 16} 55v73" stroke="#fff" stroke-width="5" stroke-dasharray="8 3"/>` :
        `<g stroke="#ffd587" stroke-width="4" fill="#82674e" transform="translate(${targetX} 0)">
        <path d="M-20 97V48a20 20 0 0 1 40 0V97Z"/><path d="M0 28V97M-20 60H20M0 101v13"/></g>`}
      <path fill="#b76a40" stroke="#f9c380" stroke-width="3" d="M2 51L91 114V128H2Z"/>
      <path d="M13 68l10 -13M55 98l10 -13" stroke="white" stroke-width="4"/>
      <g fill="#fff4cd" stroke="#69371f" stroke-width="3" paint-order="stroke" font-size="17" font-weight="bold">
        <text x="5" y="91">${mill ? 'top' : 'high'}</text><text x="13" y="119">${mill ? 'middle' : 'low'}</text>
      </g>
      ${tiles.map(t => `<g transform="translate(${center(t)-16} 114)">
        <rect width="32" height="39" fill="#ffedbe" stroke="#72452f"/>
        <path d="${textures[mat] || 'M0 6H32'}" stroke="#8d4c32" fill="none" stroke-linecap="round" stroke-width="3"/>
        <text x="16" y="34" text-anchor="middle" font-size="21" fill="#472637">${t}</text></g>`).join('')}
      ${flags.map((run,i) => `<text x="${center(run.tile)}" y="${170 + flags.slice(0,i).filter(r => r.tile === run.tile).length * 19}"
        fill="#fff2ae" text-anchor="middle" font-size="18">▴${i+1}</text>`).join('')}
      <g class="ss-prop" transform="translate(${x} ${y})">${sled(mill ? crate : moon)}</g>
      ${last ? `<g class="ss-arrows" transform="translate(${x} 0)" fill="white" font-size="17" font-weight="bold" text-anchor="middle">
        <text y="231">moving →</text><text y="252">← friction</text></g>` : ''}
    </svg>`;
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const options = {duration: 1050};
      picture.querySelector('.ss-prop').animate([
        {transform: `translate(${start[0]}px,${start[1]}px) rotate(35deg)`, easing:'ease-in'},
        {transform:'translate(91px,114px)', offset:.32, easing:'ease-out'},
        {transform:`translate(${x}px,114px)`},
      ], options);
      picture.querySelector('.ss-arrows').animate([
        {transform:'translate(91px,0)', offset:0},
        {transform:'translate(91px,0)', offset:.32, easing:'ease-out'},
        {transform:`translate(${x}px,0)`},
      ], options);
    }
    cards.replaceChildren();
    flags.forEach((run, i) => {
      const name = (mill ? millMats : mats)[run.mat];
      const card = add(cards, 'div', `▴${i+1} ${name} · tile ${run.tile}` +
        (secret ? '' : ' · ' + run.mark) + (run.note ? ' · ' + run.note : ''));
      Object.assign(card.dataset, {marker:'', mat:run.mat, mark:run.mark, tile:run.tile});
    });
  };
}

function ready(parent, state, line) {
  line(parent, 'Try a star sled.', 'Pip has a spare star sled. Watch which way it goes.', 'Before the moon goes on stage, try these moves on Pip’s worktable.');
  const lesson = add(parent, 'div');
  const words = status(parent, '');
  const steps = [
    'Push sends the star sled away from Pip’s paw.',
    'Pull on the string brings the sled back to Pip.',
    'Pip pushes again. The sled slows and stops. The cloth rubs against the sled. That rubbing works against the way it moves.',
    'Look at each nudge. Is it a push or a pull?',
  ];
  function picture(toward, label, rough = false) {
    return `<svg viewBox="0 0 310 103" aria-hidden="true">
      <rect y="77" width="310" height="17" rx="6" fill="#ac6235"/>
      ${rough ? '<path d="M50 76H300" stroke="#652d4b" stroke-width="9" stroke-dasharray="5 3"/>' : ''}
      <g fill="#bf7036" stroke="#592e21" stroke-width="2">
        <ellipse cx="28" cy="58" rx="19" ry="14"/><circle cx="12" cy="39" r="6"/><circle cx="28" cy="34" r="7"/><circle cx="44" cy="39" r="6"/>
      </g>
      ${toward ? '<path d="M44 58Q99 71 155 69" stroke="#5a3521" fill="none" stroke-width="3"/>' : ''}
      <g class="ss-star" transform="translate(${toward ? 174 : 235} 75)">${sled(star)}</g>
      <g fill="#42203a" font-weight="bold" font-size="20">
        <text x="10" y="21">Pip</text><text x="86" y="24">${label} ${toward ? '⟵' : '⟶'}</text>
        ${rough ? '<text x="78" y="62">← friction</text>' : ''}
      </g></svg>`;
  }
  function teach() {
    words.textContent = steps[state.step];
    lesson.innerHTML = picture(state.step === 1, ['push','pull','moving'][state.step], state.step === 2);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const pull = state.step === 1;
      lesson.querySelector('.ss-star').animate([
        {transform: pull ? 'translate(235px,75px)' : 'translate(66px,75px)'},
        {transform: pull ? 'translate(174px,75px)' : 'translate(235px,75px)'},
      ], {duration:900, easing:state.step === 2 ? 'ease-out' : 'ease-in-out'});
    }
  }
  teach();
  const next = button(parent, 'next', 'Next', () => {
    if (++state.step < 3) return teach();
    next.hidden = true;
    lesson.replaceChildren();
    words.textContent = steps[3];
    for (const direction of ['away','toward']) {
      const toward = direction === 'toward';
      const box = add(parent, 'fieldset');
      box.dataset.nudge = direction;
      add(box, 'legend', toward ? 'Toward Pip' : 'Away from Pip');
      add(box, 'div').innerHTML = picture(toward, '');
      choices(box, 'force', {push:'Push', pull:'Pull'}, null, key => {
        const cue = toward ? 'The arrow points back to Pip’s paw.' : 'The arrow points away from Pip’s paw.';
        words.textContent = cue + (key === (toward ? 'pull' : 'push') ? ' That’s a ' + key + '.' : ' Try again.');
      });
    }
    add(parent, 'p', 'The star moves right →. Which arrow gets the friction label?');
    choices(parent, 'arrow', {along:'→ Along', against:'← Against'}, null, key => {
      words.textContent = key === 'against' ? '← Friction works against the moving sled.' : '→ That shows the way the sled moves. Try again.';
    });
    parent.querySelector('[data-force]').focus();
  });
}

function help(parent) {
  const fold = add(parent, 'details');
  fold.dataset.help = '';
  const opener = add(fold, 'summary', 'Check where Pip let go');
  fold.ontoggle = () => { if (!fold.open && parent.isConnected) opener.focus({preventScroll:true}); };
  const example = add(fold, 'div');
  const words = add(fold, 'p', 'Try a star sled on two mats.');
  let step = 0;
  const next = button(fold, 'help-next', 'Next', () => {
    step = step % 3 + 1;
    words.textContent = [
      'Let the same star sled go from high both times.',
      'Only the mat changes. Look at the straight lines and the bumps.',
      'Board · tile 6. Rug · tile 2. The rug stopped the star sooner.',
    ][step-1];
    example.innerHTML = ['board','rug'].map(mat => {
      const {tile} = slide(mat, 'high');
      return `<strong>${mats[mat]}</strong><svg viewBox="0 0 356 107" aria-hidden="true">
        <path d="M8 43L91 75H347" stroke="#ad673f" fill="none" stroke-width="6"/>
        <text x="10" y="76" font-size="20">high</text>
        ${tiles.map(t => `<g transform="translate(${center(t)-16} 69)">
          <path d="${textures[mat]}" fill="none" stroke="#4c2331" stroke-width="4" stroke-linecap="round"/>
          <text x="10" y="33" font-size="20">${t}</text></g>`).join('')}
        <g class="ss-example" style="transform:translate(${center(tile)}px,68px)">${sled(star)}</g></svg>`;
    }).join('');
    if (step === 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const prop of example.querySelectorAll('.ss-example')) {
        prop.animate([
          {transform:'translate(8px,42px)'},
          {transform:'translate(91px,68px)', offset:.35, easing:'ease-out'},
          {transform:prop.style.transform},
        ], 1100);
      }
    }
    next.textContent = step === 3 ? 'Show again' : 'Next';
  });
}

function pip(parent, state, line) {
  line(parent, 'Pip tried two mats.', 'Pip shows two stops. Look at the tiles.', 'Pip has pinned up two stops from an earlier rehearsal.');
  const paint = runway(parent, 4);
  paint('felt', 'high', state.runs, {secret:true});
  add(parent, 'p', 'Pip says, “The board slides three times as far!”');
  choices(parent, 'reply', {agree:'I agree', see:'I need to see where you let go', unfair:'That wasn’t fair'}, null, key => {
    check.hidden = key !== 'agree';
    if (key === 'agree') words.textContent = 'Shall we check where I let go?';
    else reveal();
  });
  const words = status(parent, 'What would you say to Pip?');
  const check = button(parent, 'check', 'Check where Pip let go', reveal);
  check.hidden = true;
  const question = add(parent, 'div');
  question.hidden = true;
  function reveal() {
    check.hidden = true;
    paint('felt', 'high', state.runs, {preview:state.runs.length === 2});
    question.hidden = false;
    words.textContent = 'Board from high. Cloth from low. What changed besides the mat?';
  }
  add(question, 'p', 'What did Pip change besides the mat?');
  choices(question, 'changed', {mat:'The mat', mark:'The release mark', sled:'The sled'}, null, key => {
    words.textContent = {
      mat:'We see two mats. Look at where Pip let go, too.',
      sled:'It was the same moon sled. Look at the two marks.',
      mark:'Two things changed. We can’t tell which one made the difference.',
    }[key];
    if (key === 'mark') retry.hidden = false;
  });
  const retry = add(question, 'div');
  retry.hidden = true;
  choices(retry, 'mat', {felt:mats.felt}, 'felt', () => {});
  button(retry, 'release', 'Let go from the high mark', () => {
    state.runs[2] = slide('felt','high');
    paint('felt','high',state.runs, {animate:true});
    words.textContent = 'Felt cloth · high mark · stopped on tile 4. The board still went farther, but 6 and 4. Three times as far came from changing two things.';
  });
  help(parent);
}

function controls(parent, state, marks, paint, release) {
  function select(key, value) {
    state[key] = value;
    paint(state.mat, state.mark, state.runs, {preview:true});
  }
  const mill = state.mark === 'top';
  add(parent, 'p', mill ? 'Choose a mat for the chute.' : 'Choose a mat · straight board, wavy felt or bumpy rug.');
  choices(parent, 'mat', mill ? millMats : mats, state.mat, key => select('mat', key));
  if (marks) choices(parent, 'mark', marks, state.mark, key => select('mark', key));
  button(parent, 'release', marks ? 'Let go' : 'Let go from the high mark', () => release(slide(state.mat, state.mark)));
}

function rehearsal(parent, state, close, line) {
  if (close) line(parent, 'Mira moves the window to tile 3.', 'Mira needs a closer stop. Try both marks for tile 3.', 'Mira moves the window nearer the wings, to tile 3. This time you can change where you let go.');
  else line(parent, 'Pip goes too far! Mira needs the moon on tile 4.', 'Pip keeps sliding past the window. Help Mira stop the moon on tile 4 for the first show.', 'For the first show, Mira wants the painted moon to glide to the window on tile 4. Pip keeps sending it sailing past.');
  add(parent, 'strong', close ? 'Can any mat stop at tile 3 from the high mark?' : 'Which mat will stop the moon at the window?');
  const guesses = close ? {yes:'Yes', no:'No', unsure:'Not sure'} : {...mats, unsure:'Not sure'};
  const predictions = choices(parent, close ? 'answer' : 'predict', guesses, null, key => {
    state.predict = key;
    panel.hidden = false;
    words.textContent = 'Your prediction · ' + guesses[key] + '. Try a run.';
  });
  const paint = runway(parent, close ? 3 : 4);
  paint(state.mat, state.mark, []);
  const panel = add(parent, 'div');
  panel.hidden = true;
  controls(panel, state, close && {high:'High mark', low:'Low mark'}, paint, run => {
    for (const el of predictions.children) el.disabled = true;
    const changed = state.runs.some(r => r.mat !== run.mat && r.mark !== run.mark);
    const previous = state.runs.findIndex(r => r.mat === run.mat && r.mark === run.mark);
    if (previous >= 0) state.runs.splice(previous, 1);
    state.runs.push(run);
    paint(run.mat, run.mark, state.runs, {animate:true});
    const has = (mat, mark) => state.runs.some(r => r.mat === mat && r.mark === mark);
    const allHigh = Object.keys(mats).every(mat => has(mat, 'high'));
    words.textContent = `${mats[run.mat]} · ${run.mark} mark · stopped on tile ${run.tile}.`;
    if (close) {
      if (changed) words.textContent += ' That changed the mat and the mark together.';
      if (atCloseWindow(run)) words.textContent += ' Right at the window!';
      if (allHigh) finding.textContent = 'From high the stops are 6, 4 and 2. None stops at tile 3.';
      if (has('felt','high') && has('felt','low')) cloth.textContent = 'Felt cloth can’t stop at 3 from either mark (4 or 2).';
      use.textContent = 'Use ' + mats[run.mat].toLowerCase() + ' from ' + run.mark + ' for rehearsal';
      use.hidden = false;
    } else if (allHigh) {
      finding.textContent = 'More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.';
      if (state.predict === 'rug') cloth.textContent = 'You picked the rough rug. It stopped on tile 2, short of the window.';
      if (state.predict === 'board') cloth.textContent = 'You picked the polished board. It stopped on tile 6, past the window.';
      use.hidden = false;
    }
  });
  const words = status(parent, 'Make a prediction first. Not sure is fine.');
  const finding = add(parent, 'p'), cloth = add(parent, 'p');
  const use = button(parent, 'use', 'Use the felt cloth for the show', () => {
    state.kept = close ? state.runs.at(-1) : slide('felt','high');
    kept.textContent = `Mira’s rehearsal · ${mats[state.kept.mat]} from ${state.kept.mark}, tile ${state.kept.tile}.`;
    words.textContent = kept.textContent;
  });
  use.hidden = true;
  const kept = add(parent, 'p');
  help(parent);
}

function model(root) {
  const fold = add(root, 'details');
  add(fold, 'summary', 'For grown-ups');
  add(fold, 'p', 'This is a model. The stopping tiles are invented for this game. They don’t predict distances on real materials.');
}

export function mountScenery(root, prefs) {
  const state = visit(prefs.math);
  const line = reading(root, prefs);
  const panes = {};
  function show(key) {
    const current = chooseCase(state, key);
    for (const [name, pane] of Object.entries(panes)) pane.hidden = name !== key;
    const pane = panes[key];
    if (pane.hasChildNodes()) return;
    if (key === 'ready') ready(pane, current, line);
    else if (key === 'pip') pip(pane, current, line);
    else rehearsal(pane, current, key === 'close', line);
  }
  choices(root, 'case', cases, state.current, show);
  for (const name of Object.keys(cases)) {
    panes[name] = add(root, 'section');
    panes[name].dataset.pane = name;
  }
  show(state.current);
  model(root);
}

export function mountCrate(root, prefs) {
  const line = reading(root, prefs);
  line(root, 'Stop before the flour line at the end of tile 3.', 'The miller needs a crate to stop before the flour line at the far edge of tile 3.', 'Slide the crate down the delivery chute. The miller marked the far edge of tile 3 with flour. Can you stop before that line?');
  const state = {mat:'a', mark:'top', runs:[]};
  const same = {crate:false, mark:false, mat:false};
  const changes = {crate:'crate changed', mark:'chute mark changed', mat:'more than the mat changed'};
  const setup = add(root, 'fieldset');
  add(setup, 'legend', 'Set up your comparison');
  for (const [key, label] of Object.entries({crate:'Same crate', mark:'Same chute mark', mat:'Only the mat changes'})) {
    const el = button(setup, 'toggle', label, () => {
      same[key] = !same[key];
      el.setAttribute('aria-pressed', String(same[key]));
    });
    el.dataset.toggle = key;
    el.setAttribute('aria-pressed', 'false');
  }
  const paint = runway(root, 3, true);
  paint('a','top',[]);
  const tested = new Set();
  controls(root, state, {top:'Top mark', middle:'Middle mark'}, paint, run => {
    const fair = fairTest(same);
    run.note = fair ? 'fair test' : 'not a fair comparison · ' +
      Object.keys(same).filter(key => !same[key]).map(key => changes[key]).join(', ');
    if (fair && run.mark === 'top') tested.add(run.mat);
    state.runs.push(run);
    if (state.runs.length > 3) state.runs.shift();
    paint(run.mat, run.mark, state.runs, {animate:true});
    words.textContent = `${millMats[run.mat]} · ${run.mark} mark · stopped on tile ${run.tile} · ${run.note}.`;
    reason.hidden = false;
  });
  const words = status(root, 'Which things will you keep the same?');
  const reason = add(root, 'div');
  reason.hidden = true;
  add(reason, 'p', 'Pick a mat above for the miller to use from the top. Why that mat?');
  choices(reason, 'reason', {before:'It stopped before the marker', farthest:'It went farthest', rough:'It looked rough'}, null, key => {
    if (key !== 'before') words.textContent = 'What did the fair test show?';
    else if (tested.size < 2) words.textContent = 'Try both mats from the top with all three switches on.';
    else if (state.mat === 'a') words.textContent = 'Mat A reached tile 5, past the flour. Which mat stopped sooner?';
    else words.textContent = 'Mat B stopped on tile 3, just before the flour line. Mat A went past to tile 5.';
  });
  model(root);
}
