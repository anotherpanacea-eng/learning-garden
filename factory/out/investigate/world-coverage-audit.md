# Willowbank 17-Core Curriculum Coverage Audit

- **Status:** Candidate coverage proposal only (does not edit [`curriculum/atlas.json`](../../../curriculum/atlas.json), [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv), or game code).
- **Audited codebase:** `main` at `1826bf97` (all `17` [`dist/world/*-core.mjs`](../../../dist/world/core.mjs) modules plus paired content JSONs and `27 / 27` passing `test/world-*-checks.mjs` suites).
- **Reference taxonomies:** Marble Skill Taxonomy v1 pinned at `96a7933` ([`curriculum/marble/topics.json`](../../../curriculum/marble/topics.json), [`curriculum/marble/dependencies.json`](../../../curriculum/marble/dependencies.json)); upstream supplement `d0e6832` ([`curriculum/marble-supplement/topics.json`](../../../curriculum/marble-supplement/topics.json)) tracked separately beside the pin.

## Executive summary

At `1826bf97`, [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv) maps **109 / 1590** pinned Marble topics (68 scoped practice, 25 authored task, 16 explanation) and records **0** references to Willowbank's playable `dist/world/*-core.mjs` modules. Auditing the actual runtime code of all **17** `dist/world/*-core.mjs` files separates **14 playable learning cores** from **3 infrastructure cores** (`first-page-core.mjs`, `valley-core.mjs`, `walk-core.mjs`, which carry no curriculum claim).

Key findings from code-verified behaviour (no proposals or unbuilt specs counted):

- **33 unique pinned (`96a7933`) candidate topics** match verified mechanics across the 14 playable cores:
  - **18 newly bridged** topics currently marked `not yet mapped` (raising mapped coverage from `109` to `127` if all are accepted).
  - **15 reinforced** topics already referenced by older screens, now backed by playable Willowbank world routines.
- **Hard-prerequisite readiness:** **11 of 18** newly bridged pinned topics have **zero unmapped hard prerequisites** once the world set is considered together (ready for immediate `atlas.json` review); **7** retain unmapped hard prerequisites that Astra should adjudicate before promotion.
- **Upstream prerequisite chains repaired:** Accepting the world candidates closes missing hard prerequisites for **6 already-mapped** topics in `topic-coverage.csv` (for example, `mill-core.mjs` fills the missing length-comparison chain under `mt_cqSf213hSa`, and `regatta-core.mjs` fills `mt_Wa44s-f8Ws` under both `mt_qgb76wHN2X` and `mt_ZFwPZaDJ0_`).
- **Supplement (`d0e6832`) precision matches:** **2** supplement-only topics match built mechanics that lack an exact `96a7933` counterpart — `mt_SOM6Imm2sO` (*Reading between scale marks*, matching `reed-core.mjs` `frameMark`) and `mt_2mb17lUCPD` (*Creating and shaping musical sound*, matching `ribbon-core.mjs` melody playback). Both stay separated from the `96a7933` table.

## 17-Core ledger (`dist/world/*-core.mjs`)

