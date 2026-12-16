# 684 · Act IV World Chapters (The Town Has Two Stories)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act IV (*The Town Has Two Stories*, [docs/content/120-story/act-4.md](../content/120-story/act-4.md)) and the existing Act IV rules ([dist/act-four-core.mjs](../../dist/act-four-core.mjs), [spec 352](352-act-four-opening.md), [spec 366](366-guide-changes-their-mind.md), [spec 601](601-act-four-orchard.md), [spec 602](602-act-four-meeting.md), [spec 603](603-act-four-gazette.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md), incorporating the dragons' roost stakes established in [spec 610](610-world-on-an-engine.md) and [spec 627](627-six-act-story-in-the-world.md).

## 1. Observed at the pin (`ba15a6ec`) and prerequisites

- **Build prerequisite — Spec 681 runtime:** `docs/specs/681-world-story-layer-and-arrivals.md` is merged on `ba15a6ec`; its runtime (`dist/world/story-layer-core.mjs` + child-preserving `mergeStory`) must land before implementing Act IV. Spec 681 reserves `progress.story.acts.IV = {started?, offers?: Array<'account' | 'orchard' | 'gazette'>, plan?: 'wall' | 'sponge' | 'some-of-each', ended?, page?}`, starts Act IV with Page 4 (`acts.IV.page = true`), refuses `keepActFourPlan` when `storyPlanKind(rawStory).kind` is `'later'` or `'malformed'` (before ending too), and requires a current known `plan` plus >= 2 distinct earlier chapters (`account`, `orchard`, `gazette`) before `endAct(story, 'IV')` freezes `plan`.
- **Old-app Act IV core & Rain Paths (`dist/act-four-core.mjs:11–193`, `dist/rain-paths-content.mjs:29`):** Fixes `actFourLiveChapters`, `actFourPlans`, strict one-variable tray comparisons (equal capacity and equal prior water when comparing surface covers), explicit mind-change matching (referring only to matching offered work, falling back to the librarian when no matching provenance exists), and Spec 366's three-beat guide arc (opening guess → intermediate check after account offer → ending revision).
- **Live Willowbank hosts on `ba15a6ec`:** Note that existing `garden-book.mjs` records Dot's sparrow sightings and `bookstall.mjs` hosts Lucie's Paris 1910 archive (`dist/world/art/archive-paris-1910-ph8646.jpg`, identical Git blob to `dist/assets/archive-paris-1910-ph8646.jpg`, CC0 Paris Musées in root `NOTICE`). Act IV therefore mounts its own dedicated free-play stop launchers rather than overloading unrelated existing toys.

## 2. World placement, ungated free-play access, and four-chapter arc

Every place on the valley map stays open on a fresh farm (`666 §3.3`, `681:101,112`).

