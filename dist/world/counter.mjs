import {readContent, valley} from './core.mjs';
import {scoop, move, serve, anotherTable} from './supper-core.mjs';
import {colours, pitches, repeatPart, firstTangle} from './ribbon-core.mjs';
import {attachRegroup} from './regroup.mjs';
import {offers, guests as guestPlates, shift, adjust, ring as checkGuests} from './regroup-core.mjs';
import {attachBow} from './bow.mjs';

const byId = id => document.getElementById(id);
const puff = '<svg aria-hidden="true" viewBox="-36 -32 72 64" stroke="#69382b"><path fill="#ffb641" stroke-width="4" d="M-31 0C-31 -31 31 -31 31 0C31 31 -31 31 -31 0Z"/><path fill="#fff8dc" stroke-width="3" d="M-28 -3Q-34 -17 -15 -19C-12 -34 12 -34 15 -19Q33 -18 28 -3Q21 5 10 0Q0 9 -10 0Q-21 5 -28 -3Z"/></svg>';
const passing = '<svg aria-hidden="true" viewBox="0 0 56 38" stroke="#653428" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"><path d="M2 28H24Q15 42 2 28ZM32 28H54Q44 42 32 28Z" fill="#63beba"/><circle cx="13" cy="21" r="7" fill="#ffbc59"/><path d="M6 20Q6 14 10 15Q13 9 16 15Q19 13 20 19Q17 24 6 20Z" fill="#fff7d7"/><path d="M20 9Q36 -3 43 19L46 11M43 19L34 16" fill="none" stroke-width="3.6"/></svg>';
const bell = '<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#54351e" stroke-width="1.6" stroke-linejoin="round"><circle cx="16" cy="5" r="3" fill="#ffcd52"/><circle cx="16" cy="25" r="4" fill="#fff0a2"/><path d="M4 24C11 19 3 6 16 6S21 19 28 24Z" fill="#ffca52"/><path d="M11 16Q11 10 16 9" fill="none" stroke="#fffaca"/><path d="M5 22H27L29 25H3Z" fill="#ffad36"/></svg>';
const ribbon = colour => '<i aria-hidden="true" class="silk ' + (colour || 'bare') + '"></i>';
const notes = part => part.map(c => c || 'empty').join(', ');
const group = line => line.join(' + ') + ' = ' + line.reduce((sum, n) => sum + n, 0);
const onePuff = n => n + (n === 1 ? ' puff' : ' puffs');
const dishes = n => n + (n === 1 ? ' plate' : ' plates');

function loadCounter(kitchen) {
  const path = kitchen ? './content/supper.json' : './content/ribbons.json';
  return Promise.all([readContent(new URL(path, import.meta.url)),
    kitchen ? import('./supper-scene.mjs') : import('./ribbon-scene.mjs')]);
}

