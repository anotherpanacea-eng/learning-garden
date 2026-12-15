# 681 · World story layer (Acts III–VI) and arriving later

**Draft architecture and build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `14e2a811`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Implements the shared world story-layer spine and Spec 249 arrival entrances planned in [spec 627 §4–§5](627-six-act-story-in-the-world.md), building on [spec 120](120-keeper-of-the-ways.md), [spec 249](249-story-arrivals.md), [spec 326](326-both-ways-across-willow-bridge.md), [spec 620](620-world-core-split.md), [spec 629](629-first-keepers-page.md), and [spec 666](666-learning-in-the-world.md).

**Goal.** Land one small, engine-free story-layer spine on the world farm so that Acts III, IV, V, and VI can each be built in parallel as independent act slices without colliding on save schema, contribution rules, page reveals, or newcomer arrival logic.

## 1. Observed at the pin (`14e2a811`)

- **World story record today.** `dist/world/first-page-core.mjs` (`readStory`, lines 6–25) keeps eleven flat keys on `progress.story`: `parcel`, `tables`, `page`, `show`, `celebrated`, `birthday`, `market`, `nile`, `garden`, `reading`, and `asked`. `openAt(story)` (lines 28–33) routes only through Act I (`storm`, `drying`, `supper`, `feast`) and the Act II map (`map`).
- **Act II ending today.** `dist/world/loft-core.mjs` (`offers`, `canCelebrate`, lines 4–11) requires `story.page === true` and at least three of `actTwoChapters` (`market`, `garden`, `birthday`, `show`), or `story.celebrated === true`. `dist/world/celebration.mjs` (`attachCelebration`) shows the party, Page 2 (`ledger`), and Nuria's upstream letter (`upstream()`, lines 40–49), which currently ends at `"To be continued…"`.
- **Save boundary.** `dist/world/farm-data.mjs` merges `round.story` over `previous.story` (`applyRound`, line 54), reads via `readStory` (`loadRound`, line 67), and exports known keys via `portableProgress` (line 107). Unknown keys under `story` survive local saves through `...previous.story` and are omitted on portable export. `dist/world/farm-panel.mjs` checks unsaved temporary-farm state in `visitNeedsCopy` (lines 387–394) and formats backup summaries in `progressPreview` (lines 40–62).
- **Old-app act rules already exist.** Engine-free rules and finite prose exist for all remaining acts in `dist/act-three-core.mjs` (`actThreeChapters = ['market', 'seeds', 'route', 'letters']`), `dist/act-four-core.mjs` (`actFourChapters = ['account', 'orchard', 'gazette', 'meeting']`, `actFourPlans = ['wall', 'sponge', 'some-of-each']`), `dist/act-five-core.mjs` (`actFivePaths = ['night-garden', 'gazette', 'sky-night', 'travelling-show', 'courier-route', 'sponge-again']`, `actFiveChanges = ['changed', 'kept']`), and `dist/act-six-core.mjs` (`actSixChapters = ['exchange', 'routes', 'long-rain', 'journey']`, `actSixPlans = ['full', 'small']`), backed by 19,038 words in `docs/content/120-story/`. Those cores depend on the old explorer-notebook schema (`keeper-story-core.mjs`, `progress-limits.mjs`) and cannot read `farm.progress.story` directly.
- **Owner decision (627 §5, 2026-12-12):** Option A — the world farm owns its own story independently of the Library's explorer save. A one-time local copy of an explorer's story into an empty farm is a separate, optional slice and must follow every rule in 627 §5.

## 2. World story schema (additive, code-only, lenient)

Keep all eleven existing Act I–II keys in `progress.story` **byte-identical in meaning and shape**. Add two optional keys under `progress.story`:

1. **`arrival`**: `{choice: 'storm' | 'mended' | 'letter', pages?: Array<'page1' | 'page2' | 'letter'>}` — records an explicit once-only Spec 249 arrival choice and which inherited backstory pages the player has explicitly opened (never fabricated on Join).
2. **`acts`**: an object keyed only by `'III' | 'IV' | 'V' | 'VI'`, where each act holds only closed-vocabulary codes:
   - **`acts.III`**: `{started?: true, offers?: Array<'market' | 'seeds' | 'route' | 'letters'>, ended?: true, page?: true}`
   - **`acts.IV`**: `{started?: true, offers?: Array<'account' | 'orchard' | 'gazette' | 'meeting'>, plan?: 'wall' | 'sponge' | 'some-of-each', mindChanged?: true, ended?: true, page?: true}`
   - **`acts.V`**: `{started?: true, path?: <actFivePaths code>, made?: true, change?: 'changed' | 'kept', limit?: <path-valid limit code>, ended?: true, page?: true}`
   - **`acts.VI`**: `{started?: true, offers?: Array<'exchange' | 'routes' | 'long-rain' | 'journey'>, plan?: 'full' | 'small', ended?: true, page?: true}`

