import {breakfastBadge, paintBreakfast} from './breakfast-stage.mjs';

const clues = ['Two orange feet stick out.', 'A yellow wing peeps out.', 'An orange beak pokes over the brim.'];
const empty = ['A snail under the bowl!', 'A nibbled biscuit behind the tin!', 'Carrots in the hat!'];
const caught = ['Under the bowl! A blue helmet!', 'Behind the tin! Feet up!', 'In the hat! Catch that pea!'];
const part = id => document.getElementById('breakfast-' + id);

export function attachBreakfast({playSound, stopNotes, stopHearing}) {
  const game = document.getElementById('breakfast');
  const open = part('open'), again = part('again'), words = part('words');
  const keys = [...part('stage').querySelectorAll('button')];
  const c = part('stage').querySelector('canvas').getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const badge = open.querySelector('canvas').getContext('2d');
  if (badge) {
    badge.scale(2,2);
    breakfastBadge(badge);
  }
  let hide, peek, frame, press, quack;
  function paint(t) {
    if (!c) return;
    c.save();
    c.scale(2,2);
    c.clearRect(0,0,960,480);
    paintBreakfast(c, {hide,peek,t});
    c.restore();
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(quack);
    press = null;
    stopNotes();
  }
  function pause() {
    if (!game.open) return;
    stop();
    paint(1);
  }
  function hideAt(index) {
    stop();
    hide = index;
    peek = -1;
    keys.forEach((key,i) => {
      key.removeAttribute('aria-disabled');
      if (i === hide) key.setAttribute('aria-description', clues[i]);
      else key.removeAttribute('aria-description');
    });
    words.textContent = 'Peas for breakfast! Where’s Duckling hiding?';
    again.hidden = true;
    paint(1);
  }
  function look(index) {
    if (!game.open || peek === hide) return;
    stop();
    peek = index;
    const found = peek === hide;
    words.textContent = (found ? caught : empty)[peek];
    if (found) {
      keys[hide].removeAttribute('aria-description');
      for (const button of keys) button.setAttribute('aria-disabled', 'true');
      again.hidden = false;
      again.focus({preventScroll:true});
    }
    const start = performance.now();
    function draw(now) {
      if (!game.open) return;
      const t = reduced.matches ? 1 : Math.min(1,Math.max(0,(now-start)/1300));
      paint(t);
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    draw(start);
    playSound([380,690,240][peek], [555,440,600][peek], .26, 'pluck');
    if (found && part('sound').getAttribute('aria-pressed') !== 'true') {
      quack = setTimeout(() => {
        if (game.open && !document.hidden) playSound(845,520,.27,'croak');
      }, reduced.matches ? 160 : 475);
    }
  }
  // Touch browsers can dispatch click to a captured button after a slide.
  game.addEventListener('pointerdown', e => {
    press = e.isPrimary && e.button === 0 ? {id:e.pointerId,button:e.target} : null;
  });
  game.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId || document.elementFromPoint(e.clientX,e.clientY) !== press.button) press = null;
  });
  game.addEventListener('pointercancel', () => { press = null; });
  game.addEventListener('click', e => {
    if (e.detail && press?.button !== e.target) e.stopPropagation();
    press = null;
  },true);
  game.addEventListener('keydown', e => {
    if (e.repeat && ['Enter',' ','Escape'].includes(e.key)) e.preventDefault();
  });
  keys.forEach((button,i) => button.addEventListener('click', () => look(i)));
  again.addEventListener('click', () => {
    if (peek !== hide) return;
    hideAt((hide+1)%3);
    playSound(500,325,.17,'pluck');
    keys[0].focus({preventScroll:true});
  });
  open.addEventListener('click', () => {
    if (open.hidden || game.open) return;
    stopHearing();
    hideAt(0);
    game.showModal();
    keys[0].focus({preventScroll:true});
  });
  part('sound').addEventListener('click', () => clearTimeout(quack));
  part('close').addEventListener('click', () => game.close());
  game.addEventListener('close', () => {
    if (game.open) return;
    stop();
    if (!open.hidden) open.focus({preventScroll:true});
  });
  reduced.addEventListener('change',pause);
  window.addEventListener('pagehide',pause);
  return {
    pause,
    offer(show) {
      open.hidden = !show;
      if (!show && game.open) { stop(); game.close(); }
    },
  };
}
