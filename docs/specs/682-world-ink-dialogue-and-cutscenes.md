# 682 · World Ink dialogue and declarative cutscene spine

**Draft architecture and build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `14e2a811`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Concrete build contract for [spec 620 §6, §7, and §9 Steps C–D](620-world-core-split.md) (dialogue in Ink, declarative JSON cutscenes, and `strings.en.json`), referencing [spec 620 §11](620-world-core-split.md) for the unchanged Act I teaching and prerequisite crosswalk required by `AGENTS.md:73–91`, [spec 667](667-task-factory.md), [spec 117](117-spanish-river-market.md), and [spec 634](634-both-ways-film.md). Designed so Willowbank stop conversations and Acts III–VI narrative dialogue can be authored and reviewed in parallel as pure text/JSON burndowns without touching Phaser or UI code.

## 1. Observed at the pin (`14e2a811`)

- **No dialogue or cutscene runtime exists yet.** `content/world/dialogue/`, `content/world/cutscenes/`, `dist/world/vendor/ink.js`, and `dist/world/content/strings.en.json` are all absent.
- **Dialogue is scattered across UI and per-encounter JSON.** **13** encounter/content JSON files live in `dist/world/content/` (`valley.json`, `first-page.json`, `bell-boat.json`, `birthday.json`, `bookstall.json`, `garden-book.json`, `mill.json`, `nile-cards.json`, `orchard.json`, `reed-post.json`, `ribbons.json`, `supper.json`, `window.json`), while request prompts, guide lines, and greetings also sit as JS literals inside `dist/world/cauldron.mjs`, `valley.mjs`, `loft.mjs`, and `celebration.mjs`. `valley.json` defines the 10 stops but does **not** supply a cast table.
- **Map markers today.** `dist/world/maps/farm.json` (`Markers` layer) currently contains 14 markers (`Spawn`, `Woods`, `TownSquare`, `LibraryDoor`, `ShopA`, `Cottage`, `ShopB`, `Boatkeeper`, `Coven`, `Egg`, `MainlandFerry`, `MainlandArrival`, `IslandFerry`, `IslandArrival`). **Neither `Barn` nor `BarnDoor` exists in `farm.json` today** (`cauldron.mjs:290` obtains the barn position from `valley.barn.position`).
- **Live round vs persisted progress.** `dist/world/farm-panel.mjs:381–384` supports temporary visits (`!owner`) and queued writes, while `dist/world/farm-data.mjs:59–79` hydrates `round` from `progress`. A live repair (`round.isMended('barn')`) can precede persisted `owner.progress`.
- **Static site with zero runtime build step.** `dist/` deploys directly as static ES modules. Existing third-party vendor files live in `dist/world/vendor/` (`phaser.esm.min.js`, `phaser-LICENSE.md`, `phaser-THIRD-PARTY.txt`, `eventemitter3-LICENSE`) and are recorded in root `NOTICE`.
- **Voice, film, and copy checks today.** `dist/world/narration.mjs` (`localVoice`, `createReader`, lines 16–18, 52–57, 84–95) handles local MP3 cues (`cues[key]` when given `[lineId]`) and device-local `speechSynthesis` (`localService` only); `dist/town-film.mjs` handles native video playback (while Spec 634:5,12,56 holds a specific 52-second celebration film and explicitly excludes it from cutscenes); `scripts/check-child-copy.mjs` (`scanCopySource`, line 959) checks registered child-facing files; `scripts/build-world-offline.mjs` maintains `dist/world/offline-worker.js`; `scripts/run-checks.mjs` is the local source runner that executes every `test/*checks*.mjs` suite (hosted CI runs only the credential scan).

## 2. Architecture: four clean layers (`620 §3`)

