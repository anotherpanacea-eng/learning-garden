import {cards, identify} from './two-boxes-core.mjs';

function add(parent, tag, text = '', cls = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  node.textContent = text;
  parent.append(node);
  return node;
}

function button(parent, text, action) {
  const node = add(parent, 'button', text);
  node.type = 'button';
  node.onclick = action;
  return node;
}

function options(parent, question, labels, answer, initial) {
  const field = add(parent, 'fieldset');
  add(field, 'legend', question);
  const row = add(field, 'div', '', 'wb-row');
  for (const [value, label] of Object.entries(labels)) {
    const choice = button(row, label, () => {
      for (const peer of row.children) peer.setAttribute('aria-pressed', String(peer === choice));
      answer(value);
    });
    choice.setAttribute('aria-pressed', String(value === initial));
  }
  return field;
}

function status(parent) {
  const result = add(parent, 'div');
  result.setAttribute('role', 'status');
  return text => {
    result.textContent = text;
    result.scrollIntoView({block: 'nearest'});
  };
}

function reading(root, prefs) {
  root.classList.add('tb-study');
  const levels = {short: 'Short', longer: 'Longer', original: 'Original'};
  let mode = Object.keys(levels).includes(prefs.reading) ? prefs.reading : 'original';
  const wording = new Map();
  options(root, 'Reading', levels, key => {
    mode = key;
    for (const [node, copy] of wording) node.textContent = copy[key];
  }, mode);
  const words = (parent, short, longer, original) => {
    const copy = {short, longer, original};
    const node = add(parent, 'p', copy[mode]);
    wording.set(node, copy);
    return node;
  };
  // For a reply written once: the Short version when Short is chosen, otherwise the full one.
  words.pick = (short, full) => (mode === 'short' ? short : full);
  return words;
}

function strip(node, kind, words, name) {
  const slip = add(node, 'div', '', 'tb-strip');
  if (name) add(slip, 'strong', name);
  if (kind === 'list') {
    words(slip, 'I beep if the last word is missing from my list.',
      'I check the last word against my list. Someone wrote it for me. If it’s missing, I beep and show a close spelling.',
      'I check the last word against my list. If it’s missing, I beep and show a close spelling.');
  } else {
    words(slip, 'I learned from farm sentences. I guess how they end.',
      'I learned from farm sentences. When an ending looks odd, I beep and suggest one I saw often in sentences like this.',
      'I learned from farm sentences. If the last word looks odd here, I beep and suggest the ending I saw most often after words like these.');
  }
  return slip;
}

function card(parent, input, action, label) {
  const feed = button(parent, '', action);
  feed.className = 'tb-feed';
  const sign = add(feed, 'span', '', 'tb-sign');
  const split = input.sign.lastIndexOf(' ') + 1;
  sign.append(input.sign.slice(0, split));
  add(sign, 'u', input.sign.slice(split));
  add(feed, 'span', label);
  return feed;
}

function box(parent, name) {
  const machine = add(parent, 'div', '', 'tb-box');
  add(machine, 'strong', name);
  const window = add(machine, 'div', 'Waiting', 'tb-window');
  window.setAttribute('role', 'status');
  return suggestion => {
    window.classList.toggle('tb-beep', suggestion !== null);
    window.textContent = suggestion === null ? 'No beep.' : 'Beep! ' + suggestion;
  };
}

function pair(parent, input, visible, audio, after) {
  card(parent, input, () => {
    audio?.playSound(660, 660, .12);
    left(input.list);
    right(input.guess);
    after();
    bench.scrollIntoView({block: 'nearest'});
  }, 'Feed both boxes');
  const bench = add(parent, 'div', '', 'tb-bench');
  const left = box(bench, visible ? 'A · Word list' : 'Box A');
  const right = box(bench, visible ? 'B · Guesser' : 'Box B');
}

