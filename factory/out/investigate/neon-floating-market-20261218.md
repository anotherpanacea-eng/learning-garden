# 02 · Floating Market (`M3-ferry`, 18 topics) — Exchange Audit & Proportional Reasoning Analysis (Revised)

- **Target pins:** `learning-garden` `main` `9a0aa5de209cbc25a5e090ffe04ae2a4ea252db3` · Spec 680 (`0e4c28ce54b28cadc79c68c75cc47aefc5de7cdf`, PR `#673`) · `factory/orders/willowbank-next/SLICE-BUILD-ferry-market.json` · Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`
- **Scope:** Local analysis & proposed `TOPIC-TRIAGE-m3-ferry` only. Revised after Codex Astra 6.3 independent review. Separate from any build. No Act III promotion, no game edits, and no invented playtest results (LG-97 opening replay gate remains pending).

---

## 1. Exact Exchange Check Across 9, 10, 11, and 12 Baskets

- Fixed stall agreement in Spec 680 §3.2 (`market-rate-core.mjs`): `rate = {baskets: 3, bundles: 2}`.
- State invariant: `{bank, mat, lots}` with non-negative safe integers, `0 <= mat < 3`. Total baskets `N = bank + mat + 3 * lots`.
- Completed lots yield `bundles = 2 * lots` (an incomplete mat yields `0` bundles).

Predicates:
- `spareOffered(state, rate)` ⇔ `bank === 0 && lots > 0 && mat > 0 && mat < 3`
- Single-spare handback offered ⇔ `spareOffered(state, rate) && tally(state, rate).waiting === 1` (where `waiting = bank + mat`)
- **Supper skiff control (`Set these aside for supper`, Spec 680:94–106, 124–135):** Available **only on opening day** when `bank === 3, mat === 0, lots === 2` (4 bundles on Dot’s roof rack, 3 baskets left on the bank). It is **not** offered on fresh 9, 10, 11, or 12 even when 3 baskets happen to sit on the bank arithmetically.

### 1.1 Complete state table for 9, 10, 11, and 12 baskets

| Case | Total `N` | How reached in Spec 680 | Max lots (`floor(N/3)`) | Max bundles (`2 * lots`) | Waiting at full placement (`N mod 3`) | `spareOffered` at full placement | Handback offered (`waiting === 1`)? | Supper control available earlier? |
| --- | ---: | --- | ---: | ---: | ---: | --- | --- | --- |
| **Opening 9** | 9 | `fresh(9)` on opening visit | 3 | 6 | 0 | No (`mat = 0`) | No | **Yes** (at `lots = 2, bank = 3, mat = 0`: park 3 in skiff, reversible via **Put them back**) |
| **Fresh 9** | 9 | **Fresh market day** → `fresh(9)` after answered opening receipt | 3 | 6 | 0 | No (`mat = 0`) | No | **No** (opening day only per Spec 680:94–106) |
| **Ten (10)** | 10 | Opening 9 traded (`lots = 3, bank = 0`) → **Add one more basket** (`bring(1)`) → `place` | 3 | 6 | **1** (`mat = 1`) | **Yes** | **Yes** (if no pending handback; else **Decide later** only) | **No** |
| **Eleven (11)** | 11 | **Core check only** (`fresh(11)`, `place × 11`) — unreachable via UI buttons | 3 | 6 | **2** (`mat = 2`) | **Yes** | **No** (`waiting = 2 !== 1`) | **No** — core check only |
| **Twelve (12)** | 12 | Fresh 9 traded (`lots = 3, bank = 0`) → Pip’s contrast → **Bring Pip’s three more** (`bring(3)`) → `place × 3` | **4** | **8** | 0 | No (`mat = 0`) | No | **No** |

---

## 2. First Nine vs. Fresh Nine — State-Transition Audit

| Aspect | First nine (`day = 'opening'`) | Fresh nine (`day = 'fresh'`) |
| --- | --- | --- |
| **Entry condition** | Opening the ferry mat (`fresh(9)`), including after closing and reopening the panel even if previously on `fresh` | Clicking **Fresh market day** on an answered opening receipt (or resetting an already-open `fresh` day) |
| **State cleared / preserved** | Encounter-local mat/lots start fresh; any pending visit-only handback (`round.spareVisit`) stays intact | Clears receipt, mat, lots, and skiff choice; preserves any pending `round.spareVisit` |
| **Supper skiff option** | **Available** at `lots = 2, bank = 3, mat = 0` (**Set these aside for supper** / **Put them back**) | **Not available** |
| **Invitation at `lots === 3, bank === 0, mat === 0`** | **Keeper only:** **Add one more basket** (`bring(1)` → `10`). Disabled once delivered for this opening | **Pip only:** Contrast prompt (*"Three more than we started with. Three more bundles?"*) → **Bring Pip’s three more** (`bring(3)` → `12`). Disabled once delivered for this fresh day |
| **Pull a lot apart before delivery** | `pullApart` → `{bank: 3, mat: 0, lots: 2}` hides keeper’s `+1`; rebuilding to 9 restores **only** keeper’s `+1` without repeating a delivery | `pullApart` → `{bank: 3, mat: 0, lots: 2}` hides Pip’s `+3`; rebuilding to 9 restores **only** Pip’s `+3` without repeating a delivery |
| **Close panel at fresh 9 and reopen** | N/A | Resets to **first nine** (`opening`), so only keeper’s `+1` appears on trading 9 again; any pending marker stays put |

---

## 3. Lifecycle of Trade, Supper, Deferral, and Once-Only Recovery (`Spec 680:94, 146–156, 204`)

| Action | Exact preconditions | Effect on mat/lots | Effect on `round.spareVisit` (visit-only) | Reversibility / frequency |
| --- | --- | --- | --- | --- |
| **Make a trade** (`place`) | `bank > 0`, skiff not parked | `bank - 1`, `mat + 1`; when `mat === 3`, immediately converts to `lots + 1, mat = 0, bundles + 2` | None | Reversible via `lift` (`mat > 0`) or `pullApart` (`lots > 0`, returns 3 to `bank` and 2 bundles aboard) |
| **Keep supper** (**Set these aside for supper**) | **Opening day only**, `lots === 2, bank === 3, mat === 0` | Parks 3 baskets in keeper’s skiff (Dot gets 4 bundles, keeper gets 3 baskets) | None | Reversible via **Put them back** |
| **Place spare at landing / orchard** | `N === 10`, `bank === 0, lots === 3, mat === 1`, AND `round.spareVisit === undefined` | **Freezes receipt** at `3 lots · 6 bundles · 1 waiting` (ends that trading round; pictured spare cannot be lifted or spent) | Sets `round.spareVisit = 'landing'` or `'orchard'` | Preserved across temporary-farm keep paths (`Keep this farm` / copy); cleared (`undefined`) on `loadRound`, `pagehide`, or reload |
| **Defer the spare** (**Decide later**) | `N === 10`, `bank === 0, lots === 3, mat === 1` (only choice when a handback is already pending) | **Freezes receipt and ends that trading round** (same as either destination; cannot be repeated on the same receipt) | **Leaves any existing `round.spareVisit` untouched** (if none, stays `undefined`) | Once per 10-basket receipt; preserves single-pending-marker invariant |
| **Recover the spare** (**Take the basket**) | Next visit to `ferry` (if `'landing'`) OR Weekly market via `#market-open` at `cafe` **or** map-page **Weekly market** (if `'orchard'`) | None — never adds to a later mat or `round.bag` | Clears `round.spareVisit = undefined`, removes visible marker & button | **Consumed exactly once**; no inventory item, no score, no story offer required |

