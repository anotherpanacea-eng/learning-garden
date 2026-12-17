# D1–D8 · Post-D8 Whole-Game Revisit & Portfolio Synthesis

Fleet custody [#2059](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2059) · Portfolio synthesis for `LG-96` (`factory/orders/willowbank-depth/README.md:11`) · Authored by Gemini Neon High after completing all eight investigations (`D1`–`D8`).

- **Pins:** Portfolio baseline `dc9263845b0f49aa1079e257c85ea53ef8f2ee20` checked against `main` `ba15a6ecfd434dea1dccc2b5facea5764021a50e`; Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Synthesis memo only. No code, save, atlas, or deployment change. Owner decides which candidate slice advances to a build spec.

## 1. Whole-game consequential-decision revisit (`README.md` L11)

Comparing the opening three moments of Willowbank against what all eight `LG-96` investigations (`D1`–`D8`) reveal:

| Opening moment (`ba15a6ec`) | Current first consequential choice | Best depth-backed upgrade (preserving the quick story path) |
|---|---|---|
| **Opening farm (`valley.json:156–189`)** | None — paper colour is cosmetic; `candle` and `trim` each converge on one predetermined craft. | Keep quick story path intact; let **D3 Slice 1** (school-free sample lantern wager) and **D6 Slice 1** (clockwork counterexample at the farm window) sit open from visit 1 so players can challenge a prediction immediately without unlocking a school first. |
| **First repair — Barn (`core.mjs:216–232`, `cauldron-core.mjs:73–84,139–148`, `cauldron.mjs:678,973–979`)** | Partial — players can already switch repair requests (`#select-request`) and see distinct insufficient vs. excessive-refund outcomes, while the barn mix (`2 petals, 1 acorn, 1/2 jug`) has one unique right answer and paint colour is cosmetic. | Leave the single-recipe path intact as the quick story path; add an optional in-scene repair choice (two valid roof-patch mixes with distinct ingredient/water trade-offs inside the barn repair dialog) alongside **D1 Slice 1** (`Drinks` eight-seat encore) and **D2 Slice 1** (`mill` 14-rail loading pen). |
| **First show — Story Loft (`loft.mjs:143–260`, `Spec 670:39–45`)** | Narrow on visit 1 — cue order changes playback text and Spec 670 already ships Mira's rehearsal & magpie return (`L245`), while `magpie` stays hidden until a saved return and **Offer this idea** accepts an untouched default. | Build on Spec 670's existing L2-E1 Loft stage with **D1 Slice 1** inside `#loft` `Drinks` so the Story Loft delivers genuine two-plan decisions on visit 1 while preserving Specs 673 & 674 and keeping **Celebrate** open throughout. |

### Cross-cutting giveaway pattern found across `D1`–`D8`
Every single live toy inspected across `D1`–`D8` shares one structural pattern: **an existing UI shortcut or caption announces the answer before the player tests a rival claim** — e.g., `#loft-batch` in Drinks (`D1`), the 1-D numbered ruler in Mill (`D2`), `"Shadow on Bear! Now try right"` in `shadow.mjs:59` (`D3`), the recipient naming the missing clue in `message-content.mjs` (`D4`), and `#garden-best` auto-highlighting maxima in `garden-book.mjs:100–114` (`D8`). Across all eight memos, the cleanest non-destructive repair is identical: **let the player commit a reversible plan or prediction first, show an interpretable physical/social consequence (spill puddle, 11th crate outside the rail, tied Middle shadow, both messengers lifting baskets), and keep separate-material `Show me` help independent of challenge!**

## 2. Full `D1`–`D8` portfolio matrix

| Order | Home & live host (`ba15a6ec`) | Core dilemma | Save impact (Slice 1) | Marble `96a7933` audit summary | Readiness rank |
|---|---|---|---|---|---|
| **D1** · Ember’s eight-seat encore | II · `cafe` (`#loft` `Drinks`) | Split 4 guest pairs across two 500 mL-jar trays (`2+2` minimax vs. `3+1` level-entrance; `4+0` spills `600 > 500`); `3¢` flask vs. `4¢` scoop | **Zero new keys** (Test 5 deferred / partial claim) | `mt_4lp_b5Pzik` narrowed fit; **`mt_RXnyhCRYXA` rejected** (M2 division-with-remainders prereqs) | **#1** |
| **D2** · The miller’s moving fence | II · `mill` (`#mill`) → `farm` | Spend 14 rails two ways (`2×5=10` overflows 11th crate vs. `3×4=12` fits) on a new 6×6 peg grid; separate posts, gaps, squares; 12-plot garden border | **Zero new keys** (Test 5 deferred; preserves `round.bridge` & 1–5 ruler) | `mt_wE7-Gs9ENL` & `mt_Jvvh5P06NV` both narrowed strong fits (CSV prereqs + inline bridges) | **#2** |
| **D6** · Can Bobbin beat a bad rule? | III · `farm` (`#clockwork`) → `mill` | Invent a counterexample breaking a defective sorting/wind rule, then repair the procedure | **Zero new keys** (existing `#clockwork` host) | Narrowed Marble anchor; debugging and test suites explicitly flagged as original extension (`D6:65–69`) | **#3** |
| **D3** · Wick settles a wager | II · `farm` (`#shadow-theatre`) → `cafe` | Pick an off-centre stop separating Pip vs. Wick (Middle `480` ties both!); hidden lantern inversion & confounded puppet test | **Zero new keys** (Test 5 deferred; school-free sample opener) | `mt_qgb76wHN2X` & `mt_obF-6VYRya` narrowed strong fits; **`mt_Oru08pKlxd` (S6) deferred** (3 unmapped prereqs + fixed halfway model) | **#4** |
| **D5** · Léon’s two charts | III · `saules` (`#quay`) → `ferry` | Translate between relative directions and stable harbour addresses | **Zero new keys** (reuses `round.quay`) | Strong spatial/reference fit (reviewed in `D5-routes-neon.md`) | **#5** |
| **D4** · The two readings of Dot’s note | II → III · `cafe` → `saules` (`#quay` Slice 2 first) | Remove lost pointing gestures (`"above that one"`) across shifted quay starts; side-by-side situational ambiguity | **Zero new keys** (reuses `round.quay`) | `mt_OyOYHlZ2_T` narrowed fit; `mt_I65kFjWwnF`/`mt_HWYAspz-LK` narrowed/rejected | **#6** |
| **D7** · Missing sentence in the Gazette | IV · `marsh` → `cafe` (Gazette pinboard vs. held Library meeting, `D7:68–86`) | Weigh rival explanations & trade-offs with honest evidence bounds | **Zero new keys** for session-only Gazette (recommended independently; host undecided); only the meeting is held for host/save decisions (`D7:66–86`) | S1 / E3 alignment (`D7:64` expressly **excludes H1**) | **#7** |
| **D8** · Dot’s watch begins again | V → VI · `farm` (`#garden`) → `marsh` | Measure-dependent reversals (peak vs. `>=1`/`>=2`/`>=3`), unequal denominators, `0/5` lost-note bounds | Honest 4-code `story.garden` limit (Slice 2 awaits `#marsh-watch`) | `mt_7VrR1GzhrN` narrowed fit; **`mt_H6LlpWgEYS` upstream defect flagged** (line vs. bar graph) | **#8** |

## 3. Recommended first three builds (matching portfolio ranking above)

1. **#1 — D1 Slice 1 (`Ember’s eight-seat encore` inside `#loft` `Drinks`):** Highest immediate player impact on visit 1, drops cleanly into the already-tested Story Loft `Drinks` host beside Specs 673 & 674, requires **zero** new save keys or rooms, has crisp conservation + per-jar overflow math (`600 > 500`), and directly upgrades the opening village loop identified in §1.
2. **#2 — D2 Slice 1 (`Miller’s 14-rail loading pen` inside `#mill`):** Pairs naturally with D1 in Act II, introduces a clean 6×6 peg loading-pen sheet inside `#mill` without stretching the 1-D 5-space bridge ruler (`content/mill.json:2–20`), delivers two strong M5 curriculum candidates (`mt_wE7-Gs9ENL` + `mt_Jvvh5P06NV`), and gives children a tactile counterexample (`2 × 5` vs. `3 × 4`) with harmless reversible overflow.
3. **#3 — D6 Slice 1 (`farm` clockwork debugging) — with D3 Slice 1 (`Wick’s wager target`) as #4:** **D6** drops directly into `#clockwork` right beside Spec 675 with zero new save keys, while **D3** immediately follows to unlock S1 fair-testing + evidence-revision depth early in Act II via a school-free sample lantern.

**Owner decisions queued from `D1`–`D8`:**
- Pick which 1–2 slices from `{D1, D2, D3, D4-S2, D5-S1, D6-S1, D8-S1}` to admit as formal build specs next.
- Confirm keeping all first-wave depth slices **save-neutral** (zero new `farm.progress` keys until voluntary-replay playtests confirm lasting marks are wanted).