| Core module | Role | Stop ID | Verified checks | Candidate pinned topics (`96a7933`) | Key scope limit |
| --- | --- | --- | --- | --- | --- |
| [`archive-core.mjs`](../../../dist/world/archive-core.mjs) | playable | `paris` | [`world-bookstall-checks.mjs`](../../../test/world-bookstall-checks.mjs), [`world-bookstall-browser.py`](../../../test/world-bookstall-browser.py) | `mt_9REmUc8r4D` Evidence from the Past (**NEW**); `mt_Lu4H4mbsqO` Evidence Versus Interpretation (reinforces); `mt_TTzJTF-OkG` Questioning Historical Sources (reinforces) | One historical photograph paired with two modern summary date cards and one fictional envelope. |
| [`birthday-core.mjs`](../../../dist/world/birthday-core.mjs) | playable | `cafe` | [`world-birthday-checks.mjs`](../../../test/world-birthday-checks.mjs), [`world-birthday-browser.py`](../../../test/world-birthday-browser.py) | `mt_4lp_b5Pzik` Capacity and volume (reinforces); `mt_PZ909yPrEC` Multiplication as repeated addition (reinforces); `mt_h0gJcSuwdL` Ratio Problems (**NEW**) | Even guest counts (2, 4, 6), fixed 2:3 batch (100 mL / 150 mL), 50 mL steps, and 500 mL ceiling. |
| [`cauldron-core.mjs`](../../../dist/world/cauldron-core.mjs) | playable | `farm` | [`world-cauldron-checks.mjs`](../../../test/world-cauldron-checks.mjs), [`world-cauldron-browser.py`](../../../test/world-cauldron-browser.py) | `mt_yqAL6O5i_v` Counting objects to 20 (**NEW**); `mt_-hTTat0mBR` What Is a Half? (reinforces); `mt_cFltwUQi-d` Fractions of amounts (reinforces); `mt_FbDKeLfBCo` Equivalent fractions (reinforces) | Small ingredient counts (at most 5 per recipe) and five fixed proper fractions on marked jugs. |
| [`clockwork-core.mjs`](../../../dist/world/clockwork-core.mjs) | playable | `farm` | [`world-clockwork-checks.mjs`](../../../test/world-clockwork-checks.mjs), [`world-clockwork-browser.py`](../../../test/world-clockwork-browser.py) | `mt_PpWSHA-0kv` Addition and subtraction strategies (**NEW**); `mt_19j_5AuuQI` Numbers on a number line (**NEW**) | Integer gaps from 1 to 5 on a 0..5 track with one turn-count input per round. |
| [`garden-core.mjs`](../../../dist/world/garden-core.mjs) | playable | `farm` | [`world-garden-checks.mjs`](../../../test/world-garden-checks.mjs), [`world-garden-browser.py`](../../../test/world-garden-browser.py) | `mt_Cqm8iy48UI` Reading tables (**NEW**); `mt_ZFwPZaDJ0_` Recording Data (reinforces); `mt_go5i87u2b9` Seasonal changes (**NEW**) | Pre-populated small-integer tables (counts 0..5). |
| [`loft-core.mjs`](../../../dist/world/loft-core.mjs) | playable | `cafe` | [`world-loft-checks.mjs`](../../../test/world-loft-checks.mjs), [`world-loft-browser.py`](../../../test/world-loft-browser.py) | `mt_4lp_b5Pzik` Capacity and volume (reinforces); `mt_6J1wmCWf41` Money Addition & Subtraction (**NEW**); `mt_ezc2m_0dzN` Finding a missing number in addition (**NEW**) | Two fixed single-instance transfer checks (one 100/150 mL pair and one 6c-from-10c change problem with 1c/5c coins). |
| [`mill-core.mjs`](../../../dist/world/mill-core.mjs) | playable | `mill` | [`world-mill-checks.mjs`](../../../test/world-mill-checks.mjs), [`world-mill-browser.py`](../../../test/world-mill-browser.py) | `mt_uhuxX8sg9f` Comparing Lengths & Heights (**NEW**); `mt_KaF0SQvaiu` Measuring length and height (**NEW**); `mt_cqSf213hSa` Measuring length (reinforces) | Whole-number unit spaces (1..5) pre-aligned at zero. |
| [`orchard-core.mjs`](../../../dist/world/orchard-core.mjs) | playable | `cafe` | [`world-orchard-checks.mjs`](../../../test/world-orchard-checks.mjs), [`world-orchard-browser.py`](../../../test/world-orchard-browser.py) | `mt_AF2BeFQwfX` Adding money and giving change (reinforces); `mt_6J1wmCWf41` Money Addition & Subtraction (**NEW**); `mt_cPZwlUk8Nd` Coin Values (reinforces) | Three fixed single-item stalls within 10c using 1c, 5c, and 10c US cent coins. |
| [`quay-core.mjs`](../../../dist/world/quay-core.mjs) | playable | `saules` | [`world-quay-checks.mjs`](../../../test/world-quay-checks.mjs), [`world-quay-browser.py`](../../../test/world-quay-browser.py) | `mt_qeZYF6HZ4o` Positional Language (**NEW**) | Viewer-relative 3x2 landmark addressing only. |
| [`reed-core.mjs`](../../../dist/world/reed-core.mjs) | playable | `marsh` | [`world-reed-checks.mjs`](../../../test/world-reed-checks.mjs), [`world-reed-browser.py`](../../../test/world-reed-browser.py) | `mt_BFJ-ch_8QU` Comparing and ordering measurements (**NEW**); `mt_Hw70LI5xza` Observation vs Interpretation (reinforces); `mt_SOM6Imm2sO` Reading between scale marks (*d0e6832*) | Integer 0..5 post comparisons and one worked 200..250 cm interval-bracketing sketch. |
| [`regatta-core.mjs`](../../../dist/world/regatta-core.mjs) | playable | `ferry` | [`world-regatta-checks.mjs`](../../../test/world-regatta-checks.mjs), [`world-regatta-browser.py`](../../../test/world-regatta-browser.py) | `mt_B3W5EfimJw` Pushes & Pulls (**NEW**); `mt_Wa44s-f8Ws` Simple tests and experiments (**NEW**); `mt_qgb76wHN2X` Fair testing (reinforces) | Single varied push factor across four discrete levels on a straight fixed track. |
| [`ribbon-core.mjs`](../../../dist/world/ribbon-core.mjs) | playable | `ribbon` | [`world-counter-checks.mjs`](../../../test/world-counter-checks.mjs), [`world-counter-browser.py`](../../../test/world-counter-browser.py) | `mt_WXW0hjNhph` Patterns & Sequences (**NEW**); `mt_2mb17lUCPD` Creating and shaping musical sound (*d0e6832*) | Fixed three-colour palette and three authored repeating-unit cases plus free play. |
| [`shadow-core.mjs`](../../../dist/world/shadow-core.mjs) | playable | `farm` | [`world-shadow-checks.mjs`](../../../test/world-shadow-checks.mjs), [`world-shadow-browser.py`](../../../test/world-shadow-browser.py) | `mt_qZro923zvz` Light Travels in Straight Lines (**NEW**); `mt_Oru08pKlxd` How Shadows Form (reinforces) | Lateral lamp translation only with fixed puppet distance and opaque hat/puppet. |
| [`supper-core.mjs`](../../../dist/world/supper-core.mjs) | playable | `cafe` | [`world-counter-checks.mjs`](../../../test/world-counter-checks.mjs), [`world-counter-browser.py`](../../../test/world-counter-browser.py) | `mt_LpSuPgL31x` Division as equal sharing (reinforces); `mt_PZ909yPrEC` Multiplication as repeated addition (reinforces); `mt_C9ZfT-4cgn` Commutative Multiplication (**NEW**) | Small integer products up to 12 across 2..4 plates. |
| [`first-page-core.mjs`](../../../dist/world/first-page-core.mjs) | infrastructure | `farm` | [`world-first-page-checks.mjs`](../../../test/world-first-page-checks.mjs), [`world-first-page-browser.py`](../../../test/world-first-page-browser.py) | _None (infrastructure)_ | Story-navigation and save-resume state only. |
| [`valley-core.mjs`](../../../dist/world/valley-core.mjs) | infrastructure | `farm` | [`world-valley-checks.mjs`](../../../test/world-valley-checks.mjs), [`world-valley-browser.py`](../../../test/world-valley-browser.py) | _None (infrastructure)_ | World daily-loop progression and craft choreography only. |
| [`walk-core.mjs`](../../../dist/world/walk-core.mjs) | infrastructure | `farm` | [`world-engine-checks.mjs`](../../../test/world-engine-checks.mjs), [`world-moth-checks.mjs`](../../../test/world-moth-checks.mjs) | _None (infrastructure)_ | 2D world map, collision, and pathfinding engine only. |

