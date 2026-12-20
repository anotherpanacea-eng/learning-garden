import {editions, names, reviewEdition} from './lantern-time-core.mjs';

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

function picture(parent, id) {
  const pictures = {
    apple: '<path fill="#567a42" d="M40 26Q39 12 51 12Q51 21 40 26Z"/><path fill="#d54e31" d="M40 23C19 11 25 48 40 41C55 48 61 11 40 23Z"/>',
    reed: '<path fill="#90b64e" d="M32 39L18 16L36 30L30 9L42 27L50 12L46 40Z"/><path d="M48 39L59 19M28 34H50" fill="none"/>',
    bell: '<path fill="#adb6b3" d="M35 15V8H45V15Z"/><circle cx="40" cy="47" r="6" fill="#e89c39"/><path fill="#f2bd54" d="M18 45Q27 39 27 26A13 13 0 0 1 53 26Q53 39 62 45Z"/><path d="M34 28Q33 22 39 20" stroke="#fff6cf" fill="none"/>',
    packet: '<path fill="#f8db8f" d="M23 6H57V53H23Z"/><path fill="#fff3cb" d="M23 6H57L52 15H28Z"/><path d="M40 45V29M40 38Q40 23 29 26Q27 37 40 38M40 32Q40 18 51 21Q53 32 40 32" fill="#92b859"/>',
  };
  const art = add(parent, 'span', '', 'lt-art');
  art.setAttribute('aria-hidden', 'true');
  const boat = '<path fill="#b97742" d="M9 38Q40 43 71 38L60 51H20Z"/><path fill="none" stroke="#306f81" d="M6 54Q22 49 40 54T74 54"/>';
  art.innerHTML = '<svg viewBox="0 0 80 60" fill="none" stroke="#563424" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">' +
    pictures[id] + (id === 'apple' || id === 'reed' ? boat : '') + '</svg>';
}

function lesson(root) {
  const example = add(root, 'details');
  add(example, 'summary', 'Try a picture clue with Dot');
  add(example, 'p', '“I bought a seed packet.” Pick what Dot bought.');
  const row = add(example, 'div', '', 'wb-row');
  const note = add(example, 'p');
  note.setAttribute('role', 'status');
  const packet = button(row, 'Seed packet', () => {
    note.textContent = 'Now find a detail only the picture gives us.';
    next.hidden = false;
  });
  picture(packet, 'packet');
  packet.setAttribute('aria-label', 'Seed packet with a sprout on the front');
  picture(button(row, 'Bell', () => { note.textContent = 'Look for the packet in Dot’s sentence.'; }), 'bell');
  const next = add(example, 'div', '', 'wb-row');
  next.hidden = true;
  button(next, 'A price', () => { note.textContent = 'No price is shown. Look at the front.'; });
  button(next, 'A sprout', () => {
    note.textContent = 'The words tell us what Dot bought. The drawing adds the sprout.';
  });
  const demo = add(root, 'details');
  add(demo, 'summary', 'Dot’s delivery example');
  add(demo, 'p', 'Dot wants the last delivery before lunch. Bread at 9, plums at 11, lunch at noon, pears at 1.');
  const clue = add(demo, 'p');
  clue.setAttribute('role', 'status');
  const step = button(demo, 'Find the telling word', () => {
    const first = step.textContent !== 'Compare times';
    clue.textContent = first ? '“Before” rules out the pears. Bread and plums arrived earlier.' :
      '11 is later than 9. The plums were last before lunch.';
    step.textContent = first ? 'Compare times' : 'Start again';
  });
}

function cover(parent, title) {
  const lid = button(parent, 'Cover ' + title, () => {
    body.hidden = !body.hidden;
    lid.textContent = (body.hidden ? 'Uncover ' : 'Cover ') + title;
    lid.setAttribute('aria-expanded', String(!body.hidden));
  });
  lid.setAttribute('aria-expanded', 'true');
  const body = add(parent, 'div');
  return body;
}

