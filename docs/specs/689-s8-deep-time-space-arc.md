# 689 · S8 Deep Time & Space Arc (S8-E2 to S8-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **S8 (Deep Time, Fossils, Earth & Space)** — `S8-E2` through `S8-E6`, building on the Act II market tooth `S8-E1` ([I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L32-L37), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L241-L337)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [I3](../../factory/out/investigate/I3-far-places-synthesis.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, REPIN/scale boundaries, and open-access guards

- **World stays open (`666 §3.3`, `681:101,112`):** Every `valley.json` stop stays reachable from a fresh farm. Any direct visitor entering `S8-E2`–`S8-E6` sees brief inline preview cards for earlier `S8-E1` concepts (real fossil vs story dragon, body vs trace fossil) so prerequisites never act as locks.
- **Scale & model separation:** Keep geological deep time, historical timelines (H1/H2), and astronomical distances distinctly labelled — never collapsed onto one undifferentiated timeline (`docs/six-act-strands.md`). Mark Ember and her unhatched/hatched dragon egg cleanly as **story**, while real dinosaurs, fossil footprints, strata, stars, and birds remain **real science evidence** (`I1-five-strands-claude.md:337`).
- **REPIN diagnostic (`S8-E3`):** Upstream `d0e6832` adds an S7 rock-properties prerequisite (`mt_R6YoRXkRxS`) ahead of *How Fossils Form* (`mt_iycQEai3dK`). Even under pin `96a7933`, `S8-E3` shows inline how packed mineral grains harden into rock over long spans.
- **Zero unilateral atlas claims:** Section 3 validates all 16 topic IDs and hard prerequisites against `curriculum/marble/topics.json` & `dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). Zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`S8-E2` through `S8-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 story-layer hook |
|---|---|---|---|---|
| `S8-E2` | **The solar system on the lane** (Act III ch3, high ford) | `ribbon` (coven tower foot) | Sun lantern, planet pebbles, optional coven roof view | Ties alongside Act III `route` play by pacing scale distances along the lane; roof view strictly optional (`spec 668 B3` direction). |
| `S8-E3` | **A print in the mill mud** (Act III ch4, upstream mail) | `mill` (millpond & workbench) | Mill workbench mould tray (`mill.mjs` companion) | Pairs with Act III `letters` by sending Nuria a drawing note of the trace print without persisting quiz records. |
| `S8-E4` | **Which layer is older?** (Act IV ch1/ch3, Gazette claim) | `ferry` (island bank below roost) | Lucie’s brass glass (`glass.mjs`) & Library stone shelf | Feeds directly into Act IV `gazette` / observation-vs-claim evidence without modifying `acts.IV` evidence boundaries. |
| `S8-E5` | **The sky-watching night** (Act V, `sky-night` project path) | `farm` (Wick’s theatre by cauldron) | Wick’s lamp (`shadow-stage.mjs`), Earth/Moon balls, portable telescope | Rides naturally inside Act V `sky-night` project play (`acts.V.projects['sky-night']`) with zero quiz/score storage. |
| `S8-E6` | **What does a hatchling eat?** (Act VI ch4, egg hatches) | `ferry` (island roost & Library shelf) | Brass glass, tooth casts, hip cards, Dot’s garden sparrow card | Triggers organically once `isIslandEggHatched(story)` (`acts.VI.warned === true`) while still playable from free-play tooth/sparrow cards on any farm. |