## Newly bridged `96a7933` topics: prerequisite readiness

### Group A — Ready for `atlas.json` registration (0 unmapped hard prerequisites)

| Topic ID | Topic name | Subject / domain | World core(s) | Proposed kind | Hard prerequisites (`96a7933`) |
| --- | --- | --- | --- | --- | --- |
| `mt_19j_5AuuQI` | Numbers on a number line | Mathematics / Addition & Subtraction | `clockwork-core.mjs` | `scoped-practice` | None (root topic) |
| `mt_6J1wmCWf41` | Money Addition & Subtraction | Mathematics / Measurement | `loft-core.mjs`, `orchard-core.mjs` | `scoped-practice` | `mt_AF2BeFQwfX` Adding money and giving change (existing_csv); `mt_zuKAX6lcYR` Subtraction as taking away or separating (existing_csv) |
| `mt_B3W5EfimJw` | Pushes & Pulls | Science / Forces & Motion | `regatta-core.mjs` | `scoped-practice` | None (root topic) |
| `mt_BFJ-ch_8QU` | Comparing and ordering measurements | Mathematics / Measurement | `reed-core.mjs` | `scoped-practice` | `mt_DOe893F6gN` Choosing measurement units (existing_csv) |
| `mt_C9ZfT-4cgn` | Commutative Multiplication | Mathematics / Multiplication & Division | `supper-core.mjs` | `scoped-practice` | `mt_PZ909yPrEC` Multiplication as repeated addition (existing_csv) |
| `mt_Cqm8iy48UI` | Reading tables | Mathematics / Data & Statistics | `garden-core.mjs` | `scoped-practice` | `mt_r8XnXwRA6g` Representing numbers with objects (existing_csv) |
| `mt_KaF0SQvaiu` | Measuring length and height | Mathematics / Measurement | `mill-core.mjs` | `scoped-practice` | `mt_uhuxX8sg9f` Comparing Lengths & Heights (proposed_world) |
| `mt_WXW0hjNhph` | Patterns & Sequences | Mathematics / Geometry | `ribbon-core.mjs` | `scoped-practice` | None (root topic) |
| `mt_ezc2m_0dzN` | Finding a missing number in addition | Mathematics / Addition & Subtraction | `loft-core.mjs` | `scoped-practice` | `mt_OvyoRo47K-` Addition as combining or putting together two (existing_csv); `mt_zuKAX6lcYR` Subtraction as taking away or separating (existing_csv) |
| `mt_go5i87u2b9` | Seasonal changes | Science / Earth's Systems | `garden-core.mjs` | `explanation` | None (root topic) |
| `mt_qeZYF6HZ4o` | Positional Language | Mathematics / Geometry | `quay-core.mjs` | `scoped-practice` | None (root topic) |

