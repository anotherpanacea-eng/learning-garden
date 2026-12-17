import {showPicture} from './paint.mjs';
import {paintMorning} from './morning.mjs';
import {raceTime, windChoice} from './regatta-core.mjs';

const byId = id => document.getElementById(id);
const winds = ['Sail', 'Puff', 'Breeze', 'Gust'];
const results = [
  '',
  'Duckling wins! “I’ve saved you a spot.”',
  'Together! A flower for Rabbit.',
  'Your boat wins! Nice hat, Duckling!',
];

export function showRegatta(scene, colours, audio) {
  const game = byId('regatta'), button = byId('paper-boat');
  const canvas = button.querySelector('canvas'), words = byId('day-text');
  const choices = [...byId('wind-choices').children];
  const tip = byId('wind-tip'), preview = byId('wind-preview');
  const controller = new AbortController();
  const {signal} = controller;
  let trip = 0, stop, drag, rejectClick = false;
  const pointers = new Set();

  game.hidden = false;
  tip.textContent = 'Slide or pick a wind.';
  function invite(strength) {
    game.classList.toggle('returning', trip === 1);
    byId('sail-label').textContent = strength ? 'Sail' : 'Sail the paper boat';
    const side = trip === 1 ? 'left' : 'right';
    choices.forEach((control, i) => {
      control.setAttribute('aria-pressed', String(i + 1 === strength));
      control.setAttribute('aria-description', `Push the boat ${side} with ${i + 1} ${i ? 'curls' : 'curl'} of wind.`);
    });
  }
  invite(0);
  stop = showPicture(scene, canvas, paintMorning, {...colours, trip}, 0);

  function launch(strength) {
    if (game.hidden || !byId('valley').open || pointers.size) return;
    stop?.();
    audio.stopNotes();
    trip = trip === 1 ? 2 : 1;
    const out = trip === 1, side = out ? 'right' : 'left';
    const note = strength ? `${winds[strength]}! The wind pushes the boat ${side}.` :
      out ? 'A challenger! Who’ll reach the reeds first?' : 'Back we go. Where’s that duckling?';
    const finish = strength ? winds[strength] + ' pushed ' + side + (out ? ' → ' : ' ← ') + results[strength] : (out ? 'The duckling wins by a beak! Back the other way?' :
      'The boat wins! Duckling’s off to the baker at the first shop for breakfast.');
    words.textContent = note;
    invite(strength);
    tip.textContent = strength === 1 ? 'A soft push. More wind?' :
      strength === 3 ? 'A big push! Less wind?' :
      strength === 2 ? 'Can you do it going back?' : 'Can you finish together?';
    function paint(c, data, t) {
      paintMorning(c, data, t);
      if (t === 1) words.textContent = finish;
    }
    stop = showPicture(scene, canvas, paint, {...colours, trip, strength}, strength ? raceTime(strength) : 2800);
    if (!stop) words.textContent = finish;
    if (strength) audio.playSound(270 + strength * 60, 400 + strength * 190, .19 + .09 * strength, 'pluck');
    else audio.playSound(out ? 460 : 620, out ? 745 : 430, .33, 'pluck');
  }

  // Gesture preview is a separate layer. A cancelled swipe can leave even
  // an in-flight race alone. Click handles taps, keyboard and assistive tech.
  function cancel() {
    rejectClick = true;
    drag = null;
    preview.hidden = true;
  }
  const panel = byId('valley');
  panel.addEventListener('pointerdown', e => {
    pointers.add(e.pointerId);
    if (pointers.size > 1 || !e.isPrimary || e.button !== 0) return cancel();
    rejectClick = false;
    if (!button.contains(e.target)) return;
    const rect = canvas.getBoundingClientRect();
    button.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, rect, moved: false};
  }, {signal, capture: true});
  function move(e) {
    const strength = windChoice(e.clientX - drag.x, e.clientY - drag.y, drag.rect.width);
    if (strength < 0) { cancel(); return -1; }
    if (strength) drag.moved = true;
    preview.hidden = !strength;
    if (strength && drag.wind !== strength) {
      const curls = choices[strength - 1].querySelector('svg').cloneNode(true);
      preview.replaceChildren(curls, winds[strength] + (trip === 1 ? ' ←' : ' →'));
    }
    drag.wind = strength;
    return strength;
  }
  button.addEventListener('pointermove', e => {
    if (e.pointerId === drag?.id) move(e);
  }, {signal});
  window.addEventListener('pointerup', e => {
    pointers.delete(e.pointerId);
    if (e.pointerId !== drag?.id) return;
    const {left, top, right, bottom} = drag.rect;
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) return cancel();
    const strength = move(e);
    if (strength < 0) return;
    rejectClick = drag.moved;
    preview.hidden = true;
    drag = null;
    if (strength) launch(strength);
  }, {signal, capture: true});
  for (const type of ['pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, e => {
      if (!pointers.delete(e.pointerId)) return;
      cancel();
    }, {signal, capture: true});
  }
  function interrupt() {
    pointers.clear();
    cancel();
  }
  window.addEventListener('resize', interrupt, {signal});
  window.addEventListener('blur', interrupt, {signal});
  document.addEventListener('visibilitychange', interrupt, {signal});
  for (const [index, control] of [button, ...choices].entries()) {
    control.addEventListener('click', e => {
      if (!e.detail || !rejectClick) launch(index);
    }, {signal});
  }
  return () => {
    controller.abort();
    cancel();
    stop?.();
    audio.stopNotes();
    game.hidden = true;
  };
}
