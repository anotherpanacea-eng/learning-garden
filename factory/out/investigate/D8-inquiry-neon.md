# D8 · Dot’s watch begins again

Fleet custody [#2031](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2031) · Order `INVESTIGATE-D8-inquiry` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, revised after independent Opus 5.5 critique and Codex Astra 6.3 verification.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `origin/main` `e369ed7765f78856ec2e188baf0de0795df2e47e`. Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. Fictional seasonal weeks are **never** forecasts or real wildlife records, and sightings are **never** summed as distinct birds (`docs/specs/635-dots-garden-book.md:20`). No implementation, save migration, new room, or deployment.

## 1. Playable today, giveaways replaced, and I2 contrast

### Playable today (`e369ed77`)
- **Garden Book (`farm`):** `dist/world/garden-core.mjs` exports `plans = ['morning', 'tea', 'both', 'all']` (L10; `times` is private at L11), `sighting` (L14–18), and `busiest` (L20–29). `dist/world/content/garden-book.json` holds four 7-day × 3-shift weeks (`[Morning, Noon, Teatime]`, `0..5` or `null`, one lost Morning note per season). `dist/world/garden-book.mjs` opens `#garden` (`index.html:419–467`) from Farm or Page 1 (`first-page.mjs:265`), with **Offer my plan** (`L158–166`) saving `round.story.garden` (validated in `first-page-core.mjs:16` and `loft-core.mjs:6`; `loft.mjs:380` looks up `plans.indexOf`, and `635-dots-garden-book.md:26` documents Dot’s folded paper bird).
- **Old marsh (`marsh`):** `valley.json:111–120` identifies Old marsh; `index.html:330–331` and `valley.mjs:172, 180` wire `#reed-open` (`reed.mjs:312–313` writes `{morning, later}` waterline marks to `round.marsh`, NOT bird counts; `reed.mjs:439` imports `marsh-scene.mjs`) and `#heron-open`. `dist/act-five-content.mjs:24–31, 114, 168` models unscored player-authored limits, and `dist/field-notebook-core.mjs:19–28` (`#living/notebook`) checks `mixed-days`.
- **Closest existing experiment (`factory/out/investigate/I2-kinds-of-play.md:39–48`):** Tallies Spring mornings into fixed `Empty` vs. `Birds`. D8 lets the player choose what to measure (peak vs. occupancy vs. `>=2`/`>=3` per check or per day), compare unequal denominators & matched days, bound lost notes, test predictions on a new season, and run a silent follow-up inquiry.
- **Giveaway replaced:** `garden-book.mjs:100–114` (`update()`) highlights **all** tied maxima (`busiest` + `aria-label`, L108–110) and writes `#garden-best` (L112–114), while `#garden-find` (L176–179) jumps straight to the first maximum. In D8’s inquiry mode, **both** the `busiest` highlight and `#garden-best` stay suppressed until the player builds counters/bars and reveals their comparison.

## 2. Verified seasonal math from `garden-book.json`

Symbols (`635:19`): **`0`** = observed empty rail, **`—`** = unplanned/skipped shift, **`◩`** = planned check whose note was lost (`null`). **Unjustified conclusions to reject:** summing sightings across shifts as distinct birds (a sparrow may return twice), or treating one fictional week as a real wildlife forecast.

### Season 1 — Spring (`garden-book.json:2–6`; lost: **Wed AM**)
`Mon:[0,1,4]  Tue:[1,2,2]  Wed:[◩,4,1]  Thu:[2,0,2]  Fri:[1,3,4]  Sat:[1,5,0]  Sun:[2,3,2]`
- **Single shifts:** Morning (`n=6`): max **2**, `>=1`: **5/6** (83.3%), `>=2`: **2/6** (33.3%), `>=3`: **0/6**. Noon (`n=7`): max **5** (Sat), `>=1`: **6/7** (85.7%), `>=2`: **5/7** (71.4%), `>=3`: **4/7** (57.1%). Teatime (`n=7`): max **4**, `>=1`: **6/7**, `>=2`: **5/7**, `>=3`: **2/7**.
- **6 matched days (excl. Wed):** Morning `>=1`: **5/6**, `>=2`: **2/6**; Noon `>=1`: **5/6**, `>=2`: **4/6**; Teatime `>=1`: **5/6**, `>=2`: **5/6** (Teatime beats Noon on matched days).
- **Lost Wed AM (`0` vs. `5`) bounds:** Morning `>=1` ∈ `[5/7, 6/7]` (ties `6/7` if `>=1`, never wins); `>=2` ∈ `[2/7, 3/7]` (never catches `5/7`); peak ties Noon (`5`) only if `5`.
- **Two-shift plans:** `Noon+Tea` (`n=14`): peak **5** (ties `AM+Noon`), `>=1`: **12/14**, `>=2`: **10/14** (days `>=2`: **7/7**); `AM+Noon` (`n=13`): peak **5**, `>=1`: **11/13** (`[11/14,12/14]`), `>=2`: **7/13** (days `>=2`: **6/7**); `AM+Tea` (`n=13`): peak **4**, `>=1`: **11/13**, `>=2`: **7/13** (days `>=2`: **5/7**).

### Season 2 — Autumn (`garden-book.json:12–16`; lost: **Tue AM**) + Summer two-shift check (`:7–11`; lost: **Fri AM**)
`Autumn: Mon:[0,1,3]  Tue:[◩,5,2]  Wed:[2,4,1]  Thu:[1,3,2]  Fri:[2,1,1]  Sat:[1,0,3]  Sun:[0,3,4]`
- **Autumn single shifts (threshold flips advice):** Peak → **Noon (5)** > Teatime (4) > Morning (2); `>=1` → **Teatime (7/7)** > Noon (6/7) > Morning (4/6); `>=2` → **Teatime (5/7)** > Noon (4/7) > Morning (2/6); `>=3` → flips back to **Noon (4/7)** > Teatime (3/7) > Morning (0/6). On **6 matched days (excl. Tue)**, Noon’s peak drops to `4` (tying Teatime), while Teatime keeps `>=1` (`6/6` vs. `5/6`) and `>=2` (`4/6` vs. `3/6`). **Lost Tue AM proof:** Morning `>=1` ∈ `[4/7, 5/7]` and `>=2` ∈ `[2/7, 3/7]` — **provably cannot tie or reverse** Teatime (`7/7`, `5/7`) or Noon (`6/7`, `4/7`) even at `5`.
- **Two-shift trade-offs (Autumn & Summer):** In Autumn, `Noon+Tea` ties `AM+Noon` on peak (**5**) and leads per-check `>=1` (**13/14**) & `>=2` (**9/14**), while `AM+Tea` (`both`) leads **days with `>=2`** (**7/7** vs. `Noon+Tea`’s **6/7**). In **Summer**, `Noon+Tea` ties `AM+Tea` on peak (**5**) and leads `>=1` (**12/14**), whereas **`AM+Noon`** leads per-check `>=2` (**10/13 = 76.9%** vs. `Noon+Tea`’s `10/14 = 71.4%`; matched `9/12` vs. `8/12`) and days `>=2` (**7/7** vs. **6/7**), with lost Fri AM deciding whether `AM+Noon` wins (`11/14` if `>=2`) or ties (`10/14` if `<=1`).

## 3. Two competing designs, variation check, and silent follow-up

- **Option A — Guided Seasonal Report Card (discarded):** Walks players through Spring peak, Spring `>=1`, then Autumn in fixed order. *Gains:* simple flow. *Loses:* removes question-formulation and threshold reversal.
- **Option B — Neighbour-Led Garden Inquiry Table (recommended; advance Slice 1 first, hold Slice 2):** Cut UI bloat: show **movable counters and synced discrete bars together** (no toggle; dropping one counter per observed cell builds bar height, while `◩` leaves an explicit striped gap and stays out of the observed denominator), use **the two neighbours as the question picker** (*Crowd-seeker: Peak / ≥3* vs. *Steady-watcher: Any bird ≥1 / ≥2 per check or per day*), replace the 0–5 slider with **two extreme buttons (*What if Dot saw 0?* / *What if Dot saw 5?*)**, and keep **Matched days only** as one reversible toggle.
  - **Honest `Offer my plan` boundary (`garden-core.mjs:10`):** Because `story.garden` persists only `'morning'|'tea'|'both'|'all'` (where `'both'` = `AM+Tea`), Slice 1 restricts **Offer my plan** cleanly to those 4 existing codes (never saving a plan the child argued against into `loft.mjs:380`), while keeping `AM+Noon`/`Noon+Tea` strictly inside the ephemeral two-shift comparison table unless owner later extends `plans`.
  - **What Option B loses:** Two-shift `Noon+Tea` / `AM+Noon` comparisons cannot yet persist to Dot’s folded paper bird without a separate save decision.

**Variation check (two walks of the same Spring opening — zero levels, zero warm-up):**
- **Player A (demo + minimal reading, hard decision):** Taps **Try it with Dot** (separate 5-day morning toy clip `[0, 2, ◩, 1, 2]` contrasting `0`, `—`, and `◩` and showing why `3/4` observed beats `3/5` before filling `◩`; live week untouched, dismissible anytime), enables spoken read-back, picks **Steady-watcher** (`>=2` per check vs. per day), and jumps to **Summer `AM+Noon` (10/13) vs. `Noon+Tea` (10/14)** with the **0 / 5** bounder. Mid-attempt, Player A toggles **Matched days only** (`9/12` vs. `8/12`) without losing counters or prediction (Undo/Exit active).
- **Player B (fluent explainer, challenges the obvious):** Skips demo, starts in Spring (`Noon+Tea` leads `>=2` at `10/14`), predicts `Noon+Tea` will beat every two-shift rival in **Summer** too, reveals Summer to see **`AM+Noon` (`10/13 = 76.9%`, `7/7` days)** overtake `Noon+Tea` (`10/14 = 71.4%`, `6/7` days), then simplifies mid-attempt to single shifts in Autumn to test the `>=1 → >=3` flip while keeping their silent note intact.
- **Worked silent player-authored follow-up (never recorded or scored):** Player picks a one-sentence follow-up in Autumn: *"Check Tue Morning first so `AM` has 7 matched days, testing `>=2`."* Result shown silently: even if Tue AM = 5, AM reaches only `3/7` (still below Teatime `5/7`). Stated limit: *"One autumn week in Willowbank cannot forecast next year’s birds or count individual sparrows."*
- **Evidence boundary (no mastery claim):** Counters/bars with Dot’s demo are **supported performance**. A **lucky result** can conceal picking `Noon+Tea` in Spring (where every measure agrees) without noticing unequal denominators. **Independent evidence** shows when a player flags `n=6` vs. `n=7` or checks `0/5` bounds before revealing Week 2; **transfer is disproved** if they call `2/3` and `2/4` "tied because both have 2" on a fresh return.

## 4. Marble `96a7933` curriculum audit

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt_7VrR1GzhrN` Drawing conclusions from evidence | S1-V / S1-VI | `mt_7IFpDVNsmt` (*Classifying living things* — actually recording/presenting data; Library scoped practice, bridged inline via synced counters→bars), `mt_qgb76wHN2X` (*Fair testing*; Library scoped practice, bridged inline via matched-day toggle). Soft: `mt_6eTZUwKQZr`, `mt_lIs10UMkPG` (optional). *Deeper: 4/7 transitive hard ancestors unmapped (`mt_nUnowllzaN`, `mt_Wa44s-f8Ws`, `mt_vJO5Bxk4z-`, `mt_XirhnAB6Ye`), deferred.* | **Narrowed strong fit.** Covers data-supported conclusions, stated limits, bounded season predictions, and follow-up plans; excludes graded reports and physical fieldwork. |
| `mt_H6LlpWgEYS` Reading and Comparing Bar Graphs | M6-V / M6-VI | `mt_ChjMU2GDJa` (*Bar graphs*, unmapped — discrete bars bridged inline from counters; continuous time graphs deferred). *Deeper: 7/10 transitive hard ancestors unmapped, deferred.* | **Narrow/reject full fit (upstream defect).** Description names bar-graph comparison, but all 3 evidence bullets & assessmentPrompt test **time-series line graphs**. Never claim line-graph trends; narrow at most to discrete bar comparison. |

Placement (Spec 49 §8): **S1-V / S1-VI** & **M6-V / M6-VI**, Acts V → VI (`farm` → `marsh`).

## 5. Candidate slices (advance Slice 1 first; hold Slice 2)

### Slice 1 (Recommended first build) — Dot’s neighbour-led Garden inquiry (`farm`, `#garden`)
```text
Five tests:
1 need: two neighbours want different things from Dot's watch (tallest crowd vs reliably occupied visits)
2 handle: pick a neighbour's question (peak/>=1/>=2/>=3, per check or per day), build synced counters->bars, toggle matched days, test 0 vs 5 lost-note extremes, predict and reveal another season, run one silent follow-up sentence
3 demonstration: separate 5-day toy clip [0,2,lost,1,2] contrasting 0/skipped/lost and 3/4 vs 3/5, player's week untouched
4 different use: Slice 2 at Old marsh (alternating one-shift lookout, >=2 birds, valuing the missing check before Week 2 reveal)
5 lasts: honest reuse of round.story.garden ('morning'|'tea'|'both'|'all', first-page-core.mjs:16, folded bird per spec 635:26) restricted to those 4 offerable codes (leaving AM+Noon/Noon+Tea inquiry-only unless plans expands later)
```
- **Split & access:** Hosted in `dist/world/garden-book.mjs`, pure `dist/world/garden-inquiry-core.mjs` (`summarisePlan` handling both per-check and per-day counts, `lostExtremes`), swappable `garden-book.json` (second example: Summer `AM+Noon` vs. `Noon+Tea`). Works from first morning (`635:11`); fresh unprefilled return. Help dismissible, Undo/Exit active, ≥44 px touch, keyboard, reduced motion, silent visual counters/bars + speech, 100% offline. **Farms:** older farms default to `'morning'` (`garden-book.mjs:206`); temporary farms (`farms.temporary`) play in memory with no reload promise; second farms isolate `story.garden` via `loadRound`.

### Slice 2 (Hold for host & alternating-shift design) — Marsh keeper’s one-shift lookout (`marsh`)
- **Premise fix:** Because the marsh keeper staffs **one** shift/day, permitted Week 1 observations **alternate** across 7 days (Mon/Wed/Fri/Sun Dawn `[2, 3, ◩, 1]` → `2/3` `>=2` with Fri lost; Tue/Thu/Sat Dusk `[2, 1, 2]` → `2/3` `>=2`; clearly distinct from Garden Book and real wildlife). Player commits a plan **before** revealing permitted Week 2 (Dawn `[3, 2, 2, 1]` = `3/4`; Dusk `[1, 2, 1]` = `1/3`), identifies **Fri Dawn** as the most valuable missing note, and if Fri Dawn arrives (`3`), watches the keeper revise Week 1 Dawn to `3/4` vs. Dusk `2/3`.
- **Hold reason:** No `#marsh-watch` dialog or launcher exists in `dist/` today (`index.html:330–331`, `valley.mjs:172, 180`), and `round.marsh` stores waterline marks only (`reed.mjs:312–313`) — proposed lasting reaction (a pinned marsh tally card beside the heron) and dialog host need owner sign-off.

## 6. Post-D8 whole-game consequential-decision revisit (`README.md` L11)

| Opening moment (`origin/main`) | First consequential choice today | Proposed playable alternative (two defensible plans + consequence + reversal) |
|---|---|---|
| **Opening farm (`valley.json:156–189`)** | None — paper colour is cosmetic; `candle`/`trim` support tap or drag (`L163, 177`) with one predetermined outcome. | Keep quick story path; offer an optional two-route morning errand (patch barn first vs. fetch petals first when carrying a limited basket) with visible order consequence and Undo. |
| **First repair — Barn (`valley.json:5–15`, `core.mjs:216–232`)** | None — exact recipe (`2 petals, 1 acorn`, `1/2` jug) has one unique mix; paint colour is cosmetic. | Pair with **D1’s shared-trip split** (`2+2` balanced vs. constrained `3+1` trays) where overflow is discovered before serving and trays stay reversible. |
| **First show — Story Loft (`loft.mjs:143–262`)** | Minimal on visit 1 — cue order changes playback (`L195–207`), but `magpie` is hidden (`L245`) so splash outcome stays fixed, and after Page 1 **Offer this idea** (`L246, 255`) accepts an untouched default. | Surface two distinct gag outcomes on visit 1 (without waiting for return) so reordering cues visibly changes the show before offering. |

**Portfolio priority recommendation:** Try **D1 (Ember’s balcony split)** first (strongest immediate two-plan trade-off with reversible trays in an active café/Loft scene), followed by **D6 Slice 1 (`farm` clockwork winders)** and **D5 Slice 1 (`saules` washing-line harbour chart)** (both drop directly into live hosts with clean math and zero new saves), then **D4 Slice 2 (`saules` quay note)**, **D7 Slice 1 (Gazette pinboard)**, and **D8 Slice 1 (`farm` Garden inquiry)** (ranked after D5/D6 only because full two-shift persistence awaits a `story.garden` plans decision).

**Flags for Codex:** (1) Confirm restricting `Offer my plan` in D8 Slice 1 to the 4 existing `story.garden` codes (or expanding `plans` later); (2) Confirm holding D8 Slice 2 until host/launcher and marsh reaction are chosen; (3) Confirm flagging `mt_H6LlpWgEYS`’s upstream bar-vs-line mismatch.
