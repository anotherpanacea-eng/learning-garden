import {revision, benchReply, bookReply, giveReply} from './queue-bench-core.mjs';

// All words on the slips are printed. Only tile ids move.
const words = {
  queue: ['by the line', 'by the queue at the hall door', 'by the door queue'],
  stage: ['by the stage', 'at the side of the stage', 'beside the stage'],
  path: ['in the path', 'in the narrow middle path', 'in the middle path'],
  there: ['the line is there', 'the queue is right there', 'the queue is there'],
  wait: ['the wait is long', 'the line is long and moves slowly', 'the line is long and slow'],
  colour: ['I like its color', 'the bench is a lovely color', 'it is a nice color'],
  clear: ['the path stays clear', 'it leaves the middle path clear', 'it keeps the middle path clear'],
  watch: ['you can see the line move', 'you can see when the queue moves up', 'you can see when the line moves'],
  poems: ['short poems', 'a little book of short poems', 'a book of short poems'],
  novel: ['a long story', 'a long novel about an adventure', 'a long adventure novel'],
  dragon: ['it has a dragon on it', 'there’s a dragon on its front cover', 'it has a dragon on the cover'],
  quick: ['each poem is short', 'each poem takes only a moment to finish', 'each poem is quick to finish'],
  long: ['it is long', 'it’s a very long story', 'it is very long'],
};

const seat = `<g stroke="#522f20" stroke-width="2.5" fill="#e89b43">
  <ellipse cy="14" rx="42" ry="6" fill="#6d4b32" opacity=".24" stroke="none"/>
  <path d="M-27-17V14H-21V-17M21-17V14H27V-17"/>
  <rect x="-32" y="-19" width="64" height="11" rx="3"/>
  <path d="M-31-4H31L36 4V8H-36V4Z" fill="#ffd16c"/><path d="M-36 4H36"/></g>`;

function hall(what) {
  const x = {queue: 72, stage: 288, path: 180}[what];
  const bench = x ? ' Bench ' + words[what][2] + '.' : '';
  return `<svg class="qb-hall" role="img" aria-label="Door queue on the left, stage on the right. A wide barrow faces the narrow middle path.${bench}" viewBox="0 0 360 184">
    <g stroke="#694730" stroke-width="2.5" stroke-linejoin="round">
      <rect width="360" height="184" fill="#f7e3bc" stroke="none"/>
      <path stroke="#e2c496" d="M0 38H360M0 74H360M0 110H360M0 146H360M90 38V74M45 110V146M303 110V146"/>
      <path d="M134 0V184H226V0" fill="#fffbdf" stroke-dasharray="5 4"/>
      <path fill="#865037" d="M10 58V25A21 21 0 0 1 52 25V58Z"/><path fill="#ffe68d" d="M17 27A14 14 0 0 1 45 27ZM31 13V27"/>
      <circle cx="42" cy="43" r="3" fill="#fff4b7"/>
      ${['#589990','#cb684e','#97b857','#b97ca2'].map((c,i) => `<g transform="translate(${20+i*30} ${83-i*4})">
        <path fill="${c}" d="M-12 19Q-12-9 0-7Q12-9 12 19Z"/><circle cy="-9" r="10" fill="${i%2 ? '#995a39' : '#ffd0a0'}"/>
        <path fill="#4e3e35" d="M-10-11Q-7-26 9-15L11-6Q2-8-1-14Z"/></g>`).join('')}
      <path fill="#f4b867" d="M239 9H349V87Q297 106 239 87Z"/>
      <path fill="#b44542" d="M239 9H349V22Q296 54 239 22ZM239 10V86H257L250 60L270 12ZM349 10V86H331L338 60L318 12Z"/>
      <g transform="translate(180 78)">
        <path d="M-24 0L-29 23M24 0L29 23" stroke-width="5"/>
        <rect x="-7" y="-37" width="14" height="26" rx="6" fill="#524b44"/>
        <path fill="#428b85" d="M-35-22H35L29 7H-29Z"/><path d="M-19-15H19" stroke="#fff7cb" stroke-width="4"/>
      </g>
      ${x ? `<g transform="translate(${x} 128)">${seat}</g>` : ''}
    </g>
    <g fill="#392e22" font-size="18" font-family="system-ui" font-weight="bold" text-anchor="middle">
      <text x="90" y="34">Door</text><text x="293" y="69">Stage</text><text x="72" y="173">Queue</text>
      <text x="180" y="28">Barrow</text><text x="180" y="173">Path</text>
    </g></svg><p>You can see the queue from the stage.</p>`;
}