| Layer | Location | Responsibility | Forbidden imports |
|---|---|---|---|
| **Authoring source** | `content/world/dialogue/<id>.ink` | Human- and agent-authored branching English dialogue with `#line:<id>` and `#speaker:<id>` tags | Not loaded by browser at runtime |
| **Compiled & declarative content** | `dist/world/content/dialogue/<id>.ink.json`, `dist/world/content/dialogue/speakers.json`, `dist/world/content/cutscenes/<id>.json`, `dist/world/content/cutscenes/markers.json`, `dist/world/content/strings.en.json` | Compiled Ink JSON, closed speaker registry, cutscene step lists, explicit scene markers, and flat English catalog keyed by `line` ID | Data only; zero executable code |
| **Pure rules** | `dist/world/dialogue-core.mjs`, `dist/world/cutscene-core.mjs` | Wraps vendored `inkjs` (`dist/world/vendor/ink.js`), projects immutable read-only world variables from live `round`, emits clean step objects, validates dialogue & cutscenes | Never touches `document`, `window`, `fetch`, or Phaser |
| **Presenter** | `dist/world/dialogue-ui.mjs`, `dist/world/cutscene-ui.mjs` | Renders accessible controls, plays device-local voice/cues via `narration.mjs`, handles keyboard/touch/skip/reduced-motion, and forwards whitelisted completion events | Never stores dialogue prose or mutates Ink state |

### Why zero Ink state ever touches a farm save (`620 §6`)

Ink's internal `story.state.ToJson()` breaks whenever an `.ink` script is edited, violating `AGENTS.md`'s rule that a copy edit must never lock a child out of their farm. Therefore:

1. **Every conversation starts fresh** from the compiled `.ink.json` knot for that stop/scene.
2. **World state flows IN as an immutable projection of live `round` (`projectWorldVars(round)`):** never read stale `owner.progress` directly, so temporary visits, queued/failed saves, and farm switches (`loadRound`) always match what is on screen. Ink scripts are **forbidden from assigning to imported world variables** (enforced statically by `check-world-dialogue.mjs`).

| Variable | Type | Live derivation from `round` | Safe default | Status |
|---|---|---|---|---|
| `barn_mended` | `boolean` | `round.isMended('barn') === true` | `false` | Active in Spine PR |
| `school` | `string` | `typeof round.school === 'string' ? round.school : ''` | `''` | Active in Spine PR |
| `story_page` | `boolean` | `round.story?.page === true` | `false` | Active in Spine PR |
| `story_celebrated` | `boolean` | `round.story?.celebrated === true` | `false` | Active in Spine PR |
| `mail_delivered` | `boolean` | `Boolean(round.mail?.delivered)` (`reed-core.mjs:32–50`) | `false` | Active in Spine PR |
| `quay_kept` | `boolean` | `Boolean(round.quay)` (`quay-core.mjs:9–13`) | `false` | Active in Spine PR |
| `story_market` | `boolean` | `round.story?.market === true` | `false` | Active in Spine PR |
| `story_birthday` | `boolean` | `round.story?.birthday === true` | `false` | Active in Spine PR |
| `act3_started`, `act4_plan`, etc. | — | Deferred until Spec 681 story-layer lands | — | **Deferred dependency** |

3. **Outcomes flow OUT only on clean completion as whitelisted event codes:**
   - The Spine PR closed event whitelist contains **only** `['open.barn_request']`. Story-layer events (such as Act III–VI offers) are deferred until Spec 681's eligibility contract lands.
   - Events are delivered **exactly once** on the terminal `{type: 'done', events}` step after a valid player choice path reaches `-> END` — never embedded on intermediate line steps, never duplicated via a separate cumulative getter, and never emitted when closed/cancelled early.
4. **Closing, Escape, or reload** simply drops the ephemeral Ink runner instance; `round` and `farm.progress` stay byte-identical.

## 3. Authoring, tagging, and validation rules

### 3.1 Ink script conventions & single authoritative English source

- **Single English source of truth:** `.ink` spoken lines, `.ink` choice labels, and cutscene `line` entries define the English text; `dist/world/content/strings.en.json` is generated/checked for **exact bidirectional ID and text agreement** (every ID in source/compiled scripts and cutscenes exists in `strings.en.json` with identical text, and no orphan IDs exist).
- **Required tags on every spoken line AND every choice label:**
  - `#line:<scope>.<key>` — unique, stable dotted ID (e.g., `#line:barn.ask`, `#line:barn.choice.what_happened`, `#line:barn.thanks`). Audio clips (`voices/cues.mjs`) and `LANG-PANEL` Spanish/French companions key by this exact ID.
  - `#speaker:<actor-id>` (on spoken lines) — validated against the explicit closed speaker registry `dist/world/content/dialogue/speakers.json` (`pip`, `dot`, `mira`, `ember`, `bramble`, `nuria`, `leon`, `lucie`, `barn`, `baker`, `cottage`, `magpie`, `otter`, `guide`, `narrator`).
