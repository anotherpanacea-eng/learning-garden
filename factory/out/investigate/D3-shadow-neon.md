# D3 · Wick settles a wager

Fleet custody [#2059](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2059) · Order `INVESTIGATE-D3-shadow` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `main` `ba15a6ecfd434dea1dccc2b5facea5764021a50e`. Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. Separates the stage’s fixed halfway point-projection geometry from real optics; claims zero shadow-size scaling or solar-cycle coverage. Preserves cauldron interaction and offers sample access without a saved school. No implementation, save migration, new room, or deployment.

## 1. Playable today, exact projection derivations, and giveaways replaced

### Playable today (`ba15a6ec`)
- **Shadow Theatre (`dist/world/shadow-core.mjs:1–19`):**
  - `stops = [208, 480, 752]` (`L3`), `lampY = 505` (`L4`), `puppet = {x: 480, y: 318}` (`L5`).
  - `projection(x) = {x: 2 * puppet.x - x, y: 2 * puppet.y - lampY}` (`L6`), i.e. `x_shadow = 960 - x_lamp` and `y_shadow = 2 * 318 - 505 = 131` (fixed halfway point projection: the puppet sits halfway between the lamp rail `y = 505` and the screen plane `y = 131`, distance `187` stage units each way).
  - `cast(hats, lamp, school)` (`L13–19`) maps `friend = 2 - lamp`, where `friends = ['Frog', 'Duck', 'Bear']` (`dist/world/shadow.mjs:7`).
- **Opening & host (`dist/world/shadow.mjs:24–90, 147–159`, `dist/world/cauldron.mjs:627–629, 691–698`):** Today `#cast-spell` only appears inside `#cauldron-panel` once `round.school` is chosen (`cauldron.mjs:693`); continuous pointer dragging on the lamp rail already previews intermediate projections (`shadow.mjs:147–159`); and optional **Show me** help (`shadow.mjs:58–60`) **gives the answer away**: `"Lamp left. Wick blocks the light. Shadow on Bear! Now try right."`
- **Story Loft cue lamp (`dist/world/loft-stage.mjs`):** The Story Loft’s stage cue lamp illuminates a warm stage wash — it does **not** currently simulate geometric shadow projection; any borrowed prop in the Loft needs its own rule check.
- **Closest existing experiment (`Spec 646`, `shadow.mjs`):** Players tap or drag left/middle/right to cast school-themed hats on Bear/Duck/Frog (`cast`), with no pre-reveal prediction target and an optional **Show me** hint that announces the opposite-side rule up front. **Giveaway replaced:** D3 replaces the rule-spoiling optional help text with a separate tabletop example, puts a **paper prediction target** in the player’s hand *first*, and provides a **borrowed-lantern sample entrance** (using a plain stage lantern with zero school requirement — never changing cauldron recipes or bypassing cauldron interaction!).

### Exact projection table & non-discriminating case (`shadow-core.mjs:3–6`)

| Lamp stop (`index`) | Lamp `(x, y)` | Derived shadow `(2·480 - x, 2·318 - 505)` | Target friend (`2 - lamp`) | Pip ("follows lamp") vs. Wick ("opposite side") |
|---|---|---|---|---|
| Left (`0`) | `(208, 505)` | **`(752, 131)`** (`+272` right of center) | **Bear** (`2`) | **Discriminates!** Pip predicts Frog (`208`), Wick predicts Bear (`752`). |
| Middle (`1`) | `(480, 505)` | **`(480, 131)`** (`0` offset) | **Duck** (`1`) | **Non-discriminating!** BOTH Pip and Wick predict Duck (`480`); proves nothing! |
| Right (`2`) | `(752, 505)` | **`(208, 131)`** (`-272` left of center) | **Frog** (`0`) | **Discriminates!** Pip predicts Bear (`752`), Wick predicts Frog (`208`). |

- **Fixed halfway model vs. real optics:** Because `puppet.y = 318` is fixed equidistant (`187` units) from `lampY = 505` and screen `y = 131`, **lamp-displacement scaling is strictly inverted 1 : 1** (`Δx_shadow = -Δx_lamp`), while the rendered puppet silhouette in `shadow-stage.mjs:88, 154` is drawn at a fixed `2×` scale (never changing dynamically with distance!). Light rays are idealized point-source rays. This model deliberately **cannot** support claims about variable shadow-size scaling (`d_screen / d_lamp`), penumbra, transparent/translucent materials, or sun/solar-cycle shadow angles!
- **Unseen intermediate prediction & inversion (proposed paper overlay):**
  - Placing the lantern halfway between Left (`208`) and Middle (`480`) at `x_lamp = 344` (`Δx = -136`) projects to `x_shadow = 960 - 344 = 616` (`Δx = +136`, halfway between Duck and Bear).
  - **Inversion (hidden lantern return):** Given an observed shadow at `x_shadow = 616`, inverting `x_lamp = 960 - x_shadow` locates the hidden lantern at `344` (left of center), telling the stagehand to slide **right** (`+136`) to center it on Duck (`480`).
  - **Distinguishing an offset puppet from a mislabelled rail:** Suppose the puppet is shifted `+20` right (`puppet.x = 500`) vs. the rail labels `Left`/`Right` are swapped (`208 ↔ 752`):
    - **Test at Middle (`x_lamp = 480`)!** Under a **mislabelled rail**, Middle still stays at `480` so the shadow lands squarely on center (`480`). Under an **offset puppet (`500`)**, Middle projects to `2·500 - 480 = 520` (`+40` right of center)! What was non-discriminating for Pip vs. Wick becomes the **exact discriminating test** for offset puppet vs. swapped rail!

## 2. Two competing designs and recommendation

- **Option A — Guided Three-Stop Quiz (discarded):** Forces Left → Middle → Right and asks "Which way did it move?" *Gains:* trivial script. *Loses:* eliminates experimental design, target placement before reveal, and why Middle fails to settle the wager.
- **Option B — Wager Bench with Pre-Reveal Target & Trace Overlay (recommended):**
  - Inside `#shadow-theatre` (plus a sample-lantern entrance requiring **no saved school**), Pip and Wick state their rival predictions (*"Follows the lamp"* vs. *"Slides the other way"*).
  - Before turning the lamp on, the player pins a **paper target** on the screen, chooses a lamp stop (Left / Middle / Right — or, on the proposed paper overlay, an intermediate mark), and flips the switch.
  - Two independent, reversible switches keep unfinished experiments intact:
    1. **Wager mode:** *Settle Pip vs. Wick* (3 stops + trace overlay) vs. *Hidden lantern / Offset-puppet check* (paper overlay + inverse prediction).
    2. **Fair-test check toggle:** *Hold puppet fixed* vs. *Confounded comparison* (separating **colour-only** — where swapping puppet paint colour while holding position fixed has **zero** positional effect in this model — from **puppet-position + lamp-stop** changed together, which genuinely confounds causal attribution so the player must hold puppet position fixed to isolate the lamp!).
  - *What Option B loses:* Keeping continuous numeric tick-marks on a proposed paper overlay (while `shadow.mjs:147–159` already handles free drag preview) avoids complicating `shadow-stage.mjs`'s discrete 3-friend hat animations.

## 3. Variation check and evidence boundary

- **Player A (demo + minimal reading, hard decision):** Opens **Show me** (separate tabletop **coin-and-candle card**: moving the candle left throws the coin's shadow right without revealing Willowbank's puppet-stage stops; player's wager pins stay untouched, dismissible anytime), uses visual arrows + speech, and jumps straight to the **Hidden lantern** challenge (placing where the unseen lantern must sit for a shadow on Bear, then verifying). Mid-attempt, Player A toggles **Trace overlay** on to compare two previous shots without losing their target pin (Undo & Exit active).
- **Player B (fluent explainer, challenges obvious answer):** Skips demo, intentionally tests **Middle (`480`)** first and sees BOTH Pip's and Wick's marks hit Duck (`"A tie! That test couldn't tell them apart"`), switches to **Left (`208`)** to break the tie, then switches to **Offset puppet vs. mislabelled rail** where Middle *is* the decisive test!
- **Evidence boundary:** Placing targets with the trace overlay and **Show me** is **supported performance** (no mastery claim). A **lucky result** could conceal picking Left by habit without realizing Middle was uninformative. **Independent evidence** shows when a player predicts *before* clicking why Middle cannot separate Pip and Wick, separates the **observed landing** (`x = 752` on Bear) from the **causal explanation** ("moving lamp left shifts shadow right"), or identifies the hidden stagehand's move direction on a fresh return without a trace overlay; **transfer is disproved** if on a fresh return with a recoloured puppet + moved lamp they blame the puppet's colour for shifting the shadow's position instead of holding position fixed.

## 4. Marble `96a7933` curriculum audit

| Topic ID | Strand / Act (`49 §8`) | Direct hard prerequisites (`dependencies.json`) | Verdict |
|---|---|---|---|
| `mt_qgb76wHN2X` **Fair testing** | S1 · Act II | `mt_Wa44s-f8Ws` (*Simple tests and experiments*, unmapped — **bridged inline** by letting the player run simple single-move lamp trials before testing the confounded two-change case). *Deeper ancestors deferred.* | **Narrowed strong fit.** Covers holding variables fixed (puppet position & screen) while varying one factor (lamp position) and diagnosing a confounded test; excludes formal lab reports. |
| `mt_obF-6VYRya` **Changing Your Mind with Evidence** | S1 · Act II | `mt_Hw70LI5xza` (*Observation vs Interpretation*, **scoped practice** in `curriculum/topic-coverage.csv:1432` — **bridged inline** as well by recording the *observed landing spot* separately from the *causal explanation* before updating the wager card). Soft: `mt_TDUpy57QVM`. | **Narrowed strong fit.** Directly models making a prediction, separating observation from causal interpretation, and updating a claim with trace evidence. |
| `mt_Oru08pKlxd` **How Shadows Form** | **S6** · Act II | `mt_4i-FKXDDXh` (*Light & Seeing in the Dark*, unmapped), `mt_p6frRFuxS6` (*Transparent, Translucent & Opaque*, unmapped), `mt_YPSx5pbpVl` (*Light & Sound Vocabulary*, unmapped). | **Reject / defer full claim.** All three direct hard prerequisites are unmapped, and `shadow-core.mjs`'s fixed halfway model (`y = 131`) does **not** teach opaque vs. translucent materials or variable shadow-size changes. Never award shadow-size or solar-cycle coverage from D3. |

## 5. Candidate slices (Spec 666 §2 & Spec 620 split)

### Slice 1 (Recommended first build) — Wick’s wager target & trace overlay (`farm`, `#shadow-theatre`)
```text
Five tests (partial teaching claim under Spec 666:32-51 — Test 5 deferred pending owner save decision):
1 need: Pip says shadows follow the lamp and Wick says they move opposite; pick one test that actually tells them apart
2 handle: place a paper prediction target before lighting, pick Left/Middle/Right (plus optional colour-only vs confounded puppet-position change), overlay two traces, separate observed landing from causal claim, revise the wager card
3 demonstration: separate coin-and-candle tabletop card showing opposite-side shadow; player's stage target and traces stay untouched
4 different use: Slice 2 hidden-lantern return (infer which way the unseen stagehand must slide the lantern to land a shadow on a target, plus diagnosing a confounded puppet-position vs colour-only change)
5 lasts: DEFERRED (partial claim under Spec 666:32-51) — visit-only theatre state cannot prove a lasting post-sleep world change; proposed pinned wager trace beside the cauldron requires a separate owner save decision
```
- **Split & access:** Pure `dist/world/wager-core.mjs` (`projectHalfway(lampX, puppetX = 480)`, `invertHalfway(shadowX, puppetX = 480)`, `discriminates(lampX)`, `diagnoseConfound(trialA, trialB)`) + swappable `content/wager.json` (second example: offset puppet `puppetX = 500` vs. swapped rail labels) hosted inside `dist/world/shadow.mjs` with a sample-lantern opener available **even when `round.school` is unset** (without modifying cauldron mixing). Touch >= 44 px, keyboard, reduced-motion instant shadow lines, silent visual traces + speech, 100% offline. Older, temporary, and second farms isolate cleanly in memory with zero save migration.

### Slice 2 (Follow-up) — Hidden lantern & borrowed-prop Loft return (`cafe`, `#loft` / `#shadow-theatre`)
```text
Five tests (partial teaching claim under Spec 666:32-51 — Test 5 deferred pending owner save decision):
1 need: the lantern is hidden behind a curtain and the shadow lands off-mark; tell the stagehand which way to slide it (and test whether a recoloured or shifted puppet caused the miss)
2 handle: read the observed shadow mark on the paper overlay, invert lamp position, choose Left/Right move instruction, and isolate a colour-only swap vs shifted puppet before revealing behind the curtain
3 demonstration: separate hidden-candle-behind-screen card showing one worked inversion; player's screen marks stay untouched
4 different use: independent return to Slice 1's offset-puppet vs mislabelled-rail diagnostic at Middle (480)
5 lasts: DEFERRED (partial claim under Spec 666:32-51) — held until Loft borrowed-prop host and optional lasting reaction receive owner approval
```

**Flags for Codex:** (1) Confirm rejecting/deferring `mt_Oru08pKlxd` (all 3 hard prereqs unmapped + fixed halfway model excludes shadow size); (2) Confirm adding a school-free sample-lantern entry to `#shadow-theatre` without altering cauldron progression.
