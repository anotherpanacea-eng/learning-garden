import {hasPageOneRead} from './first-page-core.mjs';
import {heronPond} from './heron-pond.mjs';

const poses = ['bow', 'leg', 'wings'];
const home = [480, 211, 749];
const names = ['The tall one', 'The left one', 'The little one'];
const verbs = {bow: 'bows', leg: 'lifts a foot', wings: 'fans out'};
const voices = {bow: [590, 262, .38, 'hum'], leg: [370, 622, .28, 'pluck'], wings: [294, 784, .44, 'peep']};
const stand = x => ({x, bow: 0, leg: 0, wings: 0, effort: 0});
const clamp = n => Math.min(1, Math.max(0, n));
const ease = n => n * n * (3 - 2 * n);

export function attachHerons(round, audio, page) {
  const dialog = document.getElementById('herons');
  const el = key => document.getElementById('heron-' + key);
  let pond;
  const birds = [...el('birds').children];
  const moves = [...el('moves').querySelectorAll('[data-pose]')];
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const reply = el('reply');
  const down = new Set();
  let flock, leader, move, trick, dance, ripple, frame, press, clicked;

  function call(bird) {
    const [a, b, time, sound] = voices[move];
    const pitch = [1, .84, 1.5][bird];
    audio.playSound(a * pitch, b * pitch, time, sound);
  }

  function hush() {
    if (dance) dance.echo = 0;
    audio.stopNotes();
  }
  el('sound').addEventListener('click', hush);

  function paint(now, finish = false) {
    cancelAnimationFrame(frame);
    if (dance) {
      const {from, start} = dance;
      let finished = true;
      flock.forEach((pose, i) => {
        const order = i === leader ? 0 : i < leader ? i + 1 : i;
        const elapsed = now - start - order * 235;
        // Tie replies to the wings, without a timer that can outlive this move.
        if (order && dance.echo === order && elapsed >= 0 && !finish) {
          if (elapsed < 120 && !document.hidden) call(i);
          dance.echo++;
        }
        const t = finish ? 1 : clamp(elapsed / (i === 2 ? 790 : 535));
        const a = from[i];
        if (t < 1) finished = false;
        pose.x = a.x + (home[i] - a.x) * ease(clamp(t * 1.7));
        for (const key of poses) {
          const end = Number(key === move);
          pose[key] = a[key] + (end - a[key]) * ease(t);
          if (end && a[key] > .6) pose[key] -= .55 * Math.sin(Math.PI * t) ** 2;
        }
        if (i === 2) {
          pose.effort = quiet.matches ? .75 : Math.sin(Math.PI * t) * (.5 + .5 * Math.sin(5 * Math.PI * t));
        }
      });
      if (finished) dance = null;
      pond.above(flock);
    }
    if (ripple) {
      ripple.t = quiet.matches ? .45 : finish ? 1 : clamp((now - ripple.start) / 1430);
      if (ripple.t === 1) ripple = null;
    }
    pond.paint(flock, ripple);
    if (!finish && !quiet.matches && (dance || ripple)) frame = requestAnimationFrame(paint);
  }

  function show() {
    birds.forEach((b, i) => {
      b.hidden = i >= flock.length;
      b.setAttribute('aria-pressed', String(i === leader));
    });
    for (const b of moves) b.setAttribute('aria-pressed', String(b.dataset.pose === move));
    paint(performance.now(), quiet.matches);
  }

  function reset() {
    audio.stopNotes();
    leader = trick = 0;
    flock = [stand(home[0])];
    move = dance = ripple = null;
    reply.textContent = 'Tap the heron. Now try its reflection.';
    pond.above(flock);
    show();
  }

  function lead(next, bird = leader) {
    const again = move === next && flock.length === 3;
    leader = bird;
    move = next;
    if (flock.length < 3) flock.push(stand(flock.length === 1 ? -123 : 1070));
    const who = names[bird] + ' ' + verbs[move] + '. ';
    const echo = flock.length === 2 ? 'A friend copies! Tap either bird.' :
      leader === 2 ? 'Both big birds copy!' :
      {bow: 'Two more beaks dip!', leg: 'A wobble at the end!', wings: 'Two more pairs of wings!'}[move];
    reply.textContent = again && reply.textContent === who + echo ? who + 'All together again!' : who + echo;
    audio.stopNotes();
    call(bird);
    dance = {from: flock.map(pose => ({...pose})), start: performance.now(), echo: 1};
    show();
  }

  function splash(x = home[leader], y = 477) {
    trick++;
    hush();
    const flip = trick % 2 === 0;
    audio.playSound(flip ? 425 : 680, flip ? 1020 : 220, .28, 'pluck');
    reply.textContent = flip ? 'A fish in a crown! The real birds stay put.' :
      'The reflection breaks up. A fish jumps!';
    ripple = {x, y, start: performance.now(), trick};
    paint(ripple.start, quiet.matches);
  }

  el('splash').addEventListener('click', () => splash());
  el('still').addEventListener('click', () => {
    ripple = null;
    hush();
    reply.textContent = 'Still again. Every reflection copies at once.';
    paint(performance.now(), quiet.matches);
  });
  el('restart').addEventListener('click', reset);
  birds.forEach((b, i) => b.addEventListener('click', () => lead(poses[(poses.indexOf(move) + 1) % 3], i)));
  for (const b of moves) b.addEventListener('click', () => lead(b.dataset.pose));

  function touch(e) {
    const r = el('water').getBoundingClientRect();
    return {x: 960 * clamp((e.clientX - r.left) / r.width), y: 320 + 320 * clamp((e.clientY - r.top) / r.height)};
  }
  const water = el('water');
  water.addEventListener('click', e => {
    if (!e.detail) splash();
    else if (!clicked.swam) {
      const {x, y} = touch(e);
      splash(x, y);
    }
  });
  dialog.addEventListener('pointerdown', e => {
    clicked = null;
    down.add(e.pointerId);
    if (down.size > 1 || !e.isPrimary || e.button !== 0) {
      press = null;
      return;
    }
    const button = e.target.closest('button');
    if (!button) return;
    press = {id: e.pointerId, x: e.clientX, y: e.clientY, button};
    if (button === water) water.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove', e => {
    if (press?.id !== e.pointerId) return;
    if (!press.swam && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) return;
    if (press.button !== water) {
      press = null;
      return;
    }
    const {x, y} = touch(e);
    if (!press.swam) {
      press.swam = true;
      splash(x, y);
    } else {
      ripple = {x, y, t: .45, start: performance.now() - 475, trick};
      paint(performance.now(), quiet.matches);
    }
  });
  window.addEventListener('pointerup', e => {
    if (!down.delete(e.pointerId) || press?.id !== e.pointerId) return;
    if (press.button === document.elementFromPoint(e.clientX, e.clientY)?.closest('button') &&
        Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) clicked = press;
    press = null;
  }, true);
  window.addEventListener('pointercancel', e => {
    if (down.delete(e.pointerId)) press = null;
  }, true);
  dialog.addEventListener('click', e => {
    if (down.size || (e.detail && clicked?.button !== e.target.closest('button'))) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  dialog.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || down.size)) e.preventDefault();
  });

  function pause() {
    if (!dialog.open) return;
    down.clear();
    press = clicked = null;
    audio.stopNotes();
    paint(performance.now(), true);
  }
  quiet.addEventListener('change', pause);
  function close() {
    pause();
    dialog.close();
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  el('close').addEventListener('click', close);
  el('page').addEventListener('click', () => {
    pause();
    el('page').focus({preventScroll: true});
    page();
  });

  function remember() {
    el('memory').hidden = !round.story?.asked?.includes('mill');
  }
  document.getElementById('keeper').addEventListener('close', () => {
    if (dialog.open) remember();
  });

  function open() {
    pond ??= heronPond(dialog.querySelector('canvas'));
    audio.stopHearing();
    remember();
    el('page').hidden = !hasPageOneRead(round.story);
    reset();
    dialog.showModal();
    el('title').focus({preventScroll: true});
  }
  return {open, pause, close, get active() { return dialog.open; }};
}
