# 686 · Act VI World Chapters (The Opening of the Ways)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act VI (*The Opening of the Ways*, [docs/content/120-story/act-6.md](../content/120-story/act-6.md)) and the existing Act VI rules ([dist/act-six-core.mjs](../../dist/act-six-core.mjs), [spec 606](606-act-six-opening.md), [spec 607](607-act-six-rain.md), [spec 608](608-act-six-journey.md), [spec 609](609-act-six-ending.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md), including the Act VI post-rain island egg hatch reserved in [spec 610](610-world-on-an-engine.md), [spec 627](627-six-act-story-in-the-world.md), and [spec 649](649-a-hum-from-the-island.md).

## 1. Observed at the pin (`ba15a6ec`) and prerequisites

- **Build prerequisite — Spec 681 runtime:** `docs/specs/681-world-story-layer-and-arrivals.md` is merged on `ba15a6ec`, while `dist/world/story-layer-core.mjs` and `farm-data.mjs`'s raw-story retention (`round.storyRaw`) and child-preserving `mergeStory` must land before implementing Act VI. At `ba15a6ec`, `first-page-core.mjs` drops `acts`, so Act VI **cannot** safely inspect `storyPlanKind(rawStory)` until the Spec 681 runtime is merged.
- **Exact four-step finale contract (`681 §3`, `act-six-core.mjs:9–95`, `act-6.md:13`):**
  1. `keepExchangePlan(story, 'full' | 'small')` → `acts.VI.plan` (**Not yet** writes nothing; plan switchable while `!ended`).
  2. `sendRainWarning(story)` → `acts.VI.warned = true` (requires current exchange plan). Only when `warned === true` AND `storyPlanKind(rawStory).kind === 'absent'` (inspected on the **effective live raw story**, never the filtered view), `chooseRainPlan(story, rawStory, plan)` may write an Act IV plan once; `'later'` and `'malformed'` plans play the plain rain scene and are NEVER overwritten.
  3. `sendFirstParcel(story)` → `acts.VI.journey = true` (requires `warned === true`).
  4. `endAct(story, 'VI')` → sets `acts.VI.ended = true` AND `acts.VI.page = true` (Hollis's single authored letter at supper + Page 6) together.
- **French warning-card provenance (`dist/act-six-content.mjs:104–106`, `docs/reviews/607-french-panel.md:198`):** All three French warning choices below are carried verbatim from the 2026-11-08 accepted 607 French language panel. Any wording change requires a fresh `LANG-PANEL` review (`667:110`); any recorded audio reading must be transcribed and verified against the approved script.

## 2. World placement, zero-job completion, island egg hatch, and finale sequence

Every place on the valley map stays open regardless of story state (`666 §3.3`). **Every progression action** (**Keep it / Make it smaller**, **Send warning**, **Send first parcel**, **Read Hollis's letter**) **succeeds with zero optional jobs attempted or passed** (`608:17–19`).

| Beat | Story title (`act-6.md`) | World stop & interaction | Story-layer write |
|---|---|---|---|
| **Opening + Ch. 1 (`exchange`)** | **Choose a partner and a purpose** | Café & Post office (`act-six-exchange.mjs`): Read Nuria's weekly-trade letter and optional visit-only goods sorter (up-river vs down-river). Never gates Ch. 2. | `startAct(story, 'VI')` |
| **Step 1 · Ch. 2 (`routes`)** | **Compare routes and keep a plan** | Post office map (`act-six-routes.mjs`): Inspect all three Ways (river path = fast/floods, bridge road = slow/always dry, high ford = short/summer only), optional visit-only dry-parcel pick and courier round-trip return clock (`act-6.md:53` — leaves at 9:00, 3 hours each way → back at 15:00), then choose **Keep it** (`'full'`), **Make it smaller** (`'small'`), or **Not yet** (writes nothing). | `keepExchangePlan(story, 'full' \| 'small')` |
| **Step 2 · Ch. 3 (`long-rain`)** | **The long rain** | Brook mill, Bakery & River path (`act-six-rain.mjs`): Upstream warning arrives from Vadoalto. Optional visit-only prep cards (flour to attic, mill-board deadline `6 - 1 = 5`) and optional French warning-card matcher (verbatim `dist/act-six-content.mjs:104–106`). Explicit **Send warning** works directly with or without the card matcher. | `sendRainWarning(story)` (+ optional once-only `chooseRainPlan(story, rawStory, plan)` ONLY when `storyPlanKind(rawStory).kind === 'absent'`) |
| **Island Egg Hatch (`610:90`, `627:82,141`, `649:13`)** | **After the long rain** | Island nest (`nest.mjs`, host egg interaction `cauldron.mjs:848–858`, interaction label `cauldron.mjs:754–755`, and ferry prompt `valley.mjs:382`): Once `acts.VI.warned === true`, the island egg hatches under **every** rain outcome (`wall`, `sponge`, `some-of-each`, `plain`) — whether the player previously discovered `round.egg` or interacts with the egg for the first time after the rain! Updating `cauldron.mjs:848–858` ensures an undiscovered egg opens the hatched-dragon scene via `nest.show()` on first post-rain interaction rather than announcing a warm egg, and updating `cauldron.mjs:754–755` plus `valley.mjs:382` ensures neither the interaction label nor the ferry prompt continues inviting players to hum to an unhatched egg after the rain. Purely derived from `acts.VI.warned === true` (adds zero completion lock or extra save key) and survives offline reload. | None (derived from `acts.VI.warned === true`) |
| **Step 3 · Ch. 4 (`journey`)** | **The first journey, and someone new** | Bridge & Landing (`act-six-journey.mjs`): Optional visit-only parcel packing and optional visit-only three-Way tracing scenario (explicitly visit-only because neither `'full'` nor `'small'` stores a specific Way, per `608:17–19`). Explicit **Send the first parcel** always works directly with zero jobs attempted. Léon writes that a tall grey heron walked up the path; **Hollis** arrives at the flood post (*"Warned in time."*). | `sendFirstParcel(story)` |
| **Step 4 · Ending + Page 6** | **The Opening of the Ways** | Supper table & Willow Bridge (`act-six-ending.mjs`): Explicit **Read Hollis's letter (Page 6)** calls `endAct(story, 'VI')` (`ended: true, page: true`), delivering **one authored letter with read-aloud** at supper (`docs/content/120-keeper-of-the-ways-text.md:137–139` — no 3-variant or water-stained-original split!). Bramble ties blue, gold, and red ribbons on the three Ways; a newcomer arrives at the bridge. Seasonal replay line is derived from the current visit month (`seasonCodeForMonth(visitMonth)`, because Spec 681 stores no ending season). | `endAct(story, 'VI')` (`ended: true, page: true`) |

### Strict fictional-rain & `storyPlanKind` boundary (`act-6.md:123–160`, `681 §2`)

- **Authored story scene, never a flood guarantee:** Each plan plays its authored fictional rain scene from `act-6.md:125–138` (never claiming a general hydrological guarantee).
- **Four-branch `storyPlanKind(effectiveRawStory)` dispatch after `sendRainWarning`:**
  1. `'known'` (`wall | sponge | some-of-each`): plays that plan's scene directly.
  2. `'absent'`: Dot spots an empty pin on the library wall with four choices: **The Wall**, **The Sponge**, **Some of Each** (calls `chooseRainPlan(story, effectiveRawStory, plan)` **once**; any second replacement attempt before or after reload returns `null` because `effectiveRawStory` now holds the stored plan!), or **Let the water come** (writes nothing, plays the plain scene).
  3. `'later'` (`acts.IV.plan = 'future'`): shows read-only notice (*"The plan from the meeting is on a page this story can’t read yet. The water comes all the same."*), offers NO overwrite, plays the plain scene, and preserves raw `acts.IV.plan` locally via `mergeStory`.
  4. `'malformed'` (e.g., `plan: 7` or own `plan: undefined`): same read-only notice and plain scene, never overwriting raw storage.
- **Unconditional zero Spec 118 coupling:** The optional Hollis transcription acknowledgment (`act-6.md:205–210`) stays unconditionally omitted here to preserve 627 §5's world-farm independence from Library explorer saves.

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-six-core.mjs` — pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-six-panel.mjs` — exports `actSixDescriptor = {act: 'VI', label: 'Act VI · The Opening of the Ways', canOpen(story, rawStory), mount(host)}`.
- `dist/world/act-six-exchange.mjs`, `act-six-routes.mjs`, `act-six-rain.mjs`, `act-six-journey.mjs`, `act-six-ending.mjs`, `dist/world/act-six.css`, `dist/world/content/act-six.json`.
- `test/world-act-six-checks.mjs` & `test/world-act-six-browser.py`.

### Pure core API (`dist/world/act-six-core.mjs`)

```js
export const WAYS = Object.freeze([
  {id: 'river-path', speed: 'fast', dryInRain: false, winterSafe: true},
  {id: 'bridge-road', speed: 'slow', dryInRain: true, winterSafe: true},
  {id: 'high-ford', speed: 'short', dryInRain: false, winterSafe: false},
]);
// Verbatim from dist/act-six-content.mjs:104-106 / docs/reviews/607-french-panel.md:198
export const WARNING_CARDS = Object.freeze({
  correct: 'Le ruisseau monte. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongDirection: 'Le ruisseau baisse. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongTime: 'Le ruisseau monte. L’eau arrivera chez vous ce soir. De la part de Willowbank.',
});

export function recommendDryWay(wayId)                 // 'bridge-road' → {ok: true}; others → {ok: false, reason}
export function checkCourierRoundTrip(departHour, eachWayHours, guessHour) // Ch. 2: 9 + 3*2 = 15 → {ok, returnHour}
export function checkBoardDeadline(arrivalHour, setupHours, guessHour)     // Ch. 3: 6 - 1 = 5 → {ok, latestHour}
export function checkWarningCard(choiceId)             // 'correct' → {ok: true}; wrongDirection/wrongTime → {ok: false, hint}
export function isIslandEggHatched(story)              // true iff story?.acts?.VI?.warned === true (independent of round.egg)
export function resolveRainScene(story, rawStory)      // inspects rawStory via storyPlanKind → {scene, canOfferReplacement, unreadableNotice}
export function seasonCodeForMonth(visitMonth)         // 0..11 → 'spring'|'summer'|'autumn'|'winter'
export function actSixWorldView(story, rawStory = story, visitMonth = 0)
```

## 4. Renderer-free trace (planned `test/world-act-six-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start & Page 6 exposure refused | `startAct({acts: {V: {started: true}}}, 'VI')` → `null`; `revealPage(startedNotEnded, 6)` → `null` | Rejects premature Act VI start and premature Page 6 exposure |
| 2. Exact 4-step sequence & **Not yet** | Start → **Not yet** writes nothing; `sendRainWarning` before plan → `null`; `keepExchangePlan('small')` → `sendFirstParcel` before warning → `null`; `sendRainWarning` → `endAct('VI')` before journey → `null` | Enforces exact `plan → warned → journey → Hollis letter` order |
| 3. Zero-job journey | Start → `keepExchangePlan('small')` → `sendRainWarning()` → `sendFirstParcel()` → `endAct('VI')` with zero optional props touched | Completes cleanly (`ended: true, page: true`) with zero persisted job answers or help state |
| 4. Independent prop unit cases | `recommendDryWay('bridge-road')` vs `'high-ford'`; `checkCourierRoundTrip(9, 3, 15)` vs `12`; `checkBoardDeadline(6, 1, 5)` vs `6`; `checkWarningCard('correct')` vs `'wrongDirection'` vs `'wrongTime'` | Positive & negative cases verified independently of story writes |
| 5. Filtered vs raw rain recovery & second attempt | `resolveRainScene(filteredStory, rawWithFuturePlan)` → `{scene: 'plain', canOfferReplacement: false, unreadableNotice: true}`; `rawWithPlan7` & `rawWithOwnUndefinedPlan` likewise; when `rawStory` has absent plan, first `chooseRainPlan(..., 'some-of-each')` succeeds and immediate second `chooseRainPlan(..., 'wall')` before reload returns `null` | Raw-story inspection prevents overwriting later/malformed or just-chosen plans |
| 6. Island egg hatch under all 4 rain outcomes | `isIslandEggHatched(story)` for `wall`, `sponge`, `some-of-each`, and `plain`, with `round.egg === false` and `round.egg === true` | `false` before `warned`, `true` after `warned` in all 8 combinations; adds no completion lock |

## 5. Upstream study, serialized integration, and curriculum boundary

- **Upstream study (`AGENTS.md:78–86`, `681:179`):** `kentlangley/Jane` `LESSONS.md` checked at [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md); `withmarbleapp/os-taxonomy` checked at [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and local Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Curriculum classification:** Classified explicitly as **exempt story-progression play** (`120 §11`, `681 §7`) claiming zero Marble topics and making zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`. Optional route/clock/warning props are narrative encounters, not assessed curriculum claims.
- **Serialized integration turn (`681 §5`):** Registers `actSixDescriptor` in `first-page.mjs`, wires `isIslandEggHatched(round.story)` into `nest.mjs`, `cauldron.mjs:848–858` (first-visit egg interaction opening `nest.show()`), `cauldron.mjs:754–755` (egg interaction label), and `valley.mjs:382` (ferry prompt so neither continues inviting players to hum to an unhatched egg after the rain), loads `act-six.css`, updates `scripts/build-world-offline.mjs` + regenerates `dist/world/offline-worker.js`, and verifies `node scripts/build-world-offline.mjs --check`. The post-ending village line (*"Willowbank, by Willow Brook. The Ways are open."*) lives inside the Act VI ending and Keeper's Pages (leaving `valley.mjs:486–495`'s header subtitle untouched unless separately admitted in §7 Q1).
- **Continuity gate (`681 §5`):** Review Hollis's entrance, the island egg hatch across all four rain scenes, and the newcomer bridge beat for continuity with Acts I–V before merge.

## 6. Accessibility, copy scan, offline, and acceptance checks

- **Accessibility & copy scan:** >= 44 × 44 CSS px controls, keyboard-operable, visible focus management, reduced-motion stills, read-aloud on Hollis's single Page 6 letter via `narration.mjs`. `test/world-act-six-checks.mjs` invokes `scanCopySource` directly on `dist/world/content/act-six.json` and every `dist/world/act-six-*.mjs` file (0 review candidates).
- **Browser, Chromium (`test/world-act-six-browser.py`):** 320 / 390 / 820 px zero horizontal overflow; **Not yet** writes nothing; zero-job full finale journey; all four rain outcomes + first post-rain egg interaction in **both** discovered and undiscovered `round.egg` states (including after offline reload); farm switching without leaking visit-only prop state; premature Page 6 non-exposure; offline reload survival preserving `acts.VI` and raw later/malformed `acts.IV.plan`.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Valley header subtitle (`valley.mjs:486–495`) & bridge ribbon sprites:** Keep *"Willowbank, by Willow Brook. The Ways are open."* confined to the Act VI ending and Keeper's Pages in the first build (recommended, zero `valley.mjs` heading conflict), or also add a serialized `valley.mjs` heading update and wait for commissioned bridge ribbon sprites?
