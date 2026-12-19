# Act III river post · French in France

## LG-110 · Companion B · 19 December 2026

The second pass covers the actual market and the optional reverse courier. The earlier decision below applies to its historical text only. Each panel read a complete language packet in isolation. Follow [spec 117](../specs/117-spanish-river-market.md) again if the reviewed lines change. No new language audio. English support stays visible when muted.

Both routes are invitations. A named recipient and a gloss let a player participate entirely in English. Dot asks for a measurement in one direction and yesterday’s weather in the other. The letter itself gives a landmark. Keep this support, the optional check, and the freedom to send a different draft. Neither an offer nor a match earns language credit. The question about yesterday is a request for information, never a claim that rain fell. Nuria both draws and reads the post. The clue and the response can therefore use different verbs. The guide uses “height” to connect the request to “How high”. “River level” is also reasonable.

Keep the contact verb, beginner greeting, vocative comma and English frame. The contact matters more than the path the water took to get there. The local river can be a rivière. Leave the distinction from a sea-bound fleuve outside this card. Keep all three nouns to compare the two letters, even though only water and bridge occur in Léon’s line. Les Saules stays a place name.

### Selected wording · B

#### Complete prompt and reviewed text

```text
Independent language panel. No tools, no external actions. Review ONLY standard French in France. Include accents, natural spoken register and English glosses. Other language for context only. Read the complete companion and its English interface. Each chapter shows its short introduction in the overview. The longer passages in this packet are author context only. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
LG-112 companion B, 2026-12-19. No new recorded or synthesized language. The letters and seed cards use visible text. Only the market has English Hear, which skips foreign phrases. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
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
```

#### Anthropic · Claude Opus

```text
# French panel: LG-112 companion B

**Blockers:** none.

**French lines that are fine** (confidence high)
- **« L’eau a touché le pont. »** ("The water touched the bridge.") The grammar and accents are correct, the elision is right, and the gloss is accurate. It reads like a short, natural letter line and suits a beginner.
- **Word list:** *la rivière*, *l’eau*, *le pont*. Each has the right article and gender, and the curly apostrophe is used consistently.
- **Names:** *Bonjour, Léon* and *Les Saules* ("the willows") are correct, with standard France usage and the accent right. *Bonjour* sounds friendly but not too familiar in a letter.

**Preferences** (optional, no change needed)
1. *« L’eau est montée jusqu’au pont »* ("The water rose up to the bridge") is the more natural way to talk about a flood level in France. It is also longer and adds a reflexive-looking past tense, so keep *a touché* for this load.
2. For "the big river" in the long text, the French word is *le fleuve*, not *la rivière*. This is author context only and doesn't need adding. *La rivière* is correct for Willow Brook's river in the word list.
3. French printing would use « » with narrow spaces. English quote marks are acceptable in an English-language interface.

**Answer giveaways and paths**
- On the downstream path, Léon's letter says *pont*, which points straight to "About your bridge". That is acceptable in story play.
- Rain isn't mentioned in his letter, but the guide's "yesterday's weather from downstream" covers the question card. The downstream route makes sense.
- The mismatch hint "Léon wrote about the bridge" is a mild giveaway and fine here.

**Load:** low. There is one sentence and three nouns.
```

#### Google · Gemini Neon High

```text
**Blockers:** None. All standard France French is accurate, accented, natural, and free of regional issues.

**What is fine**
- **Spelling, accents, grammar:** *Les Saules*, *Léon*, *Bonjour, Léon*, *L’eau a touché le pont.*, *la rivière*, *l’eau*, and *le pont* are correct standard French with proper accents and elision.
- **Register & glosses:** *L’eau a touché le pont.* (“The water touched the bridge.”) is natural everyday French with an accurate, beginner-friendly gloss. *Bonjour, Léon* fits a friendly note.
- **Load:** Very light (one greeting, one five-word sentence, three nouns)—well suited to a text-only beginner with no audio.
- **Both destinations:** Upstream (Nuria/Vadoalto) and downstream (Léon/Les Saules) align cleanly across the overview, guide, cards, and feedback with no contradictions.

**Preferences**
- **Answer giveaway:** Putting `Léon` on `Bonjour, Léon` alongside the immediate English gloss (“The water touched the bridge.”) lets players complete the downstream reply without reading French. *Alternative:* use `Bonjour` (paired with `Hola` on the other path) without names so learners use the French greeting to pick the destination—optional given low-stakes story play.
- **Word-list nuance:** *la rivière* never appears in Léon’s letter, and in France *le fleuve* denotes a large sea-bound river. Keep *la rivière* for beginner simplicity, or trim to *l’eau* and *le pont* if strictly letter-sourced.

**Confidence:** High.
```