### Lenient read & save-safety rules (`AGENTS.md`)

- **Independent field survival.** `readStory` validates each key independently. A malformed `acts.IV` or an unknown key under `acts` drops only that unreadable child; Act I–II keys, `arrival`, and all readable sibling acts stay open and intact.
- **No silent mutation of valid codes.** Arrays (`offers`, `arrival.pages`) keep only valid closed-vocabulary codes, deduplicated in canonical order; an empty filtered array omits the key.
- **No text, scores, or dates.** Every stored value is a closed code or `true`. No free text, no attempt counts, no timestamps, no learner evidence, no explorer IDs.
- **Older farms and older builds.** Farms without `arrival` or `acts` load identically to today (`openAt` unchanged). An older offline build loading a newer farm keeps unknown keys locally through `applyRound`'s `{...previous.story, ...round.story}` merge (`farm-data.mjs:54`).
- **One-way progression, no deletions needed.** Story milestones (`started`, `offers`, `ended`, `page`, `arrival.choice`) are never deleted once reached, so `applyRound`'s shallow story merge never resurrects cleared keys. For `acts` itself, `applyRound` merges `acts` one level deep (`{...previous.story.acts, ...round.story.acts}`) when both are plain objects so an older build's unknown act key is preserved alongside a new write.
- **Temporary farms and copy preview.** `visitNeedsCopy` (`farm-panel.mjs:387-394`) already checks `round.story` (line 392). `progressPreview` (`farm-panel.mjs:40-62`) adds concise summaries for readable `arrival` and ended/started Acts III–VI so a farm with only an explicit arrival or Act III–VI progress never shows `"No progress in this town."`.

## 3. Pure core contract (proposed `dist/world/story-layer-core.mjs`)

Imports only `./first-page-core.mjs` and `./loft-core.mjs` (never DOM, `window`, `fetch`, Phaser, or old-app explorer modules, per `620 §3`). All functions are pure and return new objects without mutating inputs.

```js
export const ARRIVALS = Object.freeze(['storm', 'mended', 'letter']);
export const INHERITED_READS = Object.freeze(['page1', 'page2', 'letter']);
export const ACT_CHAPTERS = Object.freeze({
  III: Object.freeze(['market', 'seeds', 'route', 'letters']),
  IV: Object.freeze(['account', 'orchard', 'gazette', 'meeting']),
  VI: Object.freeze(['exchange', 'routes', 'long-rain', 'journey']),
});
export const ACT4_PLANS = Object.freeze(['wall', 'sponge', 'some-of-each']);
export const ACT5_PATHS = Object.freeze([
  'night-garden', 'gazette', 'sky-night', 'travelling-show', 'courier-route', 'sponge-again',
]);
export const ACT5_CHANGES = Object.freeze(['changed', 'kept']);
export const ACT6_PLANS = Object.freeze(['full', 'small']);

export function readArrival(value)                // → {choice, pages?} | undefined
export function readActs(value)                   // → {III?, IV?, V?, VI?} | undefined
export function canChooseArrival(story)           // true iff no Act I-VI progress and no explicit arrival
export function chooseArrival(story, choice)      // once-only explicit Join; same choice = no-op; ineligible = null
export function markInheritedRead(story, item)    // explicit read of inherited page1|page2|letter; never fabricates earned acts
export function worldStoryView(story)             // derived status across Acts I-VI, inherited context, pages 1-6, next explicit actions
export function startAct(story, act)              // explicit start for 'III'|'IV'|'V'|'VI'; no-op if already started; null if prerequisite ending/arrival unmet
export function offerChapter(story, act, chapter) // records explicit chapter offer only when act is started; never credits prior free play
export function setActChoice(story, act, patch)   // bounded choice codes (Act IV plan/mindChanged, Act V path/made/change/limit, Act VI plan)
export function endAct(story, act)                // explicit ending action once act completion rule holds; never auto-triggers
export function revealPage(story, pageNumber)     // explicit Page 3|4|5|6 reveal once its act (or Page 4/5 opening rule) permits
```

