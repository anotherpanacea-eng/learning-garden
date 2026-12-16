# 683 · Act III World Chapters (Beyond Willow Bridge)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act III (*Beyond Willow Bridge*, [docs/content/120-story/act-3.md](../content/120-story/act-3.md)) and the existing Act III rules ([dist/act-three-core.mjs](../../dist/act-three-core.mjs), [spec 326](326-both-ways-across-willow-bridge.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md), building alongside [spec 620](620-world-core-split.md), [spec 666](666-learning-in-the-world.md), and [spec 682](682-world-ink-dialogue-and-cutscenes.md).

## 1. Observed at the pin (`ba15a6ec`) and prerequisites

- **Build prerequisite — Spec 681 runtime:** `docs/specs/681-world-story-layer-and-arrivals.md` is merged on `ba15a6ec`, while its runtime (`dist/world/story-layer-core.mjs` and `farm-data.mjs` child-preserving `mergeStory`) must land before any Act III implementation PR merges. Spec 681 reserves `progress.story.acts.III = {letterOpened?, started?, offers?: Array<'market' | 'seeds' | 'route' | 'letters'>, ended?, page?}`, requires an explicitly opened upstream letter on both routes (`celebrated === true && acts.III.letterOpened === true` OR `arrival.choice === 'letter' && arrival.pages.includes('letter')`), unlocks ending at `distinct offers.length >= 3`, and requires explicit `revealPage(story, 3)` after `acts.III.started && acts.III.ended`.
- **Reconciliation with provisional Draft PR #673 (Spec 680, pinned at `944068d7`):** Draft PR #673 assigns **only the floating market (`market`)** to LG-98 Slice 1 and places the high ford (`route`) in Slice 3, subject to the LG-97 voluntary-replay gate (`681:153`). To eliminate any competing market implementation or unassigned chapter:
  - **Slice ownership:** Spec 680 Slice 1 owns the `market` chapter encounter if admitted first; Spec 683 defines the **shared Act III story envelope** (`act-three-panel.mjs`, opening, *Both Ways Across Willow Bridge* ending, Page 3 reveal) plus the remaining three chapters (`seeds`, `route`, `letters`), and specifies the compatible `market` contract only as a fallback if Spec 680 is superseded. The LG-97 voluntary-replay playtest gate (`681:153`) remains in force before expanding Act III production.
- **Old-app Act III core (`dist/act-three-core.mjs`, lines 9–98):** Defines `actThreeChapters = ['market', 'seeds', 'route', 'letters']`, requires 3 of 4 explicit contributions before `sendActThree`, and keeps `ways-page-revealed` (Page 3) as a separate explicit reveal.

## 2. World placement, ungated free-play access, and four-chapter arc

Every place on the valley map stays open on a fresh farm (`666 §3.3`, `681:101,112`).