- **Ungated free-play entrances (`valley.mjs` serialized integration):** Mount dedicated free-play launchers on **existing `valley.json` stops** while leaving existing toys intact: `cafe` (*Willowbank* — *Hollis's ledger* and *Meeting board*), `marsh` (*Old marsh* — *Two-tray water test*), and `paris` (*Paris archive* — *Gazette & Paris 1910* beside `#book-open`), completely independent of `actFourDescriptor.canOpen`. Pre-start visits play every tool in full with zero story writes and zero retroactive credit.

### Opening (Page 4 + Spec 366 Guide's three-beat arc)

1. **Opening guess:** Explicit **Continue** after Act III's Page 3 calls `startAct(story, 'IV')`, revealing **Page 4** (`Short`, `Longer`, `Water-stained original`) and pinning `{guide}`'s card **"Mostly the rain"** to the library door (`spec 366`).
2. **Intermediate beat (`spec 366`, receipt-only):** Appears **only after an explicit `'account'` offer** (`acts.IV.offers.includes('account')`) while Act IV is not yet ended (preserving the ending revision's precedence once `acts.IV.ended === true`), using the approved neutral Spec 366 line (`docs/specs/366-guide-changes-their-mind.md:45`: *"{guide} reads the card on the library door again. ‘Still my guess. I'll keep checking it.’"*).
3. **Ending revision:** At the ending, `{guide}` unpins *"Mostly the rain"* and writes *"It could be the rain and the Sponge together"* underneath, leaving the old guess visible.

### The three investigative chapters + the Town Meeting (with dragons' roost stakes)

| Chapter code | Story title (`act-4.md`) | Existing `valley.json` stop ID | Concrete world interaction (single source: `content/act-four.json` + `actTwoContent.page.rows`) | Explicit offer (only when `acts.IV.started`) |
|---|---|---|---|---|
| `account` | **The old map and Hollis's account** | `cafe` (*Willowbank*, `act-four-account.mjs`) | Order Pages 1, 2, and 4 on a timeline, derive flood counts directly from `actTwoContent.page.rows` (Page 2's authoritative ledger), AND compare those rows beside Nuria's rain-event decade table (`act-4.md:65`, preserving exact decade boundaries since years 21–30 straddle Year 22). | **Offer the ledger comparison** → `offerChapter(story, 'IV', 'account')` |
| `orchard` | **A puzzling change at the bottom of the orchard** | `marsh` (*Old marsh*, `act-four-orchard.mjs`) | Run the **controlled one-variable two-tray test** (equal `capacity: 8`, equal `priorStored: 2`, equal `newRain: 6`; only the surface cover varies between bare packed slope and reed-sponge tray), inspect exact stored vs runoff tokens, plus an optional visit-only *Saw vs Guessed* neighbor-note card sort. Offering `'orchard'` is enabled specifically from the completed two-tray comparison. | **Offer the tray comparison** → `offerChapter(story, 'IV', 'orchard')` |
| `gazette` | **The newspaper's two explanations** | `paris` (*Paris archive*, `act-four-gazette.mjs`) | Compare the *Willowbank Gazette*'s two competing headlines beside the real CC0 Paris 1910 flood photograph (`art/archive-paris-1910-ph8646.jpg`), explicitly keeping history and fiction separated: the Paris photograph **cannot settle either fictional Willowbank headline** — instead, the player assembles a factual photographic exhibit label stating only what the Paris source actually shows (observation vs inference). | **Offer the Gazette exhibit** → `offerChapter(story, 'IV', 'gazette')` |
| *(Meeting)* | **The proposal for the low fields** | `cafe` (*Willowbank*, `act-four-meeting.mjs`) | Hear Bramble's objection for the orchard keepers and weigh all three plans — **including the dragons' roost stakes** (`610:89,198`, `627:67,141`): **The Wall** (protects orchard & town, risks pushing water downstream toward Les Saules, and leaves the dragons keeping to the flooded island roost), **The Sponge** (restores marsh & gives the dragons a quiet wet roost near town, costs orchard trees/income), **Some of Each** (lower wall + smaller wet meadow balancing orchard, mill, and a shared edge roost). Optional visit-only worry cards. | `keepActFourPlan(story, rawStory, plan)` |

### Honest mind-change matching rule (with reachable librarian fallback & strict `visitWork` lifecycle)

Matching `act-4.md:139–144` and `act-four-core.mjs:186–193`, no character may refer to unoffered or unverified work, and **all three outcomes are reachable on valid 2-offer endings without adding learner evidence to the save**:

- **Strict `visitWork` creation & clearing rule:** `visitWork = {suppliedTray: boolean, ledgerRainCompare: boolean}` lives strictly in memory for the active farm visit. A flag is set to `true` **ONLY when the player clicks the explicit Offer button** (`offerChapter`) from the completed supplied tray comparison (`suppliedTray`) or completed ledger-vs-rain comparison (`ledgerRainCompare`) **during the current farm visit** — NEVER on an unoffered free-play replay! Both flags reset to `false` on reload and on every farm switch (`loadRound`).
- `selectMindChange(offers, visitWork = {suppliedTray: false, ledgerRainCompare: false})`:
  1. Returns `'orchard'` ONLY if `offers.includes('orchard') && visitWork.suppliedTray === true`.
  2. Else returns `'account'` ONLY if `offers.includes('account') && visitWork.ledgerRainCompare === true`.
  3. Else returns `'fallback'` (the librarian: *"We can keep a plan and write down what we still need to know."*). A stale pre-existing `offers: ['orchard']` combined with an unoffered tray replay (or reload) leaves `visitWork.suppliedTray === false` and cleanly plays `'fallback'`.

## 3. Pure core & single-source fixtures (`620 §3`, `681 §5`)

- `dist/world/content/act-four.json` is the **single authoritative source** for tray parameters, Nuria's rain-event decade tallies (`act-4.md:65`), plan descriptions (including dragons' roost stakes), worries, Page 4 text, and mind-change lines — while Page 2's flood-row counts stay derived directly from `actTwoContent.page.rows` (zero duplicated fixture constants across JS and JSON, `620 §3`).
- `dist/world/act-four-core.mjs` — pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-four-panel.mjs` — exports `actFourDescriptor = {act: 'IV', label: 'Act IV · The Town Has Two Stories', canOpen(story, rawStory), mount(host)}`.
- `dist/world/act-four-account.mjs`, `act-four-orchard.mjs`, `act-four-gazette.mjs`, `act-four-meeting.mjs`, `dist/world/act-four.css`.
- `test/world-act-four-checks.mjs` & `test/world-act-four-browser.py`.

### Pure core API (`dist/world/act-four-core.mjs`)

```js
// Unconfounded one-variable tray model (parameters loaded from content/act-four.json):
// Both trays share capacity = 8, priorStored = 2, newRain = 6.
// Cover infiltration cap is the sole manipulated variable: bare = 3, sponge = 6.
export function runTrayComparison(config)
// → {
//     bare:   {priorStored: 2, storedNew: 3, runoffNew: 3, emptySlots: 3}, // 3+3=6, 2+3+3=8
//     sponge: {priorStored: 2, storedNew: 6, runoffNew: 0, emptySlots: 0}, // 6+0=6, 2+6+0=8
//     conserved: true, capacityValid: true, singleVariableIsolated: true
//   }
export function classifyEvidenceCards(placements, fixture) // sorts Saw vs Guessed
export function selectMindChange(offers, visitWork)        // → 'orchard' | 'account' | 'fallback'
export function actFourWorldView(story, rawStory = story, visitWork = {})
// derives planKind (absent|known|later|malformed), canKeepPlan, canEnd, meetingFrozen, guideBeat, mindChangeSpeaker
```

## 4. Renderer-free trace (planned `test/world-act-four-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start rejected | `startAct({acts: {III: {started: true, ended: true}}}, 'IV')` | `null` (Page 3 required) |
| 2. Start Act IV | `s1 = startAct(afterPage3, 'IV')` | `acts.IV === {started: true, page: true}`; guide's `"Mostly the rain"` card active |
| 3. Unconfounded tray arithmetic | `runTrayComparison(json.trayFixture)` (`capacity: 8, priorStored: 2, newRain: 6, bareCap: 3, spongeCap: 6`) | `bare: {storedNew: 3, runoffNew: 3, emptySlots: 3}`, `sponge: {storedNew: 6, runoffNew: 0, emptySlots: 0}`; `conserved === true`, `capacityValid === true`, `singleVariableIsolated === true` |
| 4. Later & malformed raw plan guard | `keepActFourPlan(s1, {acts: {IV: {started: true, plan: 'future'}}}, 'wall')` AND `keepActFourPlan(s1, {acts: {IV: {started: true, plan: 7}}}, 'wall')` | Both return `null`; sibling writes (`offerChapter(..., 'account')`) preserve both `plan: 'future'` and `plan: 7` intact via `mergeStory` |
| 5. Meeting with 1 offer cannot end | Offer `'account'` + `keepActFourPlan(s, s, 'sponge')` → `endAct(s, 'IV')` | `null` (needs >= 2 distinct earlier chapters); switching to `'some-of-each'` succeeds before ending |
| 6. All three mind-change branches & replay regression | `selectMindChange(['account', 'orchard'], {suppliedTray: true})` → `'orchard'`; `selectMindChange(['account', 'gazette'], {ledgerRainCompare: true})` → `'account'`; starting from saved `offers: ['account', 'orchard']`, run reload + farm switch (`loadRound`, clearing `visitWork`), play an **unoffered** tray replay (confirming `visitWork.suppliedTray` remains `false`), then call `selectMindChange` → `'fallback'` | All 3 branches verified on valid 2-offer endings without storing learner evidence; actual unoffered replay after reload/farm switch never sets `visitWork` and plays the librarian fallback |
| 7. End + freeze + 3rd offer | `endAct(s2Offers, 'IV')` → `keepActFourPlan(..., 'wall')` → `offerChapter(..., 'gazette')` | `ended: true`; post-end plan change returns `null`; 3rd offer succeeds without unfreezing `plan` |

