# 01 · Dot’s Garden Book (`M6-garden`, 18 topics) — Evidence Audit & Paper Trial (Revised)

- **Target pin:** `learning-garden` `main` `9a0aa5de209cbc25a5e090ffe04ae2a4ea252db3` · Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`
- **Observed source files:** `dist/world/garden-core.mjs`, `dist/world/garden-book.mjs`, `dist/world/content/garden-book.json`, `dist/world/loft.mjs` (`:444-490`), `dist/world/index.html` (`#garden`), `docs/specs/635-dots-garden-book.md`
- **Scope:** Local analysis & proposed `TOPIC-TRIAGE-m6-garden` only. Revised after Codex Astra 6.3 independent review. Observed game behaviour and proposed changes are strictly separated below.

---

## 1. Observed Behaviour in the Running Game (`9a0aa5de`)

### 1.1 Three-state observation model (`garden-core.mjs:13-17`, `garden-book.mjs:104-110`)

| State | Condition in `sighting(week, plan, day, time)` | Cell glyph | Accessible description | Canvas rail state |
| --- | --- | --- | --- | --- |
| `seen` (including `0`) | `times[plan].includes(time)` and `week[day][time] !== null` | `0`..`5` (bounded by Spec 635) | `"N sparrow(s) on the rail"` | Uncovered rail; `0` shows empty rail + Dot’s tappable pencil |
| `skipped` | `!times[plan].includes(time)` | `—` | `"We didn’t plan to look"` | Covered flap (takes precedence over `null` if a lost cell falls in an unscheduled column) |
| `lost` | `times[plan].includes(time)` and `week[day][time] === null` | `◩` | `"Dot’s note is missing"` | Covered flap with torn-corner mark |

### 1.2 Where the game currently does the thinking for the player

1. **Automatic peak highlight and answer printout (`garden-book.mjs:103-113`):** Every time the player opens the book, turns a season, or switches a plan, `update()` immediately runs `const best = busiest(week, plan)`, applies `.busiest` and `aria-label: ". Busiest"` to **every** tied peak cell, prints the maximum and first timestamp into `#garden-best` (`"Mornings · Most at once, 2 sparrows. First seen Thursday morning."`), and computes the before/after comparison (`"Before, mornings gave 2 at most."`). The player never has to scan the table, pick a cell, or commit to a claim before seeing the answer.
2. **One-tap answer finder (`garden-book.mjs:164-167`):** `#garden-find` (`"Find the most sparrows"`) jumps directly to `busiest(week, plan)`.
3. **Silent dropping of lost entries in `busiest()` (`garden-core.mjs:19-28`):** `if (count !== null && (!best || count > best.count))` ignores `null` without flagging uncertainty. Because Spec 635 bounds every rail observation to `0–5` sparrows, a lost note (`◩`) **cannot exceed `5`** (so it could *tie* Spring’s `5` at Saturday noon, not beat it), **but it can beat any lower observed peak** (such as `morning = 2` or `both = 4`) and can change daily totals.
4. **First-occurrence tie selection in `#garden-best` and `#garden-find` (`garden-core.mjs:23`, `garden-book.mjs:112, 164-167`):** While `.busiest` highlights *every* tied maximum cell in the table, strict `>` causes `#garden-best` (`"First seen …"`) and `#garden-find` to select only the first occurrence across **7 of 16** season-by-plan combinations (Spring `morning`, `tea`, `both`; Summer `morning`; Autumn `morning`; Winter `morning`, `all`).
5. **Hardcoded zero and lost locations (`garden-book.mjs:114-115`):** `el('zero')` hardcodes Monday morning, and `el('lost')` searches only column `0` (`week.findIndex(row => row[0] === null)`). Consequently, the `tea` plan has **zero lost entries** in all four seasons, and the legend never points to noon or teatime zeros.
6. **Plan persistence across seasons (`garden-book.mjs:130-135`):** Turning to a new season resets `previous = null` and closes the example, but **preserves the current `plan`**. If a player finishes Spring on `all`, turning directly to Autumn already exposes noon.
7. **Sound-off first-instruction check (`dist/world/index.html` `#garden`, `garden-book.mjs:59-61`):** On open, `#garden-caption`, `#garden-hint`, `#garden-line`, and `#garden-words` are all visible without sound. On `320 px` portrait, `#garden-plans` sits below the canvas (reached via `#garden-jump`), and `#garden-hint` says `"Tap the sparrows to play their notes"` even when muted.
8. **Observed different use (`dist/world/loft.mjs:444-478`):** With `round.story.garden` offered after Page 1, Story Loft reuses `sighting` on a 2-day duck-rehearsal table `[[0,2,6],[null,3,4]]` and asks the player to tap the checks Dot made on day 1, affirming that `0 seen` counts as a check.

---

## 2. Actual Data Evidence Table (`dist/world/content/garden-book.json`, `9a0aa5de`)

Columns per day are `[Morning, Noon, Teatime]`. Observations are bounded `0..5` per Spec 635; `null` = lost note (`◩`).

