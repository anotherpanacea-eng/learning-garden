# Willowbank 17-Core Curriculum Coverage Audit

- **Status:** Candidate coverage proposal only (does not edit [`curriculum/atlas.json`](../../../curriculum/atlas.json), [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv), or game code; identifies candidate activity references and does not establish what players have learned).
- **Audited codebase:** `main` at `1826bf97` (all `17` `dist/world/*-core.mjs` modules plus paired UI callers and content JSONs). Local checks verified: `node scripts/build-learning-atlas.mjs --check` plus `27` source suites (`26` `test/world-*-checks.mjs` suites plus [`test/world-checks.mjs`](../../../test/world-checks.mjs)). These suites exercise game behaviour and atlas integrity; they do not validate the prose in this memo.
- **Reference taxonomies:** Marble Skill Taxonomy (v1), © Generative Spark, Inc. (Marble), pinned at `96a7933` ([`curriculum/marble/topics.json`](../../../curriculum/marble/topics.json), [`curriculum/marble/dependencies.json`](../../../curriculum/marble/dependencies.json)); upstream supplement `d0e6832` ([`curriculum/marble-supplement/topics.json`](../../../curriculum/marble-supplement/topics.json)) tracked separately beside the pin.

## Original proposal and prerequisite scenario

At `1826bf97`, [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv) maps **109 / 1590** pinned Marble topics (68 scoped practice, 25 authored task, 16 explanation) and records **0** references to Willowbank's playable `dist/world/*-core.mjs` modules. Auditing the runtime code and UI callers of all **17** `dist/world/*-core.mjs` files separates **14 playable learning cores** from **3 infrastructure cores** (`first-page-core.mjs`, `valley-core.mjs`, `walk-core.mjs`, which carry no curriculum claim).

Key findings from code-verified player actions (separating what the player does from what the program computes):

- **31 unique pinned (`96a7933`) candidate topics** across the 14 playable cores:
  - **17 proposed additions** currently marked `not yet mapped` (reaching `126` only if every proposed addition survives evidence review).
  - **14 overlapping references** already referenced by older screens, with related actions in Willowbank.
- **Transitive hard-prerequisite crosswalk (`96a7933` hard edges only, over existing + all proposed references):**
  - **Complete prerequisite chains:** **4** proposed additions have no missing hard ancestor anywhere in the pinned graph.
  - **Missing earlier prerequisites:** **6** proposed additions have all immediate hard prerequisites represented under the full proposed set, yet still have earlier unmapped ancestors (and `mt_KaF0SQvaiu` *Measuring length and height* also depends on `mt_uhuxX8sg9f` from the third bucket, so a zero-direct-gap subset alone cannot support it).
  - **Missing immediate prerequisites:** **7** proposed additions still have at least one direct unmapped hard prerequisite.
- **Existing mapped topics gaining immediate prerequisite references:** **6** existing mapped topics gain at least one immediate hard prerequisite reference from the proposed additions; **4** then have all immediate prerequisites represented, and **0** have their whole transitive chain represented.
- **Supplement (`d0e6832`) matches (kept separate from `96a7933`):** **2** supplement-only topics match built mechanics without an exact `96a7933` counterpart — `mt_SOM6Imm2sO` (*Reading between scale marks*, `reed-core.mjs` `frameMark`) and `mt_2mb17lUCPD` (*Creating and shaping musical sound*, `ribbon-core.mjs` My tune playback, kept separate from pattern repair).

> **Planning diagnostic note:** Transitive prerequisite gaps are planning diagnostics rather than access gates. Per Spec 49 §8, explicit support or a documented exception can cover a gap while keeping learner access open.

## Evidence review on 15 December

