import {line, actions, cue, hint, direct, changed, plain, source, script, crowded, revision} from './under-floor-core.mjs';

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, text, click) {
  const b = add(parent, 'button', text);
  b.type = 'button';
  b.onclick = click;
  return b;
}
function row(parent, labels, pick) {
  const group = add(parent, 'div', '', 'wb-row');
  labels.forEach((label, i) => {
    const b = button(group, label, () => {
      for (const item of group.children) item.setAttribute('aria-pressed', String(item === b));
      pick(b.textContent, i);
    });
    b.setAttribute('aria-pressed', 'false');
  });
  return group;
}
function status(parent) {
  const words = add(parent, 'p');
  words.setAttribute('role', 'status');
  return words;
}
function reading(root, prefs) {
  root.classList.add('uf-study');
  const directions = [];
  const levels = ['short', 'longer', 'original'];
  let level = levels.includes(prefs.reading) ? levels.indexOf(prefs.reading) : 2;
  const bar = add(root, 'div', '', 'wb-row uf-reading');
  add(bar, 'strong', 'Reading');
  const buttons = row(bar, ['Short', 'Longer', 'Original'], (_, i) => {
    level = i;
    for (const {el, options} of directions) el.textContent = options[i];
  });
  buttons.children[level].setAttribute('aria-pressed', 'true');
  return (parent, ...options) => {
    const el = add(parent, 'p', options[level]);
    directions.push({el, options});
  };
}

// A cutout theatre. The cue remains in words, and the final pose works without motion.
function stage(parent, action, stuck) {
  const leap = action === actions[2], giggle = action === actions[0];
  const lean = leap ? 18 : giggle ? -10 : 0;
  const lift = stuck || !action ? 0 : leap ? 8 : 6;
  const paws = action === actions[1] || action === 'up' ? 'M-7 48l-15 -3M7 48l15 -3' : 'M-6 48l-9 7M6 48l9 7';
  parent.innerHTML = `<svg viewBox="0 0 254 82" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" stroke="#482631" stroke-width="2">
    <rect x="1" y="1" width="252" height="80" fill="#315760" rx="8"/>
    <path fill="#f6cc71" d="M23 0Q40 33 53 0M201 0Q213 34 231 0"/>
    <path d="M1 74V1H40Q34 36 15 46L28 74ZM253 74V1H214Q220 36 239 46L226 74Z" fill="#ac3f48"/>
    <rect x="3" y="68" width="248" height="11" rx="4" fill="#d89850"/><path d="M88 68v11M166 68v11"/>
    <path d="M40 43v20q18 8 36 0V43Z" fill="#c84e48"/><path stroke="#ffdc83" d="M41 45l8 18 9-18 9 18 8-18"/>
    <ellipse cx="58" cy="43" rx="18" ry="5" fill="#fff3ce"/><path d="M55 39L36 26M65 39L76 22" stroke="#ffce70" stroke-width="4"/>
    <g transform="translate(${leap && !stuck ? 186 : 146} 0)">
      <path stroke-width="7" d="M-6 57v${8-lift}h-4 M6 57v${leap && !stuck || action === 'up' ? 0 : 8}h-4"/>
      <g transform="rotate(${lean} 0 57)">
        <path d="M7 52Q32 64 29 32Q53 56 26 63L6 59" fill="#ee8745"/><path d="M28 45L29 32L38 46L33 44L31 48Z" fill="#fff4cb"/>
        <path fill="#64ac9b" d="M-13 58L-8 38H8L13 58Z"/><path d="${paws}" stroke-width="6" stroke="#e8823f"/>
        <path d="M0 20L-17 10L-15 28Q-20 36 0 44Q20 36 15 28L17 10Z" fill="#f38a48"/>
        <path d="M-16 30Q-6 28 0 36Q5 28 16 30Q16 39 0 44Q-16 39 -16 30" fill="#fff5d2"/>
        <path d="M-3 35H3L0 38Z" fill="#482631"/>
        <path d="${giggle ? 'M-10 27q3-4 6 0M4 27q3-4 6 0' : 'M-7 26v2M7 26v2'}" stroke-width="3"/>
      </g>
    </g></svg>`;
}

