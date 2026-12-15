# 682 · World Ink dialogue and declarative cutscene spine

**Draft architecture and build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `14e2a811`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Concrete build contract for [spec 620 §6, §7, and §9 Steps C–D](620-world-core-split.md) (dialogue in Ink, declarative JSON cutscenes, and `strings.en.json`), designed so all Willowbank stop conversations and Acts III–VI narrative dialogue can be authored and reviewed in parallel as pure text/JSON burndowns without touching Phaser or UI code.

## 1. Observed at the pin (`14e2a811`)

- **No dialogue or cutscene runtime exists yet.** `content/world/dialogue/`, `content/world/cutscenes/`, `dist/world/vendor/ink.js`, and `dist/world/content/strings.en.json` are all absent.
- **Dialogue is scattered across UI and per-encounter JSON.** Twelve encounter JSON files live in `dist/world/content/` (`valley.json`, `first-page.json`, `bell-boat.json`, `birthday.json`, `bookstall.json`, `garden-book.json`, `mill.json`, `orchard.json`, `reed-post.json`, `ribbons.json`, `supper.json`, `window.json`), while request prompts, guide lines, and greetings also sit as JS literals inside `dist/world/cauldron.mjs`, `valley.mjs`, `loft.mjs`, and `celebration.mjs`.
- **Static site with zero runtime build step.** `dist/` deploys directly as static ES modules. Existing third-party vendor files live in `dist/world/vendor/` (`phaser.esm.min.js`, `phaser-LICENSE.md`, `phaser-THIRD-PARTY.txt`, `eventemitter3-LICENSE`) and are recorded in root `NOTICE`.
- **Voice & copy checks already exist.** `dist/world/voices/cues.mjs` keys audio clips; `scripts/check-child-copy.mjs` checks registered child-facing files; `scripts/build-world-offline.mjs` maintains `dist/world/offline-worker.js`; `scripts/run-checks.mjs` automatically runs every `test/*checks*.mjs` suite.

## 2. Architecture: three clean layers (`620 §3`)

| Layer | Location | Responsibility | Forbidden imports |
|---|---|---|---|
| **Authoring source** | `content/world/dialogue/<stop-or-act>.ink` | Human- and agent-authored branching dialogue with `#line:<id>` and `#speaker:<id>` tags | Not loaded by browser at runtime |
| **Compiled & declarative content** | `dist/world/content/dialogue/<id>.ink.json`, `dist/world/content/cutscenes/<id>.json`, `dist/world/content/strings.en.json` | Compiled Ink JSON, cutscene step lists, and flat English line catalog keyed by `line` ID | Data only; zero executable code |
| **Pure rules** | `dist/world/dialogue-core.mjs`, `dist/world/cutscene-core.mjs` | Wraps vendored `inkjs` (`dist/world/vendor/ink.js`), binds read-only world state variables, emits structured `{type: 'line' \| 'choices' \| 'event' \| 'done'}` steps, validates cutscenes against content/markers | Never touches `document`, `window`, `fetch`, or Phaser |
| **Presenter** | `dist/world/dialogue-ui.mjs`, `dist/world/cutscene-ui.mjs` | Renders one accessible modal/strip, plays voice/read-aloud by `line` ID, handles keyboard/touch/skip/reduced-motion, and forwards declared events to the host | Never stores dialogue prose or mutates Ink state |

### Why zero Ink state ever touches a farm save (`620 §6`)

Ink's internal `story.state.ToJson()` breaks whenever an `.ink` script is edited, violating `AGENTS.md`'s rule that a copy edit must never lock a child out of their farm. Therefore:

1. **Every conversation starts fresh** from the compiled `.ink.json` knot for that stop/scene.
2. **World state flows IN as read-only external variables** bound from `farm.progress` (`barn_mended`, `school`, `story_page`, `story_celebrated`, `mail_delivered`, `quay_kept`, `act3_started`, `act4_plan`, etc.), with safe boolean/string defaults when absent.
3. **Outcomes flow OUT only as declared event codes** (`#event:open.barn_request`, `#event:story.offer:III:market`) checked against a closed whitelist by `dialogue-core.mjs` and executed only after an explicit player choice — never implicitly on opening a line.
4. **Closing, Escape, or reload** simply drops the ephemeral Ink runner instance; `farm.progress` stays byte-identical unless an explicit whitelisted event was committed.

