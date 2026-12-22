# Willowbank coverage verdicts (22 December 2026)

- **Status:** Applied. This pass writes the surviving Willowbank declarations into [`curriculum/atlas.json`](../../../curriculum/atlas.json) `manualReferences` and regenerates [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv), [`docs/learning-atlas.md`](../../../docs/learning-atlas.md) and [`dist/grownup-atlas.json`](../../../dist/grownup-atlas.json) with `node scripts/build-learning-atlas.mjs`. The CSV is a derived file, so a hand edit would fail `--check`.
- **Owner approval:** On 22 December the owner approved Claude editing `topic-coverage.csv` so that it records Willowbank's teaching. That approval replaces the earlier instruction to stay out of the atlas files.
- **Inputs:** [`world-coverage-audit.md`](world-coverage-audit.md) (audited at `1826bf97`) and its 15 December evidence review (checked at `e7fa3c53`). This pass checked current `main` at `008737a`.
- **Marble pin:** `96a7933`. Supplement topics (`d0e6832`) stay out until the pin changes.

## Result

| | Before | After |
| --- | ---: | ---: |
| Distinct topics with any reference | 109 | 124 |
| Declared references | 192 | 223 |
| Willowbank references | 0 | 31 |

One new game declaration, `willowbank` ("Willowbank walking world", route `#willowbank`), opens `/world/`. The world has no hash route for a single stop, so each scope names its stop or encounter.

## How a verdict was decided

- **Record (`scoped-practice`):** the player's own action carries the topic's core move inside a stated limit, and the game checks it. The game must not do the move for them.
- **Record (`explanation`):** the game shows or explains the idea in a worked example or a reply, but the player's action does not need it. These are exposure, not practice, which matches the 15 December "example only" calls.
- **Hold:** neither. The topic stays unmapped until an activity asks for the move.

Every scope states what is not observed. A reference records what an activity offers. Saved farms can retain work such as a chosen plank length or a pinned card sequence. The atlas reads none of it and makes no claim about learning, placement or completion.

## The seventeen proposed additions

| Topic | Encounter | 15 Dec call | Verdict | What decided it |
| --- | --- | --- | --- | --- |
| `mt_19j_5AuuQI` Numbers on a number line | Bobbin's wind | Inspect | Record, practice | Rounds run both ways (0→3, 5→1, 4→2). In wind mode the distance line is visually hidden and spoken only to screen readers, so sighted players read the 0–5 track themselves. A miss does not explain the count, which the scope says. |
| `mt_B3W5EfimJw` Pushes & Pulls | Regatta | Inspect | Record, practice | Three push strengths on the same boat against the same duck is the topic's "gentle versus strong push" evidence. Pulls, direction and Sail are excluded. |
| `mt_WXW0hjNhph` Patterns & Sequences | Ribbon gate | Inspect | Record, practice | The player repairs AB and AAB rows and completes an ABC row with three bare posts. Describing the rule is not asked. |
| `mt_qeZYF6HZ4o` Positional Language | Paper Quay | Inspect | Record, practice | Three cards use above/below alone. Three add a left or right step. Scope limits it to following, not describing. |
| `mt_6J1wmCWf41` Money Addition & Subtraction | Orchard; Loft bun | Narrow | Record, practice (two references) | Change from a dime at the orchard. At the Loft, the starting dishes include a short one (3¢) and an overpayment (5¢), as the review asked. Single items within 10¢. |
| `mt_9REmUc8r4D` Evidence from the Past | Bookstall | Narrow | Record, practice | The Neither stamp is the review's "something neither source settles". The direct gap to historical-thinking vocabulary remains a planning note. |
| `mt_BFJ-ch_8QU` Comparing and ordering measurements | Marsh post | Narrow | Record, practice | Two readings against one clip. Ordering and symbols stay out. |
| `mt_Cqm8iy48UI` Reading tables | Dot's sparrow book | Narrow | Record, practice | Since the audit, *Check Dot's claim* (`claimStepResponse`) has the player find the peak, a tie and a missing note. The program no longer does all the reading. |
| `mt_KaF0SQvaiu` Measuring length and height | Mill | Narrow | Record, practice | Counting spaces from a shared zero. Recording and standard units stay out. |
| `mt_uhuxX8sg9f` Comparing Lengths & Heights | Mill | Narrow | Record, practice | Short, fit and runway compare one plank with one gap. The review's overhang test is a future check, and the scope says only one plank is compared with one gap. |
| `mt_yqAL6O5i_v` Counting objects to 20 | Cauldron | Narrow | Record, practice | Count out one to three of each type. The recipe totals range from three to five. |
| `mt_h0gJcSuwdL` Ratio Problems | Birthday tray | Narrow | **Explanation** | The worked lesson contrasts adding to each jar with adding a whole batch. On the player's own tray, Add batch does the scaling, so no missing value is found by multiplication. Practice would overclaim. |
| `mt_C9ZfT-4cgn` Commutative Multiplication | Supper | Example only | Explanation | What if? shows concrete swaps. Nothing asks for a prediction first. |
| `mt_ezc2m_0dzN` Finding a missing number in addition | Loft bun | Example only | Explanation | The count-on demo carries the reasoning. |
| `mt_PpWSHA-0kv` Addition and subtraction strategies | Bobbin | Hold | Hold | A successful wind does not show counting on or back. |
| `mt_Wa44s-f8Ws` Simple tests and experiments | Regatta | Hold | Hold | The race fixes the comparison. Act IV's tray comparisons may qualify, and are listed below. |
| `mt_qZro923zvz` Light Travels in Straight Lines | Shadow stage | Hold | Hold | The projection belongs to the program. |