- **Acyclic, finite Ink subset:** To guarantee termination and exhaustive verification (since an Ink weave/divert loop cannot be caught by a step limit alone), the initial Ink subset restricts scripts to **finite imported world-var domains** and **strictly acyclic flow** (zero diverts back to an ancestor knot/stitch or self-loop, verified statically + by exhaustive DFS across every input combination and choice branch).
- **Choice & copy rules (`AGENTS.md`, `120 §11`):**
  - Choices never lock a destination, close a toy, or deduct inventory.
  - Every spoken line AND every choice label is scanned through `scanCopySource` (`scripts/check-child-copy.mjs:959`) — no ages, grades, real child names, or personal identifiers.
  - `.ink` files hold English only; Spanish/French companions live in separate locale files keyed by `#line:<id>`.

### 3.2 Declarative cutscene schema (`dist/world/content/cutscenes/<id>.json`)

Every cutscene marker must exist in `dist/world/maps/farm.json` (`Markers` layer) **or** in the explicit scene-marker registry `dist/world/content/cutscenes/markers.json` (which binds `Barn` and `BarnDoor` explicitly relative to `valley.barn.position` — or adds both markers to `farm.json` as 620 Step A work — so the positive fixture validates against real data with zero phantom marker names).

```json
{
  "id": "barn-mended",
  "skippable": true,
  "maxDurationMs": 12000,
  "steps": [
    {"type": "camera", "target": "Barn", "ms": 700},
    {"type": "walk", "actor": "barn", "to": "BarnDoor", "ms": 1200},
    {"type": "line", "speaker": "barn", "line": "barn.thanks", "text": "The roof holds tight. Thank you!"},
    {"type": "react", "actor": "barn", "pose": "cheer", "ms": 800},
    {"type": "wait", "ms": 600}
  ]
}
```

- **Step vocabulary & required timing fields (`620 §7` — strictly `< 20000` ms automatic budget):**
  - `camera`: `{type: 'camera', target, ms}` — required finite `0 <= ms <= 5000`; counts toward automatic duration budget.
  - `walk`: `{type: 'walk', actor, to, ms}` — required finite `0 < ms <= 8000`; deterministic duration counting toward automatic budget.
  - `react`: `{type: 'react', actor, pose, ms}` — required finite `0 <= ms <= 3000`; counts toward automatic budget.
  - `wait`: `{type: 'wait', ms}` — required finite `0 < ms <= 5000`; counts toward automatic budget.
  - `sound`: `{type: 'sound', cue, ms}` — required explicit `ms === 0` (non-blocking local audio cue; missing or nonzero `ms` fails validation).
  - `line`: `{type: 'line', speaker, line, text}` — required non-empty English `text` (authoritative English source for cutscene lines, validated for exact parity against `strings.en.json` and scanned through `scanCopySource`); player-controlled reading step **excluded** from automatic duration budget, advancing only on explicit **Next** / Space / Enter.
  - `film`: **reserved vocabulary only** — rejected as an executable step by `validateCutscene` until separately authorized (PR 225 merged as integration notes; `dist/town-film.mjs` handles native town video; Spec 634:5,12,56 holds its 52-second film and explicitly excludes it from cutscenes).
- **Enforced invariants (`validateCutscene`):**
  - `skippable === true` (visible **Skip** button + Escape always available).
  - `maxDurationMs` is a finite integer with `0 < maxDurationMs < 20000`, AND the sum of all automatic step durations (`camera.ms + walk.ms + react.ms + wait.ms`) is `<= maxDurationMs` and **strictly `< 20000` ms** (`620 §7`). Negative, `NaN`, or non-finite numbers fail validation.
  - Every `line` exists in `strings.en.json`; every `actor`/`speaker` exists in `speakers.json`; every `target`/`to` exists in `farm.json` `Markers` or `cutscenes/markers.json`.
  - **Zero game-state mutation:** skipping at step 0 or step N leaves `round` and `farm.progress` byte-identical.
  - **Reduced motion (`reducedMotion: true`):** `camera`, `walk`, and `react` emit `{instant: true, ms: 0}`; `wait` steps collapse to `0` ms and are skipped automatically; `line` steps wait for explicit `advance()`.
  - **Idempotent skip & cancellation:** `skip()` cancels any pending timers, tweens, and active `narration.mjs` playback, sets `done = true`, restores player input and opener focus, and is an idempotent no-op if called again.

