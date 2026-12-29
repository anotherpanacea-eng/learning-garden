import {stories, edition, twoWeeks, seeds, tray, shelf, frontKind, compareFronts} from './front-page-core.mjs';

function add(parent, tag, text = '', style = '') {
  const item = document.createElement(tag);
  item.textContent = text;
  if (style) item.className = style;
  parent.append(item);
  return item;
}

function button(parent, label, action) {
  const item = add(parent, 'button', label);
  item.type = 'button';
  item.onclick = action;
  return item;
}

function note(parent) {
  const item = add(parent, 'p');
  item.setAttribute('role', 'status');
  return (message, before, block = 'nearest') => {
    if (before && item.nextElementSibling !== before) before.before(item);
    item.textContent = message;
    item.scrollIntoView({block});
  };
}

function ask(parent, title, options, answer) {
  const group = add(parent, 'fieldset');
  add(group, 'legend', title);
  const row = add(group, 'div', '', 'wb-row');
  for (const [key, label] of Object.entries(options)) {
    const btn = button(row, label, () => {
      for (const el of row.children) el.setAttribute('aria-pressed', String(el === btn));
      answer(key);
    });
    btn.dataset.answer = key;
    btn.setAttribute('aria-pressed', 'false');
  }
  return group;
}

// Come back to a prediction once the run shows the answer. A miss is named, never marked wrong.
function settle(group, key, outcome, words) {
  let line = group.querySelector('.fp-verdict');
  if (!line) line = add(group, 'p', '', 'fp-verdict');
  for (const btn of group.querySelectorAll('[data-answer]')) {
    if (btn.dataset.answer === key && outcome) btn.dataset.outcome = outcome;
    else delete btn.dataset.outcome;
  }
  line.textContent = words;
  line.hidden = !words;
}

function reading(root, prefs) {
  root.classList.add('fp');
  const select = add(add(root, 'label', 'Reading '), 'select');
  for (const [key, name] of Object.entries({short: 'Short', longer: 'Full story', original: 'Original'})) {
    select.add(new Option(name, key));
  }
  select.value = prefs.reading || 'original';
  const lines = [];
  select.onchange = () => lines.forEach(draw => draw());
  return (parent, short, longer, original) => {
    const line = add(parent, 'p', '', 'fp-task');
    const draw = () => { line.textContent = ({short, longer, original})[select.value] || original; };
    draw();
    lines.push(draw);
  };
}

