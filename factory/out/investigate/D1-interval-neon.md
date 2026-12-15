# Ember’s eight-seat encore

[LG-96 · D1](../../orders/willowbank-depth/INVESTIGATE-D1-interval.json) · Design investigation · 14 December 2026

Gemini 4 Neon High developed the balcony problem. Claude Opus challenged the alternatives. Codex checked the game and arithmetic and edited this version to reflect that review. The [opening review](D1-opening-review.md) covers the first ten minutes and recommends what to try first. These are proposals.

Game pin `dc9263845b0f49aa1079e257c85ea53ef8f2ee20` · Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`

## A scene worth replaying

Ember has to get drinks to eight audience members. Four pairs of ducks are choosing seats. Two helpers offer advice. Pip wants neither tray to be too full to carry. Dot has just climbed the steep stairs and wants to carry as little as possible on the stairs. Both are right. Who should sit where?

Play on two trays side by side in Story Loft → Drinks. Keep the current cups, late ducks and [Ember’s recipe card](../../../dist/world/loft.mjs#L84) intact. The encore has its own invitation and fresh materials. It is available even to a visitor who came straight from Tickets, skipped the birthday or has no saved farm. Give that visitor the recipe on the counter. The ordinary show and celebration remain available under their existing rules.

A rival design would send Ember from the café to the Loft twice. Walking gives the stairs a physical presence. But the first tray would disappear just when the player wants to compare it with the second. Keep both trays visible. Show what happens on the journey with a little scene beside each one. At narrow widths stack the two trays and keep both totals visible. Cut the journey animation first if space gets tight.

## Try the first minute on paper

Use four paper pairs, two place mats, two marked jars per mat and four batch cards. Each card shows 100 mL of cloud-water and 150 mL of star-water. Every jar has a 500 mL rim and holds only its own ingredient. Make one trip to each occupied floor. A pair stays together. No performers count toward the eight seats.

1. Put three pairs downstairs and one upstairs. Let the player accept or change that suggestion immediately. Pip wonders if everyone could sit together. The player can ignore him.
2. Try four pairs downstairs. Pour three batches. The jars hold 300 and 450 mL. Hold a fourth card over the tray. Its cloud-water would fit. The star jar has just 50 mL free and another 150 mL coming. Show two 50 mL measures outside the rim in an outline. Cancel the proposed pour and keep the three actual batches. A still picture and a spoken description give the same information.
3. Put the spare pair upstairs and give them their batch. Ember carries 750 mL on the flat and 250 mL up the steps. Dot skips upstairs. Pip steadies the big tray with both paws.
4. Ask “Can Pip put a paw down?” Move another pair upstairs. Move a batch too, or leave the drinks where they are and see whose cups are empty. With two pairs on each floor, both trips carry 500 mL. Pip can wave. Dot takes the stairs more slowly.

Stop when a player has one plan they like. Let the player set the pace. For a reason, let the player point to the stairs or the fullest tray and demonstrate what improves when one pair moves. A player can also challenge the premise and show why another trip would matter.

## What the two plans cost

| Pairs downstairs / upstairs | Downstairs cloud / star, mL | Upstairs cloud / star, mL | Largest trip, mL | Up the stairs, mL |
| --- | --- | --- | --- | --- |
| 0 / 4 | 0 / 0 | 400 / 600 | Cannot serve | Star jar over by 100 |
| 1 / 3 | 100 / 150 | 300 / 450 | 750 | 750 |
| 2 / 2 | 200 / 300 | 200 / 300 | 500 | 500 |
| 3 / 1 | 300 / 450 | 100 / 150 | 750 | 250 |
| 4 / 0 | 400 / 600 | 0 / 0 | Cannot serve | Downstairs jar over by 100 |

The worked quantities follow [the café rules](../../../dist/world/birthday-core.mjs). Each plan needs 400 mL of cloud-water and 600 mL of star-water. Two 500 mL jars on one tray hold a litre in total, but spare space in one cannot make the other taller. With two trips carrying a litre between them, at least one must carry 500 mL or more. Equal seating achieves that bound. Moving one pair downstairs halves the upstairs volume at the expense of a larger downstairs trip. A 1 / 3 split loses on both measures to 2 / 2. Let the player discover why.

## Vary the problem while the player is holding it

Let the player seat ducks, move a batch or change which journey has stairs. A picture of the two landings serves as the control. Put the kitchen upstairs and see which plan now spares the stairs. Give players a second, independent choice to change supplies. Either change preserves drafts. Mark a newly unavailable amount as a shortfall before accepting a plan. Never silently delete an earlier pour.

A player who wants the steepest question with little reading can move the kitchen, choose scarce stock and turn on the spoken recipe, fixed graduations and an example. Another can investigate the two trays unaided and explain an impossible promise. Changing help leaves the ducks and jars alone. Use the pair pour for planning. Twenty individual scoop taps would mostly test patience. Keep one scoop for a small correction. Show an optional example on spare equipment with different quantities, such as two 200 mL measures sharing a 500 mL jar. Leave the player's solution unexplained.

Borrow the separation of task and help from [Changing stories and readers](../../../docs/specs/224-changing-stories-and-readers.md). Keep moving the materials as the way to change the question. Provide tap alternatives to dragging, keyboard controls, undo, captions, read-aloud and clear silent and still outcomes. No reading check or new remote dependency.

## Two possible pieces to test

### A · One delivery

* **Need.** Spare Dot the stairs or steady Pip’s fullest tray.
* **Handle.** Move pairs and batch cards. Compare the marks on the jars.
* **Demonstration.** Try the two spare measures on a separate tray.
* **Different use.** At market, five baskets each need two apples and one pear. Each of two carts has space for six apples and four pears in separate bins. Can the smaller delivery serve just one basket? The other cart would need eight apple spaces. Only two and three baskets fit, in either order. A remembered equal split cannot solve this.
* **Return.** Revisit with the kitchen on the other floor. The existing birthday offer can change Dot’s greeting. Nothing records the previous seating. A response to an actual past decision remains missing.

### B · A refill, if the first trial works

* **Need.** There are 400 mL of cloud-water and 550 mL of star-water. Both trays can fit yet the shop is short 50 mL in every seating plan.
* **Handle.** With 4¢, choose a 50 mL scoop for 4¢ or a 250 mL flask for 3¢. The flask leaves 200 mL, or 0.2 L, in a separate reserve bottle. It saves a penny but someone must take that bottle home. The exact scoop leaves both hands free. Show the actual bottle.
* **Demonstration.** On a separate order needing 100 mL, take that much from a 250 mL flask and show the remaining 150 mL going home in the reserve bottle.
* **Different use.** The mill needs seven pegs. Loose pegs are 1¢ each. A box of ten costs 6¢. What changes if there are only two spare spaces in the toolbox? No leftover may be discarded. Only the loose option fits unless someone finds more storage.
* **Return.** Invite the player to test a 3¢ budget. An exact purchase is impossible. Treat this as a short proof. Keep the invitation available without a prior save. Defer any persistent consequence.

## Evidence and limits

Check whether a player changes an unequal plan when the kitchen moves and can show which trip improved before pressing Test. A lucky equal split, following a marked target or copying a demonstration cannot answer that question. If the player repeatedly tries every card until Ember confirms a fit, or repeats equal seating with five baskets, revisit the design. No observations or scores belong in farm data.

The [topic plan](../../../curriculum/six-act-topic-plan.csv), [definitions](../../../curriculum/marble/topics.json) and [dependencies](../../../curriculum/marble/dependencies.json) support a narrow M5-II measurement candidate, `mt_4lp_b5Pzik`. Compare empty space above two water lines first, then measure it with scoops. This addresses the direct prerequisite `mt_zkFbMLpu3U` within the encounter. Prior barn play is optional. General conversions and deeper prerequisites remain unclaimed. Whole batches also exercise M2-II reasoning. Defer `mt_RXnyhCRYXA`. Neither direct requirement for division with remainders, `mt_p-nbe0w_lf` or `mt_WsM4EmdOLe`, is taught here. See [spec 49 §8](../../../docs/specs/49-six-act-curriculum.md#8-existing-plans-bounded-next-increment-and-delivery-order) and [strand families](../../../docs/six-act-strands.md). No coverage upgrade follows.

A future build could reuse the Loft, jar drawing, batch and check functions. Keep the comparison of two trays and stock as a pure calculation. Writers can vary the seating story, source floor and available stock. Changing the portion itself would require changing today's fixed arithmetic. Older farms, temporary visits and a second farm all start fresh. Keep the existing saved show and every route out. The owner decides whether any trial advances.
