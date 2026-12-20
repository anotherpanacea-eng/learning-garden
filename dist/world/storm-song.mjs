import {showPicture} from './paint.mjs';
import {paintWindow} from './storm-window.mjs';

// The drawing and the four native buttons share the same 720 × 460 stage.
const players = {
  ember: {x: 116, y: 346},
  low: {x: 359, y: 308, hz: 293.66},
  middle: {x: 580, y: 218, hz: 369.99},
  high: {x: 352, y: 104, hz: 493.88},
};
const example = ['low', 'middle', 'high', 'middle', 'low'];
const beat = 300;

export function singInRain(scene, canvas, art, lantern, audio, words) {
  const frame = canvas.parentElement;
  const controls = document.createElement('div');
  controls.id = 'storm-song';
  const hint = document.createElement('span');
  hint.className = 'storm-invite';
  hint.textContent = words.tap;
  hint.setAttribute('aria-hidden', 'true');
  const answer = document.createElement('span');
  answer.id = 'storm-answer';
  answer.setAttribute('role', 'status');
  controls.append(hint);
  frame.append(controls);
  frame.after(answer);

  const tune = [], settled = new Set();
  const song = {art, players, settled, notes: [], beat, duration: 3500};
  const sound = document.getElementById('keeper-sound');
  let finish, timer, ember, start, lit, audible;
  function quiet() {
    clearTimeout(timer);
    lit?.classList.remove('singing');
    audio.stopNotes();
  }
  // A late painting joins the current flight without restarting the tune.
  function picture(ms) {
    finish?.();
    start = performance.now() - (song.duration - ms);
    finish = showPicture(scene, canvas, (c, view, t) => {
      paintWindow(c, view, 1 - (1 - t) * ms / song.duration);
    }, {scene: 'storm', lantern, song}, ms);
  }
  function pause() {
    quiet();
    picture(0);
  }
  function sing(note) {
    if (document.hidden) return;
    audio.stopHearing();
    quiet();
    song.reply = note === 'ember';
    if (song.reply) {
      song.notes = tune.length ? tune.slice() : example;
      for (const pitch of song.notes) settled.add(pitch);
    } else {
      settled.add(note);
      tune.push(note);
      if (tune.length > 5) tune.shift();
      song.notes = tune.slice();
      hint.textContent = words.again;
      ember.append(hint);
      ember.setAttribute('aria-label', words.againLabel);
    }
    answer.textContent = (song.reply ? words.reply : words.tune) + ' ' +
      song.notes.map(key => words.pitch[key]).join(', ') + '.';
    const calls = song.reply ? song.notes : [note];
    song.duration = calls.length * beat + (song.reply ? 800 : 460);
    picture(song.duration);
    audible = sound.getAttribute('aria-pressed') !== 'true';
    function hum(i) {
      if (document.hidden) return;
      lit?.classList.remove('singing');
      lit = controls.querySelector('[data-note="' + calls[i] + '"]');
      lit.classList.add('singing');
      if (audible) {
        const hz = players[calls[i]].hz;
        audio.playSound(hz, hz, .39, 'hum');
      }
      if (i + 1 < calls.length) timer = setTimeout(() => hum(i + 1), beat);
      else timer = setTimeout(() => lit.classList.remove('singing'), beat);
    }
    hum(0);
  }
  for (const [note, {x, y}] of Object.entries(players)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.note = note;
    b.setAttribute('aria-label', words[note]);
    b.style.left = x / 720 * 100 + '%';
    b.style.setProperty('--y', y / 460 * 100 + '%');
    b.addEventListener('click', () => sing(note));
    b.addEventListener('keydown', e => { if (e.repeat && e.key === ' ') e.preventDefault(); });
    if (note === 'ember') ember = b;
    else {
      const label = document.createElement('span');
      label.className = 'storm-pitch';
      label.textContent = words.pitch[note];
      b.append(label);
    }
    controls.append(b);
  }
  const events = new AbortController();
  const options = {signal: events.signal};
  // Muting ends the audio for this phrase. Keep showing the sequence.
  sound.addEventListener('click', () => {
    audible = false;
    audio.stopNotes();
  }, options);
  // Silence Ember's scheduled answer before the reader, the music box or Dot’s weather activity.
  document.getElementById('keeper').addEventListener('click', event => {
    if (song.notes.length && event.target.closest('#keeper-hear, #music-box button, #sound-paths-open')) pause();
  }, {...options, capture: true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, options);
  window.addEventListener('pagehide', pause, options);
  // Slow artwork can finish after the still frame, even with motion off.
  art.addEventListener('load', () => picture(Math.max(0, song.duration - (performance.now() - start))), options);
  picture(song.duration);
  return () => {
    events.abort();
    finish?.();
    quiet();
    controls.remove();
    answer.remove();
  };
}
