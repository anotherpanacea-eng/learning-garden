# Bramble’s gate · Isolated prototypes and 144-tune audit

**Pinned game revision:** `8025733a` (`origin/main`) · **Scope:** isolated renderer-free prototypes only under `factory/out/prototypes/bramble-gate/`. Changes no `dist/` files, no saved-farm schema, no offline manifest and no existing specs. Disjoint from Spec 674 (`docs/specs/674-bakers-change.md`).

Two unsettled Act II mechanics compete for the next visit at Bramble’s gate (`ribbon`), reusing [`dist/world/ribbon-core.mjs`](../../../../dist/world/ribbon-core.mjs) without editing it:

1. **Pip’s tail bow** ([`bow-fold-core.mjs`](./bow-fold-core.mjs)) — from the [Willowbank model trial](../../investigate/Willowbank-model-trial.md) (fold the strip into a bow, rotate to change which colours meet, wag backwards with Opus’s palindrome joke, optional magpie-borrows-one-square variation, explicit keyboard focus and still steps).
2. **A sign you can hear** ([`border-repair-core.mjs`](./border-repair-core.mjs)) — from [I2 · Eleven kinds of play](../../investigate/I2-kinds-of-play.md) (find the shortest repeating unit with a sliding frame, then return to repair a silent shape-keyed sign missing one pinched tile).

Run the exhaustive verification and counterexample suite from the repo root:

```sh
node factory/out/prototypes/bramble-gate/check.mjs
```

## Exhaustive audit across all 144 legal `readRibbons` saves

`readRibbons` in [`ribbon-core.mjs`](../../../../dist/world/ribbon-core.mjs) accepts `part.length` in `1..3`, three colours (`red`, `blue`, `gold`), and integer `repeats >= 1` with `repeats * part.length <= 9`. That defines **144** legal saved tunes (**123** distinct expanded strips). Today’s gate UI in [`counter.mjs`](../../../../dist/world/counter.mjs) and [`ribbons.json`](../../../../dist/world/content/ribbons.json) can produce **29** of them (3 puzzle cases plus 27 length-3 × 2 compositions in **My tune**, with Case 2 overlapping).

### Counterexamples found for Pip’s tail bow

In the [model trial](../../investigate/Willowbank-model-trial.md), Codex caught `red, blue, gold` × 2 always having one match under every rotation and revised the prompt to ask *which colour* matches, skipping straight to wag on monochrome tunes. Checking all 29 UI-reachable tunes and all 144 legal saves exposes three additional cases that a real spec must handle:

| Class (bow-fold) | Live UI tunes (29) | All legal saves (144) | Behaviour under end-to-end fold + rotation |
| --- | ---: | ---: | --- |
| `no-match-even` (zero matches at every rotation) | **1** (`Case 0`: `R B × 4`) | **30** (`AB × 1..4`, `ABC × 1`) | Every rotation has **0** matching pairs. Asking *"Which colour will match?"* is unsolvable on the very first built-in gate puzzle unless the magpie borrows a square. |
| `palindrome-unlock` (rarer colour needs full palindrome) | **19** (`Case 1`: `AAB × 3` + 18 `AAB/ABA/ABB × 2`) | **36** | Frequent colour matches at every rotation; the rarer colour can never match alone and only matches when the entire strip becomes a palindrome (triggering both colours and the mirror joke at once). |
| `cycle-colours` (always 1 match, cycles all 3 colours) | **6** (`Case 2` + 5 `ABC × 2`) | **12** (`ABC × 2`, `ABC × 3`) | Every rotation has exactly 1 matching pair; rotating cycles through all three colours (and on `ABC × 3` the matching colour always matches the centre knot). |
| `monochrome` (only 1 colour, length ≥ 2) | **3** (`AAA × 2`) | **45** | Always a palindrome with 1 colour; go straight to wag. |
| `single-tile` (length 1) | **0** | **3** (`A × 1`) | Go straight to wag; if the magpie tries to borrow a square, return the only square. |
| `toggle-match` (can reach both 0 and ≥ 1 matches by rotating alone) | **0** | **18** (`AAB/ABA/ABB × 1`, length 3) | Only unreachable legacy length-3 saves can toggle 0 ↔ match by rotating alone without the magpie. |

