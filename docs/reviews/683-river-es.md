# Act III river post · Spanish in Spain

## LG-110 · Companion B · 19 December 2026

The second pass covers the actual market and the optional reverse courier. The earlier decision below applies to its historical text only. Each panel read a complete language packet in isolation. Follow [spec 117](../specs/117-spanish-river-market.md) again if the reviewed lines change. No new language audio. English support stays visible when muted.

Both routes are invitations. A named recipient and a gloss let a player participate entirely in English. Dot asks for a measurement in one direction and yesterday’s weather in the other. The letter itself gives a landmark. Keep this support, the optional check, and the freedom to send a different draft. Neither an offer nor a match earns language credit. The question about yesterday is a request for information, never a claim that rain fell. Nuria both draws and reads the post. The clue and the response can therefore use different verbs. The guide uses “height” to connect the request to “How high”. “River level” is also reasonable.

Keep the short call and simple glosses. The market and seed exchange refer to different goods. The Weekly market is the orchard activity, so the return label names the destination and the outcome names the activity. Keep the preterite for the earlier rise, the comma for direct address, and English quotation marks. Show “Reed (carrizo)” and distinguish drained soil from dry ground. Keep the article with agua without adding a grammar lesson. No plural address occurs here. The deliberate ustedes convention would need a formal context if it appeared in Spain.

### Selected wording · B

#### Complete prompt and reviewed text

