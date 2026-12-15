# D5 · Léon’s two charts

Fleet custody [#2026](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2026) · Order `INVESTIGATE-D5-routes` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, revised after independent Opus 5.5 critique and Codex Astra 6.3 verification.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `origin/main` `e369ed7765f78856ec2e188baf0de0795df2e47e` (`quay-core.mjs`, `quay.mjs`, `bell-boat.json`, `mooring.mjs` identical). Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. Practice diagrams are **never** real geography or new navigable stops. No implementation, save migration, new room, or deployment.

## 1. Playable today, giveaways, and spatial distinctions

### Playable today (`e369ed77`)
- **Léon’s bell boat (`saules`):** `dist/world/quay-core.mjs` defines `signs = ['loaf', 'flower', 'moon']` (L3), `gifts = ['pinwheel', 'star', 'flowers']` (L4), and `levels = ['above', 'below']` (L5). `address(card)` (L15–19) enforces a **one-window limit** (`across ∈ {-1, 0, 1}`, returning `undefined` for `±2` or off-end). `exampleFor` (L22–29) guarantees Help demonstrates a different house sign; `atWindow` (L31–35) checks only the final window (`'pigeon'`, `'washing'`, `'gift'`). `dist/world/quay.mjs:52` picks the gift via `#quay-gifts`; `:117–133` saves `round.quay = {sign, level, gift}`, formatted by `mooring.mjs:5–7` and replayed via `valley.mjs:426, 456` and `mooring.mjs:78–91`. `bell-boat.json:27–32` already holds Request #5 (`moon, across: -1, below → flower, below`).
- **Lake ferry (`ferry`):** `valley.json:101–110` hosts Dot (`valley.mjs:184`), `round.day.pennant` (`valley.mjs:277–280, 612–622`), Nuria’s `round.mail` (`:334–354`), and `round.egg` (`:382`); `I4-recurring-carriers-synthesis.md:24` also queues a globe at `ferry`. `toQuay` is gated across four touch points (`valley.mjs:407, 628, 748–751`, plus `quay.open()` taking no stop id).
- **Closest existing experiment (`dist/cartographer-core.mjs`, `#workshop/maps`):** Walks a `0..5 × 0..5` grid (`walkMap`, L68–77), edits endpoints (`chooseMapEndpoint`, L64), compares route lengths (`checkMapRoutes`, L86–91), and uses explicit north-up (`cartographer-ui.mjs:15`, `cartographer-content.mjs:9–14`). D5 improves on it by moving into `/world/`, separating storey height (`up/down`) from compass North/South, adding a blocked interior edge with shortest-route ties, and testing swapped `(x,y)` pairs as live physical deliveries.

### Giveaways replaced in D5
`bell-boat.json:64` (`"A sock! Try the other window here."`) names the sole remaining row on a 2-row house, and `bell-boat.json:65` + `quay-scene.mjs:145–157` highlight `fromSign` directly. In D5’s chart mode, Léon’s literal boatman **follows what was written**: a swapped pair `(1,2)` delivers to `loaf, above` instead of `flower, below`; an off-grid pair like `(1,3)` returns `{status: 'off-chart'}` so the parcel splashes into the canal and Léon fishes it out without overwriting `round.quay`.

### Three-way spatial distinction
- **Absolute coordinates `(x, y)`:** Horizontal-first address anchored to `(0,0)`; independent of start or facing. `(2,1)` always names `flower, below`.
- **Relative directions vs. turns:** Viewer-fixed steps (`1 left, 1 up`) depend on **starting position** (not body facing); a quarter-turn changes **heading** relative to initial facing (and starting position then determines landing).
- **Compass bearings:** Geographic orientation anchored to a compass rose. On Les Saules’s elevation view, `up/down` is vertical storey height—never North/South.

## 2. Verified practice charts & shortest-route proofs

### Chart 1 — Les Saules harbour grid (`saules`, 3×2 overlay with washing line; NOT real geography)
```text
y=2  (1,2) loaf-above ---- (2,2) flower-above ---- (3,2) moon-above
       |                      X                       |
y=1  (1,1) loaf-below ---- (2,1) flower-below ---- (3,1) moon-below
  (0,0) x=1 (loaf)         x=2 (flower)            x=3 (moon)
  (X = blocked washing-line edge (2,1)-(2,2); 1 square = 10 paces)
```
- **Two starts, one destination `(2,1)`:** From `moon` `(3,1)` → `1 left`; from `loaf` `(1,1)` → `1 right`.
- **Unique real swap pair:** `{(2,1), (1,2)}` is the **only** pair where swapping `(x,y) → (y,x)` lands on a different real window (`flower, below ↔ loaf, above`). `(1,1)`/`(2,2)` are fixed points; `(3,1)→(1,3)` and `(3,2)→(2,3)` go `off-chart`.
- **Rival shortest routes at Les Saules:** With a washing line blocking `(2,1)–(2,2)`, sailing from `loaf-below (1,1)` to `moon-above (3,2)` (Manhattan bound 3) eliminates `R,U,R` and leaves an honest **2-way shortest tie** of 3 squares (**30 paces**): **`R,R,U`** `(1,1)→(2,1)→(3,1)→(3,2)` vs. **`U,R,R`** `(1,1)→(1,2)→(2,2)→(3,2)`.
- **Smallest step beyond `quay-core.mjs`’s one-window limit:** Keep `address(card)` (`across ∈ {-1,0,1}`) intact; add pure `dist/world/chart-core.mjs` allowing unit steps `(dx,dy) ∈ {(±1,0),(0,±1)}` (enabling `dx = ±2` across `loaf ↔ moon`, multi-step routes, blocked edges, and `off-chart` handling).

### Chart 2 — Léon’s invented ferry rescue chart (`ferry`, 4×3 grid; NOT real geography)
```text
y=3  (1,3)----(2,3)----(3,3)----(4,3)
       |        |        |        |
y=2  (1,2)----(2,2)----(3,2)*---(4,2)   * = Léon's drawn loose pennant at (3,2)
       |        X        |        |     X = taut mooring rope (2,1)-(2,2)
y=1  (1,1)----(2,1)----(3,1)----(4,1)
  (0,0) x=1     x=2      x=3      x=4   (1 square = 10 paces; origin (0,0) bottom-left)
```
- **Start A `(1,1)` → `(3,2)` (rope `(2,1)–(2,2)`):** On an open grid `R,U,R` would tie at length 3, but the rope blocks it. **Shortest legal routes = 3 squares (30 paces), exact 2-way tie:** `R,R,U` `(1,1)→(2,1)→(3,1)→(3,2)` and `U,R,R` `(1,1)→(1,2)→(2,2)→(3,2)`. Detour `U,R,U,R,D` reaches `(3,2)` in **5 squares (50 paces)** (+20 paces longer).
- **Switch Start to B `(2,1)` → `(3,2)` (same rope):** `U,R` hits the rope, leaving **`R,U` (`(2,1)→(3,1)→(3,2)`, 2 squares / 20 paces) as the UNIQUE shortest route** (next-shortest simple routes take 4 squares: `L,U,R,R` or `R,R,U,L`).

## 3. Two competing designs, variation check, and playthrough

- **Option A — Anchor-Offset Postcard Bench (discarded):** Players play the same Les Saules scene using only anchor signs and relative steps (`from` + `dx, dy`), with no `(x,y)` grid overlay and no washing-line obstacle. *Gains:* minimal UI. *Loses:* hides why absolute coordinates survive start changes and drops shortest-route ties.
- **Option B — Dual-View Harbour Chart (recommended; advance Slice 1 first):** Keep two clean views inside `#quay` (signs vs. transparent `(x,y)` grid — cutting the redundant ordered-pair log, scale toggle, `checkAmbiguity` quiz button, turn messages, and `story.chart`). Two independent, reversible choices stay active without losing an unfinished route:
  1. **View & start:** Toggle the `(x,y)` grid overlay and move the starting sign freely (`loaf`, `flower`, `moon`).
  2. **Route & literal-message test:** Trace multi-step routes around the washing line (`1 square = 10 paces` displayed cleanly), or test one authored note (e.g. *"1 across from flower, lower"*) by letting the boatman follow it literally and halt between `(1,1)` and `(3,1)`.
  - **What Option B loses:** Adds an overlay and route trace inside `#quay` rather than leaving `#quay` strictly single-click.

**Variation check (two walks of the same Les Saules opening — zero levels, zero warm-up):**
- **Player A (demo + minimal reading, hard decision):** Taps **Show me** (separate worked demo on `flower, below (2,1)` → `loaf, above (1,2)` comparing `(2,1)` from `moon` vs. `loaf` and a 2-step vs. 4-step detour, player’s draft untouched, dismissible anytime), enables spoken read-back + `(x,y)` grid, and immediately tackles `(1,1)→(3,2)` around the washing line. Mid-attempt, Player A hides the grid to verify the same route in harbour signs; their route stays intact (Undo/Exit active).
- **Player B (fluent explainer, challenges the obvious):** Skips Show me, receives `(2,1)` (`flower, below`), deliberately swaps it to `(1,2)` to watch Léon deliver to `loaf, above`, then mid-attempt switches start from `moon` to `loaf` without clearing their gift/destination to verify that `(2,1)` holds while the relative step flips `-1 → +1`.
- **Playtest prediction & evidence boundary (no mastery claim):** We predict players initially treat `(1,2)` as an error rather than a real window, or miss the washing-line tie. Grid routing with Show me is **supported performance**. A **lucky result** can conceal testing `(1,1)`/`(2,2)` (where swapping is invisible) or picking one length-3 path without checking ties. **Independent evidence** shows when a player predicts the exact window of a swapped pair before launch or proves why switching start `(1,1)→(2,1)` eliminates a tie on a fresh return; **transfer is disproved** if a player writes `(2,1)` at `saules` yet still sends an unanchored *"1 right, 1 up"* after the start moves on the ferry chart without updating the step.

## 4. Marble `96a7933` curriculum audit

Checked against `curriculum/marble/topics.json`, `dependencies.json`, `curriculum/topic-coverage.csv`, `six-act-topic-plan.csv`, and `docs/six-act-strands.md:116–125`:

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt_jBQS-CicNn` First Quadrant Coordinates | M5-III | none (soft: `mt_TdV9YGJEoY`, unmapped — directional grid words bridged inline) | **Narrowed strong fit.** Horizontal-first `(x,y)` addressing and swapped-pair contrast on supplied grid; polygon vertices unclaimed. |
| `mt_Y9XKzLrUAZ` Turns & Directions | M5-I | `mt_qeZYF6HZ4o` (*audited NEW scoped-practice* for `quay-core.mjs` in PR #651 `world-coverage-audit.md:123`; CSV:678 still unmapped) | **Reject.** Covers body/fractional turns; `626-leons-bell-boat.md:9` fixes the camera and Spec 668 (Coven Tower) owns turns. |
| `mt_qeZYF6HZ4o` Positional Language | M5-I | none (root) | **Preserved baseline** in intact `quay-core.mjs`. |
| `mt_TdV9YGJEoY` Position, direction, movement | M5-I | `mt_qeZYF6HZ4o`, `mt_Y9XKzLrUAZ` (*unmapped*) | **Reject / owned by Spec 668.** |
| `mt_oDlduFnemk` Numbers on a number line | M5 | `mt_QysgF57dxh` (*unmapped*) | **Deferred / unclaimed.** |
| `mt_Uq5vYqboCR` Describing Movements | M5 | `mt_jBQS-CicNn` (*scoped*), `mt_SH7QgFl8-v` (*unmapped*) | **Deferred / unclaimed.** |
| `mt_1badik7iKJ` Scale and similar shapes | M3 | `mt_2OtRUM_0zW`, `mt_ATYLKt0je-` (*unmapped*) | **Deferred / unclaimed.** `1 sq = 10 paces` is M5-III whole-number map scale (`six-act-strands.md:122`). |

Placement (Spec 49 §8): **M5-III**, Act III (`saules` → `ferry`; Spec 49:59, 135).

## 5. Candidate slices (advance Slice 1 first; Spec 666 §2 & Spec 620 split)

### Slice 1 (Recommended first build) — Léon’s Les Saules chart (`saules`, `#quay`)
```text
Five tests:
1 need: a parcel must reach the same Les Saules window from two starts, and a washing line between flower-below and flower-above forces two rival shortest routes from loaf-below to moon-above
2 handle: choose gift (#quay-gifts), toggle transparent (x,y) grid, switch starting sign, trace unit steps (including dx=+-2) or enter (x,y) pairs, test literal boatman delivery (including off-chart splashes)
3 demonstration: exampleFor-style separate demo on loaf-above (1,2) vs flower-below (2,1) showing start shift and a 2-step vs 4-step detour, player's draft untouched
4 different use: Slice 2 on Léon's ferry rescue chart (4x3 grid with mooring rope and switched start)
5 lasts: honest reuse of existing round.quay ({sign, level, gift}, quay-core.mjs:9-13) written ONLY on successful delivery (never overwritten by an off-chart or wrong-window test), shown on Léon's boat (mooring.mjs:5-7, valley.mjs:426, 456)
```
- **Split & access:** Hosted in `dist/world/quay.mjs` (zero `valley.mjs` changes!), pure `dist/world/chart-core.mjs` (`resolveHarbour`, `shortestRoutes`, keeping `quay-core.mjs` untouched) + swappable `harbour-charts.json` (second example: target `(3,2)` from `loaf` `dx=+2` vs. `flower` `dx=+1`, plus separate `(2,1)↔(1,2)` swap). Works if Acts I–II skipped; fresh unprefilled return. Help dismissible, Undo/Exit active, ≥44 px touch, keyboard, reduced motion, silent visual path + optional read-back, 100% offline. **Farms:** older farms omit nothing needed and open cleanly; temporary farms (`farm-panel.mjs:381`) keep `round.quay` for the visit only unless kept/exported; second farms isolate `round.quay` via `loadRound`.

### Slice 2 (Hold for owner ferry framing) — Léon’s ferry pennant chart (`ferry`)
```text
Five tests:
1 need: Léon brings a drawn 4x3 practice rescue chart to the ferry where a drawn loose pennant sits at (3,2) past a mooring rope blocking (2,1)-(2,2)
2 handle: trace two routes to (3,2) at 10 paces/sq, switch start (1,1)->(2,1) to see the tie become unique, test a literal traveller on an authored ambiguous slip
3 demonstration: separate 3x3 buoy practice diagram (start (1,1), target (3,2), blocked edge (2,2)-(3,2)) comparing U,R,U,R,D vs R,R,U, player's route untouched
4 different use: Slice 1 at saules (harbour window coordinates & swapped-pair delivery) — plus fresh second-obstacle return below
5 lasts: session-only (round.day stores phase, lantern, pennant colour at valley-core.mjs:5-16, not rescue routes; no new story key needed)
```
- **Split & access:** Pure `shortestRoutes(grid, start, goal, blockedEdges)` in `dist/world/chart-core.mjs` (display multiplies step count × 10 paces) + swappable `ferry-charts.json` (second example: **replacing** the vertical rope with horizontal rope `(2,2)–(3,2)` from `(2,2)` → `(3,2)`, forcing shortest length 3 with 2-way tie `U,R,D` / `D,R,U`). Works if `saules` was skipped; fresh unprefilled return. Same touch/keyboard/still/silent/offline and older/temporary/second-farm isolation.

## 6. Flags for Codex and owner

1. **Recommended order:** Advance **Slice 1 (`saules`)** first (uses existing `#quay` host and `round.quay` with zero `valley.mjs` edits).
2. **Hold Slice 2 (`ferry`) on two owner calls:** Confirm (a) Léon brings his own practice chart to `ferry` (keeping it distinct from Dot’s table), and (b) how the drawn rescue pennant stays visually distinct from the player’s real `round.day.pennant` (`valley.mjs:612–622`), plus the four `valley.mjs` touch points (`:407, 628, 748–751`, `quay.open(id)`).
3. **Topic boundary:** Confirm narrowing `mt_jBQS-CicNn` (no polygon vertices) and rejecting `mt_Y9XKzLrUAZ` (Spec 668 Coven Tower).