## 3. Authoring & tagging rules (`.ink` + `strings.en.json` + cutscenes)

### 3.1 Ink script conventions

- One file per stop or act scene: `content/world/dialogue/<id>.ink`, compiled at authoring time to `dist/world/content/dialogue/<id>.ink.json`.
- **Required tags on every spoken line:**
  - `#line:<scope>.<key>` — unique, stable dotted ID (e.g., `#line:barn.hello`, `#line:vadoalto.act3.greet_known`). Audio clips (`voices/cues.mjs`) and `LANG-PANEL` Spanish/French companions key by this exact ID.
  - `#speaker:<actor-id>` — closed vocabulary from `dist/world/content/valley.json` / cast table (`pip`, `dot`, `mira`, `ember`, `bramble`, `nuria`, `leon`, `lucie`, `barn`, `baker`, `cottage`, `magpie`, `otter`, `guide`, `narrator`).
- **Choice rules (`AGENTS.md`, `120 §11`):**
  - Choices never lock a destination, close a toy, or deduct inventory.
  - Every branch reaches a clean `-> END` without deadlocks or unbounded loops (verified statically and by exhaustive Node walk in tests).
  - No ages, grades, real child names, or personal identifiers.
- **No unreviewed non-English prose:** `.ink` files hold English source lines only; bilingual Spanish/French companions live in separate locale files keyed by `#line:<id>` and ship only after independent `LANG-PANEL` clearance (`667 §3`, `117`).

### 3.2 Declarative cutscene schema (`dist/world/content/cutscenes/<id>.json`)

```json
{
  "id": "barn-mended",
  "skippable": true,
  "maxDurationMs": 20000,
  "steps": [
    {"type": "camera", "target": "Barn"},
    {"type": "walk", "actor": "barn", "to": "BarnDoor"},
    {"type": "line", "speaker": "barn", "line": "barn.thanks"},
    {"type": "react", "actor": "barn", "pose": "cheer"},
    {"type": "wait", "ms": 600}
  ]
}
```

Allowed step `type` values (`620 §7`): `camera`, `walk`, `line`, `react`, `wait`, `sound`, `film`.
- **Invariants enforced by `cutscene-core.mjs`:**
  - `skippable` must be `true` (every cutscene has a visible **Skip** button and supports Escape).
  - Total explicit `wait` durations must stay `<= 20000` ms (`620 §7`: under 20 seconds).
  - Every `line` key must exist in `strings.en.json`; every `actor`/`speaker` must be in the closed cast list; every `target`/`to` marker must exist in `dist/world/maps/farm.json` `Markers` (or declared scene markers); every `film` step must specify local `src`, `poster`, and `captions` (`.vtt`) paths and remain optional.
  - **Cutscenes change zero game state:** the command before the cutscene already updated state, so skipping at step 0 or step N leaves `farm.progress` identical.
  - **Reduced motion (`scene.still.matches`):** `walk` and `camera` snap immediately (`t = 1`), `wait` steps collapse to 0 ms, and `line` steps advance only on explicit **Next** / Space / Enter so nothing flashes past.

## 4. Pure core contracts (`dialogue-core.mjs` & `cutscene-core.mjs`)

```js
// dist/world/dialogue-core.mjs (imports only ./vendor/ink.js)
export function openDialogue(compiledJson, vars = {}, knot = null)
// → runner with:
//   next()          → {type: 'line', speaker, lineId, text, tags, events}
//                   | {type: 'choices', options: [{index, text, lineId?}]}
//                   | {type: 'done', events}
//   choose(index)   → true | false (rejects out-of-range index cleanly, no throw)
//   exportEvents()  → whitelisted event codes emitted so far

// dist/world/cutscene-core.mjs (imports nothing outside *-core.mjs)
export function validateCutscene(doc, {markers, strings, speakers, files}) // → string[] errors
export function createCutscenePlayer(doc, {reducedMotion = false})
// → {current(), advance(), skip(), done, stepIndex}
```