```text
Independent language panel. No tools, no external actions. Review ONLY Spanish as used in Spain. Explicitly address the project's deliberate ustedes policy where applicable. Include the market call and the seed exchange. Other language for context only. Read the complete companion and its English interface. Each chapter shows its short introduction in the overview. The longer passages in this packet are author context only. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
LG-112 companion B, 2026-12-19. No new recorded or synthesized language. The letters and seed cards use visible text. Only the market has English Hear, which skips foreign phrases. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
{
 "title": "The floating market",
 "place": "Lake ferry",
 "short": [
  "Trade apple baskets for reed bundles at Dot’s ferry. Can you patch the roof and save supper?"
 ],
 "longer": [
  "One morning there are boats at the landing: flat, wide boats from Vadoalto, loaded with reed baskets, round loaves as big as cartwheels, and jars of dark honey.",
  "The traders call out their wares in Spanish and English. “¡Pan, cestas, miel!” Bread, baskets, honey. Pip tries to trade one apple for one loaf. The baker from Vadoalto laughs so hard she has to sit down. “One of your apples,” she says, “for one of my loaves? We’ll need to talk about sizes.”"
 ],
 "offerLabel": "Offer this load",
 "offeredLabel": "Load offered",
 "kept": "Dot has your plan for the boat.",
 "guide": "Put 3 apple baskets on the mat to trade for 2 reed bundles."
}
{
 "title": "The seed exchange",
 "place": "Old marsh",
 "short": [
  "Vadoalto grows a tall reed that loves wet ground. Willowbank grows apples. Each wants what the other has."
 ],
 "longer": [
  "Nuria comes down on one of the boats, carrying a bundle of tall green reeds taller than she is. “Carrizo,” she says. “Reed. We grow it by the river, where the ground is always wet. It’s good for baskets and roofs, and it doesn’t mind a flood.”",
  "The orchard keeper looks at the reeds, then towards the low corner of her orchard, then back at the reeds. Vadoalto wants apple seedlings; their orchard was flattened in the storm. Willowbank wants reed for baskets and roofs. Everyone wants honey."
 ],
 "offerLabel": "Offer the seedling bundles",
 "offeredLabel": "Seedling bundles offered",
 "kept": "Nuria adds your packing plan to her list.",
 "guide": "Nuria needs one bundle of four seedlings in each crate. How many crates should she take? Try packing the same order a different way."
}
{
 "title": "Letters up and down the river",
 "place": "Les Saules & Vadoalto",
 "short": [
  "Letters go up the river to Nuria in Vadoalto and down the river to Léon in Les Saules. Some are in Spanish. Some are in French."
 ],
 "longer": [
  "Once the path is open, letters start to travel. Nuria writes from upstream, half in Spanish and half in English, with drawings of her flood post in the margins. Then a letter arrives from the other direction: Léon, who keeps the ferry at Les Saules, where Willow Brook meets the big river. His letters are in French and English and always slightly damp.",
  "“Willowbank is in the middle,” says Dot, sorting the post. “Everyone’s letters come through us.” She says it as if she’s just been given an important job. She has."
 ],
 "offerLabel": "Offer the river letters",
 "offeredLabel": "River letters offered",
 "kept": "Dot puts your draft in the postbag.",
 "guide": "Dot needs a water height from upstream and yesterday’s weather from downstream. Which letter will you answer?"
}
From Vadoalto · Nuria (ES / EN)
“El río subió mucho.” The river rose a lot. Nuria drew her flood post in the margin.
From Les Saules · Léon (FR / EN)
“L’eau a touché le pont.” The water touched the bridge.
<strong>River words:</strong> river · el río · la rivière<br>water · el agua · l’eau<br>bridge · el puente · le pont
Draft displays the selected options joined with ·. Reply greeting, topic, question in pairs:
Bonjour, Léon
Hola, Nuria
About your bridge
About your flood post
Did it rain there yesterday?
How high did the river rise?
Check reply card / Guide the courier home / Close. The new courier button is optional and available before selecting any cards. It opens the reverse High Ford walk with a guide, keeps the draft intact and never offers or scores a reply. The way home crosses the ford, turns left at gold and right at blue. No translation of these optional English instructions is required. All feedback variants:
      const downstream = cards.greeting === 'bonjour-leon';
      if (result.ok) {
        statusText = downstream
          ? 'Dot has a letter for Léon downstream about rain at the bridge.'
          : 'Dot has a letter for Nuria upstream about the river level.';
        audio.playSound?.(587);
      } else if (result.missingSlots.length) {
        statusText = `Choose a card for ${result.missingSlots.join(', ')}.`;
        audio.playSound?.(440);
      } else {
        const address = downstream ? 'Your greeting is for Léon downstream.' : 'Your greeting is for Nuria upstream.';
        const clues = [];
        if (result.mismatchSlots.includes('topic')) clues.push(downstream ? 'Léon wrote about the bridge.' : 'Nuria reads the flood post.');
        if (result.mismatchSlots.includes('question')) clues.push(downstream ? 'Dot wonders about the rain.' : 'Dot still needs the height.');
        statusText = [address, ...clues, 'You can still offer your own draft.'].join(' ');
        audio.playSound?.(440);
      }

Start Act III from Nuria’s upstream letter when you want to gather offers here. Playing here always works on any farm.
Seed illustration: Wet marsh edge · Reed (carrizo) thrives in wet soil / Sunny hillside · Apple seedlings need drained soil.

Visible market text. One mat, fixed rate, optional story offer even with one loose basket. Only after Act III starts, alongside the English rate and roof request, the boat traders call:
¡Pan, cestas, miel! Bread, baskets, honey.
There is no loaf exchange. The opening joke concerns a separate loaf, not the three-basket lot. The market copy is below. Static strings use the quantities on the mat. Hints and examples are optional.
{
  "opening": "“One apple for that cartwheel loaf?” The baker laughs so hard she sits down.",
  "order": "Put 3 apple baskets on the mat to trade for 2 reed bundles.",
  "requests": "Dot needs 4 bundles for the roof. Can the keeper take 3 baskets home for supper too?",
  "choice": "“Four for the roof!” calls Dot. “Are those last three going home?”",
  "parked": "Dot can patch the roof. The keeper has supper in the skiff.",
  "nine": "Dot tucks 2 extra bundles under cover. The supper boat is empty. The keeper finds one more basket.",
  "ten": "The keeper asks, “Where shall we leave this one?”",
  "question": "Pip has three more baskets. “Three more than we started with. Three more bundles?”",
  "twelve": "“Two more!” Pip counts the pairs again. “Two, four, six, eight.”",
  "landing": "Dot keeps the basket at the landing for this visit.",
  "orchard": "The keeper takes the basket to the Weekly market for this visit.",
  "later": "One basket waits. You can try a fresh day.",
  "hints": [
    "Count the baskets left on the bank. Can they fill the mat?",
    "Each full mat sends one pair of bundles. Count the pairs.",
    "Does the last basket fill a mat?"
  ],
  "demo": [
    "I traded 6 baskets. Two full mats brought me 2 pairs of bundles.",
    "I give one pair back. See the 3 baskets back on my bank?",
    "I put all 3 on the mat again. My pair comes back. Now I have 4 bundles."
  ]
}
Visible load actions: Place a basket / Take one back / Pull a lot apart / Set these aside for supper / Put them back / Add one more basket / Fresh market day / Bring Pip's three more / Leave it at the landing / Bring it back to the orchard / Decide later / Show me / A hint / Back to my baskets / Hear / Leave it. English stock labels: on the bank, in the skiff, Trade mat, lots, bundles, baskets waiting.
Visible seed exchange text alongside the guide:
“Carrizo,” says Nuria. “Reed. We grow it by the river, where the ground is always wet.”
Wet ground · Reed / Drained soil · Apple
Wet marsh edge · Reed (carrizo) thrives in wet soil / Sunny hillside · Apple seedlings need drained soil
```

#### Anthropic · Claude Opus