#### OpenAI · Codex Astra 6.3

```text
**Verdict — Pass for standard French in France.** No linguistic blockers. High confidence.

**French and glosses**

- **« L’eau a touché le pont. »** Natural, grammatical, conversational. “The water touched the bridge” is accurate. « L’eau est montée jusqu’au pont » (“The water rose as far as the bridge”) would emphasize rising water, but the original works.
- **« Bonjour, Léon »** Correct and natural. The comma marks direct address. All accents and apostrophes are correct.
- **la rivière / l’eau / le pont** Correct beginner vocabulary and English glosses. *Rivière* is appropriate here. No regional concerns.

**Interface and learning design**

- **Recommended:** Replace “a water height from upstream” with “the river level upstream.” More idiomatic English and clearer for beginners.
- **Both destinations:** Rain could sensibly be asked about upstream, and river height downstream. The guide establishes Dot’s particular needs, so the intended combinations are defensible. Preserving unconventional drafts is important.
- **Answer giveaways:** The introduction, names, bridge gloss and guide together reveal both intended combinations without requiring French comprehension. The mismatch hints effectively supply answers. Acceptable for optional story play, though evidence of French understanding would be minimal.
- **Load:** Light. One short French sentence, three vocabulary entries and one greeting are manageable with visible glosses. The optional courier activity adds no French burden.

No changes required to the remaining French.
```

### Earlier trial · A

The first trial exposed both matches in the guide and left the flood post outside the visible letter. B puts the post in the letter and asks for news in each direction without matching each name to a reply. All readers received the revision independently. The second packet also corrects the description of English audio.

#### Complete prompt and reviewed text

```text
Independent language panel. No tools, no external actions. Review ONLY standard French in France. Include accents, natural spoken register and English glosses. Other language for context only. Read the complete companion and its English interface. Each chapter shows its short introduction in the overview. The longer passages in this packet are author context only. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
LG-112 scratch companion A, 2026-12-19. No new recorded or synthesized language. The English interface includes a visible-text Hear button that skips foreign phrases. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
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
```

#### Anthropic · Claude Opus

```text
# French panel review (France standard): LG-112 companion A

**Blockers:** none.

**Fine as written:**
- **« L'eau a touché le pont. »** The water touched the bridge. The grammar, accents and elision are correct, and the gloss is accurate. It is simple, natural French that a beginner can read.
- **« Bonjour, Léon »** is a correct, friendly greeting for a letter. Starting with « Bonjour » is normal in informal French writing.
- **River words** are correct: *la rivière*, *l'eau*, *le pont*. Showing the articles makes gender visible, which helps. *L'eau* is feminine, but the elision hides that. This is acceptable at this level.
- **Place names:** *Les Saules* and *Léon* have the right accents. The curly apostrophes are fine.
- **Load** is light: one sentence and three nouns.
- **Giveaways:** the "bridge" card matches *le pont*. That support is intended in story play, so it isn't a problem. Rain is introduced only by Dot's guide and not by Léon's letter, so the question doesn't copy the letter.
- **Both destinations:** the downstream path (Bonjour, bridge, rain) works in French. The feedback lines are accurate.

**Preferences (optional):**
1. Les Saules sits where the brook meets "the big river". If that river runs to the sea, French would call it *le fleuve*. *La rivière* is still fine as the general word for beginners, so keep it. Change it only if Léon later names the big river.
2. Many French writers would drop the comma and write « Bonjour Léon, ». Both forms are accepted, so this is only a preference.
3. For a more idiomatic flood sense, you could use « L'eau est montée jusqu'au pont. » (The water rose up to the bridge.) It adds load, so I'd keep the current line.
4. You could add a small gloss, *Les Saules* = "the willows", which echoes Willowbank. This is optional.

**Confidence:** high (about 95%) for the French as written.
```

#### Google · Gemini Neon High