## 4. Pure core contracts (`dialogue-core.mjs` & `cutscene-core.mjs`)

```js
// dist/world/dialogue-core.mjs (imports only ./vendor/ink.js)
export const ALLOWED_EVENTS = Object.freeze(['open.barn_request']);
export function projectWorldVars(round)              // → frozen plain object of live round facts with safe defaults
export function validateDialogue(sourceText, compiledJson, {speakers, strings, allowedEvents = ALLOWED_EVENTS}) // → string[] errors
export function openDialogue(compiledJson, worldVars = {}, knot = null)
// → runner with:
//   next()        → {type: 'line', speaker, lineId, text, tags}
//                 | {type: 'choices', options: [{index, text, lineId}]}
//                 | {type: 'done', events: string[]}   // events delivered ONCE on valid completion; subsequent next() → {type: 'done', events: []}
//   choose(index) → true | false (valid ONLY while paused on 'choices' with integer 0 <= index < options.length; rejects premature/invalid/repeated calls)
//   close()       → cancels runner; subsequent next() → {type: 'done', events: []}, choose() → false

// dist/world/cutscene-core.mjs (imports nothing outside *-core.mjs)
export function validateCutscene(doc, {markers, strings, speakers}) // → string[] errors
export function createCutscenePlayer(doc, {reducedMotion = false})
// → {current(), advance(), skip(), done, stepIndex}
```

### Renderer-free trace (planned unit test: `test/world-dialogue-checks.mjs`)

| Scenario | Input sequence | Expected core output |
|---|---|---|
| Barn unmended, branch A | `r = openDialogue(barnJson, projectWorldVars(unmendedRound))` → `next()` → `next()` → `choose(0)` → `next()` → `next()` → `next()` | Line `#line:barn.ask` → Choices `[0: barn.choice.what_happened, 1: barn.choice.can_help]` → `choose(0) === true` → `#line:barn.storm_1` → `#line:barn.storm_2` → `{type: 'done', events: ['open.barn_request']}`; repeated `next()` → `{type: 'done', events: []}` |
| Barn unmended, branch B | `r = openDialogue(barnJson, projectWorldVars(unmendedRound))` → `next()` → `next()` → `choose(1)` → `next()` → `next()` | Line `#line:barn.ask` → Choices → `choose(1) === true` → `#line:barn.direct` → `{type: 'done', events: ['open.barn_request']}` |
| Premature / invalid / repeated choice | `choose(0)` before choices, `choose(99)`, `choose(-1)`, `choose(1.5)`, second `choose(0)` | All return `false`, never throw, runner state unchanged |
| Early close / cancel | `r.next()` → `r.close()` → `r.next()` | Returns `{type: 'done', events: []}`; zero events delivered |
| Barn already mended (live round) | `projectWorldVars(liveMendedTemporaryRound)` → `openDialogue` → `next()` → `next()` | `barn_mended: true` even before persistence/on temp visit; emits `#line:barn.mended_hi`, then `{type: 'done', events: []}` |
| Unknown event / var mutation / loop | `validateDialogue(badInk, badJson, ctx)` | Flags unknown `#event:secret.admin`, assignment to imported `barn_mended`, missing choice `#line:`, or cyclic divert |
| Cutscene skip at step 0 | `p = createCutscenePlayer(barnMended)` → `p.skip()` → `p.skip()` | `p.done === true` idempotently; zero state mutations |
| Cutscene reduced motion | `createCutscenePlayer(barnMended, {reducedMotion: true})` | `camera`/`walk`/`react` emit `{instant: true, ms: 0}`; `wait` skipped; `line` waits for `advance()` |
| Invalid cutscene | `validateCutscene` with `wait: 20000`, `walk: 25000`, `ms: -1`, `film` step, or unknown marker | Explicit errors: budget must be `< 20000` ms, non-negative finite `ms`, executable `film` rejected, unknown marker |

## 5. Vendoring, compile-check, and child-copy integration

1. **Vendoring `inkjs` (`620 §5–§6`):**
   - Vendor a single pinned MIT release of `inkjs` runtime (`dist/world/vendor/ink.js`) + `dist/world/vendor/inkjs-LICENSE.txt`, and record exact version, commit/tag, source URL, and MIT license in `NOTICE`.
   - Keep the pinned compatible Ink compiler outside `dist/` (recommended: vendored dev-only compiler under `scripts/vendor/` so `check-world-dialogue.mjs` stays 100% offline with zero `npm install`) and enforce deterministic JSON serialization (LF, sorted keys where order-independent).
