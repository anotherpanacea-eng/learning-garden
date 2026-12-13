import {attachGlass} from './glass.mjs';

// Centres and lengths in the original 2769 × 2160 print, PH8646.
const upper = {id: 'high', x: 595, y: 145, side: 201, clue: 'By the roof', detail: 'A person behind an iron railing.'};
const lower = {id: 'low', x: 878, y: 645, side: 217, clue: 'By the sign', detail: 'A person leaning out above the hotel sign.'};

export function attachWindows(audio) {
  const dialog = document.getElementById('paris-windows');
  const el = id => document.getElementById('window-' + id);
  const frame = el('frame');
  let glass, pressed;
  const say = words => { el('reply').textContent = words; };
  const opened = spot => el(spot.id).getAttribute('aria-expanded') === 'true';

  function reset() {
    audio.stopNotes();
    for (const spot of [upper, lower]) {
      el(spot.id).setAttribute('aria-expanded', 'false');
      el(spot.id).setAttribute('aria-label', spot.clue + '. Open the shutters.');
    }
    glass.aim(.5, .5);
    glass.show(false);
    say('Find two people. Tap a window.');
    el('help').textContent = 'Open a shutter for a closer look.';
  }

  function show(spot) {
    const other = spot === upper ? lower : upper;
    const button = el(spot.id);
    glass.aim(spot.x / 2769, spot.y / 2160);
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', spot.clue + '. ' + spot.detail + ' See it in the photo.');
    audio.stopNotes();
    const note = spot === upper ? 784 : 523;
    audio.playSound(note * .75, note, .43, 'pluck');
    if (opened(other)) {
      say(spot.detail);
      el('help').textContent = 'Can we tell how they felt?';
    } else {
      say(spot === upper ? 'Behind the iron railing! Now look lower.' : 'Above the hotel sign! Now look higher.');
      el('help').textContent = 'Can you find the other person?';
    }
  }

  function choose(x, y) {
    const box = frame.getBoundingClientRect();
    // Scale the catch area with the photo. A small finger can cover a
    // whole window. Take the nearer one even when both are visible.
    const distance = point => Math.hypot((x - point.x / 2769) * box.width, (y - point.y / 2160) * box.height);
    const nearest = distance(upper) < distance(lower) ? upper : lower;
    if (distance(nearest) <= Math.max(23, box.width * .053)) return show(nearest);
    const next = !opened(lower) && (opened(upper) || nearest === lower) ? lower : upper;
    const dx = next.x / 2769 - x, dy = next.y / 2160 - y;
    if (opened(upper) && opened(lower)) say('Choose either window to see it again.');
    else if (Math.abs(dy) > Math.abs(dx)) say(dy < 0 ? 'Look higher up the buildings.' : 'Look a little lower.');
    else say(dx < 0 ? 'Try the buildings to the left.' : 'Look a little to the right.');
  }

  function pause() {
    pressed = null;
    if (!glass) return;
    glass.cancel();
    audio.stopNotes();
  }
  function close() {
    if (!glass) return;
    pause();
    glass.destroy();
    glass = null;
    frame.replaceChildren();
    dialog.close();
  }
  function open(print, trigger) {
    if (glass || !print?.naturalWidth) return;
    audio.stopHearing();
    trigger.focus({preventScroll: true});
    const photo = print.cloneNode();
    photo.id = 'window-photo';
    frame.append(photo);
    glass = attachGlass(frame, photo, undefined, choose);
    for (const {id, x, y, side} of [upper, lower]) {
      const c = el(id).querySelector('canvas').getContext('2d');
      c.drawImage(print, x - Math.floor(side / 2), y - Math.floor(side / 2), side, side, 0, 0, c.canvas.width, c.canvas.height);
    }
    reset();
    dialog.showModal();
    el('title').focus({preventScroll: true});
  }

  for (const spot of [upper, lower]) el(spot.id).addEventListener('click', () => show(spot));
  el('again').addEventListener('click', reset);
  el('close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('pointerdown', e => {
    pressed = e.isPrimary ? e.target.closest('button') : null;
    if (!e.isPrimary) glass?.cancel();
  });
  dialog.addEventListener('pointercancel', () => { pressed = null; });
  dialog.addEventListener('click', e => {
    if (e.detail && pressed !== e.target.closest('button')) {
      e.preventDefault();
      e.stopPropagation();
    }
    pressed = null;
  }, true);
  dialog.addEventListener('keydown', e => {
    if (e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('resize', pause);
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  return {open, close};
}