### Group B — Newly bridged topics with remaining unmapped hard prerequisites (hold for review)

| Topic ID | Topic name | World core(s) | Unmapped hard prerequisites remaining | Review note |
| --- | --- | --- | --- | --- |
| `mt_9REmUc8r4D` | Evidence from the Past | `archive-core.mjs` | `mt_VXcua6-txq` Vocabulary: historical thinking | Vocabulary node only; bookstall practices source evidence directly without explicit historical-thinking glossary drills. |
| `mt_PpWSHA-0kv` | Addition and subtraction strategies | `clockwork-core.mjs` | `mt_sYpKWbq5ra` One More Each Time | Counting on/back within 0..5 assumes +1 succession (`mt_sYpKWbq5ra`); addition and subtraction prerequisites are already mapped. |
| `mt_Wa44s-f8Ws` | Simple tests and experiments | `regatta-core.mjs` | `mt_vJO5Bxk4z-` Observing with simple equipment | Comparative wind trials assume simple observation (`mt_vJO5Bxk4z-`); closes chain under `mt_qgb76wHN2X` and `mt_ZFwPZaDJ0_`. |
| `mt_h0gJcSuwdL` | Ratio Problems | `birthday-core.mjs` | `mt_ePXg_XyCKU` Bar Models for Ratios; `mt_ESgc4YBw-a` Percentages | Concrete 100/150 mL batch scaling without bar-model diagrams or ratio/percentage vocabulary. |
| `mt_qZro923zvz` | Light Travels in Straight Lines | `shadow-core.mjs` | `mt_6w2g7aoPgz` How We See Objects; `mt_SFOSbVnrJ8` Wave Behaviour Vocabulary | Directly models straight-line shadow ray geometry (`mt_Oru08pKlxd` is already mapped), without eye-reflection or wave vocabulary. |
| `mt_uhuxX8sg9f` | Comparing Lengths & Heights | `mill-core.mjs` | `mt_NtJYlJdUe9` Measurable Attributes of Objects | Direct short/fit/long comparison assumes general measurable-attribute naming (`mt_NtJYlJdUe9`); closes chain under `mt_cqSf213hSa`. |
| `mt_yqAL6O5i_v` | Counting objects to 20 | `cauldron-core.mjs` | `mt_dmNvjroCPT` How Many in Total?; `mt_WcfaSfVT33` One-to-one counting | Counting sets of 1–5 ingredients assumes one-to-one counting and cardinality already established. |