function same(parent, words, audio) {
  words(parent, 'Check Pip’s sign. Feed both boxes, then turn over the strips.',
    'Pip needs a sign for the show. Feed his card to the two pretend helpers. Can two boxes suggest the same word for different reasons?',
    'Pip paints a sign for the show. “Check it before the paint dries!” Feed the sign to both helpers, then see how they work.');
  pair(parent, cards.bridge, false, audio, () => { turns.hidden = false; });
  const turns = add(parent, 'div');
  turns.hidden = true;
  add(turns, 'p', 'Both suggest bridge. What did each box do?');
  const flipped = new Set();
  const matches = {};
  for (const [letter, kind] of [['A', 'list'], ['B', 'guess']]) {
    const turn = button(turns, 'Turn over strip ' + letter, () => {
      slip.hidden = !slip.hidden;
      turn.setAttribute('aria-expanded', String(!slip.hidden));
      if (slip.hidden) flipped.delete(letter);
      else flipped.add(letter);
      match.hidden = flipped.size !== 2;
    });
    turn.setAttribute('aria-expanded', 'false');
    const slip = strip(turns, kind, words);
    slip.hidden = true;
  }
  const match = add(turns, 'div');
  match.hidden = true;
  for (const [kind, label] of [['list', 'It checked a list someone wrote'], ['guess', 'It copied a pattern from examples']]) {
    options(match, label, {A: 'Box A', B: 'Box B'}, letter => {
      matches[kind] = letter;
      const mismatch = matches.list === 'B' ? 'B' : matches.guess === 'A' ? 'A' : null;
      if (mismatch) {
        const quote = mismatch === 'A' ? 'my list' : 'I learned from farm sentences';
        tell('Strip ' + mismatch + ' says “' + quote + '”. Try switching boxes.');
      } else if (matches.guess && matches.list) {
        tell('The list includes “bridge”. The guesser saw “Willow bridge” on the farm. Two ways to get the same word!');
      } else tell('That matches its strip. What about the other box?');
    });
  }
  const tell = status(match);
}

function hidden(parent, words, audio) {
  words(parent, 'One box checks a list. One learned from farm sentences. Try the left box.',
    'Under the matching covers, one box checks a written list. The other guesses from farm sentences. Try the left box with the apple card.',
    'Bobbin has covered the labels. “One has a word list. One learned from farm sentences. What can you find out about the one on the left?”');
  card(parent, cards.apples, () => {
    audio?.playSound(660, 660, .12);
    left(cards.apples.guess);
    trial.hidden = false;
    bench.scrollIntoView({block: 'nearest'});
  }, 'Feed the left box');
  const bench = add(parent, 'div', '', 'tb-bench tb-covered');
  const left = box(bench, 'Left');
  box(bench, 'Right');
  const trial = add(parent, 'div');
  trial.hidden = true;
  options(trial, 'From “orchard” alone, which helper is on the left?',
    {list: 'The word list', guess: 'The guesser', unknown: 'Can’t tell yet'}, pick => {
      const fits = identify(cards.apples, cards.apples.guess) === pick;
      reply((fits ? 'Exactly. ' : 'That’s possible. ') + 'Both could suggest “orchard”. What else could you check?');
      probes.hidden = false;
    });
  const reply = status(trial);
  const probes = add(trial, 'div');
  probes.hidden = true;
  const checks = add(probes, 'div', '', 'wb-row');
  button(checks, 'Turn over the strip', () => {
    slip.hidden = false;
    tell('The strip says it learned from examples. The left box is the guesser.');
  });
  button(checks, 'Ask the maker', () => tell('“I taught the left box with farm sentences.” That’s the guesser.'));
  button(checks, 'Try a word missing from the list', () => {
    check.hidden = false;
    check.scrollIntoView({block: 'nearest'});
  });
  button(checks, 'Listen to how loud the beep is', () => {
    audio?.playSound(660, 660, .12);
    tell('Both beeps sound the same. Loudness can’t tell them apart.');
  });
  const slip = strip(probes, 'guess', words);
  slip.hidden = true;
  const tell = status(probes);
  const check = add(probes, 'div');
  check.hidden = true;
  add(check, 'p', 'Hayloft is missing from the list. What would the list box do?');
  card(check, cards.hay, () => {
    left(cards.hay.guess);
    explain('For “hayloft” the box stayed quiet. A list box would beep for a missing word. The left box is the guesser. It learned “Up in the hayloft” on the farm.');
  }, 'Test the left box');
  const explain = status(check);
}

