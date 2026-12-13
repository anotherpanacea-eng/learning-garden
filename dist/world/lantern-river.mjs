// Three replies across the river. Nothing from this exchange belongs in a farm.
export function boatPoint(progress) {
  return {x: 67 + 267 * progress, y: 231 + 50 * progress};
}

export function riverSignals(canvas, audio, still, repaint) {
  const controls = document.getElementById('river-controls');
  const message = document.getElementById('river-message');
  const shine = document.getElementById('river-shine');
  const wave = document.getElementById('river-wave');
  const again = document.getElementById('river-again');
  const events = new AbortController();
  const {signal} = events;
  const on = (element, name, listen) => element.addEventListener(name, listen, {signal});
  let first = 'light', step = 0, sent, frog, held, stopNote;
  let from = 0, stroke = 0, last = 0;
  function call() {
    if (step === 0) return first;
    if (step === 1) return first === 'light' ? 'flag' : 'light';
    return null;
  }
  function show() {
    const request = call(), home = step === 3;
    const hint = request === 'light' ? 'Rabbit lifts a lantern. Shine back!' :
      request === 'flag' ? 'Rabbit waves a flag. Wave back!' :
      !home ? 'Now it’s your turn. Rabbit will copy you!' :
      sent === 'light' ? 'Home! Wick brought the whole family.' : 'Home! One duck has a flag upside down!';
    const joke = frog === 'light' ? 'Frog lights up! ' : frog ? 'Frog waves a leaf! ' : '';
    message.textContent = joke + hint;
    canvas.classList.toggle('send-sign', !home);
    shine.classList.toggle('hint', Boolean(frog && request === 'light'));
    wave.classList.toggle('hint', Boolean(frog && request === 'flag'));
    shine.hidden = wave.hidden = home;
    again.hidden = !home;
  }
  function position(now) {
    const p = still.matches ? 1 : Math.min(1, (now - stroke) / 950);
    return from + (step / 3 - from) * (p - .1 * Math.sin(2 * Math.PI * p));
  }
  function frame() {
    const now = performance.now();
    if (still.matches) from = step / 3;
    return {
      step, call: call(), sent, frog, drag: held?.drag,
      progress: position(now), age: still.matches ? 4 : (now - last) / 1000,
      lit: step > 1 || (step === 1 && first === 'light'),
    };
  }
  function cancel() {
    if (!held) return;
    const {id} = held;
    held = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    repaint();
  }
  function interrupt() {
    cancel();
    stopNote?.();
    stopNote = null;
  }
  function reply(sign, miss = false) {
    if (step === 3) return;
    interrupt();
    last = performance.now();
    if (miss || (call() && call() !== sign)) {
      frog = sign;
      stopNote = audio.playSound(310, 108, .42, 'croak');
    } else {
      frog = null;
      from = position(last);
      stroke = last;
      step++;
      sent = sign;
      const tone = sign === 'light' ? 784 : 523.25;
      stopNote = audio.playSound(tone, step === 3 ? tone * 1.5 : tone, .58, 'pluck');
    }
    show();
    repaint();
    if (step === 3) again.focus({preventScroll: true});
  }
  on(shine, 'click', () => reply('light'));
  on(wave, 'click', () => reply('flag'));
  on(again, 'click', () => {
    if (step !== 3) return;
    interrupt();
    first = first === 'light' ? 'flag' : 'light';
    from = step = 0;
    sent = frog = null;
    show();
    repaint();
    const requested = first === 'light' ? shine : wave;
    requested.focus({preventScroll: true});
  });

  // The two hit areas meet between the mast and the lantern. Grow them
  // outwards on small screens so even a 44px hit never needs a tie-breaker.
  function point(e) {
    const r = canvas.getBoundingClientRect(), scale = 800 / r.width;
    return {x: (e.clientX - r.left) * scale, y: (e.clientY - r.top) * scale, scale};
  }
  on(canvas, 'pointerdown', e => {
    if (!e.isPrimary || e.button || step === 3 || held) return;
    const {x, y, scale} = point(e);
    const light = x >= 490;
    if (Math.abs(x - 490) > Math.max(110, 44 * scale) ||
        Math.abs(y - (light ? 165 : 122)) > Math.max(52, 22 * scale)) return;
    canvas.setPointerCapture(e.pointerId);
    held = {id: e.pointerId, sign: light ? 'light' : 'flag', x: e.clientX, y: e.clientY};
  });
  function track(e) {
    if (!held || e.pointerId !== held.id) return;
    if (held.drag || Math.hypot(held.x - e.clientX, held.y - e.clientY) > 8) {
      held.drag = {...point(e), sign: held.sign};
      repaint();
    }
  }
  on(canvas, 'pointermove', track);
  on(canvas, 'pointerup', e => {
    if (!held || e.pointerId !== held.id) return;
    track(e);
    const {sign, drag} = held;
    cancel();
    const {x, y, scale} = point(e);
    if (x < 0 || y < 0 || x >= 800 || y >= 400) return;
    const bow = boatPoint(position(performance.now()));
    const reached = Math.hypot(x - bow.x, y - bow.y + 32) < Math.max(100, 36 * scale);
    if (!drag || reached) reply(sign);
    else if (y >= 204 && (x < 400 || y > 280)) reply(sign, true);
  });
  for (const event of ['pointercancel', 'lostpointercapture']) {
    on(canvas, event, e => { if (e.pointerId === held?.id) cancel(); });
  }
  canvas.addEventListener('touchend', e => e.preventDefault(), {signal, passive: false});
  for (const event of ['blur', 'resize', 'pagehide']) on(window, event, interrupt);
  on(document, 'visibilitychange', interrupt);
  on(still, 'change', cancel);
  const cover = new MutationObserver(interrupt);
  cover.observe(document.getElementById('grown-up-panel'), {attributeFilter: ['open']});
  controls.hidden = false;
  show();
  return {frame, stop() {
    interrupt();
    events.abort();
    cover.disconnect();
    controls.hidden = true;
    message.textContent = '';
  }};
}
