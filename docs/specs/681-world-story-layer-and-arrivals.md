# 681 · World story layer (Acts III–VI) and arriving later

**Draft architecture and build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `14e2a811`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Implements the shared world story-layer spine and Spec 249 arrival entrances planned in [spec 627 §4–§5](627-six-act-story-in-the-world.md), building on [spec 120](120-keeper-of-the-ways.md), [spec 249](249-story-arrivals.md), [spec 326](326-both-ways-across-willow-bridge.md), [spec 352](352-act-four-opening.md), [spec 604](604-act-five-opening.md), [spec 605](605-act-five-projects.md), [spec 609](609-act-six-ending.md), [spec 620](620-world-core-split.md), [spec 629](629-first-keepers-page.md), [spec 666](666-learning-in-the-world.md), and [spec 672](672-nile-cards.md).

**Goal.** Land one small, engine-free story-layer spine on the world farm so that Acts III, IV, V, and VI can each be built in parallel as independent act slices without colliding on save schema, contribution rules, page reveals, or newcomer arrival logic.

## 1. Observed at the pin (`14e2a811`)

- **World story record today.** `dist/world/first-page-core.mjs` (`readStory`, lines 6–25) keeps eleven flat keys on `progress.story`: `parcel`, `tables`, `page`, `show`, `celebrated`, `birthday`, `market`, `nile`, `garden`, `reading`, and `asked`. `openAt(story)` (lines 28–33) routes only through Act I (`storm`, `drying`, `supper`, `feast`) and the Act II map (`map`).
- **Act II offers and ending today.** All four Act II share sites currently check `round.story?.page` directly (`dist/world/orchard.mjs:145–150`, `dist/world/garden-book.mjs:91,159`, `dist/world/birthday.mjs:182–185`, `dist/world/loft.mjs:246–255`). `dist/world/loft-core.mjs` (`offers`, `canCelebrate`, lines 4–11) requires `story.page === true` and at least three of `actTwoChapters` (`market`, `garden`, `birthday`, `show`), or `story.celebrated === true`. `dist/world/celebration.mjs` (`attachCelebration`, line 93) opens only when `round.story?.celebrated === true` and displays the party, Page 2 (`ledger`), and Nuria's upstream letter (`upstream()`, lines 40–49), which currently ends with `"To be continued…"` (`test/world-loft-browser.py:427–439` asserts that text and unchanged save on opening the letter).
- **Save boundary.** `dist/world/farm-data.mjs` merges `round.story` over `previous.story` (`applyRound`, line 54), reads via `readStory` (`loadRound`, line 67), and exports known keys via `portableProgress` (lines 107, 113). Unknown top-level keys under `story` survive local saves through `...previous.story` and are omitted on portable export. `dist/world/farm-panel.mjs` checks unsaved temporary-farm state in `visitNeedsCopy` (lines 389–396; story check at line 392) and formats backup summaries in the private helper `progressPreview` (lines 40–62).
- **Old-app act rules already exist.** Engine-free rules and finite prose exist for all remaining acts in `dist/act-three-core.mjs` (`actThreeChapters = ['market', 'seeds', 'route', 'letters']`), `dist/act-four-core.mjs` (`actFourLiveChapters = ['account', 'orchard', 'gazette']`, `actFourPlans = ['wall', 'sponge', 'some-of-each']`), `dist/act-five-core.mjs` (`actFivePaths`, `actFiveChanges = ['changed', 'kept']`, `actFiveLimits`, `projects[path]`, `kept`), and `dist/act-six-core.mjs` (`actSixChapters`, `actSixPlans = ['full', 'small']`, `warned`, `journey`, `storyPlanKind`), backed by 19,038 whitespace-delimited words in `docs/content/120-story/` (including its README). Those cores depend on the old explorer-notebook schema (`keeper-story-core.mjs`, `progress-limits.mjs`) and cannot read `farm.progress.story` directly.
- **Owner decision (627 §5, 2026-12-12):** Option A — the world farm owns its own story independently of the Library's explorer save. A one-time local copy of an explorer's story into an empty farm is a separate, optional follow-up slice and must follow every rule in 627 §5.

## 2. World story schema (additive, code-only, lenient)

Keep all eleven existing Act I–II keys in `progress.story` **byte-identical in meaning and shape**. Add two optional keys under `progress.story`:

