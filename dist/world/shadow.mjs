import {SCHOOLS} from './core.mjs';
import {showPicture} from './paint.mjs';
import {stops, lampStop, cast} from './shadow-core.mjs';
import {paintStage} from './shadow-stage.mjs';
import {playTrick} from './shadow-players.mjs';

const friends = ['Frog', 'Duck', 'Bear'];
const sides = ['left', 'middle', 'right'];

function punchline(i, {school, encore}) {
  const name = friends[i], prophecy = ['a mushroom', 'a teapot', 'a cupcake'][i];
  const jokes = {
    music: [`${name} rings a bell.`, `${name} rings back!`],
    fire: [`Corn on ${name}’s head…`, `Pop! Pop! King ${name}!`],
    earth: [`${name} is growing a hat.`, `${name} is in bloom!`],
    air: [`${name} winds up.`, `${name} takes off!`],
    water: [`A bubble for ${name}.`, i === 1 ? 'Duck on Duck!' : `A duck on ${name}!`],
    visions: [`${name} sees ${prophecy}…`, `${name} wears ${prophecy}!`],
    invisible: [`Where’s ${name}?`, `Peekaboo, ${name}!`],
  };
  return jokes[school][encore ? 1 : 0];
}

export function attachShadowTheatre(scene, {playSound, stopNotes, stopHearing, cancelDrag}) {
  const find = name => document.getElementById('shadow-' + name);
  const dialog = find('theatre'), canvas = find('stage');
  const lamps = sides.map(find);
  const players = new Image();
  let own, school, hats, lamp, blocked, example, drag, stopTrick, stopPainting;

  function paint(x = stops[lamp], active = -1) {
    stopPainting?.();
    if (!dialog.open) return;
    stopPainting = showPicture(scene, canvas, paintStage, {
      players, school, lamp: example && !drag ? stops[0] : x, hats, blocked, active, example: example && !drag,
    }, active < 0 ? 0 : 1200);
  }
  players.onload = () => { if (dialog.open) paint(drag?.x); };
  players.src = new URL('./art/shadow-players.png', import.meta.url);

  function quiet() {
    stopTrick?.();
    stopTrick = null;
  }
  function stop() {
    quiet();
    stopPainting?.();
    drag = null;
  }
  function describe(message) {
    lamps.forEach((button, i) => button.setAttribute('aria-pressed', String(i === (example ? 0 : lamp))));
    const borrowed = school.id !== own;
    find('school').textContent = (borrowed ? 'Borrowed ' : 'My ') + school.name;
    find('loan').textContent = (next().id === own ? 'Use my ' : 'Borrow ') + next().name;
    find('wick').textContent = blocked ? 'Lift Wick' : 'Put Wick back';
    find('help').textContent = example ? 'Back' : 'Show me';
    find('help').setAttribute('aria-expanded', String(example));
    const hint = blocked
      ? 'Lamp left. Wick blocks the light. Shadow on Bear! Now try right.'
      : 'Lamp left. Light on Bear. What if Wick gets in the way?';
    find('status').textContent = example ? hint : message;
    find('cast').textContent = hats.map((hat, i) => hat ? punchline(i, hat) : friends[i] + ' has no hat.').join(' ');
  }
  function next() { return SCHOOLS[(SCHOOLS.indexOf(school) + 1) % SCHOOLS.length]; }
  function aim() {
    if (!blocked) return `Lamp ${sides[lamp]}. No shadow. Put Wick back!`;
    return `Lamp ${sides[lamp]}. Shadow on ${friends[2 - lamp]}. Tap the lamp!`;
  }
  function perform(index) {
    if (!dialog.open) return;
    stop();
    lamp = index;
    example = false;
    if (!blocked) {
      describe(aim());
      paint();
      return;
    }
    hats = cast(hats, lamp, school.id);
    const i = 2 - lamp, hat = hats[i];
    describe(`Lamp ${sides[lamp]}. ${punchline(i, hat)}` + (hat.encore ? '' : ' Once more?'));
    paint(stops[lamp], i);
    if (find('sound').getAttribute('aria-pressed') !== 'true' && !document.hidden) {
      stopTrick = playTrick(playSound, school.id, i, hat.encore);
    }
  }
  lamps.forEach((button, i) => button.addEventListener('click', () => perform(i)));
  find('loan').addEventListener('click', () => {
    stop();
    example = false;
    school = next();
    describe(`${school.name} ready! ${aim()}`);
    paint();
  });
  find('wick').addEventListener('click', () => {
    stop();
    example = false;
    blocked = !blocked;
    describe(blocked ? aim() : 'Light gets through. No shadow! Put Wick back.');
    paint();
  });
  let previous;
  find('help').addEventListener('click', () => {
    stop();
    if (!example) previous = find('status').textContent;
    example = !example;
    describe(previous);
    paint();
  });

  function where(e) {
    const rect = canvas.getBoundingClientRect();
    return {x: 960 * (e.clientX - rect.left) / rect.width, y: 580 * (e.clientY - rect.top) / rect.height};
  }
  function cancel() {
    if (!drag) return;
    drag = null;
    paint();
  }
  // Keep both fingers from triggering tricks when a second touch interrupts
  // the first, including touches that land on a button instead of the canvas.
  const down = new Set(), refused = new Set();
  dialog.addEventListener('pointerdown', e => {
    if (!down.size) refused.clear();
    down.add(e.pointerId);
    if (down.size > 1 || !e.isPrimary) {
      for (const id of down) refused.add(id);
      cancel();
      e.preventDefault();
      return;
    }
    if (e.target !== canvas || e.button !== 0) return;
    const {x, y} = where(e);
    if (lampStop(x, y) === -1) return;
    e.preventDefault();
    stop();
    canvas.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, x};
    paint(x);
  });
  dialog.addEventListener('click', e => {
    if (e.detail && (refused.has(e.pointerId) || (e.pointerId == null && refused.size))) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    drag.x = Math.max(stops[0], Math.min(stops[2], where(e).x));
    paint(drag.x);
  });
  window.addEventListener('pointerup', e => {
    down.delete(e.pointerId);
    if (drag?.id !== e.pointerId) return;
    const {x, y} = where(e);
    const index = lampStop(x, y);
    if (index < 0) cancel();
    else perform(index);
  }, true);
  for (const type of ['pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, e => {
      down.delete(e.pointerId);
      if (drag?.id === e.pointerId) cancel();
    }, true);
  }
  dialog.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || down.size)) e.preventDefault();
  });
  window.addEventListener('resize', cancel);
  function pause() {
    if (!dialog.open) return;
    for (const id of down) refused.add(id);
    down.clear();
    stop();
    paint();
  }
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  function reset() {
    stop();
    down.clear();
    refused.clear();
    hats = [];
    if (dialog.open) dialog.close();
  }
  function back() {
    reset();
    document.getElementById('cast-spell').focus();
  }
  find('close').addEventListener('click', back);
  dialog.addEventListener('cancel', e => { e.preventDefault(); back(); });
  window.addEventListener('pagehide', reset);
  return {
    quiet, reset,
    open(id) {
      const choice = SCHOOLS.find(s => s.id === id);
      if (!choice || dialog.open) return;
      cancelDrag();
      stopHearing();
      stopNotes();
      own = id;
      school = choice;
      hats = [null, null, null];
      lamp = 1;
      blocked = true;
      example = false;
      describe('Lamp in the middle. Slide it to give Bear a hat!');
      dialog.showModal();
      paint();
      lamps[1].focus({preventScroll: true});
    },
  };
}
