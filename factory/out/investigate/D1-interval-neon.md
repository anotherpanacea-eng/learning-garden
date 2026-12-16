# D1 · Ember’s eight-seat encore

Fleet custody [#2059](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2059) · Order `INVESTIGATE-D1-interval` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `main` `ba15a6ecfd434dea1dccc2b5facea5764021a50e` (cited files verified live). Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. No implementation, save migration, new room, or deployment. Preserves existing Spec 673 (`Drinks` late ducks) and Spec 674 (`Tickets` baker's change) exercises untouched.

## 1. Whole-game consequential-decision audit (`README.md` L11)

Before recommending a build, inspecting the first three opening beats on `main` (`ba15a6ec`):

| Opening beat (`ba15a6ec`) | First consequential decision today | Proposed playable alternative (two defensible plans + consequence + reversal) |
|---|---|---|
| **Opening farm (`dist/world/content/valley.json:156–189`)** | None — paper colour is cosmetic; `candle` and `trim` each converge on one predetermined craft result. | Keep the quick story path; offer an optional two-stop morning order (patch the barn first vs. gather petals first under a carried-item limit) with visible detour feedback and Undo. |
| **First repair — Barn (`dist/world/core.mjs:216–232`, `cauldron-core.mjs:73–84,139–148`, `cauldron.mjs:678,973–979`)** | Partial — the player can already switch repair requests (`#select-request`) and gets materially different outcomes for insufficient vs. excessive mixtures (excess refunds to the bag), while the barn recipe itself (`2 petals, 1 acorn, 1/2 jug`) has one unique valid mix and paint colour is cosmetic. | Keep the comforting single-recipe path; add an optional in-scene repair choice (picking between two valid reinforcement mixes — e.g., thicker pitch vs. braced shingles with distinct water/ingredient trade-offs inside the barn repair dialog itself) alongside **D1’s balcony split** (`2+2` vs. constrained `3+1` trays). |
| **First show — Story Loft (`dist/world/loft.mjs:143–260`)** | Narrow on visit 1 — cue order changes caption playback (`L195–207`), but `magpie` is hidden until a saved return (`L245`), and **Offer this idea** (`L246, 255`) accepts the untouched default strip. | Let D1’s eight-seat encore sit beside the existing `Drinks` counter so visit-1 Loft players immediately face a genuine two-plan dilemma while keeping **Celebrate** and exit open throughout. |

### Playable today vs. proposed
- **Playable today (`ba15a6ec`):**
  - `dist/world/birthday-core.mjs:1–20` defines `capacity = 500`, `portion = {cloud: 100, star: 150}`, `adjust(tray, kind, delta)` (`50 mL` steps returning `null` when out of `[0, 500]` rather than silently clamping), `addBatch(tray)`, and `checkTray(tray, guests)`.
  - `dist/world/loft-core.mjs:13–38` implements Spec 673 (`lateGuests = 2`, `lateDemo`, `lateReply` — performers Dot, Mira, Pip, and the magpie are never counted) and lines 40–73 implement Spec 674 (`bun = {price: 6, paid: 10}`).
  - `dist/world/loft.mjs:78–113` hosts the `Drinks` counter (`4` cups + `#loft-card` / `#loft-late` for the late pair); `dist/world/orchard-core.mjs` handles coin offers (`offer(item, coins)`).
- **Closest existing experiment (`Spec 673`, `loft-core.mjs:16–38`):** Has one unique target (`100 mL` cloud + `150 mL` star for `2` late ducks). **Giveaway replaced:** `#loft-batch` + `#loft-serve` (`loft.mjs:103–104, 480–486`) let a player solve the late pair in two routine taps (`Add one batch`, then `Set out the tray`) without choosing between rival plans. D1 replaces single-target batching with two balconies, reversible seating pairs, independent per-jar capacities, and an interpretable overflow before serving.
- **Proposed:** Pure `dist/world/encore-core.mjs` + swappable `dist/world/content/encore.json` mounted as an optional side job inside `Drinks` (`#loft`, `cafe`) — zero new rooms and zero save-schema changes.

## 2. Exact balcony & refill math (proofs and tables)

Eight **audience guests** (4 pairs; performers Dot, Mira, Pip, and the magpie are **never** counted) sit across two balconies (Downstairs and Upstairs). Each balcony gets one tray holding **two separate 500 mL jars** (one reserved for cloud-water, one reserved for star-water). Whole batches serve 2 guests at `100 mL` cloud + `150 mL` star (`birthday-core.mjs:2–3`).

### Why `500 + 500 = 1,000 mL` total capacity alone cannot settle the problem
All four batches require `400 mL` cloud + `600 mL` star = `1,000 mL` total liquid. A single tray holds `500 mL + 500 mL = 1,000 mL` combined capacity, **yet putting all four pairs on one tray (`0+4` or `4+0`) spills!** Because cloud and star must stay in separate `500 mL` jars, 4 batches demand `4 × 150 = 600 mL` of star-water (`600 > 500`, overflowing the star jar by `100 mL` while `100 mL` of space sits unused in the cloud jar). Individual jar bounds (`<= 500 mL` per ingredient) and total stock must be checked separately.

### Complete enumeration of ordered splits `(Downstairs pairs, Upstairs pairs)`

| Split `(D, U)` | Downstairs cloud / star (mL) | Upstairs cloud / star (mL) | Status | Peak trip volume | Total liquid |
|---|---|---|---|---|---|
| `(0, 4)` | `0 / 0` | `400 / 600` | **Spills** (upstairs star `600 > 500`) | — | `1,000 mL` |
| `(1, 3)` | `100 / 150` (`250 mL`) | `300 / 450` (`750 mL`) | **Feasible** | **`750 mL` (`0.75 L`)** | `1,000 mL` |
| `(2, 2)` | `200 / 300` (`500 mL`) | `200 / 300` (`500 mL`) | **Feasible (minimax peak)** | **`500 mL` (`0.5 L`)** | `1,000 mL` |
| `(3, 1)` | `300 / 450` (`750 mL`) | `100 / 150` (`250 mL`) | **Feasible (forced by level-entrance rule)** | **`750 mL` (`0.75 L`)** | `1,000 mL` |
| `(4, 0)` | `400 / 600` | `0 / 0` | **Spills** (downstairs star `600 > 500`) | — | `1,000 mL` |

- **Conservation & minimax bound:** Every feasible plan pours the exact same total liquid (`400 mL` cloud + `600 mL` star = `1,000 mL = 1.0 L`). Minimizing peak trip volume saves **0 mL** of liquid; since two trips sum to `1,000 mL`, at least one trip must carry `>= 500 mL`, which `(2, 2)` achieves uniquely.
- **Constraint shift:** When 3 pairs need the level downstairs entrance and 1 pair must wave the flag upstairs, `(2, 2)` breaks and `(3, 1)` becomes the unique valid plan — repaired directly by moving **one guest pair** and **one batch** (`100 mL` cloud, `150 mL` star) from upstairs to downstairs while preserving both trays.
- **Inverted stock & refill return:** Kitchen stock across both trays is `400 mL` cloud + `550 mL` star (short by `50 mL` star-water; cloud stock is exact). Two shop refills exist:
  - **50 mL scoop (`4¢`):** `0 mL` (`0 L`) leftover; spends `4¢`.
  - **250 mL flask (`3¢`):** `200 mL` (`0.2 L`) leftover stored in the pantry (outside the serving jars); spends `3¢`.
  - With **`4¢` budget**, both choices are defensible depending on whether the player minimizes cost (`3¢` flask) or minimizes waste (`4¢` scoop). With **`3¢` budget**, only the `250 mL` flask works — the zero-leftover goal **cannot be met**, and the player names which promise to Ember cannot be kept.

## 3. Two competing designs, hand-playable first minute, and variation check

- **Option A — Sequential Stage Wizard (discarded):** Walks players through `0+4` overflow, then `2+2`, then `3+1`, then refills in fixed order. *Gains:* linear script. *Loses:* violates immediate agency and turns a genuine dilemma into a tutorial.
- **Option B — Live Two-Balcony Encore Bench (recommended):** Both balcony trays, four movable guest-pair tokens, and two independent reversible switches sit live on arrival:
  1. **Seating constraint toggle:** *Open seating* vs. *3 pairs downstairs (level entrance) + 1 upstairs (flag)*.
  2. **Stock & budget toggle:** *Full pantry* vs. *50 mL star short (`4¢` or `3¢` budget)* + unit readout (`mL` / `L`).
  - *What Option B loses:* Slightly denser layout inside `#loft` `Drinks` tab, mitigated by keeping it behind one optional side-job button (`Encore for 8`) leaving the existing 4-cup / 2-late-duck view untouched.

### Complete hand-playable first minute (including zero-reading & ticket-only routes)
1. **Entry (including skipped-birthday / ticket-only entry):** Player opens Story Loft (`cafe`) → `Drinks` → **Encore for 8** (accessible even if Ember’s birthday was never visited; Ember’s folded card hangs on the counter with visual cup icons and `50 mL` scoop dots so zero reading is required, with optional spoken read-aloud). **Celebrate** and **Close** remain open at every step.
2. **Before mistaken pour & explicit liquid recovery:** Pip drags all 4 guest pairs onto Downstairs (`4, 0`) and pours 4 batches. Downstairs shows `400/500 mL` cloud and `500/500 mL` star **plus a `+100 mL` catch-saucer spill** (`600 mL` needed vs. `500 mL` jar); Upstairs shows `0 mL` cloud / `0 mL` star. Ember refuses to lift a spilling tray without silently fixing it. To recover, the player taps **Empty saucer & rebalance** (or scoops liquid back with `-50 mL` / **Move 1 batch upstairs**): first returning the `+100 mL` spilled star-water to the pantry pitcher, moving the desired guest pairs and batches from Downstairs to Upstairs (e.g., moving 2 pairs + `200 mL` cloud and `200 mL` star leaves Downstairs `200/300` and Upstairs `200/200`), and then drawing the final **`+100 mL` star-water top-up** from the pantry pitcher into Upstairs so both jars match their balcony headcount with `0 mL` spill (for `(1, 3)`, moving 3 pairs + `300 mL` cloud / `350 mL` star plus the `+100 mL` pantry top-up gives Downstairs `100/150` and Upstairs `300/450`).
3. **Player moves & two rival effective plans:** Moving 2 pairs + 2 batches yields **`(2, 2)`** (Downstairs `200 / 300 mL`, Upstairs `200 / 300 mL`; peak `500 mL` — lightest single carry). Moving 3 pairs + 3 batches yields **`(1, 3)`** (Downstairs `100 / 150 mL`, Upstairs `300 / 450 mL`; peak `750 mL` — satisfies an optional **Upstairs balcony view** preference keeping the downstairs corridor uncluttered for ushers!). Prompt asks for **one justification** matching the chosen goal (pictorial or short card: *Lightest trip (500 mL)* vs. *Upstairs view / corridor clear* vs. *Fits downstairs level-entrance rule*).
4. **Mid-visit constraint change:** Tapping the usher’s **Level entrance** card preserves both trays and highlights why `(2, 2)` leaves one downstairs pair waiting; moving one pair + one batch converts `(2, 2)` → `(3, 1)` cleanly.

### Variation check (two walks, zero levels)
- **Player A (demo + minimal reading, hard decision):** Opens **Show me** (separate 6-guest / 3-pair tea example comparing `0+3` vs. `1+2` on a `350 mL` jar; player’s 8-guest trays stay byte-identical; dismissible anytime), keeps visual icons + speech on, and immediately turns on **3¢ stock shortage**. First choice: pick scoop (`4¢`, blocked by budget) vs. flask (`3¢`, `0.2 L` pantry jar). Mid-attempt, Player A flips budget to `4¢` to compare both defensible refills without losing tray pours (Undo & Exit active).
- **Player B (fluent explainer, challenges obvious answer):** Skips demo, verifies `(2, 2)` minimizes peak load to `0.5 L` without saving total liquid, then activates **Level entrance** mid-attempt to test whether `0.5 L` peak is still attainable (proves impossible because `3` downstairs pairs already require `750 mL`).
- **Evidence boundary:** Rehearsing with **Show me** is **supported performance** (no mastery claim). A **lucky result** could conceal picking `(2, 2)` by symmetry without checking individual jar caps (`600 > 500`). **Independent evidence** shows when a player predicts why `(4, 0)` spills *before* pouring or justifies the `3¢` flask vs. `4¢` scoop trade-off on a fresh return; **transfer is disproved** if on a fresh market supply-splitting return (splitting 4 flour-and-honey orders across two wheelbarrows with separate dry/honey bin limits) the player checks only combined weight and ignores the overflowing bin.

## 4. Marble `96a7933` curriculum audit

| Topic ID | Strand / Act (`49 §8`) | Direct hard prerequisites (`dependencies.json`) | Verdict |
|---|---|---|---|
| `mt_4lp_b5Pzik` **Capacity and volume** | M5 · Act II | `mt_zkFbMLpu3U` (*Comparing Capacity*, unmapped — **bridged inline** by visually filling and comparing two identical `500 mL` jars side by side before reading mL/L labels). *Deeper ancestors deferred.* | **Narrowed fit.** Covers non-standard (`50 mL` scoop) and standard (`mL` / `L`) volume measurement, jar capacity limits, and comparing trip volumes; excludes irregular-container displacement or full metric conversion fluency. |
| `mt_RXnyhCRYXA` **Multi-step problems: choosing operations** | M2 · Act II–III | `mt_p-nbe0w_lf` (*Division with remainders*, **explanation** in `curriculum/topic-coverage.csv:827`, still insufficient for independent multi-op mastery) and `mt_WsM4EmdOLe` (*Division with remainders age 10+*, unmapped — explicitly requires formal long division). Soft: `mt_jHgRQ4hR0g`. | **Reject full claim.** Both direct hard prerequisites target multi-step four-operation division with remainders (`mt_WsM4EmdOLe` requiring long division), which D1 does not teach. Do not claim `mt_RXnyhCRYXA` from D1; narrow future math proposals to M5 capacity/volume + M3 unit-rate batching. |

## 5. Candidate slices (Spec 666 §2 & Spec 620 split)

### Slice 1 (Recommended first build) — Two-balcony encore bench (`cafe`, `#loft` `Drinks`)
```text
Five tests (partial teaching claim under Spec 666:32-51 — Test 5 deferred pending owner save decision):
1 need: eight encore guests split across two balconies with 500 mL per-ingredient jars; Pip's 4-pair tray spills star-water (+100 mL saucer)
2 handle: move 4 guest pairs between balconies, empty spill & redistribute 50 mL scoops per jar, toggle level-entrance or upstairs-view constraint or stock shortage (3c/4c), undo or dismiss help anytime
3 demonstration: separate 6-guest / 350 mL jar worked example showing why 0+3 spills while 1+2 fits; player's trays stay untouched
4 different use: independent market supply split (4 market orders each needing 100 g dry flour + 150 g honey jars across two wheelbarrows each capped at 500 g dry / 500 g honey slots: 4+0 overflows honey at 600 > 500, 2+2 balances at 500 g peak, 3+1 satisfies a 3-order north-stall constraint; checkable per-bin outcome without repeating coin-change counting)
5 lasts: DEFERRED (partial claim under Spec 666:32-51) — existing round.story.birthday / round.story.show cannot prove a lasting post-sleep encore change; proposed pinned encore card on Drinks counter requires a separate owner save decision
```
- **Split & access:** Pure `dist/world/encore-core.mjs` (`splitStatus(downPairs, upPairs)`, `checkEncoreTrays`, `refillOptions(stock, budget)`) + swappable `content/encore.json` (second example: 6 guests across `350 mL` jars) hosted inside `dist/world/loft.mjs` `Drinks`. Touch >= 44 px, keyboard, reduced-motion still jars, silent visual fill + read-back, 100% offline. Preserves Specs 673 & 674 and existing saves; older, temporary (`farms.temporary`), and second farms play cleanly in memory without inventing new persistence.

**Flags for Codex:** (1) Confirm rejecting `mt_RXnyhCRYXA` on D1 due to its two division-with-remainders hard prerequisites (`mt_p-nbe0w_lf` explanation-only at CSV L827; `mt_WsM4EmdOLe` unmapped formal long division); (2) Confirm keeping Slice 1 save-free (no new `story.encore` key) for the first build.