```text
# Spanish (Spain) panel: LG-112 companion B

**Verdict:** No blockers. Confidence is high.

**The ustedes policy** doesn't come into play. None of the Spanish lines address a group, so no ustedes or vosotros form appears and nothing needs to change.

**Market call:** «¡Pan, cestas, miel!» is natural Peninsular market shouting, and the gloss "Bread, baskets, honey." matches it word for word. *Cestas* and *cestos* are both normal in Spain. Keep it. The call doesn't hint at any answer, because the rate is shown in English.

**Seed exchange:** «Carrizo» is correct for the common wet-ground reed in Spain (*Phragmites*). "Reed" is a fair gloss for a beginner, and "Reed (carrizo) thrives in wet soil" is accurate. The load is light. Fine.

**Letters, both destinations:**
- «El río subió mucho.» / "The river rose a lot." is correct and natural. It pairs clearly with "How high did the river rise?"
- «Hola, Nuria» is fine.
- Upstream reply (Hola, flood post, river height): coherent.
- Downstream reply (Bonjour, bridge, rain): coherent, and it doesn't depend on any Spanish.
- The feedback steers players to the right pieces without scoring them. Fine.
- Giveaways: the reply cards are English, and Dot's guide names which way each letter is going. That is acceptable for story play.

**River words:**
- *el río* and *el puente* are fine.
- *el agua* is correct, but a beginner may read *el* as meaning the noun is masculine. A preference, not a blocker: write "el agua (f.)", or leave it as is.

**Preference only:** Spanish print in Spain often uses «» quotation marks. The curly quotes are acceptable in an English-frame companion.

**Accents and spelling:** río, subió and ¡…! are all correct. No regional problems.
```

#### Google · Gemini Neon High

```text
**Blockers:** None. No Spanish errors, regional mismatches, or misleading glosses.

**What is fine (Spain Spanish):**
- **Market call:** `¡Pan, cestas, miel!` is natural in Spain (`cestas` fits Peninsular usage better than *canastas*), properly punctuated, and accurately glossed.
- **Seed exchange:** `Carrizo` is the exact Iberian term for river reed, accurately glossed as “Reed.”
- **Letters & glossary:** `El río subió mucho.`, `el río`, `el agua`, `el puente`, and `Hola, Nuria` are accurate and well-glossed (including `el agua`). Beginner load is light and suitable without audio.

**`Ustedes` policy:** Not triggered—no Spanish second-person pronouns or verbs appear, avoiding any Peninsular clash. If future Spain-facing lines address Nuria or traders directly, `ustedes` sounds non-Peninsular outside western Andalusia/Canaries (standard Spain uses `vosotros`; `tú` fits peers).

**Preferences:**
- **Past tense (Spain):** `El río subió mucho.` works for an earlier flood; if describing *today’s* rise in northern/central Spain, `El río ha subido mucho.` is slightly more idiomatic.
- **Both destinations & giveaways:** Both upstream (Nuria) and downstream (Léon) paths and feedback work cleanly. Because greeting cards include names (`Hola, Nuria` / `Bonjour, Léon`) alongside full English glosses, both destinations are solvable purely in English. Fine for no-assessment story play; to encourage minimal Spanish recall, use `Hola` / `Bonjour` without names.

**Confidence:** High (95%).
```

#### OpenAI · Codex Astra 6.3

```text
**Spain Spanish — Pass. No linguistic blockers. High confidence.**

- **Market.** “¡Pan, cestas, miel!” is a natural, lively vendor’s call in Spain. “Bread, baskets, honey” is accurate. *Cestas* works well for the goods described. The separate loaf joke creates no Spanish-language confusion.
- **Seed exchange.** *Carrizo* is appropriate for the wetland reed described. “Reed” is a sound beginner gloss, though broader than the Spanish term. The illustration reinforces its meaning effectively.
- **Letters.** “El río subió mucho” is idiomatic and accurately translated. “Hola, Nuria” correctly includes the vocative comma. *El río, el agua, el puente* are correct. No need to explain feminine *agua* at this stage.
- **Ustedes policy.** Fully compatible. No Spanish plural address occurs. Spain’s usual informal *vosotros* preference therefore presents no conflict with the project’s deliberate *ustedes* policy.

**Minor interface findings**

- Both destinations work. Nuria’s drawing and Léon’s bridge reference identify their topics. The guide effectively supplies both questions, and mismatch feedback supplies answers. Appropriate scaffolding for optional story play, though neither path requires Spanish comprehension.
- Consider “Nuria drew her flood post” instead of “Nuria reads the flood post.” It matches the visible evidence.
- “Bring it back to the orchard” conflicts with the Weekly market outcome. Change to “Take it to the Weekly market.”

Beginner reading load is modest. No pronunciation dependency.
```

### Earlier trial · A

The first trial exposed both matches in the guide and left the flood post outside the visible letter. B puts the post in the letter and asks for news in each direction without matching each name to a reply. All readers received the revision independently. The second packet also corrects the description of English audio.

#### Complete prompt and reviewed text

