// Original little phrases, borrowing the prototype's school contours.
// Entries are delay (ms), starting Hz, ending Hz, seconds and shared timbre.
export function playTrick(playSound, school, friend, encore) {
  const phrases = {
    music: encore
      ? [[0, 784, 784, .16, 'pluck'], [190, 659, 659, .16, 'pluck'], [380, 523, 523, .24, 'pluck']]
      : [[0, 523, 523, .22, 'pluck'], [250, 659, 659, .22, 'pluck'], [500, 784, 784, .28, 'pluck']],
    fire: encore
      ? [[0, 392, 590, .08, 'pluck'], [130, 523, 790, .08, 'pluck'], [280, 659, 990, .1, 'pluck'], [460, 784, 1046, .16, 'pluck']]
      : [[0, 196, 392, .1, 'pluck'], [200, 294, 588, .1, 'pluck'], [440, 392, 784, .14, 'pluck']],
    earth: encore
      ? [[0, 196, 196, .22, 'croak'], [270, 247, 247, .22, 'croak'], [560, 392, 392, .3, 'pluck']]
      : [[0, 147, 165, .22, 'croak'], [350, 196, 220, .28, 'croak']],
    air: encore
      ? [[0, 330, 990, .35], [420, 990, 660, .2], [710, 784, 1046, .22]]
      : [[0, 262, 784, .42], [540, 784, 988, .22]],
    water: encore
      ? [[0, 523, 392, .21, 'croak'], [280, 659, 494, .21, 'croak'], [600, 784, 587, .25, 'croak']]
      : [[0, 392, 294, .21, 'croak'], [300, 523, 392, .21, 'croak'], [610, 659, 494, .25, 'croak']],
    visions: encore
      ? [[0, 660, 660, .3], [140, 990, 990, .3], [480, 880, 880, .32, 'pluck']]
      : [[0, 660, 660, .25], [160, 990, 990, .25], [440, 740, 740, .3], [600, 1110, 1110, .3]],
    invisible: encore
      ? [[0, 1318, 1318, .1, 'pluck'], [220, 1568, 1568, .12, 'pluck'], [480, 392, 784, .28]]
      : [[0, 880, 220, .48], [650, 1318, 1318, .13, 'pluck']],
  };
  const phrase = phrases[school];
  const timers = new Set(), notes = new Set();
  let stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const end of notes) {
      try { end(); } catch { /* An already-ended note need not block the rest. */ }
    }
    notes.clear();
  }
  if (!phrase || typeof playSound !== 'function' || !Number.isInteger(friend) || friend < 0 || friend > 2) return stop;
  // Frog, Duck and Bear each answer at their own pitch, including in Music.
  const pitch = [1, 1.25, 1.5][friend];
  function play([, hz, end, duration, instrument]) {
    if (stopped) return;
    const cancel = playSound(hz * pitch, end * pitch, duration, instrument);
    if (typeof cancel === 'function') notes.add(cancel);
  }
  for (const note of phrase) {
    if (note[0] === 0) play(note);
    else {
      const timer = setTimeout(() => { timers.delete(timer); play(note); }, note[0]);
      timers.add(timer);
    }
  }
  return stop;
}