## 5. Upstream study, Five Tests, and curriculum boundary

- **Upstream study (`AGENTS.md:78–86`, `681:179`):** `kentlangley/Jane` `LESSONS.md` checked at [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (informed single-source declarative JSON fixtures separate from core rules; nothing imported); `withmarbleapp/os-taxonomy` checked at [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and local Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d` (informed isolating one variable in fair testing and separating observation from inference).
- **Curriculum classification & candidate crosswalk (zero atlas claims):** Story progression (`acts.IV` offers, plan, ending) is non-evidence story play (`120 §11`). Candidate Act IV activities align with Specs 601–603 and `curriculum/six-act-topic-plan.csv` strands: **S1** fair testing (`mt_qgb76wHN2X` with direct hard prerequisite `mt_Wa44s-f8Ws` — bridged in-scene by explicit "change one cover, keep rain and capacity equal" setup), **S1** Observation vs Interpretation (`mt_Hw70LI5xza`, consistent with Spec 603, for separating observed evidence from inference across *Saw vs Guessed* and the Paris photographic label), plus separate **E3** (reading & comparing competing headlines/claims in `gazette`) and **H1** (historical primary-source reading & timeline in `account` and the Paris 1910 archive) candidates. Full direct-prerequisite dispositions remain verified before any future `curriculum/topic-coverage.csv` proposal; this spec claims zero Marble topics. Paris 1910 photograph attribution remains bound to root `NOTICE` (CC0 Paris Musées).
- **Spec 666 Five Tests (changed-context use & playable returns):**
  1. *Reason to act:* Village flood dispute + meeting weighing orchard, mill, downstream Les Saules, and dragons' roost stakes.
  2. *Object to manipulate:* Timeline/count table (`account`), controlled two-tray cover test (`orchard`), Gazette/Paris exhibit label builder (`gazette`), and three-plan meeting board.
  3. *Optional help on separate material:* Independent worked **Show me** example per chapter leaving player inputs untouched.
  4. *Different use (changed context):* Observation-vs-inference (`S1 mt_Hw70LI5xza`) from *Saw vs Guessed* transfers to writing a factual photographic exhibit label for the Paris 1910 flood photograph (which records what the real historical photograph shows while explicitly **not** settling either fictional *Willowbank Gazette* headline); a separate changed-context fair-test transfer (e.g., testing another one-variable valley question) is explicitly deferred to a later S1 teaching slice under Spec 666 before any fair-test mastery/coverage claim is made.
  5. *Visible playable return:* The meeting board updates with the kept plan, `{guide}` revises their pinned library-door card on screen, and the kept plan directly governs Act VI's long-rain scene (`storyPlanKind`).
- **Serialized integration turn (`681 §5`):** Registers `actFourDescriptor`, ungated free-play launchers in `valley.mjs` (`cafe`, `marsh`, `paris`), `act-four.css`, and new runtime paths in `scripts/build-world-offline.mjs` + regenerated `dist/world/offline-worker.js` (`--check` passing).

## 6. Accessibility, copy scan, offline, and acceptance checks

- **Accessibility & copy scan:** >= 44 × 44 CSS px targets, keyboard-operable without drag-only gestures, visible focus management, reduced-motion instant tray states. `test/world-act-four-checks.mjs` invokes `scanCopySource` directly on `dist/world/content/act-four.json` and every `dist/world/act-four-*.mjs` file (0 review candidates).
- **Browser, Chromium (`test/world-act-four-browser.py`):** 320 / 390 / 820 px zero horizontal overflow; fresh-farm free play with zero retroactive credit; Page 4 opening + Spec 366 intermediate & ending guide beats; `plan: 'future'` and `plan: 7` surviving sibling writes and offline reload cleanly; meeting freeze after ending.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Optional meeting worry code:** Keep the plan's worry card visit-only in the first Act IV build (matching Spec 681's minimal `acts.IV` schema, recommended), or add an optional closed-code `acts.IV.worry` field in a schema addendum?
2. **Valley-map overlays for Wall / Sponge / Some of Each (`681 §5` owner art call):** Approve shipping Act IV first with the code-drawn meeting-board map overlay while deferring commissioned valley-map tile overlays to a follow-up art batch (recommended), or hold Act IV until all three valley-map tile overlays are selected and packed?