1. **`arrival`**: `{choice: 'storm' | 'mended' | 'letter', pages?: Array<'page1' | 'page2' | 'letter'>}` — records an explicit once-only Spec 249 arrival choice and which inherited backstory items the player has explicitly opened (never fabricated on Join).
2. **`acts`**: an object keyed only by `'III' | 'IV' | 'V' | 'VI'`, where each act holds only closed-vocabulary codes or `true`:
   - **`acts.III`**: `{letterOpened?: true, started?: true, offers?: Array<'market' | 'seeds' | 'route' | 'letters'>, ended?: true, page?: true}`
   - **`acts.IV`**: `{started?: true, offers?: Array<'account' | 'orchard' | 'gazette'>, plan?: 'wall' | 'sponge' | 'some-of-each', ended?: true, page?: true}`
   - **`acts.V`**: `{started?: true, path?: <pathCode>, projects?: {[pathCode]: {made?: true, change?: <code>, limit?: <code>}}, kept?: <pathCode>, ended?: true, page?: true}`
   - **`acts.VI`**: `{started?: true, plan?: <code>, warned?: true, journey?: true, ended?: true, page?: true}`

### Lenient read, raw eligibility, and child-preserving save rules (`AGENTS.md`)

- **Independent field survival.** `readStory` validates each key independently. A malformed `acts.IV`, an unreadable `acts.V.projects[path]`, or an unknown key under `acts` drops only that unreadable child from the readable view; Act I–II keys, `arrival`, and all readable sibling acts stay open and intact.
- **Raw arrival eligibility (never reopened by filtering or stale cache).** `farm-data.mjs:67` exposes only the filtered `round.story`, and `farm-panel.mjs:225–242,381` updates the cached `owner` asynchronously (and has no `owner` on temporary visits). Therefore, `loadRound` retains the raw `progress.story` snapshot (`round.storyRaw`) before filtering, and `canChooseArrival` always evaluates the **effective live story** (current `round` changes overlaid onto `round.storyRaw`, so any progress made during a temporary visit or before an async write settles immediately blocks eligibility). At **Join this story** commit, persistent farms perform a revision-checked write against the latest stored record (refusing stale Joins if another write landed), while temporary visits commit against live `round`. Any present `arrival` (even malformed) or non-empty `acts` (even containing only unknown act keys or non-plain objects) blocks `canChooseArrival` (Spec 249:25–37), while readable sibling fields remain usable. Reading preferences (`story.reading`) remain eligible. Allowing Nile-only activity (`story.nile` alone, with no other progress) to remain eligible is an explicit world adaptation supported by Spec 672:51.
- **Canonical deduplication and shape-readable historical codes.** Array fields (`offers`, `arrival.pages`) retain only valid closed-vocabulary codes, deduplicated in canonical order (so counts always reflect distinct valid chapter IDs; empty filtered arrays omit the key). For Act V, well-formed historical codes matching `pathCode` (`/^[a-z][a-z0-9-]{0,63}$/`) are preserved locally by `mergeStory` and remain shape-readable in `worldStoryView`, whereas **portable exports (`portableProgress` / `makeCopy`) strictly allowlist only current known codes** so exported backups stay minimal and valid across versions.
- **Child-preserving local merge (zero loss of later/unreadable fields).** Replacing `previous.story.acts.IV` wholesale with filtered `round.story.acts.IV` would erase a saved later-version plan (`{IV: {started: true, plan: 'future'}}`). `applyRound` instead calls a pure helper `mergeStory(previousRaw, nextWrite)` that merges `story`, `story.acts`, each known `story.acts[act]`, and `story.acts.V.projects[path]` **only for the specific keys explicitly written in this update**, preserving every untouched raw key and child locally (unknown top-level keys, unknown act keys, later-version codes, and unreadable sibling values). Portable exports (`portableProgress`) remain strictly allowlisted to readable current keys.
- **Absent vs known vs later vs malformed plan (Spec 120:266–279, `act-six-core.mjs:31–34,79–83`).** `storyPlanKind(rawStory)` inspects raw `acts.IV.plan` directly (not the filtered view) and classifies it into:
  - `'absent'` — `acts.IV` has no own `plan` key;
  - `'known'` — one of `['wall', 'sponge', 'some-of-each']`;
  - `'later'` — well-formed code (`/^[a-z][a-z-]{0,39}$/`) not in today's list;
  - `'malformed'` — any other value.
  The replacement meeting in Act VI `long-rain` is offered **only** when `kind === 'absent'`. Both `'later'` and `'malformed'` play the plain rain scene and **never** overwrite the stored `acts.IV.plan`.
