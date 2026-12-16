# 688 · S4 Biomes & Ocean Arc (S4-E2 to S4-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **S4 (Biomes and Ocean Connections)** — `S4-E2` through `S4-E6`, building on the Act II globe entry `S4-E1` ([I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L24-L31), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L121-L214)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [I3](../../factory/out/investigate/I3-far-places-synthesis.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, open-access boundary, and I3 attribution rules

- **World stays open (`666 §3.3`, `681:101,112`):** Every `valley.json` stop remains reachable from a fresh farm. Because a child can walk into `S4-E2`..`S4-E6` in any order before finishing `S4-E1`, each encounter keeps its immediate prerequisite concept visible as brief inline comparison material on separate preview cards without requiring saved `S4-E1` flags or blocking play.
- **I3 real-world separation & attribution ([I3-far-places-synthesis.md](../../factory/out/investigate/I3-far-places-synthesis.md)):**
  - Always label Willowbank, Vadoalto, Les Saules, and the story whale as fiction separately from real ocean, polar, and rainforest facts.
  - A fictional town never stands in for a real biome or living community. Place every real example in a named ocean, basin, polar region, or rainforest belt with reviewed source citations in the slice build.
  - For any future rainforest or Arctic community materials (`S4-E2`, `S4-E3`), I3 requires source, viewpoint, translation, and community review before child-facing cultural prose is drafted; initial slices stay anchored to habitat layers, physical conditions, and animal ecology.
