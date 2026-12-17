# 691 · C1 Computing & AI Arc (C1-E2 to C1-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **C1 (Computing, Algorithms and AI Literacy)** — `C1-E2` through `C1-E6`, building on Act II `C1-E1` Bobbin’s parcel ([I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L44-L49), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L486-L579)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [Spec 49 §5/§8](49-six-act-curriculum.md), [I3](../../factory/out/investigate/I3-far-places-synthesis.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, transparent-machine rules, and privacy boundary

- **World stays open (`666 §3.3`, `681:101,112`):** Every `valley.json` stop stays reachable from a fresh farm. Any visitor opening `C1-E2`–`C1-E6` before `C1-E1` lands finds brief inline preview cards for *Computers in Everyday Life* (`mt_XbGfVhfiUz`), *Step-by-Step Instructions* (`mt__p5n8z5soJ`), and *Smart Versus Not-Smart Devices* (`mt_WRRv1ABECC`) so no prerequisite ever locks a stop.
- **Explicitly made-up clockwork machine & inspectable tally (`I1:463`, `I1:62`, `I3 #4`):** Every appearance of the proposed **Guessing Owl** is prominently labelled *"a made-up clockwork sorting machine — not a real person or magic creature"* whose feature tally stays 100% open to inspection. Per `I1:62`, `C1-E3` is **prototyped with transparent tally cards first** before claiming code reuse of `dist/borrowed-sorter-core.mjs` or any general "feature learning" model claim (`I1:62`).
- **Strict privacy & fictional data only (`I1:463`, `I3 #6`):** The Gazette board (`C1-E4`), owl tallies (`C1-E2`/`C1-E3`/`C1-E5`), and fair crate rules (`C1-E6`) run exclusively on **named fictional readers, seeds, reeds, boots, and market crates**. Zero real child habits, household preferences, device telemetry, account creation, or external model uploads exist anywhere (`spec 49 §5.7`).
- **Read-only Spec 681 story hooks (ZERO chapter-offer misuse):** All [Spec 681](681-world-story-layer-and-arrivals.md) inspections (`readStory`, `worldStoryView`, `acts.III.started`, `acts.IV.started`, `acts.V.path`, `acts.VI.started`) remain strictly **read-only**. `C1-E2`–`C1-E6` **must never** write into `acts.*.offers` or infer story progress from machine cards.
- **Voluntary non-scored durable marks & partial claims (`666 §2`, `666:36`):**
  - Each encounter defines one small boolean token under **`farm.progress.worldMarks`** (owned per farm, surviving sleep + offline reload): `windowRule`, `owlMistake`, `gazetteBoth`, `owlVadoalto`, and `landingFairRule`.
  - Earned **solely** via an explicit, always-available voluntary share/pin button (`Pin this rule card`, `Pin this mistake note`, `Pin both stories`, `Add town cards`, `Nail this crate rule`), always enabled regardless of rule accuracy or hint usage; because each `worldMarks` key is a commemorative boolean only, every return displays a **fixed commemorative marker** without reconstructing arbitrary rules. Demonstrations alone write **zero** marks, and helped vs unaided pins trigger the **exact same later reaction** (`666:36`). Fresh/temporary honesty, `farm-data.mjs` `portableProgress` (`makeCopy` / `previewCopy`) round-trip survival, **readable mark-only `formatProgressPreview` (`farm-data.mjs:142–175`, never `"No progress in this town."`)**, and independent malformed-sibling recovery (`613:17,29`) match Spec 688. All deferred Test 4 and Test 5 claims remain **partial** until built and verified across sleep + offline reload with both places, changed action, and observed consequence recorded per `Spec 666:51`.
