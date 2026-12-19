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
      <button type="button" id="watch-storm"><span aria-hidden="true">▶</span> Watch the storm <small>1:08</small></button>
    </div>
    <section>
      <div aria-hidden="true">✦　Willowbank　✦</div>
      <h1 id="welcome-title">After the Storm</h1>
      <p id="welcome-story">The dragons ran out of island. As they fled the flood, one wing clipped the barn roof.</p>
      <p id="welcome-play">Explore the valley with Pip the fox. Build a bridge, share supper and solve a mystery. <strong>Who is the Keeper of the Ways?</strong></p>
      <p id="welcome-tip">Follow the yellow arrow to fix the barn. Tap <strong>Story</strong> to open Pip’s soggy parcel.</p>
      <p id="welcome-save">Only farms save your progress.</p>
      <button type="button" autofocus aria-describedby="welcome-save">Start a farm</button>
      <button type="button" id="welcome-explore" aria-describedby="welcome-save">Just explore</button>
      <label class="score-switch"><input data-score type="checkbox"> Music while I play</label>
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
      <div class="storm-picture"><div class="storm-stage">
        <video playsinline muted preload="auto" aria-label="Pip and Dot in their storybook flowerpot" aria-describedby="storm-line storm-shelter"></video>
      </div>
      <p id="storm-shelter">A pot is only for this story. Hear thunder? Get inside a fully enclosed building like a school or house right away. Stay away from windows. Stay inside for at least 30 minutes after the last thunder.</p></div>
      <div class="storm-reading">
        <h2 id="storm-heading">The night of the storm</h2>
        <p id="storm-line">Loading the film…</p>
        <div class="storm-controls" hidden>
          <div class="storm-track" aria-hidden="true"><i data-storm="prog"></i></div>
          <span data-storm="time">0:00 / 1:08</span>
          <button type="button" data-storm="toggle">Pause</button>
          <button type="button" data-storm="sound">Turn sound on</button>
        </div>
        <button type="button" id="storm-back">Back to title</button>
        <details><summary>Read the story</summary><p></p></details>
      </div>`;
    // Start, caption, reduced-motion illustration, completed seconds.
    const cues = [
      [0, 'The island floods. Time to fly!', 0],
      [3, 'A wing clips the barn roof.', 1],
      [5.5, 'Drip! Right on Dot’s cap.', 2],
      [9, 'In this story, they tuck into a pot.', 3],
      [12, 'Dot · “Someone’s still outside!”', 3],
      [15, 'In comes Pip with the snail.', 4],
      [18, 'A sparrow lands on Pip’s head.', 5],
      [21, 'Pip · “That’s my ear.”', 5],
      [24, 'Pip · “Try the other one. It’s dry.”', 6],
      [27.5, 'Four friends. One warm, dry tail.', 6],
      [30, 'Pip · “Why so quiet, Dot?”', 7],
      [32.7, 'Dot · “I’m listening for the first thunder after each flash.”', 7],
      [36, 'Lightning · Flash!', 7],
      [36.6, 'Thunder · Rumble! Less than a second.', 7],
      [39.5, 'Lightning · Flash! Dot counts.', 7],
      [40.5, 'Counting · One…', 7, 1],
      [41.5, 'Thunder · Two! A rumble after two seconds.', 7, 2],
      [43, 'Lightning · Flash! Dot counts again.', 7],
      [44, 'Counting · One…', 7, 1],
      [45, 'Counting · Two…', 7, 2],
      [46, 'Thunder · Three! A rumble.', 7, 3],
      [48, 'Pip · “Three! Was that longer?”', 8],
      [50.4, 'Dot · “Even the nearest part may be farther off.”', 8],
      [54, 'Pip · “And the next one?” Dot · “Who knows?”', 8],
      [57, 'The next morning, the sunflower lifts its head.', 9],
      [60, 'Something lands in the wet grass.', 10],
      [64, 'A soggy parcel, still tied up.', 11],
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
    const stage = panel.querySelector('.storm-stage');
    story.querySelector('p').textContent = panel.querySelector('#storm-shelter').textContent + ' ' + cues.map(([,text]) => text).join(' ');
    let current;
    function caption(time) {
      const cue = cues.findLast(([start]) => start <= time);
      if (cue === current) return;
      current = cue;
      const [,text,still,count] = cue;
      stage.style.backgroundPosition = (still % 4 * 100 / 3) + '% ' + (Math.floor(still / 4) * 50) + '%';
      line.textContent = text;
      if (count) {
        const beats = document.createElement('span');
        beats.setAttribute('aria-hidden', 'true');
        for (let i = 1; i <= count; i++) {
          const beat = document.createElement('b');
          beat.textContent = i;
          beats.append(beat);
        }
        line.prepend(beats);
      }
    }
    function failed() {
      if (theatre !== panel) return;
      controls.hidden = stage.hidden = true;
      line.textContent = 'The film couldn’t open. You can still read the story.';
      story.open = true;
      back.focus({preventScroll: true});
    }
    back.onclick = backToTitle;
    back.focus({preventScroll: true});
    dialog.scrollTop = 0;
    try {
      const {mountArrival} = await import('./arrival-film.mjs');
      if (theatre !== panel) return;
      stopFilm = mountArrival(panel, caption, failed);
    } catch {
      failed();
    }
  };
  window.addEventListener('pagehide', () => { if (theatre) backToTitle(); });
  let finish, stop;
  function open(start, fresh = false) {
    if (dialog.open) return;
    pause();
    finish = start;
    button.textContent = start ? 'Start a farm' : fresh ? 'Enter the valley' : 'Back to the valley';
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
