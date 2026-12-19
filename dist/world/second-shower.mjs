import {SPACES, LIMIT, FRESH, TESTS, checkPrediction, compareTest, CUP, LIDS}
  from './second-shower-core.mjs';

const COVERS = {bare: 'Bare slope', reeds: 'Reed sponge'};
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

// Every passage carries a short and a full reading. Paint shows one.
const say = (short, full = short) =>
  `<span data-read="short">${short}</span><span data-read="full">${full}</span>`;
const tell = (node, [short, full] = []) => { node.innerHTML = short ? say(short, full) : ''; };
const options = (top, blank = '') => blank +
  Array.from({length: top + 1}, (_, n) => `<option value="${n}">${n}</option>`).join('');
const marks = (n, kind, mark) => `<span data-drop="${kind}">${mark}</span>`.repeat(Math.max(0, n));

// Old, new and spilled water sit in separate wells. Counts are always in text.
const well = (p, label) => `<div class="shower-well" data-pics aria-hidden="true">` +
  `<span class="shower-well-label">${label}</span><span class="shower-tray">` +
  marks(p.priorStored, 'old', '●') + marks(p.storedNew, 'new', '+') + marks(p.emptySlots, 'gap', '○') +
  `</span><span class="shower-spill">${marks(p.runoffNew, 'spill', '×')}</span></div>`;
const counts = p => `${p.priorStored} old, ${p.storedNew} new kept, ${p.runoffNew} ran off`;
const pick = '<option value="">Pick</option>';

const predictMarkup = () => `
<p>${say('Two fresh trays. Pip left his boots below the reeds. Will they get wet?',
  'Pip left his boots below the reeds. Set the first trays aside. This fresh pair starts with seven old drops in each tray. Every drop needs a free space to stay.')}</p>
<p class="shower-ask">${say('Six drops fall on each tray. How many stay?',
  'Six new drops fall on each tray. Where will they go? Pick how many stay and how many run off.')}</p>
${Object.entries(COVERS).map(([cover, name]) => `
<fieldset class="shower-cover" data-cover="${cover}">
  <legend>${name}</legend>
  <p class="shower-limit">${say(`Keeps up to ${LIMIT[cover]} new drops. ${FRESH.start} of ${SPACES} spaces full.`,
    `Keeps up to ${LIMIT[cover]} new drops per shower. ${FRESH.start} of its ${SPACES} spaces hold old water.`)}</p>
  <div class="shower-choice">
    <label>Stay <select data-shower-kept aria-label="${name} new drops that stay">${options(FRESH.rain, pick)}</select></label>
    <label>Run off <select data-shower-spilled aria-label="${name} new drops that run off">${options(FRESH.rain, pick)}</select></label>
  </div>
  <div data-shower-guess></div>
  <div class="shower-actual" data-shower-actual hidden></div>
  <p class="shower-tip" data-shower-tip aria-live="polite"></p>
</fieldset>`).join('')}
<button type="button" class="shower-go" data-shower-pour>Let it rain</button>
<p class="shower-note" data-shower-note role="status"></p>
<details class="shower-example"><summary>Try a spare cup</summary>
  <p>${say("Pip's cup holds five drops. Four are in. He adds two.",
    "Pip's cup holds five drops. Four are already inside. He adds two more. How many fit, and how many land on his sock?")}</p>
  ${well({priorStored: CUP.priorStored, storedNew: 0, emptySlots: 1, runoffNew: 0}, 'Cup')}
  <button type="button" data-shower-cup>Add two drops</button>
  <div data-shower-cup-out aria-live="polite"></div>
</details>`;

const tip = (check, cover) => ({
  right: ['Yes. One stays and five run off.',
    'Yes. Only one space was free, so one new drop stayed and five ran off.'],
  over: [`Seven spaces are full. Where would ${WORDS[check.kept]} fit?`,
    `Seven of the eight spaces already hold old water. Where would ${WORDS[check.kept]} new drops fit? Change your guess and pour again.`],
  under: ['One space is still empty. Could a drop stay there?',
    `One space is still empty, and the ${COVERS[cover].toLowerCase()} keeps up to ${WORDS[LIMIT[cover]]} new drops. Change your guess and pour again.`],
})[check.kind];