- **Ungated free-play entrances (`valley.mjs` serialized integration):** Each chapter encounter mounts an always-available free-play entrance on an existing `valley.json` stop (`ferry` [Willow Bridge landing] for `market`, reusing Spec 680's existing ferry entrance when Spec 680 lands first — while Spec 683 owns the Act III voluntary `offerChapter(story, 'III', 'market')` integration that Spec 680 explicitly defers at pinned `944068d7:27,178,191,365`; `marsh` [Old marsh] for `seeds`; `ribbon` [Bramble’s gate] for `route`; `saules` [Les Saules] and `vadoalto` [Vadoalto] river post boards for `letters`), completely independent of `actThreeDescriptor.canOpen`. On a farm where `acts.III.started !== true`, all four encounters are playable in full from a fresh farm, their **Offer to Act III** buttons stay hidden/disabled, and free play never writes to `acts.III` or receives retroactive credit when Act III later starts.

| Chapter code (`ACT3_CHAPTERS`) | Story title (`act-3.md`) | Existing `valley.json` stop ID | Concrete world interaction | Explicit offer (only when `acts.III.started`) |
|---|---|---|---|---|
| `market` | **The floating market** | `ferry` *(reusing Spec 680 Slice 1's ferry entrance when admitted first; Spec 683 owns the voluntary Act III offer hook)* | Vadoalto traders bring bread, reed baskets, and dark honey. Compare explicit unit rates (`5 apples : 1 loaf`, `3 apple baskets : 2 reed bundles`) on a rate tray (fallback-only if Spec 680 is superseded). | **Offer this trade rate** → `offerChapter(story, 'III', 'market')` (owned by Spec 683 integration) |
| `seeds` | **The seed exchange** | `marsh` (*Old marsh*, `act-three-seeds.mjs`) | Nuria brings *carrizo* reed; pack apple seedlings in exact bundles of 4 (`perBundle === 4`) and compare wet-ground vs dry-ground plants beside the damp marsh edge. | **Offer the seed bundles** → `offerChapter(story, 'III', 'seeds')` |
| `route` | **The route by the high ford** | `ribbon` (*Bramble’s gate*, `act-three-route.mjs`) | Follow Bramble's grandmother's faded ribbons along the high ford, mark the cut fork, check the 45-minute crossing timetable from 8:00, and compare the flood-prone shortcut against the dry ribbon path. | **Offer the marked route** → `offerChapter(story, 'III', 'route')` |
| `letters` | **Letters up and down the river** | `saules` (*Les Saules*) & `vadoalto` (*Vadoalto*, `act-three-letters.mjs`) | Read Nuria's Spanish/English upstream letters and Léon's French/English downstream letters, assemble a reply card (`greeting`, `topic`, `question`) asking Vadoalto's storm flood-post mark, and compare Latin cognates (*río/rivière*, *agua/eau*, *puente/pont*). | **Offer the river letters** → `offerChapter(story, 'III', 'letters')` |

### Opening, Ending (*Both Ways Across Willow Bridge*), and Page 3 reveal

1. **Opening (`openUpstreamLetter` → `startAct(story, 'III')`):**
   - In the serialized integration turn, `celebration.mjs` keeps passive letter viewing completely write-free and retains `"To be continued…"` on earned replay until Act III starts (keeping `test/world-loft-browser.py:427–439` passing both assertions: `"To be continued…"` text AND unchanged IndexedDB records on passive view!). An explicit **Go upstream** button calls `openUpstreamLetter` + `startAct(story, 'III')` on click. On inherited `'letter'` arrival, opening the letter already records `arrival.pages: ['letter']`, enabling **Go upstream** directly.
2. **Ending (`endAct(story, 'III')`):**
   - Available once `acts.III.started === true` and `acts.III.offers.length >= 3` via explicit **Send the boats & seedlings** button.
   - Displays *Both Ways Across Willow Bridge* with the visit-month seasonal line (resolved from explicit `visitMonth` in the presenter; never persisted as a date).
3. **Keeper's Page 3 reveal (`revealPage(story, 3)`):**
   - Separate explicit **Open Page 3** button after `acts.III.ended === true` sets `acts.III.page = true`, opening Page 3 (`Short`, `Longer`, `Water-stained original`) and naming **Hollis**. Adding a 4th offer after ending preserves `ended: true` and `page: true`.

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-three-core.mjs` — pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-three-panel.mjs` — exports `actThreeDescriptor = {act: 'III', label: 'Act III · Beyond Willow Bridge', canOpen(story, rawStory), mount(host)}`.
- `dist/world/act-three-seeds.mjs`, `act-three-route.mjs`, `act-three-letters.mjs` (plus `act-three-market.mjs` only if Spec 680 Slice 1 is not used), `dist/world/act-three.css`, `dist/world/content/act-three.json`.
- `test/world-act-three-checks.mjs` & `test/world-act-three-browser.py`.

### Pure core API (`dist/world/act-three-core.mjs`)

```js
// Fallback-only market rate fixtures: used ONLY if Draft PR #673 (Spec 680 Slice 1) is superseded.
// When Spec 680 lands first, Spec 683 reuses Spec 680's ferry market runtime and adds the voluntary offer hook that Spec 680 defers.
export const TRADE_RATES = Object.freeze([
  {
    id: 'loaves',
    fromUnit: 'apple', fromPer: 5,
    toUnit: 'loaf', toPer: 1,
    cases: Object.freeze([{givenFrom: 5, expectedTo: 1}, {givenFrom: 10, expectedTo: 2}, {givenFrom: 15, expectedTo: 3}]),
  },
  {
    id: 'reeds',
    fromUnit: 'apple-basket', fromPer: 3,
    toUnit: 'reed-bundle', toPer: 2,
    cases: Object.freeze([{givenFrom: 9, expectedTo: 6}, {givenFrom: 12, expectedTo: 8}]),
  },
]);
export const SEED_BUNDLES = Object.freeze({perBundle: 4, totals: Object.freeze([8, 12, 16, 20])});
export const FORD_TIMETABLE = Object.freeze({departMinutes: 480, walkMinutes: 45});
export const RIVER_REPLY_SLOTS = Object.freeze(['greeting', 'topic', 'question']);
export const RIVER_REPLY_FIXTURES = Object.freeze({
  valid: Object.freeze({greeting: 'hola-nuria', topic: 'storm-post', question: 'how-high-vadoalto'}),
  wrongQuestion: Object.freeze({greeting: 'hola-nuria', topic: 'storm-post', question: 'weather-yesterday'}),
});

export function checkTradeRate(rateId, givenFrom, receivedTo) // fallback-only → {ok, fromUnit, toUnit, expectedTo, relation: 'exact'|'short'|'over'}
export function checkSeedBundles(total, bundles, perBundle)   // → {ok, product, wrongBundleSize, relation: 'exact'|'short'|'over'}
export function checkFordArrival(departMin, walkMin, guessMin) // → {ok, arrivalMin, diffMin}
export function checkRiverReply(cards)                        // → {ok, missingSlots, mismatchSlots} (feedback independent of story offer)
export function seasonCodeForMonth(visitMonth)                // 0..11 (Mar–May=spring, Jun–Aug=summer, Sep–Nov=autumn, Dec–Feb=winter)
export function actThreeWorldView(story, rawStory = story, visitMonth = 0)
// derives chapter badges, offer count, canEnd, canRevealPage, seasonCode (UI resolves text from content/act-three.json)
```

## 4. Renderer-free trace (planned `test/world-act-three-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Ungated free play before start | Complete `checkSeedBundles(12, 3, 4)` (and fallback `checkTradeRate('reeds', 9, 6)` or Spec 680 market) with `acts.III` absent | `ok: true`; `offerChapter(story, 'III', 'seeds') === null` and `offerChapter(story, 'III', 'market') === null` |
| 2. Start from earned & inherited routes | `startAct(openUpstreamLetter({celebrated: true}), 'III')` and `startAct(markInheritedRead({arrival: {choice: 'letter'}}, 'letter'), 'III')` | Both yield `acts.III.started === true`; inherited route leaves `celebrated` absent |
| 3. Positive & negative diagnostics | `checkSeedBundles(12, 3, 4)` (`ok: true`); `checkSeedBundles(12, 4, 3)` (`ok: false, wrongBundleSize: true`); `checkSeedBundles(12, 2, 4)` (`ok: false, relation: 'short'`); fallback `checkTradeRate('reeds', 9, 5)` (`ok: false, relation: 'short'`); `checkFordArrival(480, 45, 525)` (`ok: true`) & `checkFordArrival(480, 45, 520)` (`ok: false, diffMin: -5`); `checkRiverReply(RIVER_REPLY_FIXTURES.valid)` (`ok: true`) & `wrongQuestion` (`ok: false, mismatchSlots: ['question']`) | Every positive, off-by-one, and semantic negative case verified; reply feedback never blocks voluntary story offering |
| 4. Offer 3 distinct chapters + dup | Offer `route`, `market`, `market` (dup), `seeds` | `offers: ['market', 'seeds', 'route']`; duplicate is no-op; `canEnd: true` |
| 5. Explicit ending, seasons & Page 3 | `endAct(s, 'III')` → `revealPage(s, 3)`; `seasonCodeForMonth` for months `2, 5, 8, 11` | `ended: true` while `page` stays absent until `revealPage(s, 3)` sets `page: true`; months map to `'spring'`, `'summer'`, `'autumn'`, `'winter'` |
| 6. Optional 4th offer post-end | `offerChapter(sWithPage3, 'III', 'letters')` | `offers` has all 4 codes; `ended: true` and `page: true` stay intact |
| 7. New-write schema purity | Inspect newly written `acts.III` fields (without rejecting legacy numeric `story.tables`) | `acts.III` contains ONLY closed codes & `true`; zero scores, timestamps, or free text |

## 5. Upstream study, Five Tests, bilingual gates, and curriculum boundary

- **Upstream study (`AGENTS.md:78–86`, `681:179`):**
  - `kentlangley/Jane` `LESSONS.md` checked at [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (studied: finite declarative pack fixtures separate from runtime rules; nothing imported).
  - `withmarbleapp/os-taxonomy` checked at [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and local Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Curriculum classification & deferred teaching design (zero atlas claims):** This spec defines the **Act III story-progression envelope** (`acts.III` offers, *Both Ways* ending, Page 3 reveal) as non-evidence story play (`120 §11`, `681 §7`) and makes **zero** Marble atlas or `curriculum/topic-coverage.csv` claims. For planning orientation only, Act III's four chapters sit alongside `M3-III` (ratio and unit rate for `market`), earlier skills revisited in Act III from `M2-I` (equal groups for `seeds`, `docs/six-act-strands.md:87–89`) and `M5-II` (time for `route`, `docs/six-act-strands.md:121–122`), and the separate Spanish and French language programme strands (for `letters`) — while full candidate topic IDs, direct hard-prerequisite crosswalks (`curriculum/marble/dependencies.json`), and Spec 666 playable-return teaching claims are explicitly **reserved for each separately reviewed chapter teaching slice** (beginning with Spec 680 Slice 1 for `market`).
- **Playable return & cross-chapter handoff (`666 §2`):** Offering `seeds` adds a visible marsh-bundle acknowledgment line to Nuria's *carrizo* reed beat in Act IV's orchard low-corner scene (`act-4.md:50`) when `acts.III.offers.includes('seeds')`, while leaving the ordinary *carrizo* scene unchanged if `seeds` was skipped; offering `route` pins the player's marked ribbon tag onto the high-ford card in Act VI Chapter 2 (`act-6.md:44`) when `acts.III.offers.includes('route')`, while leaving the ordinary seasonal ford/bridge scene unchanged if `route` was skipped. Full instructional playable returns for each chapter's math/language sequence remain owned by its separately reviewed teaching slice.
- **Separate bilingual `LANG-PANEL` gates (`681:153`, `667:110`, `117:124–129`):** Spanish strings (Vadoalto market & Nuria's letters) and French strings (Léon's Les Saules letters) each require their own independent 3-provider `LANG-PANEL` review and recorded resolution before merge (never collapsed into a single combined language sign-off).
- **Serialized integration turn (`681 §5`):** Registers `actThreeDescriptor`, ungated stop entrances in `valley.mjs` (reusing Spec 680's `ferry` entrance + adding the deferred `offerChapter(story, 'III', 'market')` hook when Spec 680 lands first, plus `marsh`, `ribbon`, `saules`/`vadoalto`), **Go upstream** button in `celebration.mjs`, `act-three.css` link, and new runtime paths in `scripts/build-world-offline.mjs` + regenerated `dist/world/offline-worker.js` (`--check` passing).

## 6. Accessibility, copy scan, offline, and acceptance checks

- **Accessibility & copy scan:** >= 44 × 44 CSS px controls, focus management on open/close, Escape cancels cleanly, reduced-motion stills, visible text when muted. Because `scripts/check-child-copy.mjs` scans named files outside `dist/world/`, `test/world-act-three-checks.mjs` invokes `scanCopySource` directly on `dist/world/content/act-three.json` and every `dist/world/act-three-*.mjs` file (0 review candidates).
- **Browser, Chromium (`test/world-act-three-browser.py`):** Verifies 320 / 390 / 820 px zero horizontal overflow; fresh-farm ungated free play from each existing stop (including the reused `ferry` entrance when Spec 680 lands first plus `marsh`, `ribbon`, `saules`/`vadoalto`) with zero retroactive credit; voluntary `market` offer wired by Spec 683 on top of Spec 680's ferry encounter once Act III starts; incorrect river reply still permitting voluntary story offer; both entry routes (earned celebration with passive letter view keeping `"To be continued…"` and unchanged save until **Go upstream** is clicked, AND inherited `'letter'` arrival); explicit ending; offline reload **before** Page 3 reveal; separate Page 3 reveal; 4th offer after ending preserving `ended` & `page`; and unchanged `test/world-loft-browser.py` + `test/world-story-layer-browser.py`.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Relationship to Draft PR #673 (Spec 680):** Land Spec 680 Slice 1 (`market`) first and build Spec 683's story envelope + `seeds` / `route` / `letters` alongside it (recommended), or consolidate all four Act III chapters under Spec 683?
2. **Bilingual letters (`letters` chapter):** Run separate Spanish and French `LANG-PANEL` reviews before merging `act-three-letters.mjs` (recommended), or land the English scaffold first and add Spanish/French after their separate panels?