```text
**Blockers:** None in standard French (France).

**What is fine:**
- **Accents & grammar:** *Léon*, *Les Saules*, *L’eau a touché le pont.*, *la rivière*, *l’eau*, *le pont*, and *Bonjour, Léon* have correct accents (*é*, *è*), gender, and elision.
- **Register & region:** Natural spoken French in France (*passé composé* fits a brief note; *touché* is idiomatic and transparent for beginners). *la rivière* fits unless the river meets the sea (*le fleuve*).
- **Glosses & load:** *The water touched the bridge.* and all three glossary items are accurate, non-misleading, and light for an English-reading beginner with no audio.

**Preferences & destination issues:**
- **Giveaways:** The English guide (*rain at the bridge*; *flood mark*), named greetings, and inline glosses let players complete both paths without reading French. *Alternative:* trim `guide` to *"ask Léon downstream about the rain"* so *le pont* does real work.
- **Both destinations:** Downstream, Léon mentions water and bridge, not rain—only `guide` separates *Did it rain there yesterday?* from *river rise*. Upstream, `guide` says *flood mark* while card/feedback say *flood post* (from unseen `longer`). *Alternative:* use *flood post* in `guide` for consistency.
- **Minor polish:** *Bonjour Léon* (no comma) reads slightly more naturally in French notes; *la rivière* is unused in Léon’s line (fine for Spanish parity); English quotes are fine here.

**Confidence:** High.
```

#### OpenAI · Codex Astra 6.3

```text
**Verdict — Pass with minor revisions.** No French-language blockers. High confidence for standard French in France.

**French and glosses**
- « L’eau a touché le pont. » is grammatical, natural and accurately glossed as “The water touched the bridge.” If the intended meaning is floodwater reaching bridge level, « L’eau est montée jusqu’au pont. » / “The water rose as high as the bridge” is more idiomatic, but adds beginner load. Keeping the original is reasonable.
- Prefer **Bonjour Léon** for an ordinary written greeting. The existing vocative comma is defensible.
- *La rivière*, *l’eau*, *le pont* are correct, including articles, accents and elision. *Rivière* suits a tributary. Avoid implying it covers every river in France.
- *Les Saules* and *Léon* are natural. No regional concerns.

**Interface and both destinations**
- **Clue imbalance:** Léon explicitly mentions the bridge. Nuria’s visible letter never mentions her flood post. Add an English caption, “Nuria’s flood post,” beside her letter if there is an illustration.
- **Answer giveaway:** The guide supplies both topic matches and Léon’s question. This is acceptable scaffolding for story play. For more inference, use “Dot wants river news from Nuria upstream or Léon downstream.”
- “Did it rain there yesterday?” is plausible but introduces an unsupported time reference. “Did it rain there?” is simpler.

The French reading load is light. English-only playback is acceptable given the stated reading goal.
```

## Earlier review · 17 December

**Cleared for this wording only** · LG-98 · LANG-PANEL-river-fr · 2026-12-17

