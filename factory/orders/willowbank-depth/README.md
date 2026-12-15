# Willowbank · More to think about on the same visit

[LG-96](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-96.json) · Queued design investigations for Gemini Neon High. Codex coordinates. The aim is an ordinary visit that asks for a decision worth defending. A player can explore with their hands, challenge a rule or investigate conflicting evidence from the outset.

## Dispatch

Start with D1 alone after owner admission and Codex dispatch. Return a memo to Codex for a play-through on paper. Only then dispatch further orders individually. Each stands alone. This order of work is for authors. Players can enter wherever they wish.

### A test for the whole game

Before recommending a build, Neon should identify the first moment a player can make a consequential decision in the opening farm, first repair and first show. Compare that with each proposed encounter. Where a step can be passed by tapping the only obvious button, propose a playable alternative with two defensible plans, an observable consequence and a way to change course. Preserve a quick path for players here for the story. Begin D1 with this short audit. Revisit it after D8 and recommend which change to try first.

Study the existing choices of challenge, reader and evidence in specs 224–226. Keep the smallest useful interaction. A player should be able to make the problem harder while keeping every hint, or change direction mid-visit. Ask a playtester to show two different solutions and a reason for switching. Watch for guessing, unnecessary reading and help that finishes the work.

## How the thinking travels

Across Acts II–VI, a plan with several good answers becomes a test of a rival explanation, a message someone else must follow, a decision under uncertainty and an investigation the player designs. Ask the player what to hold fixed and what could change their mind. On a later visit offer the same reasoning in unfamiliar clothes. If a previous visit was skipped, a neighbour supplies a sample.

Keep challenge and help independent. A player can demand an awkward constraint and ask for every visual aid. Someone else can move the simplest pieces and explain a sophisticated rule. Give them control over stakes, information and expression while retaining the same character, toy and draft. Never start everyone with a tutorial or assign a level. No silent promotion, placement history or demographic labels. Keep the original story path open.

| Order | Home | Thinking to bring back |
| --- | --- | --- |
| [D1 · Ember’s eight-seat encore](INVESTIGATE-D1-interval.json) | II · cafe, Story Loft | Compare two workable plans, then repair one when a constraint changes. |
| [D2 · The miller’s moving fence](INVESTIGATE-D2-mill.json) | II · mill → farm | Separate length around the edge from the number of places inside. |
| [D3 · Wick settles a wager](INVESTIGATE-D3-shadow.json) | II · farm, cauldron → cafe | Design a discriminating experiment, then invert a prediction. |
| [D4 · The two readings of Dot’s note](INVESTIGATE-D4-editor.json) | II → III · cafe → saules | Use an audience’s interpretation as evidence for revision. |
| [D5 · Léon’s two charts](INVESTIGATE-D5-routes.json) | III · saules → ferry | Translate between relative directions and a stable address. |
| [D6 · Can Bobbin beat a bad rule?](INVESTIGATE-D6-debug.json) | III · farm, clockwork window → mill | Invent a counterexample, then repair a general procedure. |
| [D7 · The missing sentence in the Gazette](INVESTIGATE-D7-hearing.json) | IV · marsh → cafe, proposed meeting | Weigh competing explanations and defend a choice with trade-offs. |
| [D8 · Dot’s watch begins again](INVESTIGATE-D8-inquiry.json) | V → VI · farm → marsh | Design an investigation and defend the limits of its conclusion. |

Use the [lesson brief](../../lesson-brief.md) and the [factory review rules](../../../docs/specs/667-task-factory.md). The portfolio uses game revision `dc9263845b0f49aa1079e257c85ea53ef8f2ee20` and Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. The local packet carries the same eight orders without repository sources.

## Evidence and review

One memo per order. Check actual mechanics, candidate topics and hard prerequisites at the listed pins. Provide a table-top playthrough with actions and responses, two rival strategies, a prediction a playtest could overturn and an independent use later. Keep the evidence boundary clear. A story flag can bring a character back. It cannot prove what the player understands.

Neon authors the memo. A separate Opus reader critiques agency, narrative fit, depth and a counterexample without sharing prior conversations or drafts beyond the memo. Codex verifies the rules, calculations, topic IDs and prerequisite coverage, resolves disagreements and recommends a small playable slice or a hold. The owner chooses what advances. New specs, implementation, external sharing, spending and release each remain separate from this queue.

## A worked example for the first dispatch

Ember is planning a new encore for eight guests. Each balcony gets its own tray. The player moves four pairs of seats, then pours by 50 mL scoops. A batch serves two and takes 100 mL cloud-water and 150 mL star-water. Each tray has one jar of each kind, each holding 500 mL. These limits come from `dist/world/birthday-core.mjs`. The balconies and refill prices are proposals. Leave the existing interval and its special pair alone.

| Pairs downstairs and upstairs | Downstairs cloud / star (mL) | Upstairs cloud / star (mL) | Largest volume per trip |
| --- | --- | --- | --- |
| 1 and 3 | 100 / 150 | 300 / 450 | 750 mL |
| 2 and 2 | 200 / 300 | 200 / 300 | 500 mL |
| 3 and 1 | 300 / 450 | 100 / 150 | 750 mL |

The two remaining splits put 600 mL of star-water into a 500 mL jar. Let Pip discover the overflow before anyone serves. Every working plan uses 400 mL cloud and 600 mL star. Two trips carrying 1 L together cannot each carry less than 500 mL. The equal split attains that bound.

Three pairs now need the level entrance downstairs and one pair must wave the flag upstairs. Can we keep both trips at 500 mL? The third row is now forced. Let the player move one pair and one batch from the balanced plan, preserving both trays.

On return, the shop has 400 mL cloud and 550 mL star in stock for the whole job. Only one refill is needed. A 50 mL scoop for 4¢ leaves nothing unused. A 250 mL flask for 3¢ leaves 200 mL, or 0.2 L, in store outside the serving jars. Either is defensible with 4¢ depending on the goal. With only 3¢ the flask works and no exact purchase does. Change the budget after the first plan and let the player keep or revise it. Ask which promise to Ember could no longer be kept. Preserve an unserved draft on its own tray during the demonstration.
