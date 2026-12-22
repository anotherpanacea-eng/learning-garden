# Pip’s sliding scenery · three builds, one recoverable score sheet

**22 December 2026.** Three seats independently built the same encounter. The [protocol](../../orders/bakeoff-sliding-scenery/README.md) called for two blind judges. Only [Neon’s sheet](bakeoff-sliding-scenery/neon-judge.md) has scores and reasons. The [Fable fragment](bakeoff-sliding-scenery/fable-judge.md) ends at the heading. Its key is reported separately and cannot stand in for a score sheet. The two-judge requirement remains unmet.

## What we can verify

All three used game revision `008737a1` and [spec 707 as tested](https://github.com/anotherpanacea-eng/learning-garden/blob/8038d26f7ef7c9ca60d3e92d4e7cccd49ce54b00/docs/specs/707-pips-sliding-scenery.md). Claude started on kit `cf7f6a4a`. Its first run found a selector that mistook result markers for buttons. The other two started on the corrected kit `f9d2d7ed`. All three unchanged builds passed that same corrected journey offline at 320 px.

| Build | Revision | Neon’s key | Points out of 24 | Required fixes |
| --- | --- | --- | ---: | ---: |
| [Claude Opus #781](https://github.com/anotherpanacea-eng/learning-garden/pull/781) | `57e6f227` | B | 16 | 6 |
| [Codex #782](https://github.com/anotherpanacea-eng/learning-garden/pull/782) | `798dee05` | A | 16 | 5 |
| [Gemini #783](https://github.com/anotherpanacea-eng/learning-garden/pull/783) | `ff3021ab` | C | 19 | 5 |

Neon preferred C, then A, then B. The judge and the preferred build came from the same vendor. Claude built in a cloud session and the others ran locally. One encounter in different environments with one verifiable judge cannot establish a general model ranking or a speed comparison.

## What to carry into the game

The shared journey could finish even when the game gave away the answer. Reviewing the builds directly turned up three useful distinctions.

- **Claude** separated the state changes cleanly and gave specific hints. Pip’s cards revealed both starting marks before the player had a chance to spot the unfair comparison. The mill accepted Mat B without a run.
- **Codex** asked for a prediction and required evidence at the mill. Its set of tested mats remembered a fair run even after an unfair repeat replaced the result. The help picture stayed still as the words changed.
- **Gemini** drew the opposing arrows, stepped the example and wrote three reading levels. The close entrance gave away all three high-mark stops before a run. The mill could accept Mat B with no evidence.

**Decision.** Keep all three drafts as references. Review [the combined build, #784](https://github.com/anotherpanacea-eng/learning-garden/pull/784), for release under the [revised lesson](../../../docs/specs/707-pips-sliding-scenery.md). It draws on the prediction and comparison sequence in #782 and the illustration and reading choices in #783. It was never a fourth blind entry.

## What to test next time

Before assigning a build, put the key teaching decisions into the shared test. Look for an early clue before the player replies, try to give an answer without evidence, and rerun a comparison after changing one condition. A fair experiment can still answer a different question. At the mill, both mats work from the middle, but only one works from the top. The reply should explain why both observations matter.

The original brief put the flour on the tile where Mat B stopped and left the choice controls ambiguous. The revised spec puts flour on tile 4, separates choosing from running, and defines how fair pairs and replacement markers work. Use those rules to review the release. Replay the experiment with the historical pins above.