function ferry(parent, words, audio) {
  words(parent, 'Try Dot’s sign. Which ending fits?',
    'Feed the whole sign to both boxes. Choose the word that makes sense at the ferry.',
    'Dot sent her sign by boat. “Mind the wet paint!” Try both helpers. Which ending would you paint?');
  pair(parent, cards.ferry, true, audio, () => { choose.hidden = false; });
  for (const [name, kind] of [['A · Word list', 'list'], ['B · Guesser', 'guess']]) {
    strip(parent, kind, words, name);
  }
  const choose = add(parent, 'div');
  choose.hidden = true;
  options(choose, 'Which ending fits the ferry sign?', {landing: 'landing', planting: 'planting'}, choice => {
    source.hidden = choice !== 'landing';
    if (source.hidden) {
      clue('Planting is what you do with seeds. Where would Dot tie up the ferry?');
    } else clue('Bobbin points to the landing where Dot ties up the ferry.');
  });
  const clue = status(choose);
  const source = add(choose, 'div');
  source.hidden = true;
  options(source, 'Which box suggested “landing”?', {guess: 'The guesser', list: 'The word list'}, pick => {
    if (identify(cards.ferry, 'landing') !== pick) return why('The guesser suggested “planting”. Look at the other window.');
    why(words.pick(
      'The list has “landing”. The guesser learned from farm sentences. This new sentence is about the ferry. The guesser still picked the ending it saw most often, “planting”. A box that learns from examples is not always the better helper.',
      'The list has “landing”. The guesser learned from farm sentences. This new sentence is about the ferry, so it guessed its most common ending, “planting”. A box that learned from examples is not always the better helper.'));
  });
  const why = status(source);
}

function ready(parent, words) {
  words(parent, 'Tap the ticket and the message.',
    'Trace a ticket into the pretend reader. Tap the message that comes out. Compare it with a person checking a list.',
    'Pip has ticket seven. “Who’s letting me in?” Tap the ticket and the reply on Bobbin’s pretend reader.');
  const trace = add(parent, 'div', '', 'wb-row');
  button(trace, 'Ticket 7 goes in', () => tell('The reader takes in the number 7.'));
  button(trace, '“Come in” comes out', () => tell('That is the reader’s message for Pip.'));
  const tell = status(parent);
  add(parent, 'p', 'At the next door Dot finds 7 on a paper list and says “Come in.”');
  for (const [question, key, hint] of [
    ['Who checked 7 at the first door?', 'reader', 'The reader follows instructions automatically.'],
    ['Who checked 7 at the next door?', 'person', 'The paper list needs a person. Dot read the numbers.'],
    ['Lamp one turns on at six every evening. What does it check?', 'clock', 'A timer checks the clock for six.'],
    ['Lamp two turns on when it gets dark. What does it check?', 'light', 'This lamp checks the light outside, even on a dark afternoon.'],
  ]) {
    const labels = key === 'reader' || key === 'person'
      ? {person: 'A person', reader: 'The reader'} : {clock: 'The clock', light: 'The light outside'};
    options(parent, question, labels, pick => note((pick === key ? 'Yes. ' : 'Try again. ') + hint));
    const note = status(parent);
  }
  add(parent, 'p', 'Bobbin says, “Both lamps follow written rules. One rule just reads the sky.”');
  add(parent, 'p', 'Try a trip. Look up the ferry on the timetable and it says “Ferry at 10”. Look at the last five trips, all three minutes late, and you might guess a delay of three minutes. One uses a written time. The other learns from trips.');
}

