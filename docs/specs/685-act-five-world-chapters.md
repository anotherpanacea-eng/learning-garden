# 685 · Act V World Chapters (A Question of Your Own)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act V (*A Question of Your Own*, [docs/content/120-story/act-5.md](../content/120-story/act-5.md)) and the existing Act V rules ([dist/act-five-core.mjs](../../dist/act-five-core.mjs), [spec 604](604-act-five-opening.md), [spec 605](605-act-five-projects.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md).

## 1. Observed at the pin (`ba15a6ec`)

- **Story-layer spine contract (`docs/specs/681-world-story-layer-and-arrivals.md`):** Merged on `ba15a6ec`. Reserves `progress.story.acts.V = {started?, path?, projects?: {[pathCode]: {made?, change?, limit?}}, kept?, ended?, page?}`.
  - `startAct(story, 'V')` requires `acts.IV.started && acts.IV.ended` and sets `acts.V.started = true` and `acts.V.page = true` (Page 5 — the blank pages headed *For the next Keeper*) together (matching Spec 604:9).
  - `chooseActFivePath(story, path)` switches `acts.V.path` freely before ending without touching any other path's record in `acts.V.projects[path]` (`act-five-core.mjs:71–74`).
  - `recordActFiveStep(story, path, step, value)` enforces **Make → Change → Limit** on the active path only; historical shape-valid codes (`/^[a-z][a-z0-9-]{0,63}$/`) survive locally via `mergeStory` and remain readable/bindable, while new writes validate against `ACT5_PATHS` / `ACT5_CHANGES` / `ACT5_LIMITS` and portable exports allowlist current codes only.
  - `endActFive(story, path)` binds `acts.V.kept = path` and `acts.V.ended = true` when `projects[path]` is complete (`made && change && limit`), freezing all subsequent Act V writes.
- **Old-app Act V core (`dist/act-five-core.mjs`, lines 8–99):** Fixes the six project paths (`night-garden`, `gazette`, `sky-night`, `travelling-show`, `courier-route`, `sponge-again`), two change codes (`changed`, `kept`), and three limit cards per path (18 total). Emphasizes that codes record only what the player chose to state — the story never scores or grades the project itself (`act-five-core.mjs:14–15`).

## 2. World placement and six-path project loop

Every place on the valley map stays open regardless of story state (`666 §3.3`). Switching paths or shrinking a project never loses prior steps on any other path.

### Opening (Page 5 — *For the next Keeper*)

- Explicit **Continue** after Act IV ends calls `startAct(story, 'V')`, separating the stack of blank pages headed *For the next Keeper* (`acts.V.page = true`).
- Presents the six village invitations on a calm board (`#act-five-paths`), letting the player preview any path before choosing (`chooseActFivePath`).

### Six paths, world stops, and three limit cards each (`ACT5_PATHS` / `ACT5_LIMITS`)