```text
Independent language panel. No tools, no external actions. Review ONLY Spanish as used in Spain. Explicitly address the project's deliberate ustedes policy where applicable. Include the market call and the seed exchange. Other language for context only. Read the complete companion and its English interface. Each chapter shows its short introduction in the overview. The longer passages in this packet are author context only. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
LG-112 scratch companion A, 2026-12-19. No new recorded or synthesized language. The English interface includes a visible-text Hear button that skips foreign phrases. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
{
 "title": "The floating market",
 "place": "Lake ferry",
 "short": [
  "Trade apple baskets for reed bundles at Dot’s ferry. Can you patch the roof and save supper?"
 ],
 "longer": [
  "One morning there are boats at the landing: flat, wide boats from Vadoalto, loaded with reed baskets, round loaves as big as cartwheels, and jars of dark honey.",
  "The traders call out their wares in Spanish and English. “¡Pan, cestas, miel!” Bread, baskets, honey. Pip tries to trade one apple for one loaf. The baker from Vadoalto laughs so hard she has to sit down. “One of your apples,” she says, “for one of my loaves? We’ll need to talk about sizes.”"
 ],
 "offerLabel": "Offer this load",
 "offeredLabel": "Load offered",
 "kept": "Dot has your plan for the boat.",
 "guide": "Put 3 apple baskets on the mat to trade for 2 reed bundles."
}
{
 "title": "The seed exchange",
 "place": "Old marsh",
 "short": [
  "Vadoalto grows a tall reed that loves wet ground. Willowbank grows apples. Each wants what the other has."
 ],
 "longer": [
  "Nuria comes down on one of the boats, carrying a bundle of tall green reeds taller than she is. “Carrizo,” she says. “Reed. We grow it by the river, where the ground is always wet. It’s good for baskets and roofs, and it doesn’t mind a flood.”",
  "The orchard keeper looks at the reeds, then towards the low corner of her orchard, then back at the reeds. Vadoalto wants apple seedlings; their orchard was flattened in the storm. Willowbank wants reed for baskets and roofs. Everyone wants honey."
 ],
 "offerLabel": "Offer the seedling bundles",
 "offeredLabel": "Seedling bundles offered",
 "kept": "Nuria adds your packing plan to her list.",
 "guide": "Nuria needs one bundle of four seedlings in each crate. How many crates should she take? Try packing the same order a different way."
}
{
 "title": "Letters up and down the river",
 "place": "Les Saules & Vadoalto",
 "short": [
  "Letters go up the river to Nuria in Vadoalto and down the river to Léon in Les Saules. Some are in Spanish. Some are in French."
 ],
 "longer": [
  "Once the path is open, letters start to travel. Nuria writes from upstream, half in Spanish and half in English, with drawings of her flood post in the margins. Then a letter arrives from the other direction: Léon, who keeps the ferry at Les Saules, where Willow Brook meets the big river. His letters are in French and English and always slightly damp.",
  "“Willowbank is in the middle,” says Dot, sorting the post. “Everyone’s letters come through us.” She says it as if she’s just been given an important job. She has."
 ],
 "offerLabel": "Offer the river letters",
 "offeredLabel": "River letters offered",
 "kept": "Dot puts your draft in the postbag.",
 "guide": "Dot wants river news. Write to Nuria upstream about the flood mark, or ask Léon downstream about rain at the bridge."
}
From Vadoalto · Nuria (ES / EN)
“El río subió mucho.” The river rose a lot.
From Les Saules · Léon (FR / EN)
“L’eau a touché le pont.” The water touched the bridge.
<strong>River words:</strong> river · el río · la rivière<br>water · el agua · l’eau<br>bridge · el puente · le pont
Draft displays the selected options joined with ·. Reply greeting, topic, question in pairs:
Bonjour, Léon
Hola, Nuria
About your bridge
About your flood post
Did it rain there yesterday?
How high did the river rise?
Check reply card / Guide the courier home / Close. The new courier button is optional and available before selecting any cards. It opens the reverse High Ford walk with a guide, keeps the draft intact and never offers or scores a reply. The way home crosses the ford, turns left at gold and right at blue. No translation of these optional English instructions is required. All feedback variants:
      const downstream = cards.greeting === 'bonjour-leon';
      if (result.ok) {
        statusText = downstream
          ? 'Dot has a letter for Léon downstream about rain at the bridge.'
          : 'Dot has a letter for Nuria upstream about the river level.';
        audio.playSound?.(587);
      } else if (result.missingSlots.length) {
        statusText = `Choose a card for ${result.missingSlots.join(', ')}.`;
        audio.playSound?.(440);
      } else {
        const address = downstream ? 'Your greeting is for Léon downstream.' : 'Your greeting is for Nuria upstream.';
        const clues = [];
        if (result.mismatchSlots.includes('topic')) clues.push(downstream ? 'Léon wrote about the bridge.' : 'Nuria reads the flood post.');
        if (result.mismatchSlots.includes('question')) clues.push(downstream ? 'Dot wonders about the rain.' : 'Dot still needs the height.');
        statusText = [address, ...clues, 'You can still offer your own draft.'].join(' ');
        audio.playSound?.(440);
      }

Start Act III from Nuria’s upstream letter when you want to gather offers here. Playing here always works on any farm.
Seed illustration: Wet marsh edge · Carrizo reed thrives in wet soil / Sunny hillside · Apple seedlings need drained soil.

Visible market text. One mat, fixed rate, optional story offer even with one loose basket. Only after Act III starts, alongside the English rate and roof request, the boat traders call:
¡Pan, cestas, miel! Bread, baskets, honey.
There is no loaf exchange. The opening joke concerns a separate loaf, not the three-basket lot. The market copy is below. Static strings use the quantities on the mat. Hints and examples are optional.
{
  "opening": "“One apple for that cartwheel loaf?” The baker laughs so hard she sits down.",
  "order": "Put 3 apple baskets on the mat to trade for 2 reed bundles.",
  "requests": "Dot needs 4 bundles for the roof. Can the keeper take 3 baskets home for supper too?",
  "choice": "“Four for the roof!” calls Dot. “Are those last three going home?”",
  "parked": "Dot can patch the roof. The keeper has supper in the skiff.",
  "nine": "Dot tucks 2 extra bundles under cover. The supper boat is empty. The keeper finds one more basket.",
  "ten": "The keeper asks, “Where shall we leave this one?”",
  "question": "Pip has three more baskets. “Three more than we started with. Three more bundles?”",
  "twelve": "“Two more!” Pip counts the pairs again. “Two, four, six, eight.”",
  "landing": "Dot keeps the basket at the landing for this visit.",
  "orchard": "The keeper takes the basket to the Weekly market for this visit.",
  "later": "One basket waits. You can try a fresh day.",
  "hints": [
    "Count the baskets left on the bank. Can they fill the mat?",
    "Each full mat sends one pair of bundles. Count the pairs.",
    "Does the last basket fill a mat?"
  ],
  "demo": [
    "I traded 6 baskets. Two full mats brought me 2 pairs of bundles.",
    "I give one pair back. See the 3 baskets back on my bank?",
    "I put all 3 on the mat again. My pair comes back. Now I have 4 bundles."
  ]
}
Visible load actions: Place a basket / Take one back / Pull a lot apart / Set these aside for supper / Put them back / Add one more basket / Fresh market day / Bring Pip's three more / Leave it at the landing / Bring it back to the orchard / Decide later / Show me / A hint / Back to my baskets / Hear / Leave it. English stock labels: on the bank, in the skiff, Trade mat, lots, bundles, baskets waiting.
Visible seed exchange text alongside the guide:
“Carrizo,” says Nuria. “Reed. We grow it by the river, where the ground is always wet.”
Wet ground · Reed / Dry ground · Apple
Wet marsh edge · Carrizo reed thrives in wet soil / Sunny hillside · Apple seedlings need drained soil
```