- **No text, scores, or dates.** Every stored value is a closed code or `true`. No free text, no attempt counts, no timestamps, no learner evidence, no explorer IDs.
- **Temporary farms and copy preview.** `visitNeedsCopy` (`farm-panel.mjs:389–396`) already checks `round.story` (line 392). Extract a pure helper `formatProgressPreview(progress)` from private `progressPreview` (`farm-panel.mjs:40–62`) and add concise summaries for readable `arrival` and started/ended Acts III–VI so a farm with only an explicit arrival or Act III–VI progress never displays `"No progress in this town."`.

## 3. Pure core contract (proposed `dist/world/story-layer-core.mjs`)

Imports only `./first-page-core.mjs` and `./loft-core.mjs` (never DOM, `window`, `fetch`, Phaser, or old-app explorer modules, per `620 §3`). All functions are pure and return new objects without mutating inputs.

```js
export const ARRIVALS = Object.freeze(['storm', 'mended', 'letter']);
export const INHERITED_READS = Object.freeze(['page1', 'page2', 'letter']);
export const ACT3_CHAPTERS = Object.freeze(['market', 'seeds', 'route', 'letters']);
export const ACT4_CHAPTERS = Object.freeze(['account', 'orchard', 'gazette']);
export const ACT4_PLANS = Object.freeze(['wall', 'sponge', 'some-of-each']);
export const ACT5_PATHS = Object.freeze([
  'night-garden', 'gazette', 'sky-night', 'travelling-show', 'courier-route', 'sponge-again',
]);
export const ACT5_CHANGES = Object.freeze(['changed', 'kept']);
export const ACT5_LIMITS = Object.freeze({
  'night-garden': ['one-hedge', 'fell-asleep', 'smallest-visitors'],
  gazette: ['few-people', 'news-after', 'column-unchecked'],
  'sky-night': ['cloudy', 'one-roof', 'blurry'],
  'travelling-show': ['local-jokes', 'spanish-words', 'one-town'],
  'courier-route': ['one-season', 'goat', 'spring-floods'],
  'sponge-again': ['daytime', 'few-months', 'frogs-hide'],
});
export const ACT6_PLANS = Object.freeze(['full', 'small']);

export function readArrival(value)                      // → {choice, pages?} | undefined
export function readActs(value)                         // → {III?, IV?, V?, VI?} | undefined
export function hasPageOneRead(story)                   // true iff story.page === true || arrival.pages includes 'page1'
export function canChooseArrival(rawStory)              // inspects raw story; false if any progress, malformed arrival, or non-empty acts
export function chooseArrival(rawStory, choice)         // once-only explicit Join; same choice = no-op; ineligible = null
export function markInheritedRead(story, item)          // explicit read of inherited page1|page2|letter; never fabricates earned acts
export function openUpstreamLetter(story)               // explicit upstream-letter open on earned or inherited route
export function storyPlanKind(rawStory)                 // → {kind: 'absent'|'known'|'later'|'malformed', plan}
export function worldStoryView(story, rawStory = story) // derived status across Acts I-VI, inherited context, pages 1-6, next explicit actions
export function startAct(story, act)                    // explicit start for 'III'|'IV'|'V'|'VI'; no-op if already started; null if prereq unmet
export function offerChapter(story, act, chapter)       // Acts III & IV earlier chapters only; requires act started; never credits free play
export function keepActFourPlan(story, rawStory, plan)  // Act IV plan choice while started & not ended; refuses if raw plan is later/malformed; frozen once ended
export function chooseActFivePath(story, path)          // switches active path before Act V ends; preserves other paths in projects[path]
export function recordActFiveStep(story, path, step, value) // Make → Change → Limit on active path only; frozen after Act V ends
export function endActFive(story, path)                 // binds kept = path and ended = true iff projects[path] is complete (Make+Change+Limit)
export function keepExchangePlan(story, plan)           // Act VI exchange plan ('full'|'small') while started
export function sendRainWarning(story)                  // Act VI long-rain warning (acts.VI.warned = true) once exchange plan is kept
export function chooseRainPlan(story, rawStory, plan)   // Act VI replacement Act IV plan ONLY when warned && storyPlanKind(rawStory).kind === 'absent'
export function sendFirstParcel(story)                  // Act VI first journey (acts.VI.journey = true) once warned === true
export function endAct(story, act)                      // explicit ending for 'III'|'IV'|'VI' (Act VI = explicit reading of Hollis's letter + Page 6)
export function revealPage(story, pageNumber)           // explicit Page 3 reveal after Act III ended; idempotent recovery for Pages 4, 5, 6
export function mergeStory(previousRaw, nextWrite)      // child-preserving local merge for farm-data.mjs applyRound
```

