import {links, inspectPlan} from './lantern-plan-core.mjs';
import {card, drawing, symbols} from './lantern-plan-art.mjs';

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, label, click) {
  const b = add(parent, 'button', label);
  b.type = 'button';
  b.onclick = click;
  return b;
}
function note(parent) {
  const p = add(parent, 'p');
  p.setAttribute('role', 'status');
  return p;
}
function sheet(parent, image = '') {
  const el = add(parent, 'div', '', 'lp-sheet');
  el.innerHTML = image;
  return el;
}
function press(b, selected) {
  b.setAttribute('aria-pressed', String(selected));
}

function bench(parent, copy) {
  if (copy) {
    add(parent, 'p', 'A stranger left this plan on the boat. Follow the letters. Can you copy the wires and switch on your sheet below?');
    sheet(parent, card('stranger'));
    add(parent, 'strong', 'Your copy');
  } else {
    add(parent, 'p', 'Join a cell end (P or N) to a lamp contact (S or T). Tap the same pair to rub it out.');
  }
  const plan = sheet(parent);
  let mask = copy ? 0 : 1, closed = true, prediction = '', tested = false;
  const row = add(parent, 'div', '', 'lp-grid');
  const wires = links.map((pair, index) => button(row, pair, () => {
    mask ^= 1 << index;
    edit();
  }));
  const toggle = button(parent, '', () => {
    closed = !closed;
    edit();
  });
  const bridge = add(parent, 'p', 'The hump carries P–T over N–S. They don’t meet.');
  const ask = add(parent, 'div');
  add(ask, 'p', 'What will the lamp do?');
  const choices = add(ask, 'div', '', 'lp-grid');
  const guesses = ['Glow', 'Stay off'].map(guess => button(choices, guess, () => {
    prediction = guess;
    tested = false;
    paint();
  }));
  const test = button(ask, 'Test plan', () => {
    tested = true;
    paint();
    result.scrollIntoView({block: 'nearest'});
  });
  test.className = 'lp-test';
  const result = note(parent);
  function edit() {
    tested = false;
    prediction = '';
    paint();
  }
  function paint() {
    const {state, reason} = inspectPlan(mask, closed);
    plan.innerHTML = drawing(mask, closed, tested && state === 'glow');
    wires.forEach((b, i) => {
      const present = !!(mask & (1 << i));
      b.textContent = (present ? 'Rub out ' : 'Join ') + links[i];
      press(b, present);
    });
    toggle.textContent = closed ? 'Switch closed · Open it' : 'Switch open · Close it';
    bridge.hidden = (mask & 6) !== 6;
    ask.hidden = state === 'paused';
    guesses.forEach(b => press(b, b.textContent === prediction));
    test.disabled = !prediction;
    let text = state === 'paused' ? reason : '';
    if (tested) {
      text = reason;
      if (copy && state === 'glow') {
        text += mask === 6 ? ' You copied the stranger’s plan.' :
          ' This works, too! The stranger joined P to a different lamp contact. Trace that line again.';
      }
    }
    result.textContent = text;
  }
  paint();
}

function comparison(parent) {
  add(parent, 'p', 'Which plan will light the quay?');
  const cards = add(parent, 'div', '', 'lp-cards');
  const a = add(cards, 'div');
  add(a, 'strong', 'A · Wick’s plan');
  sheet(a, card('neat'));
  const b = add(cards, 'div');
  add(b, 'strong', 'B · Around a post');
  const bend = sheet(b, card('bent'));
  const guesses = add(parent, 'div', '', 'lp-grid');
  for (const label of ['A only', 'B only', 'Both', 'Neither']) {
    const choice = button(guesses, label, () => {
      for (const other of guesses.children) press(other, other === choice);
      test.disabled = false;
      feedback.textContent = '';
      locate.hidden = true;
      marked.innerHTML = card('neat');
      reply.textContent = '';
      for (const spot of spots.children) press(spot, false);
      bend.innerHTML = card('bent');
    });
    press(choice, false);
  }
  const test = button(parent, 'Test both plans', () => {
    bend.innerHTML = card('bent', true);
    feedback.textContent = 'Only B glows. P reaches S through the switch. The path runs through the lamp to T, then bends back to N. Where does A break?';
    locate.hidden = false;
    feedback.scrollIntoView({block: 'nearest'});
  });
  test.className = 'lp-test';
  test.disabled = true;
  const feedback = note(parent);
  const locate = add(parent, 'div');
  locate.hidden = true;
  add(locate, 'strong', 'Mark Wick’s plan');
  const marked = sheet(locate, card('neat'));
  const spots = add(locate, 'div', '', 'wb-row');
  const hints = [
    ['switch', 'At the switch', 'The bar touches both dots. Look for two ends that don’t meet.'],
    ['return', 'Near N', 'There! The wire from T stops one mark short of N. That’s the bit Wick needs.'],
    ['lamp', 'Just before S', 'The line at S runs all the way to the lamp. Trace the other side.'],
  ];
  for (const [key, label, hint] of hints) {
    const spot = button(spots, label, () => {
      for (const other of spots.children) press(other, other === spot);
      marked.innerHTML = card('neat', false, key);
      reply.textContent = hint;
      reply.scrollIntoView({block: 'nearest'});
    });
    press(spot, false);
  }
  const reply = note(locate);
}