Reviewed text commit `3c146b2338e03aed4f7c3fa1ad377f7c222e153f` in [#699](https://github.com/anotherpanacea-eng/learning-garden/pull/699). Three independent readers received the same packet for this language without the others’ reports. No speech asset. Apply [spec 117](../specs/117-spanish-river-market.md) again for changed lines. This review makes no learning or release claim.

## Decisions

- Removed the extra location from the gloss. Water physically touched the bridge. Keep *a touché* for that contact. Keep *Bonjour* as the familiar beginner greeting. English framing uses the game's quotation marks.
- The word list now gives an English meaning and articles. Keep *la rivière* for the local river, without a lesson on *fleuve*, gender or elision. Names already identify the greetings. A translation of *bonjour* can wait.
- The new downstream question asks about rain. Léon has only described the bridge, so the question asks for new information. No rain report has been added to his letter.
- The first pass on `d4070982` caught a one-way reply check. Removed the language tags, replaced the disconnected cards and checked the topic and question against the chosen greeting. A partial draft can still be offered. The follow-up on `dfd5f105` found the guide still prioritized one town. Dot now asks for river news from either.
- Keep the English scaffolding for optional story play. The mark is the reading on the post, and the river level is what the height question seeks. Keep those distinctions and watch for confusion in play. These clues allow either reply to be assembled in English alone.

## Final prompt and companion

```text
Independent language panel. No tools, no external actions. Review ONLY standard French in France. Include accents, natural spoken register and English glosses. Other language for context only. Read the entire companion below as displayed, with English interface text. Beginner, reads English. No audio. Flag errors, regional issues, misleading glosses, load, answer giveaways, and problems with both possible destinations. Provide precise alternatives and reasons; distinguish blockers from preferences, say what is fine and give confidence. Keep under 230 words. Do not rewrite unrelated lines.
Revision 3c146b2338e03aed4f7c3fa1ad377f7c222e153f. Each visit starts blank. Card options alternate order. The English guide suggests two possible jobs. Checking a draft is optional. Any nonempty draft can be offered. Two paths. Hola, flood post and river height form the upstream reply. Bonjour, bridge and rain form the downstream reply. This is story play, no assessment.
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
```

## OpenAI · independent Codex reader

> **Pass for France French. No blockers. High confidence.**
>
> “L’eau a touché le pont.” sounds natural and the English gloss accurately conveys physical contact. “Bonjour, Léon” is friendly and idiomatic. Accents, apostrophes, articles and vocabulary are correct. The three word pairs are accurate and manageable for beginners. No regional concerns.
>
> **Optional English clarification.** The guide says “flood mark,” while the card says “flood post.” A beginner may miss the connection. Try “Write to Nuria upstream about the mark on her flood post, or ask Léon downstream about rain at the bridge.” This connects the mark to the object and makes the height question easier to infer.
>
> The guide supplies both of Léon’s choices, and the names identify each greeting without requiring French. That suits guided story play. Asking Léon about river height also makes sense after his letter. The optional feedback handles this well by explaining Dot’s preference and allowing the player’s draft. Both destinations and all displayed feedback variants are coherent.

## Anthropic · Claude Opus

> **Verdict: no blockers.** I'm highly confident in the French as shown.
>
> **What's fine**
> - **"L'eau a touché le pont." / The water touched the bridge.** This is correct, natural spoken French, and the accents are right. The gloss is literal but accurate, and staying literal helps a beginner match word to word.
> - **"Bonjour, Léon"** is a natural greeting and pairs well with "Hola, Nuria." The comma and the accent on Léon are correct.
> - **River words: la rivière · l'eau · le pont** are all correct for France, with the articles shown. "Rivière" is the right everyday word here. "Fleuve" is technically the word for a big river that reaches the sea, but beginners don't need it.
> - **"Les Saules"** is a plausible, natural place name ("The Willows").
> - There are no regional problems. Everything is neutral standard French.
>
> **Preferences (optional)**
> 1. **Gender of "l'eau."** The elision hides that it's feminine. You could show "l'eau (f.)", but that adds load for little benefit at this stage. I'd leave it out.
> 2. **"a atteint le pont"** (reached the bridge) is a little more idiomatic for flood water than "a touché le pont". It's harder for a beginner, though. Keep "touché."
>
> **Both destinations**
> - **Downstream:** Bonjour + bridge + rain lines up with Léon's line and the feedback clues. Nothing in the French gives away the answer beyond what the English guide already says.
> - **Upstream:** this one contains no French, so it's outside my scope.
>
> **English consistency (context only, not French)**
> - The guide says "flood mark", but the card says "flood post".
> - The success message says "river level", but the card asks about height.
>
> Making these match would reduce confusion. Neither blocks the French.

## Google · Gemini 4 Neon Medium

> **Blockers:** None. All French is accurate standard France French with proper accents (`Léon`, `touché`) and elision (`L’eau`).
>
> **What is fine:**
> - `Les Saules`, `Léon`, and `Bonjour, Léon` are natural and properly accented.
> - `“L’eau a touché le pont.”` uses natural spoken/letter *passé composé*; *“The water touched the bridge.”* is an accurate, beginner-friendly gloss without audio.
> - `l’eau` and `le pont` are accurate; cognitive load is very light (one sentence, one greeting, three nouns, full English support).
>
> **Preferences & notes:**
> - **River gloss:** `la rivière` works for beginners, though in France a “big river” reaching the sea is `le fleuve`. Keep `la rivière` unless you want that distinction (`la rivière / le fleuve`).
> - **Elision:** `l’eau` hides feminine gender; fine here, or use `l’eau (f.)` if teaching gender.
> - **Destinations & giveaways:** Including `Léon` in `Bonjour, Léon` plus spelling out both full pairings (*Léon + bridge + rain*; *Nuria + flood mark*) in the English guide gives away both paths without needing French. Downstream, Léon’s French mentions the bridge, while rain comes only from Dot’s guide; upstream, the guide says *flood mark* vs. card *flood post* (align to *flood post* for clarity). Acceptable for low-stakes story play, or drop the topic/question hints from `guide` for light inference.
>
> **Confidence:** High.