### Shared rules enforced by `story-layer-core.mjs`

1. **Derived Page 1 predicate & inherited navigation (`first-page.mjs:80,153–163,257–283`, `celebration.mjs:93`):**
   - `hasPageOneRead(story)` is the single predicate used across `loft-core.mjs` (`offers`, `canCelebrate`) and all four Act II share sites (`orchard.mjs:145–150`, `garden-book.mjs:91,159`, `birthday.mjs:182–185`, `loft.mjs:246–255`).
   - **Unread inherited landing (`first-page.mjs`):** `openAt(story)` routes `'mended'` and `'letter'` to `'map'` (never `'storm'`), and `first-page.mjs` renders an explicit **Before you came** inherited summary card rather than immediately showing Page 1 as read or hiding Page 2 / the upstream letter behind `story.celebrated`. From that landing, the player chooses explicit buttons to open inherited Page 1 (`markInheritedRead(story, 'page1')`), and on `'letter'` also inherited Page 2 (`markInheritedRead(story, 'page2')`) and the inherited upstream letter (`markInheritedRead(story, 'letter')`). Discovery replay remains read-only and never fabricates `parcel`, `tables`, `page`, or `celebrated`.
   - **`celebration.mjs:93` split:** Separates **inherited Act II viewing** (allowed when `arrival.choice === 'letter'` to inspect inherited Page 2 and the upstream letter without setting `story.celebrated = true`) from **earned celebration replay** (`story.celebrated === true`).
   - A player arriving with `'mended'` explicitly opens inherited Page 1 (`markInheritedRead(story, 'page1')`), makes three genuine Act II offers, and celebrates voluntarily to earn `story.celebrated === true`.
2. **Shared contribution rule (627 §4):**
   - `offerChapter(story, act, chapter)` succeeds **only** when `act` has explicitly `started === true` and `chapter` is in `ACT3_CHAPTERS` (for `'III'`) or `ACT4_CHAPTERS` (for `'IV'`).
   - Duplicate offers for an already-offered chapter are pure no-ops; `offers` stores deduplicated distinct chapter IDs in canonical order so completion thresholds always count distinct valid chapters.
   - Playing an activity before its act starts (free visit) never calls `offerChapter` and is never retroactively credited when the act later starts (`666 §3.3`).
   - An offer records only that the player chose to bring that chapter to the story — never correctness, score, attempt count, or help usage.
