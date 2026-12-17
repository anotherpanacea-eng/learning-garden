import {address, atWindow, exampleFor, gifts, levels, samePicture, signs} from './quay-core.mjs';

const byId = id => document.getElementById(id);
const focus = button => button.focus({preventScroll: true});
const capital = text => text[0].toUpperCase() + text.slice(1);
const windowName = ({level, sign}) => capital(level) + ' the ' + sign;
const directions = ({across, from, level}) => !across ? windowName({sign: from, level}) :
  'One ' + (across > 0 ? 'right' : 'left') + ' of the ' + from + ', then ' + (level === 'above' ? 'up' : 'down');

export function ringBell(audio, {sign, level}) {
  const bell = [523.25, 659.25, 784][signs.indexOf(sign)] * (level === 'above' ? 1.5 : 1);
  audio.playSound(bell, bell, .48);
  audio.playSound(bell * 2.01, bell * 2, .27);
}

export function attachQuay(round, farms, refresh, audio) {
  const dialog = byId('quay'), title = byId('quay-title'), hear = byId('quay-hear');
  const help = byId('quay-help'), free = byId('quay-free'), kept = byId('quay-kept'), next = byId('quay-next');
  const pictures = byId('quay-gifts'), label = byId('quay-address'), reply = byId('quay-feedback');
  const handle = byId('quay-card'), windows = byId('quay-windows'), board = byId('quay-stage');
  const layout = byId('quay-layout'), keepsake = byId('quay-kept-address');
  let stage, art, pack, request, own, overlay, practice, index, grip, hover, pressed;
  const pullLayer = document.createElement('canvas');
  pullLayer.id = 'quay-pull';
  pullLayer.hidden = true;
  pullLayer.setAttribute('aria-hidden', 'true');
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
      (looking() ? '' : playingFree() ? 'Tap a window or pull the card from the boat.' :
        'Tap a window. You can pick up the same card from the boat or the printed address.');
    label.hidden = pictures.hidden = keepsake.hidden = true;
    if (playingFree()) {
      pictures.hidden = false;
      for (const button of pictures.children) {
        button.setAttribute('aria-pressed', String(gift === button.dataset.gift));
      }
    } else {
      const slip = looking() ? keepsake : label;
      slip.hidden = false;
      const {from, across, level} = card;
      slip.replaceChildren(art.token(gift), art.token(from, true));
      if (across) slip.append(across > 0 ? '→' : '←');
      slip.append(level === 'above' ? '↑' : '↓');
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
    } else if (playingFree() || card.across) {
      reply.textContent = 'Tap a window or drag the card there.';
    } else {
      reply.textContent = 'Tap the window ' + card.level + ' the ' + card.from + ' or drag the card there.';
    }
  }

  function show(animate = true, drop = null) {
    pressed = null;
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
    stage.show({gift, drop, fromSign: card?.from, reply: arrival, example: overlay === 'help' ? card : null,
      last: overlay ? null : round.quay}, animate);
  }

  function ring(sign, level, drop) {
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
    show(true, drop);
    ringBell(audio, picture);
    if (result !== 'gift') audio.playSound(315, result === 'washing' ? 130 : 525, .39);
  }

  // Both pictures lift the same card. Follow the original finger, even
  // with a resting thumb elsewhere. The printed address stays readable.
  function held(e) {
    if (grip?.id !== e.pointerId || !aligned()) return false;
    grip.moved ||= Math.hypot(e.clientX - grip.x, e.clientY - grip.y) >= 7;
    return true;
  }
  function aligned() {
    if (!grip) return false;
    const box = board.getBoundingClientRect();
    if (['x', 'y', 'width', 'height'].every(k => grip.box[k] === box[k])) return true;
    release(true);
    return false;
  }
  function point(e) {
    const box = grip.box;
    return {x: 1080 * (e.clientX - box.left) / box.width, y: 800 * (e.clientY - box.top) / box.height};
  }
  function target(e) {
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    return hit?.parentElement === windows ? hit : null;
  }
  function drag(e) {
    if (!held(e) || !grip.moved) return;
    const button = target(e);
    if (hover !== button) {
      hover?.classList.remove('landing');
      hover = button;
      hover?.classList.add('landing');
    }
    stage.pull(point(e));
  }
  function release(restore) {
    if (!grip) return;
    const {id, tool, moved} = grip;
    grip = null;
    hover?.classList.remove('landing');
    hover = null;
    if (tool.hasPointerCapture(id)) tool.releasePointerCapture(id);
    if (restore && stage && moved) show(false);
  }
  function pick() {
    if (grip || !stage || looking()) return;
    board.classList.add('choosing');
    if (!reply.dataset.outcome && !overlay) reply.textContent = 'Tap a window.';
    focus(windows.firstElementChild);
  }
  function land(e) {
    if (!held(e)) return;
    const {moved} = grip;
    // A fast release may be at a different window from the last move.
    const button = moved && target(e);
    const drop = button && point(e);
    release(!button);
    if (button) ring(button.dataset.sign, button.dataset.level, drop);
    else if (!moved) pick();
  }

  // Capture a competing press on the dialog itself so that a late
  // mouse-up or finger lift cannot ring a window after a missed drag.
  for (const type of ['pointerdown', 'click', 'keydown']) {
    dialog.addEventListener(type, e => {
      if (!grip || e.key === 'Escape' || e.key === 'Tab' || !e.target.closest('#quay-play')) return;
      if (type === 'pointerdown') dialog.setPointerCapture(e.pointerId);
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }
  // Closing practice or changing an address can put a real delivery
  // under a finger that is still down. Only a press on this page counts.
  dialog.addEventListener('pointerdown', e => {
    if (!grip && e.button === 0) pressed = e.target.closest('#quay-play button');
  }, true);
  dialog.addEventListener('click', e => {
    const control = e.target.closest('#quay-play button');
    if (e.detail && control && control !== pressed) {
      e.preventDefault();
      e.stopPropagation();
    }
    pressed = null;
  }, true);
  // Native Space activates on release. Enter repeats can otherwise follow
  // focus from picking the picture to ringing the first window.
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
  });
  for (const tool of [handle, label]) {
    tool.addEventListener('pointerdown', e => {
      if (!stage || grip || e.button !== 0 || looking()) return;
      e.preventDefault();
      audio.stopHearing();
      tool.setPointerCapture(e.pointerId);
      grip = {id: e.pointerId, tool, x: e.clientX, y: e.clientY, box: board.getBoundingClientRect()};
    });
    tool.addEventListener('pointermove', drag);
    tool.addEventListener('pointerup', land);
    tool.addEventListener('click', e => { if (!e.detail) pick(); });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      tool.addEventListener(type, e => { if (grip?.id === e.pointerId) release(true); });
    }
  }
  function cancelPress() {
    pressed = null;
    release(true);
  }
  window.addEventListener('blur', cancelPress);
  window.addEventListener('resize', aligned);
  dialog.addEventListener('scroll', aligned);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelPress(); });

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
    const feedback = reply.dataset.outcome || overlay === 'help' ? reply.textContent : '';
    audio.speak(layout.textContent + ' ' + feedback);
  });
  function cleanUp() {
    pressed = null;
    release(false);
    audio.stopHearing();
    audio.stopNotes();
    stage?.destroy();
    stage = null;
    pullLayer.remove();
    windows.replaceChildren();
    pictures.replaceChildren();
    label.replaceChildren();
    keepsake.replaceChildren();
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
  function back() {
    if (grip) release(true);
    else if (stage && overlay) toggle(overlay);
    else if (stage && own) toggleFree();
    else close();
  }
  // Escape is a local undo while holding a card. Repeated native dialog
  // cancellations can become non-cancelable, closing the entire quay.
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !(grip || overlay || own)) return;
    e.preventDefault();
    back();
  });
  dialog.addEventListener('cancel', e => {
    if (!e.cancelable) return cleanUp();
    e.preventDefault();
    back();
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
      dialog.append(pullLayer);
      stage = art.createQuayScene(canvas, handle, pullLayer);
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