---

## 4. Counting vs. Coordinated Equal Groups vs. Proportional Reasoning

| Player choice / observation | Solvable by counting / coordinated equal groups (`M2`)? | Establishes proportional reasoning (`M3`)? | Why |
| --- | --- | --- | --- |
| Filling the 3-space mat (`3 → 2`, `6 → 4`, `9 → 6`) | **Yes** (counting 3 per mat, adding `2 + 2 + 2`) | No | Player counts baskets onto drawn slots and sums pairs without scaling a ratio. |
| Keeping 3 for supper at opening 9 (`lots = 2, bank = 3`) | **Yes** (subtraction + checking `4 ≥ 4`) | No | Simple remainder/trade-off check. |
| `10` baskets → `6` bundles + `1` waiting (and `11` → `6` + `2`) | **Yes** (remainder counting) | **Contrast only** (non-proportional step) | `bundles = 2 * floor(N / 3)` is a discrete step function, not continuous direct proportion (`10 × 2/3` is impossible). Breaks additive *"+1 ⇒ +1"* without being proportional itself. |
| **Pip’s fresh-day contrast (`9` traded → `+3` brought = `12` total baskets → `4` lots, `8` bundles)** | **Still solvable by coordinated equal groups!** | **Partial contrast only — does NOT by itself prove proportional reasoning** | Predicting `8` bundles (instead of Pip’s additive `6 + 3 = 9`) rules out one specific additive error, **but** a player can reach `8` simply by remembering each completed group of 3 earns `2` and adding `6 + 2 = 8` (or counting 4 groups of 2). |
| **Pulling 1 lot apart at `12` total baskets** (`{bank: 3, mat: 0, lots: 3}` — **12 total baskets: 9 traded, 3 waiting**, `6` bundles) | **Yes** (reversing 1 group of 3 baskets / 2 bundles) | Supports inverse equal-group coordination | Keeps total inventory invariant (`12` baskets) while reversing 1 traded lot (`-2` bundles). |
| Percentages, `a:b` ratio notation, simplifying ratios, dividing a total in a `part:part` ratio, similar shapes, compound units, unit conversions, straight-line proportion graphs | **No** | **Not present in Floating Market** | All 16 unsupported topics stay unassigned (`fit: 0`) in `TOPIC-TRIAGE-m3-ferry`. |

### Stronger diagnostic note for any future paper check (separate from build)
Keep Pip’s optional 2-choice prediction (*"2 more bundles (8)"* vs. *"3 more bundles (9)"*) as **evidence of coordinated equal groups** (ruling out the additive `+3` error). To gather stronger evidence of **proportional reasoning**, follow up by asking *how the player knows* and then offering a **different exact-lot quantity without pre-drawn mat groups** (for example, *"If the boat brought 15 baskets tomorrow at the same 3-for-2 rate, how many reed bundles would we get?"*).