function wirePredict(root, paint) {
  const cards = [...root.querySelectorAll('.shower-cover')];
  const note = root.querySelector('[data-shower-note]');
  const kept = card => {
    const value = card.querySelector('[data-shower-kept]').value;
    return value === '' ? null : Number(value);
  };
  const drawGuess = card => {
    const k = kept(card);
    const spaces = well({priorStored: FRESH.start, storedNew: 0,
      emptySlots: SPACES - FRESH.start, runoffNew: 0}, 'Start');
    const guess = k === null ? '' : `<p>Your guess · ${k} stay, ${FRESH.rain - k} run off</p>`;
    card.querySelector('[data-shower-guess]').innerHTML = spaces + guess;
  };
  root.addEventListener('change', ({target}) => {
    const card = target.closest('.shower-cover');
    if (!card) return;
    const pair = card.querySelector(target.matches('[data-shower-kept]') ? '[data-shower-spilled]' : '[data-shower-kept]');
    pair.value = target.value === '' ? '' : FRESH.rain - target.value;
    for (const c of cards) {
      c.querySelector('[data-shower-actual]').hidden = true;
      tell(c.querySelector('[data-shower-tip]'));
    }
    tell(note);
    drawGuess(card);
    paint();
  });
  root.querySelector('[data-shower-pour]').addEventListener('click', () => {
    const checks = cards.map(c => checkPrediction(c.dataset.cover, kept(c)));
    if (checks.includes(null)) {
      tell(note, ['Pick a guess for each tray first.',
        'Pick how many new drops stay on each tray first. None and all six are fine guesses.']);
    } else {
      cards.forEach((card, i) => {
        const actual = card.querySelector('[data-shower-actual]');
        actual.innerHTML = well(checks[i].actual, 'Rain') + `<p>${counts(checks[i].actual)}</p>`;
        actual.hidden = false;
        tell(card.querySelector('[data-shower-tip]'), tip(checks[i], card.dataset.cover));
      });
      tell(note, ['Both spill five. Pip’s boots get wet! The trays can’t tell us why the town flooded.',
        "Each tray keeps one new drop and spills five. With the reeds this full, water runs right down to Pip's boots. He should move them. The trays can’t tell us what flooded the town."]);
    }
    paint();
    note.scrollIntoView({block: 'nearest'});
  });
  root.querySelector('[data-shower-cup]').addEventListener('click', () => {
    root.querySelector('[data-shower-cup-out]').innerHTML = well(CUP, 'Cup') + `<p>${say(
      'One fills the gap. One lands on his sock. Five in the cup, one on the sock.',
      'One drop fills the last gap. The other has no space, so it lands on his sock. Now the cup holds five and the sock has one.')}</p>`;
    paint();
  });
  cards.forEach(drawGuess);
}

const fairMarkup = () => `
<p class="shower-ask">${say('What should stay the same?', 'What should stay the same so only the cover changes?')}</p>
<p>${say('Which cover spills more? Each tray holds eight drops. Try a test. If it’s unfair, fix one number.',
  'Pip wants to know how reeds change the spill. Each tray holds eight drops. Try a test. If more than the cover changes, fix one number and pour again.')}</p>
<div class="shower-tests" role="group" aria-label="Pip's tests">${Object.keys(TESTS).map(k =>
  `<button type="button" data-shower-test="${k}" aria-pressed="false">Test ${k}</button>`).join('')}</div>
${Object.entries(COVERS).map(([cover, name]) => `
<fieldset class="shower-cover" data-cover="${cover}">
  <legend>${name}, keeps up to ${LIMIT[cover]} new</legend>
  <label>Already in <select data-shower-start aria-label="${name} drops already in">${options(SPACES)}</select></label>
  <label>New rain <select data-shower-rain aria-label="${name} new rain">${options(SPACES)}</select></label>
</fieldset>`).join('')}
<button type="button" class="shower-go" data-shower-run>Pour the rain</button>
<p class="shower-note" data-shower-note role="status"></p>
<div class="shower-results" data-shower-results></div>
<p class="shower-caution" data-shower-caution hidden>${say("Trays can't show what flooded the town.",
  'These trays only tell about these trays. To learn why the town flooded, Pip would still need to measure the brook and the rain.')}</p>
<details class="shower-example"><summary>See an example</summary>
  <p>${say('Which lid leaks? Two cups just alike, five spaces, four drops each. Only the lid changes.',
    'Which lid leaks? Two identical empty cups hold five drops each. Each gets four drops at the same tilt. Only the lid changes.')}</p>
  ${well(LIDS.bare, 'Narrow')}<p>${say('Narrow hole. One in, three shed.', 'The narrow hole lets one drop in and sheds three.')}</p>
  ${well(LIDS.sponge, 'Wide')}<p>${say('Wide hole. Three in, one shed.', 'The wide hole lets three drops in and sheds one.')}</p>
  <p>${say('Same cups, same drops. The lid made the difference.',
    'The cups and drops matched, so the lid made the difference. It says nothing about other cups.')}</p>
</details>`;

