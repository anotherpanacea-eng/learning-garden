import {scoop, serve} from './supper-core.mjs';
import {colours, repeatPart, firstTangle} from './ribbon-core.mjs';

const byId = id => document.getElementById(id);
const pitches = {red: 392, blue: 523.25, gold: 659.25};
const puff = '<svg aria-hidden="true" viewBox="-36 -32 72 64" stroke="#69382b"><path fill="#ffb641" stroke-width="4" d="M-31 0C-31 -31 31 -31 31 0C31 31 -31 31 -31 0Z"/><path fill="#fff8dc" stroke-width="3" d="M-28 -3Q-34 -17 -15 -19C-12 -34 12 -34 15 -19Q33 -18 28 -3Q21 5 10 0Q0 9 -10 0Q-21 5 -28 -3Z"/></svg>';
const bell = '<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#54351e" stroke-width="1.6" stroke-linejoin="round"><circle cx="16" cy="5" r="3" fill="#ffcd52"/><circle cx="16" cy="25" r="4" fill="#fff0a2"/><path d="M4 24C11 19 3 6 16 6S21 19 28 24Z" fill="#ffca52"/><path d="M11 16Q11 10 16 9" fill="none" stroke="#fffaca"/><path d="M5 22H27L29 25H3Z" fill="#ffad36"/></svg>';
const ribbon = colour => '<i aria-hidden="true" class="silk ' + (colour || 'bare') + '"></i>';
const notes = part => part.map(c => c || 'empty').join(', ');
const group = line => line.join(' + ') + ' = ' + line.reduce((sum, n) => sum + n, 0);
const onePuff = n => n + (n === 1 ? ' puff' : ' puffs');
const dishes = n => n + (n === 1 ? ' plate' : ' plates');

// Click selects the tool. A drag makes one change on release over a target.
// A lost grip leaves the dishes and ribbons exactly where they were.
function useTools(tray, targets, select, apply) {
  let drag;
  const targetAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#counter-spots button');
  function release() {
    if (!drag) return;
    const {source, id, ghost} = drag;
    drag = undefined;
    ghost?.remove();
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
    for (const target of targets.children) target.classList.remove('landing');
  }
  tray.addEventListener('pointerdown', e => {
    const source = e.target.closest('button');
    if (drag || !source || !e.isPrimary || e.button !== 0) return;
    source.setPointerCapture(e.pointerId);
    drag = {source, id: e.pointerId, x: e.clientX, y: e.clientY};
  });
  tray.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      const ghost = document.createElement('span');
      ghost.className = 'counter-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.innerHTML = drag.source.innerHTML;
      tray.append(ghost);
      drag.ghost = ghost;
    }
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    const under = targetAt(e);
    for (const target of targets.children) target.classList.toggle('landing', target === under);
  });
  tray.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const {source, ghost} = drag;
    const target = targetAt(e);
    const tap = !ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7;
    release();
    if (tap || target) select(source.dataset.tool);
    if (target && !tap) apply(target);
  });
  for (const type of ['lostpointercapture', 'pointercancel']) {
    tray.addEventListener(type, e => { if (drag?.id === e.pointerId) release(); });
  }
  tray.addEventListener('click', e => {
    const item = e.target.closest('button');
    if (e.detail === 0 && item) select(item.dataset.tool);
  });
  window.addEventListener('blur', release);
  return release;
}