#### Anthropic · Claude Opus

```text
# Spanish (Spain) review: market, seed exchange, river letters

**Blockers: none.**

**What works for Spain**
- **Market call.** "¡Pan, cestas, miel!" is natural and short. *Cestas* is the usual word in Spain (better than *canastas*). The gloss is accurate. There is no loaf exchange, so nothing in the call is misleading.
- **Seed exchange.** *Carrizo* is the correct Spanish name for this reed in Spain. "Reed" is a fair gloss. The wet/dry illustration helps rather than hinting at an answer.
- **Letters.** "El río subió mucho." is correct and glossed accurately. "Hola, Nuria" is correct, and the comma is right.
- **Vadoalto.** This is a plausible place name built from *vado alto*, which matches the English "High Ford" walk.

**Ustedes policy:** none of these Spanish lines address anyone, so the policy doesn't come into play. If a later line speaks to the traders as a group, readers in Spain will hear *ustedes* as formal or Latin American. That's fine as a deliberate choice, but note it in the guide.

**Preferences (optional)**
- **River words.** *el agua* is a feminine noun that takes *el*. A beginner may take it for masculine. A tooltip such as "feminine noun; *el* before a stressed *a*" would help. Low priority.
- **Market call.** "¡Hay pan, cestas y miel!" sounds a little more like a vendor in Spain. The current version is fine and easier to read.

**Load and giveaways:** the load is low, with three nouns and one short sentence. The greeting card names the recipient, so you can pick a path without reading Spanish. That's acceptable for story play, and the feedback gives nothing else away. Both paths work, and the upstream path is grammatical.

**Confidence:** high.
```

#### Google · Gemini Neon High