**Key design takeaway for Pip’s tail bow:** Out of all 29 tunes a player can actually make at Bramble’s gate today, **0/29** can toggle between zero and non-zero matches by rotating alone, and **Case 0 (`red, blue` × 4)** — the first puzzle a child solves — has **0 matches at every rotation**. Inviting the magpie to borrow one square flips parity (`8 → 7`), immediately rescuing Case 0 into a rich 7-tile strip whose rotations span `0, 1, 2, and 3` matching pairs (including a full palindrome at shift 0) and both colours. In `bow-fold-core.mjs`, `classifyBowStrip` detects all six classes up front, flags `aim-needs-magpie` / `aim-needs-magpie-return` honestly when an aimed colour is unreachable in the current parity, and returns the only square on `length === 1`.

### Edge cases and uniqueness proof for A sign you can hear

| Property across all 144 legal saves | Count | Prototype handling in `border-repair-core.mjs` |
| --- | ---: | --- |
| Repeating tunes (`primitive.repeats >= 2`, includes all 29/29 UI tunes) | **111 / 144** | Every single-tile gap across all **714 / 714** `(tune, gap)` pairs has a **unique** forced colour under exact-divisor repetition (`period <= 3, repeats >= 2`). Zero ambiguous signs exist. |
| Non-primitive saved `part` (`AA × 1..4`, `AAA × 1..3`, includes 3/29 UI `My tune` saves) | **21 / 144** | `primitiveUnit(strip)` computes the true shortest unit (`[A]` length 1) rather than trusting `saved.part.length`. Picking length 3 on `AAA × 2` returns `repeats-but-not-shortest` instead of falsely accepting or punishing. |
| Non-repeating legacy saves (`primitive.repeats === 1`: `A × 1`, `AB × 1`, `AAB/ABA/ABB × 1`, `ABC × 1`) | **33 / 144** | `prepareBorderStrip` doubles a working copy (`doubledForBorder: true`) so legacy saves still produce a repeating border with a unique gap repair, without mutating the saved farm record. |
| `AAB × 2` length-2 misconception (`[R, R]` on `R R B R R B`) | Witness | `evaluateFrame` returns `mismatch` with `firstMismatchIndex: 2`, `expectedAtMismatch: 'red'`, `actualAtMismatch: 'blue'`. |

## Side-by-side comparison against the lesson brief

Following [Spec 620](../../../../docs/specs/620-world-core-split.md), [Spec 666](../../../../docs/specs/666-learning-in-the-world.md) and [`factory/lesson-brief.md`](../../../lesson-brief.md):

| Criterion | Pip’s tail bow (`bow-fold-core.mjs`) | A sign you can hear (`border-repair-core.mjs`) |
| --- | --- | --- |
| **Reused core** | `colours`, `pitches`, `readRibbons`, `repeatPart` from `ribbon-core.mjs` (0 edits) | Same four imports from `ribbon-core.mjs` (0 edits) |
| **Writer-swappable without code** | `borrowedTune`, `demoTune`, `colourNames`, `shapeLabels` | `borrowedTune`, `demoTune`, `colourNames`, `shapeKey`, `gapIndex` |
| **Save impact** | Reads `round.ribbons` read-only; no new save field needed for prototype | Reads `round.ribbons` read-only; changing the gate tune changes the next sign without overwriting `round.ribbons` |
| **Silent & still play** | `wag({still: true})` + `wag-step` unwinds one tile at a time with shape/colour cues | Still sliding frame + printed shape key (`circle`, `triangle`, `diamond` by default) |
| **Keyboard focus safety** | Verified across all 144 saves: focus moves to an enabled neighbour whenever `wag-step` or `demo-step` disables | Verified across all 144 saves: focus moves off `clear-stamp`, `slide-*`, and `demo-step` whenever they disable |
| **Strongest mathematical hook** | Parity + reversal symmetry (and why removing 1 square breaks the `AB × 4` no-match deadlock) | Shortest repeating unit (primitive period) + colour-independent silent pattern repair with proven zero ambiguity across all 714 gaps |
| **Main playtest question** | With sound off, does a player voluntarily rotate a second time or invite the magpie after seeing the first bow? | After finding the shortest repeating unit on a familiar tune, does swapping to printed shapes on a silent sign feel like a fresh puzzle rather than a repeat? |

## Verification record

- `node factory/out/prototypes/bramble-gate/check.mjs` — passed (`144/144` legal saves, `29/29` live UI tunes, `714/714` unique border gaps, `2,817` exhaustive sweep steps confirming focus safety, immutability, silent/still completion, demo cancellation, and independent visits).
- `node test/world-counter-checks.mjs` — passed unchanged.
- `git diff --check` — clean.
- No browser playtest, no runtime wiring and no learning claim are established by these headless prototypes.