export function attachCounter(round, farms, refresh, audio) {
  const dialog = byId('counter'), view = byId('counter-play'), title = byId('counter-title');
  const tray = byId('counter-tools'), targets = byId('counter-spots'), sample = byId('order-sample');
  const picture = byId('counter-picture'), reply = byId('counter-reply'), hear = byId('counter-hear');
  const help = byId('counter-help'), next = byId('counter-next'), go = byId('counter-go');
  const tune = byId('counter-tune'), memory = byId('counter-memory');
  let visit = 0, stage, pack, kitchen, index, draft, tool, composing, example, timer;
  const release = useTools(tray, targets, choose, place);
  const last = () => kitchen ? round.supper : round.ribbons;
  const order = () => kitchen ? pack.orders[index] : pack.cases[index];
  const teaching = () => example === 'help';
  const replay = () => example === 'saved';
  function updateVoice() {
    hear.hidden = !audio.localVoice();
  }
  function quiet() {
    clearTimeout(timer);
    audio.stopHearing();
    for (const button of targets.children) button.classList.remove('playing');
  }
  function text(words = '', state = '') {
    reply.dataset.result = state;
    reply.textContent = words;
  }
  function remember(value) {
    if (kitchen) {
      if (round.supper?.guests === value.guests && round.supper.bites === value.bites) return;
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
    memory.hidden = Boolean(example || !saved);
    if (memory.hidden) return;
    memory.textContent = kitchen ? saved.guests + ' × ' + saved.bites : 'Replay';
    memory.setAttribute('aria-label', kitchen ? 'Last table, ' + dishes(saved.guests) + ' of ' + saved.bites : 'Replay saved ribbons');
  }

  function fresh() {
    example = null;
    const current = order();
    draft = kitchen ? Array(current.guests).fill(0) : composing ? Array(6).fill(null) : [...current.row];
    tool = kitchen ? '1' : 'red';
  }
  function drawTools() {
    tray.hidden = Boolean(example);
    tray.replaceChildren();
    if (example) return;
    tray.setAttribute('aria-label', kitchen ? 'Choose a scoop, then a plate' : 'Choose a ribbon, then a bar');
    const tools = kitchen ? [['1', 'Scoop one', puff], ['2', 'Scoop two', puff + puff], ['-1', 'Take one back', '−']]
      : colours.map(c => [c, c + ' ribbon', ribbon(c)]);
    for (const [value, name, icon] of tools) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.tool = value;
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-pressed', String(value === tool));
      b.innerHTML = icon;
      tray.append(b);
    }
  }
  function choose(value) {
    if (!stage || example) return;
    quiet();
    tool = value;
    for (const b of tray.children) b.setAttribute('aria-pressed', String(tool === b.dataset.tool));
    audio.playSound(kitchen ? value === '-1' ? 300 : 460 + 70 * Number(value) : pitches[value]);
  }
  function ribbonFrame(index, result, colour) {
    const bar = index == null ? null : targets.children[index];
    const at = bar ? (bar.offsetLeft + bar.offsetWidth / 2) / targets.offsetWidth : null;
    stage.show({at, result, colour});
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
      b.disabled = Boolean(example);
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
    showMemory();
    drawTools();
    text();
    next.hidden = Boolean(example);
    tune.hidden = kitchen || Boolean(example);
    tune.textContent = composing ? 'Puzzle' : 'My tune';
    help.setAttribute('aria-expanded', String(teaching()));
    help.textContent = example ? 'Back' : 'Help';
    dialog.dataset.mode = kitchen ? 'supper' : 'ribbons';
    hear.setAttribute('aria-label', kitchen ? 'Hear the order' : 'Hear the pattern');
    sample.replaceChildren();
    if (kitchen) {
      const {bites, guests} = teaching() ? {guests: 2, bites: 1} : replay() ? last() : order();
      const plates = teaching() ? [2, 0] : replay() ? Array(guests).fill(bites) : draft;
      title.textContent = bites === 1 ? '1 puff each' : bites + ' ' + pack.ask;
      sample.innerHTML = puff.repeat(bites);
      sample.setAttribute('aria-label', dishes(guests) + ', ' + onePuff(bites) + ' each');
      targets.setAttribute('aria-label', 'Place puffs on ' + dishes(guests));
      if (example) go.textContent = teaching() ? 'Move one' : 'Done';
      else go.innerHTML = bell + 'Ring';
      stage.show({plates, bites, focus: null, result: null});
      showRow(plates);
      const display = plates.some(Boolean) ? group(plates) : 'Tap a plate.';
      text(teaching() ? pack.lesson[0] : display);
    } else {
      const puzzle = teaching() ? {part: ['blue', 'gold'], repeats: 2} : replay() ? last() : order();
      const row = example ? repeatPart(puzzle) : draft;
      const part = !example && composing ? row.slice(0, 3) : puzzle.part;
      title.textContent = teaching() ? 'Find the part' : replay() ? 'On the gate' : composing ? 'Make a tune' : pack.ask;
      sample.innerHTML = part.map(ribbon).join('');
      sample.setAttribute('aria-label', 'Repeat ' + notes(part));
      targets.setAttribute('aria-label', 'Gate ribbons, left to right');
      go.textContent = teaching() ? 'Swap' : 'Play';
      showRow(row);
      ribbonFrame(null, null, null);
      if (teaching()) text(pack.lesson[0]);
      if (!example) text(composing ? 'Pick three ribbons.' : 'Choose, then tie.');
      if (replay()) play(row, 'song');
    }
  }

  function place(target) {
    if (!stage || example) return;
    quiet();
    const i = Number(target.dataset.index);
    if (kitchen) {
      const plates = scoop(draft, i, Number(tool));
      if (plates === draft) {
        text(tool === '-1' ? 'That plate is empty.' : pack.full);
        audio.playSound(290, 180);
        return;
      }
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
        sample.innerHTML = part.map(ribbon).join('');
        sample.setAttribute('aria-label', 'Repeat ' + notes(part));
      }
      showRow(draft);
      text('Bar ' + (i + 1) + ' · ' + tool);
      ribbonFrame(i, null, tool);
      audio.playSound(pitches[tool]);
    }
  }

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
      if (colour) audio.playSound(pitches[colour], pitches[colour], .24);
      else audio.playSound(245, 95);
      if (!end) timer = setTimeout(() => note(i + 1), 260);
      else timer = setTimeout(() => b.classList.remove('playing'), 320);
    }
    note(0);
  }
  function ring() {
    const {bites, guests} = order();
    const result = serve(draft, bites);
    if (result === 'served') remember({guests, bites});
    stage.show({plates: draft, bites, focus: null, result});
    text(pack[result] + '  ' + group(draft), result);
    audio.playSound(result === 'served' ? 830 : 380, result === 'served' ? 990 : 140, .35);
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
      stage.show({plates, bites: 1, focus: moved ? 1 : 0, result: null});
      audio.playSound(moved ? 620 : 390);
    } else {
      const line = moved ? ['blue', 'gold', 'gold', 'blue'] : ['blue', 'gold', 'blue', 'gold'];
      showRow(line);
      play(line, null);
    }
  }
  targets.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) place(b);
  });
  go.addEventListener('click', () => {
    if (!stage) return;
    quiet();
    release();
    if (teaching()) swap();
    else if (replay()) {
      if (kitchen) leaveExample();
      else play(repeatPart(last()), 'song');
    } else if (kitchen) ring();
    else tie();
  });
  help.addEventListener('click', () => {
    if (example) return leaveExample();
    example = 'help';
    moved = false;
    render();
    audio.playSound(480);
  });
  memory.addEventListener('click', () => {
    if (!last()) return;
    example = 'saved';
    render();
    help.focus({preventScroll: true});
  });
  next.addEventListener('click', () => {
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
    audio.speak([title.textContent, sample.getAttribute('aria-label'), state, reply.textContent].join('. '));
  });

  function clear() {
    quiet();
    release();
    audio.stopNotes();
    stage?.destroy();
    stage = null;
    picture.replaceChildren();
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
  async function open(id) {
    if (dialog.open) return;
    const request = ++visit;
    kitchen = id === 'cafe';
    const away = byId('counter-away');
    away.textContent = '';
    sample.replaceChildren();
    sample.removeAttribute('aria-label');
    title.textContent = kitchen ? 'Willowbank café' : 'Bramble’s gate';
    byId('counter-close').setAttribute('aria-label', kitchen ? 'Back to Willowbank' : 'Back to Bramble’s gate');
    hear.hidden = true;
    dialog.showModal();
    audio.playSound(380);
    try {
      const path = kitchen ? './content/supper.json' : './content/ribbons.json';
      const [response, module] = await Promise.all([fetch(new URL(path, import.meta.url)),
        kitchen ? import('./supper-scene.mjs') : import('./ribbon-scene.mjs')]);
      if (!response.ok) throw new Error('No pack');
      const data = await response.json();
      if (!dialog.open || request !== visit) return;
      const canvas = document.createElement('canvas');
      picture.append(canvas);
      stage = kitchen ? module.createSupperScene(canvas) : module.createRibbonScene(canvas);
      pack = data;
      index = 0;
      composing = false;
      fresh();
      render();
      view.hidden = false;
      updateVoice();
      window.speechSynthesis?.addEventListener('voiceschanged', updateVoice);
      tray.firstElementChild.focus({preventScroll: true});
      dialog.scrollTop = 0;
    } catch {
      if (!dialog.open || request !== visit) return;
      clear();
      away.textContent = 'The neighbours are out. Try again soon.';
    }
  }
  return {open, close};
}