function fairNote({bare, reeds}, r) {
  const gaps = [];
  if (!r.sameStart) gaps.push(['start', `the bare slope starts with ${bare.start} old drops and the reeds with ${reeds.start}`]);
  if (!r.sameRain) gaps.push(['rain', `the bare slope gets ${bare.rain} new drops and the reeds get ${reeds.rain}`]);
  if (gaps.length) return [
    `The ${gaps.map(g => g[0]).join(' and the ')} ${gaps.length > 1 ? 'are' : 'is'} still different.`,
    `Not fair yet. Here ${gaps.map(g => g[1]).join(', and ')}, so the spill could come from that and not the cover. Matching spills can't prove a test is fair.`];
  const fixed = `Both start with ${bare.start} and get ${bare.rain} new drops. Only the cover changes.`;
  if (bare.rain === 0) return ['No rain fell. Add rain to test the covers.',
    'Both starts match, but neither tray got any rain. Add the same rain to each.'];
  if (!r.tie) return [`Fair. Same start and rain. Bare spills ${r.bare.runoffNew}, reeds ${r.reeds.runoffNew}.`,
    `${fixed} The bare slope spills ${r.bare.runoffNew} and the reeds spill ${r.reeds.runoffNew}.`];
  if (!r.spaceHides) return ['Fair, and a tie. Both covers kept every drop.',
    `${fixed} Both covers had room for every drop. A tie can be fair. More rain might show a difference.`];
  const free = SPACES - bare.start;
  const hides = free === 0 ? 'Full trays hide' : free === 1 ? 'The single remaining space hides' : `Only ${WORDS[free]} free spaces hide`;
  return [`Fair, and a tie. ${hides} the difference between the covers.`,
    `${fixed} Both spill ${r.bare.runoffNew}. ${hides} the difference between the covers. A tie can be fair.`];
}

const rows = (title, test, r) => `<tbody><tr><th colspan="5" scope="rowgroup">${title}</th></tr>` +
  Object.keys(COVERS).map(c => `<tr><th scope="row">${c[0].toUpperCase() + c.slice(1)}</th>` +
    `<td>${test[c].start}</td><td>${test[c].rain}</td><td>${r[c].storedNew}</td><td>${r[c].runoffNew}</td></tr>`).join('') + '</tbody>';

function wireFair(root, paint) {
  const out = root.querySelector('[data-shower-results]');
  const note = root.querySelector('[data-shower-note]');
  const field = (cover, name) => root.querySelector(`[data-cover="${cover}"] [data-shower-${name}]`);
  const read = () => Object.fromEntries(Object.keys(COVERS).map(c =>
    [c, {start: Number(field(c, 'start').value), rain: Number(field(c, 'rain').value)}]));
  const clear = () => { out.replaceChildren(); tell(note); };
  let chosen = 'A';
  function choose(key) {
    chosen = key;
    for (const b of root.querySelectorAll('[data-shower-test]')) b.setAttribute('aria-pressed', b.dataset.showerTest === key);
    for (const c of Object.keys(COVERS)) {
      field(c, 'start').value = TESTS[key][c].start;
      field(c, 'rain').value = TESTS[key][c].rain;
    }
    clear();
  }
  root.addEventListener('click', ({target}) => {
    const button = target.closest('[data-shower-test]');
    if (button) { choose(button.dataset.showerTest); paint(); }
  });
  root.addEventListener('change', ({target}) => { if (target.closest('.shower-cover')) clear(); });
  root.querySelector('[data-shower-run]').addEventListener('click', () => {
    const now = read(), result = compareTest(now);
    out.innerHTML = '<table class="shower-table"><thead><tr><td></td><th scope="col">Start</th>' +
      '<th scope="col">Rain</th><th scope="col">Kept</th><th scope="col">Spill</th></tr></thead>' +
      rows(`Test ${chosen} as given`, TESTS[chosen], compareTest(TESTS[chosen])) + rows('Your test', now, result) +
      '</table>' + Object.keys(COVERS).map(c => well(result[c], COVERS[c])).join('');
    const comment = fairNote(now, result);
    const first = compareTest(TESTS[chosen]);
    if (!first.fair && result.fair && first.bare.runoffNew === result.bare.runoffNew &&
        first.reeds.runoffNew === result.reeds.runoffNew) {
      for (const i of [0, 1]) comment[i] += ' The spills stayed the same. The test changed!';
    }
    tell(note, comment);
    root.querySelector('[data-shower-caution]').hidden = false;
    paint();
    note.scrollIntoView({block: 'nearest'});
  });
  choose('A');
}

export function mountShower(parent, prefs, challenge = false) {
  const root = document.createElement('details');
  root.className = 'field-study second-shower';
  root.dataset.showerJob = challenge ? 'fair-test' : 'predict';
  root.innerHTML = `<summary>${challenge ? 'Set up a fair test' : 'The second shower'}</summary>
<img src="./art/second-shower.webp" alt="" class="study-art" width="640" height="360" loading="lazy">
<div class="shower-supports">
  <label><input type="checkbox" data-shower-short> Short words</label>
  <label><input type="checkbox" data-shower-pics> Tray pictures</label>
</div>${challenge ? fairMarkup() : predictMarkup()}`;
  const short = root.querySelector('[data-shower-short]');
  const pics = root.querySelector('[data-shower-pics]');
  short.checked = prefs?.reading === 'short';
  pics.checked = prefs?.math === 'pictures';
  const paint = () => {
    for (const n of root.querySelectorAll('[data-read]')) n.hidden = (n.dataset.read === 'short') !== short.checked;
    for (const n of root.querySelectorAll('[data-pics]')) n.hidden = !pics.checked;
  };
  short.addEventListener('change', paint);
  pics.addEventListener('change', paint);
  (challenge ? wireFair : wirePredict)(root, paint);
  paint();
  parent.append(root);
  return root;
}