3. **Per-act start, progression, end, and page rules (reconciled with specs 120, 249, 326, 352, 604–609 and `act-three..six-core.mjs`):**
   - **Act III (`Beyond Willow Bridge`):** Requires an **explicitly opened upstream letter** on **both** routes (Spec 326:34): either (`story.celebrated === true` and `openUpstreamLetter` recorded `acts.III.letterOpened === true`) OR (`arrival.choice === 'letter'` and `arrival.pages` includes `'letter'`). `startAct(story, 'III')` is explicit (**Go upstream** inside the opened letter). `worldStoryView` preserves already-reached `acts.III` independently if an earlier Act I/II key is unreadable. `canEnd` holds when `acts.III.started === true` and distinct `offers.length >= 3` (any 3 of `market | seeds | route | letters`). Ending is explicit (`acts.III.ended = true`); **Page 3** (`acts.III.page`) requires explicit `revealPage(story, 3)` after `acts.III.started === true && acts.III.ended === true`.
   - **Act IV (`The Town Has Two Stories`):** `canStart` requires `acts.III.started === true && acts.III.ended === true && acts.III.page === true` (ended Act III plus visible Page 3, matching `act-four-core.mjs:145`). Adopting Spec 352:39–41, explicit **Continue** (`startAct(story, 'IV')`) starts Act IV and reveals **Page 4** (`acts.IV.page = true`) together (`revealPage(story, 4)` stays available as an idempotent recovery call if `started && !page`). The meeting IS the plan choice (`keepActFourPlan(story, rawStory, plan)`): matching `act-four-core.mjs:143`, `keepActFourPlan` refuses writes when `storyPlanKind(rawStory).kind` is `'later'` or `'malformed'` (preserving unreadable/later plans even before ending!), and freezes `acts.IV.plan` once `acts.IV.ended === true`. `canEnd` holds when `acts.IV.started === true && !acts.IV.ended`, a current known `plan` is kept (`wall | sponge | some-of-each`), and **at least 2 distinct earlier chapters** (`account | orchard | gazette`) have been offered (`act-four-core.mjs:140–145`). Ending is explicit.
   - **Act V (`A Question of Your Own`):** `canStart` requires `acts.IV.started === true && acts.IV.ended === true`. Adopting Spec 604:9, explicit **Continue** (`startAct(story, 'V')`) starts Act V and reveals **Page 5** (`acts.V.page = true`) together (`revealPage(story, 5)` stays idempotent recovery). `chooseActFivePath` switches `acts.V.path` before ending without touching other paths' records under `acts.V.projects[path]` (Spec 605:35–50, `act-five-core.mjs:71–98`). `recordActFiveStep` enforces **Make → Change → Limit** on the active path only; new writes validate against current `ACT5_PATHS` / `ACT5_CHANGES` / `ACT5_LIMITS`, while earlier well-formed saved codes are retained locally by shape (`pathCode`) without erasure (and omitted from portable allowlisted exports). `endActFive(story, path)` succeeds only when `acts.V.started === true && !acts.V.ended` and `projects[path]` is complete (`made && change && limit`), binds `acts.V.kept = path` and `acts.V.ended = true`, and freezes all Act V path and project writes.
   - **Act VI (`The Opening of the Ways`):** `canStart` requires `acts.V.started === true && acts.V.ended === true`. Matching Spec 120:98, `act-6.md:13`, Spec 609:9, and `act-six-core.mjs:36–51`, Chapter 1 (`exchange`) is an opening scene, and completion requires `acts.VI.started === true` plus the exact four-step sequence:
     1. **Keep exchange plan:** `keepExchangePlan(story, 'full' | 'small')` → `acts.VI.plan` (may switch while started and not ended; an earlier-version saved code is read as no current plan and preserved until explicitly replaced).
     2. **Send long-rain warning:** `sendRainWarning(story)` → `acts.VI.warned = true` (requires `acts.VI.started === true` and a current kept exchange plan). Only after `warned === true` and ONLY if `storyPlanKind(rawStory).kind === 'absent'`, `chooseRainPlan` may store an Act IV plan once.
     3. **Send first parcel:** `sendFirstParcel(story)` → `acts.VI.journey = true` (requires `acts.VI.started === true && warned === true`).
     4. **Read Hollis's letter (ending + Page 6):** `endAct(story, 'VI')` requires `acts.VI.started === true && !acts.VI.ended && plan !== null && warned === true && journey === true`; explicit reading of Hollis's letter sets `acts.VI.ended = true` and `acts.VI.page = true` together!
   - **No locks and no downgrades:** Every stop and toy on the valley map stays open regardless of story state. Adding a 4th Act III offer or 3rd Act IV offer after ending never resets `ended` or `page`.
4. **Spec 249 arriving-later rules (`canChooseArrival`, `chooseArrival`, `markInheritedRead`):**
   - `chooseArrival(rawStory, 'storm')` writes `{arrival: {choice: 'storm'}}` and leaves the normal Act I storm → parcel flow intact.
   - `chooseArrival(rawStory, 'mended')` writes `{arrival: {choice: 'mended'}}` only (no `parcel`, `tables`, or `page` written). `worldStoryView` marks Act I as **Before you came** (`inherited.act1 = true`), makes inherited Page 1 readable via `markInheritedRead(story, 'page1')`, and unlocks Act II offers via `hasPageOneRead(story)`.
   - `chooseArrival(rawStory, 'letter')` writes `{arrival: {choice: 'letter'}}` only (no `celebrated`, `page`, or `acts.III` written). `worldStoryView` marks Acts I and II as **Before you came** (`inherited.act1 = true`, `inherited.act2 = true`), makes inherited Page 1, inherited Page 2, and the sealed upstream letter readable via explicit `markInheritedRead`, and lets **Go upstream** inside the opened letter start Act III. Voluntary Act II play stays open without erasing `arrival`.
   - Same-choice `chooseArrival` is an identity no-op; different-choice or ineligible `chooseArrival` returns `null`.

## 4. Renderer-free trace (planned unit test: `test/world-story-layer-checks.mjs`)

