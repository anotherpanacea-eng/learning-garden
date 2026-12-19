import {showPicture} from './paint.mjs';
import {paintFord} from './high-ford-scene.mjs';
import {post, start, step} from './high-ford-core.mjs';

// A detour inside Bramble’s visit. Even the boat ride stays on this picture.
export function attachHighFord(scene) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = './high-ford.css';
  document.head.append(link);
  const enter = document.createElement('button');
  enter.id = 'ford-open';
  enter.className = 'local-toy';
  enter.hidden = true;
  enter.textContent = 'Walk High Ford';
  document.getElementById('ribbon-box-open').after(enter);

  const dialog = document.createElement('dialog');
  dialog.id = 'high-ford';
  dialog.setAttribute('aria-labelledby', 'ford-title');
  dialog.innerHTML = `
    <div class="ford-row ford-top">
      <h1 id="ford-title">High Ford</h1>
      <button id="ford-broom" aria-pressed="false">Broom view</button>
      <button id="ford-close" aria-label="Leave High Ford">✕</button>
    </div>
    <canvas width="896" height="528" role="img"></canvas>
    <p id="ford-note" tabindex="-1"></p>
    <div class="ford-controls"></div>`;
  document.body.append(dialog);
  const canvas = dialog.querySelector('canvas');
  const note = dialog.querySelector('p');
  const controls = dialog.querySelector('.ford-controls');
  const broom = dialog.querySelector('#ford-broom');
  let state, overhead, stop;

  function row(...choices) {
    const strip = document.createElement('div');
    strip.className = 'ford-row';
    for (const [action, label, style] of choices) {
      const button = document.createElement('button');
      button.dataset.ford = action;
      button.textContent = label;
      if (style) button.className = style;
      if (state.at === 2 && action !== 'back' && action !== 'cross')
        button.setAttribute('aria-pressed', String(action === state.mark));
      button.onclick = () => {
        const next = step(state, action);
        if (!next) return;
        const from = state;
        state = next;
        render(from, action);
      };
      strip.append(button);
    }
    controls.append(strip);
  }
  function render(from, action) {
    stop?.();
    const duration = action === 'ferry' ? 1450 : action === 'cross' ? 1250 :
      ['left','right','back','guide'].includes(action) && (post(from) || from.dead) ? 800 : 0;
    const pictureData = {scene, state, from, action, overhead};
    if (duration && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Never ask about the next bow while the previous one is still on screen.
      note.textContent = action === 'cross' ? 'Across the stepping stones…' :
        action === 'ferry' ? 'Sailing home…' : action === 'back' ? 'Retracing our steps…' :
        'Walking ' + (action === 'guide' ? post(from).side : action) + '…';
      canvas.setAttribute('aria-label', note.textContent);
      const skip = document.createElement('button');
      skip.textContent = 'Skip movement';
      controls.replaceChildren(skip);
      note.focus({preventScroll: true});
      skip.onclick = () => render();
      stop = showPicture(scene, canvas, (c, data, t) => {
        paintFord(c, data, t);
        if (t === 1 && dialog.open && data.state === state) present(action);
      }, pictureData, duration);
      return;
    }
    stop = showPicture(scene, canvas, paintFord, pictureData, 0);
    present(action);
  }
  function present(action) {
    const {at, dead, home, mark} = state;
    const fork = post(state);
    const back = ['back', 'Go back', 'secondary'];
    const gate = 'willow and stump';
    const dock = 'pine, rock and boat';
    const banks = home || at === 3 ? 'Boat on the near bank. Willow across the ford.' :
      'Willow on the near bank. Boat across the ford.';
    let picture;
    controls.replaceChildren();
    if (overhead) {
      note.textContent = 'Look down from the broom. Find the willow by the gate and the pine by the boat.';
      picture = 'The path from the gate at top left passes the ' + gate + ', crosses five stones and reaches the ' + dock + ' at bottom right.';
      const down = document.createElement('button');
      down.textContent = 'Back to the path';
      down.onclick = () => broom.click();
      controls.append(down);
    } else if (dead) {
      picture = 'Brambles fill the ' + dead + ' path.';
      note.textContent = 'Thorns! The bow was on the other side. Let’s retrace our steps.';
      row(back);
    } else if (fork) {
      picture = fork.colour + ' bow on the ' + fork.side + '. The long tail and notch point ' + fork.side + '.';
      const target = home ? 'Bramble’s gate' : 'the landing';
      note.textContent = (action === 'guide' ? 'We followed the long tail. ' : '') +
        (home ? 'Homeward to ' : 'Walk to ') + target + '. Follow the long tail of the ' + fork.colour.toLowerCase() + ' bow.';
      row(['left', '← Walk left', 'primary'], ['right', 'Walk right →', 'primary']);
      const guide = ['guide', 'Show the way', 'secondary'];
      if (home || at) row(back, guide);
      else row(guide);
    } else if (at === 2) {
      picture = banks;
      const sign = {cairn: 'Your stack of stones', ribbon: 'Your ribbon', guide: 'The guide’s trail'};
      note.textContent = (home ? 'Back to the willow. ' : 'Head for the pine. ') +
        (mark ? sign[mark] + ' marks the way. You can change it.' : 'Mark the crossing for this walk or follow the guide.');
      row(['ribbon', 'Tie a bow'], ['cairn', 'Stack stones'], ['guide', 'Guide me']);
      if (mark) row(back, ['cross', 'Cross the ford', 'primary']);
      else row(back);
    } else if (at === 3) {
      picture = banks;
      note.textContent = 'The landing! Turn around. The pine is here with us now. How shall we get home?';
      row(['return', 'Walk back', 'primary'], ['ferry', 'Ride the ferry', 'primary']);
    } else {
      picture = 'Bramble waits at the gate.';
      note.textContent = (action === 'ferry' ? 'The ferry brought us back.' : 'There’s Bramble’s gate!') +
        ' Your crossing mark stays until you leave this walk.';
      row(['again', 'Walk again', 'primary']);
    }
    canvas.setAttribute('aria-label', picture);
    broom.setAttribute('aria-pressed', String(overhead));
    note.focus({preventScroll: true});
    dialog.scrollTop = 0;
  }
  broom.onclick = () => {
    overhead = !overhead;
    render();
  };
  function clear() {
    stop?.();
    state = null;
    overhead = false;
  }
  function close() {
    clear();
    if (dialog.open) dialog.close();
  }
  dialog.querySelector('#ford-close').onclick = close;
  dialog.addEventListener('close', () => { if (!dialog.open) clear(); });
  enter.onclick = () => {
    state = start();
    overhead = false;
    dialog.showModal();
    render();
  };
  // This is a separate walk. Neither the mark nor a completed walk is an offer.
  function courier() {
    if (dialog.open) return;
    state = {...start(), at: 2, home: true, mark: 'guide'};
    overhead = false;
    dialog.showModal();
    render();
  }
  return {enter, close, courier};
}