```text
**Blockers:** None in Spain Spanish. **Confidence:** High (9/10).

**What is fine (Spain Spanish & load)**
- **Market call:** *¡Pan, cestas, miel!* uses natural Peninsular lexis (*cestas*, not *canastas*), proper *¡*, and an accurate gloss.
- **Seed exchange:** *Carrizo* is authentic Iberian Spanish for marsh reed.
- **Letters & glossary:** *El río subió mucho.* (natural preterite for a past flood), *Hola, Nuria*, and *el río, el agua, el puente* are error-free. Load is light and safe without audio.
- ***Ustedes* policy:** Not triggered—no 2nd-person Spanish appears, avoiding *vosotros* friction in Spain. (Future plural *you* using deliberate *ustedes* will sound formal or Latin American.)

**Preferences (non-blocking for story play)**
1. **Giveaway & both destinations:** The English guide spells out both pairings (*Nuria/flood mark*, *Léon/rain at the bridge*), bypassing the foreign lines. Neither visible letter supplies its full clue: Nuria’s omits the flood post (only in unshown `longer`, and mismatched with *"flood mark"*); Léon’s omits rain.
   - *Fix:* Change *"flood mark"* to *"flood post"* to match card and feedback. Optionally shorten the guide to *"Write to Nuria upstream or Léon downstream about river news."* and add *"en el poste"* (*"on the post"*) to Nuria’s line so Spanish carries the clue.
2. **Glosses:** *Carrizo reed* is slightly tautological (fine for beginners; italicize *carrizo*). Avoid later treating feminine *el agua* as masculine.
```

#### OpenAI · Codex Astra 6.3

```text
**Spain Spanish · High confidence. No language blockers.** Suitable for an English-reading beginner.

- **Market:** *¡Pan, cestas, miel!* is a natural vendor’s call in Spain. The English gloss is exact. *Cestas* is entirely appropriate. The separate loaf joke creates no Spanish inconsistency.
- **Seed exchange:** *Carrizo* is correct for the marsh reed described. “Reed” is a sound beginner gloss, though broader than *carrizo*. Prefer “Reed (*carrizo*) thrives in wet soil” over “Carrizo reed,” which risks teaching a redundant English plant name. Prefer “Well-drained ground” to “Dry ground” for apples.
- **Letters:** *El río subió mucho* and its gloss are accurate and natural. *El río, el agua, el puente* are correct. *Agua* is feminine despite *el* here. *Hola, Nuria* has the correct vocative comma and works as a card fragment.
- **Ustedes policy:** No plural address occurs. Nothing conflicts with the deliberate policy. Retain *ustedes* where plural address arises, recognizing that familiar plural speech in most of Spain ordinarily uses *vosotros*.

**Optional improvements:** The guide effectively supplies both destinations’ answers. That is acceptable for story play. Rain upstream and river height downstream are plausible questions too. The permissive offer and feedback preserve that freedom. The vocabulary load is modest. Rename “Hear” to “Hear English” to prevent expectations of Spanish pronunciation.
```

## Earlier review · 17 December

**Cleared for this wording only** · LG-98 · LANG-PANEL-river-es · 2026-12-17