| Step | Call | Resulting state / view |
|---|---|---|
| Fresh farm | `worldStoryView(undefined)` | `canChooseArrival: true`, all acts unstarted, `pages: []` |
| Reading pref / Nile-only | `canChooseArrival({reading: 'longer', nile: true})` | `true` (preferences and Nile card toy do not block arrival) |
| Malformed arrival or unknown acts | `canChooseArrival({arrival: 'bad'})`, `canChooseArrival({acts: {VII: {started: true}}})` | `false` on both (filtering never reopens a committed/unreadable arrival) |
| Join with mended | `m1 = chooseArrival({}, 'mended')` | `{arrival: {choice: 'mended'}}`; `openAt(m1) === 'map'`; `hasPageOneRead(m1) === false` |
| Inherited Page 1 → Act II offers | `m2 = markInheritedRead(m1, 'page1')` | `hasPageOneRead(m2) === true`; all 4 Act II share sites & `loft-core.mjs` accept offers; `celebrated` still false until 3 genuine offers + voluntary celebration |
| Join with letter | `s1 = chooseArrival({reading: 'longer'}, 'letter')` | `{reading: 'longer', arrival: {choice: 'letter'}}`; `inherited: {act1: true, act2: true}`; `acts.III` absent; `letterRead: false` |
| Same-choice / different-choice | `chooseArrival(s1, 'letter')` / `chooseArrival(s1, 'mended')` | exact `s1` no-op / `null` |
| Start Act III before letter open | `startAct(s1, 'III')` and `startAct({celebrated: true}, 'III')` | `null` on **both** routes until upstream letter is explicitly opened |
| Open letter → Start Act III | `s2 = markInheritedRead(s1, 'letter')` → `s3 = startAct(s2, 'III')` | `arrival.pages: ['letter']`; `acts.III: {started: true}`; `act3.canEnd: false` |
| Free-visit refusal | `offerChapter(s3, 'IV', 'orchard')` | `null` (Act IV not started) |
| 3 Act III offers + duplicate + end + Page 3 | `offerChapter` ×3 + duplicate `offerChapter(..., 'market')` → `endAct('III')` → `revealPage(3)` | Duplicate is no-op (`offers.length === 3`); `acts.III.ended: true`, `acts.III.page: true`; 4th offer (`letters`) keeps `ended`/`page` intact |
| Premature Act IV start | `startAct(s4WithoutPage3, 'IV')` and `startAct({acts: {III: {ended: true, page: true}}}, 'IV')` | `null` (requires `started && ended && page` on Act III) |
| Start Act IV (Continue) | `s6 = startAct(s5, 'IV')` | `acts.IV: {started: true, page: true}` (Page 4 visible) |
| Act IV unreadable/later plan guard | `keepActFourPlan(s6, {acts: {IV: {started: true, plan: 'future'}}}, 'sponge')` | `null` (preserves later/malformed plan untouched before ending too) |
| Act IV premature end (1 offer) | `offerChapter(s6, 'IV', 'account')` → `keepActFourPlan(..., 'sponge')` → `endAct('IV')` | `null` (needs >=2 distinct earlier chapters + kept plan) |
| Act IV end + frozen plan | 2nd offer (`orchard`) → `endAct('IV')` → `keepActFourPlan(..., 'wall')` | `acts.IV.ended: true`; post-ending plan change returns `null` |
| Unstarted ended-act rejection | `startAct({acts: {IV: {ended: true}}}, 'V')`, `startAct({acts: {V: {ended: true}}}, 'VI')`, `endAct({acts: {VI: {plan: 'full', warned: true, journey: true}}}, 'VI')` | All return `null` (require `started === true` on the prerequisite/current act) |
| Act V start + path switch preservation | `startAct('V')` → `chooseActFivePath('gazette')` → Make → `chooseActFivePath('sky-night')` → Make → Change → Limit | Page 5 visible; `projects.gazette.made === true` preserved untouched alongside `projects['sky-night']` |
| Act V out-of-order & post-end freeze | Change before Make → `null`; `endActFive('sky-night')` → further writes | `acts.V.kept === 'sky-night'`, `ended: true`; post-ending path/project writes return `null` |
| Act VI premature steps | `sendRainWarning` before plan → `null`; `sendFirstParcel` before warning → `null`; `endAct('VI')` before `journey` → `null` | Enforces exact `plan → warned → journey → Hollis letter` sequence |
| Act VI rain-plan recovery vs later plan | `chooseRainPlan` with absent `acts.IV.plan` succeeds; with `{IV: {plan: 'future'}}` or `{IV: {plan: 7}}` returns `null` and leaves raw plan intact | Child-preserving merge retains raw `acts.IV.plan` locally; plain rain scene used |
| Act VI complete | `keepExchangePlan('full')` → `sendRainWarning()` → `sendFirstParcel()` → `endAct('VI')` | `acts.VI.ended: true`, `acts.VI.page: true` (Page 6 visible) |
| Malformed sibling act | `readStory({celebrated: true, acts: {III: {started: true}, IV: 'broken'}})` | keeps `celebrated: true` and `acts.III: {started: true}`; drops only `acts.IV` from readable view |