function ready(pane, prompt) {
  const steps = [0,1,2].map(() => add(pane, 'div'));
  const [first, rules, last] = steps;
  prompt(first, 'Find the input and output.',
    'Bobbin sorts seed cards by hand. Try a reader that sorts them by printed marks. Tap what goes in, then where it lands.',
    '“I’ve still got ink on my paws,” says Bobbin. “Can this reader sort my cards for me?”');
  add(first, 'p', 'By hand · Bobbin sees a star and puts the card on the left.');
  add(first, 'p', 'Card reader · Tap what goes in. Then tap where it comes out.');
  const machine = add(first, 'div', '', 'fp-machine');
  const found = new Set();
  function tile(label, role, line) {
    const spot = add(machine, 'div', '', 'fp-tile');
    const btn = button(spot, label, () => {
      found.add(role);
      tag.hidden = false;
      explain(line + (found.size === 2 ? ' The card is the input. The left tray is the output.' :
        role === 'Input' ? ' Now tap where it comes out.' : ' Now tap what goes in.'));
    });
    const tag = add(spot, 'small', role);
    tag.hidden = true;
    return btn;
  }
  const input = tile('★ Card', 'Input', 'Input · The card goes in. The reader scans the star.');
  add(machine, 'strong', '→ Reader →');
  tile('Left tray', 'Output', 'Output · The reader sends the card to the left tray.');
  const explain = note(first);

  prompt(rules, 'Follow the reader’s rules in order.',
    'The reader reads its rules from the top and stops at the first match. Scan four cards, then swap the first two lines.',
    '“Stars go on the left, even with a stripe,” says Bobbin. “Will the reader do it my way?”');
  add(rules, 'p', 'Read down. Stop at the first match.');
  const list = add(rules, 'ol', '', 'fp-slip');
  const log = add(rules, 'div');
  let stripeFirst = false, count = 0;
  function start() {
    count = 0;
    list.replaceChildren();
    log.replaceChildren();
    const lines = ['Star? Put it left.', 'Stripe? Put it right.'];
    if (stripeFirst) lines.reverse();
    for (const line of [...lines, 'Otherwise put it in the middle.']) add(list, 'li', line);
    scan.textContent = 'Scan plain card';
    scan.disabled = false;
    swap.hidden = true;
  }
  const scan = button(rules, 'Scan', () => {
    const card = seeds[count++];
    add(log, 'div', 'Card ' + count + ' · ' + card + ' → ' + tray(card, stripeFirst));
    if (count === seeds.length) {
      scan.disabled = true;
      swap.hidden = false;
      swap.focus();
    } else scan.textContent = 'Scan ' + seeds[count].toLowerCase();
    report(count < 4 ? 'Check the next card.' : stripeFirst ?
      'Only the striped star moved. The reader found the stripe first.' :
      'The star won even on the striped card. Swap the lines and see what moves.');
  });
  const swap = button(rules, 'Swap the first two lines', () => {
    stripeFirst = !stripeFirst;
    start();
    scan.focus();
    report('Run the four cards again.');
  });
  const report = note(rules);
  start();

  prompt(last, 'Read the scan log.',
    'The reader writes a line for every card it scans. What can that line tell us, and what can’t it?',
    '“It wrote something down about card 3,” says Bobbin. “Does it know why I starred it?”');
  add(last, 'p', 'Scan log · Card 3 · star · left', 'fp-slip');
  ask(last, 'What can the log tell us?', {why: 'Why Bobbin starred it', where: 'Which tray card 3 went to', both: 'Both'},
    key => answer((key === 'where' ? 'Yes, the left tray. ' : 'Look at the three things the reader wrote down. ') +
      'The log records what was scanned. It can’t tell what Bobbin was thinking.'));
  const answer = note(last);
  let step = 0;
  function show() {
    steps.forEach((el, i) => { el.hidden = step !== i; });
    next.textContent = step === 2 ? 'Back to the reader' : 'Next';
  }
  const next = button(pane, 'Next', () => {
    step = (step + 1) % steps.length;
    show();
    (step ? steps[step].querySelector('button:enabled:not([hidden])') : input).focus();
  });
  show();
}

const rule = 'Each day show one more story like the first one opened, until the front is full of that kind.';

function cards(parent, ids, hidden) {
  for (const id of ids) {
    const storm = id.startsWith('S');
    const card = add(parent, 'div', '', 'fp-story');
    card.dataset.story = id;
    const art = add(card, 'span', '', 'fp-badge');
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = '<svg viewBox="0 0 60 44" stroke="#35414c" stroke-width="2.2" stroke-linecap="round">' +
      (storm ? '<path fill="#cfdeec" d="M15 29C0 29 2 11 15 13Q20 -3 35 7Q45 4 46 14C58 12 61 29 47 29Z"/><path d="M15 33l-3 5m14-5-4 8m14-8-3 5m13-5-4 8"/>' :
        '<path fill="#96d6cf" d="M11 16Q14 8 29 12C41 6 56 15 49 21Q66 34 35 33C21 43 -10 29 11 16Z"/><path fill="none" d="M15 23q7-4 14 0t14 0"/><path stroke="#587337" d="M39 18l-2-11m3 11 5-10"/>') + '</svg>';
    const copy = add(card, 'div');
    add(copy, 'small', (storm ? 'Storm' : 'Made worse') + (hidden ? ' · still in print' : ''));
    add(copy, 'strong', stories[id]);
  }
}

function board(parent, inspect) {
  const paper = add(parent, 'div', '', 'fp-paper');
  const mast = add(paper, 'strong', '', 'fp-mast');
  const pile = add(paper, 'div');
  const turn = button(paper, 'Turn the board over', () => {
    back = !back;
    paint();
    if (back) inspect?.();
    mast.scrollIntoView({block: 'nearest'});
  });
  let page, back, title;
  function paint() {
    mast.textContent = title + (back ? ' · Hidden pile' : ' · Front');
    pile.replaceChildren();
    if (back) add(pile, 'p', rule, 'fp-slip');
    cards(pile, back ? page.hidden : page.front, back);
    turn.textContent = back ? 'Show the front' : 'Turn the board over';
    turn.setAttribute('aria-expanded', String(back));
  }
  return (content, caption) => {
    page = content;
    title = caption;
    back = false;
    paint();
  };
}