2. **Deterministic local source-runner check (`scripts/check-world-dialogue.mjs`, wired into `scripts/run-checks.mjs` via `test/world-dialogue-checks.mjs`):**
   - Recompiles every `content/world/dialogue/*.ink` with the pinned compiler and fails if its committed `dist/world/content/dialogue/*.ink.json` differs.
   - Compares source `#line:<id>` inventory, compiled `.ink.json` inventory, cutscene line IDs, and `dist/world/content/strings.en.json` **bidirectionally** (exact ID + English text parity).
   - Verifies closed speaker registry (`speakers.json`), closed event whitelist, zero assignments to imported world variables, acyclic control flow, and exhaustive branch walk over all finite input combinations and choices.
   - Feeds every spoken line, choice label, and `strings.en.json` entry through `scanCopySource` (`scripts/check-child-copy.mjs:959`).

## 6. Existing journey compatibility (non-blocking barn integration)

`test/world-cauldron-browser.py:94–98,225–235` requires immediate recipe access and direct delivery on the barn dialog; `test/world-valley-browser.py:29–30,43–71` requires immediate close, repaint, and Pip access; and `dist/world/cauldron.mjs:981–997` shares `finishRepair()` between initial delivery and repaint.

Therefore, the Spine PR integrates cleanly without breaking any existing journey:
1. **Optional conversation on barn open:** Opening the barn dialog keeps all existing recipe / repaint / close / Pip controls immediately interactive, and adds an optional 44×44 px **Talk to the barn** button (`#barn-talk`) that opens `barn.ink`. Completing with `open.barn_request` closes the dialogue strip and focuses the barn recipe panel.
2. **Initial-delivery-only cutscene:** `barn-mended.json` triggers **only** when `!repaint && requestId === 'barn'` succeeds — **never** on repaint (`repaint === true`) or revisit — and renders as a skippable, non-blocking strip/overlay whose **Skip** / Escape / completion immediately restores focus to `#close-request`, keeping `world-cauldron-browser.py` and `world-valley-browser.py` green unchanged.

## 7. Parallel dialogue burndown contract (10 stop shards + 4 act shards)

Once the Spine PR (`barn.ink` + `barn-mended.json` + runtime + checks) merges, dialogue authoring splits cleanly into **10 stop shards** and **4 act shards** (not 60 colliding units):

| Shard family | Files owned per shard | Dependencies | Verification per shard |
|---|---|---|---|
| **Act I–II valley stops** (10 shards, 1 per stop in `valley.json`) | `content/world/dialogue/<stop>.ink` + `dist/world/content/dialogue/<stop>.ink.json` | Spine PR merged | Shard-local checks (`check-world-dialogue.mjs --shard`: compile parity, speaker/event/acyclic rules, `scanCopySource`) + cross-vendor review; full bidirectional catalog parity runs on the combined candidate before merge |
| **Act III–VI narrative scenes** (4 shards, 1 per act) | `content/world/dialogue/act-<n>-<scene>.ink` + `dist/world/content/dialogue/act-<n>-<scene>.ink.json` + `dist/world/content/cutscenes/act-<n>-*.json` | Spine PR + **deferred** Spec 681 story-layer variables | Shard-local checks (`check-world-dialogue.mjs --shard`, exhaustive branch walk, `validateCutscene`, `scanCopySource`) + cross-vendor review; full bidirectional catalog parity runs on the combined candidate before merge |
| **Bilingual companions (ES / FR)** | `dist/world/content/strings.es.json`, `strings.fr.json` keyed by `#line:<id>` | English lines merged | Full `LANG-PANEL` per Spec 667:110 and Spec 117:124–129 (complete companion revisions, 3 independent providers, recorded resolutions, changed-line re-review, and audio verification) |

**Serialized integration owner (before merge):** Parallel authoring shards own only their disjoint `.ink`, `.ink.json`, and cutscene `.json` files (verified in isolation by shard-local syntax/acyclic/copy checks). Before merging any shard (or batch) to `main`, the serialized integration owner combines the candidate shard(s), regenerates `dist/world/content/strings.en.json`, registers new `.ink.json` / cutscene JSON files in `scripts/build-world-offline.mjs`, regenerates `dist/world/offline-worker.js`, and runs the full bidirectional `check-world-dialogue.mjs` and `build-world-offline.mjs --check` gates on the combined candidate prior to merge so no uncatalogued line ever reaches `main` or fails its own gate.