Reviewed text commit `3c146b2338e03aed4f7c3fa1ad377f7c222e153f` in [#699](https://github.com/anotherpanacea-eng/learning-garden/pull/699). Three independent readers received the same packet for this language without the others’ reports. No speech asset. Apply [spec 117](../specs/117-spanish-river-market.md) again for changed lines. This review makes no learning or release claim.

## Decisions

- Nuria now reports a completed storm in the past tense without giving the mark away. The translation contains no added location. Keep the preterite for that past event. No plural address occurs, so the owner's *ustedes* policy is unchanged.
- Keep *pan* and the precise *carrizo*. The narration immediately translates both. The small illustration uses the same plant name beside its category as a reminder. Defer the optional caption polish and grammar note about feminine *agua* to a future review. The seedling offer and its confirmation now agree.
- Keep the greeting as a card fragment, with vocative comma. The words in the stall call are unchanged. Recheck them if the ferry replacement changes them.
- The first pass on `d4070982` caught a one-way reply check. Removed the language tags, replaced the disconnected cards and checked the topic and question against the chosen greeting. A partial draft can still be offered. The follow-up on `dfd5f105` found the guide still prioritized one town. Dot now asks for river news from either.
- Keep the English scaffolding for optional story play. The mark is the reading on the post, and the river level is what the height question seeks. Keep those distinctions and watch for confusion in play. These clues allow either reply to be assembled in English alone.

## Final prompt and companion

```text
Independent language panel. No tools, no external actions. Review ONLY Spanish as used in Spain. Explicitly address the project's deliberate ustedes policy where applicable. Include the market call and the seed exchange. Other language for context only. Read the entire companion below as displayed, with English interface text. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
Revision 3c146b2338e03aed4f7c3fa1ad377f7c222e153f. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
{
 "title": "The floating market",
 "place": "Lake ferry",
 "short": [
  "Boats come down from Vadoalto with reed baskets and big round loaves. Everyone wants to trade. Nobody agrees on sizes."
 ],
 "longer": [
  "One morning there are boats at the landing: flat, wide boats from Vadoalto, loaded with reed baskets, round loaves as big as cartwheels, and jars of dark honey.",
  "The traders call out their wares in Spanish and English. “¡Pan, cestas, miel!” Bread, baskets, honey. Pip tries to trade one apple for one loaf. The baker from Vadoalto laughs so hard she has to sit down. “One of your apples,” she says, “for one of my loaves? We’ll need to talk about sizes.”"
 ],
 "offerLabel": "Offer this trade rate",
 "offeredLabel": "Trade rate offered",
 "kept": "The traders chalk your proposal beside the ferry.",
 "guide": "Pip brought apples. How much should he bring home? Load the other tray. Try the same deal with twice as much."
}
{
 "title": "The seed exchange",
 "place": "Old marsh",
 "short": [
  "Vadoalto grows a tall reed that loves wet ground. Willowbank grows apples. Each wants what the other has."
 ],
 "longer": [
  "Nuria comes down on one of the boats, carrying a bundle of tall green reeds taller than she is. “Carrizo,” she says. “Reed. We grow it by the river, where the ground is always wet. It’s good for baskets and roofs, and it doesn’t mind a flood.”",
  "The orchard keeper looks at the reeds, then towards the low corner of her orchard, then back at the reeds. Vadoalto wants apple seedlings; their orchard was flattened in the storm. Willowbank wants reed for baskets and roofs. Everyone wants honey."
 ],
 "offerLabel": "Offer the seedling bundles",
 "offeredLabel": "Seedling bundles offered",
 "kept": "Nuria adds your packing plan to her list.",
 "guide": "Nuria needs one bundle of four seedlings in each crate. How many crates should she take? Try packing the same order a different way."
}
{
 "title": "Letters up and down the river",
 "place": "Les Saules & Vadoalto",
 "short": [
  "Letters go up the river to Nuria in Vadoalto and down the river to Léon in Les Saules. Some are in Spanish. Some are in French."
 ],
 "longer": [
  "Once the path is open, letters start to travel. Nuria writes from upstream, half in Spanish and half in English, with drawings of her flood post in the margins. Then a letter arrives from the other direction: Léon, who keeps the ferry at Les Saules, where Willow Brook meets the big river. His letters are in French and English and always slightly damp.",
  "“Willowbank is in the middle,” says Dot, sorting the post. “Everyone’s letters come through us.” She says it as if she’s just been given an important job. She has."
 ],
 "offerLabel": "Offer the river letters",
 "offeredLabel": "River letters offered",
 "kept": "Dot puts your draft in the postbag.",
 "guide": "Dot wants river news. Write to Nuria upstream about the flood mark, or ask Léon downstream about rain at the bridge."
}
From Vadoalto · Nuria (ES / EN)
“El río subió mucho.” The river rose a lot.
From Les Saules · Léon (FR / EN)
“L’eau a touché le pont.” The water touched the bridge.
<strong>River words:</strong> river · el río · la rivière<br>water · el agua · l’eau<br>bridge · el puente · le pont
Draft displays the selected options joined with ·. Reply greeting, topic, question in pairs:
Bonjour, Léon
Hola, Nuria
About your bridge
About your flood post
Did it rain there yesterday?
How high did the river rise?
Check reply card / Close. All feedback variants:
      const downstream = cards.greeting === 'bonjour-leon';
      if (result.ok) {
        statusText = downstream
          ? 'Dot has a letter for Léon downstream about rain at the bridge.'
          : 'Dot has a letter for Nuria upstream about the river level.';
        audio.playSound?.(587);
      } else if (result.missingSlots.length) {
        statusText = `Choose a card for ${result.missingSlots.join(', ')}.`;
        audio.playSound?.(440);
      } else {
        const address = downstream ? 'Your greeting is for Léon downstream.' : 'Your greeting is for Nuria upstream.';
        const clues = [];
        if (result.mismatchSlots.includes('topic')) clues.push(downstream ? 'Léon wrote about the bridge.' : 'Nuria reads the flood post.');
        if (result.mismatchSlots.includes('question')) clues.push(downstream ? 'Dot wonders about the rain.' : 'Dot still needs the height.');
        statusText = [address, ...clues, 'You can still offer your own draft.'].join(' ');
        audio.playSound?.(440);
      }

Start Act III from Nuria’s upstream letter when you want to gather offers here. Playing here always works on any farm.
Seed illustration: Wet marsh edge · Carrizo reed thrives in wet soil / Sunny hillside · Apple seedlings need drained soil.
```

## OpenAI · independent Codex reader

> **Pass for Spain Spanish. High confidence.** No blockers or regional errors.
>
> - **Market** — “¡Pan, cestas, miel!” is a natural market call. The English gloss is accurate.
> - **Seed exchange** — “Carrizo” suits the wetland setting. “Reed” is a clear beginner gloss. The revised seedling confirmation matches the offer. In the illustration, “Carrizo reed” could look like an English plant name. Prefer “*Carrizo* (reed) thrives in wet soil” to reinforce the translation. “Well-drained soil” is more idiomatic than “drained soil.”
> - **Letters** — “El río subió mucho” is natural, accurately translated and leaves the exact height unknown. “Hola, Nuria” correctly uses a vocative comma. The Spanish glossary is accurate, including “el agua.” No plural address occurs, so the deliberate *ustedes* policy is respected.
>
> The revised guide clearly offers both destinations. Nuria’s flood mark connects to her flood post and the height question. Léon’s bridge and rain pairing is explicit. The English clues and optional feedback readily reveal the intended combinations, which suits story play. Reading load is low, and neither path requires Spanish comprehension.

## Anthropic · Claude Opus

> # Spanish (Spain) review: market, seed exchange, letters
>
> **Blockers:** none.
>
> **Fine as written:**
> - **Market call.** "¡Pan, cestas, miel!" has correct opening and closing exclamation marks, and the gloss "Bread, baskets, honey" matches.
> - **Seed exchange.** *Carrizo* is the right Spanish name for a reed of wet riverbanks, and "Reed" is an accurate gloss.
> - **Nuria's letter.** "El río subió mucho." is correct.
> - **Greeting.** "Hola, Nuria" correctly puts a comma before the name.
> - **Place name.** *Vadoalto* (ford + high) reads as a plausible Spanish place name.
>
> **Ustedes policy:** No second-person plural appears in any Spanish here, so the policy doesn't come into play. If someone later addresses the crowd at the market, note that ustedes sounds formal in Spain, where vosotros is the casual form. Ustedes is still acceptable under your policy.
>
> **Preferences (minor):**
> 1. **"el agua" in River words.** A beginner may conclude that *agua* is masculine. Add a small note such as "el agua (fem.)", or leave it.
> 2. **Verb tense.** If Nuria is reporting something that happened today, people in Spain would say "El río ha subido mucho". *Subió* is right for an earlier event, such as the storm, so keep it unless the story makes the timing recent.
> 3. **Bread.** *Hogaza* is the word in Spain for a big round loaf and would suit the "cartwheel" loaves. It adds vocabulary load, though, so keep *pan*.
>
> **Answer giveaway:** The gloss "The river rose a lot" uses the same words as the card "How high did the river rise?", so a player can choose the upstream reply from English alone. That's acceptable for story play without assessment. Just be aware that the Spanish doesn't decide the choice.
>
> **Both replies:**
> - **Upstream (to Nuria):** the only Spanish is "Hola". That load is right for a beginner, and the feedback lines don't conflict with it.
> - **Downstream (to Léon):** no Spanish at all, so nothing for me to review.
>
> **Confidence:** high.

## Google · Gemini 4 Neon Medium

> **Verdict: No blockers** (Spain Spanish). High confidence (9/10).
>
> **What is fine**
> - **Market call:** *“¡Pan, cestas, miel!”* is idiomatic Peninsular Spanish (*cestas* fits Spain well), with accurate glosses.
> - **Seed exchange:** *Carrizo* (*Phragmites australis*) is authentic Spain usage for riverside reed used in baskets and roofs; no misleading gloss.
> - **River letter & glossary:** *“El río subió mucho.”*, *el río*, *el agua*, *el puente*, and *Hola, Nuria* have no errors or regional issues. Preterite *subió* works for a completed flood event. Vocabulary load is light and beginner-friendly without audio.
>
> ***Ustedes* policy**
> - Not triggered here: no Spanish second-person forms appear because the reply body is English. If Spanish reply lines are later added for Nuria or Vadoalto traders, *ustedes* would sound overly formal or non-Peninsular in Spain (where *tú*/*vosotros* is standard).
>
> **Preferences (non-blocking)**
> - **Answer giveaways & both destinations:** The English guide (*“flood mark… rain at the bridge”*) and Nuria’s English text (*“flood post”*) let beginners match both paths without reading Spanish/French—and neither *flood post* nor *rain* appears in the target-language quotes. *Alternative:* Trim the guide to *“Dot wants river news. Write to Nuria upstream or Léon downstream.”* so *río* and *pont* carry more weight while keeping story play intact.
> - **Minor polish:** *Carrizo reed* is slightly redundant; *Carrizo (reed)* is cleaner. If kept, align *flood mark* with *flood post*.
