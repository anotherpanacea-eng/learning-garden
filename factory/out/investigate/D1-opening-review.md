# D1 review · Who gets the first jug?

[LG-96](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-96.json) · Codex · 14 December 2026 · Design investigation only

## Where the opening gives away the answer

“First ten minutes” describes the opening routes. Players choose their own path. We checked the code and a fresh Chromium journey, with no timed study of children.

| Where | What works now | What I would put in a player's hands |
| --- | --- | --- |
| [Storm and farm](../../../dist/world/welcome.mjs#L48) | The opening names the fallen barn and the parcel. Choosing a farm picture decides where play is saved. | Give Pip two requests to lay beside his wet parcel. Let the player decide what can travel together before setting out. Keep the parcel and free exploration one tap away. |
| [First repair](../../../dist/world/cauldron-core.mjs#L191) | The guide calculates the missing ingredients. The arrow can lead directly to a needed pickup. The player can switch requests before brewing. | Give the player the same water supply and several ways to share it. Keep the guide available if they want a route. |
| [Supper](../../../dist/world/counter.mjs#L585) | **Fill all plates** replaces an uneven draft with the order. The player can then ring for every table. | Keep the shortcut. At the [second and third tables](../../../test/world-first-page-browser.py#L14) let the player move the same six puffs from three plates of two to two plates of three. Can the cook put the oven out? A demonstration uses a spare tray. |
| [Story Loft](../../../dist/world/loft.mjs#L243) | [Early play](../../../test/world-loft-browser.py#L495) reached rehearsal on both temporary and new saved farms before a repair or the first Page. Sharing requires the Page and accepts even an untouched draft. | Let the player choose a sight gag, predict where the hat lands, and change a cue after seeing the outcome. Keep both bow orders valid and every rehearsal optional. |

## First paper trial

Pip carries an empty jug. “One trip to the pump. Whose orders can we fill?” The player can try the pieces immediately or walk straight to the usual barn job. A jug is a temporary planning toy beside the existing request, never a limit on real water or inventory.

* **Set out two cards.** The player sees an empty barn measure and a baker's measure against a full jug. Both vessels have the same capacity. Pip's has halves, the baker's has quarters. Pour to either mark first. A baker who gets one quarter can point at the missing space. Let the player return a pour or put the spare quarter where it belongs.
* **Change the promise.** All five cards are available from the first touch. Fill exactly two orders from one jug, using it up. The player can replace a card without losing the other pour. The map shows the two proposed stops. Tap either stop to start its normal request. The second stays on the planning mat.
* **Make the trade-off visible.** The otter needs the boat today. Which pair can still go? Switch the request to the magpie. Could anyone share that jug exactly? Allow “We need another trip.” Show the shortage or leftover in the jug. Never deduct supplies or announce failure.
* **Change help separately.** Overlay aligned measure marks, show fraction names, hear the request, or ask Pip to try a different pair on a spare jug. A player may start with all five requests and every aid. Another may pour with just two pictures. No new profile or score. Offer buttons as well as dragging, fixed poses as well as motion, and visible marks for every spoken cue.
* **Try it elsewhere.** At supper the question becomes whether rearranging six puffs calls for another bake. In the Loft, Ember's separate jars test the limit of “the total fits.” If the player skipped the pump, give them a sample jug there. A later callback to a chosen pair is still a proposal. There is no stored pair to read.

### Check against the running game

The [recipes](../../../dist/world/core.mjs#L46) and [barn data](../../../dist/world/content/valley.json#L2) supply the amounts. For each of the ten unordered pairs, compare the sum by cross multiplication. Only the barn with the baker (one half plus two quarters), and the cottage with the otter (two thirds plus two sixths) use a full jug exactly. Barn and boat leave one sixth unused. The magpie’s order fits alone. It takes three quarters and no other request needs the remaining quarter. Boat and magpie together need one twelfth more than a jug. This is a reason to ask for another trip even though both orders fit separately.

**What would change my mind?** If players simply cycle cards until one lights up, we have made another answer button. Ask them to show the leftover before pouring, then exchange one card and see whether they revise their plan. Accept a gesture or a rearrangement. Distinguish a copied demonstration from an unaided prediction. These are playtest questions, never saved judgements.

## Decision on Ember’s encore

[Neon’s proposal, edited after review](D1-interval-neon.md), improves the Loft. A new player can get there immediately, but the guide points to the barn. I would try the jug at the barn first and the stairs at the Loft second. Avoid adding a half-mended state or changing either live recipe. Neon's proposed quick patch would leave a damp beam with no way for the next visit to know about it.

Opus found that the original balcony puzzle always favoured equal trips. Requiring three pairs downstairs then forced a single solution. Give Dot and Pip different reasons to prefer different plans instead. Move the kitchen and see whether the player revises the plan. Keep the separate stock shortage for later. All working seating plans use the same amount.

Codex checked all five splits with the existing batch and tray functions and checked the direct topic dependencies. The stair comparison, market baskets and spare pegs are paper tests. The prior investigation contains no evidence of actual learning. Discard the claim that a visitor must complete a repair before entering the Loft. Keep explicit help, borrowed examples and independent attempts distinct.

**Decision requested.** Which idea, if either, merits a separate specification? The jug is the smaller opening experiment. The stairs offer the stronger trade-off. Neither changes the published game here.
