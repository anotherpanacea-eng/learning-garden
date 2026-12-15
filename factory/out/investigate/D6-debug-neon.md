# D6 · Can Bobbin beat a bad rule?

Fleet custody [#2027](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2027) · Order `INVESTIGATE-D6-debug` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, revised after independent Opus 5.5 critique and Codex Astra 6.3 verification.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `origin/main` `e369ed7765f78856ec2e188baf0de0795df2e47e`. Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. **Bobbin is a deterministic clockwork rule runner — this machine neither learns nor predicts from training data.** No implementation, save migration, new room, or deployment.

## 1. Playable today, existing giveaways, and C1 contrast

### Playable today (`e369ed77`)
- **Clockwork window (`farm`):** `dist/world/cauldron.mjs:631–638` attaches `attachClockwork` and opens `#clockwork-open` at `shopA` and `shopB` (even before mending, defaulting to `toys`, `clockwork.mjs:282–284`). `dist/world/clockwork-core.mjs:4–14` defines `trip(at, bear, wind)` over stops `0..5` (`at ≠ bear`), importing `crossing` (`clockwork-core.mjs:1`) from `dist/world/mill-core.mjs:3–8`. **`clockwork-core.mjs:7` hardcodes automatic direction** (`bear > at ? 1 : -1`), and `L10` returns `null` when `wind < 0` or `wind > limit`. `dist/world/content/window.json:2–8` holds five fixed rounds (`0→3`, `5→1`, `1→2`, `4→2`, `0→5`), with `sample: 0→2` on `L9` — three of five rounds (`0→3`, `4→2`, `0→5`) pass `wind = bear`, and none has `bear === 0`. Closing writes nothing (`docs/specs/642-the-clockwork-window.md:22`).
- **Brook mill (`mill`):** `dist/world/mill-core.mjs:3–8` treats `length > span` as `'long'` (`mill.json:24`: *"A runway! The cart made it across."*), and `mill.json:25` already hints *"Start at zero. Count the spaces between marks."* `dist/world/mill.mjs:195–210` saves `round.bridge = {span, length}` when `result !== 'short'`, displayed via `mill.mjs:31–32` (`#kept-board`) and `valley.mjs:254–255, 374`. The HTML ruler sits at `dist/world/index.html:1377–1379`; `mill-scene.mjs:333–375` paints the bridge and overhang chevrons.
- **Closest existing experiment (`dist/instruction-core.mjs`, `dist/instruction-ui.mjs`, `#post/instructions`):** Steps through a 3-card concrete sequence on two fixed scenes behind the Library door. D6 moves into `/world/` (`farm` → `mill`) and tests a **general parameterized rule across inputs**, asking the player to invent a counterexample and repair the rule.
- **Contrast with `C1-E1` and `C1-E2`:** Unlike `C1-E1` (one fixed card sequence for a single parcel, `factory/out/investigate/I1-five-strands-claude.md:467–484`) and `C1-E2` (Guessing Owl feature classification, `:486–502`), D6 tests and repairs a deterministic procedure across inputs with **no training data, voting, or learning**.

### Interactions that currently give the answer away
1. **Visual target highlight (`clockwork-stage.mjs:197–216`):** Before Go, `rail()` draws a bright yellow bar to the landing stop and prints relative step counts `1..wind` on the discs.
2. **Spoken distance giveaway (`clockwork.mjs:61–65`, `index.html:1441`):** `describe()` announces `"Bear is 3 steps right."` in `.spoken` before winding.
3. **Replacement in D6 (rule-test mode only; wind mode unchanged):** Print visually distinct rail-post tags `0–5` below the rail (separate from step arcs), hide the pre-launch target highlight and spoken distance, and reveal Bobbin’s path **one gap at a time** while keeping the player’s prediction visible.

## 2. Verified 30-pair math, clamp-vs-jam rule, and mill ruler

### Exact 30-pair space on stops `0..5` (`at ≠ bear`)
There are $6 \times 5 = \mathbf{30}$ ordered pairs (15 rightward, 15 leftward) and 140 admissible triples (`30 catch, 30 sleep, 40 short, 40 past`):
- **Boundary distinction:** On the **10 end-stop target pairs** (`bear = 5` rightward; `bear = 0` leftward), `limit === distance` — no legal `'past'` exists, so any `wind > distance` is **inadmissible (`null`)**. On the **10 adjacent pairs** (`|bear - at| = 1`), no legal `'short'` exists (`wind = 0` is `'sleep'`, `wind < 0` is `null`).
- **Clamp-vs-jam rule (critical):** Today’s toy disables Wind at `limit` (`clockwork.mjs:78`, *"Fully wound!"*). If a winder silently clamped to `limit`, `R_bear` would accidentally catch at `(1,5),(2,5),(3,5),(4,5)` (11 catches instead of 7!) and `R_plus1` would catch on all 10 end-stop pairs! Therefore D6’s pure evaluator `runRule(at, bear, rule)` (in `dist/world/clockwork-rule-core.mjs`, keeping `trip()` untouched) **never clamps**: it uses **4 visible outcomes** — `catch`, `short`, `past`, and **`jam`** (Bobbin’s spring clicks and locks at the start post with a clear reason: *off-rail*, *negative wind*, or *wrong-way*; wrong-way takes precedence when `dir ≠ sign(bear - at)` so `R_always_right` at `(5,0)` reports wrong-way jam, never `sleep`).

| Rule (in-world voice) | `catch` | `short` | `past` | `sleep` | `jam` (`null`) | Key behaviour |
|---|---:|---:|---:|---:|---:|---|
| **`R_gaps`** (Brass Winder: `toward Bear`, `\|bear-at\|`) | **30** | 0 | 0 | 0 | 0 | Exact across all 30 pairs |
| **`R_bear`** (Tin Winder: *"Just wind to Bear’s post!"*, `w = bear`, auto dir) | **7** | 4 | 8 | 5 | 6 | **7 catches:** `(0,1..5)` **plus `(2,1)` & `(4,2)`** (`at = 2·bear`). **6 jams** where `bear > at && at + bear > 5`: `(1,5),(2,4),(2,5),(3,4),(3,5),(4,5)`. |
| **`R_plus1`** (`w = dist + 1`, inclusive posts) | 0 | 0 | 20 | 0 | 10 | 20 legal `'past'`; 10 end-stop jams (`bear = 0` or `5`). |
| **`R_minus1`** (`w = dist - 1`) | 0 | 20 | 0 | 10 | 0 | Always admissible (`20 short`, `10 sleep`). |
| **`R_signed`** (`w = bear - at`, auto dir) | 15 | 0 | 0 | 0 | 15 | Passes all 15 rightward; negative-wind jam on all 15 leftward. |
| **`R_zero_bug`** (Post-Zero Winder: `bear==0 ? 0 : dist`) | **25** | 0 | 0 | 5 | 0 | **Weak-suite survivor:** passes `{(0,3),(1,3),(5,1)}` **3/3** AND all 5 `window.json` rounds **5/5**; fails only on `bear === 0` (`(1..5,0) → sleep`). |
| **`R_always_left`** (`dir = -1, w = dist`) | 15 | — | — | — | 15 (wrong-way) | Passes all 15 leftward (`(5,0)` included); fails all 15 rightward (6 on-track wrong-way, 9 off-left-end). |

- **Brief’s 3 trials & minimal 2-trial suite:** `(0,3)` lets both Tin (`R_bear`) and Brass (`R_gaps`) catch (`w=3`), fooling Bear; shifting `0→1` (`(1,3)`) makes Tin overshoot (`w=3 → past` at 4); `(5,1)` makes Tin fall short (`w=1 → short` at 4). Against the focused 3-rival shop set **`{R_bear, R_zero_bug, R_always_left}`** (or the full 10-rival challenge), **size 2 is minimal** — e.g. **`{(1,3), (5,0)}`** (one of several valid size-2 suites, such as `{(1,4),(3,0)}` or `{(2,3),(4,0)}`, all accepted!). Dropping `(1,3)` lets `R_always_left` pass `(5,0)`; dropping `(5,0)` lets `R_zero_bug` pass `(1,3)`.

### Brook mill scratched ruler (`marks 2..5`, 4 ticks = 3 unit spaces)
The miller’s cat holds a weathered ruler whose `0` and `1` wore off (`2..5`), while `mill.json:25` still says *"Start at zero."*
- **Two distinct bad rules:** (1) **End-mark reading** (`L_end = e`, following *"Start at zero"* blindly — works **only** when a plank starts at `0`, exact twin of `R_bear`); (2) **Tick-counting** (`L_tick = e - s + 1`, always `+1` too high on **every** start — distinct from the fixed formula `e - 1`, which coincides with `L_tick` at `s = 2` and passes at `s = 1`).
- **Runway asymmetry in `mill-core.mjs`:** Cutting a plank by an overestimate gives `'long'` (`mill.json:24`), hiding the bug! Instead, test a **pre-cut plank** laid on `2..5` against a known brook span before the cart rolls: plank `2..4` (true length `2`) is misread as `3` by `L_tick` (predicts `'fit'`) and `4` by `L_end` (predicts `'long'`), so both wrongly approve crossing `parcels` (`span: 3`), whereas `crossing(3, 2) === 'short'`. (Under permissive `crossing()`, pass/fail agreement still hides `L_tick` by accident when `true_length ≥ span`, e.g. plank `2..5` for `span: 2`.) Bringing the repaired rule back to Bear uses **`|end - start|`** (with direction separate) so leftward returns work too.

## 3. Two competing designs, variation check, and playthrough

- **Option A — Fixed-Order Bug Hunt (discarded):** Runs `(0,3)`, `(1,3)`, `(5,1)` in fixed order, then multiple choice. *Gains:* minimal UI. *Loses:* removes counterexample invention and suite trade-offs.
- **Option B — Open Counterexample Bench & 6-Tile Rule Editor (recommended; advance Slice 1 first):** Inside `#clockwork` (`farm`), the shopkeeper sets out Tin Winder (`R_bear`) and Brass Winder (`R_gaps`), with optional toggle for Post-Zero (`R_zero_bug`) and Left-Only (`R_always_left`). Two independent, reversible choices stay active without losing work:
  1. **Bench setup:** Place Bobbin and Bear on any distinct stops `0..5` (single trial or compact 2–3 trial suite).
  2. **Compact 6-tile repair (not 15):** 2 direction tiles (`toward Bear`, `always left`) × 3 count tiles (`gaps |bear-at|`, `Bear's post`, `gaps + 1`), preventing blind clicking. **What a repair is tested against:** first runs the player’s own suite; if the player’s suite passes a still-broken rule (e.g. Tin Winder on `{(0,3)}`), the shopkeeper playfully drops **one fresh counterexample** (`(1,3)` or `(5,0)`) onto the rail so the player sees the hole without a hidden oracle handing over the answer.
  - **Independent expression modes:** Build the rule with tactile tiles, OR toggle a spoken/plain-English rule sentence builder (with read-back) alongside prediction chips (*catch / short / past / jam*).
  - **What Option B loses:** Tiles cover discrete rule families rather than free arithmetic—cleanly deterministic and accessible.

**Variation check (zero levels, zero warm-up):**
- **Player A (demo + minimal reading, hard decision):** Taps **Show me** (separate `(0,2)` vs. `(2,4)` demo, draft untouched, dismissible anytime), enables spoken read-back + visual gap arcs, and immediately builds a **2-trial suite** splitting Tin, Post-Zero, and Left-Only winders. First choice: place stops; immediate change: winders step one gap at a time beside the prediction. Mid-attempt, Player A switches back to Tin vs. Brass without losing placed trials or tiles (Undo/Exit active).
- **Player B (fluent explainer, challenges the obvious):** Skips Show me, builds `(4,2)` to show Tin Winder succeeds *away* from `0`, then constructs `{(1,4),(3,0)}` (an accepted alternative minimal suite) and argues why dropping either trial lets a rival slip through.
- **Evidence boundary (no mastery claim):** Tile trials with gap arcs are **supported performance**. A **lucky result** can conceal picking `(2,1)`/`(4,2)` where `R_bear` catches, or testing only rightward pairs (`R_signed` survives). **Independent evidence** shows when a player invents a non-zero counterexample unprompted or catches `L_tick`/`L_end` on `2..4` before rolling on a fresh return; transfer is **disproved** if a player repairs Bobbin at `farm` yet still trusts `L_end` (`"4"`) on `2..4` to cross a `3`-space brook after seeing `2` marked at the plank’s start.

## 4. Marble `96a7933` curriculum audit

Checked against `curriculum/marble/topics.json`, `dependencies.json`, `curriculum/topic-coverage.csv`, `six-act-topic-plan.csv`, and `docs/six-act-strands.md:314–323, 367`:

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt__p5n8z5soJ` Step-by-Step Instructions | C1-I / C1-II | `mt_XbGfVhfiUz` Computers in Everyday Life (root, 0 prereqs, 1 edge away; *not yet mapped* — bridge inline with 1-line spring-vs-computer contrast, or defer coverage claim until `C1-E1`) | **Narrowed anchor.** Covers literal execution and flawed steps (C1-I) + deterministic-rule contrast (C1-II); does **not** cover counterexamples or test suites. |
| Debugging & test suites *(original extension)* | C1 extension (`six-act-strands.md:367`) | None across 1,590 Marble topics | **Explicit original extension.** Zero AI/ML claim. |
| `mt_cqSf213hSa` Measuring length *(adjacent mill context)* | M5 | Hard: `mt_KaF0SQvaiu` (*unmapped* — deferred); Soft: `mt_skYly2Qm01` (`dependencies.json:5161–5172`) | **Unclaimed / deferred.** Slice 2 borrows the scratched-ruler picture only; formal measurement coverage remains deferred until `mt_KaF0SQvaiu` and deeper ancestors are mapped. |

Placement (Spec 49 §8): **C1 extension** anchored to `mt__p5n8z5soJ`, Act III (`farm` → `mill`).

## 5. Candidate slices (advance Slice 1 first; Spec 666 §2 & Spec 620 split)

### Slice 1 (Recommended first build) — Tin vs. Brass Winder bench (`farm`, `#clockwork`)
```text
Five tests:
1 need: Tin Winder ("wind to Bear's post") fools Bear from stop 0, so the shopkeeper asks the player to trap the bad rule and repair it
2 handle: place Bobbin and Bear on stops 0-5, run rival winders one gap at a time beside a visible prediction, repair with 6 rule tiles or rule sentences, and test against a fresh shopkeeper counterexample if needed
3 demonstration: separate (0,2) vs (2,4) worked pair showing zero-start success vs non-zero overshoot, player's stops and tiles untouched
4 different use: Slice 2 at Brook mill (scratched ruler 2..5 catching "start at zero" and tick-counting rules before a crate rolls)
5 lasts: session-only (honoring spec 642:22 "no farm write"; no new story key in first-page-core.mjs:6-23)
```
- **Split & access:** Hosted in `dist/world/clockwork.mjs`, pure `dist/world/clockwork-rule-core.mjs` (`runRule`, keeping `trip()` untouched) + rounds swapped inside existing `dist/world/content/window.json` (second example: Post-Zero Winder passing all 5 rounds until `(5,0)`). Works if Acts I–II skipped (free sample beside broken shop, `cauldron.mjs:638`); fresh unprefilled return. Help dismissible, Undo/Exit active, ≥44 px touch, keyboard, reduced motion, silent gap reveal + speech, 100% offline. **Farms:** older farms omit nothing needed and open cleanly; temporary farms (`farm-panel.mjs:381`) play identically with no false persistence promise; second farms stay isolated.

### Slice 2 (Follow-up) — The miller’s scratched ruler (`mill`, `#mill`)
```text
Five tests:
1 need: the miller's cat has a ruler worn to marks 2..5, and following "Start at zero" (mill.json:25) approves a plank too short for the brook
2 handle: lay a pre-cut plank on marks 2..5 against a known span, predict whether L_end or L_tick fails or passes by accident, repair to |end-start|, and test on a fresh Bear start
3 demonstration: separate 1-vs-2-space demo on intact marks leaving player's plank and rule untouched
4 different use: Slice 1 at the farm clockwork window (stops 0..5 rival winders)
5 lasts: honest reuse of existing round.bridge ({span, length}, mill-core.mjs:12-18), shown on #kept-board (mill.mjs:31-32) and the valley mill prompt (valley.mjs:254-255, 374) — records a crossing only, not rule mastery
```
- **Split & access:** Hosted in `dist/world/mill.mjs`, pure `checkScratchedRule` in `dist/world/mill-core.mjs` (reusing `crossing` unchanged) + swappable cases in `mill.json` (second example: plank `2..3` against `flour` `span: 2`). Works if `farm` was skipped; fresh unprefilled return. Same touch/keyboard/still/silent/offline guarantees. **Farms:** older farms load `round.bridge` cleanly; temporary farms keep the bridge for the visit only (`farm-panel.mjs:381`); second farms isolate `round.bridge` via `loadRound`.

## 6. Flags for Codex and owner

1. **Recommended order:** Advance **Slice 1 (`farm`)** first (session-only, matching Spec 642:22); follow with Slice 2 (`mill`) rooted in `mill.json:25`’s *"Start at zero"* hook.
2. **Jam vs. clamp:** Confirm explicit **`jam`** outcome in D6’s rule-test mode (never clamping at `limit` like wind mode’s `clockwork.mjs:78`).
3. **Prerequisite bridge:** Confirm inline 1-line spring-vs-computer bridge for `mt_XbGfVhfiUz` vs. deferring `mt__p5n8z5soJ` credit until `C1-E1` lands.