- **Zero unilateral atlas claims:** Topic IDs in §3 list candidate alignments at Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d` (ODbL-1.0 / CC-BY-SA-4.0 under `NOTICE`). This spec changes zero rows in `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`S4-E2` through `S4-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 story-layer hook |
|---|---|---|---|---|
| `S4-E2` | **Up through the canopy** (Act III ch2, seed exchange) | `cafe` (Story Loft rigging) | Painted flats & lamp (`loft-stage.mjs`), globe belt card | Optional story read-through / chapter reflection when `acts.III.started === true` (uses existing `acts.III.offers` envelope; zero new save keys). |
| `S4-E3` | **Two ends of the world** (Act III ch3, high ford woods) | `woods` (north woods log) | Bramble’s picture book & globe pole cards | Bramble shares the corrected picture card during Act III `route` play without gating free-play exploration. |
| `S4-E4` | **Letters from the coast** (Act III ch4, upstream mail) | `saules` (Léon’s quay) | Bell boat (`quay.mjs`), knotted sounding line, arrow chain cards | Links coast postcards into Act III `letters` and `worldStoryView` display without mutating `round.story` passively. |
| `S4-E5` | **Pull one thread** (Act IV ch2, orchard wet corner) | `marsh` (frog post) | String-and-card web board reusing `S4-E4` arrows | Feeds directly alongside `acts.IV.offers` (`orchard`) and Act IV town-meeting Sponge/Wall context without adding learner scores. |
| `S4-E6` | **Where the whales go** (Act VI ch4, Hollis returns) | `ferry` (Dot’s landing, globe wall) | Globe wall & migration ribbon strips | Connects Hollis’s arrival (`acts.VI.journey === true`) to ocean migration cards while keeping the story whale distinct from real humpback and sea-turtle journeys. |

### `S4-E2` · Up through the canopy (`cafe`, Act III ch2)
- **Marble candidate IDs:** `mt_-0cjwyYhce` (*Rainforest Layers*), `mt_0u3QNroZ34` (*Where Rainforests Are*).
- **Five Tests (`666 §2`):**
  1. **Need:** A seed-exchange packet arrives labelled from a rainforest canopy, and Dot is hanging backdrop flats in the Story Loft (`cafe`) so plants and animals sit at the right height under the stage lamp.
  2. **Handle:** Slide four distinct height flats (**forest floor**, **understory**, **canopy**, **emergent**), place organism cards onto heights, and mark the tropical rainforest belt across South America (Amazon), Central Africa (Congo), and Southeast Asia on the world map strip.
  3. **Demonstration (separate material):** Dot hangs one canopy bird on a rehearsal sketchbook strip and lowers the Loft lamp shutter to show how little light reaches the mossy floor; the player’s own flats and map pins stay untouched.
  4. **Different use:** Connects light attenuation across layers to Wick’s theatre shadows ([spec 646](646-wicks-shadow-theatre.md)) and carries canopy animals forward into `S4-E5`’s food web.
  5. **What lasts:** Ephemeral backdrop card on the Loft easel during the visit; any cross-act persistence stays within `acts.III.offers` when explicitly offered in Act III (`pack-152`, `pack-229` candidates), never storing mastery or flat layouts without a dedicated save contract.
- **Draft child-facing copy (0 flagged terms):** *"Almost no lamp light reaches the wet leaves at the bottom. Higher up in the canopy, treetops catch the sun and wind."*

### `S4-E3` · Two ends of the world (`woods`, Act III ch3)
- **Marble candidate IDs:** `mt_aO018DkCun` (*Arctic vs Antarctic*), `mt_7OJjLOl0fz` (*Polar Animals*), `mt_CK2orHetl3` (*Penguins*), `mt_O9dH94NFae` (*Polar Bears*).
- **Five Tests (`666 §2`):**
  1. **Need:** Bramble’s old picture book puts a polar bear and a penguin on the same ice floe, and Pip wonders why penguins are still birds if they swim instead of flying.
  2. **Handle:** Flip between **Arctic** (frozen ocean ringed by land, North) and **Antarctic** (ice-covered continent ringed by ocean, South) globe cards, sort animal cards (`polar bear`, `penguin`, `seal`, `walrus`, `Arctic fox`, `snowy owl`, `narwhal`) onto north or south ice, and inspect wing-for-swimming / blubber clue cards.
  3. **Demonstration (separate material):** Bramble sets a sample card showing the polar bear at the North Pole waiting by a seal breathing hole while keeping the player’s board unchanged.
  4. **Different use:** Reuses polar predator-prey cards in `S4-E5`’s polar chain and connects seasonal migration ideas to `pack-144` / `S4-E6`.
  5. **What lasts:** Visit-only corrected book slip tucked at `woods`, with optional story reflection in Act III `route`. Zero child free text collected.
- **Draft child-facing copy:** *"Polar bears live in the Arctic around the North Pole. Penguins live in the Southern Hemisphere and swim using flipper wings."*

### `S4-E4` · Letters from the coast (`saules`, Act III ch4)
- **Marble candidate IDs:** `mt_ytUG3yjCYt` (*Ocean Animal Variety*), `mt_l6OpmOKMuT` (*Ocean Food Chains*), `mt_yxL1v4LuqR` (*The Ocean Floor*).
- **Five Tests (`666 §2`):**
  1. **Need:** Postcards arrive from the coast; Pip assumes the ocean floor is flat like a tub and reads a food-chain arrow backwards as "chases."
  2. **Handle:** Lower a knotted sounding line at marked stations across an ocean cross-section to reveal ridges, valleys, and the deep trench, then arrange organism cards (`phytoplankton` → `krill / small fish` → `larger fish` → `shark / seal`) with arrows explicitly labelled **"is eaten by"**.
  3. **Demonstration (separate material):** Léon drops a separate test line at one station and lays one two-card arrow (*"phytoplankton is eaten by small fish"*) without altering the player’s cross-section or chain.
  4. **Different use:** Sounding-line depth echoes Nuria’s marked reed post (`spec 625`), and the `"is eaten by"` arrow carries directly into `S4-E5`’s web.
  5. **What lasts:** Visit-only postcard strip at `saules`, aligned with Act III `letters` when started. Zero persisted quiz answers.
- **Draft child-facing copy:** *"The sounding line drops far deeper at the trench. Follow each arrow as ‘is eaten by’ from tiny floating plants upward."*

### `S4-E5` · Pull one thread (`marsh`, Act IV ch2)
- **Marble candidate IDs:** `mt_OnV_DTp5i8` (*Ocean Food Webs*), `mt_7nduoLvoB1` (*Polar Food Chains*).
- **Five Tests (`666 §2`):**
  1. **Need:** Pip wants to shoo the heron away from the wet orchard corner so frogs thrive; Dot asks what happens when one thread is pulled in an ocean or polar food web.
  2. **Handle:** Link multiple intersecting `"is eaten by"` threads across an **ocean web** board and an **Arctic/Antarctic chain** pair (`algae/krill → fish/penguin → leopard seal/orca`), then lift any card on the simplified model to see which connections slacken or shift.
  3. **Demonstration (separate material):** Dot lifts one card on a labelled **practice model** board to trace two slack threads aloud, explicitly stating that the wooden board is a simplified model while leaving the player’s board untouched.
  4. **Different use:** Mirrors the town’s Act IV marsh-and-orchard discussion (**The Sponge** vs **The Wall** in `acts.IV`) without conflating the fictional town marsh with real ocean/polar ecosystems.
  5. **What lasts:** Visit-only web sketch on the frog post, leaving `acts.IV` evidence boundaries untouched.
- **Draft child-facing copy:** *"Notice how two chains cross at krill. This pegboard is a simple model — lifting one card slackens several strings."*

### `S4-E6` · Where the whales go (`ferry`, Act VI ch4)
- **Marble candidate IDs:** `mt_8QOeG3CuKc` (*The Five Oceans*), `mt_9EoS35vaYB` (*Ocean Animal Adaptations*), `mt_Te-ulgYMUd` (*Ocean Animal Migrations*).
- **Five Tests (`666 §2`):**
  1. **Need:** Pip says a whale decided to grow blubber because the water felt cold; when Hollis returns up the river path, the story whale asks how real whales travel across connected oceans.
  2. **Handle:** Name and trace across all **five named oceans** (**Pacific**, **Atlantic**, **Indian**, **Southern**, **Arctic**) on the globe wall, showing how they form one connected global ocean, and match real adaptation/migration cards (**streamlined body**, **blubber for insulation**, **baleen**, **humpback migration between feeding and breeding waters**, **sea turtle natal-beach return**).
  3. **Demonstration (separate material):** Hollis traces one labelled migration route on a reference strip and reads why body features arise over generations rather than a single decision; the player’s globe ribbon and cards stay untouched.
  4. **Different use:** Connects bird routes (`pack-144`) and Act VI exchange routes (`acts.VI.plan` / `journey`) at `ferry` while keeping real migratory species clearly separated from the fictional story whale.
  5. **What lasts:** Visit-only route ribbon on the globe wall (`ferry`), unlocked alongside Hollis’s Act VI return (`acts.VI.journey === true`) while remaining open for free exploration at any time.
- **Draft child-facing copy:** *"Five named oceans meet as one connected sea. Real humpback whales travel thousands of miles between warm breeding waters and rich feeding seas."*

## 3. Verified Marble `96a7933` crosswalk & hard prerequisite audit

All 14 target topic IDs and hard prerequisite edges below were checked against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). `S4-E1` prerequisites (`mt_oAg79ju344` *What Is the Ocean?*, `mt_m31_gPS8F1` *What Ocean Animals Need*, `mt_4uPnLieBPN` *Where Are the Poles?*, `mt_FZ_ixwU1p1` *What Is a Rainforest?*) are covered inline via brief preview cards whenever an explorer enters `E2`–`E6` directly from the open map.

| Encounter | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|
| `S4-E2` | `mt_-0cjwyYhce` | Rainforest Layers | Rainforests | `mt_FZ_ixwU1p1` (*What Is a Rainforest?*) | `S4-E1` / inline belt preview |
| `S4-E2` | `mt_0u3QNroZ34` | Where Rainforests Are | Rainforests | `mt_FZ_ixwU1p1` (*What Is a Rainforest?*) | `S4-E1` / inline belt preview |
| `S4-E3` | `mt_aO018DkCun` | Arctic vs Antarctic | Polar Regions | `mt_4uPnLieBPN` (*Where Are the Poles?*) | `S4-E1` / inline pole preview |
| `S4-E3` | `mt_7OJjLOl0fz` | Polar Animals | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E3` | `mt_CK2orHetl3` | Penguins | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E3` | `mt_O9dH94NFae` | Polar Bears | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E4` | `mt_ytUG3yjCYt` | Ocean Animal Variety | Ocean Life | *(none)* | Root in `S4-E4` |
| `S4-E4` | `mt_l6OpmOKMuT` | Ocean Food Chains | Ocean Life | *(none)* | Root in `S4-E4` |
| `S4-E4` | `mt_yxL1v4LuqR` | The Ocean Floor | Ocean Life | `mt_oAg79ju344` (*What Is the Ocean?*) | `S4-E1` / inline cross-section |
| `S4-E5` | `mt_OnV_DTp5i8` | Ocean Food Webs | Ocean Life | `mt_l6OpmOKMuT` (*Ocean Food Chains*) | Earlier (`S4-E4`) / inline strip |
| `S4-E5` | `mt_7nduoLvoB1` | Polar Food Chains | Polar Regions | `mt_7OJjLOl0fz` (*Polar Animals*) | Earlier (`S4-E3`) / inline strip |
| `S4-E6` | `mt_8QOeG3CuKc` | The Five Oceans | Ocean Life | `mt_oAg79ju344` (*What Is the Ocean?*) | `S4-E1` / globe overview |
| `S4-E6` | `mt_9EoS35vaYB` | Ocean Animal Adaptations | Ocean Life | `mt_m31_gPS8F1` (*What Ocean Animals Need*), `mt_ytUG3yjCYt` (*Ocean Animal Variety*) | `S4-E1`, `S4-E4` / card summary |
| `S4-E6` | `mt_Te-ulgYMUd` | Ocean Animal Migrations | Ocean Life | `mt_8QOeG3CuKc` (*The Five Oceans*), `mt_9EoS35vaYB` (*Ocean Animal Adaptations*) | Same encounter (`S4-E6`) |

