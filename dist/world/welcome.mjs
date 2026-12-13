import {showPicture} from './paint.mjs';
import {paintWindow} from './storm-window.mjs';

// Pip's two pictures share the storybook stage. Dawn sweeps across the
// rainy island like the lifted edge of a page, leaving the farm in view.
function opening(c, view, t) {
  const dawn = Math.max(0, Math.min(1, (t - .42) / .17));
  if (dawn < 1) paintWindow(c, view, Math.min(1, t / .59));
  if (dawn === 0) return;
  const edge = 940 * (1 - (1 - dawn) ** 2) - 190;
  c.save();
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(edge + 165, 0);
  c.lineTo(edge, 460);
  c.lineTo(0, 460);
  c.closePath();
  c.clip();
  paintWindow(c, {...view, scene: 'parcel'}, (t - .42) / .58);
  if (dawn < 1) {
    const fold = c.createLinearGradient(edge - 75, 460, edge, 487);
    fold.addColorStop(0, '#fff6df00');
    fold.addColorStop(.88, '#ffe1a4c9');
    fold.addColorStop(1, '#fff9cf');
    c.fillStyle = fold;
    c.fillRect(0, 0, 720, 460);
  }
  c.restore();
}

export function attachWelcome(scene, pause) {
  const help = document.querySelector('#header-buttons details');
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.id = 'replay-welcome';
  replay.textContent = 'Replay the opening';
  help.querySelector('p').prepend(replay);

  const dialog = document.createElement('dialog');
  dialog.id = 'welcome';
  dialog.setAttribute('aria-labelledby', 'welcome-title');
  dialog.setAttribute('aria-describedby', 'welcome-story welcome-tip');
  dialog.innerHTML = `
    <canvas width="1440" height="920" aria-hidden="true"></canvas>
    <section>
      <div aria-hidden="true">✦　Willowbank　✦</div>
      <h1 id="welcome-title">After the Storm</h1>
      <p id="welcome-story">A storm flooded the dragons’ island. They fled through Willowbank and knocked down the barn. Now Pip the fox has found a soggy parcel.</p>
      <p id="welcome-tip">Follow the yellow arrow to help fix the barn. Tap <strong>Story</strong> to open Pip’s parcel.</p>
      <p id="welcome-save">Only farms save your progress.</p>
      <button type="button" autofocus aria-describedby="welcome-save">Start a farm</button>
      <button type="button" id="welcome-explore" aria-describedby="welcome-save">Just explore</button>
    </section>`;
  document.body.append(dialog);
  const button = dialog.querySelector('button');
  let finish, stop;
  function open(start) {
    if (dialog.open) return;
    pause();
    finish = start;
    button.textContent = start ? 'Start a farm' : 'Back to the valley';
    explore.hidden = dialog.querySelector('#welcome-save').hidden = !start;
    if (start) button.setAttribute('aria-describedby', 'welcome-save');
    else button.removeAttribute('aria-describedby');
    dialog.showModal();
    const art = new Image();
    art.src = new URL('./art/flooded-island.webp', import.meta.url);
    const song = {
      art, notes: [], settled: new Set(), duration: 2700, beat: 300,
      players: {ember: {x: 116, y: 346}, low: {x: 359, y: 308},
        middle: {x: 580, y: 218}, high: {x: 352, y: 104}},
    };
    stop = showPicture(scene, dialog.querySelector('canvas'), opening, {scene: 'storm', song}, 4700);
  }
  function close(keep = false) {
    if (!dialog.open) return;
    stop?.();
    dialog.close();
    finish?.(keep);
    finish = undefined;
    document.getElementById('farm').focus({preventScroll: true});
  }
  const explore = dialog.querySelector('#welcome-explore');
  button.onclick = () => close(true);
  explore.onclick = () => close();
  dialog.oncancel = e => { e.preventDefault(); close(); };
  replay.onclick = () => {
    if (document.body.dataset.visit !== 'playing') return;
    help.open = false;
    open();
  };
  return {open, get visible() { return dialog.open; }};
}
