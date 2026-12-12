import {address, atWindow, exampleFor, gifts, levels, samePicture, signs} from './quay-core.mjs';

const byId = id => document.getElementById(id);
const focus = button => button.focus({preventScroll: true});
const capital = text => text[0].toUpperCase() + text.slice(1);
const windowName = ({level, sign}) => capital(level) + ' the ' + sign;
const directions = ({across, from, level}) => !across ? windowName({sign: from, level}) :
  'One ' + (across > 0 ? 'right' : 'left') + ' of the ' + from + ', then ' + (level === 'above' ? 'up' : 'down');

export function attachQuay(round, farms, refresh, audio) {
  const dialog = byId('quay'), title = byId('quay-title'), hear = byId('quay-hear');
  const help = byId('quay-help'), free = byId('quay-free'), kept = byId('quay-kept'), next = byId('quay-next');
  const pictures = byId('quay-gifts'), label = byId('quay-address'), reply = byId('quay-feedback');
  const handle = byId('quay-card'), windows = byId('quay-windows'), board = byId('quay-stage');
  const layout = byId('quay-layout');
  let stage, art, pack, request, own, overlay, practice, index, grip, hover;
  let visit = 0;
  const current = () => overlay === 'help' ? practice : own || request;
  const looking = () => overlay === 'kept';
  const playingFree = () => !overlay && !!own;

  function buildControls() {
    for (const level of levels) for (const sign of signs) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sign = sign;
      button.dataset.level = level;
      button.style.left = art.houseX(sign) / 10.8 + '%';
      button.style.top = art.windowY(level) / 8 + '%';
      button.setAttribute('aria-label', windowName({level, sign}));
      button.addEventListener('click', () => { if (!grip) ring(sign, level); });
      windows.append(button);
    }
    for (const gift of gifts) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.gift = gift;
      button.setAttribute('aria-label', 'Make ' + pack.gifts[gift]);
      button.append(art.token(gift));
      button.addEventListener('click', () => {
        if (!playingFree()) return;
        startAction();
        own = {gift};
        show();
        audio.playSound(355, 560);
      });
      pictures.append(button);
    }
  }

  function describe(card, gift, arrival) {
    const guiding = overlay === 'help';
    title.textContent = looking() ? windowName(round.quay) : playingFree() ? 'Pick a window' :
      (guiding ? 'Practice · ' : '') + directions(card);
    layout.textContent = capital(pack.gifts[gift]) + '. ' + title.textContent + '. ' + pack.layout + ' ' +
      (looking() ? '' : 'Tap a window or pull the card from the boat.');
    label.hidden = pictures.hidden = true;
    if (playingFree()) {
      pictures.hidden = false;
      for (const button of pictures.children) {
        button.setAttribute('aria-pressed', String(gift === button.dataset.gift));
      }
    } else {
      label.hidden = false;
      const {from, across, level} = card;
      label.replaceChildren(art.token(gift), art.token(from, true));
      if (across) label.append(across > 0 ? '→' : '←');
      label.append(level === 'above' ? '↑' : '↓');
    }
    reply.dataset.outcome = arrival?.result || '';
    if (looking()) {
      reply.textContent = capital(pack.gifts[gift]) + ' on the sill.';
    } else if (arrival) {
      const line = pack.lines[arrival.result === 'gift' ? gift : arrival.result];
      reply.textContent = windowName(arrival) + '. ' + (arrival.result === 'pigeon' ?
        line.replace('{sign}', card.from) : line);
    } else if (guiding) {
      const dest = address(card);
      reply.textContent = 'From the ' + card.from + ' to the ' + dest.sign + '. ' + windowName(dest) + '.';
    } else reply.textContent = !round.quay && !own && !index ? 'Pull the card.' : '';
  }

  function show(animate = true) {
    const replay = looking(), sheet = current();
    const card = replay ? {...round.quay, from: round.quay.sign, across: 0} : sheet.card;
    const gift = replay ? round.quay.gift : sheet.gift;
    const arrival = replay ? {...round.quay, result: 'gift'} : sheet.arrival;
    describe(card, gift, arrival);
    board.classList.remove('choosing');
    windows.hidden = handle.hidden = replay;
    free.hidden = !!overlay;
    free.textContent = own ? 'Requests' : 'My card';
    free.setAttribute('aria-pressed', String(!!own));
    help.hidden = replay;
    help.textContent = overlay === 'help' ? 'Back' : 'Help';
    help.setAttribute('aria-expanded', String(overlay === 'help'));
    next.hidden = !!overlay || !!own;
    kept.hidden = !round.quay || overlay === 'help';
    kept.textContent = replay ? 'Back' : 'Last picture';
    stage.show({gift, fromSign: card?.from, reply: arrival, example: overlay === 'help' ? card : null,
      last: overlay ? null : round.quay}, animate);
  }

  function ring(sign, level) {
    if (!stage || looking()) return;
    startAction();
    const sheet = current(), gift = sheet.gift;
    const picture = {sign, level, gift};
    const result = playingFree() ? 'gift' : atWindow(address(sheet.card), sign, level);
    if (!result) return;
    sheet.arrival = {sign, level, result};
    if (result === 'gift' && !overlay && !samePicture(picture, round.quay)) {
      round.quay = picture;
      farms.changed();
      refresh();
    }
    show();
    const bell = [523.25, 659.25, 784][signs.indexOf(sign)] * (level === 'above' ? 1.5 : 1);
    audio.playSound(bell, bell, .48);
    audio.playSound(bell * 2.01, bell * 2, .27);
    if (result !== 'gift') audio.playSound(315, result === 'washing' ? 130 : 525, .39);
  }

  // Keep the captured pointer on the card. Hit-test the actual window
  // buttons on release too, so a fast throw rings the last window seen.
  function target(e) {
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    return hit?.parentElement === windows ? hit : null;
  }
  function drag(e) {
    if (!grip || e.pointerId !== grip.id) return;
    if (!grip.moved && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 4) return;
    grip.moved = true;
    const box = board.getBoundingClientRect();
    const button = target(e);
    if (hover !== button) {
      hover?.classList.remove('landing');
      hover = button;
      hover?.classList.add('landing');
    }
    stage.pull({x: 1080 * (e.clientX - box.left) / box.width, y: 800 * (e.clientY - box.top) / box.height});
  }
  function release(restore) {
    if (!grip) return;
    const {id} = grip;
    grip = null;
    hover?.classList.remove('landing');
    hover = null;
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    if (restore && stage) show(false);
  }
  function pick() {
    if (!stage || looking()) return;
    board.classList.add('choosing');
    reply.textContent = 'Tap a window.';
    focus(windows.firstElementChild);
  }
  handle.addEventListener('pointerdown', e => {
    if (!stage || grip || !e.isPrimary || e.button !== 0 || looking()) return;
    e.preventDefault();
    audio.stopHearing();
    handle.setPointerCapture(e.pointerId);
    grip = {id: e.pointerId, x: e.clientX, y: e.clientY};
  });
  handle.addEventListener('pointermove', drag);
  handle.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    const button = target(e);
    const moved = grip.moved || Math.hypot(e.clientX - grip.x, e.clientY - grip.y) >= 4;
    release(!button);
    if (button) ring(button.dataset.sign, button.dataset.level);
    else if (!moved) pick();
  });
  handle.addEventListener('click', e => { if (!e.detail) pick(); });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    handle.addEventListener(type, e => { if (grip?.id === e.pointerId) release(true); });
  }
  window.addEventListener('blur', () => release(true));
  window.addEventListener('resize', () => release(true));

  function startAction() {
    audio.stopHearing();
    release(false);
  }
  function requestAt(n) {
    index = n;
    const card = pack.requests[n];
    request = {gift: card.gift, card};
  }
  function toggle(view) {
    startAction();
    overlay = overlay === view ? null : view;
    if (overlay === 'help') {
      const card = exampleFor(pack.examples, request.card);
      practice = {gift: card.gift, card};
    }
    show();
    focus(view === 'help' ? help : kept);
    audio.playSound(overlay ? 490 : 380);
  }
  help.addEventListener('click', () => toggle('help'));
  kept.addEventListener('click', () => toggle('kept'));
  next.addEventListener('click', () => {
    startAction();
    requestAt((index + 1) % pack.requests.length);
    show();
    audio.playSound(340, 480);
    focus(handle);
  });
  function toggleFree() {
    startAction();
    own = own ? null : {gift: request.gift};
    show();
    focus(free);
    audio.playSound(410);
  }
  free.addEventListener('click', toggleFree);

  const voice = () => { hear.hidden = !audio.localVoice(); };
  hear.addEventListener('click', () => {
    const feedback = reply.dataset.outcome ? reply.textContent : '';
    audio.speak(layout.textContent + ' ' + feedback);
  });
  function cleanUp() {
    release(false);
    audio.stopHearing();
    audio.stopNotes();
    stage?.destroy();
    stage = null;
    windows.replaceChildren();
    pictures.replaceChildren();
    label.replaceChildren();
    byId('quay-picture').replaceChildren();
    byId('quay-play').hidden = true;
    window.speechSynthesis?.removeEventListener('voiceschanged', voice);
  }
  function close() {
    if (!dialog.open) return;
    cleanUp();
    dialog.close();
  }
  byId('quay-close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (grip) release(true);
    else if (stage && overlay) toggle(overlay);
    else if (stage && own) toggleFree();
    else close();
  });

  async function open() {
    if (dialog.open) return;
    const currentVisit = ++visit;
    title.textContent = 'Les Saules';
    byId('quay-away').textContent = '';
    hear.hidden = true;
    dialog.showModal();
    audio.playSound(395);
    try {
      if (!pack) {
        const res = await fetch(new URL('./content/bell-boat.json', import.meta.url));
        if (!res.ok) throw new Error('Missing cards');
        const data = await res.json();
        if (currentVisit !== visit || !dialog.open) return;
        pack = data;
      }
      art = await import('./quay-scene.mjs');
      if (currentVisit !== visit || !dialog.open) return;
      const canvas = document.createElement('canvas');
      byId('quay-picture').append(canvas);
      stage = art.createQuayScene(canvas, handle);
      overlay = own = null;
      requestAt(0);
      buildControls();
      byId('quay-play').hidden = false;
      show(false);
      voice();
      window.speechSynthesis?.addEventListener('voiceschanged', voice);
      dialog.scrollTop = 0;
      focus(handle);
    } catch {
      if (currentVisit !== visit || !dialog.open) return;
      cleanUp();
      byId('quay-away').textContent = 'The boat is out. Try again later.';
    }
  }
  return {open, close};
}