### Shared rules enforced by `story-layer-core.mjs`

1. **Shared contribution rule (627 §4):**
   - `offerChapter(story, act, chapter)` succeeds **only** when `act` has explicitly `started === true` and `chapter` is in `ACT_CHAPTERS[act]`.
   - Playing an activity before its act starts (free visit) never calls `offerChapter` and is never retroactively credited when the act later starts (`666 §3.3`).
   - An offer records only that the player chose to bring that chapter to the story — never correctness, score, attempt count, or help usage.
2. **Per-act start, end, and page rules (reconciled with specs 120, 249, 326, 601–609):**
   - **Act III (`Beyond Willow Bridge`):** `canStart` when `story.celebrated === true` **or** `arrival.choice === 'letter'` (with explicit **Go upstream** inside the opened letter). `canEnd` when `started` and `offers.length >= 3` (any 3 of 4 chapters). Ending is explicit; **Page 3** (`acts.III.page`) requires explicit reveal after `acts.III.ended === true`.
   - **Act IV (`The Town Has Two Stories`):** `canStart` when `acts.III.ended === true` (and `acts.III.page === true` recommended in UI; `ended` suffices in core so an unread page never deadlocks). **Page 4** (Bramble's objection) opens on Act IV start/explicit reveal (`acts.IV.page`). `canEnd` when `started`, `plan` is chosen (`wall | sponge | some-of-each`), and at least 3 of 4 chapters are offered (including `meeting` or explicit plan choice). Ending is explicit; `mindChanged` records the guide's change of mind separately.
   - **Act V (`A Question of Your Own`):** `canStart` when `acts.IV.ended === true`. **Page 5** (*For the next Keeper*) opens explicitly once Act V starts (`acts.V.page`). `canEnd` when `started`, a `path` is chosen, `made === true`, `change` is `'changed' | 'kept'`, and a valid `limit` code for that `path` is recorded (matching `actFiveLimits` in `dist/act-five-core.mjs`). Ending is explicit.
   - **Act VI (`The Opening of the Ways`):** `canStart` when `acts.V.ended === true`. `canEnd` when `started` and at least 3 of 4 chapters are offered (including `long-rain` and `journey` or any 3 per explicit chapter rule — keep the exact 3-of-4 explicit rule consistent across Acts III and VI, with the missing-plan fallback in `long-rain` when `acts.IV.plan` is absent/unreadable!). **Page 6** (Hollis's letter) requires explicit reveal after `acts.VI.ended === true`.
   - **No locks and no downgrades:** Every stop and toy on the valley map stays open regardless of story state. Adding a 4th chapter offer after an act has ended never resets `ended` or `page`.
3. **Spec 249 arriving-later rules (`canChooseArrival`, `chooseArrival`, `markInheritedRead`):**
   - Eligible **only** when `story` has no `parcel`, `tables`, `page`, `show`, `celebrated`, `birthday`, `market`, `garden`, `asked`, `acts`, or `arrival` (reading preference `story.reading` and optional `story.nile` alone do **not** block eligibility, matching 249 §3).
   - `chooseArrival(story, 'storm')` writes `{arrival: {choice: 'storm'}}` and leaves the normal Act I storm → parcel flow intact.
   - `chooseArrival(story, 'mended')` writes `{arrival: {choice: 'mended'}}` only (no `parcel`, `tables`, or `page` written!). `worldStoryView` marks Act I as **Before you came** (`inherited.act1 = true`), makes inherited Page 1 readable via `markInheritedRead(story, 'page1')`, and lets Act II offers begin once Page 1 is explicitly read (`story.page === true || arrival.pages.includes('page1')`).
   - `chooseArrival(story, 'letter')` writes `{arrival: {choice: 'letter'}}` only (no `celebrated`, `page`, or `acts.III` written!). `worldStoryView` marks Acts I and II as **Before you came** (`inherited.act1 = true`, `inherited.act2 = true`), makes inherited Page 1, inherited Page 2, and the sealed upstream letter readable via explicit `markInheritedRead`, and lets **Go upstream** inside the opened letter start Act III.
   - Calling `chooseArrival` again with the same `choice` is a pure no-op returning the same story reference; calling with a different choice returns `null`.
   - Voluntary Act II play remains open after `letter` arrival (249 §4), keeping `arrival` intact so Notes distinguish **Before you came** from earned offers.

## 4. Renderer-free trace (planned unit test: `test/world-story-layer-checks.mjs`)

| Step | Call | Resulting state / view |
|---|---|---|
| Fresh farm | `worldStoryView(undefined)` | `canChooseArrival: true`, all acts unstarted, `pages: []` |
| Reading pref only | `canChooseArrival({reading: 'longer'})` | `true` (preferences are not progress) |
| Parcel started | `canChooseArrival({parcel: true})` | `false` (existing progress blocks new choice) |
| Join with letter | `s1 = chooseArrival({reading: 'longer'}, 'letter')` | `{reading: 'longer', arrival: {choice: 'letter'}}`; `inherited: {act1: true, act2: true}`; `acts.III` absent; `letterRead: false` |
| Same-choice no-op | `chooseArrival(s1, 'letter')` | returns `s1` (exact identity), no write |
| Different-choice refusal | `chooseArrival(s1, 'mended')` | `null` |
| Start Act III before opening letter | `startAct(s1, 'III')` | `null` (must open letter explicitly first) |
| Open upstream letter | `s2 = markInheritedRead(s1, 'letter')` | `arrival.pages: ['letter']`; `act3.canStart: true` |
| Start Act III | `s3 = startAct(s2, 'III')` | `acts.III: {started: true}`; `act3.canEnd: false` |
| Free-visit refusal (Act IV not started) | `offerChapter(s3, 'IV', 'orchard')` | `null` (cannot credit unstarted act) |
| Three Act III offers | `offerChapter` ×3 (`market`, `seeds`, `route`) | `acts.III.offers.length === 3`, `act3.canEnd: true`, `ended` still false |
| Duplicate offer | `offerChapter(..., 'market')` | no-op (length stays 3) |
| End Act III | `s4 = endAct(..., 'III')` | `acts.III.ended: true`, `page3Ready: true`, `page3Visible: false` |
| Reveal Page 3 | `s5 = revealPage(s4, 3)` | `acts.III.page: true`, `page3Visible: true`, `act4.canStart: true` |
| Fourth Act III offer after ending | `offerChapter(s5, 'III', 'letters')` | `offers.length === 4`, `ended: true` and `page: true` unchanged |
| Malformed sibling act | `readStory({celebrated: true, acts: {III: {started: true}, IV: 'broken'}})` | keeps `celebrated: true` and `acts.III: {started: true}`; drops only `acts.IV` |
| Act IV → V → VI progression | `startAct('IV')` → 3 offers + `setActChoice('IV', {plan: 'sponge'})` → `endAct('IV')` → `startAct('V')` → path/made/change/limit → `endAct('V')` → `startAct('VI')` → 3 offers → `endAct('VI')` → `revealPage(6)` | All six pages reachable with explicit actions and zero auto-triggers |

## 5. Parallel burndown contract (how Acts III–VI fan out after this spine lands)

Once this spine PR merges (1 small PR: `story-layer-core.mjs`, `first-page-core.mjs` delegation, `farm-data.mjs` deep-merge on `story.acts`, `farm-panel.mjs` preview, `story-arrivals.mjs` chooser panel, and unit/browser checks), **all four remaining acts can run as independent parallel burndown lanes**:

| Parallel lane | Exclusive runtime paths | Story-layer calls used | External gates |
|---|---|---|---|
| **Act III** (Spec 680) | `dist/world/act-three-*.mjs`, `content/market-rate.json`, `content/act-three.json` | `startAct('III')`, `offerChapter('III', ...)`, `endAct('III')`, `revealPage(3)` | Separate ES/FR `LANG-PANEL` for bilingual replies; `LG-97` replay gate |
| **Act IV** | `dist/world/act-four-*.mjs`, `content/act-four.json` | `startAct('IV')`, `revealPage(4)`, `offerChapter('IV', ...)`, `setActChoice('IV', {plan, mindChanged})`, `endAct('IV')` | 3 registered map overlays (Wall / Sponge / Some of Each) art selection |
| **Act V** | `dist/world/act-five-*.mjs`, `content/act-five.json` | `startAct('V')`, `revealPage(5)`, `setActChoice('V', {path, made, change, limit})`, `endAct('V')` | None beyond standard cross-vendor review |
| **Act VI** | `dist/world/act-six-*.mjs`, `content/act-six.json` | `startAct('VI')`, `offerChapter('VI', ...)`, `setActChoice('VI', {plan})`, `endAct('VI')`, `revealPage(6)` | Continuity review for Hollis, apprentice, and rain-plan overlays |
| **One-time Library copy** (627 §5) | `dist/world/story-copy-core.mjs`, `dist/world/story-copy.mjs` | Projects known fields from chosen `number-garden-v1:<id>` into empty farm story only | Independent 2-explorer/2-farm acceptance suite (627 §5) |

Each act lane registers its UI hooks cleanly via a single thin table in `first-page.mjs` / `celebration.mjs`, so act builds never fight over shared save logic or state transitions.

## 6. Host, accessibility, and offline boundaries

- **Arrival chooser UI (`story-arrivals.mjs`):** Quiet optional link on the first-page welcome/map view when `canChooseArrival(round.story)` holds (never an automatic popup or forced detour). Three native radio/button choices (**Begin with the storm**, **Arrive after the mending**, **Arrive with the letter from upstream**), Short/Longer preview toggle (visit-only, never mutates `story.reading`), explicit **Join this story** button (disabled until a choice is selected), and **Back** / Escape leaving `round.story` untouched.
- **Accessibility & offline:** 44 × 44 CSS px targets, visible focus moving to heading on open and returning to opener on close, keyboard navigation, reduced-motion stills, silent when muted, visible text for every spoken line, 320 / 390 / 820 px checks, and new modules registered in `scripts/build-world-offline.mjs`.
- **No film gating:** Ending films (such as Spec 634 on hold) stay optional everywhere; still + text endings are complete deliveries.

## 7. Upstream study and curriculum boundary

- **Refreshed 2026-12-15:** `kentlangley/Jane` `LESSONS.md` unchanged since [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (last edit `58b0436`, 2026-12-12); `withmarbleapp/os-taxonomy` `data/teaching-research.json` and `data/dependencies.json` unchanged at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (2026-11-30). Local Marble pin: `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Curriculum boundary:** Story progression is **not** learning evidence (Spec 120 §11, Spec 249 §2, Spec 627 §9). This spine claims zero Marble topics and makes no atlas or `topic-coverage.csv` changes. Each per-act teaching slice owns its own Five Tests and hard-prerequisite crosswalk.
- **Reused / studied:** Reuses the exact chapter, plan, and path code vocabularies from `dist/act-three-core.mjs` through `dist/act-six-core.mjs` and the `Before you came` arrival semantics from Spec 249. No upstream Jane or Marble code, prose, or assets are copied.

## 8. Acceptance checks (planned for the build slice)

- **Unit (`test/world-story-layer-checks.mjs`):** All §4 trace rows, `readStory`/`readArrival`/`readActs` lenient corruption tests, deep-merge preservation of unknown keys in `applyRound`, `makeCopy`/`previewCopy` round-trip, `progressPreview` for arrival-only and Act III–VI farms, and `loft-core.mjs` `offers`/`canCelebrate` compatibility with `arrival.choice === 'mended'` after explicit `page1` read.
- **Browser, Chromium (`test/world-story-layer-browser.py`):** Arrival chooser at 320 and 820 px (leave uncommitted, join each of the 3 paths, verify no fabricated Act I/II receipts, open inherited letter → **Go upstream** → start Act III), offline reload survival, and existing `test/world-first-page-browser.py` + `test/world-loft-browser.py` unchanged.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 9. Open questions for owner sign-off

1. **One-time Library story copy timing:** Keep 627 §5's one-time explorer → empty-farm copy as a separate follow-up PR right after this spine lands (recommended, to keep this PR small), or bundle it here?
2. **Act IV Page 4 & Act V Page 5 reveal timing:** Should Page 4 and Page 5 require an explicit "Open Page 4/5" button after starting their act (matching Pages 1–3 and 6, recommended for consistency), or display immediately on starting the act?
3. **Act VI completion rule:** Keep the uniform "any 3 of 4 chapters + explicit ending action" rule across Acts III and VI (recommended), or require `long-rain` specifically before `endAct('VI')`?
