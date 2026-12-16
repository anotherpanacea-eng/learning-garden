# D2 · The miller’s moving fence

Fleet custody [#2059](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2059) · Order `INVESTIGATE-D2-mill` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `main` `ba15a6ecfd434dea1dccc2b5facea5764021a50e`. Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. Preserves the existing 5-space Brook Mill bridge ruler (`dist/world/mill-core.mjs:1–18`) intact; never stretches the mill's ruler silently. No implementation, save migration, new room, or deployment.

## 1. Playable today, giveaways replaced, and posts vs. gaps vs. squares

### Playable today (`ba15a6ec`)
- **Brook Mill (`mill`):** `dist/world/mill-core.mjs:1–8` defines `crossing(span, length)` for integer `span` in `1..5` and `length` in `0..5`: `'short'` if `length < span`, `'fit'` if `length === span`, `'long'` if `length > span` (an **overlong board stays usable for crossing**!). Lines 12–18 define `readBridge(value)` validating `1 <= span <= length <= 5` (saved as `round.bridge` in `dist/world/mill.mjs`). `dist/world/content/mill.json:2–20` supplies spans `2`, `4`, and `3` on the existing 1-D `1..5`-space ruler (no 2-D grid exists at `ba15a6ec`).
- **Garden Book (`farm`):** `dist/world/garden-book.mjs` opens `#garden` (`index.html:420–469`); `dist/equal-groups-core.mjs` models rectangular/equal-group arrays in the Library.
- **Closest existing experiment (`Spec 623`, `mill-core.mjs`):** Measures a single 1-D bridge plank against a 1–5 space gap (`crossing`). **Giveaway replaced:** In the current 1-D mill scene, the numbered 0–5 ruler (`index.html:1455–1457`) makes matching one span a direct slider copy without comparing two competing shapes. D2 keeps the 1-D ruler for bridge crossing (preserving overlong boards as usable!) and introduces a **separate 2-D rectangular pen rule** where spending all 14 rails does *not* determine how many crates fit.

### Posts, gaps (rails), and interior squares
Three distinct counts must stay visibly separated on screen:
1. **Gaps / rails (perimeter):** The `14` equal 1-unit fence rails running around the outside edge (`2W + 2H = 14`, so `W + H = 7`).
2. **Corner & edge posts (vertices):** On a closed loop of `14` rails, there are `14` posts (1 per rail), whereas along a single open fence side of `L` rails there are `L + 1` posts — a classic fencepost off-by-one trap if a child counts posts instead of rail gaps!
3. **Interior unit squares (area):** The `W × H` square crate spaces tiled *inside* the rails. A child can draw a fence around a `2 × 5` pen and a `3 × 4` pen with the exact same `14` rails, yet only the `3 × 4` pen holds tomorrow's 11-crate order.

### Finite completeness proof & counterexample (`P = 14` rails → `W + H = 7`)

| Width × Height (`W × H`) | Rails used (`2W + 2H`) | Fits mill's `1..5` grid? | Interior squares (`W × H`) | Holds 11 crates? | Rotation equivalence |
|---|---|---|---|---|---|
| `1 × 6` | `14` | **No** (`6 > 5`) | `6` | No (5 short) | `6 × 1` is 90° turn |
| `2 × 5` | `14` | **Yes** | **`10`** | **No** (1 crate overflows!) | `5 × 2` is 90° turn |
| `3 × 4` | `14` | **Yes** | **`12`** | **Yes** (11 fit + 1 spare) | `4 × 3` is 90° turn |

- **Counterexample proving perimeter does not fix area:** `2 × 5` and `3 × 4` both spend all `14` rails, yet `2 × 5` fits `10` crates while `3 × 4` fits `12`.
- **Completeness proof (rotations addressed):** For positive integers `W <= H` with `W + H = 7`, the only pairs are `(1, 6)`, `(2, 5)`, and `(3, 4)`. Swapping `(H, W)` rotates the exact same rectangle 90° without changing rail count or crate count. Under the mill yard's `1..5` grid limit, `(1, 6)` is excluded, leaving **exactly two distinct rectangles**: `2 × 5` (`10` crates) and `3 × 4` (`12` crates). Thus `3 × 4` is the unique 14-rail mill rectangle holding 11 crates (and achieves the maximum area `12` among all 14-rail integer rectangles).
- **Changed use on the larger garden grid (`12` plots — separate grid, never stretching the mill ruler!):**
  - Free-standing rectangles with area `12`: `1 × 12` (`P = 26` rails), `2 × 6` (`P = 16` rails), `3 × 4` (`P = 14` rails) → **`3 × 4`** minimizes the full border (`14` rails).
  - **Existing corner wall (2 adjacent edges already walled, pricing exposed rails only):**
    - Against an L-shaped corner wall, a `3 × 4` rectangle exposes only `3 + 4 = 7` rails (`2 × 6` exposes `8` rails; `1 × 12` exposes `13` rails).
    - **Notched 12-plot layout against the corner wall** (e.g., removing the outer `1 × 1` corner from a `4 × 4` square leaves `15` plots, or a `4 × 4` minus `2 × 2` L-shape of `12` plots): tracing the exposed staircase along the outer boundary still requires `4 + 4 = 8` rails (same horizontal + vertical span as its bounding box `4 × 4`!) — a vivid **independent drawing** showing visually why an inward corner notch trades area *away* without saving fence length, which a bare perimeter number conceals!

## 2. Two competing designs and recommendation

- **Option A — Rail-Count Quiz on Pre-drawn Pens (discarded):** Shows `2 × 5` and `3 × 4` and asks which holds 11 crates. *Gains:* minimal canvas code. *Loses:* removes peg placement, crate tiling, and overflow discovery.
- **Option B — Peg-and-Crate Yard + Separate Garden Grid (recommended):**
  - Inside Brook Mill (`#mill`), keep the existing bridge crossing untouched (`crossing(span, length)` — overlong planks remain usable!) and add a toggleable **Loading pen** sheet introducing a **new 2-D yard grid** of **6 × 6 peg positions (`0..5` per axis)** bounding `1..5` rail gaps per side, 14 rails, 11 draggable/tappable crates, and a cart test.
  - Two independent, reversible switches keep unfinished pens intact:
    1. **Rail budget / target:** *14 rails for 11 crates* vs. *Find all 14-rail pens (completeness log pairing rotations)*.
    2. **Representation overlay:** *Rails & corner posts* vs. *Unit-square tiling grid* (independent of help!).
  - **Harmless reversible overflow:** On a `2 × 5` pen (`10` squares), the cart rolls up and drops `10` crates neatly inside while the **11th crate bumps gently outside the rail** (*"Ten fit; one crate sits in the lane!"*) — never locking or erasing the pen so the player can lift a corner peg and reshape to `3 × 4`.
  - *What Option B loses:* Keeping the mill yard capped at `1..5` means `1 × 6` and `2 × 6` cannot be built inside the mill yard itself; they live explicitly on the separate larger garden-plot page so the mill's 5-space ruler is never silently stretched.

## 3. Variation check and evidence boundary

- **Player A (demo + minimal reading, hard decision):** Taps **Show me** (separate **10-rail** example comparing `1 × 4` = `4` crates vs. `2 × 3` = `6` crates, showing rail gaps vs. corner posts; player's 14-rail pen stays untouched, dismissible anytime), keeps visual tiles + spoken read-back on, and immediately enables the **Completeness log** (finding all 14-rail rectangles and grouping rotations). Mid-attempt, Player A switches to the **11-crate cart test** while keeping their `2 × 5` pen intact (Undo & Exit active).
- **Player B (fluent explainer, challenges obvious answer):** Skips demo, builds `3 × 4` (`12` crates) right away, then tests whether `5 × 2` counts as a "third" rectangle in the completeness log (sees it snap onto `2 × 5` as a 90° rotation) and moves to the larger garden page to compare a `3 × 4` corner rectangle (`7` exposed rails) against a notched 12-plot L-shape (`8` exposed rails).
- **Evidence boundary:** Building with the unit-square overlay and **Show me** is **supported performance** (no mastery claim). A **lucky result** could conceal picking `3 × 4` first without realizing `2 × 5` also uses `14` rails. **Independent evidence** appears when a player constructs a counterexample (`2 × 5` vs. `3 × 4`), excludes rotations in the completeness table, or draws a `3 × 4` least-border garden plot on a fresh return without tiling hints; **transfer is disproved** if on the fresh 12-plot garden return they claim `2 × 6` and `3 × 4` need the same fence "because both have 12 squares."

## 4. Marble `96a7933` curriculum audit

| Topic ID | Strand / Act (`49 §8`) | Direct hard prerequisites (`dependencies.json`) | Verdict |
|---|---|---|---|
| `mt_wE7-Gs9ENL` **Measuring Perimeters** | M5 · Act II | `mt_6oxQPNLHNv` (*Calculating with measurements*, **scoped practice** in `curriculum/topic-coverage.csv:755` — **bridged inline** as well by explicitly summing the 4 side rail lengths `W + H + W + H = 14` alongside the counted rail gaps). Soft: `mt_sBcRdUfAzV` (*2-D shapes*). *Deeper ancestors deferred.* | **Narrowed strong fit.** Covers perimeter of integer-sided rectangles and corner-wall exposed boundaries on grids; excludes arbitrary curved/decimal polygons. |
| `mt_Jvvh5P06NV` **Area by Tiling** | M5 · Act II | `mt_y1n0Zwhoca` (*Area age 8+*, **authored task** in `curriculum/topic-coverage.csv:750` — **bridged inline** as well by placing unit crates one-by-one into every interior square first, then showing the rows × columns product `W × H`). *Deeper ancestors deferred.* | **Narrowed strong fit.** Connects unit-square crate tiling directly to `W × H` and separates area from perimeter; excludes non-rectangular fractional areas. |

## 5. Candidate slices (Spec 666 §2 & Spec 620 split)

### Slice 1 (Recommended first build) — Miller’s 14-rail loading pen (`mill`, `#mill`)
```text
Five tests (partial teaching claim under Spec 666:32-51 — Test 5 deferred pending owner save decision):
1 need: tomorrow's cart brings 11 crates; the miller has 14 rails and needs a rectangular pen that fits them all
2 handle: place corner pegs on the new 6x6 peg yard grid (bounding 1..5 gaps per side), count rail gaps vs posts, tile crates, roll the cart to test harmless overflow, or log all distinct 14-rail rectangles up to rotation
3 demonstration: separate 10-rail worked example (1x4 = 4 vs 2x3 = 6 crates, highlighting rail gaps vs corner posts); player's 14-rail pen stays untouched
4 different use: Slice 2 on the larger garden grid (12 plots minimizing border, comparing 2x6 vs 3x4 and corner-wall notched layouts without stretching the mill ruler)
5 lasts: DEFERRED (partial claim under Spec 666:32-51) — existing round.bridge (mill-core.mjs:12-18) stays untouched and cannot prove a lasting pen change after sleep; proposed saved pen blueprint on the mill fence needs a separate owner save decision
```
- **Split & access:** Pure `dist/world/pen-core.mjs` (`penMetrics(w, h)`, `canonicalRect(w, h)`, `exposedRails(cells, wallSides)`) + swappable `content/mill-pen.json` (second example: `12` rails for `9` crates → `3 × 3` vs. `2 × 4` vs. `1 × 5`) hosted inside `#mill` (`dist/world/mill.mjs`). Works even if earlier acts/bridges were skipped. Touch >= 44 px, keyboard peg controls, reduced-motion still cart placement, silent visual rail/tile counts + speech, 100% offline. Preserves `crossing()` overlong-board behavior and existing `round.bridge` across older, temporary, and second farms.

### Slice 2 (Follow-up) — Dot’s 12-plot garden border (`farm`, `#garden` extension)
```text
Five tests (partial teaching claim under Spec 666:32-51 — Test 5 deferred pending owner save decision):
1 need: Dot needs 12 garden plots with the shortest fence border, then prices exposed rails along a two-sided corner wall
2 handle: lay 12 unit plots on a separate 1..12 garden grid (never stretching the mill's 5-space ruler), compare 1x12 (26), 2x6 (16), and 3x4 (14), toggle the corner wall, and compare a 3x4 rectangle (7 exposed rails) against a notched 12-plot L-shape (8 exposed rails)
3 demonstration: separate 6-plot garden example comparing 1x6 (14 rails) vs 2x3 (10 rails); player's 12-plot grid stays untouched
4 different use: independent return to Slice 1's 14-rail mill pen (or a fresh 16-plot / 18-rail yard problem without tiling hints)
5 lasts: DEFERRED (partial claim under Spec 666:32-51) — held until host layout and optional pinned garden-border card receive owner approval
```
- Held behind Slice 1 so the mill's 5-space ruler and Garden Book's bird table stay cleanly decoupled.

**Flags for Codex:** (1) Confirm keeping Slice 1 save-free (preserving `round.bridge` unchanged); (2) Confirm hosting Slice 2 on a dedicated larger plot grid rather than widening `mill-core.mjs`'s `1..5` span contract.