function lamp(moved) {
  return `<svg class="qb-lamp" viewBox="0 0 240 86" role="img" aria-label="Lamp beside the ${moved ? 'sign' : 'door'}">
    <rect width="240" height="86" fill="#294459"/>
    <g fill="#cd9154" stroke="#382d29" stroke-width="2">
      <path d="M8 74V12H50V74M3 74H55V82H3Z"/><circle cx="40" cy="49" r="4" fill="#ffe58d"/>
      <path d="M201 21V83" stroke-width="6"/><rect x="171" y="23" width="61" height="32" rx="4" fill="#fff7cf"/>
      <path d="M180 39H222L213 31M222 39L213 47" stroke-width="4" fill="none"/>
      <g transform="translate(${moved ? 150 : 71} 43)">
        <circle r="42" fill="#ffe896" stroke="none" opacity=".4"/><path d="M0 32V9" stroke-width="5"/>
        <path d="M-12-15L0-28L12-15L8 9H-8Z" fill="#ffda68"/><path d="M-12-15H12"/>
      </g></g></svg>`;
}

function button(id, label, pressed) {
  const state = pressed === undefined ? '' : ` aria-pressed="${pressed}"`;
  return `<button type="button" data-qb="${id}"${state}>${label}</button>`;
}

function paper() {
  return `<article class="qb-sheet"><h2 tabindex="-1" data-qb="paper-top">A bench for the queue</h2>
    The hall manager needs a note. Where should the spare bench go?
    ${hall()}
    <strong>One visitor has sore feet and a long wait.</strong>
    <div>Put the bench</div><div>because</div>
    <p class="qb-sketch">Draw the hall and your bench.</p>
    <strong>A carter needs room for a wide barrow on the middle path.</strong>
    <div>For the carter, I would</div><div></div>
    <p>For grown-ups · Let the player draw, dictate or write. Say it first if that helps. Nothing is collected.</p>
  </article>${button('print', 'Print')} ${button('close', 'Back to the bench')}`;
}

function example(step) {
  return `<div class="qb-note"><h3>Lucie’s lamp</h3>${lamp(step === 2)}
    <p>${['Put the lamp by the door because people need to see the step.',
      'Late readers can’t see the sign.', 'Put the lamp beside the sign so late readers can read it.'][step]}</p>
    ${step < 2 ? button('next', step ? 'Move the lamp' : 'Next') : ''}
    ${button('close', 'Close example')}</div>`;
}