### `S8-E2` · The solar system on the lane (`ribbon`, Act III ch3)
- **Marble candidate IDs:** `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*), `mt_XlyF294bPR` (*Our Solar System*), `mt_u3Y3Tb-G_n` (*The Sun is a star*), `mt_AVk2EmSULC` (*The Eight Planets*), `mt_aulwq39aj8` (*The Vast Scale of Space*).
- **Five Tests (`666 §2`):**
  1. **Need:** A coven witch paints eight planets evenly one stride apart like a storybook margin, and Pip thinks the Sun cannot be a star because night stars look tiny.
  2. **Handle:** Place a glowing Sun lantern at `ribbon`, pace Earth and the eight named planets (**Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune** plus dwarf planet **Pluto**) along the lane showing inner rocky worlds vs outer gas/ice giants, compare brightness at two distances with two matched lanterns (near bright Sun vs distant stars), and open the nested scale stack (`Earth → Solar System → Milky Way → Universe`).
  3. **Demonstration (separate material):** The witch sets down one example pebble on a separate pocket strip and steps back with a second matched lamp to show how distance shrinks apparent brightness while leaving the player’s lane line untouched.
  4. **Different use:** Reuses paced distance thinking beside Bramble’s high-ford route (`acts.III.route`) and passes Earth/Sun concepts to `S8-E5`. Optional tower-roof view stays non-essential.
  5. **What lasts:** Visit-only pebble marker along `ribbon`; zero score or free-text persistence.
- **Draft child-facing copy (0 flagged terms):** *"The Sun is our closest star. Step farther down the lane to see why outer gas giants sit so much wider apart than rocky inner worlds."*

### `S8-E3` · A print in the mill mud (`mill`, Act III ch4)
- **Marble candidate IDs:** `mt_iycQEai3dK` (*How Fossils Form*), `mt_1VSFoM44JU` (*Types of Fossils*), `mt_Wpvuz3mvBq` (*Reading Dinosaur Trackways*).
- **Five Tests (`666 §2`):**
  1. **Need:** Nuria writes about stone footprints near Vadoalto’s ford, while Pip thinks fossils are living bones preserved unchanged and pictures a footprint like a portrait.
  2. **Handle:** Press a leaf, shell, or bird foot into wet mill sediment, step through burial by packed mineral grains and slow mineral replacement (`long-time` dial clearly labelled as compressed millions of years), sort **body fossils** (bones, teeth, shells) vs **trace fossils** (footprints, trackways, burrows, eggs), and test closely spaced vs widely spaced trackway cards to distinguish walking from running.
  3. **Demonstration (separate material):** The miller presses one leaf into a spare clay pan, lifts the leaf, and walks through mineral infill aloud without touching the player’s mould tray.
  4. **Different use:** Places a trace fossil card beside the cast tooth from `S8-E1` on the Library shelf and prepares relative dating in `S8-E4`.
  5. **What lasts:** Visit-only mill windowsill print card (`mill`); aligns with Nuria’s Act III correspondence without storing quiz answers.
- **Draft child-facing copy:** *"Widely spaced footprints point to a running stride, while buried shells turn to stone bit by bit as minerals replace them."*

### `S8-E4` · Which layer is older? (`ferry`, Act IV ch1/ch3)
- **Marble candidate IDs:** `mt_EGIlsfHxb6` (*Rock Layers & Relative Dating*), `mt_0T0Zf0YG6k` (*Changing Scientific Knowledge*).
- **Five Tests (`666 §2`):**
  1. **Need:** The *Willowbank Gazette* prints that a bank fossil came from Ember’s family; the librarian asks how the storm-cut bank’s strata tell which layers were laid earlier.
  2. **Handle:** Move the brass glass (`glass.mjs`) across painted bank strata bottom-to-top to match finds to older vs younger layers, then inspect a **tilted / folded seam** card where an earth slip overturned a section and weigh new evidence to revise the first guess (mirroring `{guide}`’s Act IV willingness to update on new evidence, [spec 366](366-guide-changes-their-mind.md)).
  3. **Demonstration (separate material):** `{guide}` orders two flat sample bands aloud, spots a folded sample on a separate reference slate, and revises openly while leaving the player’s strata stack unchanged.
  4. **Different use:** Transfers evidence-revision reasoning to Act IV’s *Gazette* two-explanations debate (`acts.IV.offers`) and contrasts deep relative dating against Willowbank’s dated flood ledger.
  5. **What lasts:** Visit-only relative-layer tag beside the Library tooth cast; zero saved assessment counts.
- **Draft child-facing copy:** *"In undisturbed beds, deeper rock layers were laid down earlier. When a clear fold turns layers over, scientists update their reading to match the rocks."*

### `S8-E5` · The sky-watching night (`farm`, Act V `sky-night`)
- **Marble candidate IDs:** `mt_w2xiMNkyyX` (*Earth's Spin & Orbit*), `mt_ByXgbTld6R` (*Moon Phases*), `mt_-SZU6cVB_-` (*How Telescopes Work*).
- **Five Tests (`666 §2`):**
  1. **Need:** Pip guesses night happens because the Sun wanders off and thinks Moon phases are Earth’s shadow nibbling the Moon; Wick offers a lamp and spheres by the theatre (`farm`).
  2. **Handle:** Spin an **Earth ball** in front of Wick’s fixed **Sun lamp** (24-hour spin = day/night, 365-day orbit = year), carry a **Moon ball** around Earth to view **new**, **crescent**, **half (quarter)**, **gibbous**, and **full** phases from Earth’s surface, and compare two telescopes (ground view vs space telescope clear of atmospheric blur).
  3. **Demonstration (separate material):** Wick positions a demo Moon ball at half-lit phase showing the bright half always faces the lamp rather than Earth’s shadow; the player’s lamp and orbit stand stay untouched.
  4. **Different use:** Reuses Wick’s lamp physics from `spec 646` alongside Act V’s optional `sky-night` project path (`acts.V.path === 'sky-night'`).
  5. **What lasts:** Visit-only phase card strip at Wick’s frame; zero mastery flags or night-watch logs persisted.
- **Draft child-facing copy:** *"The Moon always has one half lit by the Sun. As it orbits Earth, we see more or less of that lit side."*

### `S8-E6` · What does a hatchling eat? (`ferry`, Act VI ch4)
- **Marble candidate IDs:** `mt_DJh2JPwTf6` (*Plant-Eaters vs Meat-Eaters*), `mt_yrSdVrXrsF` (*Dinosaur Hip Groups*), `mt_T8JGTJ-oNI` (*Birds Evolved from Dinosaurs*).
- **Five Tests (`666 §2`):**
  1. **Need:** When the island egg hatches (`acts.VI.warned === true`), Pip tries to guess a diet while Hollis brings a grey heron feather and asks where modern birds sit in the dinosaur family tree.
  2. **Handle:** Inspect broad flat teeth (**plant-eater / herbivore**) vs sharp serrated teeth (**meat-eater / carnivore**), compare **Saurischia** (lizard-hipped, including theropods and sauropods) vs **Ornithischia** (bird-hipped) hip diagrams, and place a sparrow/heron card onto the feathered theropod branch using shared skeletal and feathered fossil clues (*Archaeopteryx* and feathered fossils). Label explicitly: **Ember & her hatchling are story; teeth, skeletons, and modern birds are real science**.
  3. **Demonstration (separate material):** The librarian sorts one spare tooth card aloud by tooth edge while leaving the player’s tooth tray, hip pairs, and tree untouched.
  4. **Different use:** Connects tooth shape and diets back to `S8-E1`, food webs in `S4-E5`, and Dot’s garden sparrows (`spec 635`).
  5. **What lasts:** Visit-only tree card on the island/Library note; zero quiz counts or egg completion locks.
- **Draft child-facing copy:** *"Flat grinding teeth fit tough plants, while sharp teeth slice. Feathered theropod clues show modern sparrows and herons sit right inside the dinosaur family tree."*

## 3. Verified Marble `96a7933` crosswalk & hard prerequisite audit

All 16 topic IDs and direct hard prerequisites were verified against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). `S8-E1` IDs (`mt_dpM1l5IOk6`, `mt_bKlnc7dyVK`, `mt_BnabTHkNIp`) sit in `S8-E1` and appear inline as preview cards if visited directly.

| Encounter | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|
| `S8-E2` | `mt_PiWZA8Z0ZJ` | Sun, Moon & Stars | Space Exploration | *(none)* | Root in `S8-E2` |
| `S8-E2` | `mt_XlyF294bPR` | Our Solar System | Space Exploration | `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*) | Same encounter (`S8-E2`) |
| `S8-E2` | `mt_u3Y3Tb-G_n` | The Sun is a star | Space Exploration | `mt_PiWZA8Z0ZJ`, `mt_XlyF294bPR` | Same encounter (`S8-E2`) |
| `S8-E2` | `mt_AVk2EmSULC` | The Eight Planets | Space Exploration | `mt_u3Y3Tb-G_n`, `mt_XlyF294bPR` | Same encounter (`S8-E2`) |
| `S8-E2` | `mt_aulwq39aj8` | The Vast Scale of Space | Space Exploration | `mt_u3Y3Tb-G_n` (*The Sun is a star*) | Same encounter (`S8-E2`) |
| `S8-E3` | `mt_iycQEai3dK` | How Fossils Form | Dinosaurs & Paleontology | `mt_bKlnc7dyVK` (*Fossils & Palaeontologists*) | `S8-E1` / inline sediment card |
| `S8-E3` | `mt_1VSFoM44JU` | Types of Fossils | Dinosaurs & Paleontology | `mt_bKlnc7dyVK` (*Fossils & Palaeontologists*) | `S8-E1` / inline cast card |
| `S8-E3` | `mt_Wpvuz3mvBq` | Reading Dinosaur Trackways | Dinosaurs & Paleontology | `mt_1VSFoM44JU` (*Types of Fossils*) | Same encounter (`S8-E3`) |
| `S8-E4` | `mt_EGIlsfHxb6` | Rock Layers & Relative Dating | Dinosaurs & Paleontology | `mt_iycQEai3dK` (*How Fossils Form*) | Earlier (`S8-E3`) / inline preview |
| `S8-E4` | `mt_0T0Zf0YG6k` | Changing Scientific Knowledge | Dinosaurs & Paleontology | *(none)* | Root in `S8-E4` |
| `S8-E5` | `mt_w2xiMNkyyX` | Earth's Spin & Orbit | Space Exploration | `mt_u3Y3Tb-G_n` (*The Sun is a star*) | Earlier (`S8-E2`) / lamp preview |
| `S8-E5` | `mt_ByXgbTld6R` | Moon Phases | Space Exploration | `mt_PiWZA8Z0ZJ` (*Sun, Moon & Stars*) | Earlier (`S8-E2`) / lamp preview |
| `S8-E5` | `mt_-SZU6cVB_-` | How Telescopes Work | Space Exploration | *(none)* | Root in `S8-E5` |
| `S8-E6` | `mt_DJh2JPwTf6` | Plant-Eaters vs Meat-Eaters | Dinosaurs & Paleontology | `mt_dpM1l5IOk6` (*Dinosaurs Were Real*) | `S8-E1` / inline tooth preview |
| `S8-E6` | `mt_yrSdVrXrsF` | Dinosaur Hip Groups | Dinosaurs & Paleontology | `mt_BnabTHkNIp` (*Famous Dinosaur Species*), `mt_DJh2JPwTf6` | `S8-E1` / `S8-E6` inline card |
| `S8-E6` | `mt_T8JGTJ-oNI` | Birds Evolved from Dinosaurs | Dinosaurs & Paleontology | `mt_yrSdVrXrsF` (*Dinosaur Hip Groups*) | Same encounter (`S8-E6`) |

