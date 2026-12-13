import {paintCounter} from './cat-counter.mjs';

const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = x => x * x * (3 - 2 * x);
const arc = x => 4 * x * (1 - x);
const letter = {x: 140, y: 493};
const on = {x: 359, y: 447, turn: 1, angle: -.17};
const behind = {x: 301, y: 382, turn: 1, angle: .18, behind: true};
const high = {x: 625, y: 92, turn: -1, angle: -.17, air: true};
const away = {x: 169, y: 295, turn: 1, angle: -.27, air: true};
const rest = {x: 411, y: 456, turn: 1, angle: .18};
const awake = {x: 504, y: 420, sleep: 0, stretch: 0, crouch: 0, reach: 0};
const asleep = {...awake, sleep: 1};

export function attachLetterCat(round, audio) {
  const dialog = document.getElementById('letter-cat');
  const el = id => document.getElementById('cat-' + id);
  const counter = el('counter'), target = el('toy'), pet = el('pet');
  const c = counter.querySelector('canvas').getContext('2d');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const down = new Set();
  let count, cat, toy, move, shower, love, frame, press, release, strokes, hint;

  function position(button, x, y) {
    button.style.left = (x / 9.6) + '%';
    button.style.top = (y / 6.4) + '%';
  }

  function draw(t = 1) {
    const look = toy || letter;
    const pose = {
      ...cat, lookX: clamp((look.x - cat.x) / 200, -1, 1),
      lookY: clamp((look.y - cat.y + 160) / 165, -1, 1),
      ear: Math.sin(t * Math.PI * 6) * arc(t),
      tail: Math.sin(t * Math.PI * 3) * arc(t),
      blink: love || Math.max(0, 1 - Math.abs(t - .23) * 19),
    };
    paintCounter(c, {cat: pose, toy, opened: !!toy, count, bookmark: round.bookmark, shower, love});
    position(pet, cat.x, cat.y - 112);
    position(target, look.x, look.y);
  }

  // A new move takes over at the current pose. No background loop or
  // delayed sounds after the counter has gone back to sleep.
  function animate(now, finish = false) {
    cancelAnimationFrame(frame);
    if (!move) return draw();
    const {start, duration, from, to, source, spot, leap, hearts, tumble} = move;
    const t = finish || quiet.matches ? 1 : clamp((now - start) / duration);
    const jump = leap ? clamp((t - .25) / .64) : 0;
    const weight = leap ? ease(jump) : ease(t);
    const coil = leap ? arc(clamp(t / .37)) : 0;
    const land = leap ? arc(clamp((t - .86) / .14)) : 0;
    cat = {...to, jump: (leap || 0) * arc(jump)};
    cat.x = mix(from.x, to.x, weight);
    cat.y = mix(from.y, to.y, weight);
    for (const key of ['sleep', 'reach', 'stretch', 'crouch']) {
      cat[key] = mix(mix(from[key], to[key], weight), Number(key === 'crouch'), coil);
    }
    cat.x += Math.sin(t * 53) * coil * 6;
    cat.y = Math.max(321, cat.y - cat.jump) + 6 * land;
    if (leap && t >= .89 && !move.landed && !finish && !quiet.matches) {
      move.landed = true;
      audio.playSound(206, 98, .14, 'pluck');
    }
    shower = tumble ? t : 0;
    love = hearts ? Math.min(1, t * 3) : 0;
    if (spot && spot !== source) {
      const flight = clamp(t * 1.4);
      toy = {
        ...spot,
        x: mix(source.x, spot.x, ease(flight)),
        y: Math.max(90, mix(source.y, spot.y, ease(flight)) - 133 * arc(flight)),
        angle: spot.angle + .63 * arc(flight),
        size: source === letter ? .45 + .55 * flight : 1,
        flick: Math.sin(t * 21) * arc(t),
        behind: spot.behind && flight > .66,
        air: spot.air || flight < .95,
      };
    }
    draw(t);
    if (t < 1) frame = requestAnimationFrame(animate);
    else move = null;
  }

  function say(words) {
    hint = words;
    el('reply').textContent = words;
  }

  function play(words, to, spot, options = {}) {
    say(words);
    audio.stopNotes();
    if (options.note) audio.playSound(...options.note);
    move = {start: performance.now(), duration: 980, from: cat, to, source: toy || letter, spot, ...options};
    animate(move.start);
  }

  function openLetter() {
    if (toy) return;
    const focus = document.activeElement === el('open');
    el('open').hidden = el('stroke').hidden = true;
    el('on').hidden = el('behind').hidden = el('high').hidden = false;
    target.setAttribute('aria-label', 'Flick the paper fish');
    if (focus) el('on').focus({preventScroll: true});
    play('A paper fish! Drag it past those paws.', {...awake, crouch: .32}, away,
      {note: [263, 790, .36, 'pluck']});
  }

  function stroke() {
    play(++strokes % 2 ? 'A stretch, all the way to the whiskers.' : 'Prrrr. Right behind the ear!',
      strokes % 2 ? {...awake, stretch: 1} : {...awake, sleep: .68},
      move?.spot || toy, {hearts: true, note: [27, 23, 1.25, 'purr']});
  }

  function nap() {
    play(toy ? 'One sleepy cat. One sleepy fish.' : 'A blue book makes a lovely pillow.',
      asleep, toy && rest, {note: [330, 164, .61, 'hum']});
  }

  function chase(spot) {
    if (spot === on) {
      play('On the book. Caught under a paw!', {...awake, x: 552, y: 444, reach: 1}, on,
        {leap: 90, note: [290, 95, .3, 'pluck']});
    } else if (spot === behind) {
      play('Behind the book. Just a tail in sight!', {...awake, x: 484, reach: .8, crouch: .2}, behind,
        {leap: 43, note: [441, 267, .26, 'pluck']});
    } else {
      const above = spot.y < 220;
      play(above ? 'Above the cat. Even the whiskers can’t reach!' : 'Past the paws. The fish got away!',
        {...awake, x: clamp(spot.x, 399, 586), stretch: above ? .11 : 0,
          crouch: above ? 0 : .74}, spot, {leap: above ? 88 : 61, note: [370, above ? 932 : 623, .29, 'pluck']});
    }
  }

  function drop({x, y}) {
    if (y < 220) chase({...high, x: clamp(x, 101, 850), y: clamp(y, 89, 140)});
    else if (x >= 244 && x <= 742 && y <= 517) chase(y < 374 ? behind : on);
    else chase({...away, x: x < 480 ? 115 : 842, y: clamp(y, 260, 549), turn: x < 480 ? 1 : -1});
  }
  function flick() {
    if (!toy) return openLetter();
    chase(toy.behind ? high : toy.y < 220 ? on : toy.x < 260 ? behind : away);
  }
  el('open').addEventListener('click', openLetter);
  el('stroke').addEventListener('click', stroke);
  el('on').addEventListener('click', () => chase(on));
  el('behind').addEventListener('click', () => chase(behind));
  el('high').addEventListener('click', () => chase(high));
  el('nap').addEventListener('click', nap);
  pet.addEventListener('click', stroke);
  target.addEventListener('click', flick);

  // Real buttons keep the picture playable by keyboard. Follow the
  // pointer only once a deliberate drag has started on the paper fish.
  function where(e) {
    const r = counter.getBoundingClientRect();
    return {x: 960 * (e.clientX - r.left) / r.width, y: 640 * (e.clientY - r.top) / r.height};
  }
  const hit = e => e.target.closest('button') || (counter.contains(e.target) ? counter : null);
  const drift = e => Math.hypot(e.clientX - press.x, e.clientY - press.y);
  function cancel() {
    if (press?.held) {
      toy = press.held;
      cat = press.cat;
      love = press.love;
      draw();
      el('reply').textContent = hint;
    }
    press = release = null;
  }
  dialog.addEventListener('pointerdown', e => {
    down.add(e.pointerId);
    cancel();
    if (down.size !== 1 || !e.isPrimary || e.button !== 0) return;
    const button = hit(e);
    if (!button) return;
    press = {id: e.pointerId, button, x: e.clientX, y: e.clientY};
    if (button === target || button === pet) button.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove', e => {
    if (press?.id !== e.pointerId || (!press.held && drift(e) < 9)) return;
    if (press.button === pet) {
      press.brushed = true;
      return;
    }
    if (press.button !== target || !toy) return cancel();
    if (!press.held) {
      animate(0, true);
      audio.stopNotes();
      press.held = toy;
      press.cat = cat;
      press.love = love;
      love = 0;
      el('reply').textContent = 'Those eyes are following your fish.';
    }
    const {x, y} = where(e);
    toy = {x, y, turn: press.held.turn, angle: (y - 340) / 900, size: 1, flick: Math.sin(x / 37), air: true};
    cat = {...awake, jump: 0, x: clamp(516 + (x - 480) * .16, 435, 590), crouch: clamp(y / 640, .08, .5)};
    draw();
  });
  window.addEventListener('pointerup', e => {
    if (!down.delete(e.pointerId) || press?.id !== e.pointerId) return;
    if (press.brushed) {
      // A little rub across the back is one stroke. Cancel if the hand
      // leaves the cat, and swallow the click synthesized on release.
      const r = pet.getBoundingClientRect();
      press = null;
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) stroke();
    } else if (press.held) {
      const point = where(e);
      if (point.x < 0 || point.x > 960 || point.y < 0 || point.y > 640) return cancel();
      press = null;
      drop(point);
    } else {
      if (drift(e) < 9) release = press.button;
      press = null;
    }
  }, true);
  window.addEventListener('pointercancel', e => {
    if (down.delete(e.pointerId)) cancel();
  }, true);
  dialog.addEventListener('lostpointercapture', e => {
    if (press?.id === e.pointerId) cancel();
  });
  dialog.addEventListener('click', e => {
    if (down.size || (e.detail && (!release || release !== hit(e)))) {
      e.preventDefault();
      e.stopPropagation();
    }
    release = null;
  }, true);
  counter.addEventListener('click', e => {
    if (toy && e.target === counter) drop(where(e));
  });
  dialog.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || down.size)) e.preventDefault();
  });

  function pause() {
    if (!dialog.open) return;
    down.clear();
    cancel();
    audio.stopNotes();
    animate(0, true);
  }
  function close() {
    if (!dialog.open) return;
    pause();
    dialog.close();
  }
  function open(letters) {
    if (dialog.open) return;
    audio.stopHearing();
    count = letters;
    strokes = 0;
    cat = asleep;
    toy = null;
    el('open').hidden = el('stroke').hidden = false;
    el('on').hidden = el('behind').hidden = el('high').hidden = true;
    target.setAttribute('aria-label', 'Open the little envelope');
    dialog.showModal();
    el('title').focus({preventScroll: true});
    const tumble = count === 6;
    play(tumble ? 'Six for Lucie. Did that pile just purr?' : 'A letter for a very sleepy cat.',
      tumble ? awake : asleep, null, {tumble, duration: 1580});
  }

  el('close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  window.addEventListener('blur', pause);
  window.addEventListener('resize', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  quiet.addEventListener('change', pause);
  return {open, close};
}
