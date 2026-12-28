# 679a · Jug comparison (addendum to 679)

Author Claude Opus, for independent Codex review. Branch `claude/lg97-jug-compare-20261218` under LG-97/LG-100, Act I, strand M3 (the jug). Base main `f2d32c7c`, Marble pin `96a7933`. Codex verified on Dec 17 that Jane LESSONS `58b0436` and Marble research and dependencies `d0e6832` are unchanged from 679 §11. The checked study and teaching requirements of 679 apply in full.

## Encounter

At the jug, a new **Compare** button sits beside the existing orders. The quick trip, Bar, Marks, spare example, neighbour choice, Story and exits behave as they do today. Compare places two strips side by side on the shared twelfths scale and pours each one alone. It shows one amount per jug and never the combined height of a trip. The first jug's level is shown. The second strip shows its marks, but its level stays hidden until **Pour**.

Pip asks **Lower, level or higher?** about the second jug against the first. The three buttons start with none selected. The Bar's opening midpoint is never read as an answer. **Pour** is always available. Pouring with no answer is exploration only. It shows the result without a verdict and is not recorded as a prediction.

## Routes and worked numbers

| Board | First | Second | Heights /12 | Result |
| --- | --- | --- | --- | --- |
| Day 1 | Barn 1 of 2 | Baker 2 of 4 | 6, 6 | Level |
| Morning | Barn 1 of 2 | Otter 3 of 6 | 6, 6 | Level |
| Morning | Barn 1 of 2 | Baker 1 of 3 | 6, 4 | Lower |
| Morning | Barn 1 of 2 | Cottage 2 of 3 | 6, 8 | Higher |

The Cottage pair is oriented so that Cottage is second, which makes **Higher** a real answer.

Otter has three marks to Barn's one and reaches the same level. That is the counterexample to "more marks means more water". Baker's one mark against Barn's one mark lands lower, so counting marks fails in both directions. After the Otter pour, Pip asks whether more marks means more water and offers the Baker pair to test the idea on the same scale. The player may predict again and pour again. The previous prediction and its outcome stay visible beside the current attempt. Older attempts are not kept.

## Feedback

After each pour, both levels stay shown with a level line or a gap between them, read against the twelfths scale. The text states facts, for example "Barn stops at 6 of 12. Otter stops at 6 of 12. Level." When a prediction differs, the text adds a reason specific to the pair and to the guess. Each reason opens with a sentence aimed at the idea behind that guess, then gives the pair's arithmetic. A child who counted marks and a child who thought a small mark means little water get different first sentences:

| Pair | Said higher | Said lower | Said level |
| --- | --- | --- | --- |
| Baker 2 of 4 (level) | "Baker has more marks, but each one is smaller. Baker's marks are quarters. Two of them make one of Barn's." | "A quarter is small, but Baker has two. Baker's marks are quarters. Two of them make one of Barn's." | (right) |
| Otter 3 of 6 (level) | "Otter has more marks, but each one is smaller. Three of them make one of Barn's." | "Otter's marks are small, but there are three. Three of them make one of Barn's." | (right) |
| Baker 1 of 3 (lower) | "Cutting a jug into three parts makes smaller parts than cutting it into two. Baker's one mark is a third. It is smaller than Barn's half." | (right) | "Both orders are one mark, but the marks are different sizes. Baker's one mark is a third. It is smaller than Barn's half." |
| Cottage 2 of 3 (higher) | (right) | "A third is smaller than a half, but Cottage has two. Cottage's marks are thirds. Two of them go past Barn's half." | "Both orders are one mark short of full. Cottage's missing mark is a third, smaller than Barn's missing half. Two thirds go past Barn's half." |

`jug.json` keeps these as `reasons` keyed by the wrong guess, with no entry for the right one.

There are no scores, stars or praise tiers. **Hear** speaks the same sentences, and every fact is on screen with sound off.

## Escape and Help

**Back to the jug** leaves at any time and restores the order board, with any draft order the player had before Compare left intact. **Help** shows its own example (2 of 3 beside 2 of 6, which is 8 and 4 twelfths) and never the current pair. Closing or cancelling Help restores the prediction, pours and line exactly as the player left them.

## Topics (candidates only)

| Topic | Hard prerequisites |
| --- | --- |
| `mt_FbDKeLfBCo` Equivalent fractions | `mt_MyGblah2yY`, `mt_vKcxX6iNOA` |
| `mt_IfEgu0X449` Comparing fractions | `mt_Kr3IyA6m-O` |
| `mt_Ep7TDFuYUa` Equivalent fractions on a number line (exposure only) | `mt_FbDKeLfBCo`, `mt_NoB20kVa4w`, `mt_ndGqFPWyen` |

These make no coverage claim until the hard edges have support. The vertical strip is not a number line, so the number-line topic is exposure only.

## State

Comparison state lives in memory only (the active pair, prediction and pour, the latest predicted result and at most one earlier response). It is discarded on exit, sleep or reload. The board reads the existing day and morning state. There are no new save fields, gates or story writes.

## Files

- `dist/world/jug.mjs` holds the Compare view, the buttons, Help and Hear.
- `dist/world/jug-core.mjs` gains a pure `compare(a, b)` using the twelfths that `board` computes with `height`.
- The existing `dist/world/content/jug.json` holds the pairs, lines and a reason for each wrong guess on each pair.
- The existing jug styles and tests are updated.

No new runtime files are added. Offline cache regeneration is left to Codex. Any shared stylesheet or offline list is coordinated with the supper branch before it is edited.

## Acceptance

1. Order data matches the §4.2 and §4.6 heights.
2. Pouring with no answer gives the result with no verdict and records no prediction.
3. A real prediction gets matching or corrective text with that pair's reason, and a second try shows the current attempt and the one before it.
4. The morning board after sleep, and after an offline reload, offers the Otter, Baker and Cottage pairs, and Cottage reads as Higher.
5. Temporary play leaves saves untouched, and Back leaves a pre-existing draft order intact.
6. Cancelled Help restores the player's work.
7. Keyboard alone completes every route, with visible focus.
8. At 320 px and in short landscape, both strips and all buttons show without clipping.
9. The quick trip and Story routes are unchanged.
10. Sound off loses no information.
11. The second level is hidden until Pour.
