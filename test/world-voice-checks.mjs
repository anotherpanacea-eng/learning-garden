import assert from 'node:assert/strict';
import {SITES} from '../dist/world/core.mjs';
import {createReader, requestWords, localVoice} from '../dist/world/narration.mjs';
import {runtimePaths} from '../scripts/build-world-offline.mjs';

// Transcribed from the selected recordings. A recipe edit must not leave
// a child hearing a different number or amount from the pictured request.
const recorded = {
  barn: 'The dragons knocked our barn down! I need two moon petals, one acorn, and half a jug of water.',
  shopA: 'My shop is rubble! Can magic mend it? I need three moon petals, one mushroom, and half a jug of water.',
  cottage: 'My little house! Where will I sleep? I need two mushrooms, two acorns, and two thirds of a jug of water.',
  shopB: 'A dragon sat on my shop. Help! I need two shells, two moon petals, one mushroom, and three quarters of a jug of water.',
  boat: 'My boat is in bits! The island is waiting. I need three shells, two acorns, and one third of a jug of water.',
};
for (const site of SITES) assert.equal(requestWords(site), recorded[site.id], site.id);
for (const name of [...Object.keys(recorded), 'half', 'level']) {
  assert.ok(runtimePaths.includes('voices/' + name + '.mp3'), name);
}

const voices = [{localService: false, name: 'Online Natural', lang: 'en-US'},
  {localService: true, name: 'Premium', lang: 'es'}];
globalThis.window = {speechSynthesis: {getVoices: () => voices}};
assert.equal(localVoice(), undefined);
voices.push({localService: true, name: 'Standard', lang: 'en-US', default: true});
assert.equal(localVoice(), voices[2]);
voices.push({localService: true, name: 'Enhanced', lang: 'en-GB'});
assert.equal(localVoice(), voices[3]);
voices.push({localService: true, name: 'Premium', lang: 'en-US'});
voices.push({localService: false, name: 'Siri', lang: 'en-US'});
assert.equal(localVoice(), voices[4]);
voices.push({localService: true, name: 'Voice 2', voiceURI: 'com.apple.siri.en', lang: 'en-US'});
assert.equal(localVoice(), voices[6]);
voices.splice(0, voices.length, {localService:true, name:'Zarvox', lang:'en-US', default:true},
  {localService:true, name:'Samantha', lang:'en-US'});
assert.equal(localVoice(), voices[1]);
// Let a fallback recording finish naturally before the device voice returns.
let clip, utterance;
const status = {textContent: ''};
const reader = createReader(() => ({
  state: 'running', currentTime: 0, decodeAudioData: async () => ({duration: 2}),
  createBufferSource: () => (clip = {connect() {}, start() {}, stop() {}}),
}));
const fetchOriginal = globalThis.fetch;
globalThis.fetch = async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(0)});
try {
  assert.equal(await reader.read('barn', 'Full', status, false), true);
  status.textContent = 'Here’s the full story.';
  clip.onended();
  assert.equal(status.textContent, '');
  globalThis.SpeechSynthesisUtterance = class {};
  window.speechSynthesis.speak = line => { utterance = line; };
  await reader.read(null, 'Short', status, false);
  assert.equal(reader.busy, true);
  utterance.onend();
  assert.equal(reader.busy, false);
} finally {
  globalThis.fetch = fetchOriginal;
}

console.log('Recorded quantities agree with all five orders. Seven offline paths and local English fallback passed.');