function bramble(pane, prompt) {
  prompt(pane, 'Can Bramble see both sides of the flood story?',
    'The Gazette prints both explanations of the flood. Try its new board for Bramble. Does it show her both sides all week?',
    '“Stories you’ll like,” says the board. “I’d like to see what the librarian said,” says Bramble.');
  let day = 1, storm = true, sawPile = false, guess, guessed;
  function checkGuess() {
    if (!sawPile) {
      say('Turn the board over. Is her story still in print?');
      return;
    }
    say({stopped: 'Her story is still in print. It was under the board.',
      refused: 'Bramble opened one story. Did she say anything about the other?',
      hidden: 'There it is under the board. The Gazette still prints her story.'}[guess]);
    inference.hidden = false;
  }
  const paint = board(pane, () => {
    if (!storm || day !== 3) return;
    sawPile = true;
    if (guess) checkGuess();
  });
  paint(edition('S', 1), 'Day 1');
  const open = button(pane, 'Open the miller’s story for Bramble', () => {
    open.disabled = true;
    prediction.hidden = false;
    prediction.querySelector('button').focus();
  });
  const prediction = ask(pane, 'Predict the day 3 front', {
    both: 'Both sides', storm: 'Only storm stories', worse: 'Only the librarian’s side',
  }, key => {
    guessed = key;
    next.hidden = false;
  });
  prediction.hidden = true;
  prediction.classList.add('fp-predict');
  const next = button(pane, 'Next day', () => {
    day++;
    const side = storm ? 'S' : 'W';
    paint(edition(side, day), day === 2 ? 'Day 2' : 'Days 3 to 5 · the same three stories');
    if (day === 2) {
      for (const b of prediction.querySelectorAll('button')) b.disabled = true;
      say('One more story. Which side got the extra space?');
      return;
    }
    next.hidden = true;
    if (storm) {
      missing.hidden = false;
      missing.querySelector('button').focus();
      const shown = frontKind(edition('S', day).front);
      const words = {
        storm: 'You predicted only storm stories, and that’s the day 3 front.',
        both: 'You predicted both sides. By day 3 the storm stories have pushed the librarian’s story off the front.',
        worse: 'You predicted only the librarian’s side. The front filled with storm stories, the side Bramble opened.',
      }[guessed];
      settle(prediction, guessed, guessed === shown ? 'held' : 'missed', words);
      say(words + ' Where did the librarian’s story go? Turn the board over to check the pile.');
    } else {
      reverse.hidden = false;
      reverse.focus();
      say('Now it’s the storm stories that are hidden. Only the first opening changed.');
    }
  });
  next.hidden = true;
  const missing = ask(pane, 'Where did the librarian’s story go?', {
    stopped: 'The Gazette stopped printing it', refused: 'Bramble said no to it', hidden: 'The board hid it',
  }, key => {
    guess = key;
    checkGuess();
  });
  const inference = ask(pane, 'What does the hidden pile show about Bramble?', {
    first: 'She opened the miller’s story first', disagrees: 'She disagrees with the librarian', nothing: 'Nothing at all',
  }, key => {
    say({first: 'Only the miller’s story could have started this week. We can’t tell if Bramble agreed.',
      disagrees: 'The board saw what she opened. It never asked what she thought.',
      nothing: 'We do have a clue. Read the rule on the back. Which opening puts all three storm stories on the front?'}[key]);
    reverse.hidden = false;
  });
  const say = note(pane);
  const reverse = button(pane, 'Try the librarian first', () => {
    day = 1;
    guess = guessed = null;
    sawPile = false;
    settle(prediction, null, null, '');
    storm = !storm;
    reverse.textContent = storm ? 'Try the librarian first' : 'Try the miller first again';
    paint(edition(storm ? 'S' : 'W', day), 'Day 1');
    reverse.hidden = prediction.hidden = inference.hidden = missing.hidden = true;
    for (const btn of pane.querySelectorAll('[data-answer]')) {
      btn.disabled = false;
      btn.setAttribute('aria-pressed', 'false');
    }
    open.hidden = !storm;
    open.disabled = false;
    next.hidden = storm;
    (storm ? open : next).focus();
    say(storm ? 'Start a new week.' : 'Bramble opened the librarian’s story first this time.');
  });
  reverse.hidden = missing.hidden = inference.hidden = true;
}

