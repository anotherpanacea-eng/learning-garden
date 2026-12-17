# Act III river post · French in France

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