- **Zero unilateral atlas claims:** Section 3 validates all 10 topic IDs and direct hard prerequisites against `curriculum/marble/topics.json` & `dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`C1-E2` through `C1-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 read-only hook & voluntary `worldMarks` key |
|---|---|---|---|---|
| `C1-E2` | **Rules for the seed packets** (Act III ch2, seed exchange) | `cafe` (toy-shop window) | Guessing Owl card prototype & seed packet sort cards | Reads `acts.III.started` for Vadoalto parcel framing; `Pin this rule card` → `worldMarks.windowRule` (partial) |
| `C1-E3` | **The owl calls every wet thing a reed** (Act IV ch2, wet corner) | `marsh` (frog post, owl box) | Cardboard tally board (reeds/boots) alongside `C1-E2` rule cards | Reads `acts.IV.started` alongside orchard wet-corner check; `Pin this mistake note` → `worldMarks.owlMistake` (partial) |
| `C1-E4` | **Stories you will like** (Act IV ch3, Gazette explanations) | `cafe` (Gazette notice board) | Pretend-reader board, hidden-pile flip & data cards | Reads `acts.IV.started` alongside two explanations (neutral); `Pin both stories` → `worldMarks.gazetteBoth` (partial) |
| `C1-E5` | **The owl goes upstream** (Act V, `travelling show` project) | `vadoalto` (river market) | Guessing Owl tally split by town (Willowbank vs Vadoalto) | Reads `acts.V.path` read-only; `Add town cards` → `worldMarks.owlVadoalto` (partial) |
| `C1-E6` | **A fair rule for the crates** (Act VI ch2, compare routes) | `ferry` (Dot’s landing) | Exchange crate rule builder + human-check gate step | Reads `acts.VI?.started === true` read-only; `Nail this crate rule` → `worldMarks.landingFairRule` (partial) |

