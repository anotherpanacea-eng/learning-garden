# 694 · Listen to the gap (storm-window flash distance and controlled two-saucer farm return)

Fleet custody [#2130](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2130) · Draft slice specification for independent review and mandatory NOAA/NWS safety/source audit before any build. **This PR changes no runtime, save, atlas, art, or deployment file.** Game `main` `9a0aa5de209cbc25a5e090ffe04ae2a4ea252db3`, Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Builds on [spec 693](693-storm-film-pilot.md), [spec 666](666-learning-in-the-world.md), [spec 620](620-world-core-split.md), and the weather-and-storms triage analysis in draft [PR #734](https://github.com/anotherpanacea-eng/learning-garden/pull/734).

---

## 1. Story placement and the scene

- **Act & story placement:**
  - **Primary encounter — Act I, Page 1 (*The night the dragons ran*):** Optional side strip beside Ember’s three-pitch call-and-response (`dist/world/storm-window.mjs`, `dist/world/storm-song.mjs`, `singInRain`). In the arrival storm film (`dist/world/storm-film.mjs` and Spec 693), Dot counts seconds between lightning and thunder (`0.6 s`, `2.0 s`, `3.0 s`), yet the interactive storm window currently offers no weather observation or prediction.
  - **Paired farm return — Act I/II Farm (`farm`):** Optional side check beside Dot’s kitchen garden beds (`dist/world/garden-book.mjs`, `dist/world/valley.mjs`): **Dot’s two rainwater saucers**.
  - **Out of scope:** No Act III scenes or gates (Act III remains subject to the owner LG-97 playtest decision).
- **Zero gating:** Nothing blocks progress. The player can ignore the strip, leave at any moment, or keep playing Ember’s rain song (`singInRain`) untouched.

---

## 2. What this model can and cannot show

Stated before any build, following NOAA/NWS thunder physics (`weather.gov/safety/lightning-science-thunder`) and lightning safety guidance (`weather.gov/safety/lightning-tips`):

- **What flash-to-thunder intervals can show:** Light reaches an observer almost instantaneously while sound travels much more slowly through air. In the **illustrated single-bolt story model**, comparing two beat-counted intervals shows **which specific flash was farther away** (a longer wait belongs to a farther flash; a shorter wait belongs to a closer flash). In the **real world**, the flash-to-thunder wait estimates distance to the **nearest part of the lightning channel**, because a single lightning channel can extend for miles across the sky.
- **What two intervals CANNOT prove in the real world:** Two successive lightning flashes can strike from **different parts of a storm** (or along channels at different distances). Two intervals alone do **not** establish the storm’s overall direction of travel or guarantee what the third interval will be. Therefore, **"Can’t tell for sure"** MUST be preserved and affirmed as a legitimate real-world inference alongside testing a prediction within the illustrated story storm.
- **Forbidden claims and safety boundaries (mandatory):**
  1. Never state `"1 second = 1 mile"` (sound travels ~343 m/s, roughly 1 mile per 5 seconds, not 1 second).
  2. Never imply that any beat count signals when it is safe to go outside (lightning can strike miles from rain; counting is never an all-clear timer).
  3. Never present Pip and Dot’s storybook shelter (barn eaves or upturned terracotta flowerpot in `storm-film.mjs` / Spec 693) as real-world lightning shelter.
  4. Never encourage children to stand at or observe a real thunderstorm from a **window** (NOAA/NWS explicitly advises staying inside a substantial enclosed building with electricity or plumbing — or a hard-topped metal vehicle with windows rolled up — and staying away from windows during thunderstorms).
- **Why the Farm return uses two controlled saucers (not raw marsh waterlines):** At Old marsh, water level changes can come from upstream runoff, drainage, or soil seepage. Placing two identical non-porous shallow stone saucers of rainwater side by side on the farm sill — **identical sun, wind, and temperature exposure**, differing **only** by one clear glass lid over the covered saucer, filled to the same starting mark — holds exposure constant and controls out seepage and runoff so the player can attribute the uncovered saucer’s drop to water going back into the air. (Do **not** mix shade with the lid; an uncovered shaded saucer still evaporates.)

---

## 3. Observed at the pin (`9a0aa5de`)

- **Storm film (`dist/world/storm-film.mjs:26`):** `FLASHES = [[18, 18.6], [21.5, 23.5], [25, 28]]` (`0.6 s`, `2.0 s`, `3.0 s`), mirrored +18 s in Spec 693 (`36.0/36.6`, `39.5/41.5`, `43.0/46.0`). Passive playback only.
- **Storm window (`dist/world/storm-window.mjs`, `dist/world/storm-song.mjs`):** Four native buttons (`low`, `middle`, `high`, `ember`) over a `720 × 460` canvas. Zero weather observation or prediction.
- **Farm & Garden Book (`dist/world/garden-book.mjs`, `dist/world/valley.mjs`):** `farm` already hosts Dot’s kitchen beds and Garden Book; `marsh` logs morning/later waterlines (`round.marsh`). Neither currently models evaporation.
- **Offline worker (`scripts/build-world-offline.mjs`):** Any future build adds its new module(s) and JSON to the manifest and regenerates `dist/world/offline-worker.js`.

---

## 4. Proposed pure core (`dist/world/storm-gap-core.mjs`, planned)

Renderer-free pure module importing nothing outside `*-core.mjs` (Spec 620 §3). No timers, no DOM, no storage. Never throws on invalid input; returns explicit error codes.

```js
export const MIN_BEATS = 1;
export const MAX_BEATS = 10;
export const MIN_FLASH_GAP_MS = 3000; // <= 0.33 Hz; strictly below WCAG 2.3.1 3 Hz threshold

// Fixed integer beat counts (1 beat = 1 second pulse, readable with sound off).
export const TRIALS = Object.freeze([
  Object.freeze({id: 'receding', first: 1, second: 3, third: 5}),
  Object.freeze({id: 'closer',   first: 4, second: 2, third: 1}),
]);

// fartherFlash(first, second)
// Valid: integer first, second in [MIN_BEATS, MAX_BEATS]
// Returns {ok: true, result: 'first' | 'second' | 'same', first, second, diff: Math.abs(first - second)}
// Invalid (non-integer, NaN, out of [1, 10]): {ok: false, code: 'INVALID_BEATS'}
export function fartherFlash(first, second) { ... }

// compareReply(trial, choice)
// Valid: trial with integer first/second/third in [1, 10], choice in {'first', 'second', 'same'}
// Returns {ok: true, code: 'MATCH_FARTHER' | 'CONTRAST_LONGER' | 'EQUAL_WAIT',
//          farther: 'first' | 'second' | 'same', first, second, diff}
// Invalid: {ok: false, code: 'INVALID_TRIAL' | 'INVALID_CHOICE'}
export function compareReply(trial, choice) { ... }

// predictReply(trial, choice)
// Valid: trial with integer first/second/third in [1, 10], choice in {'longer', 'shorter', 'cant-tell'}
// Always affirms 'cant-tell' as a valid real-world inference; compares 'longer'/'shorter'
// against trial.third relative to trial.second inside the illustrated model only.
// Returns {ok: true, code: 'REAL_WORLD_UNCERTAIN' | 'MODEL_MATCH' | 'MODEL_CONTRAST',
//          second, third, delta: third - second}
// Invalid: {ok: false, code: 'INVALID_TRIAL' | 'INVALID_CHOICE'}
export function predictReply(trial, choice) { ... }

// canTriggerFlash(lastFlashMs, nowMs)
// Enforces MIN_FLASH_GAP_MS across short trials, rapid replay clicks, and Show me.
// Valid: finite numbers with nowMs >= lastFlashMs (or lastFlashMs === null)
// Returns {ok: true, allowed: boolean, waitMs: number}
// Invalid (NaN / non-finite / negative clock delta): {ok: false, code: 'INVALID_TIME'}
export function canTriggerFlash(lastFlashMs, nowMs) { ... }

// saucerAfternoon(condition)
// Controlled two-saucer farm check: identical non-porous saucers, identical sun + breeze,
// starting mark 4 of 5. Only variable between open-sun and covered-sun is the clear glass lid.
// Valid condition: 'open-sun' | 'covered-sun' | 'open-drizzle'
// Returns {ok: true, code: 'EVAPORATED' | 'TRAPPED_BY_LID' | 'RAIN_ADDED', start: 4, afternoon: 2 | 4 | 5, delta: -2 | 0 | 1}
// Invalid: {ok: false, code: 'INVALID_CONDITION'}
export function saucerAfternoon(condition) { ... }
```

### Renderer-free trace (planned unit test)

| Step | Call | Result | Pedagogical / contract boundary verified |
| --- | --- | --- | --- |
| 1 | `fartherFlash(1, 3)` | `{ok: true, result: 'second', first: 1, second: 3, diff: 2}` | Longer beat wait → second flash farther in model |
| 2 | `fartherFlash(0, 3)` / `fartherFlash(1.5, 3)` | `{ok: false, code: 'INVALID_BEATS'}` | Deterministic invalid-input boundary (`[1, 10]` integers only) |
| 3 | `compareReply(TRIALS[0], 'first')` | `{ok: true, code: 'CONTRAST_LONGER', farther: 'second', first: 1, second: 3, diff: 2}` | Neutral contrast explaining `3 > 1` (no `"wrong"` or score) |
| 4 | `predictReply(TRIALS[0], 'cant-tell')` | `{ok: true, code: 'REAL_WORLD_UNCERTAIN', second: 3, third: 5, delta: 2}` | Affirms real-world uncertainty + reveals model Flash 3 (`5`) |
| 5 | `predictReply(TRIALS[0], 'longer')` | `{ok: true, code: 'MODEL_MATCH', second: 3, third: 5, delta: 2}` | Illustrated model match only; no storm-direction proof or mile claim |
| 6 | `predictReply(TRIALS[0], 'safe')` | `{ok: false, code: 'INVALID_CHOICE'}` | Rejects unknown prediction choices cleanly |
| 7 | `canTriggerFlash(1000, 2500)` vs `canTriggerFlash(1000, 4000)` | `{ok: true, allowed: false, waitMs: 1500}` vs `{ok: true, allowed: true, waitMs: 0}` | Enforces `>= 3000 ms` minimum flash spacing across short trials, replay, and `Show me` |
| 8 | `saucerAfternoon('open-sun')` vs `saucerAfternoon('covered-sun')` | `afternoon: 2` (`EVAPORATED`) vs `afternoon: 4` (`TRAPPED_BY_LID`) | Same non-porous saucer & identical sun/breeze; clear lid isolates evaporation |
| 9 | `saucerAfternoon('open-drizzle')` / `saucerAfternoon('shaded')` | `afternoon: 5` (`RAIN_ADDED`) / `{ok: false, code: 'INVALID_CONDITION'}` | Rain adds water; unmodeled shaded condition rejected |

---

## 5. Demonstration (`Show me`)

**Show me** opens a separate spare card using one neutral pair (`2` beats then `4` beats) that leaves the player’s own trial state and `singInRain` untouched; **Back** restores focus to **Show me**.

1. Flash 1: count `1, 2` → rumble.
2. Flash 2 (spaced `>= 3000 ms` after Flash 1): count `1, 2, 3, 4` → rumble.
3. Dot’s planned demonstration line (final child-facing wording **blocked on Section 8 NOAA/NWS audit** before build): explains that the longer count means the second flash was farther away in our picture, and that in a real storm we cannot predict where the next flash will strike — keeping all safety phrasing strictly aligned with audited NOAA/NWS shelter rules (substantial enclosed building with electricity or plumbing, away from windows; never watching a real storm from a window, never counting an all-clear).

---

## 6. Host and save boundary

- **First build:** Visit-only, **zero new save fields** (`round.story` untouched). Leaving the storm window or farm drops the trial state cleanly.
- **No overlap with `singInRain`:** The optional **Listen to the gap** toggle opens below/beside the rain-song frame; toggling back restores `singInRain` without altering the player’s hummed tune.

---

## 7. Presentation, sound-off, reduced motion, and photosensitivity

- **Photosensitivity (WCAG 2.3.1 / Spec 693):** **No full-screen flare or rapid strobe.** A lightning cue is a gentle sky-edge tint change gated by `canTriggerFlash` (`MIN_FLASH_GAP_MS = 3000 ms`, `<= 0.33 Hz`, enforced continuously across short trials, replay button presses, and `Show me`), paired with a steady `"Flash"` badge.
- **Sound off:** 100% playable muted. Each beat illuminates a visible numeral (`1`, `2`, `3…`), and thunder displays a visible ripple ring + `"Rumble!"` text badge.
- **Reduced motion:** Steady illustration with discrete step-by-step numeral and `"Flash"` / `"Rumble!"` text updates (no shaking canvas or pulsing fade).
- **Touch & 320 px:** All buttons `≥ 44 × 44` CSS px, zero horizontal overflow at `320 × 568` and `568 × 320`, and status reply scrolled into view beside the tapped controls.

---

## 8. Mandatory safety & source-review gate (Before ANY build)

Per `docs/six-act-strands.md` (`S7-VI`) and independent spec review, **no build or child-facing copy for this slice may start until all three items clear**:

1. **Mandatory NOAA/NWS lightning safety & physics audit:** Conduct a separate source audit against **NOAA/NWS Lightning Safety** (`weather.gov/safety/lightning-tips`) and **NOAA/NWS Science of Thunder** (`weather.gov/safety/lightning-science-thunder`) before any build (UK Met Office guidance may be cross-checked in addition, never as a substitute for NOAA/NWS). Because even the `Show me` demonstration touches storm behaviour, this gate applies before **any** implementation begins.
2. **Bright line between story and real shelter:** Any safety wording must explicitly distinguish Willowbank’s fictional flowerpot/barn eaves from real lightning safety: go inside a **substantial enclosed building with wiring or plumbing** (or a hard-topped metal vehicle with windows rolled up), **stay away from windows**, and wait at least **30 minutes after the last thunder** before going back outside. Never encourage watching a real thunderstorm from a window.
3. **Prerequisite honesty:** Clearing safety wording does **not** establish `mt_4pLvMN8uzL` (*Storm Safety*) or `mt_IhWzO4sQPg` (*Cloud Types*) as taught prerequisites. Both remain unassigned until dedicated, source-reviewed encounters exist.

---

## 9. Upstream design study (Jane & Marble)

- **Jane (`LESSONS.md` at `c29aa5a6132b3e0857ce68d4eb0439f570350f77`, study only):** Studied only the separate worked example (`Show me` using its own spare `2` vs `4` pair) and clean return to the player’s own attempt without altering it. No grading, mastery check, boss encounter, age/grade placement, code, or upstream prose is adopted.
- **Marble (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`, study & ID crosswalk only):** Inspected `mt_BO_AHGLCk0` (*Thunder & Lightning*) and `mt_TlLE4cZgOr` (*Rain & Puddles*) and their hard-prerequisite edges in `dependencies.json`. No upstream prose or code is incorporated.

---

## 10. Five tests (Spec 666 §2) and hard-prerequisite crosswalk

Per Spec 666 §2, tests 2, 4, and 5 are **explicitly deferred** in this first visit-only slice; therefore any curriculum claim stays **partial** until later slices supply hands-on manipulation, a true flash-distance transfer, and a durable town consequence.

```text
Five tests:
1 need: Dot counted seconds between lightning and thunder in the storm film, and wonders which flash was farther away — and whether two counts can tell us the next one
2 handle: DEFERRED (partial in first build) — watching beat-counted pairs and picking a comparison/prediction alone does not manipulate a physical object; interactive beat-tapping or placing/removing the clear lid on the farm saucer is scoped in Open Question 2 / follow-on build
3 demonstration: Dot's spare card (2 beats vs. 4 beats) walks through comparing two intervals and leaves the player's own trial and Ember's rain song untouched
4 different use: DEFERRED (later slice) — the Farm's controlled two-saucer check practices evaporation (Rain & Puddles), not flash-distance / light-vs-sound reasoning; a true different use of flash-distance belongs to a later S6 wave/echo slice
5 lasts: DEFERRED (later slice) — visit-only in first build (no save field or durable town consequence); lasting mark/reaction held for owner ruling
```

| Candidate | Direct hard prerequisites (`96a7933`) | Current status | Planned claim |
| --- | --- | --- | --- |
| Thunder & Lightning `mt_BO_AHGLCk0` | Storm Safety `mt_4pLvMN8uzL` (unassigned), Cloud Types `mt_IhWzO4sQPg` (unassigned) | not yet mapped | **Partial only** (relative distance via light-faster-than-sound in an illustrated model; electricity origin, real-world safety, and both hard prerequisites require separate encounters + mandatory NOAA/NWS review) |
| Rain & Puddles `mt_TlLE4cZgOr` | none | not yet mapped | **Partial only** (controlled two-saucer evaporation with identical sun/breeze and clear lid; cloud-to-rain link stays separate) |

---

## 11. Planned checks (before any build merges)

1. Pure Node unit suite (`test/world-storm-gap-checks.mjs`): exhaustive trace over `TRIALS`, invalid inputs (`INVALID_BEATS`, `INVALID_TRIAL`, `INVALID_CHOICE`, `INVALID_TIME`, `INVALID_CONDITION`), `canTriggerFlash` `>= 3000 ms` enforcement across short trials / rapid replay / `Show me`, zero score/wrong/mile/all-clear/watch-at-window strings, and controlled saucer outcomes.
2. Chrome journey (`test/world-storm-gap-browser.py`): `singInRain` unaffected before/during/after; muted play; `reduced-motion: reduce`; `320 × 568` & `568 × 320` layout + 44 px targets + reply in viewport; `Show me` leaves player trial untouched; flash spacing `>= 3000 ms` verified across short trial, replay, and `Show me`; farm saucer contrast; offline worker check.
3. Mandatory NOAA/NWS safety/source audit plus three-provider content review filed under `docs/reviews/` before release.

---

## 12. Open questions for review and the owner

1. **Safety wording placement (after mandatory NOAA/NWS audit clears):** Once the NOAA/NWS audit passes, should the first build keep shelter guidance inside a dedicated `Storm Safety` card and limit `Show me` purely to relative distance + uncertainty, or include one audited shelter line inside `Show me`?
2. **Test 2 ("Something to handle"):** Should the first build include hands-on controls — tapping along to count Dot’s beats (with a single-tap accessible alternative) and placing/lifting the clear glass lid onto one of the two identical farm saucers — so Spec 666 §2 Test 2 is met rather than deferred?
