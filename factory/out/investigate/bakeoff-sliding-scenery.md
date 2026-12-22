# Pip’s sliding scenery · three builds and two blind readings

**22 December 2026.** Three seats independently built the same encounter under the [comparison protocol](../../orders/bakeoff-sliding-scenery/README.md). [Fable 5.2](bakeoff-sliding-scenery/fable-judge.md) and [Neon High](bakeoff-sliding-scenery/neon-judge.md) scored separate shuffles. The first copy of Fable’s sheet was truncated. Its author restored the complete output in `e820e0f0`. The original shuffle file for Fable was unavailable for independent inspection. The sheet’s key agrees with the cited patch lines and build sizes.

## What we can verify

All three used game revision `008737a1` and [spec 707 as tested](https://github.com/anotherpanacea-eng/learning-garden/blob/8038d26f7ef7c9ca60d3e92d4e7cccd49ce54b00/docs/specs/707-pips-sliding-scenery.md). Claude started on kit `cf7f6a4a`. Its first run found a selector that mistook result markers for buttons. The other two started on the corrected kit `f9d2d7ed`. All three unchanged builds passed that same corrected journey offline at 320 px.

Each score is out of 24. The final number in each column counts the changes the judge required.

| Build | Revision | Fable · letter / score / fixes | Neon · letter / score / fixes |
| --- | --- | --- | --- |
| [Claude Opus #781](https://github.com/anotherpanacea-eng/learning-garden/pull/781) | `57e6f227` | A / 18 / 2 | B / 16 / 6 |
| [Codex #782](https://github.com/anotherpanacea-eng/learning-garden/pull/782) | `798dee05` | B / 22 / 0 | A / 16 / 5 |
| [Gemini #783](https://github.com/anotherpanacea-eng/learning-garden/pull/783) | `ff3021ab` | C / 17 / 2 | C / 19 / 5 |

**Fable preferred Codex** for the fair-test sequence and phone layout, with Claude second. **Neon preferred Gemini** for its pictures, worked examples and reading levels, with Codex second despite its points tie with Claude. Both flagged the visible release marks in #781, the premature answer in #783 and the untested mill decisions in both.

Neon preferred a build from its own vendor. A single encounter cannot establish why. Claude built in a cloud session and the others ran locally. Use these observations to guide the next trial, without inferring an overall model ranking or comparing speed.

## What to carry into the game

The shared journey could finish even when the game gave away the answer. Reviewing the builds directly turned up three useful distinctions.

- **Claude** separated the state changes cleanly and gave specific hints. Pip’s cards revealed both starting marks before the player had a chance to spot the unfair comparison. The mill accepted Mat B without a run.
- **Codex** asked for a prediction and required evidence at the mill. Its set of tested mats remembered a fair run even after an unfair repeat replaced the result. The help picture stayed still as the words changed.
- **Gemini** drew the opposing arrows, stepped the example and wrote three reading levels. The close entrance gave away all three high-mark stops before a run. The mill could accept Mat B with no evidence.

**Decision.** Keep all three drafts as references. Review [the combined build, #784](https://github.com/anotherpanacea-eng/learning-garden/pull/784), for release under the [revised lesson](../../../docs/specs/707-pips-sliding-scenery.md). It draws on the prediction and comparison sequence in #782 and the illustration and reading choices in #783. It was never a fourth blind entry.

## What to test next time

Before assigning a build, put the key teaching decisions into the shared test. Look for an early clue before the player replies, try to give an answer without evidence, and rerun a comparison after changing one condition. A fair experiment can still answer a different question. At the mill, both mats work from the middle, but only one works from the top. The reply should explain why both observations matter.

The original brief put the flour on the tile where Mat B stopped and left the choice controls ambiguous. The revised spec puts flour on tile 4, separates choosing from running, and defines how fair pairs and replacement markers work. Use those rules to review the release. Replay the experiment with the historical pins above.