function pair(pane, prompt) {
  prompt(pane, 'Two readers open the miller’s story. Will their boards match?',
    'The baker agrees with the miller. The orchard keeper wants to argue. They both open his story first. Compare their boards.',
    '“Just a storm,” says the baker. “Come and see my orchard,” says the keeper. Both open the miller’s story first.');
  const names = ['Baker', 'Orchard keeper'];
  const opinions = ['Agrees with the miller.', 'Wants to argue with the miller.'];
  const row = add(pane, 'div', '', 'fp-duo');
  const paints = names.map((name, i) => {
    const column = add(row, 'div');
    add(column, 'strong', name);
    add(column, 'p', opinions[i]);
    const opened = add(column, 'p');
    const paint = board(column);
    return (page, changed) => {
      opened.textContent = changed ? 'Opened the librarian first.' : 'Opened the miller first.';
      paint(page, page.front.length === 2 ? 'Day 1' : 'Day 5');
    };
  });
  paints.forEach(paint => paint(edition('S', 1), false));
  const prediction = ask(pane, 'Predict the two fronts on day 5', {
    same: 'Same', different: 'Different', unknown: 'Can’t tell',
  }, key => {
    guessed = key;
    run.hidden = false;
  });
  prediction.classList.add('fp-predict');
  let guessed;
  function play(swap) {
    const pages = twoWeeks(swap);
    pages.forEach((page, i) => paints[i](page, swap === ['baker','keeper'][i]));
    first.hidden = true;
    for (const btn of cause.querySelectorAll('button')) btn.setAttribute('aria-pressed', 'false');
    cause.hidden = !swap;
    // Keep the result beside the boards, even when the pair fills the screen.
    const shown = compareFronts(pages);
    if (!swap) {
      const words = {
        same: 'First run: you predicted the same fronts. Both showed the same three storm stories, even with different reasons.',
        different: 'First run: you predicted different fronts. Both showed the same three storm stories, even with different reasons.',
        unknown: 'First run: you weren’t sure. Both showed the same three storm stories, even with different reasons.',
      }[guessed];
      settle(prediction, guessed, guessed === 'unknown' ? 'open' : guessed === shown ? 'held' : 'missed', words);
      say(words + ' What if just one reader opens the librarian’s story first?', row, 'start');
    } else {
      say('Only one reader changed the first story. Now the fronts are different.', row, 'start');
    }
  }
  const run = button(pane, 'Run both weeks', () => {
    for (const btn of prediction.querySelectorAll('button')) btn.disabled = true;
    run.textContent = 'Replay both original weeks';
    for (const btn of swaps.querySelectorAll('button')) btn.setAttribute('aria-pressed', 'false');
    swaps.hidden = false;
    play();
  });
  const swaps = ask(pane, 'Swap one opening and rerun both weeks', {baker: 'Baker', keeper: 'Orchard keeper'}, play);
  const cause = ask(pane, 'What does this board respond to?', {
    reason: 'The reader’s reason', both: 'Both reason and opening', opening: 'The first story opened',
  }, key => {
    first.hidden = key === 'opening';
    say(first.hidden ? 'The board follows the first opening. It can’t tell why someone opened that story.' :
      'Look back at the first run. Different reasons, same front. What does the rule on the back use?', first);
  });
  const say = note(pane);
  const first = add(pane, 'div');
  add(first, 'strong', 'First run · Day 5');
  const proof = add(first, 'div', '', 'fp-duo');
  twoWeeks().forEach((page, i) => {
    const group = add(proof, 'div');
    add(group, 'p', names[i] + ' · ' + opinions[i]);
    cards(group, page.front, false);
  });
  add(first, 'p', rule, 'fp-slip');
  run.hidden = swaps.hidden = cause.hidden = first.hidden = true;
}