## 4. Architecture, privacy boundaries, and build verification contract

- **Pure core separation (`620 §3`):** Each slice places pure transition/validation logic in a DOM-free, Phaser-free ESM `*-core.mjs` module driven by single-source content JSON under `dist/world/content/`.
- **Strict privacy & zero unapproved telemetry:** Zero persistent mastery flags, quiz scores, or child free text enter `farm.progress` or exported farm copies. Spec 681 save integration uses only existing explicit story-chapter envelopes (`acts.III`, `acts.IV`, `acts.VI`) on user action.
- **Verification required for every future build PR implementing `S4-E2`–`S4-E6`:**
  1. Pure unit suite testing positive/negative state rules, demo non-mutation, zero unexpected farm writes, and `scanCopySource` (0 review candidates).
  2. Chromium Playwright walkthrough at 320 / 390 / 820 px verifying touch targets (>= 44 × 44 CSS px), focus restoration, reduced motion, offline reload, and whole-farm save equality where visit-only.
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `S4-E2`..`S4-E6`:**
  1. **Single shared globe carrier vs stop-local mounts:** Share one globe overlay helper across `ferry`, `cafe`, `woods`, and `saules` (`recommended`), or mount independent world-map widgets per stop?
  2. **Cultural source review scope (`I3`):** Ship initial `S4-E2` / `S4-E3` slices strictly on habitat layers and polar ecology, holding any community-tradition cards until dedicated I3 source/community review (`recommended`)?
