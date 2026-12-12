import {crossing} from './mill-core.mjs';

const byId = id => document.getElementById(id);
const spaces = n => n + (n === 1 ? ' space' : ' spaces');

export function attachMill(round, farms, refresh, audio) {
  const dialog = byId('mill'), input = byId('board-length'), message = byId('mill-message');
  const help = byId('mill-help'), reply = byId('mill-reply'), hear = byId('mill-hear');
  const kept = byId('kept-board'), example = byId('example-board');
  let pack, stage, index, cut, demo, grip;
  const load = () => pack.loads[index];

  function updateVoice() {
    hear.hidden = !audio.localVoice();
  }
  function show(result = null) {
    const {span, cargo, ask} = load();
    const width = demo ? 1 : span;
    const length = demo || cut;
    byId('cut-count').textContent = '';
    input.value = String(length);
    input.setAttribute('aria-valuetext', spaces(length));
    byId('measure').style.setProperty('--handle', (22 + 11 * length) + '%');
    byId('mill-ask').textContent = demo ? pack.example : ask;
    byId('mill-width').textContent = 'The gap is ' + spaces(width) + '. Start the plank at zero.';
    byId('mill-example').hidden = !demo;
    byId('cart-tools').hidden = Boolean(demo);
    help.setAttribute('aria-expanded', String(Boolean(demo)));
    help.textContent = demo ? 'Back to my plank' : 'Help';
    kept.hidden = !round.bridge;
    if (round.bridge) kept.textContent = 'Last plank · ' + round.bridge.length;
    input.disabled = Boolean(demo);
    for (const [name, limit] of [['shorten', 0], ['lengthen', 5]]) {
      const step = byId(name);
      step.hidden = Boolean(demo);
      step.setAttribute('aria-disabled', String(length === limit));
    }
    if (demo) {
      example.textContent = demo === 1 ? 'Try 2 spaces' : 'Try 1 space';
    }
    reply.dataset.outcome = result ?? '';
    if (demo) reply.textContent = pack.hint + (demo === 1 ? ' One fits exactly.' : ' The longer plank has one space over.');
    else if (result === 'short') reply.textContent = cut ? pack.short : pack.none;
    else if (result === 'fit') reply.textContent = load().cheer;
    else if (result === 'long') reply.textContent = pack.long + ' ' + spaces(cut - span) + ' over.';
    else reply.textContent = '';
    stage.show({span: width, length, cargo: demo ? 'flour' : cargo, result, hint: Boolean(demo)});
  }

  function size(value) {
    if (demo || !stage || cut === value) return;
    audio.stopHearing();
    cut = value;
    show();
    audio.playSound(175 + 52 * cut, 120);
  }

  // Pointer position and the painted picture share the same zero and unit
  // width. The range remains native for keyboard and assistive technology.
  function track(e) {
    if (!grip || e.pointerId !== grip.id) return;
    const box = byId('measure').getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    size(Math.max(0, Math.min(5, Math.round((x - .22) / .11))));
  }
  function release(cancel) {
    if (!grip) return;
    const {id, start} = grip;
    grip = undefined;
    if (input.hasPointerCapture(id)) input.releasePointerCapture(id);
    if (cancel && stage) {
      cut = start;
      show();
    }
  }
  input.addEventListener('pointerdown', e => {
    if (e.button !== 0 || grip || !stage || demo) return;
    e.preventDefault();
    input.focus({preventScroll: true});
    input.setPointerCapture(e.pointerId);
    grip = {id: e.pointerId, start: cut};
    track(e);
  });
  input.addEventListener('pointermove', track);
  input.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    track(e);
    release(false);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    input.addEventListener(type, e => { if (grip?.id === e.pointerId) release(true); });
  }
  input.addEventListener('input', () => size(input.valueAsNumber));
  window.addEventListener('blur', () => release(true));

  for (const [name, step] of [['shorten', -1], ['lengthen', 1]]) {
    byId(name).addEventListener('click', () => {
      release(false);
      size(Math.max(0, Math.min(5, cut + step)));
      byId('cut-count').textContent = 'Plank length: ' + spaces(cut);
    });
  }

  function toggleHelp() {
    release(true);
    audio.stopHearing();
    demo = demo ? 0 : 1;
    show();
    audio.playSound(demo ? 520 : 380);
    if (!demo) input.focus({preventScroll: true});
  }
  help.addEventListener('click', toggleHelp);
  example.addEventListener('click', () => {
    audio.stopHearing();
    demo = demo === 1 ? 2 : 1;
    show();
    audio.playSound(310 + demo * 90);
  });
  kept.addEventListener('click', () => {
    release(true);
    audio.stopHearing();
    cut = round.bridge.length;
    show();
    audio.playSound(440);
  });
  byId('next-load').addEventListener('click', () => {
    release(true);
    audio.stopHearing();
    index = (index + 1) % pack.loads.length;
    cut = 0;
    show();
    audio.playSound(390, 590);
  });
  byId('roll-cart').addEventListener('click', () => {
    release(false);
    audio.stopHearing();
    const {span} = load();
    const result = crossing(span, cut);
    if (!result) return;
    if (result !== 'short' && (round.bridge?.span !== span || round.bridge.length !== cut)) {
      round.bridge = {span, length: cut};
      farms.changed();
      refresh();
    }
    show(result);
    if (result === 'short') audio.playSound(460, 90, .37);
    else audio.playSound(330, result === 'fit' ? 660 : 495, .28);
  });

  hear.addEventListener('click', () => {
    const words = [byId('mill-ask').textContent, byId('mill-width').textContent,
      'The plank is ' + spaces(demo || cut) + ' long.', reply.textContent];
    audio.speak(words.join(' '));
  });
  function cleanUp() {
    release(false);
    audio.stopHearing();
    stage?.destroy();
    stage = null;
    byId('mill-stage').replaceChildren();
    byId('mill-play').hidden = true;
    window.speechSynthesis?.removeEventListener('voiceschanged', updateVoice);
  }
  function close() {
    if (!dialog.open) return;
    cleanUp();
    dialog.close();
  }
  byId('mill-close').addEventListener('click', () => { audio.playSound(290); close(); });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (demo) toggleHelp();
    else close();
  });

  // Opening the tool is the only place that needs the pack. A failed
  // download leaves the map and all regular repairs available.
  let visit = 0;
  async function open() {
    if (dialog.open) return;
    const current = ++visit;
    message.textContent = '';
    byId('mill-ask').textContent = 'Brook mill';
    hear.hidden = true;
    dialog.showModal();
    audio.playSound(380);
    try {
      if (!pack) {
        const response = await fetch(new URL('./content/mill.json', import.meta.url));
        if (!response.ok) throw new Error('Pack missing');
        const data = await response.json();
        if (!dialog.open || current !== visit) return;
        pack = data;
      }
      const {createMillScene} = await import('./mill-scene.mjs');
      if (!dialog.open || current !== visit) return;
      index = cut = demo = 0;
      const canvas = document.createElement('canvas');
      byId('mill-stage').append(canvas);
      stage = createMillScene(canvas);
      byId('mill-play').hidden = false;
      show();
      updateVoice();
      window.speechSynthesis?.addEventListener('voiceschanged', updateVoice);
      input.focus({preventScroll: true});
      dialog.scrollTop = 0;
    } catch {
      if (!dialog.open || current !== visit) return;
      cleanUp();
      message.textContent = 'The cart is away. Come back and try again.';
    }
  }
  return {open, close};
}