### Renderer-free trace (planned unit test: `test/world-dialogue-checks.mjs`)

| Scenario | Input | Expected core output |
|---|---|---|
| Barn request (unmended, branch A) | `openDialogue(barnJson, {barn_mended: false})` → `next()` → `choose(0)` ("What happened?") → `next()`... | Emits `#line:barn.ask` (`speaker: barn`), 2 choices, dragon-night 2-line branch (`#line:barn.storm_1`, `#line:barn.storm_2`), ends with `#event:open.barn_request` and `{type: 'done'}` |
| Barn request (unmended, branch B) | `openDialogue(barnJson, {barn_mended: false})` → `choose(1)` ("Can I help?") | Skips storm lines, emits `#line:barn.direct`, ends with same `#event:open.barn_request` |
| Barn already mended | `openDialogue(barnJson, {barn_mended: true})` | Emits `#line:barn.mended_hi`, zero request event, `{type: 'done'}` |
| Out-of-range choice | `runner.choose(99)` / `runner.choose(-1)` | Returns `false`, runner stays on current choices, never throws |
| Unknown event tag | Script emits `#event:secret.admin` | Rejected by whitelist check (`validateDialogue` fails in CI!) |
| Cutscene skip at step 0 | `player = createCutscenePlayer(barnMended)` → `player.skip()` | `player.done === true`, zero state mutations |
| Cutscene reduced motion | `createCutscenePlayer(barnMended, {reducedMotion: true})` | `wait` steps skipped; `line` steps wait for `advance()`; `camera`/`walk` mark `{instant: true}` |
| Invalid cutscene (>20s or missing line) | `validateCutscene(badDoc, ctx)` | Returns explicit errors naming total ms / missing `strings.en.json` key |

## 5. Vendoring, compile-check, and child-copy integration

1. **Vendoring `inkjs` (`620 §5–§6`):**
   - Vendor a single pinned MIT release of `inkjs` runtime (`dist/world/vendor/ink.js`, ESM or thin ESM wrapper) + `dist/world/vendor/inkjs-LICENSE.txt`, and record exact version, commit/tag, source URL, and MIT license in `NOTICE`.
   - Keep the compiler (`inkjs/compiler` or pinned dev tool) out of `dist/` runtime assets — only compiled `.ink.json` files ship in `dist/world/content/dialogue/` and register in `scripts/build-world-offline.mjs`.
2. **Deterministic compile & validation check (`scripts/check-world-dialogue.mjs`, wired into `test/world-dialogue-checks.mjs`):**
   - Recompiles every `content/world/dialogue/*.ink` and fails if its committed `dist/world/content/dialogue/*.ink.json` differs (zero stale compiled files).
   - Verifies every spoken line carries a unique `#line:<id>` and valid `#speaker:<id>`, every `#event:<code...>` is in the closed whitelist, and every branch terminates within a bounded step limit.
   - Extracts all spoken lines + `strings.en.json` values and runs them through `scripts/check-child-copy.mjs`'s vocabulary/house-rule checks so every new dialogue burndown is copy-checked automatically!

## 6. Parallel dialogue burndown contract (10 stops × 6 acts)

Once the first vertical slice (`barn.ink` + `barn-mended.json` + runtime + checks) lands, **dialogue authoring becomes a pure parallel text burndown** with zero merge conflicts on UI or Phaser code:

