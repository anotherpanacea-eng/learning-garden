// LG-160: story facts the six-act script read found broken. Each check reads the
// shipped copy, so a later edit that reopens a break fails here by name.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const json = path => JSON.parse(read(path));
let n = 0;
const ok = (value, message) => { assert.ok(value, message); n++; };
const has = (text, words, message) => ok(text.includes(words), message);
const lacks = (text, words, message) => ok(!text.includes(words), message);

const strings = {
  ...json('dist/world/content/strings.acts12.en.json'),
  ...json('dist/world/content/strings.acts36.en.json'),
};
const all = Object.values(strings).join('\n');
const actThree = read('dist/world/content/act-three.json');

// Spec 120: Dot is the postmaster; the mill belongs to the miller.
const mill = read('content/world/dialogue/acts36/mill.ink');
lacks(mill, '#speaker:dot', 'no Act III-VI mill line is spoken by Dot');
ok((mill.match(/#speaker:miller/g) ?? []).length === 6, 'all six mill lines belong to the miller');
for (const file of ['speakers.json', 'acts12-speakers.json', 'acts36-speakers.json']) {
  const speakers = json('dist/world/content/dialogue/' + file).speakers;
  ok(speakers.miller === 'Miller', file + ' names the miller');
  // The world has one guide, so the companion's label matches her name in the pages.
  ok(speakers.guide === 'Mira', file + ' shows the guide as Mira');
}

// Otter runs the ferry; Dot only sewed its flag.
lacks(all + actThree, 'Dot’s ferry', 'the ferry is never Dot’s (curly)');
lacks(all + actThree, "Dot's ferry", 'the ferry is never Dot’s (straight)');

// The letter comes one way: a courier on the bridge road, as the film shows.
lacks(all, 'boat from Vadoalto left a sealed letter', 'the supper does not send the letter by boat');
has(read('dist/town-film.mjs'), 'comes up the bridge road', 'the film caption still matches the burned-in frame');
has(strings['cutscene.supper.2'], 'bridge road', 'the supper line agrees with the film');

// The pages dry on the bakery windowsill.
has(strings['farm.page_1'], 'bakery', 'Page One comes up from the bakery');
lacks(strings['a36.farm.act3_keeper'], 'in my parcel', 'Page Three is not still in the parcel');
lacks(actThree, 'by the stove', 'Page Three does not dry by the mill stove');

// The parcel is brown paper. Oilcloth would have kept it dry.
lacks(all, 'oilcloth', 'no world line wraps the parcel in oilcloth');

// Act VI says where Page 6 came from.
has(read('dist/world/act-six-journey.mjs'), 'I kept it back', 'Hollis explains the last page');

// The Sponge was drained about 18 years ago: the orchard keeper half-remembers.
const orchard = read('dist/world/content/orchard.json');
lacks(orchard, 'Grandad', 'the orchard was planted within the keeper’s lifetime');
lacks(read('dist/act-two-content.mjs'), 'has never heard of the marsh', 'Act II does not say the marsh is unknown');

// Joshua 2026-12-23: the marsh heron is not Hollis, who stays away until Act VI.
has(strings['marsh.quiet_1'], 'young grey heron', 'the Act I marsh heron is a young bird');

// Joshua 2026-12-23: Nuria and Léon can be met early; Act III introduces them
// formally and recognises the earlier meetings.
lacks(actThree, 'Nobody’s gone in years', 'Act III does not say nobody travels upstream');
has(actThree, 'Pip knows her from the river market', 'Nuria’s Act III introduction recognises the market');
has(actThree, 'his bell boat', 'Léon’s Act III introduction recognises the bell boat');

// Bramble’s grandmother is revealed at the birthday, not on day one.
lacks(strings['ribbon.open_why'], 'grandmother', 'day one dodges the ribbon question');
// The orchard belongs to the orchard keeper.
lacks(strings['a36.ribbon.act4_1'], 'my orchard', 'Bramble does not own the orchard');

// A mountain brook has no tide.
ok(!/\btides?\b/i.test(all), 'no dialogue line mentions a tide');
ok(!/\btides?\b/i.test(read('dist/world/plan-ahead.mjs')), 'the planning puzzle waits for the ferry, not a tide');

// Small geography and timing fixes.
lacks(actThree, 'half a day by boat', 'Vadoalto is a morning by boat, as Nuria says');
lacks(strings['a36.cutscene.act3.1'], 'across Willow Bridge', 'boats travel under the bridge');
lacks(strings['cafe.celebrated_1'], 'Willow Brook goes next', 'the café asks where the town goes next');
lacks(read('dist/world/world.mjs'), 'To be continued', 'the dragon egg no longer promises a sequel');
lacks(read('dist/world/act-five-props.mjs'), 'barn fall', 'the Gazette reports the roof, not a fallen barn');
lacks(read('dist/world/content/market-rate.json'), 'sits down', 'the baker laughs until she sits once, in Act III');
const taglines = Object.values(json('dist/world/content/reed-post.json').taglines);
ok(taglines.filter(line => line.includes('The hat is back')).length <= 1, 'reed post varies its hat taglines');

// Every compiled dialogue file still names only registered speakers.
const registered = new Set(Object.keys(json('dist/world/content/dialogue/speakers.json').speakers));
for (const folder of ['stops', 'acts36']) {
  for (const file of readdirSync(new URL('content/world/dialogue/' + folder + '/', root))) {
    if (!file.endsWith('.ink')) continue;
    for (const [, speaker] of read('content/world/dialogue/' + folder + '/' + file).matchAll(/#speaker:([^\s#]+)/g)) {
      ok(registered.has(speaker), folder + '/' + file + ' speaker ' + speaker + ' is registered');
    }
  }
}

console.log(`Story breaks: ${n} checks passed.`);