## Existing mapped topics strengthened by newly bridged world prerequisites

Accepting the proposed Willowbank references fills previously missing hard prerequisites for these already-mapped `topic-coverage.csv` entries:

- `mt_-p_xp4hMvh` **Friction & Surfaces** (`scoped practice reference`) ← newly bridged prerequisite: `mt_B3W5EfimJw` (Pushes & Pulls).
- `mt_6oxQPNLHNv` **Calculating with measurements** (`scoped practice reference`) ← newly bridged prerequisite: `mt_BFJ-ch_8QU` (Comparing and ordering measurements).
- `mt_DOe893F6gN` **Choosing measurement units** (`scoped practice reference`) ← newly bridged prerequisite: `mt_KaF0SQvaiu` (Measuring length and height).
- `mt_ZFwPZaDJ0_` **Recording Data** (`scoped practice reference`) ← newly bridged prerequisite: `mt_Wa44s-f8Ws` (Simple tests and experiments).
- `mt_cqSf213hSa` **Measuring length** (`authored task reference`) ← newly bridged prerequisite: `mt_KaF0SQvaiu` (Measuring length and height).
- `mt_qgb76wHN2X` **Fair testing** (`scoped practice reference`) ← newly bridged prerequisite: `mt_Wa44s-f8Ws` (Simple tests and experiments).

## Per-core mechanic and exclusion notes

### `archive-core.mjs` (`paris`)
- **Exports:** `readBookmark`, `stamp`
- **Verified behaviour:** Checks single-answer source classification (photo, dates, or neither) across six questions about unaltered 1910 Paris flood photograph PH8646 paired with two Archives de Paris date cards, plus a three-item fictional practice envelope, and persists inspected photograph details (boat, windows, rail).
- **Scope limits:** One historical photograph paired with two modern summary date cards and one fictional envelope; does not compare conflicting eyewitness accounts or ask learners to assess author bias independently.
- **Explicitly excluded near-misses:** mt_wWlZoLQBR6 (Checking Sources Against Each Other): bookstall asks which of two complementary sources answers a question rather than corroborating conflicting accounts.

### `birthday-core.mjs` (`cafe`)
- **Exports:** `portion`, `adjust`, `addBatch`, `checkTray`
- **Verified behaviour:** Scales a two-liquid recipe (100 mL cloud-water and 150 mL star-water per pair of guests) across even guest counts up to 6 using 50 mL scoops on twin 500 mL jars; worked lesson explicitly contrasts adding equal +100 mL to both jars (additive error) against adding one complete 100/150 mL batch.
- **Scope limits:** Even guest counts (2, 4, 6), fixed 2:3 batch (100 mL / 150 mL), 50 mL steps, and 500 mL ceiling; does not introduce symbolic ratio notation, non-integer scaling, or litre-to-millilitre conversion.
- **Explicitly excluded near-misses:** mt_XWSGuFW7It (Ratio Notation): no a:b symbolic notation or ratio simplification is taught or checked.

### `cauldron-core.mjs` (`farm`)
- **Exports:** `ingredients`, `recipes`, `pickups`, `nextRequest`, `brew`, `availablePickups`, `CauldronRound`, `nextStep`
- **Verified behaviour:** Drives five valley repair recipes: counts exact discrete ingredient sets (3 to 5 items across petal, acorn, mushroom, shell) and checks marked-jug liquid fills using cross-multiplied equivalence (jugFill * whole === parts * jug) for 1/2 on a 2-mark jug, 1/2 as 2/4 on a 4-mark jug, 2/3 on a 3-mark jug, 3/4 on a 4-mark jug, and 1/3 as 2/6 on a 6-mark jug.
- **Scope limits:** Small ingredient counts (at most 5 per recipe) and five fixed proper fractions on marked jugs; does not require writing symbolic fractions, comparing arbitrary denominators, or fractions above one whole.
- **Explicitly excluded near-misses:** mt_Ep7TDFuYUa (Equivalent fractions on a number line): uses vertical jug capacity subdivisions rather than a horizontal 0-to-1 number line.

