# Act III river post · Spanish in Spain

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