| Path code | Title (`act-5.md`) | World host & stop | Concrete Make interaction | Limit cards (`ACT5_LIMITS[path]`) |
|---|---|---|---|---|
| `night-garden` | **A night garden** | Orchard hedge / Dot's garden (`act-five-paths.mjs`) | Mark three closed flowers by day and log dusk/night visitors on a lantern observation strip (including zero-visitor nights). | `one-hedge` (*We only watched one hedge*), `fell-asleep` (*We fell asleep some nights*), `smallest-visitors` (*We couldn't see the smallest visitors*) |
| `gazette` | **The Willowbank Gazette** | Library / Bookstall (`act-five-paths.mjs`) | Assemble a front-page notice separating observed facts from opinion (including *Bramble Was Right* labeled as opinion) for Dot to deliver. | `few-people` (*We only asked a few people*), `news-after` (*Some news happened after we printed*), `column-unchecked` (*Bramble's column is not checked*) |
| `sky-night` | **A sky-watching night** | Brook mill roof (`act-five-paths.mjs`) | Sketch Moon shapes across nights beside Hollis's heron-cap telescope and schedule the 30-minute roof carry before dark. | `cloudy` (*Some nights were cloudy*), `one-roof` (*We only watched from one roof*), `blurry` (*The telescope is old and a bit blurry*) |
| `travelling-show` | **A travelling show** | Story Loft & Landing (`act-five-paths.mjs`) | Pack 18 puppets evenly across 3 boat boxes (`6` per box) and assemble a short Willowbank-to-Vadoalto welcome card. | `local-jokes` (*Some jokes only work in Willowbank*), `spanish-words` (*We didn't know all the Spanish words*), `one-town` (*Only one town has seen it so far*) |
| `courier-route` | **A new courier route** | Ribbon gate / Les Saules (`act-five-paths.mjs`) | Trace Bramble's grandmother's shortcut map to Les Saules, compute the 4-hour return timetable from 7:00, and mark the spring-flood risk spot. | `one-season` (*We only walked it in one season*), `goat` (*The goat may move*), `spring-floods` (*We don't know if it floods in spring*) |
| `sponge-again` | **The Sponge, again** | Orchard low corner (`act-five-paths.mjs`) | Record repeated frog/heron counts across two visits and place a 10 cm marked water post by the spreading reeds. | `daytime` (*We only counted in daytime*), `few-months` (*It's only been a few months*), `frogs-hide` (*Frogs hide*) |

### Shared six-beat loop & Ending (*A Question of Our Own*)

1. **Choose / Switch:** `chooseActFivePath(story, path)` — switching paths preserves every other path's `projects[other]` untouched.
2. **Make (`recordActFiveStep(story, path, 'made', true)`):** Complete or try the path's hands-on project workbench and tap **First version made** (never gated on score or perfection: *"First versions are supposed to be a bit wobbly."*).
3. **Show:** Displays the path's town response beat (`act-5.md` **Show** line — e.g., orchard keeper by lantern-light, three Gazette letters including one from the magpie, half the village on the mill roof, Vadoalto landing show, Léon's reply, Nuria asking to copy the survey).
4. **Change (`recordActFiveStep(story, path, 'change', 'changed' | 'kept')`):** Player explicitly chooses **Changed one thing** or **Kept it as it was** (both are equally honored).
5. **Keep a limit (`recordActFiveStep(story, path, 'limit', limitCode)`):** Player chooses one of the path's three honest limit cards (*"What can’t it tell us yet? Hollis always wrote that bit down."*).
6. **Bind into the Keeper's Pages (`endActFive(story, path)`):** Explicit **Bind this page** button binds `acts.V.kept = path` and `acts.V.ended = true`, freezing Act V writes and showing *A Question of Our Own* with the seasonal binding line (Spring / Summer / Autumn / Winter; display-only, never saved as a date).

## 3. Pure core & disjoint file layout (`681 §5`)

- `dist/world/act-five-core.mjs` — engine-free pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-five-panel.mjs` — exports the standard Spec 681 §5 descriptor:
  ```js
  export const actFiveDescriptor = {
    act: 'V',
    label: 'Act V · A Question of Your Own',
    canOpen(story, rawStory), // true iff (acts.IV.started && acts.IV.ended) || acts.V.started
    mount(host),
  };
  ```
- `dist/world/act-five-paths.mjs` — interactive Make/Show/Change/Limit project workbench across all six paths.
- `dist/world/act-five.css` — scoped styles (`#act-five` dialog, 44×44 px targets, zero overflow at 320 / 390 / 820 px).
- `dist/world/content/act-five.json` — English scenes, Page 5 opening, 6 path invitations/Show lines/limit cards, and seasonal binding lines (zero executable code).
- `test/world-act-five-checks.mjs` & `test/world-act-five-browser.py` — unit and Chromium Playwright verification suites.

### Pure core API (`dist/world/act-five-core.mjs`)

```js
export function checkPuppetPacking(boxes, total = 18)        // 3 equal boxes of 6 → {ok, sum, equal}
export function checkReturnClock(departHour, eachWayHours, guessHour) // 7 + 8 = 15 → {ok, expectedHour}
export function checkSurveyCounts(visit1, visit2)            // non-negative finite snapshot comparison
export function pathProgress(story, path)                    // → {made, change, limit, complete, historical}
export function actFiveWorldView(story, rawStory = story)    // derives active path, all 6 progress cards, bindable paths, kept summary
```

## 4. Renderer-free trace (planned `test/world-act-five-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Premature start rejected | `startAct({acts: {IV: {started: true}}}, 'V')` | `null` (Act IV must be ended) |
| 2. Start Act V | `s1 = startAct(afterAct4, 'V')` | `acts.V === {started: true, page: true}` (Page 5 visible) |
| 3. Out-of-order step rejected | `recordActFiveStep(s1, 'gazette', 'made', true)` (no active path) or `change` before `made` or `limit` before `change` | All return `null` |
| 4. Switch path preserves prior work | Choose `'gazette'` → Make → switch to `'sky-night'` → Make → Change (`'kept'`) → Limit (`'cloudy'`) | `projects.gazette.made === true` preserved untouched alongside completed `projects['sky-night']` |
| 5. Wrong path limit rejected | `recordActFiveStep(s, 'sky-night', 'limit', 'few-people')` | `null` (must belong to `ACT5_LIMITS['sky-night']`) |
| 6. Incomplete path cannot bind | `endActFive(s, 'gazette')` | `null` (`gazette` lacks `change` and `limit`) |
| 7. Historical codes bind cleanly | Started `gazette` with `{made: true, change: 'old-choice', limit: 'old-limit'}` | `pathProgress` reports `complete: true, historical: true`; `endActFive` binds `kept: 'gazette', ended: true` |
| 8. Post-end freeze | After `endActFive`, call `chooseActFivePath` or `recordActFiveStep` | Both return `null`; bound page stays immutable |

## 5. Integration seam, Five Tests, and curriculum boundary (`666 §2`, `681 §5`)

- **Serialized integration seam (`681 §5`):** Ships `act-five-*.mjs` and `content/act-five.json` independently; serialized integration turn registers `actFiveDescriptor` in `first-page.mjs`, adds new paths to `scripts/build-world-offline.mjs`, and regenerates `dist/world/offline-worker.js`.
- **Spec 666 Five Tests:**
  1. *Reason to act:* Blank pages headed *For the next Keeper* invite an inquiry chosen by the player.
  2. *Object to manipulate:* Hands-on path workbenches (flower strip, Gazette layout, Moon sketches, puppet boxes, shortcut map, 10 cm water post).
  3. *Optional help on separate material:* Worked **Show me** example per path on separate sample data.
  4. *Different use:* Players may explore or complete multiple paths before choosing which one to bind.
  5. *Visible return:* Bound project becomes Page 5's entry in the Keeper's Pages with its stated limit line.
- **No Marble atlas claim:** Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`; zero free-text notes, scores, or dates stored in `farm.progress.story` (only closed codes).
- **Spanish check (`travelling-show`):** Any Spanish welcome-card phrases (`perfecto`, etc.) beyond plain English require `LANG-PANEL` verification before merge (see §7 Q1).

## 6. Accessibility, offline, and acceptance checks

- **Accessibility:** All six path cards, workbench controls, Change buttons, and Limit cards are >= 44 × 44 CSS px; keyboard-operable without drag-only inputs; visible focus moves to `#act-five` heading on open and returns to opener on close; reduced-motion stills render immediately; `scripts/check-child-copy.mjs` reports 0 review candidates.
- **Responsive & offline:** Zero horizontal overflow at **320, 390, and 820 px**; offline reload preserves partial progress across multiple switched paths and the frozen bound project after ending.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **`travelling-show` Spanish welcome phrase:** Keep the initial Act V world build English-only on `travelling-show` (mentioning Nuria's Spanish help in narrative) until the shared bilingual `LANG-PANEL` pass runs (recommended), or gate Act V on a `LANG-PANEL` review for the welcome card?
2. **Multiple completed projects before binding:** Confirm allowing players to finish 2+ paths and choose which completed path to bind as `acts.V.kept` (matches Spec 681's `projects[path]` map, recommended), or lock binding to the active path only?
