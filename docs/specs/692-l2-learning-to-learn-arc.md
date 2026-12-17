# 692 · L2 Learning-to-Learn Arc (L2-E2 to L2-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **L2 (Learning Practices)** — `L2-E2` through `L2-E6`, building on the Story Loft opening `L2-E1` ([spec 687](687-stage-order-loft.md), [I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L50-L56), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L604-L697)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [Spec 49 §5/§8](49-six-act-curriculum.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, non-evaluative boundary, and open-access guards

- **World stays open (`666 §3.3`, `681:101,112`) & `L2-E1` inline support:** Every `valley.json` stop remains reachable from a fresh farm. Any visitor opening `L2-E2`–`L2-E6` without prior Loft (`L2-E1`) visits finds a compact inline *"check & ask"* preview card for `mt_mvXufozy2s` and `mt_QR3vxbN1o4` so no prerequisite behaves as a gate.
- **Zero grit, persistence, effort, or self-regulation scoring (`I1:583`, `I1:63`, `666 §4`, `six-act-strands:345,385`):** The guide’s sketchbook (`{guide}` carrier) holds **guide-owned example pages and voluntary chosen card codes only**. The child’s optional memory sketches or private reflections (`L2-E5`) stay **strictly ephemeral — never saved, uploaded, graded, or exported** (`I1:583`, `I1:63`). Never count retries, time-on-task, strategy picks, or help taps as "grit," diligence, or character traits.
- **Read-only Spec 681 story hooks (ZERO chapter-offer misuse):** All [Spec 681](681-world-story-layer-and-arrivals.md) inspections (`readStory`, `worldStoryView`, `acts.III.started`, `acts.IV.started`, `acts.V.path`, `acts.VI.started`) stay strictly **read-only**. `L2-E2`–`L2-E6` **must never** mutate `acts.III.offers`, `acts.IV.offers`, or story endings.
- **Voluntary non-scored durable marks & partial claims (`666 §2`, `666:36`):**
  - Each encounter defines one small boolean token under **`farm.progress.worldMarks`** (owned per farm, surviving sleep + offline reload): `boxPatternRule`, `sketchTransferPage`, `sketchChangedPage`, `pageStrategyNote`, and `apprenticeBecauseCard`.
  - Earned **solely** by an explicit, always-available voluntary share/pin button (`Tuck this rule card`, `Save guide’s link note`, `Pin guide’s rethink note`, `Pin strategy card`, `Pin a “because” card`), always enabled regardless of mistakes, hints, or partial work; because each `worldMarks` key is a commemorative boolean only (no sketches or card orders saved), every return displays a **fixed commemorative page/card**. Demonstrations alone write **zero** marks, and supported vs unaided pins trigger the **exact same later reaction** (`666:36`). Implementations must wire `worldMarks` into `applyRound`/`loadRound`, isolate marks per farm on farm-switch, preserve untouched local sibling fields, expose allowlisted booleans in `farm-data.mjs` `portableProgress` (`makeCopy` / `previewCopy`, rejecting `"No progress in this town."` in `formatProgressPreview`, `farm-data.mjs:142–175`), recover independently from corrupt siblings (`613:17,29`), and update `farm-panel.mjs:454–460` (`visitNeedsCopy`) so a mark-only temporary farm triggers the Library-door backup check (`library-door.mjs:21–25`). All deferred Test 4 and Test 5 claims stay **partial** until built and verified across sleep + offline reload with both places, changed action, and observed consequence recorded per `Spec 666:51`.