export function attachCounter(round, farms, refresh, audio, openBirthday) {
  // Bring supper along for this visit, independently of the book and gate.
  const firstLoad = loadCounter(true).catch(() => null);
  let supper;
  const dialog = byId('counter'), view = byId('counter-play'), title = byId('counter-title');
  const faces = byId('counter-faces');
  const directions = document.createElement('p');
  directions.id = 'counter-directions';
  byId('counter-stage').before(directions);
  const tray = byId('counter-tools'), targets = byId('counter-spots'), sample = byId('order-sample');
  const picture = byId('counter-picture'), reply = byId('counter-reply'), hear = byId('counter-hear');
  const help = byId('counter-help'), next = byId('counter-next'), go = byId('counter-go');
  const tune = byId('counter-tune'), memory = byId('counter-memory');
  const compare = byId('counter-compare');
  let visit = 0, stage, pack, kitchen, index, draft, tool, composing, example, timer;
  const model = byId('play-part');
  let sourcePlate, phrase, afterSupper, tableServed = false;
  const welcome = () => kitchen && typeof afterSupper === 'function';
  let served;
  const ember = attachRegroup({puff, bell, onePuff, play: startPuzzle, leave: leavePuzzle,
    replace: replaceBatch, ring: ringPuzzle, text});
  const locked = () => welcome() && tableServed && !ember.state;
  const gathering = document.createElement('section');
  gathering.id = 'supper-gathering';
  gathering.hidden = true;
  const tableTitle = document.createElement('p');
  tableTitle.id = 'supper-table-title';
  const tables = document.createElement('ol');
  tables.id = 'supper-tables';
  gathering.append(tableTitle, tables);
  view.prepend(gathering);
  const birthday = byId('birthday-open');
  birthday.onclick = e => {
    if (!stage || !kitchen || welcome() || example || drag || ember.state) return;
    interrupt();
    openBirthday(e);
  };
  const bowOpen = byId('bow-open');
  const bowStrip = attachBow(round, farms, audio, () => {
    if (stage && !kitchen) ribbonFrame(null, null, null);
  });
  bowOpen.onclick = e => {
    if (!stage || kitchen || example || drag) return;
    interrupt();
    bowStrip.open(e);
  };
  const together = document.createElement('button');
  together.id = 'counter-together';
  together.type = 'button';
  together.hidden = true;
  go.before(together);
  const words = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  function showGathering() {
    gathering.hidden = !welcome() || Boolean(example || ember.state);
    together.hidden = !welcome() || Boolean(example) || tableServed;
    if (!welcome()) return;
    together.textContent = pack.welcome.together;
    const count = round.story?.tables ?? 0;
    tableTitle.textContent = words(pack.welcome.table, {number: index + 1, title: order().title});
    tables.setAttribute('aria-label', pack.welcome.title);
    tables.replaceChildren(...pack.sitting.map((table, i) => {
      const item = document.createElement('li');
      const state = i < count ? 'served' : i === index ? 'current' : 'waiting';
      item.dataset.state = state;
      item.setAttribute('aria-label', (i + 1) + '. ' + table.title + ': ' + pack.welcome[state === 'served' ? 'kept' : state]);
      // Six little tables fill with light as the neighbours eat.
      item.innerHTML = '<span aria-hidden="true">' + (i + 1) + '</span>';
      if (state === 'current') item.setAttribute('aria-current', 'step');
      return item;
    }));
  }
  const last = () => kitchen ? round.supper : round.ribbons;
  const order = () => kitchen ? (welcome() ? pack.sitting : pack.orders)[index] : pack.cases[index];
  const teaching = () => example === 'help';
  const replay = () => example === 'saved' || example === 'what-if';
  function updateVoice() {
    hear.hidden = !audio.localVoice();
  }
  function quiet() {
    if (kitchen) stage?.finishPass();
    if (timer) {
      clearTimeout(timer);
      timer = null;
      audio.stopNotes();
    }
    for (const ribbon of model.children) ribbon.classList.remove('playing');
    audio.stopHearing();
    for (const button of targets.children) button.classList.remove('playing');
  }
  function text(words = '', state = '', plates) {
    if (kitchen) showDirections(state);
    reply.dataset.result = state;
    reply.textContent = words;
    if (plates) {
      // Only after a successful bell, or looking back at a complete table.
      if (state === 'served' || replay()) {
        const product = document.createElement('span');
        product.className = 'equal-groups';
        product.textContent = plates.length + ' × ' + plates[0] + ' =';
        reply.append(words ? ' ' : '', product);
      }
      const sum = document.createElement('span');
      sum.textContent = plates.length === 1 ? String(plates[0]) : group(plates);
      reply.append(' ', sum);
    }
  }
  // Keep the task available after a scoop replaces the reply with the running sum.
  function showDirections(result) {
    if (teaching()) directions.textContent = 'Practice on two plates. Tap Move one to see how the same two puffs can be shared.';
    else if (replay() || result === 'served' || locked()) directions.textContent = 'Equal groups! Count the plates, then the puffs on each one.';
    else if (ember.state) directions.textContent = dishes(ember.state.guests) + ', ' + onePuff(served.next.bites) +
      ' on each plate. Move puffs from the tray, then Ring.';
    else {
      const action = tool === 'share' ? 'Tap a plate with puffs, then another.' :
        tool === '-1' ? 'Tap a plate to take one back.' : 'Tap a scoop, then a plate.';
      const {guests, bites} = order();
      directions.textContent = 'Make ' + guests + ' equal groups. Put ' + onePuff(bites) + ' on each plate. ' + action + ' Ring to check.';
    }
  }
  function remember(value) {
    if (kitchen) {
      if (!welcome() && round.supper?.guests === value.guests && round.supper.bites === value.bites) return;
      if (welcome()) round.story = {...round.story, tables: (round.story?.tables ?? 0) + 1};
      round.supper = {guests: value.guests, bites: value.bites};
    } else {
      const old = round.ribbons;
      if (old?.repeats === value.repeats && old.part.join() === value.part.join()) return;
      round.ribbons = {part: [...value.part], repeats: value.repeats};
    }
    farms.changed();
    refresh();
    showMemory();
  }
  function showMemory() {
    const saved = last();
    memory.hidden = Boolean(welcome() || example || ember.state || !saved);
    if (memory.hidden) return;
    memory.textContent = kitchen ? saved.guests + ' × ' + saved.bites : 'Replay';
    memory.setAttribute('aria-label', kitchen ? 'Last table, ' + dishes(saved.guests) + ' of ' + saved.bites : 'Replay saved ribbons');
  }

  function seat(count, sitting) {
    const guests = stage.seat(count, sitting);
    faces.replaceChildren(...guests.map((name, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Cream moustache for ' + name);
      button.setAttribute('aria-pressed', String(stage.hasCream(i)));
      return button;
    }));
  }
  function discard() {
    ember.stop();
    served = null;
    go.hidden = false;
  }
  function fresh() {
    interrupt();
    discard();
    example = null;
    tableServed = welcome() && (round.story?.tables ?? 0) >= 6;
    const current = order();
    if (kitchen) seat(current.guests, welcome() ? index : -1);
    draft = kitchen ? Array(current.guests).fill(tableServed ? current.bites : 0) : composing ? Array(6).fill(null) : [...current.row];
    tool = kitchen ? '1' : 'red';
  }
  faces.addEventListener('click', e => {
    if (!stage || !kitchen || example) return;
    const i = Array.from(faces.children).indexOf(e.target);
    if (i < 0) return;
    quiet();
    stage.tickle(i);
    const wearing = stage.hasCream(i);
    e.target.setAttribute('aria-pressed', String(wearing));
    if (i === 0 && reply.textContent === pack.seconds) text('Tap a plate.');
    audio.playSound(wearing ? 250 : 720, wearing ? 900 : 320, .22);
  });

  function drawTools() {
    tray.hidden = Boolean(example);
    tray.replaceChildren();
    if (example) return;
    tray.setAttribute('aria-label', kitchen ? 'Choose a scoop, then a plate' : 'Choose a ribbon, then a bar');
    const tools = kitchen ? [['1', 'Scoop one', puff], ['2', 'Scoop two', puff + puff], ['-1', 'Take one back', '−'],
      ['share', 'Share a puff', passing]]
      : colours.map(c => [c, c + ' ribbon', ribbon(c)]);
    for (const [value, name, icon] of tools) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.tool = value;
      b.disabled = locked();
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-pressed', String(value === tool));
      b.innerHTML = icon;
      if (kitchen) {
        const label = document.createElement('span');
        label.textContent = {'1': 'Scoop one', '2': 'Scoop two', '-1': 'Take one', share: 'Share'}[value];
        b.append(label);
      }
      tray.append(b);
    }
  }
  function choose(value) {
    if (!stage || example || locked()) return;
    quiet();
    clearSource();
    if (ember.state) text(value === 'share' ? 'Which plate will share?' : 'Choose a plate.');
    else if (value === 'share') text('Pick a plate to share from. ' + group(draft));
    else if (tool === 'share') text(group(draft));
    tool = value;
    for (const b of tray.children) b.setAttribute('aria-pressed', String(tool === b.dataset.tool));
    if (kitchen) showDirections(reply.dataset.result);
    if (!kitchen) pluck(value);
    else audio.playSound({share: 460, '-1': 300, 1: 530, 2: 600}[value]);
  }
  function ribbonFrame(index, result, colour) {
    const bar = index == null ? null : targets.children[index];
    const at = bar ? (bar.offsetLeft + bar.offsetWidth / 2) / targets.offsetWidth : null;
    stage.show({at, result, colour, bow: round.story?.bow});
  }
  // The lower row is separate from the canvas so every bar remains a
  // keyboard and screen reader target, even when it wraps on a phone.
  function showRow(row) {
    targets.style.setProperty('--count', row.length);
    targets.style.setProperty('--short-row', row.length > 6 ? row.length === 8 ? 4 : 3 : row.length);
    targets.dataset.size = row.length;
    while (targets.children.length > row.length) targets.lastElementChild.remove();
    row.forEach((value, i) => {
      const b = targets.children[i] ?? document.createElement('button');
      b.type = 'button';
      b.disabled = Boolean(example || locked());
      b.dataset.index = i;
      b.classList.remove('tangled');
      b.setAttribute('aria-label', kitchen ? 'Plate ' + (i + 1) + ', ' + onePuff(value)
        : 'Bar ' + (i + 1) + ', ' + (value || 'empty'));
      if (kitchen) {
        const badge = document.createElement('span');
        badge.textContent = String(value);
        b.replaceChildren(badge);
      } else b.innerHTML = ribbon(value);
      if (!b.parentElement) targets.append(b);
    });
  }
  function render() {
    quiet();
    release();
    clearSource();
    const puzzle = ember.state;
    ember.offer.hidden = Boolean(!served || example || puzzle);
    go.hidden = Boolean(puzzle);
    showMemory();
    drawTools();
    text();
    showGathering();
    next.hidden = Boolean(example) || welcome() && !tableServed;
    next.textContent = welcome() ? (round.story?.tables >= 6 ? pack.welcome.finish : pack.welcome.next) : 'Next';
    go.disabled = welcome() && tableServed && !example;
    birthday.hidden = !kitchen || welcome() || Boolean(example || puzzle);
    bowOpen.hidden = kitchen || Boolean(example);
    tune.hidden = kitchen || Boolean(example);
    tune.textContent = composing ? 'Puzzle' : 'My tune';
    help.setAttribute('aria-expanded', String(teaching()));
    help.textContent = example ? 'Back' : 'Help';
    hear.setAttribute('aria-label', kitchen ? 'Hear the order' : 'Hear the pattern');
    sample.replaceChildren();
    model.hidden = kitchen;
    faces.hidden = !kitchen || Boolean(example);
    dialog.classList.toggle('practice', kitchen && teaching());
    sample.hidden = !kitchen;
    const other = kitchen && replay() && anotherTable(last());
    const imagined = example === 'what-if';
    compare.hidden = !other;
    if (other) compare.textContent = imagined ? 'My ' + dishes(last().guests) : 'Try ' + dishes(other.guests);
    if (kitchen) {
      const table = puzzle ? served.next : imagined ? other : replay() ? last() : order();
      const {bites, guests} = teaching() ? {guests: 2, bites: 1} : table;
      const plates = puzzle ? guestPlates(puzzle) : teaching() ? [2, 0] : replay() ? Array(guests).fill(bites) : draft;
      const tag = teaching() ? pack.practice : imagined ? pack.imagine : replay() ? pack.last : '';
      title.textContent = tag;
      if (tag) {
        const dot = document.createElement('span');
        dot.textContent = ' · ';
        title.append(dot);
      }
      title.append(onePuff(bites) + ' each');
      sample.innerHTML = puff.repeat(bites);
      sample.setAttribute('aria-label', dishes(guests) + ', ' + onePuff(bites) + ' each');
      targets.setAttribute('aria-label', (replay() ? tag + ', ' : 'Place puffs on ') + dishes(guests));
      if (example) go.textContent = teaching() ? 'Move one' : 'Done';
      else go.innerHTML = bell + 'Ring';
      const credited = (locked() || !!served && !puzzle) && !example;
      stage.show({plates, bites, focus: null, result: credited ? 'served' : null, example});
      showRow(plates);
      if (teaching()) text(pack.lesson[0]);
      else if (replay()) text('', '', plates);
      else if (credited) text(welcome() ? pack.welcome.served : pack.served, 'served', plates);
      else if (puzzle) text('I need a plate. I put its puffs on my tray.');
      else if (plates.some(Boolean)) text(group(plates));
      else text(welcome() && index === 3 && stage.hasCream(0) ? pack.seconds : 'Tap a plate.');
    } else {
      const puzzle = teaching() ? {part: ['blue', 'gold'], repeats: 2} : replay() ? last() : order();
      const row = example ? repeatPart(puzzle) : draft;
      const part = !example && composing ? row.slice(0, 3) : puzzle.part;
      title.textContent = teaching() ? 'Find the part' : replay() ? 'On the gate' : composing ? 'Make a tune' : pack.ask;
      setSample(part);
      targets.setAttribute('aria-label', 'Gate ribbons, left to right');
      go.textContent = teaching() ? 'Swap' : 'Play';
      showRow(row);
      ribbonFrame(null, null, null);
      if (teaching()) text(pack.lesson[0]);
      if (!example) text(composing ? 'Your tune repeats.' : 'Play to check.');
      if (replay()) play(row, 'song');
    }
  }

  // A tap uses the selected tool. Dragging from a dish always moves
  // just one puff. All edits happen on release, never on pointermove.
  let drag;
  function targetAt(e) {
    return document.elementFromPoint(e.clientX, e.clientY)?.closest('#counter-spots button, #ember-tray');
  }
  function release() {
    if (!drag) return;
    const {source, id, ghost} = drag;
    drag = undefined;
    ghost?.remove();
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
    ember.dish.classList.remove('landing');
    for (const target of targets.children) target.classList.remove('landing');
  }
  function interrupt() {
    if (!stage) return;
    release();
    clearSource();
    quiet();
  }
  for (const type of ['click', 'keydown', 'pointerdown']) {
    dialog.addEventListener(type, e => {
      if ((welcome() || ember.state) && type === 'keydown' && e.repeat && !['Tab', 'Escape'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!drag || e.key === 'Escape' || e.key === 'Tab') return;
      if (e.target.closest('#counter-play, #play-part')) {
        // Keep a blocked press off its button even if it ends after the drag.
        if (type === 'pointerdown') dialog.setPointerCapture(e.pointerId);
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }
  dialog.addEventListener('pointerdown', e => {
    const source = e.target.closest('#counter-tools button, #counter-spots button, #ember-tray');
    if (!stage || example || locked() || !source || e.button !== 0) return;
    const dish = targets.contains(source) || source === ember.dish;
    if (dish && !kitchen) return;
    if (kitchen) stage.finishPass();
    source.setPointerCapture(e.pointerId);
    drag = {source, dish, id: e.pointerId, x: e.clientX, y: e.clientY};
  });
  function carry(e) {
    if (drag?.id !== e.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.moved = true;
      clearSource();
      if (drag.dish && !(ember.state?.dishes ?? draft)[drag.source.dataset.index]) return;
      const ghost = document.createElement('span');
      ghost.className = 'counter-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.innerHTML = drag.dish ? puff : drag.source.innerHTML;
      tray.append(ghost);
      drag.ghost = ghost;
    }
    if (!drag.ghost) return;
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    const under = targetAt(e);
    ember.dish.classList.toggle('landing', under === ember.dish);
    for (const target of targets.children) target.classList.toggle('landing', target === under);
  }
  dialog.addEventListener('pointermove', carry);
  dialog.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    carry(e);
    const {source, dish, moved} = drag;
    const target = targetAt(e);
    release();
    if (dish) {
      if (!moved) place(source);
      else if (target && source !== target) pass(Number(source.dataset.index), Number(target.dataset.index));
    } else if (!moved || target) {
      choose(source.dataset.tool);
      if (target && moved && target !== ember.dish) place(target);
    }
  });
  for (const type of ['lostpointercapture', 'pointercancel']) {
    dialog.addEventListener(type, e => { if (drag?.id === e.pointerId) interrupt(); });
  }
  tray.addEventListener('click', e => {
    const item = e.target.closest('button');
    if (!e.detail && item) choose(item.dataset.tool);
  });
  window.addEventListener('blur', interrupt);
  window.addEventListener('resize', () => {
    if (drag || sourcePlate != null) interrupt();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });

  function clearSource() {
    if (sourcePlate == null) return;
    (targets.children[sourcePlate] ?? ember.dish).removeAttribute('aria-pressed');
    sourcePlate = null;
    text(ember.state ? '' : group(draft));
  }

  function pass(from, to) {
    if (locked()) return;
    if (ember.state) return transfer(from, to);
    const plates = move(draft, from, to);
    clearSource();
    quiet();
    if (from === to) {
      audio.playSound(410, 300);
      return;
    }
    if (plates === draft) {
      text((draft[from] ? 'No room there.' : 'That plate is empty.') + ' ' + group(draft));
      audio.playSound(290, 180);
      return;
    }
    discard();
    draft = plates;
    showRow(plates);
    stage.show({plates, bites: order().bites, focus: to, from, result: null});
    text(group(plates));
    audio.playSound(340, 690, .23);
  }

  function share(i) {
    if (sourcePlate != null) return pass(sourcePlate, i);
    if (!(ember.state?.dishes ?? draft)[i]) {
      if (ember.state) return text(i === ember.state.guests ? 'The tray is empty.' : 'That plate is empty.');
      text('That plate is empty. ' + group(draft));
      audio.playSound(290, 180);
      return;
    }
    sourcePlate = i;
    (targets.children[i] ?? ember.dish).setAttribute('aria-pressed', 'true');
    if (ember.state) text(i === ember.state.guests ? 'From my tray to which plate?' : 'To another plate or my tray?');
    else text('From plate ' + (i + 1) + '. To which plate? ' + group(draft));
    audio.playSound(410);
  }

  function place(target) {
    if (!stage || example || locked()) return;
    quiet();
    const i = Number(target.dataset.index);
    if (kitchen) {
      if (tool === 'share' || sourcePlate != null || target === ember.dish) return share(i);
      if (ember.state) {
        const t = ember.state.guests;
        return tool === '-1' ? transfer(i, t) : transfer(t, i, Number(tool));
      }
      const plates = scoop(draft, i, Number(tool));
      if (plates === draft) {
        text(tool === '-1' ? 'That plate is empty.' : pack.full);
        audio.playSound(290, 180);
        return;
      }
      discard();
      draft = plates;
      stage.show({plates, bites: order().bites, focus: i, result: null});
      showRow(plates);
      text(group(plates));
      audio.playSound(380 + plates[i] * 52, tool === '-1' ? 230 : 650);
    } else {
      draft[i] = tool;
      if (composing) {
        draft[(i + 3) % 6] = tool;
        const part = draft.slice(0, 3);
        setSample(part);
      }
      showRow(draft);
      text('Bar ' + (i + 1) + ' · ' + tool);
      ribbonFrame(i, null, tool);
      pluck(tool);
    }
  }

  function pluck(colour) {
    const pitch = pitches[colour];
    audio.playSound(pitch, pitch, .29, 'pluck');
  }
  function setSample(part) {
    phrase = [...part];
    const pattern = notes(part);
    directions.textContent = teaching() ? 'Watch or listen. Swap the last two bars.' :
      replay() ? 'Your repeat: ' + pattern + '.' :
      composing ? 'Pick a ribbon, then tap a bar. Make a tune of three: ' + pattern + '.' :
      'Repeat ' + pattern + '. Pick a ribbon, then tap a bar.';
    model.innerHTML = part.map(ribbon).join('');
    model.setAttribute('aria-label', 'Play sample, ' + notes(part));
  }
  model.addEventListener('click', () => {
    if (!stage || kitchen) return;
    quiet();
    // These are the example ribbons above the row. The player's ties
    // and the mark left by the magpie stay exactly where they are.
    function beat(i) {
      const colour = phrase[i], b = model.children[i];
      if (i) model.children[i - 1].classList.remove('playing');
      b.classList.add('playing');
      if (colour) pluck(colour);
      stage.show({at: .6 + .24 * (i % 2), result: null, colour, bow: round.story?.bow});
      if (i + 1 < phrase.length) timer = setTimeout(() => beat(i + 1), 330);
      else timer = setTimeout(() => b.classList.remove('playing'), 330);
    }
    beat(0);
  });

  // The drawn bird and the highlights keep time together. A change of
  // draft (including back from help) cancels the rest of the phrase.
  function play(line, result, wrong = -1) {
    quiet();
    const lastIndex = wrong >= 0 ? wrong : line.length - 1;
    for (const target of targets.children) target.classList.remove('tangled');
    if (wrong >= 0) targets.children[wrong].classList.add('tangled');
    function note(i) {
      const b = targets.children[i], colour = line[i];
      if (i > 0) targets.children[i - 1].classList.remove('playing');
      const end = i === lastIndex;
      b.classList.add(end && wrong >= 0 ? 'tangled' : 'playing');
      ribbonFrame(i, end ? result : null, colour);
      if (colour) pluck(colour);
      else audio.playSound(245, 95);
      if (!end) timer = setTimeout(() => note(i + 1), 260);
      else timer = setTimeout(() => b.classList.remove('playing'), 320);
    }
    note(0);
  }
  function ring() {
    if (welcome() && (tableServed || (round.story?.tables ?? 0) >= 6)) return;
    const {bites, guests} = order();
    const result = serve(draft, bites);
    if (result === 'served') {
      tableServed = welcome();
      remember({guests, bites});
      const goal = offers(order());
      if (goal && (!welcome() || guests === 3 && bites === 2)) {
        served = {next: goal, plates: [...draft]};
        ember.offer.hidden = false;
      }
      if (welcome()) {
        showGathering();
        next.hidden = false;
        next.textContent = round.story.tables >= 6 ? pack.welcome.finish : pack.welcome.next;
        go.disabled = true;
        next.focus();
        for (const button of [...tray.children, ...targets.children]) button.disabled = true;
      }
    }
    stage.show({plates: draft, bites, focus: null, result});
    bellReply(result, draft, bites, welcome());
  }
  function bellReply(result, row, bites, story, extra = '') {
    const alike = result === 'short' && row.every(n => n === row[0]);
    const message = story && result === 'served' ? pack.welcome.served :
      alike ? pack.sameShort : pack[result];
    const plate = row.findIndex(n => result === 'short' ? n < bites : n > bites) + 1;
    text(words(message, {bites, plate, given: row[0]}) + extra, result, row);
    audio.playSound(result === 'served' ? 830 : 380, result === 'served' ? 990 : 140, .35);
  }
  // The original draft and its saved order stay on the other table.
  function startPuzzle() {
    if (!served || example || ember.state) return;
    interrupt();
    served.whiskers = draft.map((_, i) => stage.hasCream(i));
    seat(served.next.guests, -1);
    tool = '1';
    ember.start(served.plates, served.next.bites);
    render();
  }
  function leavePuzzle() {
    if (!ember.state) return;
    interrupt();
    ember.stop();
    seat(draft.length, welcome() ? index : -1);
    tool = '1';
    render();
    served.whiskers.forEach((on, i) => {
      if (stage.hasCream(i) !== on) stage.tickle(i);
      faces.children[i].setAttribute('aria-pressed', String(on));
    });
    ember.offer.focus();
  }
  function replaceBatch(batch, message, focus = null, from) {
    interrupt();
    ember.update(batch);
    const plates = guestPlates(batch);
    showRow(plates);
    stage.show({plates, bites: served.next.bites, focus, from, result: null});
    text(message);
  }
  function transfer(from, to, amount = 1) {
    clearSource();
    quiet();
    if (from === to) return;
    const state = ember.state;
    const t = state.guests;
    const after = amount === 2 ? adjust(state, to, 2) : shift(state, from, to);
    if (after === state) {
      const empty = from === t ? 'My tray is empty.' : 'That plate is empty.';
      if (!state.dishes[from]) text(empty);
      else if (state.dishes[from] < amount) text('Only one puff left on my tray.');
      else text(to === t ? 'My tray is full.' : pack.full);
      return;
    }
    ember.dismiss();
    const plates = guestPlates(after);
    replaceBatch(after, group(plates) + ' on plates', to === t ? from : to,
      from !== t && to !== t ? from : undefined);
    audio.playSound(340, 690, .23);
  }
  ember.dish.addEventListener('click', e => {
    if (!e.detail && ember.state) place(ember.dish);
  });
  function ringPuzzle() {
    if (!ember.state) return;
    interrupt();
    ember.dismiss();
    const {bites} = served.next;
    const plates = guestPlates(ember.state);
    const result = checkGuests(ember.state, bites);
    stage.show({plates, bites, focus: null, result});
    const spare = result === 'served' && ember.state.dishes.at(-1);
    bellReply(result, plates, bites, false, spare ? ' ' + pack.spare : '');
  }
  function tie() {
    const value = composing ? {part: draft.slice(0, 3), repeats: 2} : order();
    const wrong = composing ? draft.indexOf(null) : firstTangle(draft, value);
    const result = wrong >= 0 ? 'tangle' : composing ? 'song' : 'tied';
    if (wrong < 0) remember(value);
    const words = wrong < 0 ? pack[result] : 'Bar ' + (wrong + 1) + '. ' + (draft[wrong] ? pack.tangle : pack.empty);
    text(words, result);
    play(draft, result, wrong);
  }
  function leaveExample() {
    example = null;
    render();
    help.focus({preventScroll: true});
  }
  let moved;
  function swap() {
    moved = !moved;
    text(pack.lesson[Number(moved)]);
    if (kitchen) {
      const plates = moved ? [1, 1] : [2, 0];
      showRow(plates);
      stage.show({plates, example, bites: 1, focus: moved ? 1 : 0, from: moved ? 0 : 1, result: null});
      audio.playSound(moved ? 620 : 390);
    } else {
      directions.textContent = moved ? 'Look or listen. Swap again to bring back the repeat.' :
        'Watch or listen. Swap the last two bars.';
      const line = moved ? ['blue', 'gold', 'gold', 'blue'] : ['blue', 'gold', 'blue', 'gold'];
      showRow(line);
      play(line, null);
    }
  }
  targets.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && (!kitchen || !e.detail)) place(b);
  });
  go.addEventListener('click', () => {
    if (!stage || ember.state || welcome() && tableServed && !example) return;
    quiet();
    release();
    clearSource();
    if (teaching()) swap();
    else if (replay()) {
      if (kitchen) leaveExample();
      else play(repeatPart(last()), 'song');
    } else if (kitchen) ring();
    else tie();
  });
  help.addEventListener('click', () => {
    if (ember.state) {
      release();
      quiet();
      return ember.practice();
    }
    if (example) return leaveExample();
    example = 'help';
    moved = false;
    render();
    audio.playSound(480);
  });
  memory.addEventListener('click', () => {
    if (!last() || welcome() || example || ember.state) return;
    example = 'saved';
    render();
    help.focus({preventScroll: true});
  });
  compare.addEventListener('click', () => {
    if (!stage || !kitchen || !replay() || compare.hidden) return;
    example = example === 'saved' ? 'what-if' : 'saved';
    render();
    audio.playSound(430, example === 'what-if' ? 860 : 645, .27);
  });
  together.addEventListener('click', () => {
    if (!stage || !welcome() || example || tableServed) return;
    quiet();
    release();
    clearSource();
    const {guests, bites} = order();
    draft = Array(guests).fill(bites);
    showRow(draft);
    stage.show({plates: draft, bites, focus: null, result: null});
    text(words(pack.welcome.helped, {guests, bites}), '', draft);
    audio.playSound(520, 700);
  });
  next.addEventListener('click', () => {
    if (!stage || example) return;
    if (welcome()) {
      if (!tableServed) return;
      if (round.story.tables >= 6) {
        const done = afterSupper;
        close();
        done();
        return;
      }
      index = round.story.tables;
      fresh();
      render();
      go.focus({preventScroll: true});
      return;
    }
    index = (index + 1) % (kitchen ? pack.orders.length : pack.cases.length);
    composing = false;
    fresh();
    render();
    audio.playSound(380, 550);
  });
  tune.addEventListener('click', () => {
    composing = !composing;
    fresh();
    render();
    audio.playSound(520, 700);
  });
  hear.addEventListener('click', () => {
    const state = Array.from(targets.children, b => b.getAttribute('aria-label')).join('. ');
    const answer = kitchen ? reply.textContent.replace('×', 'times').replaceAll('=', 'equals').replaceAll('+', 'plus') : reply.textContent;
    const instruction = directions.textContent;
    const heading = kitchen && !example && !locked() && reply.dataset.result !== 'served' ? '' : title.textContent;
    audio.speak([heading, instruction, state, ...(ember.state ? [ember.hear()] : []), answer]
      .filter(Boolean).map(s => s.replace(/[.]$/, '')).join('. '));
  });

  function clear() {
    bowStrip.close();
    interrupt();
    discard();
    audio.stopNotes();
    stage?.destroy();
    stage = null;
    picture.replaceChildren();
    faces.replaceChildren();
    view.hidden = true;
    window.speechSynthesis?.removeEventListener('voiceschanged', updateVoice);
  }
  function close() {
    if (!dialog.open) return;
    clear();
    dialog.close();
  }
  byId('counter-close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (stage && example) leaveExample();
    else close();
  });
  async function open(id, onSupper) {
    if (dialog.open) return;
    const request = ++visit;
    kitchen = id === 'cafe';
    afterSupper = kitchen && typeof onSupper === 'function' ? onSupper : null;
    tableServed = false;
    gathering.hidden = true;
    dialog.classList.remove('practice');
    faces.hidden = true;
    together.hidden = true;
    go.disabled = false;
    const away = byId('counter-away');
    away.textContent = '';
    sample.replaceChildren();
    sample.removeAttribute('aria-label');
    model.hidden = true;
    dialog.dataset.mode = kitchen ? 'supper' : 'ribbons';
    title.textContent = kitchen ? 'Willowbank café' : 'Bramble’s gate';
    byId('counter-close').setAttribute('aria-label', kitchen ? 'Back to Willowbank' : 'Back to Bramble’s gate');
    hear.hidden = true;
    dialog.showModal();
    audio.playSound(380);
    try {
      const [data, module] = kitchen
        ? (supper ??= await firstLoad ?? await loadCounter(true))
        : await loadCounter(false);
      if (!dialog.open || request !== visit) return;
      const canvas = document.createElement('canvas');
      picture.append(canvas);
      stage = kitchen ? module.createSupperScene(canvas, valley.colours[round.day?.lantern]) : module.createRibbonScene(canvas);
      pack = data;
      index = welcome() ? Math.min(round.story?.tables ?? 0, 5) : 0;
      composing = false;
      fresh();
      render();
      view.hidden = false;
      updateVoice();
      window.speechSynthesis?.addEventListener('voiceschanged', updateVoice);
      (welcome() && tableServed ? next : tray.firstElementChild).focus({preventScroll: true});
      dialog.scrollTop = 0;
    } catch {
      if (!dialog.open || request !== visit) return;
      clear();
      away.textContent = 'The neighbours are out. Try again soon.';
    }
  }
  return {open, close};
}