function example(parent) {
  add(parent, 'p', 'The long cell line goes to P. The short one goes to N. A cross in a circle is the lamp. Look at the two little switch dots.');
  const picture = sheet(parent);
  let closed = false;
  const toggle = button(parent, '', () => {
    closed = !closed;
    show();
  });
  const result = note(parent);
  function show() {
    picture.innerHTML = drawing(9, closed, closed);
    toggle.textContent = closed ? 'Open the switch' : 'Close the switch';
    result.textContent = closed ? 'The bar joins both dots. ' + inspectPlan(9, true).reason :
      'The bar is lifted. Trace from P. The gap at the switch breaks the path, so the lamp stays off.';
  }
  show();

  add(parent, 'strong', 'Find the symbols');
  const prompt = add(parent, 'p');
  const options = add(parent, 'div', '', 'lp-grid');
  let index = 0;
  const targets = ['Cell', 'Wire', 'Switch', 'Lamp'];
  for (const {name, picture} of symbols) {
    const b = button(options, '', () => {
      hint.textContent = name === targets[index] ? 'Yes! That’s the ' + name.toLowerCase() + '.' :
        'That’s the ' + name.toLowerCase() + '. Try another shape.';
    });
    b.innerHTML = picture;
  }
  const hint = note(parent);
  button(parent, 'Next symbol', () => {
    index = (index + 1) % targets.length;
    ask();
  });
  function ask() {
    prompt.textContent = 'Which sign means “' + targets[index].toLowerCase() + '”?';
    hint.textContent = '';
  }
  prompt.setAttribute('aria-live', 'polite');
  ask();
}

export function mountLantern(root, prefs = {}) {
  const lab = add(root, 'div', '', 'lp-lab');
  add(lab, 'strong', 'Light the quay · A pretend puzzle on screen');
  const story = add(lab, 'p', '“The boat’s coming!” Wick peers into the mist. “Can you get my lantern to glow?”');
  const clue = add(lab, 'p', 'A cell has two ends. A filament joins the two contacts inside this lamp. See if you can make a loop through both.');
  const reading = add(add(lab, 'label', 'Reading '), 'select');
  for (const [key, label] of [['short', 'Short'], ['longer', 'Full story'], ['original', 'Original clues']]) {
    reading.add(new Option(label, key));
  }
  reading.value = prefs.reading || 'short';
  reading.onchange = () => {
    story.hidden = reading.value === 'short';
    clue.hidden = reading.value !== 'original';
  };
  reading.onchange();
  const menu = add(lab, 'div', '', 'lp-grid');
  const pages = [
    ['My drawing', p => bench(p, false)],
    ['A stranger’s plan', p => bench(p, true)],
    ['Find the gap', comparison],
    ['Wick’s example', example],
  ].map(([label, build]) => {
    const tab = button(menu, label, () => show(page));
    const page = add(lab, 'div', '', 'lp-page');
    build(page);
    return {page, tab};
  });
  function show(active) {
    for (const {page, tab} of pages) {
      page.hidden = page !== active;
      press(tab, page === active);
    }
  }
  show(pages[0].page);
}