| Shard family | Files owned per shard | Dependencies | Verification per shard |
|---|---|---|---|
| **Act I–II valley stops** (10 shards, 1 per stop in `valley.json`) | `content/world/dialogue/<stop>.ink` + `dist/world/content/dialogue/<stop>.ink.json` | Spine PR merged | `check-world-dialogue.mjs` + `check-child-copy.mjs` + cross-vendor review |
| **Act III–VI narrative scenes** (4 shards, 1 per act) | `content/world/dialogue/act-<n>-<scene>.ink` + `dist/world/content/cutscenes/act-<n>-*.json` | Spine PR + Spec 681 story-layer variables | Exhaustive branch walk + `validateCutscene` + `check-child-copy.mjs` + cross-vendor review |
| **Familiar-greeting callbacks** | Variables bound from existing farm facts (`mail_delivered`, `quay_kept`, `story_market`, `story_birthday`) | Spine PR | Neutral default tested when farm fact is absent (never invents prior meeting!) |
| **Bilingual companions (ES / FR)** | `dist/world/content/strings.es.json`, `strings.fr.json` keyed by `#line:<id>` | English lines merged | Separate `LANG-PANEL` review per language (`667 §3`, `117`) |

## 7. Presentation, accessibility, and offline

- **Controls:** 44 × 44 CSS px choice buttons and **Next** / **Skip** / **Hear** / **Close** buttons, visible focus moving to dialogue text on open and returning to the stop opener on close, Escape closes cleanly.
- **Audio & captions:** **Hear** keys by `lineId` (local clip in `voices/cues.mjs` if present, otherwise Web Speech API fallback), stops cleanly on advance/close/navigation, and loses nothing when muted because all lines are visible on screen.
- **Responsive & offline:** Tested at 320, 390, and 820 px with no horizontal overflow; `ink.js`, `dialogue-core.mjs`, `cutscene-core.mjs`, `dialogue-ui.mjs`, `cutscene-ui.mjs`, `strings.en.json`, and all `.ink.json` / cutscene JSON files registered in `scripts/build-world-offline.mjs` and verified via `--check` + offline reload.

## 8. Upstream study and curriculum boundary

- **Refreshed 2026-12-15:** `kentlangley/Jane` `LESSONS.md` unchanged since [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (last edit `58b0436`, 2026-12-12; studied: authored content packs separated from player runtime); `withmarbleapp/os-taxonomy` `data/teaching-research.json` and `data/dependencies.json` unchanged at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (2026-11-30). Local Marble pin: `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **External dependency planned for build slice:** `inkjs` (MIT license, [y-lohse/inkjs](https://github.com/y-lohse/inkjs)) — exact pinned version and license notice required in the build PR before merge.
- **Curriculum boundary:** Infrastructure only — claims zero Marble topics and makes no atlas or coverage changes.

## 9. Acceptance checks (planned for the build slice)

- **Unit (`test/world-dialogue-checks.mjs`):** All §4 trace rows, `check-world-dialogue.mjs` compile parity + tag/whitelist checks, `validateCutscene` positive/negative cases, layer-boundary check verifying `dialogue-core.mjs` and `cutscene-core.mjs` never reference DOM/Phaser/`fetch`, and `farm-data.mjs` save-equality check proving zero Ink state is written to `farm.progress`.
- **Browser, Chromium (`test/world-dialogue-browser.py`):** Barn request conversation plays both branches ("What happened?" and "Can I help?"), opens the real barn request cleanly, plays `barn-mended` cutscene on delivery, skips mid-cutscene with zero state loss, works at 320 / 390 / 820 px with keyboard-only, reduced motion, mute, and offline reload; existing `test/world-cauldron-browser.py` and `test/world-valley-browser.py` pass unchanged.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and infrastructure establishes no learning claims.

## 10. Open questions for owner sign-off

1. **Compiler placement:** Should the Ink compiler run via a small dev-only `package.json` `devDependency` (`inkjs`) or a vendored local tool under `scripts/` so `check-world-dialogue.mjs` works offline on every machine without `npm install`? (Recommend checking which fits `learning-garden`'s zero-install CI best before the build PR.)
2. **First migration scope:** Ship the spine with just `barn.ink` + `barn-mended.json` (Spec 620 §8 minimal proof, recommended) before opening the 10-stop × 6-act parallel dialogue burndown?
3. **Cutscene film step:** Leave the `film` step validated in schema with a local `<video>` adapter behind the existing PR 225 / Spec 634 video hold until films are commissioned (recommended)?