### 2.1 Raw weekly counts and daily sums

| Season | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Lost note | Highest single visit | Highest known daily total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Spring** | `[0, 1, 4]` (5) | `[1, 2, 2]` (5) | `[null, 4, 1]` (5..10) | `[2, 0, 2]` (4) | `[1, 3, 4]` (8) | `[1, 5, 0]` (6) | `[2, 3, 2]` (7) | Wed AM | **Sat Noon = 5** (Wed AM could tie 5) | Fri = 8 (Wed = 5..10 unknown) |
| **Summer** | `[0, 2, 2]` (4) | `[2, 0, 1]` (3) | `[3, 4, 0]` (7) | `[1, 2, 1]` (4) | `[null, 2, 5]` (7..12) | `[3, 4, 2]` (9) | `[2, 2, 4]` (8) | Fri AM | **Fri Tea = 5** (Fri AM could tie 5) | Sat = 9 (Fri = 7..12 unknown) |
| **Autumn** | `[0, 1, 3]` (4) | `[null, 5, 2]` (7..12) | `[2, 4, 1]` (7) | `[1, 3, 2]` (6) | `[2, 1, 1]` (4) | `[1, 0, 3]` (4) | `[0, 3, 4]` (7) | Tue AM | **Tue Noon = 5** (Tue AM could tie 5) | Tue = 7..12, Wed = 7, Sun = 7 |
| **Winter** | `[0, 1, 2]` (3) | `[1, 2, 1]` (4) | `[0, 0, 1]` (1) | `[1, 1, 3]` (5) | `[1, 3, 2]` (6) | `[null, 2, 0]` (2..7) | `[0, 1, 1]` (2) | Sat AM | **Thu Tea = 3 & Fri Noon = 3** (Sat AM could beat 3, up to 5) | Fri = 6 (Sat = 2..7 unknown) |

### 2.2 How the conclusion changes across the four plans (actual `busiest(week, plan)` outputs)

| Season | `morning` (`[0]`) | `tea` (`[2]`) | `both` (`[0, 2]`) | `all` (`[0, 1, 2]`) | Does noon change the peak? | What can the lost note (`0..5`) still change? |
| --- | --- | --- | --- | --- | --- | --- |
| **Spring** | **2** (tie: Thu AM, Sun AM) · 0: Mon AM · ◩: Wed AM | **4** (tie: Mon Tea, Fri Tea) · 0: **Sat Tea** · ◩: none | **4** (tie: Mon Tea, Fri Tea) · 0: Mon AM, Sat Tea · ◩: Wed AM | **5** (**Sat Noon**) · 0: Mon AM, Thu Noon, Sat Tea · ◩: Wed AM | **Yes** (`4 → 5`; Sat flips from `0` at tea to `5` at noon) | Can beat `2` (`morning`) and `4` (`both`); can **tie** `5` (`all`), not beat it |
| **Summer** | **3** (tie: Wed AM, Sat AM) · 0: Mon AM · ◩: Fri AM | **5** (Fri Tea) · 0: Wed Tea · ◩: none | **5** (Fri Tea) · 0: Mon AM, Wed Tea · ◩: Fri AM | **5** (Fri Tea) · 0: Mon AM, Tue Noon, Wed Tea · ◩: Fri AM | **No** (noon peaks at 4) | Can beat `3` (`morning`); can **tie** `5` (`both`/`all`) and beat Sat’s daily sum (`9`) |
| **Autumn** | **2** (tie: Wed AM, Fri AM) · 0: Mon AM, Sun AM · ◩: Tue AM | **4** (Sun Tea) · 0: none · ◩: none | **4** (Sun Tea) · 0: Mon AM, Sun AM · ◩: Tue AM | **5** (**Tue Noon**) · 0: Mon AM, Sat Noon, Sun AM · ◩: Tue AM | **Yes** (`4 → 5`; Tue was the lost-morning day) | Can beat `2` (`morning`) and `4` (`both`); can **tie** `5` (`all`) |
| **Winter** | **1** (3-way tie: Tue/Thu/Fri AM) · 3 zeros · ◩: Sat AM | **3** (Thu Tea) · 0: Sat Tea · ◩: none | **3** (Thu Tea) · 4 zeros · ◩: Sat AM | **3** (tie: Thu Tea, **Fri Noon**) · 5 zeros · ◩: Sat AM | **Tie only** (`3 = 3`; `#garden-best` names Thu Tea only) | Can **beat** `1` (`morning`) and **beat** `3` (`both`/`all`, up to `5`) |

### 2.3 Concrete proof on existing data: **Spring** flips the conclusion twice

