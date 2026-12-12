// Read the same quantities shown by the pictures. A third of the jug may
// require two marks on the player's jug. Don't give away the conversion.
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
  return voices.find(v => /premium|enhanced|natural|neural/i.test(v.name)) ?? voices.find(v => v.default) ?? voices[0];
}

// A single tap owns the pending load, any playing source and its fallback.
// Stopping a read also disowns a decode that can't be aborted.
export function createReader(getContext) {
  let active;
  function stop() {
    const last = active;
    active = null;
    if (!last) return;
    last.controller.abort();
    last.source?.stop();
    if (last.utterance) window.speechSynthesis.cancel();
    last.status.textContent = '';
  }
  async function read(id, text, status) {
    stop();
    const reading = {controller: new AbortController(), status};
    active = reading;
    try {
      // Unlock in the click itself. Fetch whole files even on browsers
      // whose media elements would request byte ranges from the worker.
      const context = getContext();
      if (context.state !== 'running') await context.resume();
      if (active !== reading) return;
      const response = await fetch(new URL('./voices/' + id + '.mp3', import.meta.url), {signal: reading.controller.signal});
      if (!response.ok) throw new Error('Missing narration');
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (active !== reading) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => { if (active === reading) active = null; };
      source.start();
      reading.source = source;
      return;
    } catch {
      if (active !== reading) return;
    }
    function unavailable() {
      if (active === reading) status.textContent = 'Couldn’t play the voice. Try Hear again.';
    }
    try {
      const voice = localVoice();
      if (!voice) return unavailable();
      const line = new SpeechSynthesisUtterance(text);
      line.voice = voice;
      line.lang = voice.lang;
      line.onerror = unavailable;
      line.onend = () => { if (active === reading && !status.textContent) active = null; };
      reading.utterance = line;
      window.speechSynthesis.speak(line);
    } catch {
      unavailable();
    }
  }
  return {read, stop};
}
