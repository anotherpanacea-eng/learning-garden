# 684 · Act IV World Chapters (The Town Has Two Stories)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act IV (*The Town Has Two Stories*, [docs/content/120-story/act-4.md](../content/120-story/act-4.md)) and the existing Act IV rules ([dist/act-four-core.mjs](../../dist/act-four-core.mjs), [spec 352](352-act-four-opening.md), [spec 366](366-guide-changes-their-mind.md), [spec 601](601-act-four-orchard.md), [spec 602](602-act-four-meeting.md), [spec 603](603-act-four-gazette.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md).

## 1. Observed at the pin (`ba15a6ec`)

- **Story-layer spine contract (`docs/specs/681-world-story-layer-and-arrivals.md`):** Merged on `ba15a6ec`. Reserves `progress.story.acts.IV = {started?, offers?: Array<'account' | 'orchard' | 'gazette'>, plan?: 'wall' | 'sponge' | 'some-of-each', ended?, page?}`.
  - Starting Act IV (`startAct(story, 'IV')`) requires `acts.III.started && acts.III.ended && acts.III.page === true` and sets `acts.IV.started = true` and `acts.IV.page = true` (Page 4) together (matching Spec 352:39–41).
  - Keeping a plan (`keepActFourPlan(story, rawStory, plan)`) refuses writes when `storyPlanKind(rawStory).kind` is `'later'` or `'malformed'` (even before ending!) and freezes `acts.IV.plan` once `acts.IV.ended === true`.
  - Ending (`endAct(story, 'IV')`) requires `acts.IV.started === true && !acts.IV.ended`, a current known `plan`, and **at least 2 distinct earlier chapters** (`account`, `orchard`, `gazette`).
