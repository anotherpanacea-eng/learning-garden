# 685 · Act V World Chapters (A Question of Your Own)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act V (*A Question of Your Own*, [docs/content/120-story/act-5.md](../content/120-story/act-5.md)) and the existing Act V rules ([dist/act-five-core.mjs](../../dist/act-five-core.mjs), [spec 604](604-act-five-opening.md), [spec 605](605-act-five-projects.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md).

## 1. Observed at the pin (`ba15a6ec`), scope boundary, and prerequisites

- **Build prerequisite — Spec 681 runtime:** `docs/specs/681-world-story-layer-and-arrivals.md` is merged on `ba15a6ec`; its runtime (`dist/world/story-layer-core.mjs` + child-preserving `mergeStory`) must land before implementing Act V. Spec 681 reserves `progress.story.acts.V = {started?, path?, projects?: {[pathCode]: {made?, change?, limit?}}, kept?, ended?, page?}`, reveals Page 5 (`acts.V.page = true`) together with `startAct(story, 'V')` (with `revealPage(story, 5)` retained for recovery), preserves switched paths in `projects[path]`, validates new writes against current vocabularies while allowing shape-valid historical codes to be bound, and freezes Act V writes upon `endActFive(story, path)`.
- **Explicit scope boundary (`604:30`, `120:306`):** This spec covers **Act V story progression, the six-beat project journal (Choose → Ask → Make → Show → Change → Keep), and optional non-assessed story props**. It intentionally **defers** the `[new]` hours-clock activities (`act-5.md:109,167`) and any assessed curriculum exercises to separately reviewed teaching specs with their own Spec 666 Five Tests and Marble prerequisite crosswalks. No Marble topics are claimed here.
- **Old-app Act V core (`dist/act-five-core.mjs`, lines 8–99):** Fixes the six project paths (`night-garden`, `gazette`, `sky-night`, `travelling-show`, `courier-route`, `sponge-again`), two change codes (`changed`, `kept`), and 18 limit cards (3 per path). Codes record only what the player chose to state — never correctness, scores, or free text.

## 2. World placement, ungated free-play access, and six-beat project loop

Every place on the valley map stays open on a fresh farm (`666 §3.3`, `681:101,112`).

- **Ungated free-play entrance (`valley.mjs` serialized integration):** Mount an always-available **Blank Pages table** button at the existing `paris` (*Paris archive*) stop beside `#book-open` (`valley.mjs:627,747`), independent of `actFiveDescriptor.canOpen`. On a fresh farm before `acts.V.started === true`, players can browse all six village invitations and try any path's optional visit-only project prop freely with **zero story writes** and **zero retroactive credit** when Act V later starts. During and after Act V, the same entrance stays open for browsing and read-only replay without mutating `acts.V`.

### Opening (Page 5 — *For the next Keeper*)

- Explicit **Continue** after Act IV ends calls `startAct(story, 'V')`, separating the stack of blank pages headed *For the next Keeper* (`acts.V.page = true`). If a saved farm ever has `acts.V.started === true` without `acts.V.page`, the panel offers explicit recovery via `revealPage(story, 5)`.

### Six paths, optional visit-only props, and 18 limit cards (`ACT5_PATHS` / `ACT5_LIMITS`)

| Path code | Title (`act-5.md`) | World host | Optional visit-only story prop (never saved or exported) | Limit cards (`ACT5_LIMITS[path]`) |
|---|---|---|---|---|
| `night-garden` | **A night garden** | Orchard hedge | Fictional multi-night lantern flipbook (day flower markers + dusk/night moth cards, including zero-visitor nights). | `one-hedge`, `fell-asleep`, `smallest-visitors` |
| `gazette` | **The Willowbank Gazette** | Library / Bookstall | Front-page picture & headline layout card distinguishing observed news from *Bramble Was Right* (opinion). | `few-people`, `news-after`, `column-unchecked` |
| `sky-night` | **A sky-watching night** | Brook mill roof | Fictional Moon-shape sketch strip beside Hollis's heron-cap telescope (*hours clock deferred per §1*). | `cloudy`, `one-roof`, `blurry` |
| `travelling-show` | **A travelling show** | Story Loft & Landing | Boat-box puppet stage prop showing the show packed for Vadoalto (*English narrative; Spanish card deferred to `LANG-PANEL`*). | `local-jokes`, `spanish-words`, `one-town` |
| `courier-route` | **A new courier route** | Ribbon gate / Les Saules | Bramble's grandmother's folded shortcut map noting the goat and spring-flood warning (*hours clock deferred per §1*). | `one-season`, `goat`, `spring-floods` |
| `sponge-again` | **The Sponge, again** | Orchard low corner | Fictional two-visit reed & frog tally card beside a 10 cm marked post. | `daytime`, `few-months`, `frogs-hide` |