## 8. Presentation, accessibility, audio, and offline

- **Controls:** 44 × 44 CSS px choice buttons and **Next** / **Skip** / **Hear** / **Close** buttons, visible focus moving to dialogue text on open and returning to the stop opener on close, Escape closes cleanly.
- **Device-local speech only (`narration.mjs:16–18,52–57,84–95`):** **Hear** reuses `createReader` (`narration.mjs`), passing `[lineId]` (array form so `cues[key]` resolves local MP3 clips when present) and falling back strictly to `localVoice()` (`localService` only — never cloud TTS). Visible text is always preserved when audio is muted or unavailable, and playback stops cleanly on advance, close, skip, or navigation.
- **Responsive & offline:** Tested at 320, 390, and 820 px with zero horizontal overflow; `ink.js`, `dialogue-core.mjs`, `cutscene-core.mjs`, `dialogue-ui.mjs`, `cutscene-ui.mjs`, `speakers.json`, `markers.json`, `strings.en.json`, and all `.ink.json` / cutscene JSON files registered in `scripts/build-world-offline.mjs` and verified via `--check` + offline reload.

## 9. Upstream study and curriculum boundary

- **Refreshed 2026-12-15:** `kentlangley/Jane` `LESSONS.md` unchanged since [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (last edit `58b0436`, 2026-12-12; studied: authored content packs separated from player runtime); `withmarbleapp/os-taxonomy` `data/teaching-research.json` and `data/dependencies.json` unchanged at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (2026-11-30). Local Marble pin: `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **External dependency planned for build slice:** `inkjs` (MIT license, [y-lohse/inkjs](https://github.com/y-lohse/inkjs)) — exact pinned version and license notice required in the build PR before merge.
- **Curriculum boundary:** Infrastructure only — claims zero Marble topics and makes no atlas or coverage changes; Act I teaching and prerequisite crosswalk remains unchanged per [spec 620 §11](620-world-core-split.md).

## 10. Acceptance checks (planned for the build slice)

- **Unit (`test/world-dialogue-checks.mjs`):** All §4 trace rows, `projectWorldVars` across live repairs / temporary visits / failed saves / farm switches (including positive, absent, carried-only `mail`, and `quay` regression cases), `check-world-dialogue.mjs` compile parity + bidirectional `strings.en.json` + acyclic + `scanCopySource` checks, `validateCutscene` positive (against live `farm.json` + `markers.json`) and negative (`>= 20000` ms, missing `ms`, nonzero `sound.ms`, negative/NaN, executable `film`, missing marker, missing cutscene `text`) cases, layer-boundary check verifying `dialogue-core.mjs` and `cutscene-core.mjs` never reference DOM/Phaser/`fetch`, and save-equality check proving zero Ink state enters `farm.progress`.
- **Browser, Chromium (`test/world-dialogue-browser.py`):** Optional `#barn-talk` plays both branches and focuses barn recipe on `open.barn_request`; initial barn delivery plays `barn-mended` cutscene while repaint and revisit do not; mid-cutscene Skip cancels playback and restores input with zero state loss; passes at 320 / 390 / 820 px with keyboard-only, reduced motion, mute, and offline reload; existing `test/world-cauldron-browser.py` and `test/world-valley-browser.py` pass unchanged.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and infrastructure establishes no learning claims.

## 11. Open questions for owner sign-off

1. **Compiler placement:** Vendor a pinned dev-only Ink compiler under `scripts/vendor/` (outside `dist/`, recommended for zero-install offline checks on every machine) vs a `devDependency` in `package.json`?
2. **First migration scope:** Ship the spine with just `barn.ink` + `barn-mended.json` (Spec 620 §8 minimal proof, recommended) before opening the 10-stop + 4-act parallel dialogue burndown?
3. **Cutscene `film` step:** Keep `"film"` reserved in the vocabulary while rejecting executable `film` steps in `validateCutscene` until general cutscene video playback is separately authorized (recommended; distinct from `dist/town-film.mjs` and held Spec 634)?