function help(root) {
  const fold = add(root, 'details');
  const tab = add(fold, 'summary', 'Look under the first card');
  const lines = [
    ['Rowan opens a song. Pip puts a paper clip on it.', 'Song · Pie recipe', 'Another song · Lullaby'],
    ['Pip follows the clip and adds another song.', 'Song · Pie recipe · Another song', 'Lullaby'],
    ['The song cards fill the front. The recipe is still in print.', 'Song · Another song · Lullaby', 'Pie recipe'],
  ];
  const paper = add(fold, 'div', '', 'fp-paper');
  const text = add(paper, 'p');
  const front = add(paper, 'strong');
  const under = add(paper, 'div', '', 'fp-slip');
  let step = 0;
  function draw() {
    const [line, top, rest] = lines[step];
    text.textContent = 'Day ' + (step + 1) + ' · ' + line;
    front.textContent = 'Front · ' + top;
    under.textContent = 'Under · ' + rest;
    next.textContent = step === 2 ? 'Close example' : 'Next';
  }
  const next = button(fold, 'Next', () => {
    if (++step === 3) {
      step = 0;
      fold.open = false;
      tab.focus();
    }
    draw();
  });
  draw();
}

export function mountFrontPage(root, prefs) {
  const prompt = reading(root, prefs);
  const picker = ask(root, 'Try the sorting board', {
    ready: 'Get ready', one: 'One reader’s week', two: 'Two readers, two reasons',
  }, key => {
    for (const panel of panels) panel.hidden = panel.dataset.reader !== key;
  });
  const panels = [ready, bramble, pair].map((build, i) => {
    const panel = add(root, 'div');
    panel.dataset.reader = ['ready','one','two'][i];
    build(panel, prompt);
    return panel;
  });
  picker.querySelector(prefs.math === 'plan' ? '[data-answer=two]' : '[data-answer=one]').click();
  help(root);
}

export function mountRack(root, prefs) {
  const prompt = reading(root, prefs);
  prompt(root, 'Make room for something besides dragons.',
    'This rack shows more of the first kind of book sampled. A reader tried a dragon book. Can we keep some dragons and show another kind too?',
    '“The same three dragons,” says Lucie. “All last week and all this week. The reader only opened one!”');
  add(root, 'p', 'Rack rule · Show more of the first kind of book sampled. First book · Dragons.', 'fp-slip');
  const shelves = add(root, 'div');
  function display(slot) {
    shelves.replaceChildren();
    shelf(slot).forEach((books, i) => {
      add(shelves, 'strong', i ? 'Week two' : 'Week one');
      const shelfRow = add(shelves, 'div', '', 'fp-shelf');
      books.forEach((kind, index) => {
        const book = add(shelfRow, 'div', '', index + 1 === slot ? 'fp-turned' : '');
        add(book, 'small', 'Slot ' + (index + 1));
        add(book, 'strong', kind);
      });
    });
  }
  display();
  let slot;
  ask(root, 'Choose one slot to rotate', {1:'Slot 1',2:'Slot 2',3:'Slot 3'}, key => {
    slot = Number(key);
    display();
    run.disabled = false;
    questions.hidden = true;
    for (const b of questions.querySelectorAll('button')) b.setAttribute('aria-pressed', 'false');
    say('Run two sample weeks with slot ' + slot + ' turning.');
  });
  const run = button(root, 'Run two weeks', () => {
    display(slot);
    questions.hidden = false;
    say('Follow slot ' + slot + ' on both shelves.');
  });
  const questions = add(root, 'div');
  questions.hidden = true;
  run.disabled = true;
  ask(questions, 'When does another kind appear?', {first:'Week one only', second:'Week two only', both:'Both weeks'},
    key => say(key === 'both' ? 'Slot ' + slot + ' holds poems first and maps the next week.' :
      'Check slot ' + slot + ' in week ' + (key === 'first' ? 'two' : 'one') + '. What replaced a dragon?'));
  ask(questions, 'How many dragon slots did the turning slot take each week?', {one:'One', two:'Two', all:'All three'},
    key => say(key === 'one' ? 'Only slot ' + slot + ' turned. Two dragons stayed on each shelf.' :
      'Look at each week’s shelf. How many slots show something besides dragons?'));
  const say = note(root);
}
