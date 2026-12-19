import {worldStoryView} from './story-layer-core.mjs';

export function chapter(story) {
  const {act1, act2, act3, act4, act5, act6} = worldStoryView(story);
  if (act6.started || act5.ended) return 6;
  if (act5.started || act4.ended) return 5;
  if (act4.started || act3.ended) return 4;
  if (act3.started || act2.celebrated || act2.inherited) return 3;
  return act1.earned || act1.inherited ? 2 : 1;
}

export function attachScore(round, context, muted, reader) {
  const help = document.querySelector('#header-buttons details');
  const replay = document.getElementById('score-replay');
  const switches = document.querySelectorAll('[data-score]');
  const heard = new Set();
  let enabled = false, current;
  try { enabled = sessionStorage.getItem('willowbank-score') === '1'; } catch { /* Visit only. */ }

  function stop() {
    const old = current;
    current = null;
    old?.controller.abort();
    old?.source?.stop();
  }

  function eligible(track) {
    if (!enabled || muted() || document.hidden || reader.busy || document.body.dataset.visit !== 'playing') return false;
    // A Moment belongs to the result just reached, even when that advances the chapter.
    if (track.host) return track.host.open && track.host.isConnected;
    return !document.querySelector('dialog[open]') && chapter(round.story) === track.act;
  }

  async function play(act, kind, host, fallback) {
    stop();
    const track = {act, host, controller: new AbortController()};
    // The boat chime can still acknowledge a send while a voice owns the reader.
    function chime() {
      if (fallback && host.open && host.isConnected && !muted() && !document.hidden &&
          document.body.dataset.visit === 'playing') fallback();
    }
    if (!eligible(track)) return chime();
    current = track;
    try {
      const ctx = context();
      if (ctx.state !== 'running') await ctx.resume();
      if (current !== track) return;
      const url = new URL('./music/0' + act + '-' + kind + '.mp3', import.meta.url);
      const response = await fetch(url, {signal: track.controller.signal});
      if (!response.ok) throw new Error('Missing cue');
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (current !== track) return;
      if (!eligible(track)) {
        stop();
        return chime();
      }
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      source.buffer = buffer;
      source.loop = kind === 'Place';
      const volume = host ? .72 : .46;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + (source.loop ? 1.2 : .025));
      if (!source.loop) {
        gain.gain.setValueAtTime(volume, now + buffer.duration * .94);
        gain.gain.linearRampToValueAtTime(0, now + buffer.duration);
      }
      source.connect(gain).connect(ctx.destination);
      source.onended = () => {
        if (current !== track) return;
        current = null;
        if (kind === 'Theme' && eligible(track)) void play(act, 'Place');
      };
      source.start();
      track.source = source;
      if (kind === 'Theme') heard.add(act);
    } catch {
      if (current !== track) return;
      current = null;
      chime();
    }
  }

  function walking() {
    if (!enabled || current || help.open || muted() || document.hidden) return;
    const act = chapter(round.story);
    void play(act, heard.has(act) ? 'Place' : 'Theme');
  }

  function sync() {
    for (const control of switches) control.checked = enabled;
    replay.hidden = !enabled;
    replay.disabled = muted();
  }
  sync();
  for (const control of switches) {
    control.addEventListener('change', () => {
      enabled = control.checked;
      try { sessionStorage.setItem('willowbank-score', enabled ? '1' : '0'); } catch { /* Visit only. */ }
      stop();
      sync();
    });
  }
  replay.onclick = () => {
    help.open = false;
    help.querySelector('summary').focus();
    reader.stop();
    void play(chapter(round.story), 'Theme');
  };
  document.addEventListener('pointerup', event => {
    if (event.button === 0 && event.isPrimary && event.target.closest?.('#game canvas, #thumbstick')) walking();
  });
  window.addEventListener('keydown', event => {
    if (!event.repeat && !event.altKey && !event.metaKey && !event.ctrlKey && event.key.startsWith('Arrow')) walking();
  });
  // A film can replace the celebration inside the very same dialog.
  document.addEventListener('click', event => {
    if (event.target.closest?.('#wick-bell') ||
        (current?.host && event.target.closest?.('button, summary, a, input, select'))) stop();
  }, true);
  // Includes the later acts and preferences, whose dialogs are created on demand.
  new MutationObserver(changes => {
    if (!current) return;
    for (const {target} of changes) {
      if (target.tagName === 'DIALOG' && (target.open ? target !== current.host : target === current.host)) {
        stop();
        break;
      }
    }
  }).observe(document.body, {subtree: true, attributeFilter: ['open']});

  return {
    stop, sync,
    reset() { stop(); heard.clear(); },
    moment(act, host, fallback) {
      void play(act, 'Moment', host, fallback);
    },
  };
}
