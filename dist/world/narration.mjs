// Read the same quantities shown by the pictures. A third of the jug may
// require two marks on the player's jug. Don't give away the conversion.
import {cues} from './voices/cues.mjs';
import {INGREDIENTS} from './core.mjs';

export function requestWords(site) {
  const count = ['zero', 'one', 'two', 'three'];
  const items = Object.entries(site.recipe.items).map(([item, n]) => {
    const noun = INGREDIENTS[item][n === 1 ? 'name' : 'many'].replace('moonpetal', 'moon petal');
    return (count[n] ?? n) + ' ' + noun;
  });
  const water = {'1/2': 'half a jug', '2/3': 'two thirds of a jug', '3/4': 'three quarters of a jug', '1/3': 'one third of a jug'};
  return site.ask + ' I need ' + items.join(', ') + ', and ' + water[site.recipe.water.join('/')] + ' of water.';
}

export function localVoice() {
  const voices = (window.speechSynthesis?.getVoices() ?? []).filter(v => v.localService && /^en(?:-|$)/i.test(v.lang));
  // Safari can expose a different list from the device’s speech settings.
  const named = pattern => voices.find(v => pattern.test(v.name + ' ' + (v.voiceURI ?? '')));
  const ordinary = voices.filter(v => !/novelty|eloquence|zarvox|bad news|trinoids|bubbles|whisper|hysterical|bells|boing|cellos|organ\b|jester/i.test(v.name + ' ' + (v.voiceURI ?? '')));
  return named(/\bsiri\b/i) ?? named(/premium|natural|neural/i) ?? named(/enhanced/i) ??
    ordinary.find(v => v.default) ?? ordinary[0] ?? voices[0];
}

// A tap owns its fetches, scheduled phrases and any local fallback. A
// superseded decode can finish but must never start speaking.
export function createReader(getContext) {
  let active;
  function silence(reading) {
    reading.controller.abort();
    for (const source of reading.sources) source.stop();
    reading.sources.length = 0;
    if (reading.utterance) window.speechSynthesis.cancel();
  }
  function stop(status) {
    if (!active || (status && active.status !== status)) return;
    const last = active;
    active = null;
    silence(last);
    if (last.status) last.status.textContent = '';
    last.music?.finish();
  }
  async function read(id, text, status, muted, music, recover) {
    stop();
    const reading = {controller: new AbortController(), sources: [], status, music};
    active = reading;
    if (muted) {
      if (music) stop();
      reading.unavailable = true;
      if (status) status.textContent = 'Sound is off.';
      return;
    }
    if (id) {
      try {
        // Unlock on tap, then decode only the tracks for this reading.
        const context = getContext();
        if (context.state !== 'running') await context.resume();
        if (active !== reading) return;
        const parts = Array.isArray(id) ? id.map(key => cues[key]) : [[id, 0]];
        const tracks = new Map();
        for (const [name] of parts) {
          if (tracks.has(name)) continue;
          const url = music?.url ?? new URL('./voices/' + name + '.mp3', import.meta.url);
          const response = await fetch(url, {signal: reading.controller.signal});
          if (!response.ok) throw new Error('Missing narration');
          tracks.set(name, await context.decodeAudioData(await response.arrayBuffer()));
          if (active !== reading) return;
        }
        // Schedule only after we have the entire passage, including counts.
        let when = context.currentTime;
        for (const [name, offset, duration] of parts) {
          const source = context.createBufferSource();
          source.buffer = tracks.get(name);
          const length = duration ?? source.buffer.duration;
          if (offset + length > source.buffer.duration + .04) throw new Error('Incomplete narration');
          source.connect(context.destination);
          source.start(when, offset, length);
          reading.sources.push(source);
          when += length;
        }
        reading.sources.at(-1).onended = () => {
          if (active !== reading) return;
          active = null;
          // The full-story notice belongs only to this playback.
          if (status && !music) status.textContent = '';
          music?.finish();
        };
        // True only when this tap's recording was scheduled. Every other outcome resolves undefined.
        return true;
      } catch {
        if (active !== reading) return;
        if (music) {
          stop();
          status.textContent = 'The tune couldn’t play. Try again.';
          return;
        }
        silence(reading);
      }
    }
    function unavailable() {
      if (active !== reading) return;
      if (recover) return recover();
      reading.unavailable = true;
      if (status) status.textContent = text + ' Couldn’t play the voice. Try Hear again.';
    }
    try {
      const voice = localVoice();
      if (!voice) return unavailable();
      const line = new SpeechSynthesisUtterance(text);
      line.voice = voice;
      line.lang = voice.lang;
      // A listed voice can still fail to speak. Offer the recording when there is one.
      line.onerror = unavailable;
      line.onend = () => { if (active === reading && !status?.textContent) active = null; };
      reading.utterance = line;
      window.speechSynthesis.speak(line);
    } catch {
      unavailable();
    }
  }
  // A music track shares the exclusive audio slot, never the speech fallback.
  function music(clip, status, muted, finish) {
    status.textContent = '';
    return read(clip, '', status, muted, {url: new URL('./music/' + clip + '.mp3', import.meta.url), finish});
  }
  function stopMusic() {
    if (active?.music) stop();
  }
  return {read, stop, music, stopMusic, get busy() { return !!active && !active.unavailable; }};
}