function warmup(step, labels, hand, joined, repaired) {
  const cards = {plan: lamp(false) + 'Sketch of the door and lamp', draft: 'Put the lamp by the door.',
    revision: 'Put the lamp beside the sign so late readers can read it.'};
  if (!step) return `<p>Lucie made a plan with a sketch. Her first note was a draft. She changed the place and added a reason in her revision.</p>
    <p>Pick a label, then its card.</p><div class="wb-row">${['draft','revision','plan'].map(k => button(k,k,k === hand)).join('')}</div>
    <div class="qb-pair">${Object.entries(cards).map(([key, text]) =>
      button('card-' + key, text + '<br><strong>' + (labels.has(key) ? key : 'Add label') + '</strong>')).join('')}</div>`;
  const say = step === 2;
  const action = say ? 'takes a seat' : 'sits down';
  const complete = joined.has('who') && joined.has('does');
  return `${say ? `<svg class="qb-lamp" role="img" aria-label="A visitor and an empty bench" viewBox="0 0 158 68">
    <g transform="translate(104 44)">${seat}</g><path fill="#256d63" d="M8 59Q10 2 40 29L48 59Z"/>
    <circle cx="26" cy="16" r="13" fill="#9f623d"/></svg>
    <p>Try saying what the visitor does before you put the words down.</p>` :
    '<p>Join who it’s about and what they do.</p>'}
    <div class="wb-row">${!say && complete ? '' : button('who', 'The visitor', joined.has('who')) + button('does', action, joined.has('does'))}</div>
    <p class="qb-note">${joined.has('who') ? 'The visitor' : '___'} ${joined.has('does') ? action : '___'}.</p>
    ${complete && !say ? `<p>Another pair</p><p class="qb-note">The visitor ${repaired ? 'sits down' : 'the bench'}.</p>
      ${repaired ? '<p>Read the changed sentence again.</p>' : '<p>Lucie asks, “What does the visitor do?”</p>' + button('repair','sits down')}` : ''}`;
}