- **Old-app Act IV core (`dist/act-four-core.mjs`, lines 11–193):** Fixes `actFourLiveChapters = ['account', 'orchard', 'gazette']`, `actFourPlans = ['wall', 'sponge', 'some-of-each']`, explicit mind-change matching (`actFourMindChange`: only refers to a matching offered artifact, falling back to the librarian, while the guide always revises their own pinned `"Mostly the rain"` card per Spec 366), and a strict scientific boundary: the Rain Paths tray model uses invented water tokens and trays and never predicts real flood arrival times (`act-4.md:52`).
- **Live Willowbank hosts on `ba15a6ec`:** `bookstall.mjs` (Paris 1910 flood photograph `art/archive-paris-1910-ph8646.jpg`), `orchard.mjs` (Orchard stop), `garden-book.mjs` (wet corner observation), and `first-page.mjs` (Keeper's Pages ledger & map).

## 2. World placement, guide's guess, and four-chapter arc

Every place on the valley map stays open regardless of story state (`666 §3.3`). Free-play visits before `acts.IV.started === true` never call `offerChapter` or `keepActFourPlan`.

### Opening (Page 4 reveal + Guide's pinned guess)

- Explicit **Continue** after Act III's Page 3 calls `startAct(story, 'IV')`, revealing **Page 4** (`Short`, `Longer`, `Water-stained original` with its smudged word) and opening the village debate.
- Immediately after the opening (at both reading lengths, per Spec 366), `{guide}` pins a visible card reading **"Mostly the rain"** to the library door (`"I’ll put my guess up first, so I can’t pretend later."`). This card stays visible in the Act IV hub until the ending so `{guide}` can revise it openly on screen without claiming anything about the player's own choices.

### The three investigative chapters + the Town Meeting

| Chapter code | Story title (`act-4.md`) | World stop & host | Concrete world interaction | Story-layer write |
|---|---|---|---|---|
| `account` | **The old map and Hollis's account** | Library table (`act-four-account.mjs`) | Place Pages 1, 2, and 4 side by side on a timeline (Map → Year 22 Sponge drained → Fine harvest → Year 27 flood) and chart flood counts before vs after Year 22 to test sequence vs causation. | `offerChapter(story, 'IV', 'account')` |
| `orchard` | **A puzzling change at the bottom of the orchard** | Orchard low corner (`act-four-orchard.mjs`) | Compare two honest trays in a fair test (same new water tokens on bare slope vs reed-sponge tray), count stored vs runoff tokens, and sort three neighbor notes into *Saw* vs *Guessed*. Explicitly states model limits (tokens in trays, no clock or real river). | `offerChapter(story, 'IV', 'orchard')` |
| `gazette` | **The newspaper's two explanations** | Bookstall / Gazette board (`act-four-gazette.mjs`) | Inspect the *Willowbank Gazette*'s two competing headlines alongside the real CC0 Paris 1910 photograph (`art/archive-paris-1910-ph8646.jpg`), check what evidence backs each headline, and build an exhibit label that states only what the photograph shows. | `offerChapter(story, 'IV', 'gazette')` |
| *(Meeting)* | **The proposal for the low fields** | Library meeting board (`act-four-meeting.mjs`) | Hear Bramble's objection for the orchard keepers, inspect all three plans (**The Wall**, **The Sponge**, **Some of Each**) with their costs and protections, optionally read a worry card (visit-only unless worry persistence is separately admitted; see §7 Q1), and keep one plan. | `keepActFourPlan(story, rawStory, plan)` |

### Ending (*The Map We Changed*)

- Available via explicit **Close the meeting** button once `acts.IV.started === true`, `plan` is kept (`wall | sponge | some-of-each`), and `offers.length >= 2`.
- **Honest mind-change rule (`act-4.md:139–154`, `act-four-core.mjs:190–193`):**
  1. If `offers` includes `'orchard'`: the orchard keeper speaks about the two-tray model's limit (`"It only counts water in trays. I’ve changed my mind about what it tells us."`).
  2. Else if `offers` includes `'account'`: Pip speaks about Hollis's ledger vs rainfall intensity (`"The counts don’t tell us how heavy those rains were."`).
  3. Else (fallback): the librarian speaks (`"We can keep a plan and write down what we still need to know."`).
  4. **Always:** `{guide}` unpins *"Mostly the rain"*, writes *"Could be the rain and the Sponge together"* underneath while leaving the old guess visible (`spec 366`).
- Calls `endAct(story, 'IV')`, freezing `acts.IV.plan` and displaying the chosen plan's map overlay on the meeting board (and later on the valley map per §7 Q2). Adding the 3rd earlier chapter offer after ending stays open without unfreezing `plan` or resetting `ended`.

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-four-core.mjs` — engine-free pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-four-panel.mjs` — exports the standard Spec 681 §5 descriptor:
  ```js
  export const actFourDescriptor = {
    act: 'IV',
    label: 'Act IV · The Town Has Two Stories',
    canOpen(story, rawStory), // true iff (acts.III.started && acts.III.ended && acts.III.page) || acts.IV.started
    mount(host),
  };
  ```
- `dist/world/act-four-account.mjs`, `act-four-orchard.mjs`, `act-four-gazette.mjs`, `act-four-meeting.mjs` — chapter encounters & meeting board.
- `dist/world/act-four.css` — scoped styles (`#act-four` dialog, 44×44 px targets, 320 / 390 / 820 px zero overflow).
- `dist/world/content/act-four.json` — English scenes, Page 4 text (`short` / `longer` / `original`), meeting plans, worries, mind-change lines, and tray/ledger fixtures (zero executable code).
- `test/world-act-four-checks.mjs` & `test/world-act-four-browser.py` — unit and Chromium Playwright verification suites.

### Pure core API (`dist/world/act-four-core.mjs`)

```js
export const TRAY_MODEL = Object.freeze({capacity: 8, newRain: 6, barePrior: 5, spongePrior: 2});
export const LEDGER_SPLIT = Object.freeze({cutoffYear: 22, beforeCount: 2, afterCount: 5});

export function runTrayComparison(newRain, barePrior = 5, spongePrior = 2, capacity = 8)
// → {bare: {stored, runoff, empty}, sponge: {stored, runoff, empty}, conserved: boolean}
export function classifyEvidenceCards(placements) // sorts Saw vs Guessed against fixed fixture IDs
export function selectMindChange(offers)          // → 'orchard' | 'account' | 'fallback' (strictly matched to offered chapters)
export function actFourWorldView(story, rawStory = story)
// derives planKind (absent|known|later|malformed), canKeepPlan, canEnd, meetingFrozen, mindChangeSpeaker
```

## 4. Renderer-free trace (planned `test/world-act-four-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start rejected | `startAct({acts: {III: {started: true, ended: true}}}, 'IV')` | `null` (Page 3 required first) |
| 2. Start Act IV | `s1 = startAct(afterPage3, 'IV')` | `acts.IV === {started: true, page: true}`; Page 4 immediately readable; guide's `"Mostly the rain"` card active |
| 3. Conservation in tray model | `runTrayComparison(6, 5, 2, 8)` | `bare: {stored: 3, runoff: 3, empty: 0}`, `sponge: {stored: 6, runoff: 0, empty: 2}`, `conserved: true` (`stored + runoff === newRain` on both trays) |
| 4. Later / malformed raw plan guard | `keepActFourPlan(s1, {acts: {IV: {started: true, plan: 'future'}}}, 'wall')` | `null`; UI shows read-only notice ("This farm holds a plan from another version") and preserves raw `plan: 'future'` locally via `mergeStory` |
| 5. Meeting with 1 offer cannot end | Offer `'account'` + `keepActFourPlan(s, s, 'sponge')` → `endAct(s, 'IV')` | `null` (needs >= 2 distinct earlier chapters) |
| 6. Plan switch before ending | `keepActFourPlan(s, s, 'some-of-each')` | Succeeds (`plan: 'some-of-each'`) before `ended === true` |
| 7. 2nd offer + end + freeze | Offer `'orchard'` → `selectMindChange(['account', 'orchard'])` → `endAct(s, 'IV')` | `mindChange === 'orchard'`; `acts.IV.ended === true`; subsequent `keepActFourPlan(..., 'wall')` returns `null` |
| 8. Fallback mind-change | Offers `['gazette', 'account']` vs `['gazette']` | `'account'` when `account` offered without `orchard`; `'fallback'` (librarian) if neither `orchard` nor `account` offered |
| 9. Optional 3rd offer post-end | `offerChapter(ended, 'IV', 'gazette')` | `offers` has all 3 codes; `plan` remains frozen and `ended: true` stays intact |

## 5. Integration seam, art overlays, and Five Tests (`666 §2`, `681 §5`)

- **Serialized integration seam (`681 §5`):** Ships `act-four-*.mjs` and `content/act-four.json` independently; a serialized integration turn registers `actFourDescriptor` in `first-page.mjs`, adds new paths to `scripts/build-world-offline.mjs`, and regenerates `dist/world/offline-worker.js`.
- **Map overlays (`681 §5` external gate):** The three plan map overlays (**Wall**, **Sponge**, **Some of Each**) begin as code-drawn canvas layers on the meeting board (`act-four-meeting.mjs`) so Act IV can ship completely without waiting on commissioned valley tile overlays; commissioning registered valley-map tile overlays remains a separate owner art call.
- **Spec 666 Five Tests & curriculum boundary:**
  1. *Reason to act:* Village flood dispute + meeting decision with real trade-offs.
  2. *Object to manipulate:* Timeline/chart (`account`), two-tray water model (`orchard`), headline/source label cards (`gazette`), and three-plan meeting board.
  3. *Optional help on separate material:* Every chapter offers an independent worked **Show me** example leaving player placements untouched.
  4. *Different use:* Players can re-run tray comparisons with different starting wetness or test alternative headlines at any time.
  5. *Visible return:* The kept plan updates the meeting board map and feeds directly into Act VI's long-rain scene (`storyPlanKind`).
- **No Marble atlas claim:** Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`; real-photo attribution for Paris 1910 stays bound to root `NOTICE` (CC0 Paris Musées).

## 6. Accessibility, offline, and acceptance checks

- **Accessibility:** All plan cards, tray tokens, timeline slots, and evidence toggles are >= 44 × 44 CSS px; keyboard-operable without drag-only gestures; focus moves to `#act-four` heading on open and returns to opener on close; reduced-motion renders instant tray states; `scripts/check-child-copy.mjs` reports 0 review candidates.
- **Responsive & offline:** Tested at **320, 390, and 820 px** with zero horizontal overflow; offline reload preserves `acts.IV` offers, frozen plan, and unreadable/later raw plans via `mergeStory`.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Optional meeting worry code:** Keep the plan's worry card visit-only in the first Act IV world build (matching Spec 681's minimal `acts.IV` schema, recommended), or add an optional closed-code `acts.IV.worry` field in a schema addendum?
2. **Valley-map overlays for Wall / Sponge / Some of Each:** Ship Act IV first with the code-drawn meeting-board map overlay and commission valley-map tile art later (recommended), or hold Act IV until all three valley-map tile overlays are packed into `scenery.png`?