### Complete six-beat loop (`act-5.md:21–32`, `605:11`) & Ending (*A Question of Our Own*)

1. **Choose (Big or Small):** `chooseActFivePath(story, path)` — players may also toggle a visit-only *"Small version"* framing card (*"Big or small? Small is a whole project too."*, never saved). Switching paths preserves every other path's `projects[other]` untouched.
2. **Ask (spoken / offscreen beat, zero text collected):** `{guide}` poses *"What’s the one thing we’d need to find out first?"* alongside the path's question prompt so the player can name their question aloud or choose a suggested focus card (visit-only, never stored or exported).
3. **Make (`recordActFiveStep(story, path, 'made', true)`):** Try the optional visit-only prop (or make something offline on paper) and tap **First version made** — never gated on any score or completion check.
4. **Show:** Displays the path's town response scene (`act-5.md` **Show** beat).
5. **Change (`recordActFiveStep(story, path, 'change', 'changed' | 'kept')`):** Player chooses **Changed one thing** or **Kept it as it was** (both equally honored).
6. **Keep a limit (`recordActFiveStep(story, path, 'limit', limitCode)`):** Player chooses one of the path's three honest limit cards (*"What can’t it tell us yet? Hollis always wrote that bit down."*).
7. **Bind into the Keeper's Pages (`endActFive(story, path)`):** Any complete path whose ID is in `ACT5_PATHS` (whether active or inactive, including shape-valid historical `change`/`limit` step codes per `681 §3`) may be bound via explicit **Bind this page**, setting `acts.V.kept = path` and `acts.V.ended = true`, freezing Act V writes, and displaying the ending ***A Question of Our Own***. The visit-month seasonal binding line is shown only at the moment of binding (not fabricated on later reloads, since Spec 681 stores no ending season). If a farm is restored from a portable export where historical step codes were filtered out while `ended: true` remained, replay renders a neutral bound-page summary (*"Your project is bound into the Keeper's Pages."*) without mutating or losing `ended: true`.

### Temporary draft privacy & lifetime

All prop interactions (Moon sketch picks, lantern flipbook cards, Gazette layouts, frog counts, *"Small version"* toggle) live **strictly in memory for the current open dialog**. Switching paths resets the visit-only prop cleanly without touching saved `projects[path]` codes; closing or reloading discards all working drafts; **zero raw learner work, drawings, or free text ever enters IndexedDB or `makeCopy` portable exports**.

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-five-core.mjs` — pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-five-panel.mjs` — exports `actFiveDescriptor = {act: 'V', label: 'Act V · A Question of Your Own', canOpen(story, rawStory), mount(host)}`.
- `dist/world/act-five-paths.mjs` — six-beat project journal & optional visit-only props.
- `dist/world/act-five.css`, `dist/world/content/act-five.json`.
- `test/world-act-five-checks.mjs` & `test/world-act-five-browser.py`.

### Pure core API (`dist/world/act-five-core.mjs`)

```js
export function pathProgress(story, path) // → {made, change, limit, complete, historical}
export function bindablePaths(story)      // returns every path in ACT5_PATHS with complete === true (active or inactive, current or historical codes)
export function seasonCodeForMonth(visitMonth) // 0..11 → 'spring'|'summer'|'autumn'|'winter'
export function actFiveWorldView(story, rawStory = story, visitMonth = 0)
// derives pageNeedsRecovery (started && !page), active path, all 6 path summaries, bindablePaths, kept summary, frozen flag, seasonCode
```