## The fourteen existing topics

Their existing references are unchanged. None raises the distinct count.

| Topic | Verdict | Note |
| --- | --- | --- |
| `mt_-hTTat0mBR` What Is a Half? | Record, practice | Halves on pre-marked jugs only. |
| `mt_4lp_b5Pzik` Capacity and volume | Record, practice | Birthday tray, 50 mL steps. |
| `mt_AF2BeFQwfX` Adding money and giving change | Record, practice | Ribbon stall accepts 5¢ or five 1¢ coins. |
| `mt_FbDKeLfBCo` Equivalent fractions | Record, practice (cauldron and jug) | The boat recipe asks for 1/3 on a jug marked in sixths. In Compare, Pip checks an optional prediction on two matching jugs. |
| `mt_Hw70LI5xza` Observation vs Interpretation | Explanation | After a rise or fall, the reply explains that the post cannot tell us why. |
| `mt_LpSuPgL31x` Division as equal sharing | Record, practice | The bell flags uneven plates. Ember’s order also checks sharing six between two guests and grouping six in pairs. |
| `mt_Lu4H4mbsqO` Evidence Versus Interpretation | **Explanation** (review said narrow) | The reply distinguishes visible posture from guessed feelings. The stamps sort sources. No interpretation is built or compared. |
| `mt_Oru08pKlxd` How Shadows Form | Explanation | |
| `mt_PZ909yPrEC` Multiplication as repeated addition | Record, practice | The player builds equal plates. The equation is shown. |
| `mt_TTzJTF-OkG` Questioning Historical Sources | Explanation | |
| `mt_cFltwUQi-d` Fractions of amounts | Record, practice | A third of a six-mark jug means finding two marks. |
| `mt_cPZwlUk8Nd` Coin Values | Explanation | |
| `mt_cqSf213hSa` Measuring length | Record, practice | Pre-aligned spaces, as the scope states. |
| `mt_qgb76wHN2X` Fair testing | Hold | The game fixes the race conditions. |

## Two post-audit encounters added in this pass

Both have a spec crosswalk naming the topic, and the code was checked here.

- `mt__p5n8z5soJ` Step-by-Step Instructions, Bobbin's card rail (spec 675): **record, practice.** It is an existing topic, so the distinct count is unchanged. The prerequisite *Computers in Everyday Life* `mt_XbGfVhfiUz` is touched only by one contrast line and is not recorded.
- `mt_zkFbMLpu3U` Comparing Capacity, Pip's jug (spec 679): **record, practice.** Compare checks an optional prediction about two equal-sized jugs. The delivery board combines orders in one jug. This is the only new distinct topic from outside the audit. Spec 679's *Simple Fraction Sums* `mt_a1FdAsRKOF` is held, because the game computes the combined fill and does not ask the player to add like fractions. The order board displays fraction labels.

## Not reviewed yet: about twenty encounters built after the audit

These shipped after `1826bf97` and have no declarations yet. Each needs the same code check before anything is recorded. Spec crosswalks exist for some of them.

| Encounter (module) | Spec with a crosswalk |
| --- | --- |
| Floating market and High Ford (`market-rate`, `reed-trade`, `high-ford`) | 680, 697 (division as sharing, repeated addition, turns and directions, positional language) |
| Pip's tail bow (`bow`) | 678 |
| Bramble's curiosity tray (`tray`) | 676 |
| Dot's globe (`globe`) | 677 |
| Ember's regroup and batch planner (`regroup`, `batch-planner`) | 679, 679b |
| Guessing Owl, wind bag, bridge deck, last crate, sound paths (`seed-owl`, `wind-bag`, `bridge-deck`, `last-crate`, `sound-paths`) | 702, 704 |
| Gazette headline (`headline`) | 697 |
| Acts III to VI chapters (`act-three` … `act-six`, `second-shower`, `returns`, `plan-ahead`) | 683–686; 684 lists fair-testing and recording-data candidates |
| Costume rack, lantern time, missing date, ribbon box, ribbon cut | none found |

## Checks run

- `node scripts/build-learning-atlas.mjs --check`: 223 references across 124 topics.
- `node test/grownup-atlas-checks.mjs`: passed with 223 references and 124 linked topics.
- `node test/factory-f2f3-checks.mjs`: its pinned coverage counts move from 77 to 90 candidate topics covered and from 109 to 124 mapped. Those two numbers are the only test change.

Marble Skill Taxonomy (v1) © Generative Spark, Inc. (Marble), pinned at `96a7933`. Database, graph and derived index: ODbL-1.0. Topic names and source-derived text: CC-BY-SA-4.0.