## 5. Parallel burndown contract (how Acts III–VI fan out after this spine lands)

Once this spine PR merges (1 PR: `story-layer-core.mjs`, `first-page-core.mjs` / `loft-core.mjs` / Act II share-site `hasPageOneRead` wiring, `farm-data.mjs` `mergeStory` + raw eligibility retention, `farm-panel.mjs` extracted `formatProgressPreview`, `story-arrivals.mjs`, `celebration.mjs` inherited-view gate, and unit/browser checks), **all four act authoring lanes run in parallel on disjoint files**:

| Parallel lane | Exclusive runtime & content paths | Story-layer calls used | External gates / notes |
|---|---|---|---|
| **Act III** (provisional draft: Spec 680) | `dist/world/act-three-*.mjs`, `content/market-rate.json`, `content/act-three.json` | `openUpstreamLetter`, `startAct('III')`, `offerChapter('III', ...)`, `endAct('III')`, `revealPage(3)` | Separate ES/FR `LANG-PANEL` for bilingual replies; provisional replay check against unmerged `LG-97` |
| **Act IV** | `dist/world/act-four-*.mjs`, `content/act-four.json` | `startAct('IV')`, `offerChapter('IV', ...)`, `keepActFourPlan`, `endAct('IV')` | 3 registered map overlays (Wall / Sponge / Some of Each) art selection |
| **Act V** | `dist/world/act-five-*.mjs`, `content/act-five.json` | `startAct('V')`, `chooseActFivePath`, `recordActFiveStep`, `endActFive` | Standard cross-vendor review |
| **Act VI** | `dist/world/act-six-*.mjs`, `content/act-six.json` | `startAct('VI')`, `keepExchangePlan`, `sendRainWarning`, `chooseRainPlan`, `sendFirstParcel`, `endAct('VI')` | Continuity review for Hollis, apprentice, and rain-plan overlays |
| **One-time Library copy** (627 §5) | `dist/world/story-copy-core.mjs`, `dist/world/story-copy.mjs` | Projects known fields from chosen `number-garden-v1:<id>` into empty farm story only | Independent 2-explorer/2-farm acceptance suite (627 §5) |

### Serialized integration seam (avoiding parallel collisions)

All four act lanes need four shared integration files: `dist/world/first-page.mjs`, `dist/world/celebration.mjs`, `scripts/build-world-offline.mjs` (lines 13–47), and the generated `dist/world/offline-worker.js`. To prevent parallel lanes from colliding on Fleet custody:

- Each act lane exports a single pure descriptor `{act, label, canOpen(story, rawStory), mount(host)}` from `dist/world/act-<n>-panel.mjs` without touching `first-page.mjs`, `celebration.mjs`, `scripts/build-world-offline.mjs`, or `offline-worker.js` while multiple lanes are in flight (or takes a brief serialized integration turn on those four files when landing).
- One serialized integration owner registers each landed act descriptor into the host table, runs `node scripts/build-world-offline.mjs` to regenerate `dist/world/offline-worker.js`, and verifies parity with `node scripts/build-world-offline.mjs --check`.

## 6. Host, accessibility, and offline boundaries

