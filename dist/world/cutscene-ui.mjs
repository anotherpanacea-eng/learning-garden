// Spec 682: Declarative cutscene UI presenter. Always skippable, reduced-motion safe, zero save mutation.
import {createCutscenePlayer} from './cutscene-core.mjs';

const byId = id => document.getElementById(id);

export function attachCutscene({
  read,
  stopHearing,
  playSound,
  reducedMotion,
  speakersUrl = './content/dialogue/speakers.json',
} = {}) {
  const strip = byId('cutscene-strip');
  const speakerEl = byId('cutscene-speaker');
  const noteEl = byId('cutscene-stage-note');
  const lineEl = byId('cutscene-line');
  const nextBtn = byId('cutscene-next');
  const hearBtn = byId('cutscene-hear');
  const skipBtn = byId('cutscene-skip');
  const statusEl = byId('cutscene-status');

  const cache = new Map();
  let speakersDoc = null;
  let player = null;
  let timer = null;
  let activeLine = null;
  let playing = false;
  let onComplete = null;
  let loadGen = 0;

  async function fetchJson(url) {
    if (cache.has(url)) return cache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(url, data);
    return data;
  }

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function finish() {
    loadGen++;
    clearTimer();
    stopHearing?.();
    if (statusEl) statusEl.textContent = '';
    if (player && !player.done) player.skip();
    player = null;
    activeLine = null;
    const cb = onComplete;
    onComplete = null;
    if (!playing) return;
    playing = false;
    if (strip) strip.hidden = true;
    cb?.();
  }

  function stepNote(step) {
    if (step.type === 'camera') return `Looking toward ${step.target}…`;
    if (step.type === 'walk') return `Walking to ${step.to}…`;
    if (step.type === 'react') return `${speakersDoc?.speakers?.[step.actor]?.name ?? step.actor} celebrates!`;
    if (step.type === 'wait') return 'A quiet moment…';
    return '';
  }

  function runCurrent() {
    clearTimer();
    stopHearing?.();
    if (statusEl) statusEl.textContent = '';
    if (!playing || !player) return;

    while (playing && player && !player.done) {
      const step = player.current();
      if (!step) {
        finish();
        return;
      }
      if (step.type === 'line') {
        activeLine = step;
        const meta = speakersDoc?.speakers?.[step.speaker];
        speakerEl.textContent = meta?.name ?? step.speaker;
        noteEl.textContent = '';
        lineEl.textContent = step.text;
        nextBtn.hidden = false;
        hearBtn.hidden = false;
        lineEl.focus({preventScroll: true});
        return;
      }
      activeLine = null;
      nextBtn.hidden = true;
      hearBtn.hidden = true;
      if (step.type === 'sound') {
        playSound?.(580);
        player.advance();
        continue;
      }
      const note = stepNote(step);
      if (note) noteEl.textContent = note;
      if (step.instant || !step.ms || step.ms <= 0) {
        player.advance();
        continue;
      }
      timer = setTimeout(() => {
        timer = null;
        if (!playing || !player) return;
        player.advance();
        runCurrent();
      }, step.ms);
      return;
    }
    finish();
  }

  async function play(cutsceneUrl, {onDone} = {}) {
    finish();
    const gen = ++loadGen;
    playing = true;
    onComplete = onDone ?? null;
    strip.hidden = false;
    speakerEl.textContent = 'Scene';
    noteEl.textContent = '';
    lineEl.textContent = '';
    nextBtn.hidden = true;
    hearBtn.hidden = true;
    skipBtn.hidden = false;
    skipBtn.focus({preventScroll: true});

    try {
      const [speakers, doc] = await Promise.all([
        speakersDoc ? Promise.resolve(speakersDoc) : fetchJson(speakersUrl),
        fetchJson(cutsceneUrl),
      ]);
      if (gen !== loadGen || !playing) return false;
      speakersDoc = speakers;
      const isReduced = Boolean(reducedMotion?.());
      player = createCutscenePlayer(doc, {reducedMotion: isReduced});
      runCurrent();
      return true;
    } catch {
      if (gen !== loadGen || !playing) return false;
      finish();
      return false;
    }
  }

  function skip() {
    if (!playing) return;
    finish();
  }

  nextBtn?.addEventListener('click', () => {
    if (!playing || !player || !activeLine) return;
    player.advance();
    runCurrent();
  });
  skipBtn?.addEventListener('click', () => skip());
  hearBtn?.addEventListener('click', () => {
    if (!playing || !activeLine) return;
    const cues = activeLine.line ? [activeLine.line] : [];
    void read?.(cues, activeLine.text, statusEl);
  });

  return {
    play,
    skip,
    get playing() { return playing; },
  };
}