Using **actual `garden-book.json` Spring data** with zero invented numbers:
1. **Start on `morning`:** Mon AM = `0`, Wed AM = `◩`, peak = `2` (Thu AM & Sun AM).
2. **Switch to `tea` or `both`:** Mon Tea (`4`) and Fri Tea (`4`) double the morning peak — **Monday jumps from `0` to `4`** — while **Saturday teatime is `0`**.
3. **Switch to `all`:** **Saturday noon = `5`**, flipping Saturday from `0` (quietest at teatime) to the busiest single visit of the week. Within Spec 635’s `0–5` bound, Wed AM (`◩`) cannot exceed `5`, so Saturday noon is at least tied for the week’s single-visit maximum (while Friday has the highest known whole-day sum `8`, which Wed AM `5..10` could still exceed — noting Spec 635’s warning that summing visits can double-count returning birds).

---

## 3. One-Page Paper Trial — Proposed Deeper Challenge (Revised, Separate from Build)

> **Status:** Proposed paper trial only. No edits to `garden-core.mjs`, `garden-book.mjs`, `garden-book.json`, or saves.

### 3.1 Setup & controls (faithful paper simulation)
- **Quick route (unchanged):** Keep the current 1-tap season/plan exploration, playable sparrows, and voluntary `"Offer my plan"` unobstructed.
- **Unmarked paper table for the optional challenge (`"Check Dot’s claim"`):** Cover `#garden-best`, `.busiest` highlights, `#garden-find`, and `"Try it with Dot"` until requested. Start on **Spring (`morning`)** with all 21 cells printed (`—` for skipped, `◩` for lost, `0..5` for seen) and **no cell highlighted**.
- **Test criterion for any future build (not yet verified on screen):** At `320 px` portrait with sound off, the first challenge prompt and plan buttons must be readable without scrolling past the canvas or needing audio.

### 3.2 Four-step paper sequence (non-leading prompts)

| Step | Setup & exact prompt (sound-off safe) | Acceptable responses & paper feedback (no score, no "wrong") | What it tests |
| --- | --- | --- | --- |
| **1. Test one consistent claim** (Spring `morning`) | Table shows `Mon: 0, Tue: 1, Wed: ◩, Thu: 2, Fri: 1, Sat: 1, Sun: 2`. **Dot says:** *“Thursday was the **only** morning when I saw two sparrows.”* **Prompt:** *“Do you agree, or tap a cell in the book that changes her answer?”* | • **Sun AM (`2`):** Disproves “only” (*“Sunday morning also had 2 — it’s a tie.”*)<br>• **Wed AM (`◩`):** Limits what is known (*“Missing note — Wednesday morning could have been 0, 2, or up to 5. We can’t be sure.”*)<br>• **Mon AM (`0`):** Clarifies genuine zero (*“Dot looked and saw 0 sparrows. That’s a real check, not a missing note.”*)<br>• **Agrees / Thu AM (`2`):** Record reason; invite them to scan Sunday and Wednesday. | Distinguishing a **tie** (disproof), a **lost entry `◩`** (uncertainty), and a **genuine zero `0`** without auto-highlighting. |
| **2. Question Monday’s zero first** (Spring `morning`) | Before suggesting any plan switch, **Pip asks:** *“Monday morning has 0. What does that tell us about Monday?”* Offer neutral choices: **Only that morning was empty**, **No sparrows came all Monday**, or **Keep this plan as is** (accept keeping the plan and record the reason). | If the player chooses to look at another time (`tea` or `AM + tea`), uncover those columns with **no highlight** and ask: *“Tap the busiest visit you can see now.”* (Player scans for `Mon Tea = 4` or `Fri Tea = 4` themselves.) | Separating what a `0` at one hour proves from what it does not prove, without leading the player to switch. |
| **3. Compare `AM + tea` vs. `All three`** (Spring) | On `AM + tea`, `Sat Tea = 0` and noon is `—`. **Dot asks:** *“Saturday teatime is 0, and noon is marked `—`. Does `—` mean 0? Would you keep this plan or check noon?”* (Accept either choice and record the reason.) | If player adds noon (`All three`), `—` reveals **Sat Noon = 5**. Player taps `5` themselves. Dot notes: *“`—` meant we hadn’t looked yet, not 0. Saturday noon had 5.”* | Distinguishing **skipped (`—`)** from **zero (`0`)**; seeing why revising a schedule changes the conclusion. |
| **4. Independent return on a different week** (Autumn) | **Protocol intervention (record explicitly):** Because `garden-book.mjs:130-135` preserves the current plan across season turns, reset Autumn deliberately to a **limited plan (`tea` only)** before handing over the Autumn sheet. Present Autumn **without mentioning Tuesday’s torn note or mentioning plan changes**: *“Here is Autumn’s page on Teatimes only. What would you tell Dot is the busiest visit here?”* Record the player’s independent response first; only **afterward** ask as a separate follow-up whether they want to change Dot’s plan. | Record whether the player **unprompted** notices `—` columns and asks to inspect another time (revealing **Tue Noon = 5** and **Tue AM = `◩`**), or answers `Sun Tea = 4` and only considers switching after the separate follow-up. | Genuine unprompted transfer of schedule skepticism to a second week where `tea` hides both the noon peak (`5`) and the lost morning note (`◩`). |
