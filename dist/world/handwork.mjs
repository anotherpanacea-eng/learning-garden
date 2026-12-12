import {craftHandles, paintCraft} from './craft-picture.mjs';
import {showPicture} from './paint.mjs';

// The painting and its handles share a 520 × 240 drawing surface.
function handle(phase, x, y) {
  const handles = craftHandles[phase];
  if (handles.length > 1) {
    return handles.findIndex(([u, v]) => Math.abs(x - u) <= 52 && Math.abs(y - v) <= 81);
  }
  const [u, v] = handles[0];
  if (Math.abs(x - u) <= 66 && Math.abs(y - v) <= 76) return 0;
  if (phase === 'candle' && Math.abs(x - 174) < 68 && Math.abs(y - 114) < 82) return 0;
  if (phase === 'fly' && Math.abs(x - u) <= 53 && y <= 210) return 0;
  if (phase === 'fly' && Math.abs(x - 133) <= 84 && Math.abs(y - 162) <= 42) return 0;
  if (phase === 'trim' && Math.abs(x - 169) <= 100 && Math.abs(y - 136) <= 38) return 0;
  return -1;
}

function landing(phase, index, x, y) {
  let over, progress;
  switch (phase) {
    case 'candle':
      over = Math.abs(x - 174) <= 67 && Math.abs(y - 114) <= 68;
      progress = (304 - x) / 130;
      break;
    case 'hang':
      over = y <= 95 && Math.abs(x - 186) <= 96;
      progress = (143 - y) / 103;
      break;
    case 'trim':
      over = x >= 235 && x <= 363 && y >= 65 && y <= 210;
      progress = (x - 89) / 201;
      break;
    case 'fly':
      over = y >= 160 && Math.abs(x - 300) <= 98;
      progress = (y - 78) / 122;
      break;
    default:
      over = x >= 330;
      progress = (x - craftHandles[phase][index][0]) / (415 - craftHandles[phase][index][0]);
  }
  return {index, x, y, over: over && x >= 0 && x <= 520 && y >= 0 && y <= 240,
    progress: Math.max(0, Math.min(1, progress))};
}

export function showHandwork(scene, panel, canvas, view, choose) {
  const {phase} = view;
  let stop = showPicture(scene, canvas, paintCraft, view, 850);
  canvas.classList.toggle('playable', view.ready);
  if (!view.ready) return stop;
  const events = new AbortController();
  const {signal} = events;
  let held, resting;

  function paint(hand) {
    stop?.();
    stop = showPicture(scene, canvas, paintCraft, {...view, hand}, 0);
  }
  function cancel() {
    if (!held) return;
    const {id} = held;
    held = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    paint();
  }

  // A thumb on the backdrop can be the browser's primary touch. Only
  // one finger may work, and a press on a control never counts as rest.
  function lift(e) {
    if (e.pointerId === resting) resting = undefined;
  }
  for (const type of ['pointerup', 'pointercancel']) panel.addEventListener(type, lift, {signal});
  panel.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.pointerType === 'touch') {
      resting = !held && !e.target.closest('button, summary, canvas') ? e.pointerId : undefined;
    }
    if (held || (!e.isPrimary && resting === undefined)) {
      cancel();
      e.preventDefault();
      return;
    }
    if (e.target !== canvas || e.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    const index = handle(phase, (e.clientX - rect.left) * 520 / rect.width,
      (e.clientY - rect.top) * 240 / rect.height);
    if (index < 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    held = {id: e.pointerId, index, rect, x: e.clientX, y: e.clientY};
    paint(landing(phase, index, ...craftHandles[phase][index]));
  }, {capture: true, signal});
  function follow(e) {
    if (!held || e.pointerId !== held.id) return;
    const rect = canvas.getBoundingClientRect();
    if (!panel.open || ['left', 'top', 'width', 'height'].some(k => rect[k] !== held.rect[k])) {
      cancel();
      return;
    }
    const x = (e.clientX - rect.left) * 520 / rect.width;
    const y = (e.clientY - rect.top) * 240 / rect.height;
    const {index} = held;
    const hand = landing(phase, index, x, y);
    held.moved ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) >= 8;
    if (e.type === 'pointermove') {
      if (held.moved) paint(hand);
      return;
    }
    // A return stroke is a miss even if a grip overlaps its landing.
    const forward = {hang: held.y - e.clientY, fly: e.clientY - held.y,
      candle: held.x - e.clientX}[phase] ?? e.clientX - held.x;
    const accept = held.moved ? hand.over && forward >= 8 : handle(phase, x, y) === index;
    cancel();
    if (accept) choose(index);
  }
  canvas.addEventListener('pointermove', follow, {signal});
  canvas.addEventListener('pointerup', follow, {signal});
  for (const name of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, e => {
      if (held?.id === e.pointerId) cancel();
    }, {signal});
  }
  for (const name of ['blur', 'resize']) window.addEventListener(name, cancel, {signal});
  document.addEventListener('visibilitychange', cancel, {signal});
  panel.addEventListener('scroll', cancel, {signal});
  panel.addEventListener('keydown', e => {
    if (!held) return;
    if (['Escape', 'Enter', ' '].includes(e.key)) e.preventDefault();
    cancel();
  }, {signal});
  return () => {
    events.abort();
    cancel();
    stop?.();
  };
}
