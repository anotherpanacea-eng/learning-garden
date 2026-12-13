import {BUSINESSES, COLOURS} from './core.mjs';
import {trip} from './clockwork-core.mjs';
import {paintStage, shopSign, stopX} from './clockwork-stage.mjs';

const part = name => document.getElementById('clockwork-' + name);
const steps = n => n === 1 ? '1 step' : n + ' steps';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// A first visit may still be using the network until the player reopens
// the world. Bring the small pack along without blocking the valley.
async function readWindow() {
  try {
    const response = await fetch(new URL('./content/window.json', import.meta.url));
    if (response.ok) return await response.json();
  } catch { /* Retry on entry. */ }
  return null;
}

// The shop lends the toy a colour and a parcel. Everything else stays
// inside the box and goes away when the player shuts the lid.
export function attachClockwork({playSound, stopNotes, stopHearing}) {
  const box = document.getElementById('clockwork');
  const open = part('open'), track = part('track'), status = part('status');
  const add = part('wind'), undo = part('undo'), go = part('go'), again = part('again');
  const help = part('help'), tools = part('tools');
  let business, trim, pack, teddy, delivery;
  const firstLoad = readWindow();
  let index, at, bear, wind, direction, result, example, running, drag, frame, finish;
  const note = (pitch, duration = .16) => playSound(pitch, pitch, duration, 'pluck');

  function stop() {
    cancelAnimationFrame(frame);
    frame = finish = null;
  }
  function animate(ms, draw) {
    stop();
    const start = performance.now();
    function tick(now) {
      if (!box.open) return;
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      if (t < 1) frame = requestAnimationFrame(tick);
      else stop();
      draw(t);
    }
    finish = () => tick(start + ms);
    tick(start);
  }
  // Turning motion back on can be reported after a new trip has begun.
  // Only a request for still play should jump to the final pose.
  reduced.addEventListener('change', () => { if (reduced.matches) finish?.(); });

  function paint(changes) {
    paintStage(track, {business, trim, teddy, at, bear, wind, direction, result, ...changes});
  }
  function say(line, detail = '') {
    status.firstElementChild.textContent = line;
    status.lastElementChild.textContent = detail;
  }
  function describe() {
    if (result === 'catch') return say(delivery.finish, 'Bear has the ' + delivery.item + '.');
    const distance = steps(Math.abs(bear - at)) + (direction === 1 ? ' right.' : ' left.');
    const line = result ? pack.mishaps[result] : wind
      ? steps(wind) + (wind === trip(at, bear, wind).limit ? '. Fully wound!' : ' wound up.')
      : 'Bring Bear the ' + delivery.item + '. Wind one click per step.';
    say(line, 'Bear is ' + distance + ' ' + steps(wind) + ' on the key.');
  }

  function showKey(n) {
    part('count').textContent = n;
    add.querySelector('svg').style.transform = 'rotate(' + n * 90 + 'deg)';
  }
  function controls() {
    const caught = result === 'catch';
    box.dataset.result = result || '';
    for (const button of [undo, add, go]) button.hidden = caught;
    again.hidden = !caught;
    showKey(wind);
    add.setAttribute('aria-disabled', String(running || caught || wind === trip(at, bear, wind).limit));
    undo.setAttribute('aria-disabled', String(running || !wind));
    go.setAttribute('aria-disabled', String(running));
    help.setAttribute('aria-disabled', String(running));
    help.setAttribute('aria-expanded', String(example));
    help.textContent = example ? 'Back to Bobbin' : 'Show me';
    tools.hidden = example;
  }
  function begin(i) {
    index = i;
    ({start: at, bear} = pack.rounds[i]);
    wind = 0;
    direction = Math.sign(bear - at);
    example = running = false;
    result = null;
    controls();
    describe();
    add.focus();
    note(523);
    animate(710, t => paint({pulse: Math.sin(t * Math.PI)}));
  }

  function choose(n) {
    if (n === wind || !trip(at, bear, n)) return;
    const old = wind;
    wind = n;
    result = null;
    controls();
    describe();
    note(392 * 2 ** (wind / 6));
    animate(180, t => paint({winding: old + (n - old) * t, pulse: Math.sin(Math.PI * t)}));
  }

  function land(move) {
    at = move.end;
    wind = 0;
    running = false;
    const focusAgain = tools.contains(document.activeElement);
    result = move.result;
    if (result === 'past') direction *= -1;
    controls();
    describe();
    const won = result === 'catch';
    if (won) {
      if (focusAgain) again.focus();
      note(659, .42);
      note(988, .5);
    } else {
      playSound(result === 'sleep' ? 190 : 1020, result === 'short' ? 1600 : 95, .24);
    }
    animate(won ? 1790 : 590, t => paint({t}));
  }

  function launch() {
    if (result === 'catch' || example || running) return;
    const move = trip(at, bear, wind);
    if (!wind) return land(move);
    result = null;
    running = true;
    controls();
    say('Here goes!', steps(wind) + (direction > 0 ? ' right.' : ' left.'));
    let last = -1;
    animate(166 * wind, t => {
      if (t === 1) return land(move);
      const count = wind * t;
      if (Math.floor(count) !== last) {
        last = Math.floor(count);
        note(392 * 2 ** (last / 6));
      }
      paint({position: at + direction * count, winding: wind - count, pulse: Math.sin(Math.PI * (count % 1))});
    });
  }

  function showExample() {
    if (running) return;
    example = !example;
    stopNotes();
    controls();
    note(494);
    if (!example) {
      stop();
      describe();
      paint();
      return;
    }
    const {start, bear: target} = pack.sample;
    const count = target - start;
    say('Two clicks. Two steps. Hello, Bear!', 'An example. Your trip stays as you left it.');
    let last = 0;
    animate(2450, t => {
      const lit = Math.min(count, Math.floor(t * 4));
      if (lit !== last) note(480 + 80 * lit);
      last = lit;
      const moved = Math.max(0, Math.min(1, (t - .55) * 3)) * count;
      paint({at: start, bear: target, direction: 1, wind: lit, winding: lit - moved,
        position: start + moved, pulse: Math.abs(Math.sin(moved * Math.PI)), result: null});
    });
  }

  function drop() {
    if (!drag) return;
    const id = drag.id;
    drag = null;
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
    if (box.open) {
      showKey(wind);
      describe();
      paint();
    }
  }
  function point(e) {
    const r = track.getBoundingClientRect();
    return {x: (e.clientX - r.left) * 900 / r.width, y: (e.clientY - r.top) * 470 / r.height};
  }
  function preview(e) {
    const {x, y} = point(e);
    const n = Math.round((x - stopX(at)) * direction / 144);
    return x >= 0 && x <= 900 && y >= 0 && y <= 470 && n > 0 && trip(at, bear, n) ? n : null;
  }
  track.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0 || !delivery || running || example || result === 'catch') return;
    const p = point(e);
    if (Math.abs(p.x - stopX(at)) > 85 || p.y < 202) return;
    stop();
    drag = {id: e.pointerId, n: null};
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const n = preview(e);
    if (drag.n === n) return;
    drag.n = n;
    if (n) {
      note(392 * 2 ** (n / 6));
      say(steps(n) + '. Lift to wind.');
    } else describe();
    showKey(n ?? wind);
    paint({wind: n ?? wind, result: n ? null : result});
  });
  track.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const n = preview(e);
    drop();
    if (n) choose(n);
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    track.addEventListener(name, e => { if (e.pointerId === drag?.id) drop(); });
  }
  window.addEventListener('blur', drop);
  window.addEventListener('resize', drop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && box.open) { drop(); finish?.(); stopNotes(); }
  });
  box.addEventListener('keydown', e => {
    if (e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) e.preventDefault();
  });
  box.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || !delivery) return;
    drop();
    if (button.getAttribute('aria-disabled') === 'true') return;
    if (button === add) choose(wind + 1);
    if (button === undo) choose(wind - 1);
    if (button === go) launch();
    if (button === again) begin((index + 1) % pack.rounds.length);
    if (button === help) showExample();
  });

  open.addEventListener('click', async () => {
    if (box.open || open.hidden) return;
    stopHearing();
    const image = teddy = new Image();
    image.onload = () => {
      if (teddy === image && box.open && delivery && !frame && !example && !drag) paint();
    };
    image.src = './art/shop-bear.png';
    tools.hidden = help.hidden = track.hidden = true;
    say('Opening the box…');
    box.showModal();
    pack ??= await firstLoad ?? await readWindow();
    if (!box.open || teddy !== image) return;
    if (!pack) {
      say('Save your farm, then reopen the world to try the toy.');
      return;
    }
    delivery = pack.deliveries[business];
    help.hidden = track.hidden = false;
    begin(0);
  });
  box.addEventListener('close', () => {
    if (box.open) return;
    drop();
    stop();
    stopNotes();
    teddy = delivery = null;
    if (!open.hidden) open.focus();
  });

  return (visible, place) => {
    open.hidden = !visible;
    if (!visible) {
      if (box.open) box.close();
      return;
    }
    const shop = BUSINESSES.find(b => b.id === place?.business);
    business = shop?.id ?? 'toys';
    trim = COLOURS[place?.colour] ?? '#e96349';
    open.style.setProperty('--trim', trim);
    open.querySelector('strong').textContent = shop?.name ?? '';
    if (shop) open.setAttribute('aria-describedby', 'clockwork-business');
    else open.removeAttribute('aria-describedby');
    part('title').textContent = shop?.name ?? 'Bobbin’s box';
    shopSign(open.querySelector('canvas'), business);
  };
}