function edition(parent, key) {
  const {times, counts, choices} = editions[key];
  const pane = add(parent, 'div', '', 'lt-edition');
  pane.dataset.edition = key;
  const marks = new Set();
  let phrase, answer;
  function select(row, id, text, choose) {
    const b = button(row, text, () => {
      for (const other of row.children) other.setAttribute('aria-pressed', String(other === b));
      choose(id);
      result.textContent = '';
    });
    b.dataset.pick = id;
    b.setAttribute('aria-pressed', 'false');
  }
  if (choices) {
    const report = cover(pane, 'report');
    add(report, 'p', 'Underline the part that tells you what to look for.');
    const text = add(report, 'div', '', 'lt-report');
    const words = counts ? [['clue', 'We checked and saw no ducks'], ['subject', 'at the pond.']] :
      [['subject', 'The lanterns left on the'], ['clue', 'first boat after the bell.']];
    for (const [id, word] of words) select(text, id, word, value => { phrase = value; });
  }
  const record = choices ? cover(pane, counts ? 'chart' : 'log') : pane;
  add(record, 'p', counts ? 'Mark the checked zero and the missing check. A dash means nobody looked.' :
    !choices ? 'Tap the mark for the bell.' :
    'All departures through noon. Times are exact. Pick two marks that back your line. If the log ends too soon, use the bell and the last boat.');
  const strip = add(record, 'div', '', 'lt-strip');
  for (const [id, value] of Object.entries(times || counts)) {
    const card = button(strip, '', () => {
      if (!choices) marks.clear();
      if (marks.has(id)) marks.delete(id);
      else marks.add(id);
      for (const b of strip.children) b.setAttribute('aria-pressed', String(marks.has(b.dataset.mark)));
      result.textContent = '';
      if (!choices) check();
    });
    card.dataset.mark = id;
    card.setAttribute('aria-pressed', 'false');
    if (times) picture(card, id);
    add(card, 'span', names[id]);
    add(card, 'strong', counts ? (value === null ? '—' : String(value)) : value === 12 ? 'Noon' : value + ' am');
    if (value === null) card.setAttribute('aria-label', names[id] + ', dash');
  }
  if (choices) {
    add(pane, 'p', counts ? 'Which day fits the report?' : 'What can Pip print?');
    const endings = add(pane, 'div', '', 'wb-row');
    for (const id of choices) select(endings, id, names[id], value => { answer = value; });
    button(pane, 'Try this line', check).dataset.print = '';
  }
  const result = add(pane, 'p');
  result.setAttribute('role', 'status');
  function check() {
    const {hint, line} = reviewEdition(key, phrase, marks, answer);
    result.textContent = hint || line;
    result.classList.toggle('lt-print', Boolean(line));
  }
  return pane;
}

export function mountLantern(root, prefs = {}) {
  const more = add(root, 'p', '“First boat of the day,” says Pip. “I saw it go.” Dot taps the report. “Read the rest of that sentence.”');
  const extended = add(root, 'p', 'Compare the printed times, even if two marks sit side by side. Try covering a source. What does the other tell you?');
  const controls = add(root, 'div', '', 'wb-row');
  function support(label, choices, selected, update) {
    const input = add(add(controls, 'label', label + ' '), 'select');
    for (const [key, name] of Object.entries(choices)) input.add(new Option(name, key));
    if (selected) input.value = selected;
    input.onchange = () => update(input.value);
    input.onchange();
    return input;
  }
  support('Reading', {short: 'Short', longer: 'Full story', original: 'Original clues'}, prefs.reading, value => {
    more.hidden = value === 'short';
    extended.hidden = value !== 'original';
  });
  const editionsRow = add(root, 'div', '', 'wb-row');
  const rounds = Object.keys(editions).map(key => {
    const tab = button(editionsRow, editions[key].title, () => show(key));
    tab.dataset.issue = key;
    return {tab, key, pane: edition(root, key)};
  });
  let start;
  function show(key) {
    if (start) start.value = ({bell: 'pictures', first: 'work', stamp: 'plan'})[key] || '';
    for (const round of rounds) {
      round.tab.setAttribute('aria-pressed', String(round.key === key));
      round.pane.hidden = round.key !== key;
    }
  }
  start = support('Start with', {pictures: 'Pictures', work: 'Work it out', plan: 'Plan ahead'}, prefs.math,
    value => show(value === 'plan' ? 'stamp' : value === 'work' ? 'first' : 'bell'));
  const other = new Option('Other edition', '');
  other.disabled = true;
  start.add(other);
  lesson(root);
}
