# 687 · Checking a Stage Order at Story Loft (L2-E1)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Completes the fifth and final first-release strand slice from [factory/out/investigate/six-act-pack-map.md](../../factory/out/investigate/six-act-pack-map.md) (**H2, C1, L2, S4, S8**) by building **L2-E1 (*Check the order before the curtain*)** in the Story Loft (`cafe`), grounded in [I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L5-L18), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L585-L602), [spec 666](666-learning-in-the-world.md), [spec 670](670-the-first-show.md), and the live Story Loft runtime ([dist/world/loft.mjs](../../dist/world/loft.mjs), [dist/world/loft-core.mjs](../../dist/world/loft-core.mjs)).

## 1. Observed at the pin (`ba15a6ec`) — what already exists vs what this slice adds

- **Already live in `dist/world/loft.mjs` (`9ab287ad`, `1bb7e4de`, `29279a23`):**
  - Stage cue swapping (`#loft-cues`, initial `order = ['hat', 'light', 'bow']`), line picker (`#loft-lines`), rehearsal playback (`#loft-play`), and **Mira’s 3-step rehearsal demonstration** (`#loft-demo`, `mira = ['bow', 'light', 'hat']` → `'Mira checks her order...'` → `fixed = ['light', 'hat', 'bow']`, leaving the player's strip untouched via `#loft-skip` / `Back to my cues`, `loft.mjs:143–241`).
  - **Magpie return** on a kept farm whose show was already offered (`returning = !farms.temporary && round.story?.page === true && round.story?.show === true`, `loft.mjs:146,198–215,243–260`), distinguishing an early bow (`order.indexOf('bow') < order.indexOf('hat')`, hat sails over the bowed magpie) from a late bow (magpie snaps the hat and bows with it in its beak).
  - Three sibling counters (`Tickets` with Spec 674 bun change, `Audience` with lookout plans, `Drinks` with Spec 673 late ducks), verified by `test/world-loft-browser.py`.
- **Gap closed by Spec 687 (L2-E1):**
  - At `ba15a6ec`, all three L2-E1 candidate topics (`mt_mvXufozy2s` *Asking for Help*, `mt_8dstvf-KKb` *Checking Your Own Work*, `mt_QR3vxbN1o4` *Planning a Task*) remain `"not yet mapped"` in `curriculum/topic-coverage.csv:399,400,408`.
  - The live Stage counter currently offers only `Play my show`, `Show me Mira’s`, and `Offer this idea` — it has **no explicit pre-curtain plan card** (stating what should happen before moving cues), **no self-check step** (*"Check my order"* comparing the rehearsed order against the player's own chosen goal), and **no distinction between having a go first vs asking Dot/Mira for help** (Pip's pratfall in `I1-five-strands-claude.md:592`: calling the order done before checking, then asking Dot to fix it before looking himself).

## 2. World placement, Five Tests (`666 §2`), and interaction design

Mount strictly inside the existing Story Loft **Stage** counter (`dist/world/loft.mjs`, `cafe` stop) — zero new rooms, zero new dialogs, zero changes to `Tickets`, `Audience`, or `Drinks`, and zero new farm-save keys (reuses existing `round.story.show === true` only!).

### Spec 666 §2 Five Tests

1. **Reason to act (need):** Before the curtain opens (and again when Bramble's magpie takes Pip's part on a kept-farm return), Dot asks whether the running order matches what the player wants the audience to see. Pip calls his first strip "done" even when the bow lands before the hat, then immediately asks Dot to fix it before looking himself.
2. **Object to manipulate (handle):** Alongside the existing three cue buttons (`#loft-cues`, swap two cards) and line buttons (`#loft-lines`), add an optional, non-blocking **Stage Plan & Check strip** (`#loft-plan-strip`) with:
   - **Pick a stage goal (optional plan before moving cues — `mt_QR3vxbN1o4`):** Three reversible visit-only goal cards (`hat-before-bow`: *"Joke before the bow"*, `light-first`: *"Lamp on before the trick"*, `surprise-bow`: *"Early bow for a laugh"*) — or *"No goal card"* (play freely). Never gates `#loft-play` or `#loft-share`.
   - **Check my order (`#loft-check`, `mt_8dstvf-KKb`):** Compares the player's current 3-cue order against their chosen goal card (or, when no goal is picked, highlights which cue lands first and where `bow` sits relative to `hat`), showing a plain-language stage check (*"The bow comes before the hat — is that the joke you wanted?"* or *"Lamp first, then hat, then bow — matches your plan!"*) without forcing a rewrite.
   - **Ask Dot (`#loft-ask-dot`, `mt_mvXufozy2s`):** Always optional and never locks play. When tapped **before** the player has tried a swap or rehearsal (`triedSelf === false`), Dot gently invites them to look once first (*"Try tapping one play or swap first — or tap Show me Mira’s if you’d like to watch my example now."*) while STILL letting them open Mira's example immediately with one tap (never blocking help!). When tapped **after** the player has tried a swap or rehearsal (`triedSelf === true`), Dot offers a targeted, separate-material clue from her sketchbook without touching the player's cue strip.
3. **Worked demonstration on separate material:** Preserves and extends existing **Show me Mira’s** (`#loft-demo`, `mira = ['bow', 'light', 'hat']` → `fixed = ['light', 'hat', 'bow']`) with Dot's explicit sketchbook note (*"I checked my own strip before calling it done"*). The player's cue order, chosen line, and chosen goal card remain **byte-identical** before, during, and after Mira's demonstration (`loft.mjs:219–233`). Skip or close works at any step.
4. **Different use (changed context):** On a kept-farm return after offering the show (`returning === true`, including after offline reload), Dot introduces Bramble's magpie (`#loft-magpie`). The player can set a goal card for the **new actor** (e.g., *"Early bow so the hat sails over"* vs *"Late bow so the magpie catches it"*), rehearse, and check whether the magpie's bow landed where they planned — applying the same Plan → Check → Ask habit to a **different comic timing goal** where an early bow is deliberately funny rather than a mistake!
5. **Visible playable return (what lasts):** Reuses the existing `round.story.show === true` mark (`loft.mjs:254–260`) — adds **zero** new save keys, zero persisted cue layouts, zero effort/grit labels, and zero inferred mastery (`I1-five-strands-synthesis.md:18`). On return on a kept farm, Dot greets the player for the magpie rehearsal and invites them to check the order with her; temporary visits (`farms.temporary === true`) and fresh farms stay honest and never promise a saved return (`loft.mjs:247–252`).

## 3. Pure core API & file layout (`620 §3`)

Extend `dist/world/loft-core.mjs` (pure ESM, zero DOM/Phaser/storage) and keep all Stage UI wiring inside `dist/world/loft.mjs` + `dist/world/loft.css`:

```js
// Added pure exports in dist/world/loft-core.mjs:
export const stageGoals = Object.freeze([
  {id: 'hat-before-bow', label: 'Joke before the bow', check: order => order.indexOf('hat') < order.indexOf('bow')},
  {id: 'light-first',    label: 'Lamp on first',       check: order => order[0] === 'light'},
  {id: 'surprise-bow',   label: 'Early bow for a laugh', check: order => order.indexOf('bow') < order.indexOf('hat')},
]);

export function checkStageOrder(order, goalId = null, {magpie = false} = {})
// → {valid, goalId, matchesGoal: boolean | null, earlyBow: boolean, lightFirst: boolean, summary: string}

export function dotHelpPrompt({triedSelf = false, goalId = null, magpie = false} = {})
// → {kind: 'try-first-or-watch' | 'targeted-clue', text: string, canOpenMira: true}
// Never blocks access to Mira's separate-material demonstration; never mutates player order.
```

- **Strict evidence & privacy guard (`666 §4`, `I1-five-strands-synthesis.md:18`):**
  - `stageGoals`, `goalId`, `triedSelf`, and `#loft-check` state live **strictly in visit memory** inside `open()` (`loft.mjs`) and are cleared on close or farm switch.
  - Zero persistence counts, zero help-request tallies, zero "checked work" or "asked for help" flags written to `farm.progress` or exported copies.
  - No child free-text or sketchbook drawings saved.

## 4. Renderer-free trace (planned additions to `test/world-loft-checks.mjs`)

| Step | Action | Expected pure result |
|---|---|---|
| 1. Goal checks (standard & magpie) | `checkStageOrder(['hat', 'light', 'bow'], 'hat-before-bow')` vs `checkStageOrder(['bow', 'light', 'hat'], 'hat-before-bow')` vs `checkStageOrder(['bow', 'light', 'hat'], 'surprise-bow', {magpie: true})` | `matchesGoal: true`, `false` (`earlyBow: true`), `true` (`earlyBow: true`) |
| 2. Lamp-first check | `checkStageOrder(['light', 'hat', 'bow'], 'light-first')` vs `checkStageOrder(['hat', 'light', 'bow'], 'light-first')` | `matchesGoal: true` vs `false` (`lightFirst: false`) |
| 3. Free play without goal | `checkStageOrder(['hat', 'light', 'bow'], null)` | `valid: true, matchesGoal: null`; neutral summary naming order without judging it wrong |
| 4. Invalid / corrupted order input | `checkStageOrder(['hat', 'hat', 'bow'], 'light-first')` or non-array | `valid: false, matchesGoal: null` (never throws) |
| 5. Asking Dot before vs after self-try | `dotHelpPrompt({triedSelf: false})` vs `dotHelpPrompt({triedSelf: true, goalId: 'light-first'})` | Both return `canOpenMira: true`; first gently invites a look while still offering Mira immediately, second gives a separate-material check clue without mutating player state |
| 6. Existing Loft checks preserved | Existing `offers`, `canCelebrate`, `lateDemo`/`lateReply` (673), `bunDemo`/`bunReply` (674) | 100% unchanged and green |

## 5. Upstream study, Marble pin `96a7933` crosswalk, and curriculum boundary

- **Upstream study (`AGENTS.md:78–86`):**
  - `kentlangley/Jane` `LESSONS.md` checked at [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (studied: keeping separate-material worked examples decoupled from the learner's live workspace; nothing imported).
  - `withmarbleapp/os-taxonomy` checked at [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and local Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Candidate Marble topics & direct hard-prerequisite crosswalk (ZERO atlas claim in this spec):**

| Candidate ID | Marble name (`96a7933`) | Strand / Act (`spec 49 §8`) | Direct hard prerequisites (`dependencies.json`) | In-scene disposition & scope boundary |
|---|---|---|---|---|
| `mt_8dstvf-KKb` | **Checking Your Own Work** | L2 · Act II | *(none — root META topic)* | Narrow candidate fit: player rehearses their own 3-cue strip and compares it against their own chosen stage goal (`#loft-check`) before offering. Scoped strictly to concrete stage cue order; no general proofreading or mastery claim. |
| `mt_QR3vxbN1o4` | **Planning a Task** | L2 · Act II | `mt_8dstvf-KKb` (*Checking Your Own Work*) | Direct hard prerequisite satisfied **in the same encounter**: player first checks a live/rehearsed strip (and watches Mira check hers), then picks a simple before-you-start stage goal card (`stageGoals`) before rearranging cues. Scoped to single-step 3-cue ordering only; multi-step project planning remains unclaimed. |
| `mt_mvXufozy2s` | **Asking for Help** | L2 · Act II | *(none — root META topic)* | Narrow candidate fit: distinguishes having a go yourself first (`triedSelf`) from tapping **Ask Dot** (`#loft-ask-dot`) when stuck, without ever gating or penalizing help. Scoped to optional in-scene help choice; no behavioral profile or persistence inference. |

- **Zero unilateral atlas change:** This spec proposes **zero** edits to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`. Any future coverage row requires owner admission after build and playtest verification.

## 6. Accessibility, copy scan, offline, and acceptance checks

- **Accessibility & copy scan:** Every new button (goal cards, `#loft-check`, `#loft-ask-dot`) is >= 44 × 44 CSS px, keyboard-operable, with visible focus states and `aria-pressed` / `role="status"` announcements. `test/world-loft-checks.mjs` invokes `scanCopySource` directly on `dist/world/loft-core.mjs` and `dist/world/loft.mjs` (0 review candidates).
- **Browser, Chromium (`test/world-loft-browser.py`):**
  - Existing Story Loft, Spec 673 (`Drinks` late ducks), and Spec 674 (`Tickets` baker's change) tests stay 100% green.
  - New assertions verify: (a) selecting a goal card, rehearsing, and checking order shows accurate match/mismatch feedback; (b) opening **Ask Dot** before vs after a self-try preserves the player's cue order and lets Mira's demo run cleanly; (c) player's cue order, chosen line, and goal card are **byte-identical** before and after Mira's demo; (d) temporary visit, fresh saved farm, and pre-existing offered show (magpie return with `surprise-bow` goal after offline reload) all behave honestly with zero horizontal overflow at 320 / 390 / 820 px and zero extra save keys; (e) `scripts/build-world-offline.mjs --check` passes.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and visit-only stage checks measure no independent mastery.

## 7. Open questions for owner sign-off

1. **Goal-card prominence:** Show the optional 3-button goal row collapsed under a compact toggle (`Set a stage goal`) so the initial Stage view stays minimal (recommended, preserves `test/world-loft-browser.py` visual compactness), or display the three goal buttons directly above `#loft-cues`?
2. **Coverage admission timing:** Hold `curriculum/topic-coverage.csv` unchanged until a post-build playtest confirms players actually use `#loft-check` and `#loft-ask-dot` voluntarily (recommended), or admit scoped-practice rows for `mt_8dstvf-KKb`, `mt_QR3vxbN1o4`, and `mt_mvXufozy2s` alongside the build PR?
