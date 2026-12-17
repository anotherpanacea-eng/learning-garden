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
  dialog.setAttribute('aria-describedby', 'welcome-story welcome-play welcome-tip');
  dialog.innerHTML = `
    <div class="welcome-picture">
      <canvas width="1440" height="920" aria-hidden="true"></canvas>
      <button type="button" id="watch-storm"><span aria-hidden="true">▶</span> Watch the storm <small>0:46</small></button>
    </div>
    <section>
      <div aria-hidden="true">✦　Willowbank　✦</div>
      <h1 id="welcome-title">After the Storm</h1>
      <p id="welcome-story">A storm flooded the dragons’ island. They fled through Willowbank and knocked down the barn.</p>
      <p id="welcome-play">Explore the valley with Pip the fox. Build a bridge, share supper and solve a mystery. <strong>Who is the Keeper of the Ways?</strong></p>
      <p id="welcome-tip">Follow the yellow arrow to fix the barn. Tap <strong>Story</strong> to open Pip’s soggy parcel.</p>
      <p id="welcome-save">Only farms save your progress.</p>
      <button type="button" autofocus aria-describedby="welcome-save">Start a farm</button>
      <button type="button" id="welcome-explore" aria-describedby="welcome-save">Just explore</button>
    </section>`;
  document.body.append(dialog);
  const button = dialog.querySelector('[autofocus]');
  const watch = dialog.querySelector('#watch-storm');
  const picture = dialog.querySelector('.welcome-picture');
  const intro = dialog.querySelector('section');
  let theatre, stopFilm;
  function backToTitle() {
    stopFilm?.();
    stopFilm = undefined;
    theatre.remove();
    theatre = undefined;
    picture.hidden = intro.hidden = false;
    dialog.removeAttribute('data-film');
    dialog.setAttribute('aria-labelledby', 'welcome-title');
    dialog.setAttribute('aria-describedby', 'welcome-story welcome-play welcome-tip');
    watch.focus({preventScroll: true});
    dialog.scrollTop = 0;
  }
  watch.onclick = async () => {
    const panel = document.createElement('div');
    theatre = panel;
    panel.className = 'storm-screen';
    panel.innerHTML = `
      <div class="storm-stage"><canvas width="1080" height="1080" aria-label="Pip and Dot shelter in a flowerpot" role="img"></canvas></div>
      <div class="storm-reading">
        <h2 id="storm-heading">The night of the storm</h2>
        <p id="storm-line">Loading the film…</p>
        <div class="storm-controls" hidden>
          <div class="storm-track" aria-hidden="true"><i data-storm="prog"></i></div>
          <span data-storm="time">0:00 / 0:46</span>
          <button type="button" data-storm="toggle">Pause</button>
          <button type="button" data-storm="sound">Turn sound on</button>
        </div>
        <button type="button" id="storm-back">Back to title</button>
        <details><summary>Read the story</summary><p></p></details>
      </div>`;
    const cues = [
      [0, 'A raindrop lands on Dot. Here comes the wind!'],
      [5, 'Pip and Dot duck inside a flowerpot.'],
      [9, 'Someone’s still outside! Pip runs back for the snail.'],
      [13, 'A sparrow finds a perch on Pip’s head.'],
      [18, 'Lightning flashes. Thunder rumbles close by.'],
      [21.5, 'Flash! Count to two before the thunder.'],
      [25, 'Another flash. This time they count to three.'],
      [29, 'The storm is moving away. Out comes the sun.'],
      [35.3, 'Something flutters down into the wet grass.'],
      [39.4, 'A letter! It’s the first morning after the storm.'],
    ];
    dialog.setAttribute('data-film', '');
    picture.hidden = intro.hidden = true;
    dialog.append(panel);
    dialog.setAttribute('aria-labelledby', 'storm-heading');
    dialog.removeAttribute('aria-describedby');
    const back = panel.querySelector('#storm-back');
    const line = panel.querySelector('#storm-line');
    const controls = panel.querySelector('.storm-controls');
    const story = panel.querySelector('details');
    const toggle = panel.querySelector('[data-storm="toggle"]');
    story.addEventListener('toggle', () => {
      if (story.open && toggle.textContent === 'Pause') toggle.click();
    });
    story.querySelector('p').textContent = cues.map(([,text]) => text).join(' ');
    cues.reverse();
    back.onclick = backToTitle;
    back.focus({preventScroll: true});
    dialog.scrollTop = 0;
    try {
      const {mountStorm} = await import('./storm-film.mjs');
      if (theatre !== panel) return;
      stopFilm = mountStorm(panel, time => {
        const text = cues.find(([start]) => start <= Math.max(0, time))[1];
        if (line.textContent !== text) line.textContent = text;
      });
      controls.hidden = false;
      if (story.open) toggle.click();
    } catch {
      if (theatre !== panel) return;
      panel.querySelector('.storm-stage').hidden = true;
      line.textContent = 'The film couldn’t open. You can still read the story.';
      story.open = true;
    }
  };
  window.addEventListener('pagehide', () => { if (theatre) backToTitle(); });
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
  dialog.oncancel = e => { e.preventDefault(); if (theatre) backToTitle(); else close(); };
  replay.onclick = () => {
    if (document.body.dataset.visit !== 'playing') return;
    help.open = false;
    open();
  };
  return {open, get visible() { return dialog.open; }};
}