## 4. Renderer-free trace (planned `test/world-act-five-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start rejected | `startAct({acts: {IV: {started: true}}}, 'V')` | `null` (Act IV must be ended) |
| 2. Start Act V & Page 5 recovery | `startAct(afterAct4, 'V')` → `{started: true, page: true}`; legacy `{acts: {V: {started: true}}}` → `pageNeedsRecovery: true`, `revealPage(s, 5)` restores `page: true` | Both normal start and recovery work deterministically |
| 3. Out-of-order & inactive writes rejected | `recordActFiveStep` without active path, `change` before `made`, `limit` before `change`, or wrong-path limit | All return `null` |
| 4. Switch path preserves prior work | Choose `'gazette'` → Make → switch to `'sky-night'` → Make → Change (`'kept'`) → Limit (`'cloudy'`) | `projects.gazette.made === true` preserved untouched alongside complete `projects['sky-night']` |
| 5. Active incomplete vs inactive complete historical bind | Active `'gazette'` (incomplete) returns `endActFive(..., 'gazette') === null`; inactive `'sky-night'` (known `ACT5_PATHS` ID with historical step codes `{made: true, change: 'old-choice', limit: 'old-limit'}`) is in `bindablePaths` and `endActFive(..., 'sky-night')` binds `kept: 'sky-night', ended: true` | Matches Spec 681 & `act-five-core.mjs` exact binding rules; neutral replay handles portable-filtered historical step details cleanly |
| 6. Second binding & post-end freeze | Complete **both** `'gazette'` and `'sky-night'`, bind `'sky-night'` via `endActFive(..., 'sky-night')`, then call `endActFive(..., 'gazette')`, `chooseActFivePath`, or `recordActFiveStep` | All return `null`; `acts.V.kept === 'sky-night'` and both project records remain unchanged |

## 5. Upstream study, serialized integration, and curriculum boundary

- **Upstream study (`AGENTS.md:78–86`, `681:179`):** `kentlangley/Jane` `LESSONS.md` checked at [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md); `withmarbleapp/os-taxonomy` checked at [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and local Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Curriculum boundary:** Classified as **story-progression play** (`120 §11`, `681 §7`) claiming zero Marble topics and making zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`. Standalone instructional activities (`[new]` hours clock, field survey teaching slices) remain separate, independently reviewed specs.
- **Serialized integration turn (`681 §5`):** Registers `actFiveDescriptor`, `paris` (*Paris archive* beside `#book-open`, `valley.mjs:627,747`) *Blank Pages table* free-play launcher, `act-five.css` stylesheet link in `dist/world/index.html`, and new paths in `scripts/build-world-offline.mjs` + regenerated `dist/world/offline-worker.js` verified via `node scripts/build-world-offline.mjs --check`.

## 6. Accessibility, copy scan, offline, and acceptance checks

- **Accessibility & copy scan:** >= 44 × 44 CSS px controls, keyboard-operable, visible focus management, reduced-motion stills. `test/world-act-five-checks.mjs` invokes `scanCopySource` directly on `dist/world/content/act-five.json` and every `dist/world/act-five-*.mjs` file (0 review candidates).
- **Browser, Chromium (`test/world-act-five-browser.py`):** 320 / 390 / 820 px zero horizontal overflow; fresh-farm ungated free play with zero story writes and zero retroactive credit; path switching & reload survival; Page 5 recovery; Ask beat with zero stored text; binding an inactive complete path; post-binding read-only replay; and portable export verification confirming zero temporary draft data leaks.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **`travelling-show` Spanish welcome card:** Keep the initial Act V build English-only on `travelling-show` until a dedicated Spanish `LANG-PANEL` pass runs (recommended), or gate Act V on that panel?
2. **Deferred `[new]` hours-clock jobs (`act-5.md:109,167`):** Confirm keeping both hours-clock activities out of Act V's story-progression build until separately specced and reviewed (recommended, matching Spec 604:30 & Spec 120:306).
