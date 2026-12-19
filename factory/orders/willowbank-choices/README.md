# Willowbank · Choose math and reading separately

The [commission](../../../docs/specs/696-choose-math-and-reading.md) covers farm choices, the first three encounters and the [standing lesson requirement](../../lesson-brief.md#two-routes-into-every-new-encounter). Start with a player who wants very little text and a difficult delivery. Then try a player who wants the old note and a picture pour.

## Dispatch

| Fleet | Order | Lead and handoff |
|---|---|---|
| [LG-123](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-123.json) | [Farm preferences](SLICE-BUILD-farm-choices.json) | Codex owns the shared controls, storing choices, returning chooser and save compatibility. Publish the editor and the two independent values first. |
| [LG-124](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-124.json) | [Pip’s jug](SLICE-BUILD-jug-choices.json) | Opus owns the jug module, its content and its tests. Neon High challenges a valid alternative against the fixed whole. |
| LG-124 | [Ember’s supper](SLICE-BUILD-supper-choices.json) | Opus owns the counter and supper modules, their content and counter tests. Check the kitchen plan and the ordinary bell separately. Run the first-page suite without editing it. |
| LG-124 | [Parcel and Page 1](SLICE-BUILD-page-choices.json) | Opus owns the book, its content, Page 2 display and first-page tests. Codex checks the evidence in every version. |
| [LG-125](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-125.json) | [Mixed choices audit](INVESTIGATE-crossed-choices.json) | Neon High prepares the cases first, then runs them on the combined candidate. Codex reproduces findings. Keep design predictions separate from play evidence. |

The factory rule applies immediately to new lesson assignments. Codex coordinates. Use LG-106 for the save rehearsal and LG-108 for the maths return. Reuse these results. Keep the story and existing river conditions unchanged.

## Sequence and boundaries

1. Read the files in each order. The spec and lesson brief are at `pins.spec`. The farm order’s 695 and opening test are at `pins.chooser` in [PR 754](https://github.com/anotherpanacea-eng/learning-garden/pull/754). Other game files start at `pins.main`. Use the batch README at the order revision. Refresh the base before work, report drift and record the actual candidate commit. Wait for independent clearance of 696 before code.
2. Start the test design and the three paper examples in parallel. Reconcile the farm change with the reviewed chooser before integrating it. If 754 is still open, work against its named head in isolation. Do not land, bypass or silently replace that PR. Use the reviewed farm interface for all three encounters. Codex supplies its commit before those builds and the combined revision before the audit.
3. One writer per branch. Use separate Fleet custody before edits. Each build gets one bounded PR and a targeted browser journey. Codex owns shared HTML, farm data, shared story state, integrated browser tests and the final offline rebuild. Serialize changes to shared files, including generated offline files, through Codex. Stop and report a conflict, missing dependency, need for another save field or change to story requirements.
4. Apply the [review rules](../../../AGENTS.md), including the [five tests](../../../docs/specs/666-learning-in-the-world.md). Record the problem, supported action, deeper decision, distinct example and later use. Verify both input methods, sound off and offline. Run the relevant suites and the full source checks on the integrated tree. Report unresolved findings against the specific order.

**Release check.** A setting with no material effect on the first task fails. A difficult problem hidden behind mandatory easy rounds fails. Shortening the prose must keep the evidence needed to reason. All nine pairs must be reachable and independently reversible. No worker releases the game from this commission.
