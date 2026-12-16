# 688 · S4 Biomes & Ocean Arc (S4-E2 to S4-E6)

**Draft build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `2f03f7be`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates the remaining five encounters of strand **S4 (Biomes and Ocean Connections)** — `S4-E2` through `S4-E6`, building on the Act II globe entry `S4-E1` ([I1-five-strands-synthesis.md](../../factory/out/investigate/I1-five-strands-synthesis.md#L24-L31), [I1-five-strands-claude.md](../../factory/out/investigate/I1-five-strands-claude.md#L121-L214)) — into build-ready, [Spec 681](681-world-story-layer-and-arrivals.md)-compatible world encounters under [Spec 666](666-learning-in-the-world.md), [Spec 49 §5](49-six-act-curriculum.md), [I3](../../factory/out/investigate/I3-far-places-synthesis.md), and [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md).

## 1. Strand scope, open-access boundary, and I3 attribution / review contract

- **World stays open (`666 §3.3`, `681:101,112`):** Every `valley.json` stop remains reachable from a fresh farm. Because a child can walk into `S4-E2`–`S4-E6` in any order before finishing `S4-E1`, each encounter keeps its immediate prerequisite concept visible as brief inline comparison material on separate preview cards without requiring saved `S4-E1` flags or blocking play.
- **Read-only Spec 681 story hooks (ZERO chapter-offer misuse):** All [Spec 681](681-world-story-layer-and-arrivals.md) inspections (`readStory`, `worldStoryView`, `acts.III.started`, `acts.IV.started`, `acts.VI.journey`) are strictly **read-only**. `S4-E2`–`S4-E6` **must never** write into `acts.III.offers` or `acts.IV.offers` (nor invent synthetic codes like `'pack-152'` or write `'seeds'`/`'orchard'` into `acts.*.offers`), which remain exclusively owned by the Spec 683 and Spec 684 narrative chapters (`story-layer-core.mjs`). Participating in `S4-E2`–`S4-E6` never unlocks or concludes story acts, and story-chapter offers never imply S4 topic mastery or completion.
- **Non-scored durable world marks & partial teaching claim (`666 §2`):** Each encounter defines one small, non-scored boolean/card token in a slice-local non-mastery `worldMarks` record (listed per encounter in §2 and surviving sleep + offline reload) paired with a playable later-day reaction (`666 §2`). Until each downstream build PR implements that `worldMarks` contract and verifies offline return in Chromium, every deferred Test 5 claim stays explicitly **partial** under `666 §2` (line 51). Zero correctness counts, attempt counts, free text, or quiz scores are saved anywhere.
- **I3 real-world separation, existing source audits, and release-review obligations ([I3-far-places-synthesis.md § Source review before release](../../factory/out/investigate/I3-far-places-synthesis.md#L25-L32)):**
  - Always label Willowbank, Vadoalto, Les Saules, and the story whale as fiction separately from real ocean, polar, and rainforest facts. A fictional town or river never stands in for a real biome or living community.
  - Anchor existing factual research to the repo’s existing S4 source audits: [143-letters-from-the-coast.md](../../docs/source-audits/143-letters-from-the-coast.md), [152-up-through-the-canopy.md](../../docs/source-audits/152-up-through-the-canopy.md), [153-cold-shelf.md](../../docs/source-audits/153-cold-shelf.md), [171-down-to-the-deep.md](../../docs/source-audits/171-down-to-the-deep.md), [227-ice-world.md](../../docs/source-audits/227-ice-world.md), and [229-under-the-canopy.md](../../docs/source-audits/229-under-the-canopy.md).
  - Incorporate `I3:25–32` in full as binding future build-and-release obligations covering **both** real-world ecology and community materials:
    1. Pair every factual claim, label, translation, and image in the build's source audit with its scope and primary/museum/scholarly source; replace weak secondary/excerpt links from the 2026-10-25 audits by opening full URLs at build review time, and record rights and credit for each visual asset separately.
    2. Check pinned IDs, direct prerequisites, arithmetic, copy, and answer cues before sending the exact candidate revision and source list to **three independent frontier reviewers from different providers** for factual accuracy, attribution/reuse, representation, and player inference checks.
    3. Log prompt, revision, line findings, and resolutions under `docs/reviews/`; treat any serious representation objection as a stop-line requiring revision or removal (overrides require explicit refuting evidence and owner sign-off).
    4. Require Codex to verify live source links and image permissions prior to integration, and **hold all living-community cultural cards** (`Yanomami`, `Baka`, `Inuit`, `Sámi`) in planning until reviewed by a community-connected or specialist reader approved by the owner (`I3:32`). Initial build slices ship strictly on habitat layers, physical geography, and animal ecology.
- **Zero unilateral atlas claims:** Section 3 lists candidate alignments at Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d` (ODbL-1.0 / CC-BY-SA-4.0 under `NOTICE`). This spec changes zero rows in `curriculum/topic-coverage.csv` or `curriculum/atlas.json`.

## 2. Encounter blueprints (`S4-E2` through `S4-E6`)

| Code | Title & Act beat | `valley.json` stop | Recurring carrier (`I4`) | Spec 681 read-only hook & slice mark |
|---|---|---|---|---|
| `S4-E2` | **Up through the canopy** (Act III ch2, seed exchange) | `cafe` (Story Loft rigging) | Painted flats & lamp (`loft-stage.mjs`), globe belt card | Reads `acts.III.started` for optional Dot backdrop greeting; writes slice-local non-scored `worldMarks.loftCanopy = true` (partial until build lands) |
| `S4-E3` | **Two ends of the world** (Act III ch3, high ford woods) | `woods` (north woods log) | Bramble’s picture book & globe pole cards | Reads `acts.III.started` for optional book-to-ford note; writes slice-local non-scored `worldMarks.woodsPoleSlip = true` (partial until build lands) |
| `S4-E4` | **Letters from the coast** (Act III ch4, upstream mail) | `saules` (Léon’s quay) | Bell boat (`quay.mjs`), knotted sounding line, arrow chain cards | Reads `acts.III.started` alongside mail setting; writes slice-local non-scored `worldMarks.quayPostcard = true` (partial until build lands) |
| `S4-E5` | **Pull one thread** (Act IV ch2, orchard wet corner) | `marsh` (frog post) | Multi-panel pegboard reusing `S4-E4` arrows & `S4-E2` canopy organism cards | Reads `acts.IV.started` to connect simplified model context to the town discussion; writes slice-local non-scored `worldMarks.marshWeb = true` (partial until build lands) |
| `S4-E6` | **Where the whales go** (Act VI ch4, Hollis returns) | `ferry` (Dot’s landing, globe wall) | Globe wall & migration ribbon strips | Reads `acts.VI.journey === true` (Dot/guide hosts demo pre-Act-VI; Hollis joins once `acts.VI.journey === true`); writes slice-local non-scored `worldMarks.ferryWhaleRibbon = true` (partial until build lands) |

### `S4-E2` · Up through the canopy (`cafe`, Act III ch2)
- **Marble candidate IDs (`S4-II` / `S4-III`):** `mt_-0cjwyYhce` (*Rainforest Layers*), `mt_0u3QNroZ34` (*Where Rainforests Are*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** A seed-exchange packet arrives labelled from a rainforest canopy, and Dot is hanging backdrop flats in the Story Loft (`cafe`) so plants and animals sit at the right height under the stage lamp.
  2. **Handle:** Slide four distinct height flats (**forest floor**, **understory**, **canopy**, **emergent**) contrasting sunny open treetops (~1–5% sunlight at the forest floor, [152:64](../../docs/source-audits/152-up-through-the-canopy.md#L64)), place organism cards (`cacao`, `fig`, `morpho/moth`, `toucan`, `harpy eagle / jaguar`, `leaf-cutter ant`) onto heights, and mark the tropical rainforest belt across **South America (Amazon Basin)**, **Central Africa (Congo Basin)**, and **Southeast Asia** on the world map strip.
  3. **Demonstration (always optional, preserves draft):** Dot hangs one canopy bird on a separate rehearsal sketchbook strip and lowers the Loft lamp shutter to show how little light reaches the mossy floor; the player’s own flats, placements, and globe markers stay untouched before, during, and after the demo. Actionable hint ladder (`Check light height → Show Dot's strip → Keep playing`).
  4. **Different use:** Connects light attenuation across layers to Wick’s theatre shadows ([spec 646](646-wicks-shadow-theatre.md)) and carries the named **rainforest canopy organism cards** directly into **`S4-E5`’s rainforest canopy web panel**.
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.loftCanopy = true` (no flat layout or mastery saved) | playable return reaction: on the next Loft visit (including after offline reload), Dot rehearses in front of the hung rainforest backdrop strip and invites a new flat-to-lamp comparison. **Partial teaching claim until the `S4-E2` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy (0 flagged terms):** *"Almost no lamp light reaches the wet leaves at the bottom. Higher up in the canopy, treetops catch the sun and wind."*

### `S4-E3` · Two ends of the world (`woods`, Act III ch3)
- **Marble candidate IDs (`S4-II` / `S4-III`):** `mt_aO018DkCun` (*Arctic vs Antarctic*), `mt_7OJjLOl0fz` (*Polar Animals*), `mt_CK2orHetl3` (*Penguins*), `mt_O9dH94NFae` (*Polar Bears*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Bramble’s old picture book puts a polar bear and a penguin on the same ice floe, and Pip wonders why penguins are still birds if they swim instead of flying.
  2. **Handle:** Flip between **Arctic** (frozen sea ice ocean ringed by surrounding northern landmasses, North Pole) and **Antarctic** (continental ice sheet on rock ringed by the Southern Ocean, South Pole — echoing [153:28](../../docs/specs/153-cold-shelf.md#L28)), sort species-specific animal cards onto north or south ice (**Arctic:** `polar bear`, `Arctic fox`, `walrus`, `narwhal`, `ringed seal`; **Antarctic:** `Adélie penguin`, `emperor penguin`, `leopard seal` — zero ambiguous generic `"seal"` cards), and inspect blubber/flipper-wing adaptation cards.
  3. **Demonstration (always optional, preserves draft):** Bramble sets a separate reference slip showing a polar bear hunting near a **ringed seal** breathing hole on Arctic sea ice, while keeping the player’s globe orientation and animal cards untouched. Hint ladder contrasts sea-ice vs rock-sheet habitat clues before revealing a single card explanation.
  4. **Different use:** Supplies the exact Arctic (`ringed seal`, `polar bear`) and Antarctic (`Adélie penguin`, `leopard seal`) species nodes used in **`S4-E5`’s separate Arctic and Antarctic food-chain panels**, and connects migration notes to `pack-144` / `S4-E6`.
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.woodsPoleSlip = true` (zero answers or free text saved) | playable return reaction: on a later `woods` visit (offline-safe), Bramble reads the tucked correction slip aloud beside Ember and offers a fresh globe-orientation card. **Partial teaching claim until the `S4-E3` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"Polar bears live in the Arctic around the North Pole. Penguins live in the Southern Hemisphere and swim using flipper wings."*

### `S4-E4` · Letters from the coast (`saules`, Act III ch4)
- **Marble candidate IDs (`S4-II` / `S4-III`):** `mt_ytUG3yjCYt` (*Ocean Animal Variety*), `mt_l6OpmOKMuT` (*Ocean Food Chains*), `mt_yxL1v4LuqR` (*The Ocean Floor*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Postcards arrive from the coast; Pip assumes the ocean floor is flat like a tub and reads a food-chain arrow backwards as "chases."
  2. **Handle:** Drop a knotted sounding line across marked stations on an ocean cross-section (continental shelf, abyssal slope, mid-ocean ridge, deep trench — [171](../../docs/source-audits/171-down-to-the-deep.md)), contrasting a flat basin against real ocean relief, then lay directed cards (`phytoplankton → copepods/krill → mackerel/small fish → ringed/grey seal or shark`) using arrows explicitly labelled **`"is eaten by"`** (`food → eater`, [153:49](../../docs/specs/153-cold-shelf.md#L49)).
  3. **Demonstration (always optional, preserves draft):** Léon drops a separate test sounding line at one station and lays one two-card reference arrow (*"phytoplankton is eaten by krill"*) without modifying the player’s cross-section or chain. Hint ladder flags arrow direction (`food → eater`) without auto-sorting.
  4. **Different use:** Sounding-line depth echoes Nuria’s marked reed post (`spec 625`), and the `"is eaten by"` arrow legend carries directly into `S4-E5`’s multi-web pegboard.
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.quayPostcard = true` (zero quiz counts persisted) | playable return reaction: on a subsequent `saules` visit (including offline reload), Léon pins the postcard chain to his dock post and invites tracing a deeper trench station. **Partial teaching claim until the `S4-E4` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"The sounding line drops far deeper at the trench. Follow each arrow as ‘is eaten by’ from tiny floating plants upward."*

### `S4-E5` · Pull one thread (`marsh`, Act IV ch2)
- **Marble candidate IDs (`S4-III` / `S4-IV`):** `mt_OnV_DTp5i8` (*Ocean Food Webs*), `mt_7nduoLvoB1` (*Polar Food Chains*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Pip wants to shoo the heron away from the wet orchard corner so frogs thrive; Dot asks what happens across connected chains on land and in real oceans and poles when one thread is pulled.
  2. **Handle:** Switch cleanly across **four clearly separated simplified pegboard webs** using `S4-E4`’s `"is eaten by"` (`food → eater`) arrow legend, then lift any single node to inspect exact directed dependency propagation:
     - **Ocean food web (`S4-E4` extension):** `phytoplankton → krill / copepods → small fish (mackerel) → seal / dolphin / shark`, plus `krill → baleen whale`.
     - **Separate Arctic sea-ice chain (`153:49`):** `ice algae → copepods → Arctic cod → ringed seal → polar bear`.
     - **Separate Antarctic chain (`153:49`):** `phytoplankton → Antarctic krill → Adélie penguin → leopard seal`, alongside branch links `Antarctic krill → leopard seal` and `fish → leopard seal`.
     - **Rainforest canopy web (`S4-E2` reuse):** `canopy leaves/fruit → morpho caterpillar / toucan → harpy eagle / jaguar`, plus `fallen fruit → leaf-cutter ant / fungi`.
     - **Willowbank marsh model (fictional comparison panel):** `pond algae / reeds → water boatman → frog → heron`.
     - **Exact node-lift rule:** Lifting one node slackens downstream edges whose **only** available food source in that model was lifted, while **unaffected alternate food edges stay solid** (e.g., lifting `Adélie penguin` slackens `Adélie penguin → leopard seal`, keeps `Antarctic krill → leopard seal` and `fish → leopard seal` solid, leaves upstream `phytoplankton → Antarctic krill` unchanged, and leaves the separate Arctic, canopy, and marsh boards untouched). Explicitly contrasts a simple wooden web model against real complex ecosystems.
  3. **Demonstration (always optional, preserves draft):** Dot lifts one card on a separate labelled **practice pegboard** to trace two slack edges vs one surviving alternate edge aloud while leaving the player’s active pegboard completely untouched.
  4. **Different use:** Reuses `S4-E2`’s canopy organisms, `S4-E3`’s polar species, and `S4-E4`’s `"is eaten by"` arrow semantics, and mirrors Act IV’s town-meeting evidence contrast without letting the fictional marsh stand in for a real biome (`I3 #1`).
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.marshWeb = true` | playable return reaction: on a later `marsh` visit (offline-safe), Dot holds up the frog-post board alongside the Sponge/Wall evidence reminder (`acts.IV` read-only). **Partial teaching claim until the `S4-E5` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"Notice how two chains cross at krill. This pegboard is a simple model — lifting one card slackens the strings that depend only on it."*

### `S4-E6` · Where the whales go (`ferry`, Act VI ch4)
- **Marble candidate IDs (`S4-II` / `S4-III` / `S4-VI`):** `mt_8QOeG3CuKc` (*The Five Oceans*), `mt_9EoS35vaYB` (*Ocean Animal Adaptations*), `mt_Te-ulgYMUd` (*Ocean Animal Migrations*).
- **Five Tests (`666 §2`) & `49 §5` contrast/support:**
  1. **Need:** Pip guesses a whale grew blubber because it decided the water felt cold; the story whale asks how real whales travel across connected ocean basins while the globe wall opens at `ferry`.
  2. **Handle:** Name and trace across all **five connected ocean basins** (**Pacific**, **Atlantic**, **Indian**, **Southern**, **Arctic**) on the globe wall, contrast **individual conscious choice** vs **inherited population traits over many generations** (`49 §5`, `153:41`), and pair adaptation/migration strip cards (**streamlined body**, **blubber for insulation**, **baleen filter feeding**, **humpback migration between cold feeding seas and warm calving waters**, **sea turtle natal-beach return**) with clear labels keeping the **fictional story whale** apart from real marine species.
  3. **Demonstration (pre-Act-VI & Act VI continuity-safe, preserves draft):**
     - When `acts.VI?.journey !== true` (fresh farm or Acts I–V, Hollis still offstage per `I1-five-strands-synthesis.md:61` and `spec 686`), **Dot** (or **the guide**) gives the complete worked demonstration on a separate reference strip at `ferry`, reading aloud why adaptations build over many generations and leaving the player’s globe ribbon and cards untouched.
     - Once `acts.VI?.journey === true`, **Hollis** joins at the landing (`ferry`) and can walk through the demonstration strip and ocean-route comparison while preserving full free-play access on both states.
  4. **Different use:** Connects bird routes (`pack-144`), coast letters (`S4-E4`), and polar feeding seas (`S4-E3` / `S4-E5`) at `ferry` without locking anything behind Act VI progression.
  5. **What lasts (`666 §2`):** Slice-local non-scored mark `worldMarks.ferryWhaleRibbon = true` (zero completion locks) | playable return reaction: on return to `ferry` after sleep/offline reload, the pinned globe ribbon stays visible on the wall and Dot (pre-Act-VI) or Hollis (Act VI) brings a fresh ocean-basin migration prompt card. **Partial teaching claim until the `S4-E6` slice implements and verifies offline return (`666 §2`).**
- **Draft child-facing copy:** *"Five named oceans meet as one connected sea. Real humpback whales travel thousands of miles between warm breeding waters and rich feeding seas."*

## 3. Verified Marble `96a7933` crosswalk, S4 authoring families & hard prerequisite audit

All 14 target topic IDs and hard prerequisite edges below were verified against `curriculum/marble/topics.json` and `curriculum/marble/dependencies.json` (`96a7933754af672e1bfdbf7ecb05c325860c6e0d`). Per [curriculum/marble-supplement/README.md](../../curriculum/marble-supplement/README.md#L40), **S4 gained 0 new supplement topics** in upstream `d0e6832`. `S4-E1` prerequisites (`mt_oAg79ju344` *What Is the Ocean?*, `mt_m31_gPS8F1` *What Ocean Animals Need*, `mt_4uPnLieBPN` *Where Are the Poles?*, `mt_FZ_ixwU1p1` *What Is a Rainforest?*) are covered inline via brief preview cards whenever an explorer enters `E2`–`E6` directly from the open map.

Candidate six-act authoring families from [docs/six-act-strands.md](../../docs/six-act-strands.md#L237-L246) name **conceptual families (`S4-<act>`), never narrative travel locks or age placements**:
- `S4-I` / `S4-II`: habitat layers, globe location, climate belts, adaptations (`S4-E2`, `S4-E3`, `S4-E4`).
- `S4-III` / `S4-IV`: nutrients, connected ocean webs, polar food-chain interactions, conservation comparisons (`S4-E5`, `S4-E6`).
- `S4-VI`: optional expedition packs (`pack-152`, `pack-153`, `pack-171`) revisited only after dedicated I3 source/community review.

| Encounter | Candidate family | Topic ID | Marble title (`96a7933`) | Domain | Direct hard prerequisites (`dependencies.json`) | Where met |
|---|---|---|---|---|---|---|
| `S4-E2` | `S4-II` | `mt_-0cjwyYhce` | Rainforest Layers | Rainforests | `mt_FZ_ixwU1p1` (*What Is a Rainforest?*) | `S4-E1` / inline belt preview |
| `S4-E2` | `S4-II` | `mt_0u3QNroZ34` | Where Rainforests Are | Rainforests | `mt_FZ_ixwU1p1` (*What Is a Rainforest?*) | `S4-E1` / inline belt preview |
| `S4-E3` | `S4-II` | `mt_aO018DkCun` | Arctic vs Antarctic | Polar Regions | `mt_4uPnLieBPN` (*Where Are the Poles?*) | `S4-E1` / inline pole preview |
| `S4-E3` | `S4-II` | `mt_7OJjLOl0fz` | Polar Animals | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E3` | `S4-II` | `mt_CK2orHetl3` | Penguins | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E3` | `S4-II` | `mt_O9dH94NFae` | Polar Bears | Polar Regions | `mt_aO018DkCun` (*Arctic vs Antarctic*) | Same encounter (`S4-E3`) |
| `S4-E4` | `S4-II` | `mt_ytUG3yjCYt` | Ocean Animal Variety | Ocean Life | *(none)* | Root in `S4-E4` |
| `S4-E4` | `S4-III` | `mt_l6OpmOKMuT` | Ocean Food Chains | Ocean Life | *(none)* | Root in `S4-E4` |
| `S4-E4` | `S4-II` | `mt_yxL1v4LuqR` | The Ocean Floor | Ocean Life | `mt_oAg79ju344` (*What Is the Ocean?*) | `S4-E1` / inline cross-section |
| `S4-E5` | `S4-III` / `S4-IV` | `mt_OnV_DTp5i8` | Ocean Food Webs | Ocean Life | `mt_l6OpmOKMuT` (*Ocean Food Chains*) | Earlier (`S4-E4`) / inline strip |
| `S4-E5` | `S4-III` / `S4-IV` | `mt_7nduoLvoB1` | Polar Food Chains | Polar Regions | `mt_7OJjLOl0fz` (*Polar Animals*) | Earlier (`S4-E3`) / inline strip |
| `S4-E6` | `S4-II` | `mt_8QOeG3CuKc` | The Five Oceans | Ocean Life | `mt_oAg79ju344` (*What Is the Ocean?*) | `S4-E1` / globe overview |
| `S4-E6` | `S4-III` | `mt_9EoS35vaYB` | Ocean Animal Adaptations | Ocean Life | `mt_m31_gPS8F1` (*What Ocean Animals Need*), `mt_ytUG3yjCYt` (*Ocean Animal Variety*) | `S4-E1`, `S4-E4` / card summary |
| `S4-E6` | `S4-III` / `S4-VI` | `mt_Te-ulgYMUd` | Ocean Animal Migrations | Ocean Life | `mt_8QOeG3CuKc` (*The Five Oceans*), `mt_9EoS35vaYB` (*Ocean Animal Adaptations*) | Same encounter (`S4-E6`) |

## 4. Upstream study, architecture, privacy boundaries, and verification contract

- **Upstream study (`AGENTS.md:78–86`, refreshed against repo pins):**
  - `kentlangley/Jane` `LESSONS.md` studied at [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) (adapted: discrete teach → explicit contrast → optional non-destructive worked demonstration → different-use transfer; rejected: mastery gates, timers, XP/grades, and learner export machinery; zero upstream code or lesson text copied).
  - `withmarbleapp/os-taxonomy` checked at [`d0e68328407b5c60a45f1e40bc0ef3a4e601284e`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) (`S4` adds 0 topics in `d0e6832` supplement) and pinned locally at `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Pure core separation (`620 §3`):** Each slice places pure transition/sorting/web-propagation logic in a DOM-free, Phaser-free ESM `*-core.mjs` module driven by single-source content JSON under `dist/world/content/`.
- **Strict privacy & read-only story boundary:** Zero persistent mastery flags, quiz scores, attempt counts, or child free text enter `farm.progress` or exported farm copies. Spec 681 `story` inspection is **read-only**; `S4` slices own only non-scored `worldMarks.*` tokens under their slice contracts and never write `acts.*.offers`.
- **Verification required for every future build PR implementing `S4-E2`–`S4-E6`:**
  1. Pure unit suite testing positive/negative sorting & directed-edge rules, demo non-mutation (player selections preserved byte-identically before and after demos), read-only `round.story` non-mutation (verifying S4 actions never alter `acts.III`/`IV`/`VI` `canEnd` or `offers`), both pre-Act-VI (Dot) and Act VI (Hollis) paths in `S4-E6`, `worldMarks` survival, and `scanCopySource` (0 review candidates).
  2. Chromium Playwright walkthrough at 320 / 390 / 820 px verifying touch targets (>= 44 × 44 CSS px), focus restoration, reduced motion, offline reload verifying the saved `worldMarks.*` return reaction (`666 §2`), and `I3:25–32` factual/review sign-off receipts logged under `docs/reviews/`.
  3. `node scripts/build-world-offline.mjs --check`, `node scripts/build-learning-atlas.mjs --check`, `node scripts/check-child-copy.mjs`, and full `node scripts/run-checks.mjs`.
- **Owner open decisions before implementing `S4-E2`–`S4-E6`:**
  1. **Single shared globe carrier vs stop-local mounts:** Share one globe overlay helper across `ferry`, `cafe`, `woods`, and `saules` (`recommended`), or mount independent world-map widgets per stop?
  2. **Cultural source review scope (`I3:32`):** Ship initial `S4-E2` / `S4-E3` slices strictly on habitat layers and polar ecology, holding all living-community cultural cards (`Yanomami`, `Baka`, `Inuit`, `Sámi`) until owner-approved specialist/community review (`recommended`)?