## 4. Architecture, privacy boundaries, and build verification contract

- **Pure core separation (`620 §3`):** Pure orbit/phase/strata/fossil sorting helpers live in DOM-free, Phaser-free ESM `*-core.mjs` modules fed by single-source JSON fixtures.
- **Privacy & non-interference:** Zero test scores, mastery flags, or free text stored in `farm.progress`; Spec 681 save hooks stay strictly limited to optional story participation.
- **Verification required for every future build PR implementing `S8-E2`–`S8-E6`:**
  1. Pure unit tests covering positive/negative state checks, demo non-mutation, zero unintended farm writes, and `scanCopySource` (0 flags).
  2. Chromium Playwright walkthrough across 320 / 390 / 820 px viewports, keyboard focus management, reduced-motion stills, and offline reload.
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `S8-E2`..`S8-E6`:**
  1. **`S8-E2` telescope roof link:** Ship `S8-E2` with its own self-contained lane view while leaving the optional coven tower roof panorama (`spec 668 B3`) for a follow-up PR (`recommended`), or bundle both together?
  2. **`S8-E5` integration with `acts.V`:** Mount `S8-E5`’s Sun-Earth-Moon model directly inside Act V’s `sky-night` project view when `sky-night` lands (`recommended`), keeping it visit-only until separately reviewed for curriculum coverage?