function help(root) {
  const fold = add(root, 'details');
  const summary = add(fold, 'summary', 'Look for how the rule was made');
  const slate = add(fold, 'div', '', 'tb-slate');
  add(slate, 'strong', 'Timetable · Ferry at 10');
  add(slate, 'p', 'Look up the scheduled time. Bobbin points to 10.');
  const trips = add(slate, 'div');
  trips.hidden = true;
  add(trips, 'p', 'Last five arrivals');
  for (let i = 0; i < 5; ++i) add(trips, 'span', '10:03');
  const prediction = add(slate, 'p', 'Every trip was three minutes late. Bobbin expects about three minutes again. The next ferry might still arrive on time.');
  prediction.hidden = true;
  fold.ontoggle = () => {
    if (!fold.open) {
      trips.hidden = prediction.hidden = true;
      next.textContent = 'Next';
    }
  };
  const next = button(slate, 'Next', () => {
    if (!prediction.hidden) {
      fold.open = false;
      summary.focus();
      return;
    }
    if (trips.hidden) trips.hidden = false;
    else {
      prediction.hidden = false;
      next.textContent = 'Close example';
    }
    slate.scrollIntoView({block: 'nearest'});
  });
}

export function mountBoxes(root, prefs, audio) {
  add(root, 'strong', 'Bobbin’s pretend spelling helpers');
  const words = reading(root, prefs);
  const panels = {};
  const cases = {ready: 'Get ready', same: 'Same beep', hidden: 'Hidden strips', ferry: 'The ferry sign'};
  options(root, 'Pick a card', cases,
    pick => {
      for (const [key, panel] of Object.entries(panels)) panel.hidden = key !== pick;
    }, 'same');
  for (const [key, build] of Object.entries({ready, same, hidden, ferry})) {
    const panel = panels[key] = add(root, 'section');
    panel.setAttribute('aria-label', cases[key]);
    panel.hidden = key !== 'same';
    build(panel, words, audio);
  }
  help(root);
}

export function mountSorter(root, prefs) {
  const words = reading(root, prefs);
  words(root, 'Read the maker’s note. How does the pretend sorter work?',
    'Lucie has a pretend sorter for picture postcards. Use its maker’s note to check what it does.',
    'Lucie has two piles of picture postcards. “The advert for my pretend sorter sounds grand. Will you check the maker’s note?”');
  const note = add(root, 'div', '', 'tb-strip');
  const piles = add(note, 'div', '', 'tb-postcards');
  add(piles, 'span', 'Sea');
  add(piles, 'span', 'Hills');
  add(note, 'strong', 'Maker’s note');
  add(note, 'p', '“Sorts cards into Sea and Hills by counting blue at the top. I was not shown any examples.”');
  options(root, 'How does it sort?', {rule: 'Follows a written rule', guess: 'Learned from examples'}, pick => {
    review.hidden = pick !== 'rule';
    reason(review.hidden ? 'The note says it saw no examples. What does it count?' : 'Count the blue, then pick the pile. That is a written rule.');
  });
  const reason = status(root);
  const review = add(root, 'div');
  review.hidden = true;
  add(review, 'p', 'The advert says “Magic AI sorter that knows every place!”');
  options(review, 'Pick a fairer advert', {
    learned: 'Learns the color of the sea from examples',
    counts: 'Sorts postcards by how much blue is at the top',
    manual: 'Counts blue but leaves the sorting to you',
  }, pick => reply({
    learned: 'The maker says it saw no examples. Check the note again.',
    counts: 'That tells Lucie both jobs. It counts the blue and chooses the pile.',
    manual: 'The sorter chooses the pile too. That advert leaves out a job.',
  }[pick]));
  const reply = status(review);
}