Codex compared the audited revision with [main at e7fa3c53](https://github.com/anotherpanacea-eng/learning-garden/commit/e7fa3c53e0ade617e84b64b30d22db219abe6aa3). The 17 core files and the pinned graph are unchanged. The Loft now clarifies the Morning example, returns keyboard focus after removing the last coin and avoids promising a future magpie in temporary play. The atlas check and all 27 world source suites passed again. Browser journeys below are pointers for the next check.

**Keep the official count at 109 distinct topics with 192 references.** Start with four small inspections. Eight proposals need a narrower claim, two support an explanation at most, and three lack the proposed evidence. The 17 additions and the ceiling of 126 describe the original scenario for checking prerequisites. The JSON preserves that graph and records the decision on each addition. A held claim has no proposed registration kind.

| Candidate | Activity | Decision | What to try or verify |
| --- | --- | --- | --- |
| `mt_19j_5AuuQI` | Bobbin | Inspect first | Choose a wind before release in both directions. Check whether counting intervals explains a miss. Restrict the claim to the 0–5 track. |
| `mt_B3W5EfimJw` | Regatta | Inspect first | Compare two pushes going the same way. Ask which would tie the duck before replay. Exclude Sail and any claim about pulls. |
| `mt_WXW0hjNhph` | Ribbon | Inspect first | Repair a tangle and continue a different repeat. Check whether the player can indicate the repeating part before feedback. |
| `mt_qeZYF6HZ4o` | Postcard | Inspect first | Identify the destination from a different starting sign. Separate following a direction from describing a position. |
| `mt_6J1wmCWf41` | Bun | Narrow | Have Pip check a short dish and an overpayment. Limit the claim to cents and the displayed prices. |
| `mt_9REmUc8r4D` | Paris | Narrow | Ask what a date card can settle that a photograph cannot. Require an example of something neither source settles. |
| `mt_BFJ-ch_8QU` | Marsh | Narrow | Compare two readings against the same clip. Leave ordering several measures and recording symbolic inequalities open. |
| `mt_Cqm8iy48UI` | Garden | Narrow | Find a seen zero, a lost count and an unchecked cell. The program finds the busiest slot. |
| `mt_KaF0SQvaiu` | Mill | Narrow | Measure spaces from zero. Leave recording and using standard units open. |
| `mt_h0gJcSuwdL` | Birthday | Narrow | Change the guest count before pouring. Ask for a prediction before feedback. A single late pair cannot demonstrate scaling. |
| `mt_uhuxX8sg9f` | Mill | Narrow | Compare a fitting plank with one that overhangs. Both cross. Ask the player to show which extends farther. |
| `mt_yqAL6O5i_v` | Cauldron | Narrow | Build an ingredient set by type. Check whether counts still make sense after one item is removed. |
| `mt_C9ZfT-4cgn` | Supper | Example only | Predict whether the same six puffs suffice before rearranging them. The displayed swap alone leaves the general rule and division open. |
| `mt_ezc2m_0dzN` | Bun | Example only | The count-on example supplies the reasoning. Ask for the amount needed from a new starting price before showing it. |
| `mt_PpWSHA-0kv` | Bobbin | Hold | Ask for a forward and backward trace. A successful release alone does not identify the strategy. |
| `mt_Wa44s-f8Ws` | Regatta | Hold | Let the player select two comparable trials and use the result to answer a question. Running a race alone is insufficient. |
| `mt_qZro923zvz` | Shadow | Hold | Predict a landing before the lamp moves and trace a ray. The projection formula belongs to the program. |

### What changes if we count only possible practice?

If the four first inspections and eight narrower claims all qualify, the number of distinct topics with references could reach **121**. Within those twelve, four have all hard ancestors referenced, four lack earlier ancestors and four have a direct gap. Only four existing topics would gain a direct prerequisite reference. Holding the regatta experiment claim removes the proposed support for Recording Data and Fair testing. A view of the boat race cannot stand in for either.

The JSON field `practice_scenario` records this subset. The tables below retain all seventeen for comparison. Recompute the graph for the actual selection before changing the atlas.

### What about the fourteen topics already in the atlas?

Existing references stay as they are. Every proposed Willowbank overlap still needs an evidence check before registration. None increases the distinct topic count. Apply the following limits to the proposed world references only.

| Topic | Decision | Check before registration |
| --- | --- | --- |
| `mt_-hTTat0mBR` What Is a Half? | Narrow | Try a different jug after the barn. Check whether the player identifies the equal parts. |
| `mt_4lp_b5Pzik` Capacity and volume | Narrow | Compare a café pour and the Loft pair. Look for reading a marked volume before feedback. |
| `mt_AF2BeFQwfX` Adding money and giving change | Narrow | Ask for a different coin combination and check the change independently. |
| `mt_FbDKeLfBCo` Equivalent fractions | Narrow | Compare equal-sized jugs marked in halves and quarters without the guide filling them. |
| `mt_Hw70LI5xza` Observation vs Interpretation | Example only | Ask which conclusion the marks alone cannot support. A caption may supply it. |
| `mt_LpSuPgL31x` Division as equal sharing | Narrow | Move a puff between uneven plates while keeping the total fixed. |
| `mt_Lu4H4mbsqO` Evidence Versus Interpretation | Narrow | Ask which detail rules out a stamp. Separate a justified answer from replay. |
| `mt_Oru08pKlxd` How Shadows Form | Example only | Show what happens with and without the puppet. A moving shadow alone leaves the explanation and size relationship open. |
| `mt_PZ909yPrEC` Multiplication as repeated addition | Narrow | Ask the player to show equal groups before the equation appears. Repeating a scoop alone is insufficient. |
| `mt_TTzJTF-OkG` Questioning Historical Sources | Example only | Ask what the source credit can and cannot establish. The source panel provides the example. |
| `mt_cFltwUQi-d` Fractions of amounts | Narrow | Ask the player to show what counts as a whole. Restrict any claim to the marked jug. |
| `mt_cPZwlUk8Nd` Coin Values | Example only | Ask for an equivalent value without reading it from the coin label. |
| `mt_cqSf213hSa` Measuring length | Narrow | Ask the player to show which spaces they measured from the shared zero. |
| `mt_qgb76wHN2X` Fair testing | Hold | The game fixes the race conditions. Ask the player which variables must stay the same and let them choose a comparison. |

### What to test when the player returns

The [Loft](../../../dist/world/loft.mjs) already lets the player check the baker’s dish for Pip and use Ember’s recipe for two late ducks. Compare a kept farm with both relevant offers against one with neither. Check whether the earlier work changes a decision the player can make. A greeting or a pin alone establishes recognition. Leave transfer open until someone uses the prior idea in a fresh situation.

Keep upcoming work out of this count. The pump trial asks for two orders in one jug. The current repair uses one recipe at a time. The proposed mill pen asks about area and perimeter. Today’s plank only compares lengths. Wick’s proposed prediction test would require choosing evidence before the reveal. Today’s lamp shows the result. Review each again only when playable.

## 17-Core ledger (`dist/world/*-core.mjs`)

| Core module | Role | Stop ID | Related tests | Candidate pinned topics (`96a7933`) | Key scope limit |
| --- | --- | --- | --- | --- | --- |
| [`archive-core.mjs`](../../../dist/world/archive-core.mjs) | playable | `paris` | [`world-bookstall-checks.mjs`](../../../test/world-bookstall-checks.mjs), [`world-bookstall-browser.py`](../../../test/world-bookstall-browser.py) | `mt_9REmUc8r4D` Evidence from the Past (**NEW**); `mt_Lu4H4mbsqO` Evidence Versus Interpretation (overlaps); `mt_TTzJTF-OkG` Questioning Historical Sources (overlaps) | One historical photograph paired with two modern summary date cards and one fictional envelope. |
| [`birthday-core.mjs`](../../../dist/world/birthday-core.mjs) | playable | `cafe` | [`world-birthday-checks.mjs`](../../../test/world-birthday-checks.mjs), [`world-birthday-browser.py`](../../../test/world-birthday-browser.py) | `mt_4lp_b5Pzik` Capacity and volume (overlaps); `mt_PZ909yPrEC` Multiplication as repeated addition (overlaps); `mt_h0gJcSuwdL` Ratio Problems (**NEW**) | Even guest counts (2, 4, 6), fixed 100 mL / 150 mL pair batch, 50 mL increments, and 500 mL ceiling. |
| [`cauldron-core.mjs`](../../../dist/world/cauldron-core.mjs) | playable | `farm` | [`world-cauldron-checks.mjs`](../../../test/world-cauldron-checks.mjs), [`world-cauldron-browser.py`](../../../test/world-cauldron-browser.py) | `mt_yqAL6O5i_v` Counting objects to 20 (**NEW**); `mt_-hTTat0mBR` What Is a Half? (overlaps); `mt_cFltwUQi-d` Fractions of amounts (overlaps); `mt_FbDKeLfBCo` Equivalent fractions (overlaps) | Small ingredient counts (at most 5 per recipe) and five fixed proper fractions on marked jugs. |
| [`clockwork-core.mjs`](../../../dist/world/clockwork-core.mjs) | playable | `farm` | [`world-clockwork-checks.mjs`](../../../test/world-clockwork-checks.mjs), [`world-clockwork-browser.py`](../../../test/world-clockwork-browser.py) | `mt_PpWSHA-0kv` Addition and subtraction strategies (**NEW**); `mt_19j_5AuuQI` Numbers on a number line (**NEW**) | Integer gaps from 1 to 5 on a 0..5 track with one turn-count scalar per round. |
| [`garden-core.mjs`](../../../dist/world/garden-core.mjs) | playable | `farm` | [`world-garden-checks.mjs`](../../../test/world-garden-checks.mjs), [`world-garden-browser.py`](../../../test/world-garden-browser.py) | `mt_Cqm8iy48UI` Reading tables (**NEW**) | Pre-populated small-integer tables (0..5 sparrows) where the program computes the peak and the player reads cells and selects a schedule. |
| [`loft-core.mjs`](../../../dist/world/loft-core.mjs) | playable | `cafe` | [`world-loft-checks.mjs`](../../../test/world-loft-checks.mjs), [`world-loft-browser.py`](../../../test/world-loft-browser.py) | `mt_4lp_b5Pzik` Capacity and volume (overlaps); `mt_6J1wmCWf41` Money Addition & Subtraction (**NEW**); `mt_ezc2m_0dzN` Finding a missing number in addition (**NEW**) | Two fixed transfer opportunities (one 100/150 mL pair and one 6c-from-10c change scenario with 1c/5c coins). |
| [`mill-core.mjs`](../../../dist/world/mill-core.mjs) | playable | `mill` | [`world-mill-checks.mjs`](../../../test/world-mill-checks.mjs), [`world-mill-browser.py`](../../../test/world-mill-browser.py) | `mt_uhuxX8sg9f` Comparing Lengths & Heights (**NEW**); `mt_KaF0SQvaiu` Measuring length and height (**NEW**); `mt_cqSf213hSa` Measuring length (overlaps) | Whole-number unit spaces (1..5) pre-aligned at zero. |
| [`orchard-core.mjs`](../../../dist/world/orchard-core.mjs) | playable | `cafe` | [`world-orchard-checks.mjs`](../../../test/world-orchard-checks.mjs), [`world-orchard-browser.py`](../../../test/world-orchard-browser.py) | `mt_AF2BeFQwfX` Adding money and giving change (overlaps); `mt_6J1wmCWf41` Money Addition & Subtraction (**NEW**); `mt_cPZwlUk8Nd` Coin Values (overlaps) | Three fixed single-item stalls within 10c using 1c, 5c, and 10c cent coins. |
| [`quay-core.mjs`](../../../dist/world/quay-core.mjs) | playable | `saules` | [`world-quay-checks.mjs`](../../../test/world-quay-checks.mjs), [`world-quay-browser.py`](../../../test/world-quay-browser.py) | `mt_qeZYF6HZ4o` Positional Language (**NEW**) | Viewer-relative 3x2 landmark addressing only. |
| [`reed-core.mjs`](../../../dist/world/reed-core.mjs) | playable | `marsh` | [`world-reed-checks.mjs`](../../../test/world-reed-checks.mjs), [`world-reed-browser.py`](../../../test/world-reed-browser.py) | `mt_BFJ-ch_8QU` Comparing and ordering measurements (**NEW**); `mt_Hw70LI5xza` Observation vs Interpretation (overlaps); `mt_SOM6Imm2sO` Reading between scale marks (*d0e6832*) | Integer 0..5 post comparisons and framing two non-integer marks (one storm sketch, one practice) between 50 cm ticks. |
| [`regatta-core.mjs`](../../../dist/world/regatta-core.mjs) | playable | `farm` | [`world-regatta-checks.mjs`](../../../test/world-regatta-checks.mjs), [`world-regatta-browser.py`](../../../test/world-regatta-browser.py) | `mt_B3W5EfimJw` Pushes & Pulls (**NEW**); `mt_Wa44s-f8Ws` Simple tests and experiments (**NEW**); `mt_qgb76wHN2X` Fair testing (overlaps) | Three controlled push levels (Puff trails, Breeze ties, Gust wins) on a deterministic straight track opened at farm (Sail runs a separate 2,800 ms directional story trip, not a resting control). |
| [`ribbon-core.mjs`](../../../dist/world/ribbon-core.mjs) | playable | `ribbon` | [`world-counter-checks.mjs`](../../../test/world-counter-checks.mjs), [`world-counter-browser.py`](../../../test/world-counter-browser.py) | `mt_WXW0hjNhph` Patterns & Sequences (**NEW**); `mt_2mb17lUCPD` Creating and shaping musical sound (*d0e6832*) | Fixed three-colour palette (red, blue, gold) with three authored pattern-repair/extension cases (ABx4, AABx3, ABCx2) and a separate My tune mode offering three independent colour choices repeated twice (six notes played). |
| [`shadow-core.mjs`](../../../dist/world/shadow-core.mjs) | playable | `farm` | [`world-shadow-checks.mjs`](../../../test/world-shadow-checks.mjs), [`world-shadow-browser.py`](../../../test/world-shadow-browser.py) | `mt_qZro923zvz` Light Travels in Straight Lines (**NEW**); `mt_Oru08pKlxd` How Shadows Form (overlaps) | Three discrete lateral lamp stops with fixed puppet position and opaque hat/puppet. |
| [`supper-core.mjs`](../../../dist/world/supper-core.mjs) | playable | `cafe` | [`world-counter-checks.mjs`](../../../test/world-counter-checks.mjs), [`world-counter-browser.py`](../../../test/world-counter-browser.py) | `mt_LpSuPgL31x` Division as equal sharing (overlaps); `mt_PZ909yPrEC` Multiplication as repeated addition (overlaps); `mt_C9ZfT-4cgn` Commutative Multiplication (**NEW**) | At most 5 puffs per plate across 1..4 plates (authored orders up to total 12). |
| [`first-page-core.mjs`](../../../dist/world/first-page-core.mjs) | infrastructure | `farm` | [`world-first-page-checks.mjs`](../../../test/world-first-page-checks.mjs), [`world-first-page-browser.py`](../../../test/world-first-page-browser.py) | _None (infrastructure)_ | Story-navigation and save-resume state only. |
| [`valley-core.mjs`](../../../dist/world/valley-core.mjs) | infrastructure | `farm` | [`world-valley-checks.mjs`](../../../test/world-valley-checks.mjs), [`world-valley-browser.py`](../../../test/world-valley-browser.py) | _None (infrastructure)_ | World phase state machine and colour persistence only. |
| [`walk-core.mjs`](../../../dist/world/walk-core.mjs) | infrastructure | `farm` | [`world-engine-checks.mjs`](../../../test/world-engine-checks.mjs), [`world-moth-checks.mjs`](../../../test/world-moth-checks.mjs) | _None (infrastructure)_ | 2D map loader, collision, and pathfinding engine only. |

## Proposed `96a7933` additions: transitive hard-prerequisite crosswalk

| Chain status (over existing + all 17 proposed additions) | Topics |
| --- | ---: |
| Complete prerequisite chains (0 direct gaps, 0 earlier gaps) | 4 |
| Missing earlier prerequisites (0 direct gaps under full set, >=1 earlier ancestor gap) | 6 |
| Missing immediate prerequisites (>=1 direct gap) | 7 |

### 1. Complete prerequisite chains (4 topics)

No missing hard ancestor in `96a7933`. Each still requires per-activity evidence review against what the player actually does.

| Topic ID | Topic name | Subject / domain | World core(s) | Proposed kind |
| --- | --- | --- | --- | --- |
| `mt_19j_5AuuQI` | Numbers on a number line | Mathematics / Addition & Subtraction | `clockwork-core.mjs` | `scoped-practice` |
| `mt_B3W5EfimJw` | Pushes & Pulls | Science / Forces & Motion | `regatta-core.mjs` | `scoped-practice` |
| `mt_WXW0hjNhph` | Patterns & Sequences | Mathematics / Geometry | `ribbon-core.mjs` | `scoped-practice` |
| `mt_qeZYF6HZ4o` | Positional Language | Mathematics / Geometry | `quay-core.mjs` | `scoped-practice` |

### 2. Missing earlier prerequisites (6 topics)

All immediate hard prerequisites are represented when considering existing + all proposed additions, but earlier hard ancestors remain unmapped. Note that `mt_KaF0SQvaiu` (*Measuring length and height*) depends directly on `mt_uhuxX8sg9f` (*Comparing Lengths & Heights*) from bucket 3, so adding buckets 1–2 alone leaves `mt_KaF0SQvaiu` with a direct gap.

| Topic ID | Topic name | World core(s) | First missing earlier prerequisites |
| --- | --- | --- | --- |
| `mt_6J1wmCWf41` | Money Addition & Subtraction | `loft-core.mjs`, `orchard-core.mjs` | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total?; `mt_fR0UtsSREU` Reading and writing numbers to 20; `mt_oAK9GXSfqV` Writing digits 0-9; `mt_pbuhUQJjtt` Pounds & Pence Notation |
| `mt_BFJ-ch_8QU` | Comparing and ordering measurements | `reed-core.mjs` | `mt_-P1kdZhHbL` Measuring mass and weight; `mt_NtJYlJdUe9` Measurable Attributes of Objects; `mt_zd0YkB3xNj` Measuring mass and weight; `mt_zkFbMLpu3U` Comparing Capacity |
| `mt_C9ZfT-4cgn` | Commutative Multiplication | `supper-core.mjs` | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total? |
| `mt_Cqm8iy48UI` | Reading tables | `garden-core.mjs` | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total?; `mt_u5HkSxZECM` Pictograms and tally charts; `mt_xppl18avyY` Sorting into categories; `mt_ylXdiVRAYv` Sorting Data into Categories |
| `mt_KaF0SQvaiu` | Measuring length and height | `mill-core.mjs` | `mt_NtJYlJdUe9` Measurable Attributes of Objects _(requires `mt_uhuxX8sg9f` from bucket 3)_ |
| `mt_ezc2m_0dzN` | Finding a missing number in addition | `loft-core.mjs` | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total? |

### 3. Missing immediate prerequisites (7 topics)

| Topic ID | Topic name | World core(s) | Direct unmapped hard prerequisites | Additional earlier gaps |
| --- | --- | --- | --- | --- |
| `mt_9REmUc8r4D` | Evidence from the Past | `archive-core.mjs` | `mt_VXcua6-txq` Vocabulary: historical thinking | None |
| `mt_PpWSHA-0kv` | Addition and subtraction strategies | `clockwork-core.mjs` | `mt_sYpKWbq5ra` One More Each Time | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total? |
| `mt_Wa44s-f8Ws` | Simple tests and experiments | `regatta-core.mjs` | `mt_vJO5Bxk4z-` Observing with simple equipment | `mt_XirhnAB6Ye` Asking scientific questions |
| `mt_h0gJcSuwdL` | Ratio Problems | `birthday-core.mjs` | `mt_ESgc4YBw-a` Percentages; `mt_ePXg_XyCKU` Bar Models for Ratios | `mt_B1zj1RwQ3a` Arrays for multiplication; `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total?; `mt_gtTl3R5buH` What Multiplication Means |
| `mt_qZro923zvz` | Light Travels in Straight Lines | `shadow-core.mjs` | `mt_6w2g7aoPgz` How We See Objects; `mt_SFOSbVnrJ8` Wave Behaviour Vocabulary | `mt_4i-FKXDDXh` Light & Seeing in the Dark; `mt_YPSx5pbpVl` Light & Sound Vocabulary; `mt_gLy3ZgZWiN` Reflecting Light; `mt_p6frRFuxS6` Transparent, Translucent & Opaque |
| `mt_uhuxX8sg9f` | Comparing Lengths & Heights | `mill-core.mjs` | `mt_NtJYlJdUe9` Measurable Attributes of Objects | None |
| `mt_yqAL6O5i_v` | Counting objects to 20 | `cauldron-core.mjs` | `mt_WcfaSfVT33` One-to-one counting; `mt_dmNvjroCPT` How Many in Total? | None |

## Existing mapped topics gaining immediate prerequisite references (6 topics)

Six existing mapped topics gain at least one immediate hard prerequisite reference if the proposed additions are accepted. **4 of 6** then have all immediate prerequisites represented; **0 of 6** have their whole transitive hard chain represented.

| Existing topic | Current status | New immediate prereq ref | Immediate gaps left | Earlier gaps left |
| --- | --- | --- | --- | --- |
| `mt_-p_xp4hMvh` Friction & Surfaces | `scoped practice reference` | `mt_B3W5EfimJw` Pushes & Pulls | `mt_GBY8enpzO0` Forces Vocabulary | None |
| `mt_6oxQPNLHNv` Calculating with measurements | `scoped practice reference` | `mt_BFJ-ch_8QU` Comparing and ordering measurements | None | `mt_-P1kdZhHbL` Measuring mass and weight, `mt_NtJYlJdUe9` Measurable Attributes of Objects, `mt_zd0YkB3xNj` Measuring mass and weight, `mt_zkFbMLpu3U` Comparing Capacity |
| `mt_DOe893F6gN` Choosing measurement units | `scoped practice reference` | `mt_KaF0SQvaiu` Measuring length and height | `mt_zd0YkB3xNj` Measuring mass and weight | `mt_-P1kdZhHbL` Measuring mass and weight, `mt_NtJYlJdUe9` Measurable Attributes of Objects, `mt_zkFbMLpu3U` Comparing Capacity |
| `mt_ZFwPZaDJ0_` Recording Data | `scoped practice reference` | `mt_Wa44s-f8Ws` Simple tests and experiments | None | `mt_XirhnAB6Ye` Asking scientific questions, `mt_vJO5Bxk4z-` Observing with simple equipment |
| `mt_cqSf213hSa` Measuring length | `authored task reference` | `mt_KaF0SQvaiu` Measuring length and height | None | `mt_NtJYlJdUe9` Measurable Attributes of Objects |
| `mt_qgb76wHN2X` Fair testing | `scoped practice reference` | `mt_Wa44s-f8Ws` Simple tests and experiments | None | `mt_XirhnAB6Ye` Asking scientific questions, `mt_vJO5Bxk4z-` Observing with simple equipment |

## Per-core verified behaviour (player action vs. program computation)

### `archive-core.mjs` (`paris`)
- **Exports:** `readBookmark`, `stamp`
- **Player action:** Inspects unaltered 1910 Paris flood photograph PH8646 with a magnifying glass, bookmarks one of three photo details (boat, windows, rail), reads two modern Archives de Paris date cards (January 28, 1910 and March 15, 1910), and stamps Photo, Dates, or Neither on six flood questions (boat, peak, feelings, return, windows, depth) plus three fictional practice envelope questions (seal, arrival, colour).
- **Program computation:** stamp(slip, choice) compares the player’s choice against slip.answer and returns the per-choice explanation; readBookmark(value) validates the optional saved detail code.
- **Scope limits:** One historical photograph paired with two modern summary date cards and one fictional envelope; does not compare conflicting eyewitness accounts or ask learners to evaluate author bias independently.
- **Explicitly excluded near-misses:** mt_wWlZoLQBR6 (Checking Sources Against Each Other): asks which of two complementary sources answers a question rather than corroborating conflicting accounts.

### `birthday-core.mjs` (`cafe`)
- **Exports:** `portion`, `adjust`, `addBatch`, `checkTray`
- **Player action:** Chooses a guest count (2, 4, or 6 guests), pours or removes 50 mL scoops in two independent 500 mL jars (cloud-water and star-water) or adds a complete 100 mL / 150 mL pair batch, and tests the tray; optional worked lesson walks through 2 and 4 guests and contrasts adding +100 mL to both jars against adding one full batch.
- **Program computation:** adjust(tray, kind, delta) steps a jar by 50 mL within 0..500 mL; addBatch(tray) adds 100 mL cloud and 150 mL star if both remain within 500 mL; checkTray(tray, guests) computes signed mL differences against (guests / 2) * portion.
- **Scope limits:** Even guest counts (2, 4, 6), fixed 100 mL / 150 mL pair batch, 50 mL increments, and 500 mL ceiling; does not introduce symbolic ratio notation, non-integer scaling, or litre-to-millilitre conversion.
- **Explicitly excluded near-misses:** mt_XWSGuFW7It (Ratio Notation): no a:b symbolic notation or ratio simplification is taught or checked.

### `cauldron-core.mjs` (`farm`)
- **Exports:** `ingredients`, `recipes`, `pickups`, `nextRequest`, `brew`, `availablePickups`, `CauldronRound`, `nextStep`
- **Player action:** Gathers discrete valley pickups (petal, acorn, mushroom, shell), adds or removes exact counts (3 to 5 items per recipe) in the cauldron, fills a marked jug to 1..recipe.jug equal divisions and pours it in, then stirs and delivers across five repair sites (barn: 1/2 on 2-mark jug; shopA: 1/2 on 4-mark jug; cottage: 2/3 on 3-mark jug; shopB: 3/4 on 4-mark jug; boat: 1/3 on 6-mark jug).
- **Program computation:** CauldronRound tracks inventory, pot contents, jug fill, poured water, and mended places; brew() checks exact ingredient counts and fraction equivalence against the recipe’s marked jug; availablePickups() replenishes reserves so no repair deadlocks.
- **Scope limits:** Small ingredient counts (at most 5 per recipe) and five fixed proper fractions on marked jugs; does not require writing symbolic fractions, comparing arbitrary denominators, or fractions above one whole.
- **Explicitly excluded near-misses:** mt_Ep7TDFuYUa (Equivalent fractions on a number line): uses vertical jug capacity subdivisions rather than a horizontal 0-to-1 number line.

### `clockwork-core.mjs` (`farm`)
- **Exports:** `trip`
- **Player action:** Winds Bobbin’s key (via buttons or drag) by an integer number of steps (0..limit) toward Bear on a 6-stop track numbered 0..5 across five rounds (0->3, 5->1, 1->2, 4->2, 0->5, plus worked sample 0->2) and releases.
- **Program computation:** trip(at, bear, wind) computes direction (+1 or -1), distance |bear - at|, maximum wind limit (5 - at or at), landing stop end = at + direction * wind, and result (sleep, short, catch, or past) via mill-core crossing().
- **Scope limits:** Integer gaps from 1 to 5 on a 0..5 track with one turn-count scalar per round; no symbolic equations, no multi-step command list, loops, or editable program (do not map to Computing/programming topics).
- **Explicitly excluded near-misses:** mt__p5n8z5soJ (Step-by-Step Instructions): single turn-count scalar input rather than an ordered sequence of distinct instructions.

### `garden-core.mjs` (`farm`)
- **Exports:** `seasonForMonth`, `plans`, `sighting`, `busiest`
- **Player action:** Reads Dot’s existing 7-day by 3-time-slot sparrow table across four seasonal pages, switches between four observation schedules (morning, tea, both, all), inspects individual cells (skipped, lost note, or seen count 0..5 — tapping Dot’s pencil on a seen 0 or tapping sparrows), and can offer/save a schedule plan.
- **Program computation:** seasonForMonth(month) maps 0..11 to northern seasons; sighting(week, plan, day, time) classifies each cell as state skipped (count null), state lost (count null), or state seen (integer count, including true zero count 0); busiest(week, plan) computes and highlights the highest seen count under the chosen schedule.
- **Scope limits:** Pre-populated small-integer tables (0..5 sparrows) where the program computes the peak and the player reads cells and selects a schedule; the child does not record data, plot charts, or investigate seasonal weather or day length.
- **Explicitly excluded near-misses:** mt_ZFwPZaDJ0_ (Recording Data): Dot’s weekly tables are pre-populated; the child reads and saves a schedule rather than gathering or recording measurements. mt_go5i87u2b9 (Seasonal changes): seasonal pages pair month-to-season selection with brief plant captions (limited exposure only; does not explain weather or day-length changes). mt_NYsz6QgaaE (Seasonal changes — tabular weather displays): tables record fictional sparrow counts rather than measured weather variables.

### `loft-core.mjs` (`cafe`)
- **Exports:** `offers`, `canCelebrate`, `lateGuests`, `lateDemo`, `lateReply`, `bun`, `bunDishes`, `bunLimit`, `bunDemo`, `bunTotal`, `bunReply`
- **Player action:** Can try two optional Act II variations in the Story Loft: (1) pours one 100 mL cloud / 150 mL star batch for two late ducks (reusing birthday-core controls, with a worked swapped-jar example 150/100 -> 100/150 mL) and (2) checks or edits one of three starting change dishes ([1,1,1], [1,1,1,1], [5], up to bunLimit=8 coins using 1c/5c coins) for Pip’s 6c bun paid with a 10c dime (reusing orchard-core rule, with a count-on demo from 6c to 10c).
- **Program computation:** lateReply() formats scoop-count feedback from birthday-core checkTray(tray, 2); bunTotal() and bunReply() compute coin sum and price + return = paid feedback via orchard-core offer(); offers() and canCelebrate() are story-gating helpers (requiring >= 3 Act II offers or prior celebration) with no curriculum claim.
- **Scope limits:** Two fixed transfer opportunities (one 100/150 mL pair and one 6c-from-10c change scenario with 1c/5c coins); offers() and canCelebrate() are story infrastructure.
- **Explicitly excluded near-misses:** mt_6_O6THdEDK (Giving Change): source description specifies pounds and pence (£ and p), whereas loft-core uses cent coins (1c, 5c, 10c).

### `mill-core.mjs` (`mill`)
- **Exports:** `crossing`, `readBridge`
- **Player action:** Adjusts a plank length from 0 to 5 equal marked spaces aligned at a shared zero mark and tests crossing three brook spans (2, 4, and 3 spaces, plus a 1-space example) for flour, apples, and parcels.
- **Program computation:** crossing(span, length) validates integer span in 1..5 and length in 0..5 and returns short, fit, or long; readBridge(value) validates a saved crossing where 1 <= span <= length <= 5.
- **Scope limits:** Whole-number unit spaces (1..5) pre-aligned at zero; does not test non-zero ruler alignment, standard cm/m/inch units, or fractional lengths.
- **Explicitly excluded near-misses:** mt_e4x3l2JeLI (Measuring length with standard rulers/tape): no tool selection or standard unit labels (cm/in) appear in mill-core.

### `orchard-core.mjs` (`cafe`)
- **Exports:** `offer`
- **Player action:** Adds or removes 1c and 5c coins in a dish across three stalls: apples (7c paid with 10c dime -> 3c change), wooden spoon (4c exact payment), and ribbon (5c paid with 10c dime -> 5c change, prompting comparison between one nickel and five pennies).
- **Program computation:** offer({price, paid}, coins) sums offered coins, computes difference = total - (paid ? paid - price : price), and returns empty, short, over, or exact.
- **Scope limits:** Three fixed single-item stalls within 10c using 1c, 5c, and 10c cent coins; no multi-item totals, quarters, bills, decimal currency notation, or £/p currency.
- **Explicitly excluded near-misses:** mt_6_O6THdEDK (Giving Change): specifies £ and p; mt_3tz3Otap5j (US bills/quarters/dimes/nickels/pennies): orchard-core omits quarters and dollar bills.

### `quay-core.mjs` (`saules`)
- **Exports:** `signs`, `gifts`, `levels`, `readQuay`, `address`, `exampleFor`, `atWindow`, `samePicture`
- **Player action:** Reads a postcard specifying a starting house sign (loaf, flower, or moon), horizontal shift (-1, 0, or +1), vertical relation (above or below the sign), and gift (pinwheel, star, or flowers), then delivers the gift to the matching window across six requests (plus two worked examples).
- **Program computation:** address(card) resolves the target sign and level in viewer-relative frame; atWindow(wanted, sign, level) classifies each delivery attempt as pigeon (wrong house), washing (wrong level), or gift (match); readQuay() and samePicture() validate and compare keepsake pictures.
- **Scope limits:** Viewer-relative 3x2 landmark addressing only; uses neither numeric (x, y) coordinate pairs nor rotation/turn angles.
- **Explicitly excluded near-misses:** mt_TdV9YGJEoY (Position, direction, and movement): includes rotation and right-angle turns, absent from quay-core. mt_jBQS-CicNn (First Quadrant Coordinates): uses landmark names and relative offsets rather than numeric coordinate pairs.

### `reed-core.mjs` (`marsh`)
- **Exports:** `readMarsh`, `pinClip`, `changeAtPost`, `frameMark`, `readMail`, `sealLetter`, `giveToDot`
- **Player action:** In marsh mode, slides a clip along integer marks 0..5 to pin morning’s waterline, then inspects later’s water level and selects higher, same, or lower across three visits (plus one example). In post mode, slides a brass window across bands 0..4 (0–50 to 200–250 cm in 50 cm steps) to frame an unmarked storm mark (240 cm between 200 and 250 cm, plus practice mark 1.5 between 50 and 100 cm), then seals and delivers the letter.
- **Program computation:** pinClip(morning, clip) returns pin, above, or below; changeAtPost(pair) returns same, higher, or lower; frameMark(band, mark) checks integer band 0..4 against non-integer mark in (0, 5) and returns above, below, or print; readMail, sealLetter, and giveToDot validate story parcel state (seals: shell, leaf, star).
- **Scope limits:** Integer 0..5 post comparisons and framing two non-integer marks (one storm sketch, one practice) between 50 cm ticks; does not test symbolic inequalities (<, >, =) or unguided decimal interpolation across instruments. sealLetter/giveToDot are story parcel plumbing.
- **Explicitly excluded near-misses:** mt_nUnowllzaN (Measuring accurately with standard instruments): compares discrete reed marks and frames two pre-drawn storm marks rather than operating varied measuring instruments.

### `regatta-core.mjs` (`farm`)
- **Exports:** `raceTime`, `raceAt`, `windChoice`
- **Player action:** Opens through Rabbit’s morning note at farm (even though the miniature picture shows water). Chooses one of three controlled wind pushes via buttons or horizontal drag displacement — Puff (1, trails), Breeze (2, ties), or Gust (3, wins) — to race a steady-speed duck across the same water marks; Sail (tap, strength 0) runs a separate 2,800 ms scripted trip whose outcome changes with direction (duckling wins going out, boat wins coming back) rather than providing a resting control.
- **Program computation:** Uses controlled speed factors [0.73, 1, 1.38] for strengths 1..3 against a 2,250 ms reference duck crossing: raceTime(strength) returns 2250 / Math.max(1, factor[strength]) + 700 ms (2,950 ms for Puff and Breeze; ~2,330.4 ms for Gust, where race end depends on strength and the finish reveal adds 700 ms). Sail (strength 0) skips raceAt() in morning.mjs and runs a separate 2,800 ms scripted trip in regatta.mjs whose winner alternates by trip direction. windChoice() maps horizontal drag displacement to 1..3 (and short taps to 0).
- **Scope limits:** Three controlled push levels (Puff trails, Breeze ties, Gust wins) on a deterministic straight track opened at farm (Sail runs a separate 2,800 ms directional story trip, not a resting control); no friction, mass, direction-of-force changes, force-arrow diagrams, or learner-authored experimental design.
- **Explicitly excluded near-misses:** mt_3WMADSy0mA (Balanced & Unbalanced Forces): no opposing forces, net-force reasoning, or learner investigation planning.

### `ribbon-core.mjs` (`ribbon`)
- **Exports:** `pitches`, `colours`, `repeatPart`, `firstTangle`, `readRibbons`
- **Player action:** Repairs mismatched bows or fills bare slots across three repeating-unit ribbon cases (ABx4, AABx3, ABCx2) using three colours (red, blue, gold). Separately, My tune lets the player make three independent colour choices repeated twice to play a six-note ribbon melody at red 392 Hz, blue 523.25 Hz, and gold 659.25 Hz.
- **Program computation:** repeatPart({part, repeats}) expands the repeating core; firstTangle(row, sample) finds the earliest mismatch index (or -1 if matched); counter.mjs mirrors the three My tune choices across a 6-bar row (repeats: 2); readRibbons(value) validates saved core length (1..3), repeats (>= 1), and total length (<= 9) for older saves or puzzles, without making nine notes independently composable.
- **Scope limits:** Fixed three-colour palette (red, blue, gold) with three authored pattern-repair/extension cases (ABx4, AABx3, ABCx2) and a separate My tune mode offering three independent colour choices repeated twice (six notes played); no numeric sequences, growing patterns, staff notation, or pitch-matching checks.
- **Explicitly excluded near-misses:** mt_yXO7lQ9Yn7 (Generating Sequences): algebraic term-to-term and position-to-term numeric rules are not present.

### `shadow-core.mjs` (`farm`)
- **Exports:** `stops`, `lampY`, `puppet`, `projection`, `lampStop`, `cast`
- **Player action:** Moves or taps a lamp across three stage stops (left x=208, middle x=480, right x=752 at lampY=505) behind a fixed midpoint puppet at (480, 318), picks a magic school, and casts a shadow-hat onto the opposite friend (Frog at index 0, Duck at 1, Bear at 2; casting again with the same school toggles an encore).
- **Program computation:** projection(x) computes the straight-line screen point {x: 2 * puppet.x - x, y: 2 * puppet.y - lampY} (y=131); lampStop(x, y) snaps pointer positions within y in 398..580 and |spot - x| <= 112 to stop index 0, 1, or 2; cast(hats, lamp, school) updates friend = 2 - lamp and toggles encore on repeat.
- **Scope limits:** Three discrete lateral lamp stops with fixed puppet position and opaque hat/puppet; does not vary object-to-lamp distance (shadow size), material transparency, or daily/seasonal sun motion.
- **Explicitly excluded near-misses:** mt_tMLsTPQHwF (Shadows — daily/seasonal Sun patterns): indoor three-stop lamp rail only; no Earth-Sun geometry. mt_p6frRFuxS6 (Transparent, Translucent & Opaque): no material-comparison mechanic.

### `supper-core.mjs` (`cafe`)
- **Exports:** `scoop`, `move`, `serve`, `anotherTable`, `readSupper`
- **Player action:** Scoops cloud puffs (+1, +2, or -1 per action, capped at 5 per plate) onto 2 to 4 plates for authored orders (2x2, 3x2, 2x3, 4x3) without having to type an equation, passes single puffs between plates to balance uneven shares, serves the table, and optionally tries a concrete alternative equal-total seating ("What if?").
- **Program computation:** scoop() enforces the 0..5 per-plate cap; move() transfers 1 puff between plates when neither cap nor empty check blocks it; serve(plates, bites) classifies empty, short, over, uneven (right total but unequal plates), or served; after successful serving or during replay, counter.mjs displays multiplication and repeated-addition notation (e.g. 3 × 2 = 2 + 2 + 2); anotherTable() swaps 3 × 2 with 2 × 3 and 4 × 3 with 3 × 4 (while changing 2 × 2 to 4 × 1 is regrouping only); readSupper() validates guests in 1..4 and bites in 1..5.
- **Scope limits:** At most 5 puffs per plate across 1..4 plates (authored orders up to total 12); the game displays multiplication and repeated-addition notation after successful serving or during replay while the child arranges plates without typing an equation; anotherTable() shows concrete factor swaps for 3 × 2 / 2 × 3 and 4 × 3 / 3 × 4 (while 2 × 2 to 4 × 1 is regrouping only), which illustrates examples rather than proving a general rule; no remainders or non-commutativity of division contrast.
- **Explicitly excluded near-misses:** mt_nZkL5-XjRX (Factor Pairs & Commutativity for mental calculation): supper-core works visually on small plate orders rather than mental arithmetic over larger numbers.

## Supplement (`d0e6832`) matches (kept separate until the pin changes)

- `mt_2mb17lUCPD` **Creating and shaping musical sound** (Performing Arts / Music) — `ribbon-core.mjs`: Separate from pattern repair, My tune offers three independent colour choices (red 392 Hz, blue 523.25 Hz, gold 659.25 Hz) repeated twice to play six notes that Bramble hums back (creative exposure only; nine-note puzzles or older readable saves do not make nine notes independently composable). Hard prerequisites: None.
- `mt_SOM6Imm2sO` **Reading between scale marks** (Mathematics / Measurement) — `reed-core.mjs`: Player slides a brass frame across 50 cm bands to bracket an unmarked reading (240 cm in 200–250 cm; practice in 50–100 cm), checked by frameMark(). Hard prerequisites: `mt_6oxQPNLHNv` Calculating with measurements (scoped practice reference); `mt_DOe893F6gN` Choosing measurement units (scoped practice reference).

## Non-core interactive scenes reviewed by player action

No code extraction is required to review these scenes by what the player actually does:

- **[`storm-song.mjs`](../../../dist/world/storm-song.mjs)** — **Player action:** Taps three rain-window pitch spots (low 293.66 Hz, middle 369.99 Hz, high 493.88 Hz) in any order to build a short sequence, and taps Ember to hear the tune echoed back (or hears the 5-note example low-middle-high-middle-low if no spots were tapped). **Assessment:** Creative musical-sound play with no pitch-matching accuracy check, rhythm constraint, or notation; aligns qualitatively only as limited creative exposure alongside supplement topic mt_2mb17lUCPD (Creating and shaping musical sound), with no pinned 96a7933 curriculum claim.
- **[`windows.mjs`](../../../dist/world/windows.mjs)** — **Player action:** Moves a magnifying glass or opens two shutters on the unaltered 2769x2160 photograph PH8646 to locate two pictured people (by the roof behind an iron railing; above the hotel sign), receiving look-higher/look-lower guidance when tapping elsewhere. **Assessment:** Reinforces close visual observation of a primary historical photograph alongside bookstall.mjs / archive-core.mjs (mt_9REmUc8r4D Evidence from the Past), but asks no source-critique or inference questions on its own.

Other interactive/companion modules without dedicated `*-core.mjs` files (`herons.mjs`, `ask-around.mjs`, `whale.mjs`, `moth.mjs`, `handwork.mjs`, `letter-cat.mjs`) are sensory, navigation, or story-choreography scenes with no curriculum coverage claim.

## Infrastructure cores (no curriculum claim)

- **[`first-page-core.mjs`](../../../dist/world/first-page-core.mjs)** (`farm`): readStory(value) validates persisted story flags, tables (1..6), garden plan, reading length, and asked neighbours; openAt(story) resolves the opening chapter (storm, drying, supper, feast, or map).
- **[`valley-core.mjs`](../../../dist/world/valley-core.mjs)** (`farm`): readDay(value) and advanceDay(day, action, colour) step through seven phases (paper, candle, hang, cloth, trim, fly, dusk) and carry chosen lantern and pennant colours forward.
- **[`walk-core.mjs`](../../../dist/world/walk-core.mjs)** (`farm`): farmFromTiled() loads the Tiled map; canStand() and walkBy() enforce circular foot collision (FOOT_RADIUS=10); routeTo() and deliveryRoute() run 4-way BFS pathfinding; flightPoint() and landingPoint() interpolate flight.

## Registration notes and licensing

- **Atlas shape and routing gate:** Register one Willowbank destination with separate narrow-scope evidence entries per activity only after resolving Willowbank hash routes. [`scripts/build-learning-atlas.mjs`](../../../scripts/build-learning-atlas.mjs) (lines 22–27) checks that every declared game route starts with `#` and each reference has a nonempty route. Neither check follows the link. Verify the intended activity opens before registering it.
- **Supplement separation:** Keep the two `d0e6832` supplement matches separate from [`curriculum/atlas.json`](../../../curriculum/atlas.json) and [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv) until the Marble pin changes.
- **Attribution and licenses:** Reference topic IDs, names, and hard prerequisite edges come from the Marble Skill Taxonomy (v1), © Generative Spark, Inc. (Marble), pinned at `96a7933`. Database, graph, and derived index remain under `ODbL-1.0`; Marble-authored names, descriptions, evidence, and source-derived text remain under `CC-BY-SA-4.0`. Preserve [`curriculum/README.md`](../../../curriculum/README.md) and [`NOTICE`](../../../NOTICE).