### `clockwork-core.mjs` (`farm`)
- **Exports:** `trip`
- **Verified behaviour:** Computes signed gap distance |bear - start| on a 0..5 horizontal track across five rounds (0->3, 5->1, 1->2, 4->2, 0->5 plus sample 0->2), checking key turns (0..5) via mill-core crossing() as sleep, short, catch, or past (bouncing back on overshoot).
- **Scope limits:** Integer gaps from 1 to 5 on a 0..5 track with one turn-count input per round; no symbolic equations, no multi-step command list, loops, or editable program (do not map to Computing/programming topics).
- **Explicitly excluded near-misses:** mt__p5n8z5soJ (Step-by-Step Instructions): single turn-count scalar input rather than an ordered sequence of distinct instructions.

### `garden-core.mjs` (`farm`)
- **Exports:** `seasonForMonth`, `plans`, `sighting`, `busiest`
- **Verified behaviour:** Maps northern-hemisphere calendar months (0..11) to four seasons; filters 7-day by 3-slot observation tables by schedule (morning, tea, both, all); explicitly distinguishes recorded zero sightings (0 -> zero) from unscheduled days (skipped) and lost entries (null -> lost); identifies the maximum count across valid recorded days only (busiest).
- **Scope limits:** Pre-populated small-integer tables (counts 0..5); learner inspects schedule filters and zero-vs-missing semantics rather than plotting charts, computing averages, or recording multi-month outdoor weather data.
- **Explicitly excluded near-misses:** mt_NYsz6QgaaE (Seasonal changes — tabular weather displays): tables record fictional garden sightings rather than measured weather variables.

### `loft-core.mjs` (`cafe`)
- **Exports:** `offers`, `canCelebrate`, `lateGuests`, `lateDemo`, `lateReply`, `bun`, `bunDishes`, `bunLimit`, `bunDemo`, `bunTotal`, `bunReply`
- **Verified behaviour:** Combines chapter offer gating (infrastructure) with two Act II transfer checks: (1) late-ducks pair batch (lateGuests=2 reusing birthday-core checkTray, with worked swapped-jar contrast 150/100 vs 100/150 mL) and (2) baker’s change (6c bun paid with 10c reusing orchard-core offer in reversed seller role using 1c/5c coins, with count-on demo 6 + 4 = 10).
- **Scope limits:** Two fixed single-instance transfer checks (one 100/150 mL pair and one 6c-from-10c change problem with 1c/5c coins); offers() and canCelebrate() are story-gating infrastructure with no curriculum claim.
- **Explicitly excluded near-misses:** mt_6_O6THdEDK (Giving Change): source description specifies pounds and pence (£ and p), whereas loft-core uses cent coins (1c, 5c, 10c).

### `mill-core.mjs` (`mill`)
- **Exports:** `crossing`, `readBridge`
- **Verified behaviour:** Compares integer plank length against brook gap span (spans 2, 4, 3 plus 1-space example, range 1..5) from a shared zero mark, classifying each try as none, short, fit, or long, and guiding the child to count spaces from zero.
- **Scope limits:** Whole-number unit spaces (1..5) pre-aligned at zero; does not test non-zero ruler alignment, standard cm/m/inch units, or fractional lengths.
- **Explicitly excluded near-misses:** mt_e4x3l2JeLI (Measuring length with standard rulers/tape): no tool selection or standard unit labels (cm/in) appear in mill-core.