- **Zero unilateral atlas claims:** Section 3 validates all 15 topic IDs and direct hard prerequisites against `curriculum/marble/topics.json` & `dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`L2-E2` through `L2-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 read-only hook & voluntary `worldMarks` key |
|---|---|---|---|---|
| `L2-E2` | **The ribbon pattern in the game box** (Act III ch3, high ford) | `ribbon` (Bramble’s gate) | Games Table ribbon box (`spec 121` subset) & plan cards | Reads `acts.III.started` for walk framing; `Tuck this rule card` → `worldMarks.boxPatternRule` (partial) |
| `L2-E3` | **Same idea, new boat** (Act III ch4, upstream mail) | `saules` (Léon’s quay) | Bell boat (`quay.mjs`) beside `C1-E1` Bobbin card row | Reads `acts.III.started` for mail boat framing; `Save guide’s link note` → `worldMarks.sketchTransferPage` (partial) |
| `L2-E4` | **The guide was wrong about the map** (Act IV ch1, old map) | `cafe` (Library door) | `{guide}`’s pinned door card ([spec 366](366-guide-changes-their-mind.md)) + strategy cards | Reads `acts.IV.started` alongside `[spec 366]` card; `Pin guide’s rethink note` → `worldMarks.sketchChangedPage` (partial) |
| `L2-E5` | **For the next Keeper** (Act V, project page planning) | `cafe` (café table) | Guide sketchbook, ephemeral scratch sketch, goal/strategy cards | Reads `acts.V.path` read-only (`I1:63` reread + ephemeral sketch); `Pin strategy card` → `worldMarks.pageStrategyNote` (partial) |
| `L2-E6` | **Teach it back** (Act VI ending, new apprentice arrives) | `ferry` (Dot’s landing) | Kept carriers & `"because"` explanation cards | Reads `acts.VI?.started === true` read-only (Dot & `{guide}` host cleanly); `Pin a “because” card` → `worldMarks.apprenticeBecauseCard` (partial) |