// Printed direction cards stay useful when the device has no local voice.
const icons = [
  'M2 7q4-8 8 0t8 0M2 13q4-8 8 0t8 0',
  'M7 3v14M13 3v14',
  'M2 16Q7-5 17 10M16 4l2 7-7-1',
];
function icon(b, path) {
  b.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="${path}"/></svg>`);
}

function warmup(pane, say, audio) {
  const couplet = 'Drip, drop, on the barn roof top.\nDrip, drop, will it ever stop?';
  say(pane, 'Try a spare card.', 'Try a spare card. A drummer waits in the barn.',
    'Mira has a spare card. Even the roof has a part in this one.');
  add(pane, 'p', couplet, 'uf-script');
  const hear = button(pane, 'Hear it', () => audio.speak(couplet));
  add(pane, 'p', 'Read it aloud to someone nearby, or read it yourself.');
  add(pane, 'p', 'Which sound came back?');
  row(pane, ['roof top', 'drip, drop', 'ever stop'], answer => {
    reply.textContent = answer === 'drip, drop' ? 'Drip, drop starts both lines.' : 'That comes once. Try the start of each line.';
  });
  const reply = status(pane);
  add(pane, 'small', 'For grown-ups · The printed route gives no evidence of listening.');
  return () => {
    hear.hidden = document.getElementById('mute-world').getAttribute('aria-pressed') !== 'false' || !audio.localVoice();
  };
}

function plainLine(pane) {
  const fold = add(pane, 'details');
  add(fold, 'summary', 'Try a plain line');
  add(fold, 'p', 'Pip stood on the floorboards.', 'uf-script');
  add(fold, 'p', 'Which word tells us what his feet feel?');
  row(fold, ['Pip', 'stood', 'floorboards', plain], answer => {
    reply.textContent = answer === plain ? 'We know where Pip stood. His feet might even be asleep.' :
      {Pip:'Pip is his name.', stood:'Stood tells us what Pip did.', floorboards:'Floorboards tells us where.'}[answer];
  });
  const reply = status(fold);
}

function rehearsal(pane, say, contrast) {
  if (contrast) say(pane, 'Try a new word.', 'Try a new word. Keep the drum cue.',
    'Try a new word. Mira hands Pip the new script just as the curtain goes up.');
  else say(pane, 'Tap a word, then a cue.', 'Tap a word, then a cue. The drummer needs a sound and Pip needs a feeling.',
    'Tap a word, then a cue. “What do I do with my feet?” asks Pip.');
  let word, action;
  const words = row(pane, line, text => {
    word = text;
    slotReply.textContent = '';
    if (!directions.hidden) {
      perform();
      reply.scrollIntoView({block:'nearest'});
    }
  });
  words.classList.add('uf-words');
  const slots = add(pane, 'div', '', 'wb-row uf-slots');
  const drummer = button(slots, 'Drummer · sound', () => place('Drummer', drummer));
  const pip = button(slots, 'Pip · feet', () => place('Pip', pip));
  icon(drummer, 'M2 7v9h16V7ZM3 3l5 5M17 3l-5 5');
  icon(pip, 'M4 3v11q0 5 5 3l8-1q2-5-7-5V3Z');
  const slotReply = status(pane);
  const directions = add(pane, 'div');
  directions.hidden = true;
  add(directions, 'p', 'How should Pip play it? Pick a move and a word to go with it.');
  const moves = row(directions, contrast ? [actions[2], actions[0], actions[1]] : actions, choice => {
    action = choice;
    perform();
    reply.scrollIntoView({block:'nearest'});
  });
  for (const b of moves.children) icon(b, icons[actions.indexOf(b.textContent)]);
  const picture = add(pane, 'div', '', 'uf-stage');
  words.before(picture);
  const reply = status(directions);
  stage(picture);
  const finding = add(directions, 'div');
  finding.hidden = true;
  if (contrast) {
    for (const b of words.children) b.disabled = true;
    drummer.disabled = pip.disabled = true;
    drummer.append(' · Scritch');
    pip.append(' · tickled');
    const swap = button(pane, 'Swap tickled for caught', () => {
      words.children[4].textContent = changed;
      for (const b of words.children) b.disabled = false;
      pip.lastChild.textContent = ' · caught';
      slotReply.textContent = 'Drummer: scritch, scritch. What happened to Pip’s toes?';
      swap.hidden = true;
      directions.hidden = false;
      words.firstChild.focus();
    });
    add(finding, 'p', 'Which word changed how it feels?');
    row(finding, ['Scritch', 'floorboards', changed], answer => {
      feedback.textContent = answer === changed ? 'Caught took the place of tickled.' : 'That was in both lines. Look at the word before Pip’s.';
    });
    const feedback = status(finding);
    plainLine(pane);
  }
  function place(who, target) {
    if (cue(word) !== who) {
      slotReply.textContent = hint(word, who);
      return;
    }
    if (!target.dataset.filled) {
      target.dataset.filled = 'yes';
      target.append(' · ' + word);
    }
    slotReply.textContent = who === 'Pip' ? 'Pip curls his toes.' : 'Drummer: scritch, scritch.';
    if (directions.hidden && drummer.dataset.filled && pip.dataset.filled) {
      directions.hidden = false;
      word = null;
      for (const token of words.children) token.setAttribute('aria-pressed', 'false');
    }
  }
  function perform() {
    const fits = cue(word) && action;
    if (fits && picture.parentNode !== directions) reply.before(picture);
    stage(picture, fits ? action : null, contrast);
    reply.textContent = action ? direct(action, word) : 'Pick a move for Pip.';
    finding.hidden = !fits;
  }
}

function mystery(pane, say) {
  say(pane, 'Where did that sound come from?', 'Where did that sound come from? Check what Pip did before the sound.',
    'Where did that sound come from? Mira leans over the edge of the stage.');
  stage(add(pane, 'div', '', 'uf-stage'), 'up');
  const scriptLine = add(pane, 'p', 'Pip ', 'uf-script');
  const feet = add(scriptLine, 'span', 'lifted both feet');
  scriptLine.append('. Scritch. Scritch.');
  row(pane, [source, 'under the floor', 'inside a boot'], answer => {
    feet.className = 'uf-mark';
    reply.textContent = answer === source ? 'Pip lifted both feet. The sound goes on. No words tell us where it comes from.' :
      'Maybe. The line says “lifted both feet.” Can you find words that tell us where the sound starts?';
    volume.hidden = answer !== source;
  });
  const reply = status(pane);
  const volume = add(pane, 'div');
  volume.hidden = true;
  add(volume, 'p', 'You’re directing. How should the second scritch sound?');
  row(volume, ['louder', 'same', 'softer'], choice => {
    note.textContent = script(choice);
    note.dataset.volume = choice;
  });
  const note = status(volume);
}

function help(root) {
  const example = add(root, 'details', '', 'uf-help');
  const summary = add(example, 'summary', 'Which word could the drummer play?');
  add(example, 'p', 'Mira’s spare card');
  const card = add(example, 'p', '', 'uf-script');
  const notes = ['Plink', '. A ', 'cold', ' drop ', 'slipped', ' down my collar.'].map(t => add(card, 'span', t));
  const steps = [
    'The drummer can play “Plink.”',
    'Cold tells me how the drop feels. Slipped tells me how it moves on my skin.',
    'I’ll shiver when the cold drop runs down my back.',
  ];
  const reply = status(example);
  let step = 0;
  const next = button(example, 'Next', () => {
    step = (step + 1) % steps.length;
    show();
  });
  function show() {
    notes.forEach((el, i) => el.className = (step === 0 ? i === 0 : i === 2 || i === 4) ? 'uf-mark' : '');
    reply.textContent = steps[step];
    next.textContent = step === 2 ? 'Try again' : 'Next';
  }
  show();
  summary.onclick = () => summary.focus({preventScroll:true});
}

export function mountFloor(node, prefs, audio) {
  const say = reading(node, prefs);
  const cases = ['Get ready', 'Find the cues', 'One word changed', 'Where is the sound?'];
  const picker = row(node, cases, (_, index) => {
    if (!panes[0].hidden && index !== 0) audio.stopHearing();
    panes.forEach((pane, i) => pane.hidden = i !== index);
    if (index === 0) updateVoice();
  });
  picker.classList.add('uf-cases');
  const panes = cases.map((label, i) => {
    const pane = add(node, 'div', '', 'uf-pane');
    pane.setAttribute('role', 'group');
    pane.setAttribute('aria-label', label);
    pane.hidden = i !== 1;
    return pane;
  });
  picker.children[1].setAttribute('aria-pressed', 'true');
  const updateVoice = warmup(panes[0], say, audio);
  rehearsal(panes[1], say, false);
  rehearsal(panes[2], say, true);
  mystery(panes[3], say);
  help(node);
  const fold = node.closest('details');
  fold.addEventListener('toggle', () => {
    if (panes[0].hidden) return;
    if (fold.open) updateVoice();
    else audio.stopHearing();
  });
}

export function mountRoom(node, prefs) {
  const say = reading(node, prefs);
  say(node, 'Which room feels crowded? Tap the words that show it.',
    'Which room feels crowded? Tap the words that show it. Both rooms are quiet.',
    '“I’m running out of space,” says Lucie. Which room feels crowded? Tap the words that show it.');
  const groups = [
    ['The room was quiet.', 'Six chairs', 'stood in a row'],
    ['The room was silent.', 'Elbows and hat brims', crowded],
  ].map((phrases, index) => {
    const group = add(node, 'fieldset', '', 'uf-page');
    add(group, 'legend', index ? 'B' : 'A');
    return row(group, phrases, answer => {
      for (const b of groups[1 - index].children) b.setAttribute('aria-pressed', 'false');
      reply.textContent = answer === crowded ? 'Pressed in from every side. There’s hardly room to move.' :
        'Which words show how little space there is? Try either room.';
      swap.hidden = answer !== crowded;
    });
  });
  const reply = status(node);
  const swap = add(node, 'div');
  swap.hidden = true;
  add(swap, 'p', 'Make room A feel crowded. Swap “stood in a row” for another ending.');
  row(swap, [revision, 'were painted blue', 'waited by the door'], ending => {
    const comment = ending === revision ? 'Now the chairs press together.' :
      ending === 'were painted blue' ? 'Blue tells us the color. How close are the chairs?' :
      'That tells us where they are. Is there space between them?';
    draft.textContent = 'The room was quiet. Six chairs ' + ending + '. ' + comment;
  });
  const draft = status(swap);
}