### `orchard-core.mjs` (`cafe`)
- **Exports:** `offer`
- **Verified behaviour:** Sums offered coins against either exact price (spoon: 4c) or change due (paid - price: apples 7c from 10c -> 3c; ribbon 5c from 10c -> 5c), returning empty, short, exact, or over, and explicitly invites comparing equivalent coin sets (one 5c nickel vs five 1c pennies).
- **Scope limits:** Three fixed single-item stalls within 10c using 1c, 5c, and 10c US cent coins; no multi-item totals, quarters, bills, decimal currency notation, or £/p currency.
- **Explicitly excluded near-misses:** mt_6_O6THdEDK (Giving Change): specifies £ and p; mt_3tz3Otap5j (US bills/quarters/dimes/nickels/pennies): orchard-core omits quarters and dollar bills.

### `quay-core.mjs` (`saules`)
- **Exports:** `signs`, `gifts`, `levels`, `readQuay`, `address`, `exampleFor`, `atWindow`, `samePicture`
- **Verified behaviour:** Locates windows across a 3-house by 2-level canal facade (signs: loaf, flower, moon; levels: above, below) from viewer-relative horizontal offsets (across in {-1, 0, 1}) and vertical relation (above/below), then checks target window and gift matches.
- **Scope limits:** Viewer-relative 3x2 landmark addressing only; uses neither numeric (x, y) coordinate pairs nor rotation/turn angles.
- **Explicitly excluded near-misses:** mt_TdV9YGJEoY (Position, direction, and movement): includes rotation and right-angle turns, absent from quay-core. mt_jBQS-CicNn (First Quadrant Coordinates): quay-core uses landmark names and relative offsets rather than numeric coordinate pairs.

### `reed-core.mjs` (`marsh`)
- **Exports:** `readMarsh`, `pinClip`, `changeAtPost`, `frameMark`, `readMail`, `sealLetter`, `giveToDot`
- **Verified behaviour:** Pins a baseline clip on a 0..5 reed post, compares later water height against the morning baseline (same, higher, lower across 3 visits plus 1 example), and brackets an unmarked storm height (240 cm) between 50 cm scale ticks (frameMark -> 200..250 cm above ordinary level) while noting that 240 cm is Nuria’s estimate inside the interval.
- **Scope limits:** Integer 0..5 post comparisons and one worked 200..250 cm interval-bracketing sketch; does not test symbolic inequalities (<, >, =) or unguided decimal interpolation across varied instruments. sealLetter/giveToDot are story parcel plumbing.
- **Explicitly excluded near-misses:** mt_nUnowllzaN (Measuring accurately with standard instruments): reed-core compares discrete marsh post marks and shows one pre-measured storm sketch.

### `regatta-core.mjs` (`ferry`)
- **Exports:** `raceTime`, `raceAt`, `windChoice`
- **Verified behaviour:** Runs a deterministic boat race on an identical 0..1 course and clock against a constant-speed duck (4.2 s) while varying only push/wind strength (0, 1, 2, 3 -> speed factors 0, 0.73, 1.0, 1.38), showing stationary, slower, tied, and faster motion outcomes.
- **Scope limits:** Single varied push factor across four discrete levels on a straight fixed track; no friction, mass, direction-of-force changes, force-arrow diagrams, or learner-designed experiments.
- **Explicitly excluded near-misses:** mt_3WMADSy0mA (Balanced & Unbalanced Forces): no opposing forces, net-force reasoning, or learner investigation planning.

### `ribbon-core.mjs` (`ribbon`)
- **Exports:** `pitches`, `colours`, `repeatPart`, `firstTangle`, `readRibbons`
- **Verified behaviour:** Constructs repeating colour sequences (ABx4, AABx3, ABCx2), detects the earliest mismatched position (firstTangle) for repair or extension (filling trailing nulls), and maps the three ribbon colours (red, gold, blue) to fixed pitches (261.63, 329.63, 392.00 Hz) for audio replay and free melody arrangement.
- **Scope limits:** Fixed three-colour palette and three authored repeating-unit cases plus free play; no numeric sequences, growing patterns, staff notation, or pitch-matching checks.
- **Explicitly excluded near-misses:** mt_yXO7lQ9Yn7 (Generating Sequences): algebraic term-to-term and position-to-term numeric rules are not present.