### `L2-E2` · The ribbon pattern in the game box (`ribbon`, Act III ch3)
- **Marble candidate IDs (`L2-III`):** `mt_wvcFlwOrDl` (*Spotting Patterns*), `mt_hbe_kdE_7C` (*Describing Rules & Patterns*), `mt_S4G6GLKr1-` (*Persisting When It's Hard*), `mt_LE7nFEwS12` (*Thinking Before Starting*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Before walking the high-ford ribbon route, Bramble opens her grandmother’s ribbon box (`kind-121`); after laying the exact same wrong tile three times, she vows to *"just try harder,"* and `{guide}` asks what thinking before starting or changing tactic could do instead.
  2. **Handle:** Spot repeating ribbon tile units (`A-B-A`, `A-A-B`, `A-B-C` — `mt_wvcFlwOrDl`), describe the rule in plain phrase cards (`"two red, then one gold"` — `mt_hbe_kdE_7C`), pick one **before-starting plan card** (`trace the cycle first`, `test the shortest repeat`, `say the unit aloud` — `mt_LE7nFEwS12`), and test a calm pause-and-reset vs blind repetition (`mt_S4G6GLKr1-`, with **zero retry penalty**).
  3. **Demonstration (always optional, preserves draft):** Bramble stops after a separate three-tile miss on her spare lid, picks a *trace-the-unit* plan aloud, and spots the rule while leaving the player’s tiles, rule phrase, and chosen plan card untouched. Actionable hint brackets the first two repeating units cleanly.
  4. **Different use (`49 §5`, partial until built):** Transfers patterned unit-spotting directly to faded ribbons along Act III’s high-ford route (`spec 668 B5`) and prepares `"what carries over"` in `L2-E3`.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Tuck this rule card` sets `farm.progress.worldMarks.boxPatternRule = true` (always enabled regardless of attempts or hints; demo alone writes nothing). On return to `ribbon` after sleep and offline reload, Bramble shows a **faded high-ford ribbon strip with one missing middle tile** using the tucked rule card.
- **Draft child-facing copy (0 flagged terms):** *"Repeating the exact same move will not change the ribbon. Pause, trace the repeating group first, and say the rule aloud."*

### `L2-E3` · Same idea, new boat (`saules`, Act III ch4)
- **Marble candidate IDs (`L2-II` / `L2-III`):** `mt_32B7xjUPwF` (*Connecting New & Old Ideas*), `mt_99G6Msdzw-` (*Transferring Skills*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Léon needs a sequence of delivery stops for the bell boat (`spec 626`) and assumes a boat needs a brand-new planning system from scratch.
  2. **Handle:** Set `C1-E1` Bobbin’s card sequence (`forward`, `turn`, `pick up`, `deliver`) side-by-side with Léon’s river landing cards, and sort cards into **"works the same on the boat"** (`ordered sequence`, `check before launch`) vs **"what changes on water"** (`river current drift`, `quay dock sides`) — contrasting *"every surface starts from zero"* against explicit **idea transfer** (`mt_32B7xjUPwF`, `mt_99G6Msdzw-`).
  3. **Demonstration (always optional, preserves draft):** `{guide}` opens a sketchbook comparison card (*"Just like Bobbin on the shelf — except here we watch the river bend"*) naming one preserved step and one adapted step, leaving the player’s boat row untouched. Actionable hint highlights matching order arrows between shop floor and river bend.
  4. **Different use (`49 §5`, partial until built):** Connects sequence transfer cleanly to magpie stage cue cards (`spec 668 B4`, `spec 687`).
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Save guide’s link note` sets `farm.progress.worldMarks.sketchTransferPage = true`. On return to `saules` after sleep and offline reload, Léon brings a **second two-stop bell-boat delivery card** asking which step transfers unchanged from land paths.
- **Draft child-facing copy:** *"Notice which planning steps stay the same from Bobbin’s track, and which one step changes because the river carries the boat."*

### `L2-E4` · The guide was wrong about the map (`cafe`, Act IV ch1)
- **Marble candidate IDs (`L2-III` / `L2-IV`):** `mt_klyw-tdlhP` (*Feeling of not understanding*), `mt_95zxYqpP7m` (*Trying a New Approach*), `mt_TDUpy57QVM` (*Learning from Mistakes*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Alongside `[spec 366]` (`{guide}` writes *"Mostly the rain"* and later revises openly), Pip keeps turning the old stained map the exact same way expecting it to make sense instead of pausing to notice confusion (`mt_klyw-tdlhP`).
  2. **Handle:** Match stalled puzzle states to non-evaluative **strategy cards** (`Pause & notice what’s muddy`, `Compare landmarks cleanly`, `Ask someone else how they read it`, `Take a break and come back` — `mt_95zxYqpP7m`), then pair `{guide}`’s preserved door card (`spec 366:24`) with `"why a mistake changes what we test next"` (`mt_TDUpy57QVM`) — contrasting shame/hiding errors against calm revision.
  3. **Demonstration (always optional, preserves draft):** `{guide}` walks through their own *Mostly the rain* card (`spec 366:45`), keeping the first guess visible while adding a better question underneath, leaving the player’s strategy tray untouched. Actionable hint contrasts two competing landmarks on a sample corner.
  4. **Different use (`49 §5`, partial until built):** Connects error-driven revision straight to Act IV’s *Gazette* evidence checks and `S8-E4` strata folds (`mt_0T0Zf0YG6k`).
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin guide’s rethink note` sets `farm.progress.worldMarks.sketchChangedPage = true`. On return to `cafe` after sleep and offline reload, `{guide}` presents a **second mismatched-landmark puzzle card** inviting a fresh strategy swap.
- **Draft child-facing copy:** *"Noticing you are stuck is the clue to switch approaches. Keeping your first note beside the fix helps everyone see why it changed."*

### `L2-E5` · For the next Keeper (`cafe`, Act V)
- **Marble candidate IDs (`L2-IV` / `L2-V`):** `mt_q7zxOloj_L` (*Choosing a Strategy*), `mt_v5yDTWEiyQ` (*Reflecting After Learning*), `mt_2uHYdoxD0H` (*Finding Knowledge Gaps*), `mt_jIszRCO2ij` (*Setting Learning Goals*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support (`I1:63` reread + ephemeral sketch):**
  1. **Need:** Pip fills his Act V project plan with *"learn everything about the sky"*; `{guide}` and Dot ask how to spot one specific gap first and pick a manageable step.
  2. **Handle (`I1:63` contract):** Follow `{guide}`’s two-step gap finder:
     - **Step A · Targeted reread:** Highlight one exact phrase on a reference card that settles or raises a question (`mt_q7zxOloj_L`).
     - **Step B · Ephemeral memory sketch (`I1:63`):** Use an **unsaved, unexported temporary scratch pad** to sketch a quick diagram from memory (e.g., how Wick’s lamp lights the Moon), then hold the real reference card beside it to spot **one missing step** (`"not sure yet"` tag — `mt_2uHYdoxD0H`), pick one bounded **goal card** (`mt_jIszRCO2ij`), and let the **player choose what helps next** (`try a worked card`, `ask Wick`, `compare another case` — `mt_v5yDTWEiyQ`). Zero pixels or strings from the temporary sketch pad ever leave memory or enter `farm.progress`.
  3. **Demonstration (always optional, preserves draft):** `{guide}` fills one spare sketchbook planning row aloud (*"I am not sure how Moon phases shift across two weeks, so I will ask Wick first"*) while leaving the player’s chosen strategy, `"not sure yet"` tag, goal card, and scratch sketch untouched. Actionable hint contrasts *"everything about X"* against *"one testable missing step."*
  4. **Different use (`49 §5`, partial until built):** Scaffolds whichever Act V project path the player explores (`sky-night` in `S8-E5`, `courier-route` in `H2-E5`, or `travelling-show` in `C1-E5`, inspecting active `acts.V.path` and `acts.V.kept` read-only without gating visits).
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin strategy card` sets `farm.progress.worldMarks.pageStrategyNote = true` (stores **zero** sketch pixels, attempts, or private reflections). On return to `cafe` after sleep and offline reload, Dot opens the `"not sure yet"` tag beside a **second Act V project question** asking how checking a first draft revealed its stated boundary.
- **Draft child-facing copy:** *"Sketching what you remember shows which single piece is still missing — so you can pick one small step instead of ‘learn everything.’"*

### `L2-E6` · Teach it back (`ferry`, Act VI ending)
- **Marble candidate IDs (`L2-VI`):** `mt_6eTZUwKQZr` (*Teaching It Back*), `mt_Y6P9y1Rz-u` (*Understanding Why*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** A new apprentice arrives at `ferry` with an unfamiliar parcel (`spec 120 Act VI ending`); Pip repeats Dot’s facts word-for-word, and stalls when the apprentice asks *"but why?"* (`I1:687`).
  2. **Handle:** Pick **any available valley carrier card** (including the player’s kept marks or ordinary starter cards on fresh farms — zero progression gate!) and pair each card with a concrete **`"because"` mechanism card** (contrasting **parroted slogan** against **step-by-step causal explanation** — `mt_6eTZUwKQZr`, `mt_Y6P9y1Rz-u`). Zero free-text typing or confidence scoring required.
  3. **Demonstration (always optional, preserves draft):** `{guide}` models one complete *"teach it back with why"* pair on a separate landing slate (*"Show Wick’s lamp → because the Moon always has one half facing the Sun"*) while leaving the player’s selected cards and `"because"` pairings untouched. Actionable hint flags when a chosen card states *"what happens"* without *"why."*
  4. **Different use (`49 §5`, partial until built):** Reuses concepts carried across S4 (`food webs`), S8 (`fossils/Moon`), H2 (`evidence`), and C1 (`crate rules`) inside the apprentice’s welcome.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin a “because” card` sets `farm.progress.worldMarks.apprenticeBecauseCard = true`. On return to `ferry` after sleep and offline reload, Dot repeats the apprentice’s question alongside a **new starter parcel puzzle** asking the player to pair one more `"because"` card.
- **Draft child-facing copy:** *"Repeating the answer leaves the apprentice stuck when something changes. Showing why a rule works lets them test new parcels too."*

## 3. Verified Marble `96a7933` crosswalk, L2 authoring families & hard prerequisite audit

All 15 target topic IDs and direct hard prerequisites were verified against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). `L2-E1` prerequisites (`mt_mvXufozy2s`, `mt_8dstvf-KKb`, `mt_QR3vxbN1o4`) live in Story Loft ([spec 687](687-stage-order-loft.md)) and appear inline as compact preview cards if a visitor starts with `L2-E2`–`L2-E6`.

Per [curriculum/marble-supplement/README.md](../../curriculum/marble-supplement/README.md#L40), `d0e6832` adds 2 L2 supplement topics (visual memory helpers), leaving all 18 pinned L2 topics intact. Candidate six-act authoring families strictly follow [docs/six-act-strands.md](../../docs/six-act-strands.md#L336-L345) (**authoring families ≠ narrative locks or age placements**):
- `L2-II`: plan steps, explain a method, connect prior ideas (`L2-E3`, `L2-E2` step rules).
- `L2-III`: choose/compare strategies, learn from an error (`L2-E2`, `L2-E3`, `L2-E4`).
- `L2-IV`: transfer deliberately, reflect on evidence (`L2-E4`, `L2-E5`).
- `L2-V`: identify knowledge gaps, set/revise personal goals (`L2-E5`).
- `L2-VI`: take responsibility for a project with help always available; zero grit score (`L2-E6`).

| Encounter | Candidate family (`six-act-strands`) | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|---|
| `L2-E2` | `L2-III` | `mt_wvcFlwOrDl` | Spotting Patterns | Learning to Learn | *(none)* | Root in `L2-E2` |
| `L2-E2` | `L2-II` | `mt_hbe_kdE_7C` | Describing Rules & Patterns | Learning to Learn | `mt_wvcFlwOrDl` (*Spotting Patterns*) | Same encounter (`L2-E2`) |
| `L2-E2` | `L2-III` | `mt_S4G6GLKr1-` | Persisting When It's Hard | Learning to Learn | *(none)* | Root in `L2-E2` |
| `L2-E2` | `L2-II` | `mt_LE7nFEwS12` | Thinking Before Starting | Learning to Learn | `mt_S4G6GLKr1-` (*Persisting When It's Hard*) | Same encounter (`L2-E2`) |
| `L2-E3` | `L2-II` | `mt_32B7xjUPwF` | Connecting New & Old Ideas | Learning to Learn | `mt_LE7nFEwS12` (*Thinking Before Starting*) | Earlier (`L2-E2`) / inline card |
| `L2-E3` | `L2-III` | `mt_99G6Msdzw-` | Transferring Skills | Learning to Learn | `mt_32B7xjUPwF` (*Connecting New & Old Ideas*) | Same encounter (`L2-E3`) |
| `L2-E4` | `L2-III` | `mt_klyw-tdlhP` | Feeling of not understanding | Learning to Learn | `mt_mvXufozy2s` (*Asking for Help*) | `L2-E1` / inline ask preview |
| `L2-E4` | `L2-III` | `mt_95zxYqpP7m` | Trying a New Approach | Learning to Learn | `mt_klyw-tdlhP`, `mt_QR3vxbN1o4` | `L2-E4` + `L2-E1` / inline |
| `L2-E4` | `L2-III` / `L2-IV` | `mt_TDUpy57QVM` | Learning from Mistakes | Learning to Learn | `mt_95zxYqpP7m` (*Trying a New Approach*) | Same encounter (`L2-E4`) |
| `L2-E5` | `L2-IV` / `L2-V` | `mt_q7zxOloj_L` | Choosing a Strategy | Learning to Learn | `mt_95zxYqpP7m`, `mt_TDUpy57QVM` | Earlier (`L2-E4`) / inline card |
| `L2-E5` | `L2-IV` | `mt_v5yDTWEiyQ` | Reflecting After Learning | Learning to Learn | `mt_TDUpy57QVM` (*Learning from Mistakes*) | Earlier (`L2-E4`) / inline card |
| `L2-E5` | `L2-V` | `mt_2uHYdoxD0H` | Finding Knowledge Gaps | Learning to Learn | `mt_q7zxOloj_L`, `mt_v5yDTWEiyQ` | Same encounter (`L2-E5`) |
| `L2-E5` | `L2-V` | `mt_jIszRCO2ij` | Setting Learning Goals | Learning to Learn | `mt_2uHYdoxD0H`, `mt_QR3vxbN1o4` | `L2-E5` + `L2-E1` / inline |
| `L2-E6` | `L2-VI` | `mt_6eTZUwKQZr` | Teaching It Back | Learning to Learn | `mt_LE7nFEwS12` (*Thinking Before Starting*) | Earlier (`L2-E2`) / inline card |
| `L2-E6` | `L2-VI` | `mt_Y6P9y1Rz-u` | Understanding Why | Learning to Learn | `mt_6eTZUwKQZr` (*Teaching It Back*) | Same encounter (`L2-E6`) |

## 4. Upstream study, architecture, privacy boundaries, and slice verification contract

- **Upstream study (`AGENTS.md:78–86`):**
  - `kentlangley/Jane` `LESSONS.md` studied at [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (studied: explicit `hint → worked example → try again` ladder decoupled from assessment; rejected: streak counters, retry penalties, grit/effort badges, learner exports; zero code or prose imported).
  - `withmarbleapp/os-taxonomy` checked at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) beside local pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Pure core separation (`620 §3`):** Pure pattern-rule validation, transfer comparison, strategy matching, gap-check selection, and `"because"` matching helpers live in DOM-free, Phaser-free ESM `*-core.mjs` modules. Ephemeral scratchpad state (`L2-E5`) stays strictly in closure memory, never serialized or exported.
- **Strict privacy & non-evaluative boundary:** Zero persistence counts, effort/grit tags, sketch pixels, free text, or scores written to `farm.progress`; Spec 681 hooks stay read-only.
- **Slice verification required in any future build PR implementing `L2-E2`–`L2-E6`:**
  1. Pure unit suite verifying state transitions, demo non-mutation, zero export/serialization of `L2-E5` ephemeral sketch data, read-only `round.story` non-mutation, read-only `acts.V.path` vs `acts.V.kept` access (`'sky-night'`, `'courier-route'`, `'travelling-show'`), `applyRound`/`loadRound` round-trip, farm-switch isolation, preserving untouched local siblings, voluntary `worldMarks.*` earning vs demo non-marking, `farm-data.mjs` `portableProgress` (`makeCopy` / `previewCopy`) round-trip survival, **mark-only `formatProgressPreview` asserting a recognizable mark description and explicitly rejecting `'No progress in this town.'`**, **`farm-panel.mjs:454–460` `visitNeedsCopy` + temporary mark-only Library-door backup check (`library-door.mjs:21–25`)**, independent malformed-sibling recovery (`613:17,29`), and `scanCopySource` (0 flags).
  2. Chromium Playwright walkthrough for the first slice across 320 / 390 / 820 px verifying >= 44 × 44 CSS px targets, keyboard focus restoration, reduced motion, identical commemorative return reaction for helped vs unaided voluntary pins after sleep + offline reload (recording the changed learner action and observable consequence), temporary-visit mark-only Library departure notice, and ordinary fresh & temporary farm honesty (with deferred cross-slice playback marked **partial** until both slices exist per `666:51`).
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `L2-E2`–`L2-E6`:**
  1. **L2-E5 scratch sketch canvas scope (`I1:63`):** Implement a lightweight zero-save `<canvas>` doodle surface that clears on close (`recommended`, strictly ephemeral), or card-assembly sketch blocks?
  2. **Act V project availability (`I1:65`):** Prototype `L2-E5` on the café table across any visit while tracking whichever live `ACT5_PATHS` route (`sky-night`, `courier-route`, `travelling-show`, `night-garden`, `gazette`, `sponge-again`) is open in Act V (`recommended`)?