- **Arrival chooser UI (`story-arrivals.mjs`):** Quiet optional link on the first-page welcome/map view when `canChooseArrival(effectiveLiveStory)` holds (never an automatic popup or forced detour). Three native radio/button choices (**Begin with the storm**, **Arrive after the mending**, **Arrive with the letter from upstream**), Short/Longer preview toggle (visit-only, never mutates `story.reading`), explicit **Join this story** button (disabled until a choice is selected; rechecks live round + revision-checked persistent storage at commit, refusing stale Joins cleanly), and **Back** / Escape leaving `round.story` untouched.
- **Reconciling `celebration.mjs` with `test/world-loft-browser.py:427–439` and Act III handoff:**
  - **Earned replay (`story.celebrated === true`):** Opening Nuria's upstream letter in the Spine PR keeps `"To be continued…"` and performs **zero save writes** on view (keeping `test/world-loft-browser.py:427–439` green unchanged).
  - **Inherited `'letter'` arrival (`arrival.choice === 'letter'`):** Clicking the explicit **Open the letter** button on the inherited landing records `markInheritedRead(story, 'letter')` (`arrival.pages: ['letter']`), which is an explicit player read action and distinct from earned replay.
  - **Go upstream button ownership:** The **Go upstream** button that calls `openUpstreamLetter` / `startAct('III')` in the UI belongs to the **Act III build PR** (not the Spine PR), so the Spine PR leaves earned celebration text and saves untouched while shipping and unit-testing the complete `openUpstreamLetter` / `startAct('III')` core contract.
- **Accessibility & offline:** 44 × 44 CSS px targets, visible focus moving to heading on open and returning to opener on close, keyboard navigation, reduced-motion stills, silent when muted, visible text for every spoken line, 320 / 390 / 820 px checks, and new modules registered in `scripts/build-world-offline.mjs`.
- **No film gating:** Ending films (such as Spec 634 on hold) stay optional everywhere; still + text endings are complete deliveries.

## 7. Upstream study and curriculum boundary

- **Refreshed 2026-12-15:** `kentlangley/Jane` `LESSONS.md` unchanged since [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (last edit `58b0436`, 2026-12-12); `withmarbleapp/os-taxonomy` `data/teaching-research.json` and `data/dependencies.json` unchanged at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (2026-11-30). Local Marble pin: `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Curriculum boundary:** Story progression is **not** learning evidence (Spec 120 §11, Spec 249 §2, Spec 627 §9). This spine claims zero Marble topics and makes no atlas or `topic-coverage.csv` changes. Each per-act teaching slice owns its own Five Tests and hard-prerequisite crosswalk.
- **Reused / studied:** Reuses the exact chapter, plan, path, project, and rain-fallback semantics from `dist/act-three-core.mjs` through `dist/act-six-core.mjs` and the `Before you came` arrival rules from Spec 249. No upstream Jane or Marble code, prose, or assets are copied.

## 8. Acceptance checks (planned for the build slice)

- **Unit (`test/world-story-layer-checks.mjs`):** All §4 trace rows (including duplicate offers, unstarted ended-act rejections, and `keepActFourPlan` unreadable/later plan refusal), `readStory`/`readArrival`/`readActs` lenient corruption tests, stale-Join refusal (both temporary-visit in-round progress and concurrent persistent revision change), raw-eligibility refusal on malformed `arrival` and unknown-only `acts`, child-preserving `mergeStory` retaining unknown/later/malformed child keys (including `acts.IV.plan: 'future'` and historical Act V `pathCode`s) locally while `makeCopy` / import (`previewCopy`) strictly allowlist current codes on portable export and round-trip cleanly, `formatProgressPreview` (or import-UI preview) for arrival-only and Act III–VI farms, and `loft-core.mjs` + `hasPageOneRead` compatibility with `arrival.choice === 'mended'` and `'letter'`.
- **Browser, Chromium (`test/world-story-layer-browser.py`):** Arrival chooser at **320, 390, and 820 px** (leave uncommitted, stale-Join refusal after in-round progress, join each of the 3 paths, verify no fabricated Act I/II receipts); full `'mended'` journey through unread inherited landing → reload → read inherited Page 1 → 3 genuine Act II offers → voluntary celebration earning `story.celebrated === true`; full `'letter'` journey through unread inherited landing → reload → open inherited Page 2 & upstream letter (`arrival.pages` records `'letter'`) → voluntary Act II play keeping `arrival` intact → read-only discovery replay without fabricating receipts; offline reload survival; and existing `test/world-first-page-browser.py` + `test/world-loft-browser.py` passing unchanged.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 9. Open questions for owner sign-off

1. **One-time Library story copy timing:** Keep 627 §5's one-time explorer → empty-farm copy as a separate follow-up PR right after this spine lands (recommended, to keep this PR small), or bundle it here?
2. **Act IV Page 4 & Act V Page 5 reveal timing:** Confirm keeping Specs 352:39–41 and 604:9's established **Continue** behavior (starting Act IV reveals Page 4 together; starting Act V reveals Page 5 together, recommended for continuity with the existing story design), or intentionally depart to require a second tap?