function mount(root, prefs, books) {
  root.classList.add('qb');
  root.innerHTML = `<label>Reading <select><option value="short">Short</option>
    <option value="longer">Full story</option><option value="original">Original</option></select></label>
    <div class="qb-body"></div><p role="status"></p>`;
  const select = root.querySelector('select'), body = root.querySelector('.qb-body');
  const status = root.querySelector('[role=status]');
  select.value = prefs.reading || 'original';
  const say = (...variants) => variants[select.selectedIndex];
  const word = id => say(...words[id]);
  const first = {}, hands = {}, labels = new Set(), joined = [null, new Set(), new Set()];
  let page = 'first', sheet = '', step = 0, helpStep = 0, repaired = false;
  let copy, given;
  const cases = books ? {first: 'Short interval', change: 'Whole evening'} :
    {ready: 'Get ready', first: 'Write the request', change: 'Change the visitor'};
  const options = books ? {what: ['poems','novel'], why: ['dragon','quick','long']} :
    {what: ['queue','stage','path'], why: ['there','wait','colour','clear','watch']};
  const names = {what: books ? 'Book' : 'Place', why: 'Reason'};
  const lead = books ? 'I recommend' : 'Put the bench';
  const line = item => `${lead} ${word(item.what)} because ${word(item.why)}.`;
  const current = () => page === 'change' ? copy.edit : first;
  function visitor(change) {
    if (books) return change ?
      say('I have all evening. I want one long story.', 'The play is over. The performer has the whole evening to read one long story.',
        '“No more scenes tonight! I’ve got the whole evening for one long story.”') :
      say('A short break. What can I read?', 'A performer has only a short interval between scenes. Recommend a book.',
        '“I’m back on stage in five minutes. Have you got anything I can read?”');
    return change ?
      say('A carter needs room for a wide barrow. Try changing one tile.', 'A carter has a wide barrow to push down the path. Try a change to just one tile.',
        '“Mind the wheels!” The carter needs room for a wide barrow. What if you change just one tile?') :
      say('One spare bench. Sore feet. A long wait. Where should it go?',
        'The hall manager has one spare bench for the low fields meeting. A tired visitor has sore feet and a long wait.',
        '“I’ve been in this queue so long I’ve named all ten toes. And they’re all sore.” Where should the hall manager put the spare bench?');
  }

  function editor() {
    const item = current(), change = page === 'change', hand = hands[page];
    const reply = (books ? bookReply : benchReply)(item, change);
    const read = sheet === 'read';
    const complete = item.what && item.why;
    const slot = key => {
      const held = options[key].includes(hand) ? `<small>Put here · ${word(hand)}</small>` : '';
      return button('slot-' + key, (item[key] ? word(item[key]) : names[key]) + held);
    };
    const newer = change && first.what && first.why &&
      (first.what !== copy.draft.what || first.why !== copy.draft.why);
    const bank = Object.entries(options).map(([key, ids]) =>
      `<fieldset><legend>${names[key]}</legend><div class="wb-row">${ids.map(id =>
        button(id, word(id), hand === id)).join('')}</div></fieldset>`).join('');
    const counter = `<div class="qb-books"><strong>Short poems<br>One per page</strong>
      <strong>Long adventure novel<br>Dragon on the cover</strong></div>`;
    return `<p class="qb-visitor">${visitor(change)}</p>
      ${read ? '' : books ? counter : hall(item.what)}
      <div class="qb-pair">
        ${change ? `<div class="qb-note"><strong>${books ? 'Short interval' : 'Draft · Tired visitor'}</strong>
          <p>${line(copy.draft)}</p></div>` : ''}
        <div class="qb-note">
          ${change ? '<strong>' + (books ? 'Whole evening' : 'Revision · Carter') + '</strong>' : ''}
          ${read ? `<p>${line(item)}</p>` : `<div class="qb-line">${lead} ${slot('what')} because ${slot('why')}.</div>`}
        </div>
      </div>
      ${reply ? `<p class="qb-reply">${reply}</p>` : ''}
      <div class="wb-row">${read ? button('edit','Keep editing') : complete ? button('read','Read it back') : ''}
        ${books ? '' : button('help','Help · Who benefits?')}</div>
      ${newer ? button('recopy', books ? 'Replace both notes with my new interval choice' :
        'Replace both notes with my new request') : ''}
      ${read ? '' : `<p>Pick a tile, then its space in the note.</p>${bank}`}
      ${change && !books ? `<p>Which note goes to the hall manager?</p><div class="wb-row">
        ${button('draft','Give draft', given === 'draft')}${button('revision','Give revision', given === 'revision')}</div>
        ${given ? `<p class="qb-note">For the hall manager · ${line(given === 'draft' ? copy.draft : item)}</p>` : ''}` :
        !change && complete ? button('change-later', cases.change) : ''}`;
  }

  function draw(focus, message = '') {
    const picker = Object.entries(cases).map(([id, label]) => button(id, label, page === id)).join('');
    const warm = page === 'ready';
    body.innerHTML = sheet === 'paper' ? paper() : sheet === 'help' ? example(helpStep) :
      `<div class="wb-row">${picker}${books ? '' : button('paper','Paper version')}</div>
      ${warm ? warmup(step, labels, hands.ready, joined[step], repaired) +
        button('advance', step < 2 ? 'Next' : 'Start again') : editor()}`;
    status.textContent = message;
    const handingOver = focus === 'draft' || focus === 'revision';
    status.classList.toggle('qb-spoken', !handingOver && !!body.querySelector('.qb-reply, .qb-line small'));
    if (focus) {
      const target = body.querySelector('[data-qb="' + focus + '"]') || body.querySelector('button');
      target.focus({preventScroll: true});
      target.scrollIntoView({block: focus === 'paper-top' ? 'start' : 'center'});
    }
  }

  let returnSheet;
  body.addEventListener('click', event => {
    const id = event.target.closest('button')?.dataset.qb;
    if (!id) return;
    if (id === 'print') {
      // A tablet can return from print() before capturing the page.
      // The worksheet is blank and identical on every request.
      if (!document.querySelector('body > .qb-print')) {
        const dialog = body.closest('dialog');
        const copy = body.querySelector('.qb-sheet').cloneNode(true);
        copy.classList.add('qb-print');
        document.body.append(copy);
        function clearSheet() {
          copy.remove();
          window.removeEventListener('afterprint', clearSheet);
          dialog.removeEventListener('close', clearSheet);
        }
        window.addEventListener('afterprint', clearSheet);
        dialog.addEventListener('close', clearSheet);
      }
      window.print();
      return;
    }
    if (id === 'paper' || id === 'help') {
      returnSheet = sheet;
      sheet = id;
      helpStep = 0;
      return draw(id === 'paper' ? 'paper-top' : 'next');
    }
    if (id === 'close') {
      const opener = sheet;
      sheet = returnSheet;
      return draw(opener);
    }
    if (id === 'next') return draw(++helpStep < 2 ? 'next' : 'close');
    if (id === 'recopy') {
      copy = revision(first, books);
      given = null;
      hands.change = null;
      return draw('change', 'Both notes now match your first one.');
    }
    if (id in cases || id === 'change-later') {
      page = id === 'change-later' ? 'change' : id;
      if (page === 'change') copy ??= revision(first, books);
      sheet = '';
      return draw(page);
    }
    if (page === 'ready') {
      if (id === 'advance') {
        step = (step + 1) % 3;
        if (!step) {
          labels.clear();
          joined[1].clear();
          joined[2].clear();
          repaired = false;
          hands.ready = null;
        }
        return draw(step ? 'who' : 'draft');
      }
      if (id.startsWith('card-')) {
        const key = id.slice(5);
        if (key !== hands.ready) return draw(id, hands.ready ? 'Is that a sketch, a first note or a change?' : 'Pick a label first.');
        labels.add(key);
        hands.ready = null;
      } else if (id === 'repair') repaired = true;
      else if (step) joined[step].add(id);
      else hands.ready = id;
      if (step === 1 && joined[1].size === 2) return draw(repaired ? 'advance' : 'repair');
      return draw(id);
    }
    if (id === 'edit' || id === 'read') {
      sheet = id === 'read' ? 'read' : '';
      return draw(sheet ? 'edit' : 'read');
    }
    if (id === 'draft' || id === 'revision') {
      const {taken, text} = giveReply(id, copy.draft, copy.edit);
      given = taken ? id : null;
      return draw(id, text);
    }
    if (id.startsWith('slot-')) {
      const key = id.slice(5), hand = hands[page];
      if (!options[key].includes(hand)) {
        // Keep the tile and the live region. A previous note's reply doesn't explain this tap.
        const other = key === 'what' ? 'why' : 'what';
        const target = body.querySelector('[data-qb="' + (hand ? 'slot-' + other : options[key][0]) + '"]');
        const group = target.closest(hand ? '.qb-line' : 'fieldset');
        const prompt = body.querySelector('.qb-prompt') ?? document.createElement('p');
        prompt.className = 'qb-prompt';
        prompt.setAttribute('aria-hidden', 'true');
        group.before(prompt);
        status.classList.add('qb-spoken');
        prompt.textContent = status.textContent = hand ? 'Put this tile in the ' + names[other] + ' space.' :
          'Pick a ' + names[key].toLowerCase() + ' tile first.';
        target.focus({preventScroll: true});
        prompt.scrollIntoView({block: 'center'});
        return;
      }
      const item = current();
      if (item[key] !== hand) {
        item[key] = hand;
        // A new first note can refresh a pristine copy. Never silently
        // replace the player's second note, selection or tile in hand.
        if (page === 'change') given = null;
        else if (copy && !hands.change && !given && copy.edit.what === copy.draft.what &&
                 copy.edit.why === copy.draft.why) copy = null;
      }
      hands[page] = null;
      return draw(id, (books ? bookReply : benchReply)(item, page === 'change') || 'Placed ' + word(hand) + '.');
    }
    hands[page] = id;
    const key = options.what.includes(id) ? 'what' : 'why';
    draw('slot-' + key, 'In hand · ' + word(id) + '. Tap the ' + names[key].toLowerCase() + ' space.');
  });
  select.onchange = () => draw();
  draw();
}

export function mountBench(root, prefs) { mount(root, prefs, false); }
export function mountInterval(root, prefs) { mount(root, prefs, true); }
