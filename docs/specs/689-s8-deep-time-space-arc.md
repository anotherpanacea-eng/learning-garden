# 689 · S8 Deep Time & Space Arc (S8-E2 to S8-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **S8 (Deep Time, Fossils, Earth & Space)** — `S8-E2` through `S8-E6`, building on the Act II market tooth `S8-E1` ([I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L32-L37), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L241-L337)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [Spec 49 §5](49-six-act-curriculum.md), [I3](../../factory/out/investigate/I3-far-places-synthesis.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, open-access guards, and factual-review obligations

- **World stays open (`666 §3.3`, `681:101,112`):** Every `valley.json` stop stays reachable from a fresh farm. Any direct visitor entering `S8-E2`–`S8-E6` sees brief inline preview cards for earlier `S8-E1` concepts (real fossil vs story dragon, body vs trace fossil) so prerequisites never act as locks.
- **Read-only Spec 681 story hooks (ZERO chapter-offer misuse):** All [Spec 681](681-world-story-layer-and-arrivals.md) inspections (`readStory`, `worldStoryView`, `acts.III.started`, `acts.IV.started`, `acts.V.path`, `isIslandEggHatched`) stay strictly **read-only**. `S8-E2`–`S8-E6` **must never** write into `acts.III.offers`, `acts.IV.offers`, or `acts.V.projects` step counters as S8 tracking flags, nor infer S8 participation or completion from story-chapter saves.
- **Scale & fiction/science separation (`I1-five-strands-claude.md:337`):** Keep geological deep time (millions of years), historical timelines (H1/H2), and astronomical distances strictly separated on distinct labelled cards — never collapsed onto one undifferentiated line (`docs/six-act-strands.md:381`). Explicitly label Ember and her dragon egg as **story**, while real dinosaurs, teeth, skeletons, trackways, strata, planets, and modern birds remain **real science evidence**. Keep all telescope scenes on the ground (`farm`, never a roof, per [236:17](../../docs/source-audits/236-light-stars-signals.md#L17)).
- **Non-scored durable world marks & partial teaching claim (`666 §2`):** Each encounter defines one small, non-scored boolean/card token in a slice-local non-mastery `worldMarks` record (surviving sleep + offline reload) paired with a playable later-day reaction (`I1-five-strands-claude.md:257,277,296,315,334`). Until each downstream build PR implements that `worldMarks` contract and verifies offline return in Chromium, every deferred Test 5 claim remains explicitly **partial** under `666 §2` (line 51). Zero correctness scores, attempt counts, or child free text are persisted anywhere.
- **REPIN diagnostic (`S8-E3`):** Upstream `d0e6832` adds an S7 rock-properties prerequisite (`mt_R6YoRXkRxS`) ahead of *How Fossils Form* (`mt_iycQEai3dK`) and adds three S8 supplement topics (planets among stars, minerals, Pangaea — [curriculum/marble-supplement/README.md](../../curriculum/marble-supplement/README.md#L40)). Even under pin `96a7933`, `S8-E3` explains inline how packed mineral grains harden into sedimentary rock over long spans.
- **Factual & source-review obligation ([I3:25–32](../../factory/out/investigate/I3-far-places-synthesis.md#L25-L32)):** Anchor every astronomical, geological, and paleontological fact to the repo’s existing S8 source audits — [141-sky-watching-night.md](../../docs/source-audits/141-sky-watching-night.md), [142-footprints-by-the-ford.md](../../docs/source-audits/142-footprints-by-the-ford.md), [172-beyond-the-planets.md](../../docs/source-audits/172-beyond-the-planets.md), [173-stones-that-remember.md](../../docs/source-audits/173-stones-that-remember.md), [177-moons-comets-other-suns.md](../../docs/source-audits/177-moons-comets-other-suns.md), [233-deep-time-and-genes.md](../../docs/source-audits/233-deep-time-and-genes.md), and [236-light-stars-signals.md](../../docs/source-audits/236-light-stars-signals.md). Before any build slice ships, full cited URLs must be opened and verified, 3-provider independent factual/representation reviews logged under `docs/reviews/`, and image rights verified by Codex.
- **Zero unilateral atlas claims:** Section 3 validates all 16 topic IDs and hard prerequisites against `curriculum/marble/topics.json` & `dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`S8-E2` through `S8-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 read-only hook & slice mark |
|---|---|---|---|---|
| `S8-E2` | **The solar system on the lane** (Act III ch3, high ford) | `ribbon` (coven tower foot) | Sun lantern, planet pebbles, optional coven roof view | Reads `acts.III.started` for traveller greeting; writes slice-local non-scored `worldMarks.lanePlanets = true` (partial until build lands) |
| `S8-E3` | **A print in the mill mud** (Act III ch4, upstream mail) | `mill` (millpond & workbench) | Mill workbench mould tray (`mill.mjs` companion) | Reads `acts.III.started` for upstream Nuria mail framing; writes slice-local non-scored `worldMarks.millPrint = true` (partial until build lands) |
| `S8-E4` | **Which layer is older?** (Act IV ch1/ch3, Gazette claim) | `ferry` (island bank below roost) | Lucie’s brass glass (`glass.mjs`) & Library stone shelf | Reads `acts.IV.started` alongside Gazette evidence debate; writes slice-local non-scored `worldMarks.shelfLayer = true` (partial until build lands) |
| `S8-E5` | **The sky-watching night** (Act V, `sky-night` project path) | `farm` (ground by Wick’s theatre) | Wick’s lamp (`shadow-stage.mjs`), Earth/Moon balls, ground telescope | Reads `acts.V.path === 'sky-night'` context read-only; writes slice-local non-scored `worldMarks.theatreMoon = true` (partial until build lands) |
| `S8-E6` | **What does a hatchling eat?** (Act VI ch4, egg hatches) | `ferry` (island roost & Library shelf) | Brass glass, tooth casts, hip cards, Dot’s garden sparrow card | Reads `isIslandEggHatched(story)` (librarian hosts pre-Act-VI; Hollis joins once hatched/arrived); writes slice-local non-scored `worldMarks.shelfTree = true` (partial until build lands) |

### `S8-E2` · The solar system on the lane (`ribbon`, Act III ch3)
- **Marble candidate IDs (`S8-III`):** `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*), `mt_XlyF294bPR` (*Our Solar System*), `mt_u3Y3Tb-G_n` (*The Sun is a star*), `mt_AVk2EmSULC` (*The Eight Planets*), `mt_aulwq39aj8` (*The Vast Scale of Space*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** A coven witch paints eight planets evenly one stride apart like a storybook margin, and Pip thinks the Sun cannot be a star because night stars look tiny.
  2. **Handle:** Place a glowing Sun lantern at `ribbon`, pace Earth and the eight named planets (**Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune** plus dwarf planet **Pluto**, per [141:11,19](../../docs/source-audits/141-sky-watching-night.md#L11)), contrasting evenly-spaced picture-book rows against vast scaled gaps (inner rocky worlds vs outer gas/ice giants), compare brightness at two distances with two matched lanterns (near bright Sun vs distant dim star), and inspect the nested scale stack (`Earth → Solar System → Milky Way → Universe`).
  3. **Demonstration (always optional, preserves draft):** The witch paces out Earth alone on a separate pocket strip and steps back with a second matched lamp to show how distance shrinks apparent brightness while leaving the player’s lane pebbles untouched. Actionable hint ladder highlights rocky inner vs outer giant spacing without auto-placing pebbles.
  4. **Different use:** Reuses paced-distance thinking beside Act III’s ford route without merging scales, and passes Earth/Sun motion concepts into `S8-E5`. Optional tower-roof panorama stays non-essential (`spec 668 B3`).
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.lanePlanets = true` | playable return reaction: on a later visit after sleep/offline reload (`ribbon`), small name stones sit beside the paced stations and the witch asks which neighbor sits farthest from the Sun lamp. **Partial teaching claim until the `S8-E2` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy (0 flagged terms):** *"The Sun is our closest star. Step farther down the lane to see why outer gas giants sit so much wider apart than rocky inner worlds."*

### `S8-E3` · A print in the mill mud (`mill`, Act III ch4)
- **Marble candidate IDs (`S8-II` / `S8-III`):** `mt_iycQEai3dK` (*How Fossils Form*), `mt_1VSFoM44JU` (*Types of Fossils*), `mt_Wpvuz3mvBq` (*Reading Dinosaur Trackways*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Nuria writes about stone footprints near Vadoalto’s ford ([142:9–10](../../docs/source-audits/142-footprints-by-the-ford.md#L9-L10)), while Pip thinks fossils are living bones preserved unchanged and pictures a footprint as a portrait of what the animal looked like.
  2. **Handle:** Press a leaf, shell, or bird foot into wet mill sediment, step through burial by packed mineral grains and slow mineral replacement on a **"long time" dial clearly labelled in millions of years** (distinct from town clock minutes — `S8-E3` inline `mt_R6YoRXkRxS` mineral-grain bridge), contrast **body fossils** (mineralized teeth, shells, bones) against **trace fossils** (footprints, trackways, burrows, coprolites — [173:9](../../docs/source-audits/173-stones-that-remember.md#L9)), and compare closely vs widely spaced trackway strips to distinguish walking vs running gaits ([142:15](../../docs/source-audits/142-footprints-by-the-ford.md#L15)).
  3. **Demonstration (always optional, preserves draft):** The miller presses one spare leaf into a separate clay pan, lifts the leaf, and steps through grain packing and mineral replacement aloud without touching the player’s mould tray.
  4. **Different use:** Places a trace fossil card beside the tooth cast from `S8-E1` on the Library shelf and prepares relative strata dating in `S8-E4`.
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.millPrint = true` | playable return reaction: on return to `mill` after sleep/offline reload, the dried print sits on the mill windowsill alongside a sketched reply note for Nuria comparing stride spacing. **Partial teaching claim until the `S8-E3` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"Widely spaced footprints point to a running stride, while buried shells turn to stone bit by bit as minerals replace them."*

### `S8-E4` · Which layer is older? (`ferry`, Act IV ch1/ch3)
- **Marble candidate IDs (`S8-II` / `S8-IV`):** `mt_EGIlsfHxb6` (*Rock Layers & Relative Dating*), `mt_0T0Zf0YG6k` (*Changing Scientific Knowledge*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** The *Willowbank Gazette* prints that a bank fossil came from Ember’s family; the librarian asks how the storm-cut bank’s strata tell which layers were laid earlier.
  2. **Handle:** Move the brass glass (`glass.mjs`) across painted bank strata bottom-to-top to sequence finds from older to younger beds, then inspect a **tilted / folded seam** card where an earth slip overturned a section — contrasting **undisturbed bottom-is-older beds** against **overturned folds** and choosing evidence that revises the first guess ([spec 366](366-guide-changes-their-mind.md)).
  3. **Demonstration (always optional, preserves draft):** `{guide}` orders two flat sample bands aloud, spots the overturned fold on a separate reference slate, and revises openly while leaving the player’s strata stack untouched.
  4. **Different use:** Connects scientific updating on new evidence to Act IV’s *Gazette* explanations while contrasting deep geological beds against dated town ledger entries (H1).
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.shelfLayer = true` | playable return reaction: on a later visit after sleep/offline reload, the *Gazette* correction strip and dated relative layer tag sit on the Library shelf (`ferry`) prompting a fresh strata check. **Partial teaching claim until the `S8-E4` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"In undisturbed beds, deeper rock layers were laid down earlier. When a clear fold turns layers over, scientists update their reading to match the rocks."*

### `S8-E5` · The sky-watching night (`farm`, Act V `sky-night`)
- **Marble candidate IDs (`S8-II` / `S8-III`):** `mt_w2xiMNkyyX` (*Earth's Spin & Orbit*), `mt_ByXgbTld6R` (*Moon Phases*), `mt_-SZU6cVB_-` (*How Telescopes Work*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Pip guesses night happens because the Sun wanders off and thinks Moon phases are Earth’s shadow nibbling the Moon; Wick offers a lamp and spheres on the ground beside the theatre (`farm` — never on any roof, per `236:17`).
  2. **Handle:** Spin an **Earth ball** in front of Wick’s fixed **Sun lamp** (one spin = day/night, one full loop = year), orbit a **Moon ball** around Earth to observe **new**, **crescent**, **half (quarter)**, **gibbous**, and **full** phases from Earth’s surface (contrasting **lit half facing the Sun** vs **Earth’s shadow during rare lunar eclipses**, [141:14](../../docs/source-audits/141-sky-watching-night.md#L14)), and compare two ground/space telescopes (how wider lenses/mirrors gather fainter light and why space telescopes avoid atmospheric blur).
  3. **Demonstration (always optional, preserves draft):** Wick sets a demo Moon ball at half-lit phase showing the bright half always faces the lamp rather than Earth’s shadow; the player’s own orbit stand and telescope cards stay untouched.
  4. **Different use:** Reuses Wick’s straight-ray lamp (`spec 646`) alongside Act V’s optional `sky-night` project path (`acts.V.path === 'sky-night'`, inspected read-only).
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.theatreMoon = true` | playable return reaction: on a later night visit at `farm` (including offline reload), pinned phase cards hang on Wick’s frame and Dot asks which card matches the lamp-and-Moon angle tonight. **Partial teaching claim until the `S8-E5` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"The Moon always has one half lit by the Sun. As it orbits Earth, we see more or less of that lit side."*

### `S8-E6` · What does a hatchling eat? (`ferry`, Act VI ch4)
- **Marble candidate IDs (`S8-III` / `S8-IV`):** `mt_DJh2JPwTf6` (*Plant-Eaters vs Meat-Eaters*), `mt_yrSdVrXrsF` (*Dinosaur Hip Groups*), `mt_T8JGTJ-oNI` (*Birds Evolved from Dinosaurs*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Pip asks what dinosaurs and the story hatchling ate (imagining every dinosaur ate meat or that birds stopped belonging to the dinosaur tree); real fossil teeth, hip bones, and a heron feather invite evidence checking at `ferry`. Label prominently: **Ember & her hatchling are story; teeth, skeletons, and modern birds are real science**.
  2. **Handle:** Contrast broad flat grinding teeth (**herbivore / plant-eater**) against sharp slicing teeth (**carnivore / meat-eater**), compare **Saurischia** (lizard-hipped, including theropods and sauropods) vs **Ornithischia** (bird-hipped) hip bones, and place a modern **sparrow / heron** card onto the feathered **theropod** branch inside `Saurischia` using shared skeletal & feathered fossil evidence (*Archaeopteryx* / feathered fossils — highlighting why modern birds sit *inside* `Saurischia` rather than `Ornithischia`!).
  3. **Demonstration (pre-Act-VI & Act VI continuity-safe, preserves draft):**
     - When `isIslandEggHatched(story) !== true` (and Hollis is still offstage per `I1-five-strands-synthesis.md:61`), **the librarian** (or **Dot**) sorts one spare tooth card aloud on a separate Library tray while leaving the player’s tooth tray, hip comparison, and branching tree untouched.
     - Once `isIslandEggHatched(story) === true` (`acts.VI.warned === true`), **Hollis** joins beside Ember’s roost with the grey heron feather while keeping free-play access open in both states.
  4. **Different use:** Connects fossil diets back to `S8-E1`, `"is eaten by"` webs in `S4-E5`, and Dot’s garden sparrows (`spec 635`).
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.shelfTree = true` | playable return reaction: on a later visit to `ferry` / garden after offline reload, the sparrow branch tag sits on the Library tree shelf and Dot points out the garden sparrows’ theropod kinship. **Partial teaching claim until the `S8-E6` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"Flat grinding teeth fit tough plants, while sharp teeth slice. Feathered theropod clues show modern sparrows and herons sit right inside the dinosaur family tree."*

## 3. Verified Marble `96a7933` crosswalk, S8 authoring families & hard prerequisite audit

All 16 topic IDs and direct hard prerequisites were verified against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). `S8-E1` IDs (`mt_dpM1l5IOk6`, `mt_bKlnc7dyVK`, `mt_BnabTHkNIp`) sit in `S8-E1` and appear inline as preview cards if visited directly.

Candidate six-act authoring families from [docs/six-act-strands.md](../../docs/six-act-strands.md#L281-L290) name **conceptual families (`S8-<act>`), never narrative locks or age placements**:
- `S8-II` / `S8-III`: solar-system scale, fossil formation/types/trackways, strata order, spin/orbit, Moon phases, telescopes, herbivore vs carnivore diets (`S8-E2`, `S8-E3`, `S8-E4`, `S8-E5`, `S8-E6`).
- `S8-IV`: changing scientific knowledge & evolutionary branching relationships (`S8-E4`, `S8-E6`).

| Encounter | Candidate family | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|---|
| `S8-E2` | `S8-III` | `mt_PiWZA8Z0ZJ` | Sun, Moon & Stars | Space Exploration | *(none)* | Root in `S8-E2` |
| `S8-E2` | `S8-III` | `mt_XlyF294bPR` | Our Solar System | Space Exploration | `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*) | Same encounter (`S8-E2`) |
| `S8-E2` | `S8-III` | `mt_u3Y3Tb-G_n` | The Sun is a star | Space Exploration | `mt_PiWZA8Z0ZJ`, `mt_XlyF294bPR` | Same encounter (`S8-E2`) |
| `S8-E2` | `S8-III` | `mt_AVk2EmSULC` | The Eight Planets | Space Exploration | `mt_u3Y3Tb-G_n`, `mt_XlyF294bPR` | Same encounter (`S8-E2`) |
| `S8-E2` | `S8-III` | `mt_aulwq39aj8` | The Vast Scale of Space | Space Exploration | `mt_u3Y3Tb-G_n` (*The Sun is a star*) | Same encounter (`S8-E2`) |
| `S8-E3` | `S8-II` | `mt_iycQEai3dK` | How Fossils Form | Dinosaurs & Paleontology | `mt_bKlnc7dyVK` (*Fossils & Palaeontologists*) | `S8-E1` / inline sediment card |
| `S8-E3` | `S8-II` | `mt_1VSFoM44JU` | Types of Fossils | Dinosaurs & Paleontology | `mt_bKlnc7dyVK` (*Fossils & Palaeontologists*) | `S8-E1` / inline cast card |
| `S8-E3` | `S8-III` | `mt_Wpvuz3mvBq` | Reading Dinosaur Trackways | Dinosaurs & Paleontology | `mt_1VSFoM44JU` (*Types of Fossils*) | Same encounter (`S8-E3`) |
| `S8-E4` | `S8-II` | `mt_EGIlsfHxb6` | Rock Layers & Relative Dating | Dinosaurs & Paleontology | `mt_iycQEai3dK` (*How Fossils Form*) | Earlier (`S8-E3`) / inline preview |
| `S8-E4` | `S8-IV` | `mt_0T0Zf0YG6k` | Changing Scientific Knowledge | Dinosaurs & Paleontology | *(none)* | Root in `S8-E4` |
| `S8-E5` | `S8-II` | `mt_w2xiMNkyyX` | Earth's Spin & Orbit | Space Exploration | `mt_u3Y3Tb-G_n` (*The Sun is a star*) | Earlier (`S8-E2`) / lamp preview |
| `S8-E5` | `S8-II` | `mt_ByXgbTld6R` | Moon Phases | Space Exploration | `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*) | Earlier (`S8-E2`) / lamp preview |
| `S8-E5` | `S8-III` | `mt_-SZU6cVB_-` | How Telescopes Work | Space Exploration | *(none)* | Root in `S8-E5` |
| `S8-E6` | `S8-III` | `mt_DJh2JPwTf6` | Plant-Eaters vs Meat-Eaters | Dinosaurs & Paleontology | `mt_dpM1l5IOk6` (*Dinosaurs Were Real*) | `S8-E1` / inline tooth preview |
| `S8-E6` | `S8-IV` | `mt_yrSdVrXrsF` | Dinosaur Hip Groups | Dinosaurs & Paleontology | `mt_BnabTHkNIp` (*Famous Dinosaur Species*), `mt_DJh2JPwTf6` | `S8-E1` / `S8-E6` inline card |
| `S8-E6` | `S8-IV` | `mt_T8JGTJ-oNI` | Birds Evolved from Dinosaurs | Dinosaurs & Paleontology | `mt_yrSdVrXrsF` (*Dinosaur Hip Groups*) | Same encounter (`S8-E6`) |

## 4. Upstream study, architecture, privacy boundaries, and verification contract

- **Upstream study (`AGENTS.md:78–86`, refreshed against repo pins):**
  - `kentlangley/Jane` `LESSONS.md` studied at [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (studied: concrete-before-abstract contrast & non-mutating separate example strips; rejected: XP, points, timed play, mastery walls; zero code or text imported).
  - `withmarbleapp/os-taxonomy` checked at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (notably upstream REPIN `mt_R6YoRXkRxS` ahead of `mt_iycQEai3dK`, handled inline in `S8-E3`) and local pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Pure core separation (`620 §3`):** Pure orbit/phase/strata/fossil sorting helpers live in DOM-free, Phaser-free ESM `*-core.mjs` modules fed by single-source JSON fixtures.
- **Privacy & read-only story boundary:** Zero test scores, mastery flags, or free text stored in `farm.progress`; Spec 681 story hooks stay read-only and never write `acts.*.offers`.
- **Verification required for every future build PR implementing `S8-E2`–`S8-E6`:**
  1. Pure unit tests covering positive/negative state checks, demo non-mutation, read-only `round.story` non-mutation, pre-Act-VI (librarian/Dot) vs Act VI (Hollis) paths in `S8-E6`, `worldMarks.*` persistence, and `scanCopySource` (0 flags).
  2. Chromium Playwright walkthrough across 320 / 390 / 820 px viewports, keyboard focus management, reduced-motion stills, offline reload verifying the saved `worldMarks.*` return reaction (`666 §2`), and `I3:25–32` factual-review receipts under `docs/reviews/`.
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `S8-E2`–`S8-E6`:**
  1. **`S8-E2` telescope roof link:** Ship `S8-E2` with its own self-contained ground lane view while leaving the optional coven tower roof panorama (`spec 668 B3`) for a follow-up PR (`recommended`), or bundle both together?
  2. **`S8-E5` integration with `acts.V`:** Mount `S8-E5`’s Sun-Earth-Moon model directly beside Act V’s `sky-night` project view when `sky-night` lands (`recommended`), keeping it visit-only and ground-only (`236:17`) until separately reviewed for curriculum coverage?
