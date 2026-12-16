# 686 · Act VI World Chapters (The Opening of the Ways)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act VI (*The Opening of the Ways*, [docs/content/120-story/act-6.md](../content/120-story/act-6.md)) and the existing Act VI rules ([dist/act-six-core.mjs](../../dist/act-six-core.mjs), [spec 606](606-act-six-opening.md), [spec 607](607-act-six-rain.md), [spec 608](608-act-six-journey.md), [spec 609](609-act-six-ending.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md).

## 1. Observed at the pin (`ba15a6ec`)

- **Story-layer spine contract (`docs/specs/681-world-story-layer-and-arrivals.md`):** Merged on `ba15a6ec`. Reserves `progress.story.acts.VI = {started?, plan?: 'full' | 'small', warned?, journey?, ended?, page?}`.
  - `startAct(story, 'VI')` requires `acts.V.started && acts.V.ended`.
  - Enforces the exact four-step sequence matching `act-6.md:13` and `act-six-core.mjs:36–51`:
    1. `keepExchangePlan(story, 'full' | 'small')` → `acts.VI.plan` (switchable while started & not ended).
    2. `sendRainWarning(story)` → `acts.VI.warned = true` (requires current exchange plan). Only when `warned === true` AND `storyPlanKind(rawStory).kind === 'absent'`, `chooseRainPlan(story, rawStory, plan)` may record an Act IV plan once; `'later'` and `'malformed'` plans play the plain rain scene and are NEVER overwritten!
    3. `sendFirstParcel(story)` → `acts.VI.journey = true` (requires `warned === true`).
    4. `endAct(story, 'VI')` → sets `acts.VI.ended = true` AND `acts.VI.page = true` (Hollis's letter + Page 6) together!
- **Old-app Act VI core (`dist/act-six-core.mjs`, lines 9–95):** Defines `actSixChapters = ['exchange', 'routes', 'long-rain', 'journey']`, `actSixPlans = ['full', 'small']`, strict `storyPlanKind` fallback (`absent | known | later | malformed`), and explicit French warning card sentences revised by the 607 language panel on 2026-11-08 (`act-6.md:110–118`).

## 2. World placement and exact four-step finale sequence

Every place on the valley map stays open regardless of story state (`666 §3.3`). After Act VI ends, play continues freely with the updated village line *"Willowbank, by Willow Brook. The Ways are open."*

| Beat | Story title (`act-6.md`) | World stop & interaction | Story-layer write |
|---|---|---|---|
| **Opening + Ch. 1 (`exchange`)** | **Choose a partner and a purpose** | Café & Post office (`act-six-exchange.mjs`): Read Nuria's weekly-trade letter and sort goods going up-river (apples, drawings, letters) vs down-river (reed, honey, letters). Optional jobs; never gates Ch. 2. | `startAct(story, 'VI')` |
| **Step 1 · Ch. 2 (`routes`)** | **Compare routes and keep a plan** | Post office map (`act-six-routes.mjs`): Compare the three Ways (river path = fast/floods, bridge road = slow/always dry, high ford = short/summer only), test a dry-parcel route choice and a 3-hour-each-way return clock, then explicitly choose **Keep it** (`'full'`), **Make it smaller** (`'small'`), or **Not yet** (no write). | `keepExchangePlan(story, 'full' \| 'small')` |
| **Step 2 · Ch. 3 (`long-rain`)** | **The long rain** | Brook mill, Bakery & River path (`act-six-rain.mjs`): Nuria's runner brings the upstream warning (*"The brook is rising at Vadoalto. You have until evening."*). Optional prep jobs (flour to attic, mill boards timetable). Then send the warning downstream to Léon in Les Saules (Sprout taps **Send**; optional French warning card matching using the 2026-11-08 607-panel-reviewed sentences!). | `sendRainWarning(story)` (+ optional `chooseRainPlan(story, rawStory, plan)` ONLY if `storyPlanKind(rawStory).kind === 'absent'`) |
| **Step 3 · Ch. 4 (`journey`)** | **The first journey, and someone new** | Bridge & Landing (`act-six-journey.mjs`): Pack the first weekly parcel (apples on bottom, drawings on top, ribbon-tied) or trace the planned Way, then tap **Send the first parcel**. Afterward, Léon writes that a tall grey heron walked up the path: **Hollis** arrives, reads *"Warned in time."* on the flood post, and stays for supper. | `sendFirstParcel(story)` |
| **Step 4 · Ending + Page 6** | **The Opening of the Ways** | Supper table & Willow Bridge (`act-six-ending.mjs`): Explicit **Read Hollis's letter (Page 6)** ends Act VI and reveals Page 6 (`Short`, `Longer`, `Water-stained original`). Bramble ties blue, gold, and red ribbons on the three Ways; a newcomer arrives at the bridge with a parcel, and Dot looks at you. | `endAct(story, 'VI')` (`ended: true, page: true`) |

### Strict fictional-rain & `storyPlanKind` boundary (`act-6.md:123–160`, `681 §2`)

- **Authored story scene, never a flood guarantee:** Each Act IV plan (`wall`, `sponge`, `some-of-each`) plays its authored fictional scene from `act-6.md:125–138` (explicitly noting that this single story rain never guarantees how another wall or storm behaves).
- **Four-branch `storyPlanKind(rawStory)` dispatch after `sendRainWarning`:**
  1. `'known'` (`wall | sponge | some-of-each`): plays that plan's scene directly.
  2. `'absent'`: Dot spots an empty pin on the library wall (*"I can’t find the plan we kept. Which was it?"*) with four choices: **The Wall**, **The Sponge**, **Some of Each** (each calls `chooseRainPlan(story, rawStory, plan)` once and plays that scene), or **Let the water come** (writes nothing, plays the plain scene).
  3. `'later'` (well-formed future code): shows *"{guide}: The plan from the meeting is on a page this story can’t read yet. The water comes all the same."*, offers NO overwrite choice, plays the plain scene, and preserves the raw plan locally via `mergeStory`.
  4. `'malformed'`: same read-only notice and plain scene, never overwriting raw storage.
- **No Spec 118 dependency:** The optional Hollis transcription acknowledgment (*"Which did you think it said?"*, `act-6.md:205–210`) stays omitted in the world build unless a separate Spec 118 world-transcription integration is explicitly admitted (see §7 Q2).

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-six-core.mjs` — engine-free pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-six-panel.mjs` — exports the standard Spec 681 §5 descriptor:
  ```js
  export const actSixDescriptor = {
    act: 'VI',
    label: 'Act VI · The Opening of the Ways',
    canOpen(story, rawStory), // true iff (acts.V.started && acts.V.ended) || acts.VI.started
    mount(host),
  };
  ```
- `dist/world/act-six-exchange.mjs`, `act-six-routes.mjs`, `act-six-rain.mjs`, `act-six-journey.mjs`, `act-six-ending.mjs` — modular beat presenters (each <= 350 lines).
- `dist/world/act-six.css` — scoped styles (`#act-six` dialog, 44×44 px targets, zero overflow at 320 / 390 / 820 px).
- `dist/world/content/act-six.json` — English scenes, the 607-panel-reviewed French warning card strings, all 4 rain outcomes (3 plan scenes + plain scene), Hollis's letter (Page 6 in 3 reading levels), and seasonal ending lines (zero executable code).
- `test/world-act-six-checks.mjs` & `test/world-act-six-browser.py` — unit and Chromium Playwright verification suites.

### Pure core API (`dist/world/act-six-core.mjs`)

```js
export const WAYS = Object.freeze([
  {id: 'river-path', speed: 'fast', dryInRain: false, winterSafe: true},
  {id: 'bridge-road', speed: 'slow', dryInRain: true, winterSafe: true},
  {id: 'high-ford', speed: 'short', dryInRain: false, winterSafe: false},
]);
export const WARNING_CARDS = Object.freeze({
  correct: 'Le ruisseau monte. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongDirection: 'Le ruisseau baisse. L’eau arrivera chez vous demain matin. De la part de Willowbank.',
  wrongTime: 'Le ruisseau monte. L’eau arrivera chez vous ce soir. De la part de Willowbank.',
});

export function recommendDryWay(wayId)                 // 'bridge-road' → {ok: true}
export function checkBoardDeadline(arrivalHour, setupHours, guessHour) // 6 - 1 = 5 → {ok, latestHour}
export function checkWarningCard(choiceId)             // 'correct' → {ok, hint}
export function resolveRainScene(story, rawStory)      // → {scene: 'wall'|'sponge'|'some-of-each'|'plain', canOfferReplacement: boolean, unreadableNotice: boolean}
export function actSixWorldView(story, rawStory = story)
```

## 4. Renderer-free trace (planned `test/world-act-six-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start rejected | `startAct({acts: {V: {started: true}}}, 'VI')` | `null` (Act V must be ended) |
| 2. Exact 4-step sequence | Start → `sendRainWarning` (before plan) → `null`; `keepExchangePlan('full')` → `sendFirstParcel` (before warning) → `null`; `sendRainWarning` → `endAct('VI')` (before journey) → `null` | Rejects every out-of-order transition cleanly |
| 3. Plan switching before end | `keepExchangePlan(s, 'small')` → `keepExchangePlan(s, 'full')` | Succeeds while `!ended`; returns `null` after `ended` |
| 4. Rain scene with known plan | `resolveRainScene(sWithSponge, sWithSponge)` | `{scene: 'sponge', canOfferReplacement: false, unreadableNotice: false}` |
| 5. Rain scene with absent plan | `resolveRainScene(sAbsent, sAbsent)` → `chooseRainPlan(sAbsent, sAbsent, 'some-of-each')` | `canOfferReplacement: true`; choosing stores `acts.IV.plan = 'some-of-each'` once; choosing **Let the water come** writes nothing and plays `'plain'` |
| 6. Rain scene with later / malformed plan | Raw `acts.IV.plan = 'future'` or `7` or `undefined` (own key) | `{scene: 'plain', canOfferReplacement: false, unreadableNotice: true}`; `chooseRainPlan` returns `null`; raw plan survives local save via `mergeStory` |
| 7. Journey + Hollis's letter + Page 6 | `sendFirstParcel` → `endAct('VI')` | `acts.VI.journey === true`, `acts.VI.ended === true`, `acts.VI.page === true`; village banner becomes *"Willowbank, by Willow Brook. The Ways are open."* |

## 5. Integration seam, language provenance, and Five Tests (`666 §2`, `681 §5`)

- **Serialized integration seam (`681 §5`):** Ships `act-six-*.mjs` and `content/act-six.json` independently; serialized integration turn registers `actSixDescriptor` in `first-page.mjs`, adds new paths to `scripts/build-world-offline.mjs`, and regenerates `dist/world/offline-worker.js`.
- **French warning-card provenance:** Reuses verbatim the three French sentences reviewed by the 607 language panel on 2026-11-08 (`act-6.md:110–118`). Any wording changes or added audio readings require a fresh `LANG-PANEL` pass (`667 §5`).
- **Continuity gate (`681 §5`):** Review Hollis's entrance, the apprentice bridge beat, and all four rain scenes (including the plain fallback) for continuity with Acts I–V before merge.
- **Spec 666 Five Tests & curriculum boundary:**
  1. *Reason to act:* Establishing a lasting weekly exchange and warning Les Saules before the long rain arrives.
  2. *Object to manipulate:* Trade sorter, three-Way comparison map, attic/mill-board prep, French warning card builder, and parcel packer.
  3. *Optional help on separate material:* Worked **Show me** examples on separate routes/times/cards.
  4. *Different use:* All routes, clocks, and parcel packing remain replayable freely after Act VI ends.
  5. *Visible return:* Flood post gains *"Warned in time."*, Bramble ties ribbons on all three Ways, and Page 6 joins the Keeper's Pages.
- **No Marble atlas claim:** Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 6. Accessibility, offline, and acceptance checks

- **Accessibility:** Every route button, warning card, parcel slot, and Page 6 reading switch is >= 44 × 44 CSS px; keyboard-operable; visible focus moves to `#act-six` heading on open and returns to opener on close; reduced-motion renders calm rain stills; `scripts/check-child-copy.mjs` reports 0 review candidates.
- **Responsive & offline:** Zero horizontal overflow at **320, 390, and 820 px**; offline reload preserves every step of `acts.VI` and keeps raw later/malformed `acts.IV.plan` intact locally.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Post-ending village banner & ribbon visuals:** Update the valley header subtitle to *"Willowbank, by Willow Brook. The Ways are open."* immediately on `acts.VI.ended === true` while keeping map ribbon sprites optional until art is packed (recommended), or hold Act VI until bridge ribbon sprites are commissioned?
2. **Optional Hollis transcription line (`act-6.md:205–210`):** Keep this line omitted until a world-farm version of Spec 118's transcription case is admitted (recommended, zero Library coupling per 627 §5), or defer Act VI ending until that case exists?