### `C1-E2` · Rules for the seed packets (`cafe`, Act III ch2)
- **Marble candidate IDs (`C1-II`):** `mt_kH1DzOPsXG` (*Data and Information for Computers*), `mt_ofOGCQ7FWj` (*Patterns and Classification*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** The seed exchange needs Willowbank’s packets sorted for Vadoalto; the window’s new Guessing Owl has no magic judgement — it follows only the explicit rule a person supplies (`Pip’s "red packet = apple"` works three times and then misfiles red beans).
  2. **Handle:** Turn a tangled bundle of tally strokes into a neat **feature table** (`seed color`, `water need`, `pod shape` — `mt_kH1DzOPsXG`), pick a human-chosen classification rule (`likes wet ground` vs `colour only`), and test which packets each deterministic rule groups cleanly vs misfiles (`mt_ofOGCQ7FWj`, explicitly contrasting **explicit human rule-writing** with probabilistic pattern matching).
  3. **Demonstration (always optional, preserves draft):** The shopkeeper sorts one separate spare packet on a window slate by its `"likes wet ground"` tag and reads the deterministic if-then rule aloud while leaving the player’s table and sorting bins untouched. Actionable hint flags the packet where two attributes disagree (e.g., red beans).
  4. **Different use (`49 §5`, partial until built):** Bridges `mt_ofOGCQ7FWj` feature grouping from `S4-E1`/`H2-E1` into the owl’s example-counting failures in `C1-E3`.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin this rule card` sets `farm.progress.worldMarks.windowRule = true` (enabled regardless of rule failures or hints; demo alone writes nothing). On return to `cafe` after sleep and offline reload, Nuria’s reply note hangs in the window asking the player to test a **new three-feature seed packet card** (`striped hull`).
- **Draft child-facing copy (0 flagged terms):** *"The clockwork owl has no eyes for taste or farming — it only checks the features written on the card."*

### `C1-E3` · The owl calls every wet thing a reed (`marsh`, Act IV ch2)
- **Marble candidate IDs (`C1-II` / `C1-III`):** `mt_K6qtan847r` (*Machine Learning Basics*), `mt_bPFToj0OhZ` (*AI Mistakes and Limitations*), `mt_oajUvqAiBJ` (*Humans Versus Machines*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Dot asks for help spotting unexpected reeds at the orchard’s wet corner; the owl mislabels a wet boot as `"reed"` because all of its training reed cards had water in the background, and Pip thinks accurate labels alone guarantee the machine learned what a reed is.
  2. **Handle (exact `I1:62` card tally arithmetic):** Feed the owl’s transparent tally board (`2 wet reeds`, `1 wet boot`, `2 dry boots`) and flip between person-chosen features:
     - With feature **`"wet"`** chosen: the wet boot receives **2 reed votes and 1 boot vote** (so it is mislabelled `"reed"`). Adding a **`dry reed`** card leaves the **`"wet"`** tally untouched (still 2 reed vs 1 boot votes!).
     - With feature **`"has laces"`** chosen: the same wet boot receives **3 boot votes and 0 reed votes** because every boot has laces and no reed does (`I1:62`). Explicitly show **who picked the feature** and label the owl *"a made-up counting machine — humans decide what clues count (`mt_oajUvqAiBJ`)."*
  3. **Demonstration (always optional, preserves draft):** Using a **separate demonstration card tray**, the shopkeeper adds one *dry-background reed* card and walks step-by-step through how tally counts shift (or stay unchanged when unmeasured features change) while keeping the player’s marsh tray and chosen feature card completely untouched. Actionable hint prompts inspecting which training cards share `"wet"`.
  4. **Different use (`49 §5`, partial until built):** Prepares `C1-E5`’s cross-town sample split and contrasts machine feature counting against ecological food webs in `S4-E5` at the same `marsh` stop.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin this mistake note` sets `farm.progress.worldMarks.owlMistake = true`. On return to `marsh` after sleep and offline reload, Dot keeps the mistake card taped to the owl’s travelling crate and asks the player to test a **second decoy pair** (`tall grass vs rush in shade`) and spot whether a person still needs to verify the label.
- **Draft child-facing copy:** *"Adding a dry reed does not change the vote on a wet boot. People have to look at which clues the machine was actually counting."*

### `C1-E4` · Stories you will like (`cafe`, Act IV ch3)
- **Marble candidate IDs (`C1-III` / `C1-IV`):** `mt_EedcpioR0v` (*Recommendation Systems and Filter Bubbles*), `mt_HopZomN12L` (*AI Data Collection and Privacy*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** The *Willowbank Gazette* tests a sorting board promising *"stories you will like"*; Pip thinks the board shows everything the town wants to read, yet Bramble’s board has shown only *"Just a bad storm"* for a week (`I1:531`).
  2. **Handle:** Step through **made-up fictional readers’ weeks** (`Bramble`, `Miller`, `Basketweaver`) under the deterministic `"send more of whatever was opened first"` rule, **flip the board** to inspect the hidden unshown stack (revealing filter-bubble narrowing, `mt_EedcpioR0v`), and toggle which **fictional board notes** a public notice board should or should not collect/share (contrasting useful aggregate notice preferences vs keeping private notes off any board, `mt_HopZomN12L` — zero real child questions).
  3. **Demonstration (always optional, preserves draft):** Pip runs one separate sample reader week (`Rowan`) aloud on a rehearsal card and turns over its hidden stack while keeping the player’s simulated readers and privacy switches untouched. Actionable hint asks what happened to the second explanation card after click #1.
  4. **Different use (`49 §5`, partial until built):** Pairs directly alongside the *Gazette*’s two explanations (`spec 120 Act IV ch3`) and Act IV inclusion checks (`H2-E4`) without deciding the town’s flood debate.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Pin both stories` sets `farm.progress.worldMarks.gazetteBoth = true`. On return to `cafe` after sleep and offline reload, the next board edition prints a `"Show another view"` toggle and invites checking a **new fictional reader week** (`Léon`).
- **Draft child-facing copy:** *"Sending more of what you already opened hides every other explanation. Showing both cards on the front page lets everyone check them."*

### `C1-E5` · The owl goes upstream (`vadoalto`, Act V `travelling show`)
- **Marble candidate IDs (`C1-IV` / `C1-V`):** `mt__BbOjiY5A5` (*Bias in AI Systems*), `mt_cVp_nop-5L` (*AI and Fairness in Decisions*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Brought upstream to `vadoalto`, the owl trained only on Willowbank market goods mislabels Vadoalto’s reed baskets repeatedly while Pip insists *"it got 8 out of 10 right overall, so it works!"*
  2. **Handle:** Split the owl’s single combined tally into **two separate piles by town** (`Willowbank tallies` vs `Vadoalto tallies`), comparing why an uneven training mix hides high error on one group (`mt__BbOjiY5A5` — contrasting overall percentage against disaggregated subgroup fairness, `mt_cVp_nop-5L`), then add balanced Vadoalto reed-basket examples to re-check the split tally.
  3. **Demonstration (always optional, preserves draft):** Nuria splits one sample pile of 10 market tokens by town on a separate counter slate showing 7/7 right in Willowbank vs 1/3 right in Vadoalto (`8/10` overall), leaving the player’s town piles and cards untouched. Actionable hint reveals the subgroup totals bar without moving any token.
  4. **Different use (`49 §5`, partial until built):** Carries subgroup fairness checks straight into `C1-E6`’s two-town crate allocation rule at Dot’s landing.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Add town cards` sets `farm.progress.worldMarks.owlVadoalto = true`. On return to `vadoalto` after sleep and offline reload, Nuria lends a **new upstream woven-mat example card** and asks how checking both town piles caught a blind spot.
- **Draft child-facing copy:** *"An overall score can hide mistakes that fall mostly on one town. Checking each town’s pile separately shows what the training cards missed."*

### `C1-E6` · A fair rule for the crates (`ferry`, Act VI ch2)
- **Marble candidate IDs (`C1-IV` / `C1-V`):** `mt_1z-gJBJFlM` (*Designing Fair AI Rules*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** When both towns send parcels on one small boat, not every crate fits at once; Pip writes `"be fair"` and clicks *Approve*, while Dot’s test stack shows small towns’ perishable goods keep waiting on the bank.
  2. **Handle:** Compose an explicit ordered crate rule from finite rule tiles (`spoilage-first`, `alternate towns A/B`, `oldest waiting date`, `reserve half deck for upstream`), **dry-run it on mixed fictional crates from Willowbank & Vadoalto** to see who stays behind (`mt_1z-gJBJFlM`), and insert a mandatory **human-review checkpoint** (*"Dot/Nuria can override when storm or urgent seeds arrive"*) contrasting vague slogans + auto-approval with auditable, contestable rules.
  3. **Demonstration (always optional, preserves draft):** Dot tests one naive rule (`largest weight first`) on a separate mini dock slate showing every tiny seed box left behind, then adds an explicit alternate-town step while leaving the player’s rule cards untouched. Actionable hint flags which town waited two trips in a row.
  4. **Different use (`49 §5`, partial until built):** Connects auditable decision rules to Act VI’s exchange routes and `H2-E4`’s inclusion question without gating Act VI.
  5. **What lasts (`666 §2`, partial until verified offline):** Voluntary `Nail this crate rule` sets `farm.progress.worldMarks.landingFairRule = true`. On return to `ferry` after sleep and offline reload, a **storm-day heavy crate stress case** tests whether the player’s rule and human-override step handle an unexpected fragile parcel cleanly.
- **Draft child-facing copy:** *"Writing ‘be fair’ does not load a boat. Test the rule against every town’s crates and leave a human check for urgent exceptions."*

## 3. Verified Marble `96a7933` crosswalk, C1 authoring families & hard prerequisite audit

All 10 target topic IDs and direct hard prerequisites were verified against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). `C1-E1` prerequisites (`mt_XbGfVhfiUz`, `mt__p5n8z5soJ`, `mt_WRRv1ABECC`) sit in `C1-E1` and appear inline as preview cards if a player visits `C1-E2` directly.

Per [curriculum/marble-supplement/README.md](../../curriculum/marble-supplement/README.md#L32), upstream `d0e6832` adds 31 C1 supplement topics (mostly **Algorithms & Programming**: loops, debugging, variables, privacy), leaving the pinned `96a7933` AI-literacy topics and dependencies unchanged here (`I1:465`). Candidate six-act authoring families strictly follow [docs/six-act-strands.md](../../docs/six-act-strands.md#L314-L323) (**authoring families ≠ narrative locks or age placements**):
- `C1-II`: data, patterns, classification, deterministic rules vs learning (`C1-E2`, `C1-E3`).
- `C1-III`: AI errors, humans vs machines, recommendations, privacy & data choices (`C1-E3`, `C1-E4`).
- `C1-IV` / `C1-V`: bias, fairness tests, filter bubbles, designing/testing fair rules (`C1-E4`, `C1-E5`, `C1-E6`).

| Encounter | Candidate family (`six-act-strands`) | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|---|
| `C1-E2` | `C1-II` | `mt_kH1DzOPsXG` | Data and Information for Computers | Artificial Intelligence | `mt__p5n8z5soJ` (*Step-by-Step Instructions*) | `C1-E1` / inline instruction card |
| `C1-E2` | `C1-II` | `mt_ofOGCQ7FWj` | Patterns and Classification | Artificial Intelligence | `mt_kH1DzOPsXG` (*Data and Information for Computers*) | Same encounter (`C1-E2`) |
| `C1-E3` | `C1-II` | `mt_K6qtan847r` | Machine Learning Basics | Artificial Intelligence | `mt_kH1DzOPsXG`, `mt_ofOGCQ7FWj` | Earlier (`C1-E2`) / inline card |
| `C1-E3` | `C1-III` | `mt_bPFToj0OhZ` | AI Mistakes and Limitations | Artificial Intelligence | `mt_K6qtan847r` (*Machine Learning Basics*) | Same encounter (`C1-E3`) |
| `C1-E3` | `C1-III` | `mt_oajUvqAiBJ` | Humans Versus Machines | Artificial Intelligence | `mt_K6qtan847r` (*Machine Learning Basics*) | Same encounter (`C1-E3`) |
| `C1-E4` | `C1-III` / `C1-IV` | `mt_EedcpioR0v` | Recommendation Systems and Filter Bubbles | Artificial Intelligence | `mt_kH1DzOPsXG` (*Data and Information for Computers*) | Earlier (`C1-E2`) / inline card |
| `C1-E4` | `C1-III` | `mt_HopZomN12L` | AI Data Collection and Privacy | Artificial Intelligence | `mt_EedcpioR0v`, `mt_kH1DzOPsXG` | Same (`C1-E4`) + `C1-E2` / inline |
| `C1-E5` | `C1-IV` | `mt__BbOjiY5A5` | Bias in AI Systems | Artificial Intelligence | `mt_bPFToj0OhZ`, `mt_K6qtan847r` | Earlier (`C1-E3`) / inline card |
| `C1-E5` | `C1-IV` | `mt_cVp_nop-5L` | AI and Fairness in Decisions | Artificial Intelligence | `mt__BbOjiY5A5` (*Bias in AI Systems*) | Same encounter (`C1-E5`) |
| `C1-E6` | `C1-V` | `mt_1z-gJBJFlM` | Designing Fair AI Rules | Artificial Intelligence | `mt__BbOjiY5A5`, `mt_cVp_nop-5L` | Earlier (`C1-E5`) / inline card |

## 4. Upstream study, architecture, privacy boundaries, and slice verification contract

- **Upstream study (`AGENTS.md:78–86`):**
  - `kentlangley/Jane` `LESSONS.md` studied at [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (studied: finite card experiments & separate non-mutating worked examples; rejected: mastery thresholds, timers, user telemetry; zero upstream code or text imported).
  - `withmarbleapp/os-taxonomy` checked at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (notably 31 supplement Algorithms & Programming topics tracked separately from pin `96a7933` AI topics).
- **Pure core separation (`620 §3`):** Pure classification, tally arithmetic (`I1:62`), filter-bubble simulation, town-split accuracy, and crate-queue helpers live in DOM-free, Phaser-free ESM `*-core.mjs` modules. Note `C1-E3` builds a small transparent card-tally prototype first before any reuse claim on `dist/borrowed-sorter-core.mjs`.
- **Strict privacy & read-only story boundary:** Zero real user/child profiles, telemetry, free text, or quiz scores stored anywhere; `worldMarks.*` records only voluntary pin booleans; Spec 681 hooks stay read-only.
- **Slice verification required in any future build PR implementing `C1-E2`–`C1-E6`:**
  1. Pure unit suite testing exact `I1:62` vote counts (`"wet"` vs `"has laces"`, dry-reed invariance), demo non-mutation, read-only `round.story` non-mutation, voluntary `worldMarks.*` earning vs demo non-marking, `farm-data.mjs` `portableProgress` (`makeCopy` / `previewCopy`) round-trip survival, **mark-only `formatProgressPreview` asserting a recognizable mark description and explicitly rejecting `'No progress in this town.'`**, independent malformed-sibling recovery (`613:17,29`), and `scanCopySource` (0 flags).
  2. Chromium Playwright walkthrough for that slice across 320 / 390 / 820 px verifying >= 44 × 44 CSS px targets, keyboard focus restoration, reduced motion, identical commemorative return reaction for helped vs unaided voluntary pins after sleep + offline reload, explicit Test 4 linked different-use verification (`666:51`), and ordinary fresh & temporary farm honesty.
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `C1-E2`–`C1-E6`:**
  1. **`C1-E3` implementation strategy (`I1:62`):** Build `C1-E3` on a clean lightweight card-tally core (`owl-tally-core.mjs`, zero claim of general ML) first (`recommended`), or extend `dist/borrowed-sorter-core.mjs` directly?
  2. **Guessing Owl visual asset:** Commission a dedicated clockwork Guessing Owl sprite sheet in `world/art-manifest.json` after this spec admits (`recommended`), or reuse Bobbin’s window card frame?