### `shadow-core.mjs` (`farm`)
- **Exports:** `stops`, `lampY`, `puppet`, `projection`, `lampStop`, `cast`
- **Verified behaviour:** Moves a point lamp across five horizontal rail stops (0, 0.25, 0.5, 0.75, 1) behind a fixed midpoint puppet (0.5, 0.54) and projects a straight-line shadow onto the wall (projection = 2*puppet.x - lamp, symmetric friend = 2 - lamp) to align with a target within 0.01.
- **Scope limits:** Lateral lamp translation only with fixed puppet distance and opaque hat/puppet; does not vary object-to-lamp distance (shadow size), material transparency, or daily/seasonal sun motion.
- **Explicitly excluded near-misses:** mt_tMLsTPQHwF (Shadows — daily/seasonal Sun patterns): indoor lamp rail only; no Earth-Sun geometry. mt_p6frRFuxS6 (Transparent, Translucent & Opaque): no material-comparison mechanic.

### `supper-core.mjs` (`cafe`)
- **Exports:** `scoop`, `move`, `serve`, `anotherTable`, `readSupper`
- **Verified behaviour:** Builds equal-groups orders (2x2, 3x2, 2x3, 4x3; cap 6 per plate), detects empty/short/uneven/over/served (distinguishing right total with unequal plates so the child redistributes 1-for-1 via move()), and prompts an equal-total alternative seating (anotherTable: swaps guests and bites, or 2x2 <-> 4x1).
- **Scope limits:** Small integer products up to 12 across 2..4 plates; no remainders, formal ×/÷ equations, or contrast showing division is non-commutative.
- **Explicitly excluded near-misses:** mt_nZkL5-XjRX (Factor Pairs & Commutativity for mental calculation): supper-core works visually within total <= 12 rather than mental arithmetic over larger numbers.

## Supplement (`d0e6832`) precision matches (kept separate from `96a7933`)

- `mt_2mb17lUCPD` **Creating and shaping musical sound** (Performing Arts / Music) — `ribbon-core.mjs`: Free ribbon composition maps three fixed triad pitches (C4, E4, G4) to ordered colours that Bramble hums back. Hard prerequisites: None.
- `mt_SOM6Imm2sO` **Reading between scale marks** (Mathematics / Measurement) — `reed-core.mjs`: frameMark() directly models bracketing an unmarked reading (240 cm) between adjacent 50 cm scale ticks (200 and 250 cm). Hard prerequisites: `mt_6oxQPNLHNv` Calculating with measurements (scoped practice reference); `mt_DOe893F6gN` Choosing measurement units (scoped practice reference).

## Infrastructure cores and out-of-scope world scenes

- **Infrastructure cores (no curriculum claim):** [`first-page-core.mjs`](../../../dist/world/first-page-core.mjs) (story chapter state/resume), [`valley-core.mjs`](../../../dist/world/valley-core.mjs) (daily lantern/pennant craft loop), and [`walk-core.mjs`](../../../dist/world/walk-core.mjs) (Tiled map loader, collision, BFS routing, flight landing).
- **Non-core interactive world scenes (not audited as `*-core.mjs`):** `herons.mjs`, `ask-around.mjs`, `whale.mjs`, `moth.mjs`, `handwork.mjs`, `letter-cat.mjs`, `storm-song.mjs`, and `windows.mjs`. Note that `windows.mjs` inspects two crops on `PH8646` alongside `bookstall.mjs`, and `storm-song.mjs` offers a three-pitch call-and-response interaction without an extracted `*-core.mjs` module.

## Open decisions for Astra and Joshua

1. Should Astra/Codex register the 11 zero-prerequisite-gap newly bridged topics in curriculum/atlas.json first, holding the 7 topics with remaining unmapped hard prerequisites for prerequisite-chain review?
2. Should Willowbank world modules be registered in curriculum/atlas.json under one grouped game entry (world) or one entry per valley stop/activity matching existing manualReferences?
3. Should the two d0e6832 supplement matches (mt_SOM6Imm2sO for reed-core frameMark and mt_2mb17lUCPD for ribbon-core melody playback) wait for supplement registration tooling or stay tracked in an addendum beside topic-coverage.csv?
4. Should non-core interactive scenes (storm-song.mjs, windows.mjs) receive a follow-up audit once their state logic is extracted or kept strictly decorative/sensory?
