// Spec 682: Declarative cutscene UI presenter wired to stage camera, actor walk, reaction, and sound cue adapters.
import {createCutscenePlayer} from './cutscene-core.mjs';

const byId = id => document.getElementById(id);

function speakerDisplayName(speakersDoc, id) {
  const entry = speakersDoc?.speakers?.[id];
  if (typeof entry === 'string' && entry.trim()) return entry.trim();
  if (entry && typeof entry.name === 'string' && entry.name.trim()) return entry.name.trim();
  return id || 'Neighbour';
}

export function attachCutscene({
  read,
  stopHearing,
  playSound,
  reducedMotion,
  stage = null,
  speakersUrl = './content/dialogue/speakers.json',
  markersUrl = './content/cutscenes/markers.json',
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
  let markersDoc = null;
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
    if (!playing) return;
    stage?.cancel?.();
    if (statusEl) statusEl.textContent = '';
    if (player && !player.done) player.skip();
    player = null;
    activeLine = null;
    const cb = onComplete;
    onComplete = null;
    playing = false;
    if (strip) strip.hidden = true;
    cb?.();
  }

  function resolveMarker(name) {
    return stage?.resolveMarker?.(name, markersDoc) ?? null;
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
        speakerEl.textContent = speakerDisplayName(speakersDoc, step.speaker);
        noteEl.textContent = '';
        lineEl.textContent = step.text;
        nextBtn.hidden = false;
        hearBtn.hidden = false;
        lineEl.focus();
        lineEl.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
        return;
      }
      activeLine = null;
      nextBtn.hidden = true;
      hearBtn.hidden = true;
      const instant = Boolean(step.instant || !step.ms || step.ms <= 0);
      if (step.type === 'sound') {
        if (stage?.sound) stage.sound(step.cue);
        else playSound?.(580);
        player.advance();
        continue;
      }
      if (step.type === 'camera') {
        const pt = resolveMarker(step.target);
        stage?.camera?.(step.target, pt, instant ? 0 : step.ms);
        noteEl.textContent = '';
      } else if (step.type === 'walk') {
        const pt = resolveMarker(step.to);
        stage?.walk?.(step.actor, step.to, pt, instant ? 0 : step.ms);
        noteEl.textContent = `${speakerDisplayName(speakersDoc, step.actor)} steps outside.`;
      } else if (step.type === 'react') {
        stage?.react?.(step.actor, step.pose, instant ? 0 : step.ms);
        noteEl.textContent = `${speakerDisplayName(speakersDoc, step.actor)} cheers!`;
      } else if (step.type === 'wait') {
        noteEl.textContent = '';
      }
      if (instant) {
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
    if (playing) finish();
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
      const [speakers, markers, doc] = await Promise.all([
        speakersDoc ? Promise.resolve(speakersDoc) : fetchJson(speakersUrl),
        markersDoc ? Promise.resolve(markersDoc) : fetchJson(markersUrl),
        fetchJson(cutsceneUrl),
      ]);
      if (gen !== loadGen || !playing) return false;
      speakersDoc = speakers;
      markersDoc = markers;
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

  function advanceLine() {
    if (!playing || !player || !activeLine) return;
    player.advance();
    runCurrent();
  }

  nextBtn?.addEventListener('click', advanceLine);
  lineEl?.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && playing && activeLine) {
      e.preventDefault();
      if (e.repeat) return;
      advanceLine();
    }
  });
  strip?.addEventListener('keydown', e => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  skipBtn?.addEventListener('click', () => skip());
  hearBtn?.addEventListener('click', () => {
    if (!playing || !activeLine) return;
    const cues = activeLine.line ? [activeLine.line] : [];
    void read?.(cues, activeLine.text, statusEl);
  });
  window.addEventListener('resize', () => {
    if (!playing || !strip || strip.hidden) return;
    const dialog = strip.closest?.('dialog');
    const active = document.activeElement;
    const target = active && active !== document.body && (dialog ? dialog.contains(active) : strip.contains(active))
      ? active
      : lineEl;
    target?.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
  });

  return {
    play,
    skip,
    get playing() { return playing; },
  };
}
