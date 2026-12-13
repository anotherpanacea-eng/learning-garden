# Investigation I1 · Five Strands Across Six Acts (Gemini 4 Neon)

- **Order ID:** `INVESTIGATE-I1-five-strands-neon`
- **Task type:** `INVESTIGATE` (Tier A-deep, [spec 667](../../../docs/specs/667-task-factory.md) §6)
- **Author seat:** Gemini 4 Neon (High) — independent attempt for side-by-side comparison under spec 667 §4
- **Pinned inputs read:**
  - Repo `origin/main` at `7a52511f` (2026-12-13)
  - [Spec 666](../../../docs/specs/666-learning-in-the-world.md), [Spec 667](../../../docs/specs/667-task-factory.md), [Spec 668](../../../docs/specs/668-the-coven-tower.md), [Spec 610](../../../docs/specs/610-world-on-an-engine.md), [Spec 627](../../../docs/specs/627-six-act-story-in-the-world.md), [Spec 120](../../../docs/specs/120-keeper-of-the-ways.md), [Spec 49](../../../docs/specs/49-six-act-curriculum.md)
  - [Six-act strands](../../../docs/six-act-strands.md), [`dist/world/content/valley.json`](../../../dist/world/content/valley.json), [`factory/packs.json`](../../../factory/packs.json)
  - Pinned Marble taxonomy at `96a7933754af672e1bfdbf7ecb05c325860c6e0d` (`curriculum/marble/topics.json`: 1,590 topics; `curriculum/marble/dependencies.json`: 3,221 edges; `curriculum/six-act-topic-plan.csv`; `curriculum/topic-coverage.csv`)
  - Upstream Marble `teaching-research.json` (local cache of `d0e68328407b5c60a45f1e40bc0ef3a4e601284e`, 1,790 records; 263 matched / 7 unmatched across the 270 five-strand topics)
  - Jane `LESSONS.md` studied via spec 666 §7 (`c29aa5a`); no code or lesson prose incorporated
- **Status:** Investigation memo and slice list only. Changes no game code, adds no saved state, deploys nothing, and makes no coverage or mastery claim. Every slice listed here still needs its own reviewed spec, Fleet custody and cross-vendor review before build.

---

## 1. Executive recommendation: five spine toys, not twenty-five benches

Spec 666 §4 gave the five homeless strands — **S4** (Biomes & Ocean Connections), **S8** (Deep Time, Fossils, Earth & Space), **H2** (Historical Worlds & Encounters), **C1** (Computing, Algorithms & AI Literacy), and **L2** (Learning Practices) — first places in Willowbank, anchored in stops and props the world already built. The danger in extending those five homes across Acts II to VI is recreating the Library's 125 single-visit benches inside `/world/`, where each new topic spawns a new room that the town forgets after sleep.

**Recommendation:** Grow each strand across Acts II to VI by **layering new cards, tools, and modes onto a small set of recurring "spine toys" and world places already in `valley.json`**, paired with cross-act reactions that remember what the explorer made or shared. Across all five strands, **26 encounters (5–6 per strand)** run on **six existing world surfaces** plus one shared cross-world Guide micro-loop:

| Strand | Recurring spine toy(s) | `valley.json` stops (and sublocations) | Core mechanic that deepens across Acts II–VI |
| --- | --- | --- | --- |
| **S4** | **Star-Whale Expedition Lens & Farm Postcard Frame** (from [656](../../../docs/specs/656-a-whale-over-willowbank.md), [662](../../../docs/specs/662-the-whales-hat.md)) + **Market Supply Tag** | `farm` (postcard wall), `ferry` (shoreline), `cafe` (market/square), `vadoalto` (trade crates) | Sort habitat needs → add ocean depth/forest layers & food-web arrows → trace food/water/current cycles & real supply chains → perturb webs & test ocean-climate links → weigh stakeholder trade-offs |
| **S8** | **Storm-Cut Bank & Library Shelf** (from [649](../../../docs/specs/649-a-hum-from-the-island.md), [652](../../../docs/specs/652-what-washed-up.md)) + **Wick's Lantern & Coven Roof Scope** (from [646](../../../docs/specs/646-wicks-shadow-theatre.md), [668](../../../docs/specs/668-the-coven-tower.md)) | `ferry` (island bank), `cafe` (Library shelf), `woods` / `farm` (Wick's night walk), `ribbon` (Coven Tower roof) | *Deep time:* trace-vs-body specimen → strata layer order → trackway/coprolite/ancient-habitat inference → branching cladogram & feather tree → multi-proxy lab & extinction boundary / half-life. *Sky:* shadow & day/night lamp → orbit/phases/tilt → scaled solar system & light-bucket scope → apparent-vs-actual star brightness & nested scale → exoplanet transit dip / orbital slingshot |
| **H2** | **Lucie's Archive Glass & Drawer** (from [628](../../../docs/specs/628-lucies-bookstall.md), [654](../../../docs/specs/654-one-for-the-cat.md), [655](../../../docs/specs/655-two-at-their-windows.md)) + **Gazette / Desk Dossier** | `paris` (Lucie's bookstall), `cafe` (Library / Gazette), `mill` (waterworks comparison), `vadoalto` / `saules` (correspondence) | Two-visit history rotation (Jane design reference): myth vs. real artefact → everyday life & river engineering → trade, civic voice & architecture across Egypt/Greece/Rome/Medieval → missing voices, inclusion & competing accounts → archaeology ethics & connected medieval worlds beyond Europe |
| **C1** | **Bobbin's Clockwork Window** (from [642](../../../docs/specs/642-the-clockwork-window.md)) + **Léon's Bell Boat** ([626](../../../docs/specs/626-leons-bell-boat.md)) + **Borrowed Parcel Sorter** (from [243](../../../docs/specs/243-borrowed-sorter.md) at Dot's Post Office) + **Trundle Cart** ([123](../../../docs/specs/123-clockwork-mill.md)) | `cafe` (Toy Shop, Post Office, Gazette), `saules` (quay), `mill` (sack floor) | Literal step cards → rule-vs-sensor & structured data cards → train-vs-held-out classification (Borrowed Sorter) → recommendation bubbles, synthetic-media checks & bias audits → rule-and-safeguard charter for town tools |
| **L2** | **Guide's Sketchbook & Rehearsal Strip** (from [666](../../../docs/specs/666-learning-in-the-world.md), [670](../../../docs/specs/670-the-first-show.md)) + **Bramble's Games Table** ([121](../../../docs/specs/121-games-table.md)) | `cafe` (Story Loft, Library Keeper's Pages), `ribbon` (Bramble's gate), `farm` / everywhere (Guide familiar) | Always-on Guide micro-loop (Test 3 models asking/checking without scoring) + 5 craft-object encounters: Show Plan Strip → Strategy Swap Card → Mistake-Trace & Transfer Passport → Solid/Shaky/Not-Yet Project Map → Pass the Sketchbook to the New Apprentice |

### Architectural options considered

1. **Option A · Standalone new rooms per strand per act (rejected).** Building a Marine Station, Planetarium, Museum Wing, Robotics Lab, and Study Hall would create 20+ new single-purpose rooms, inflate art and save maintenance, and repeat the Library's "visit once, never return" pattern.
2. **Option B · Theme-only cameos inside existing math/English chapters (rejected).** Mentioning penguins in a counting round or pyramids in a reading passage violates [spec 49](../../../docs/specs/49-six-act-curriculum.md) §1 and [six-act-strands](../../../docs/six-act-strands.md) ("Knowledge, practice and human observation"): substantive science, history, computing, and metacognitive content must teach its own concepts, misconceptions, and contrasts directly.
3. **Option C · Layered spine toys on existing stops + shared cross-act reactions (recommended).** Each strand owns 1–2 recurring tactile surfaces already rooted in `valley.json`, unlocks new *cards/tools* (never locking stops) as acts unfold, and carries one lasting mark plus at least one cross-chapter reaction per act.

---

## 2. Grounding audit: the 270 pinned topics, 7 unmatched records, and 6 external hard prerequisites

### 2.1 Baseline counts (verified against `96a7933` and `d0e6832`)

| Strand | Domains owned | Pinned topics | Currently mapped in `topic-coverage.csv` | Matched in `teaching-research.json` (`d0e6832`) | Unmatched | Internal hard edges | External hard edges |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **S4** | Ocean Life (27), Polar Regions (25), Rainforests (25) | 77 | 0 | 75 | **2** | 83 | 0 |
| **S8** | Dinosaurs & Paleontology (29), Space Exploration (26), Space Systems & Earth's History (16) | 71 | 1 (`mt_1VSFoM44JU`, explanation only) | 66 | **5** | 69 | **6** |
| **H2** | Ancient Egypt (29), Ancient Greece & Rome (29), Medieval Times (25) | 83 | 0 | 83 | 0 | 94 | 0 |
| **C1** | Artificial Intelligence (21) | 21 | 1 (`mt__p5n8z5soJ`, scoped practice) | 21 | 0 | 25 | 0 |
| **L2** | Learning to Learn (18) | 18 | 0 | 18 | 0 | 18 | 0 |
| **Total** | **11 domains** | **270** | **2** | **263** | **7** | **289** | **6** |

### 2.2 Investigation of the 7 unmatched topics (explicit brief requirement)

Cross-checking all 1,790 records in `teaching-research.json` (`d0e6832`, including all 321 upstream records whose IDs are absent from the `96a7933` pin) shows that **none of the 7 unmatched topics was simply renamed to a new unpinned ID**. Instead, all 7 appear to be upstream consolidations or retirements of near-duplicate topics. However, **four of the seven sit on active hard-prerequisite chains inside the pinned `96a7933` graph**, and one carries a **misleading title** (`mt_K0mZxY2AM8`). Slice authors must keep the pinned IDs unchanged until a formal `REPIN` decision, and resolve each gap as follows:

| Pinned ID | Strand · Domain | Pinned name | Pinned description (paraphrased) | Hard prereqs | Pinned topics that hard-depend on it | Finding & recommended resolution |
| --- | --- | --- | --- | --- | --- | --- |
| `mt_cMmG8VLbAp` | S4 · Polar Regions | Earth's Frozen Water | Cryosphere (ice sheets, glaciers, sea ice, permafrost); ~69% of fresh water in ice sheets; >65 m sea-level potential; water-cycle link | `mt_5_kErPeeNu` (S4) | None (leaf) | Conceptually folded upstream into `mt_5_kErPeeNu` (*Glaciers & Ice Sheets*) and `mt_Fqna9qHffr` (*Climate Change at the Poles*). Borrow their research misconceptions (floating sea ice vs. land ice sea-level rise) when authoring S4-IV. |
| `mt_ntxlccnYzB` | S4 · Rainforests | Inside a Rainforest | Sensory conditions: humid heat, dark forest floor under dense canopy, loud animal/insect calls, dripping condensation | `mt_FZ_ixwU1p1` (S4) | None (leaf) | Conceptually covered by `mt_FZ_ixwU1p1` (*What Is a Rainforest?*), `mt_-0cjwyYhce` (*Rainforest Layers*), and `mt_ZWTk6eP1qF` (*Rainforest Water Cycle*). Use their research records; safe to pair inline with `mt_-0cjwyYhce`. |
| `mt_6Z42wJaKYG` | S8 · Dinosaurs & Paleontology | Fossils as Evidence | Analyse fossil data as evidence of past organisms and environments | `mt_mwirOvigWD` (**S7**) | **`mt_gTDqxYkLs9`** (*Life Changed Over Time*) | **Hard-prereq bottleneck.** Overlaps `mt_fKwgN61ttR` (*Fossils Reveal Ancient Environments*) and `mt_bKlnc7dyVK` (*Fossils & Palaeontologists*), both of which have full research records. Pair `mt_6Z42wJaKYG` with `mt_fKwgN61ttR` in Encounter S8.2/S8.3 after clearing S7 `mt_mwirOvigWD`. |
| `mt_TlGhXAqC4p` | S8 · Space Exploration | Scale of the Solar System | Scale models/diagrams showing interplanetary distances vastly exceed planet diameters | `mt_AVk2EmSULC` (S8) | None (leaf) | Overlaps `mt_33RrpbceZE` (*The solar system (age 11+)*) and `mt_aulwq39aj8` (*The Vast Scale of Space*), whose research records highlight the "evenly spaced textbook diagram" misconception. Use those records in S8.4. |
| `mt_K0mZxY2AM8` | S8 · Space Systems & Earth's History | Why seasons change | **Misleading title:** pinned description is observing *daylight duration* across the year (longer summer days, shorter winter days), not axial tilt | None (root) | **`mt_fk33IEGP-T`** (*Sun, Moon, and stars*), **`mt_q15w--Fb5H`** (*Earth's rotation and day/night*) | **Hard-prereq bottleneck + misleading title.** Do not confuse with `mt_lFiDFPkVmH` (*Why We Have Seasons*, axial tilt). Teach daylight-length observation in Act II (S8.2b), cross-referencing research from `mt_go5i87u2b9` (S7 *Seasonal changes*) and `mt_3duNkf6Qmr` (S4 *Midnight Sun & Polar Night*). |
| `mt_ZJu8s-Q1xa` | S8 · Space Systems & Earth's History | Rapid earth changes | Use sources to distinguish fast Earth events (quakes, eruptions) from slow ones (erosion, mountain building) | `mt_m6UaSmrQVG` (**S7**) | **`mt_cpDpjJaE5u`** (S7), **`mt_GheLsWvrJ4`** (S8 *How fossils form*) | **Hard-prereq bottleneck.** Near-duplicate of `mt_adpdEaKEBC` (S7 *Fast & Slow Earth Changes*, which *does* have a research record). Teach together with S7's erosion/fast-vs-slow bridge before S8 strata work. |
| `mt_ZhKuYCbXz1` | S8 · Space Systems & Earth's History | Star Brightness & Distance | Argue that the Sun's apparent brightness comes from closeness, not superior luminosity | `mt_5l7iGkf1Tp` (S8) | **`mt_v9uYnIY5-B`** (*Galaxies and the universe*) | **Hard-prereq bottleneck.** Near-duplicate of `mt_ae-cHHFR76` (*Why the Sun Looks Brightest*, which has full research: torch-close vs. distant-floodlight model). Pair both IDs in S8.4 so `mt_v9uYnIY5-B` is cleanly unlocked. |

### 2.3 External hard-prerequisite bridges (all 6 edges belong to S8)

Only **S8** has hard prerequisites leaving its own strand in `dependencies.json` (6 edges pointing to 5 distinct topics, **all 5 currently `not yet mapped`** in `curriculum/topic-coverage.csv`). Note also a naming hazard in the pin: three distinct IDs share the name "How fossils form" (`mt_mwirOvigWD` in S7, `mt_iycQEai3dK` in S8 Dinosaurs, and `mt_GheLsWvrJ4` in S8 Space Systems — the third actually covers *rock-formation and strata patterns*).

| S8 target | External hard prerequisite | Prerequisite strand & status | Required bridge before or inline with the S8 slice |
| --- | --- | --- | --- |
| `mt_6Z42wJaKYG` (*Fossils as Evidence*) | `mt_mwirOvigWD` (*How fossils form*) | S7 · unmapped | **Bridge S7-A (Brook & Island Bank):** Teach burial-in-sediment → mineral replacement → rock (contrast with decay/scavenging) inside S8.1b / Act II bank slice, before reading fossils as ancient-habitat evidence. |
| `mt_GheLsWvrJ4` (*How fossils form* — strata) | `mt_bqL8DD1SbV` (*Types of rocks*) & `mt_mwirOvigWD` (*How fossils form*) | S7 · unmapped | **Bridge S7-A:** Add sedimentary vs. volcanic/metamorphic stone sorting at the mill/ford bank (showing why fossils form in sedimentary layers, not molten lava). |
| `mt_ZJu8s-Q1xa` (*Rapid earth changes*) | `mt_m6UaSmrQVG` (*Preventing Erosion*) | S7 · unmapped | **Bridge S7-B (Old Marsh / Low Fields):** Reuse the Act II/III marsh & brook bank (water wearing soil vs. roots/reeds holding it) to ground erosion before contrasting fast quakes/floods with slow erosion/uplift. |
| `mt_gTDqxYkLs9` (*Life Changed Over Time*) | `mt_lWqmKn5Jvr` (*Evolution vocabulary*) | S2 · unmapped | **Bridge S2-A (Living Garden / Library Shelf):** Inline glossary cards in Act IV's fossil/feather shelf distinguishing *trait*, *variation*, *fossil record*, and *ancestor* (never assuming prior S2 coverage). |
| `mt_oLjz18CxDg` (*Universal Gravitation*) | `mt_sUVeVXzRuq` (*Mass vs Weight*) | S6 · unmapped | **Bridge S6-A (Lift Yard / Mill Scales):** Inline pan-balance vs. spring-scale comparison (same object, same matter, different gravitational pull on Moon/Mars) inside Act VI's optional orbital expedition. |

---

## 3. Strand progressions across Acts II to VI

Every progression begins from **Spec 666 §4's Act I/II anchor** and maps 5–6 encounters across Acts II–VI. Places use exact `valley.json` stop IDs (`farm`, `woods`, `cafe`, `mill`, `ribbon`, `ferry`, `marsh`, `vadoalto`, `saules`, `paris`) with sublocations in parentheses. No encounter adds a lock, score, timer, mastery gate, or child identifier.

---

### Strand S4 · Biomes and Ocean Connections

- **Spec 666 §4 anchor (S4-I):** The star-whale ([656](../../../docs/specs/656-a-whale-over-willowbank.md), [662](../../../docs/specs/662-the-whales-hat.md)) is homesick; the explorer sorts pictured animals and needs across open ocean, polar ice, and rainforest canopy, hanging a postcard on the `farm` wall. Entry roots: `mt_oAg79ju344`, `mt_m31_gPS8F1`, `mt_mRCPP_Ab2W`, `mt_l6OpmOKMuT`, `mt_FZ_ixwU1p1`, `mt_4uPnLieBPN`.
- **Recurring spine toy:** **The Star-Whale's Postcard Frame & Expedition Lens** (opened from the wand or the `farm` wall postcard board, plus the `vadoalto` / `cafe` market crate tag). Each act adds one lens mode to the same frame (layer cross-section, energy-arrow web, water/current loop, trade-off pins) rather than a new room.
- **Packs folded:** `pack-143` (Letters from the Coast), `pack-144` (Ways of the Birds), `pack-152` (Up Through the Canopy), `pack-153` (The Cold Shelf), `pack-171` (Down to the Deep), `pack-227` (Ice World), `pack-228` (Water and Air), `pack-229` (Under the Canopy), `pack-231` (Animal Lives).
- **Guardrail (`S4-VI` / Brief I3 handoff):** Indigenous Arctic (Inuit, Sámi) and rainforest (Yanomami) peoples are portrayed as living contemporary communities with deep empirical ecological knowledge — never past-tense relics or generic cartoons.

#### S4.1 · Act II: Three Layers, Two Poles (S4-II)
- **Act / Story beat:** Act II, alongside Dot's Garden Book and the Weekly Market — the whale brings back three tall "strip postcards" (ocean depth zones, rainforest canopy-to-floor, and North vs. South Pole) for the town's summer noticeboard.
- **Place & cast:** `farm` (postcard wall) & `cafe` (market noticeboard); Star-Whale, Dot, Orchard Keeper.
- **Topics (candidates):** `mt_aO018DkCun` (Arctic vs Antarctic), `mt_O9dH94NFae` (Polar Bears), `mt_CK2orHetl3` (Penguins), `mt_sQpIV0-qY7` (Ocean Depth Zones), `mt_-0cjwyYhce` (Rainforest Layers), `mt_ntxlccnYzB` (Inside a Rainforest — unmatched, paired with `mt_-0cjwyYhce`), `mt_9EoS35vaYB` (Ocean Animal Adaptations), `mt_kDKo4lxRKi` (Cold-Weather Adaptations), `mt_Wx5m6mwkpj` (Rainforest Plant Adaptations).
- **Hard prerequisites (verified):** `mt_4uPnLieBPN`, `mt_oAg79ju344`, `mt_ytUG3yjCYt`, `mt_m31_gPS8F1`, `mt_FZ_ixwU1p1` (S4-I roots), plus `mt_7OJjLOl0fz` (*Polar Animals*, prereq for `mt_kDKo4lxRKi`) and `mt_x5ZrQMAZ5v` (*Rainforest Plants*, prereq for `mt_Wx5m6mwkpj`) supplied inline on the whale's first-visit picture strip alongside `mt_ytUG3yjCYt`.
- **Paraphrased misconception pratfalls:** Dropping a polar bear beside a penguin makes the two animals stare across a split globe and wave from opposite ends ("different poles!"). Placing a sun-loving orchid in soil on the dark forest floor makes its petals droop until lifted to a sunlit canopy branch (epiphytes perch for light, not as parasites).
- **Five tests:**
```text
Five tests:
1 need: Dot wants to pin three accurate travel posters beside the market stall so Willowbank neighbours stop mixing up polar bears with penguins and deep-sea fish with sunlit reefs.
2 handle: Slide a light-depth bar down the ocean and rainforest vertical cross-sections, place animals/plants into their real layer or pole, and match one survival feature to its environmental challenge.
3 demonstration: Dot places one penguin on the Antarctic continent card (not Arctic sea ice) and tests one drip-tip leaf under rain, leaving the explorer's own poster placements untouched.
4 different use: The same feature-to-condition lens returns at Dot's Garden Book (`cafe` / `woods`) comparing Willowbank's own shade/wet plants with temperate rainforests (`mt_hbDflQfW-U`) in S4.2.
5 lasts: mark three pinned biome strip postcards on the `farm` wall | reaction Orchard Keeper comments on the canopy drip-tip poster at the next market visit and asks where market spices/cacao grow (leading into S4.2).
```

#### S4.2 · Act III: From Canopy & Coast to the Floating Market (S4-II / S4-III)
- **Act / Story beat:** Act III, Floating Market & Seed Exchange (`vadoalto` / `cafe`) — crates from beyond the Pyrenees hold cacao, rubber-sap boots, and coastal salt; Hollis's coast retirement connects the brook to the sea (`pack-143`, `pack-229`).
- **Place & cast:** `vadoalto` (floating market crates) & `ferry` (rock-pool / coast postcard); Nuria, Pip, Star-Whale.
- **Topics (candidates):** `mt_s08-QxASd2` (Everyday Foods from Rainforests), `mt_xE_b3JiDZU` (Rainforest Products in Daily Life), `mt_4bJiGiMPmy` (Coasts & Beaches), `mt_w2u9bXP9n7` (Rock Pool Habitats), `mt_kCSy3Lsgme` (Tides, Waves & Currents), `mt_OnV_DTp5i8` (Ocean Food Webs), `mt_1LFVPjdGg-` (Rainforest Food Webs), `mt_7nduoLvoB1` (Polar Food Chains), `mt_rqalOvjkj3` (Inuit & Sami Peoples), `mt_m43jiOAOCt` (Indigenous Ecological Knowledge).
- **Hard prerequisites:** `mt_FZ_ixwU1p1`, `mt_oAg79ju344`, `mt_l6OpmOKMuT`, `mt_x5ZrQMAZ5v`, `mt_xVW5U41tbp`, `mt_7OJjLOl0fz`, `mt_z9jn9HogfE`, `mt_2zJ1NrGgYm` (all internal S4; supply `mt_x5ZrQMAZ5v`/`mt_xVW5U41tbp`/`mt_2zJ1NrGgYm` as inspectable card fronts on the postcard rack; defer `mt_2OSTHTWDpa` deforestation scale until S4.4 by using `mt_s08-QxASd2` first and saving global supply-chain impact for Act IV/V).
- **Paraphrased misconception pratfalls:** Pointing a food-web arrow from shark to little fish makes the energy sparkle bounce backward ("energy flows *to* the eater!"). Tracing chocolate straight to "shop" pops the lid off a crate revealing a cacao pod on a tree trunk. Confusing wind waves with Moon-pulled tides bobbles a cork in place while the tide-line waits for the Moon slider.
- **Five tests:**
```text
Five tests:
1 need: Nuria's river barge brings unfamiliar market goods and a coast letter from Hollis; Pip wants to trace where cacao, rubber, and tide-pool shells actually begin before writing back.
2 handle: Chain origin cards from forest tree or tide pool to market stall, flip food-web energy arrows ("energy flows to") across ocean/rainforest/polar cards, and slide the Moon vs. wind dials on a rock-pool cutaway.
3 demonstration: Nuria traces one cacao pod from trunk to stall and snaps one phytoplankton-to-krill arrow on a separate sample mat, leaving the explorer's chain and arrows untouched.
4 different use: The same directional energy-flow and water-loop diagram reappears at `marsh` (S3 wetland food web and Act IV's Sponge question) and in S4.3's ocean-climate conveyor.
5 lasts: mark origin tags hanging on the `vadoalto` market crates and a coast tide-gauge card on the `farm` wall | reaction Pip reads the tide-pool postcard aloud at the next visit and uses its land-to-sea runoff clue when Act IV asks where river water goes.
```

#### S4.3 · Act IV: The Global Water Engine & Disturbed Webs (S4-IV)
- **Act / Story beat:** Act IV, *The Town Has Two Stories* — while Willowbank debates whether draining the Sponge changed its own brook, the Star-Whale shows how faraway oceans, ice sheets, and rainforests act as Earth's water and heat engine, and how removing one piece cascades (`pack-152`, `pack-153`, `pack-227`, `pack-228`).
- **Place & cast:** `marsh` (waterline comparison) & `farm` (Star-Whale sky/postcard frame); Star-Whale, Dot, Guide, Bramble.
- **Topics (candidates):** `mt_ZWTk6eP1qF` (Rainforest Water Cycle), `mt_JcfP1hWKa_` (Nutrient Cycling in Thin Soil), `mt_scbDHJZZHK` (Ice & States of Matter), `mt_5_kErPeeNu` (Glaciers & Ice Sheets), `mt_cMmG8VLbAp` (Earth's Frozen Water — unmatched, supported via `mt_5_kErPeeNu`), `mt_KRNU0IOKfO` (Oceans & Climate), `mt_g1qgxmlJQ2` (Polar Oceans and World Climate), `mt_w4OYcWJs6H` (Ocean Ecosystems), `mt_J6uccv2Bo4` (Ocean Pollution & Harm), `mt_NPTjGJIyb3` (Predator Loss and Ecosystem Effects).
- **Hard prerequisites:** `mt_v6CBCMuvz1`, `mt_SrmHaJXKrX`, `mt_kCSy3Lsgme`, `mt_OnV_DTp5i8`, `mt_sQpIV0-qY7`, `mt_1LFVPjdGg-` (all internal S4; introduce `mt_v6CBCMuvz1` temperature/rainfall dials and `mt_SrmHaJXKrX` floating-ice cup inline before the conveyor/glacier toggle).
- **Paraphrased misconception pratfalls:** Melting floating sea ice in the cup barely nudges the waterline while melting land-based glacier ice visibly raises it (countering the floating-ice sea-level misconception). Removing sea otters in the kelp web triggers an urchin boom that strips the kelp — visually showing a two-step cascade. Clearing a rainforest plot to farm yields one lush season, then thins out because nutrients lived in the trees, not deep soil.
- **Five tests:**
```text
Five tests:
1 need: During Act IV's flood debate, Bramble asks whether changing land or water in one place really ripples further away; the Guide invites the whale to show three real systems where one change triggers a chain.
2 handle: Toggle sea-ice vs. land-glacier melt in a waterline tank, adjust cold/salty density sinks on the ocean conveyor, clear trees on a transpiration-cloud loop, and pause one predator node (sea otter) in a kelp web.
3 demonstration: The Guide runs one small comparison (melting a floating ice cube vs. ice on a stone block) on a side tray without changing the explorer's active web or conveyor dials.
4 different use: The explorer brings the "land-runoff and indirect ripple" pattern directly to the Act IV town meeting (`marsh` / `cafe` Library Gazette) to compare Wall, Sponge, and Some of Each — keeping model effects labelled as model effects.
5 lasts: mark a "Ripples & Loops" foldout sheet pinned inside the `farm` postcard frame | reaction Bramble cites the explorer's kelp-or-glacier demonstration at the next visit and distinguishes a toy model from Willowbank's real brook.
```

#### S4.4 · Act V: Deep-Sea & Polar Expeditions — How Do We Know? (S4-V)
- **Act / Story beat:** Act V, *A Question of Your Own* — an authored expedition path on the blank Keeper's Pages: investigating places too deep, dark, or cold for ordinary eyes, and weighing competing explanations (`pack-171`, `pack-227`, `pack-231`).
- **Place & cast:** `ferry` (dock & Star-Whale dive) & `cafe` (Library / Keeper's Desk); Star-Whale, Librarian, Guide.
- **Topics (candidates):** `mt_yxL1v4LuqR` (The Ocean Floor), `mt_dRCnJEIwk4` (Deep-Sea Creatures), `mt_6Wx--Du8j3` (Deep-Sea Life Without Sunlight), `mt_1m5ItPiwUK` (Exploring the Ocean), `mt_kKxbPHi5Db` (Deep-Ocean Exploration Technology), `mt_Mp_CpVK6e-` (Ocean Currents and Global Heat), `mt_EXO1bJ3G_v` (Coral Bleaching & Acidification), `mt_Fqna9qHffr` (Climate Change at the Poles), `mt_I_c57p0aGN` (Polar Exploration Then & Now).
- **Hard prerequisites:** `mt_oAg79ju344`, `mt_9EoS35vaYB`, `mt_sQpIV0-qY7`, `mt_KRNU0IOKfO`, `mt_w4OYcWJs6H`, `mt_NPTjGJIyb3`, `mt_5_kErPeeNu`, `mt_g1qgxmlJQ2`, `mt_islVn_P28Z` (all internal S4; introduce `mt_22XbXTRq50`/`mt_islVn_P28Z` as short archive cards on the expedition tray before comparing Heroic Age vs. modern polar research).
- **Paraphrased misconception pratfalls:** Trying to send a radio ping to a deep ROV fizzles in seawater until the explorer switches to acoustic sonar. Dragging sunlight down to a hydrothermal vent hits zero light, revealing bacteria using chemical energy (not heat alone!) to feed tube worms. Labelling bleached coral "dead" pops up a warm-vs-cooled reef toggle showing live polyps recovering if algae return in time, separate from CO2 acidification thinning skeletons.
- **Five tests:**
```text
Five tests:
1 need: The Librarian opens a blank Keeper's Page for an expedition question ("What lives where sunlight never reaches, and how do we tell mapped from seen?"); the whale offers to carry an instrument sled.
2 handle: Pick tools (sonar swath, ROV camera, ice core, polyp cutaway) for a stated deep-sea or polar question, compare photosynthesis vs. chemosynthesis inputs, and separate thermal bleaching from chemical acidification on a coral panel.
3 demonstration: The Librarian tests one tool mismatch (using a broad sonar ping to look for a tiny tube worm — "mapped shape, not seen creature!") on a practice log, leaving the explorer's expedition page untouched.
4 different use: The "indirect instrument + stated limit" habit returns in S8.5 (detecting exoplanets via light dips instead of direct photographs) and in Act V's project revision (L2.4).
5 lasts: mark an expedition postcard + stated limit bound into the `farm` frame and Keeper's Pages | reaction Next visit, the Star-Whale wears a tiny brass dive-lamp charm beside its borrowed hat and asks which unseen place to map next.
```

#### S4.5 · Act VI: Shared Waters, Shared Futures (S4-VI)
- **Act / Story beat:** Act VI, *The Opening of the Ways* — Hollis returns from the coast; Willowbank, Vadoalto, and Les Saules plan a lasting exchange, and the whale brings three real-world conservation trade-off dossiers (Antarctic Treaty, Southern Ocean MPA, Amazon/indigenous land stewardship) echoing Willowbank's own non-moralised Act IV decision (`pack-153`, `pack-229`, `pack-144`).
- **Place & cast:** `ferry` (coast reunion with Hollis) & `cafe` (Library / Town table); Hollis, Star-Whale, Nuria, Léon.
- **Topics (candidates):** `mt_Te-ulgYMUd` (Ocean Animal Migrations), `mt_50SdpkNH49` (Protecting the Ocean), `mt_itldWmVItr` (Antarctic Treaty & Research), `mt_7QeiS95TRC` (Polar Conservation & Future), `mt_2OSTHTWDpa` (Deforestation Causes & Scale), `mt_HJd-8EEC6N` (Rainforests & Global Climate), `mt_kON8bYEHYl` (Rainforest Conservation), `mt_ZM7u9m-gS4` (Rainforest Futures & Trade-Offs).
- **Hard prerequisites:** `mt_8QOeG3CuKc`, `mt_9EoS35vaYB`, `mt_J6uccv2Bo4`, `mt_z9jn9HogfE`, `mt_Fqna9qHffr`, `mt_pPGaf8bR8r`, `mt_ZWTk6eP1qF` (all internal S4; supply `mt_8QOeG3CuKc` connected-ocean globe and `mt_pPGaf8bR8r` 6%-land / >50%-species bars inline as dossier reference cards).
- **Paraphrased misconception pratfalls:** Banning every activity on the trade-off board triggers a livelihood warning from local smallholders and fishers ("sustainable use ≠ zero use; multiple stakeholders hold legitimate needs"). Marking an area "protected on paper" without enforcement lets clearing continue until governance/indigenous land-rights cards are paired with it.
- **Five tests:**
```text
Five tests:
1 need: Hollis brings coast migration charts and asks the town to help draft an open-ways charter comparing how real communities balance use, rights, and habitat across oceans, poles, and rainforests.
2 handle: Place stakeholder cards (scientist, indigenous leader, fisher/smallholder, treaty inspector) onto a trade-off board, compare catch-vs-replacement rates on a marine refuge model, and pair an annual whale migration map with seasonal feeding/breeding grounds.
3 demonstration: Hollis weighs one Antarctic Treaty card ("bans mining, allows inspected science") on a sample balance without moving the explorer's chosen charter cards.
4 different use: Connects directly to Act VI's Valley Exchange Plan (`vadoalto`–`cafe`–`saules`) and L1 sustainable exchange — no official "winner", every plan names a real cost and safeguard.
5 lasts: mark a coast migration chart hung in the `cafe` Library beside the `farm` postcard wall | reaction Hollis references the explorer's named trade-off when greeting the new apprentice at the finale.
```

---

### Strand S8 · Deep Time, Fossils, Earth and Space

- **Spec 666 §4 anchor (S8-I):** Two anchors already built in the valley:
  1. *Deep time:* At the `ferry` island bank ([649](../../../docs/specs/649-a-hum-from-the-island.md), [652](../../../docs/specs/652-what-washed-up.md)), the explorer compares a storm-washed find against Ember's shed scale and a real fossil (`mt_dpM1l5IOk6`, `mt_bKlnc7dyVK`), putting the labelled find on the `cafe` Library shelf.
  2. *Sky:* On Wick's night walks ([639](../../../docs/specs/639-follow-the-moth.md)) and shadow theatre ([646](../../../docs/specs/646-wicks-shadow-theatre.md)), moving a lantern moves a shadow (`mt_PiWZA8Z0ZJ`, `mt_EHuU1ZeUFA`).
- **Recurring spine toys:** (A) **The Storm-Cut Bank & Library Fossil Shelf** (`ferry` island bank + `cafe` Library shelf + `mill` ford bank), and (B) **Wick's Lantern & Coven Tower Roof Scope** (`woods`/`farm` night path + `ribbon` Coven Tower roof from [668](../../../docs/specs/668-the-coven-tower.md)).
- **Packs folded:** `pack-133` (Long Line), `pack-139` (How the Mountains Got Here), `pack-141` (Sky-Watching Night), `pack-142` (Footprints by the Ford), `pack-164` (Rockets & Rovers), `pack-172` (Beyond the Planets), `pack-173` (Stones that Remember), `pack-177` (Orrery Room), `pack-233` (Deep Time and Genes), `pack-236` (Light, Stars and Signals), `kind-116` (Field Guide Almanac).
- **Scale & fiction guardrails:** Dragons stay explicitly labelled *fiction* beside real extinct dinosaurs (spec 120 §11). Historical, geological, and astronomical timescales never share one undifferentiated ruler ([six-act-strands](../../../docs/six-act-strands.md)).

#### S8.1 · Act II: Layers in the Storm Bank & How Fossils Form (S8-II · Deep Time + Bridge S7-A)
- **Act / Story beat:** Act II, after the storm cut the island bank and the mill ford — before reading fossils as ancient history, the miller and Pip inspect rock types, burial, and layer order (`pack-142`, `pack-139`).
- **Place & cast:** `ferry` (island bank) & `mill` (ford bank) → `cafe` (Library fossil shelf); Miller, Pip, Ember.
- **Topics (candidates):** `mt_1VSFoM44JU` (Types of Fossils — already has Library explanation ref, extended here into hands-on world use), `mt_iycQEai3dK` (How Fossils Form), `mt_EGIlsfHxb6` (Rock Layers & Relative Dating), `mt_GheLsWvrJ4` (How fossils form — rock-layer patterns), `mt_uQljqc0J5j` (The Mesozoic Era), `mt_JednrdYqpt` (Real Dinosaurs vs Fiction).
- **Hard prerequisites (verified):**
  - Internal S8: `mt_dpM1l5IOk6`, `mt_bKlnc7dyVK`, `mt_BnabTHkNIp` (introduce `mt_BnabTHkNIp` famous species silhouettes inline on the shelf cards).
  - **External S7 bridges (inline):** `mt_bqL8DD1SbV` (S7 *Types of rocks*: sedimentary mudstone vs. cooled volcanic rock), `mt_mwirOvigWD` (S7 *How fossils form*: rapid burial vs. decay), and `mt_ZJu8s-Q1xa` / `mt_m6UaSmrQVG` (S8/S7 fast storm cut vs. slow river erosion — Bridge S7-B).
- **Paraphrased misconception pratfalls:** Leaving a shell uncovered on the surface makes crabs and rot clear it away ("most dead things never become fossils"). Placing *Stegosaurus* and *T. rex* in the same rock layer triggers a "80-million-year gap!" time-ribbon stretch showing *T. rex* is closer in time to Willowbank than to *Stegosaurus*. Sorting a pterosaur or Ember into the "Real Dinosaur" bin bounces them to "Flying reptile" / "Fiction".
- **Five tests:**
```text
Five tests:
1 need: The storm-cut bank below the island roost shows three coloured stone bands; the miller wants to know which band was laid down first and whether the shell she found belongs beside Ember's scale on the Library shelf.
2 handle: Deposit sediment layers in order (burying an organism quickly vs. leaving it exposed), sort body fossils from trace fossils (footprints, burrows), and place a shell, Stegosaurus, and T. rex into separated strata bands.
3 demonstration: The miller builds one two-layer mud-and-leaf strip on her own tray showing why the bottom undisturbed layer is older, leaving the explorer's bank column untouched.
4 different use: The explorer revisits the same bank cross-section at `mill` (ford trackways, S8.3) with a tilted/faulted outcrop showing why relative order checks disturbances too.
5 lasts: mark a three-layer bank sketch pinned behind the labelled find on the `cafe` Library shelf | reaction Next visit, the Librarian points out that the marine shell in the bottom layer means the hillside was not always dry land (seeding S8.3).
```

#### S8.2 · Act II: Wick's Lantern — Daylight, Spin, and the Moon's Shape (S8-II · Sky)
- **Act / Story beat:** Act II, alongside Dot's Garden Book and the First Show — Wick's lantern theatre ([646](../../../docs/specs/646-wicks-shadow-theatre.md)) becomes a sky-watching table explaining why days are longer in summer, why day and night happen, and why the Moon changes shape (`pack-141`).
- **Place & cast:** `woods` / `farm` (Wick's night walk & shadow stage) & `cafe` (Story Loft lamp); Wick, Dot, Guide.
- **Topics (candidates):** `mt_K0mZxY2AM8` (Why seasons change — unmatched; **daylight-length observation**, not tilt), `mt_fk33IEGP-T` (Sun, Moon, and stars), `mt_ByXgbTld6R` (Moon Phases), `mt_15FduGRf5c` (The Moon's Orbit), `mt_w2xiMNkyyX` (Earth's Spin & Orbit), `mt_q15w--Fb5H` (Earth's rotation and day/night), `mt_tMLsTPQHwF` (Shadows), `mt_LQt4vnKeB4` (Earth & Space Vocabulary).
- **Hard prerequisites (verified):** `mt_PiWZA8Z0ZJ`, `mt_EHuU1ZeUFA`, `mt_u3Y3Tb-G_n` (S8-I / inline Sun-as-star card), `mt_5l7iGkf1Tp` (*The solar system* — introduced inline via the lamp-and-ball setup before `mt_q15w--Fb5H`). Note: `mt_K0mZxY2AM8` is a pinned hard prereq of both `mt_fk33IEGP-T` and `mt_q15w--Fb5H`, so the summer/winter daylight strip runs *first* in this encounter.
- **Paraphrased misconception pratfalls:** Trying to make a crescent Moon by dragging a cloud or Earth's shadow across it shows an eclipse/weather warning instead; turning the Moon ball around the viewer under Wick's fixed lamp reveals the always-half-lit Moon showing different sunlit slices! Putting the Moon only in the night sky fails when Wick points up at a daytime crescent.
- **Five tests:**
```text
Five tests:
1 need: Dot's garden almanac shows the café lanterns get lit much earlier in winter than in summer, and Pip asks whether clouds are chewing bites out of the Moon; Wick lends his brass lamp to test both.
2 handle: Compare summer vs. winter daylight strips, spin a marked globe beside Wick's fixed lamp to track a gnomon shadow's U-shaped daily length, and orbit a Moon ball around the viewer while watching a coupled sky-view phase card.
3 demonstration: The Guide turns the globe one quarter-spin beside the fixed lamp so Willowbank moves from noon to dusk, leaving the explorer's Moon-orbit position and shadow plot untouched.
4 different use: The same fixed-lamp + tilted-axis setup returns on the Coven Tower roof (`ribbon`, S8.4) to explain axial-tilt seasons (`mt_lFiDFPkVmH`) and seasonal constellations (`mt_9VZem2vUqk`) — and connects to S4's Midnight Sun (`mt_3duNkf6Qmr`).
5 lasts: mark a 4-phase Moon wheel hung beside Wick's theatre at `farm` | reaction Dot adds the Moon phase icon to her next evening almanac strip and asks whether the Moon is up in the morning sky too.
```

#### S8.3 · Act III: Footprints by the Ford & Ancient Landscapes (S8-III · Deep Time)
- **Act / Story beat:** Act III, *The Route by the High Ford* (`mill` / `vadoalto`) — walking the high ford reveals fossilised trackways and a marine shell high above the brook, turning the explorer into a field palaeontologist (`pack-142`, `pack-173`).
- **Place & cast:** `mill` (high-ford outcrop) & `cafe` (Library fossil shelf); Miller, Nuria, Librarian.
- **Topics (candidates):** `mt_Wpvuz3mvBq` (Reading Dinosaur Trackways), `mt_1dXhJp6qLJ` (Fossilised Dinosaur Dung), `mt_DJh2JPwTf6` (Plant-Eaters vs Meat-Eaters), `mt_u0TeRwRII_` (Dinosaur Sizes), `mt_fKwgN61ttR` (Fossils Reveal Ancient Environments), `mt_6Z42wJaKYG` (Fossils as Evidence — unmatched, paired with `mt_fKwgN61ttR`), `mt_JBWMqZVO7S` (How Palaeontologists Work), `mt_excSPNHJWZ` (Mary Anning, Fossil Hunter).
- **Hard prerequisites (verified):** `mt_dpM1l5IOk6`, `mt_BnabTHkNIp`, `mt_bKlnc7dyVK`, `mt_1VSFoM44JU`, `mt_iycQEai3dK`, plus external S7 `mt_mwirOvigWD` (cleared in S8.1 / Bridge S7-A).
- **Paraphrased misconception pratfalls:** Guessing "giant fierce predator" from a wide stride gap when the footprint itself is small triggers a quick side-by-side showing *print size* tracks body size while *stride spacing* tracks speed! Using a heavy pick instead of a fine brush cracks the plaster-jacket sample. Guessing "a fish walked up the mountain" when finding an ammonite at the high ford triggers a landscape-change flip (ancient seafloor lifted up).
- **Five tests:**
```text
Five tests:
1 need: Near the high ford toward Vadoalto, Nuria spots fossil footprints and an ammonite in the limestone; she asks the explorer to record the find carefully before spring runoff wears the rock.
2 handle: Measure footprint size separately from stride spacing on a trackway strip, inspect a sliced coprolite and tooth card for diet clues, choose field tools (grid, brush, plaster jacket) in sequence, and toggle the ancient-landscape canvas from clue cards.
3 demonstration: Nuria maps one short walking trackway and records its rock-layer context before lifting a replica specimen, leaving the explorer's measurements and landscape guess untouched.
4 different use: The "record context before removing the find" rule returns directly in H2.2/H2.5 (archaeological context at Lucie's archive) and S8.5 (multi-line ecosystem reconstruction).
5 lasts: mark a plaster-jacketed trackway rubbing and Mary Anning field card added to the `cafe` Library shelf | reaction Nuria sends a follow-up postcard from Vadoalto comparing Pyrenees marine fossils with Willowbank's ford ammonite.
```

#### S8.4 · Act III / IV: The Coven Roof Scope — Planets, Scale & Changing Sky Models (S8-III / S8-IV · Sky)
- **Act / Story beat:** Act III–IV, once the Coven Tower roof and telescope open ([spec 668](../../../docs/specs/668-the-coven-tower.md) §3.3) — the same telescope that spots faded ribbons by day turns upward at night (`pack-141`, `pack-172`, `pack-177`).
- **Place & cast:** `ribbon` (Coven Tower roof telescope) & `woods` (clear night meadow); Bramble, Coven Witch, Wick, Guide.
- **Topics (candidates):** `mt_-SZU6cVB_-` (How Telescopes Work), `mt_AVk2EmSULC` (The Eight Planets), `mt_W8Eq3CqWJf` (Planet Features), `mt_TlGhXAqC4p` (Scale of the Solar System — unmatched, backed by `mt_33RrpbceZE` research), `mt_33RrpbceZE` (The solar system — structure & orbital periods), `mt_uoTBeyMhGm` (Asteroids, Comets & Dwarf Planets), `mt_BVpB5wyijZ` (Spotting Constellations), `mt_9VZem2vUqk` (Seasonal Constellations), `mt_lFiDFPkVmH` (Why We Have Seasons — axial tilt), `mt_KiRn5lnRgj` (Changing Ideas About Space), `mt_ae-cHHFR76` (Why the Sun Looks Brightest) & `mt_ZhKuYCbXz1` (Star Brightness & Distance — unmatched, paired with `mt_ae-cHHFR76`).
- **Hard prerequisites (verified):** `mt_PiWZA8Z0ZJ`, `mt_XlyF294bPR`, `mt_u3Y3Tb-G_n`, `mt_EHuU1ZeUFA`, `mt_fk33IEGP-T`, `mt_5l7iGkf1Tp`, `mt_w2xiMNkyyX`, `mt_q15w--Fb5H`, `mt_LQt4vnKeB4` (all internal S8, built across S8-I and S8.2).
- **Paraphrased misconception pratfalls:** Switching a telescope to "tiny mirror + huge zoom" makes the dim galaxy fuzzier instead of brighter, proving a telescope is a *light bucket* first. Drawing a comet's tail trailing behind its flight path flips the tail back away from the Sun's radiation/wind! Moving Earth closer to the Sun to make summer triggers opposite-hemisphere thermometers disagreeing until the fixed-direction tilted globe is orbited around the lamp.
- **Five tests:**
```text
Five tests:
1 need: From the Coven Tower roof, Bramble bets the brightest dot in the sky must be the biggest star and wonders why winter's Orion vanished in summer; the witch opens the brass roof scope to test both claims.
2 handle: Swap small vs. wide scope mirrors (light bucket), walk a scaled distance strip from Sun to Neptune, orbit a fixed-tilt globe around a lamp to inspect seasonal constellations and hemisphere sunlight angle, and slide a close small lamp vs. distant bright lamp to match apparent brightness.
3 demonstration: The coven witch compares Ptolemy's Earth-centred sketch with Galileo's four shifting moons of Jupiter on a separate slate without altering the explorer's scale strip or lamp slider.
4 different use: "Revising a model when new evidence arrives" (`mt_KiRn5lnRgj`) echoes directly in Act IV's Guide-changes-their-mind beat ([366](../../../docs/specs/366-guide-changes-their-mind.md)) and in S8.5 (`mt_0T0Zf0YG6k` changing dinosaur reconstructions).
5 lasts: mark a star-wheel and Galileo moon-log pinned on the `ribbon` tower wall | reaction Next night visit, Bramble checks whether Jupiter's four dots moved and admits her "brightest = biggest" guess needed a distance check.
```

#### S8.5 · Act IV / V: Feathers, Family Trees & Revising What We Thought (S8-IV / S8-V · Deep Time + Bridge S2-A)
- **Act / Story beat:** Act IV–V, *The Town Has Two Stories* & *A Question of Your Own* — a feathered fossil plate in the Library sparks a debate on how scientists sort evidence, update old pictures (palaeoart), and read extinction boundaries (`pack-173`, `pack-233`).
- **Place & cast:** `cafe` (Library fossil shelf & Keeper's Desk) & `ferry` (island bank); Librarian, Guide, Ember.
- **Topics (candidates):** `mt_yrSdVrXrsF` (Dinosaur Hip Groups), `mt_T8JGTJ-oNI` (Birds Evolved from Dinosaurs), `mt_mqQ-DtH5m-` (Dinosaur-to-Bird Transition), `mt_cSPtyLF3q1` (Reading Cladograms), `mt_M8UQTURODF` (Palaeoart & Speculation), `mt_0T0Zf0YG6k` (Changing Scientific Knowledge), `mt_gTDqxYkLs9` (Life Changed Over Time), `mt_QHKqckBdAk` (The K-Pg Extinction Event), `mt_8_BxtNDrLZ` (Reconstructing Ancient Ecosystems).
- **Hard prerequisites (verified):**
  - Internal S8: `mt_dpM1l5IOk6`, `mt_BnabTHkNIp`, `mt_DJh2JPwTf6`, `mt_bKlnc7dyVK`, `mt_uQljqc0J5j`, `mt_6Z42wJaKYG` (cleared in S8.1 & S8.3).
  - **External S2 bridge (inline, Bridge S2-A):** `mt_lWqmKn5Jvr` (S2 *Evolution vocabulary* — trait, variation, inherited feature, ancestor) supplied as four inspectable glossary tabs beside the character matrix.
- **Paraphrased misconception pratfalls:** Sorting birds into "bird-hipped" (Ornithischia) opens the pelvis overlay showing modern birds nested inside *lizard-hipped* theropods! Judging relatedness by who sits next to whom at the top of a cladogram triggers a node-swivel button that rotates branches freely without changing who shares a common ancestor. Painting a dinosaur neon-purple without tagging confidence flips the palaeoart overlay to amber/red ("inferred/speculated, not preserved in bone").
- **Five tests:**
```text
Five tests:
1 need: The Librarian finds an old dusty drawing of a tail-dragging scaly dinosaur beside a newer feathered reconstruction; Pip wants to know whether scientists "guessed wrong" or how they tell what is known, inferred, or speculated.
2 handle: Build a trait matrix and swivel nodes on a branching cladogram, tag a dinosaur reconstruction's skeleton/feathers/colour as known/inferred/speculated, and inspect a K-Pg boundary column (bones below, iridium clay spike, birds surviving above).
3 demonstration: The Librarian traces two tips back to their shared node on a tiny sample tree and tags one skeleton bone "known" vs. skin colour "speculated", leaving the explorer's tree and tags untouched.
4 different use: The "known / inferred / speculated" confidence lens transfers straight to H2.4 (historical evidence vs. gaps at Lucie's bookstall) and Act V's own Keeper's Page project limits.
5 lasts: mark a hinged "Then & Now" palaeoart card + K-Pg clay strip on the `cafe` Library shelf | reaction Ember peeks at the Archaeopteryx feather card on the next visit and reminds Pip that dragons are still stories while birds really are living dinosaurs.
```

#### S8.6 · Act V / VI: Deep Clocks, Starlight & Distant Worlds (S8-V / S8-VI · Optional Sky & Deep-Time Expeditions + Bridge S6-A)
- **Act / Story beat:** Act V (*Sky-Watching Night* project path) & Act VI (*The Opening of the Ways* optional exhibition) — comparing clocks in rocks, star lifetimes, indirect exoplanet detection, and orbital mechanics (`pack-164`, `pack-172`, `pack-177`, `pack-233`, `pack-236`).
- **Place & cast:** `ribbon` (Coven Tower roof) & `cafe` (Library / Keeper's Desk); Coven Witch, Librarian, Hollis.
- **Topics (candidates):** `mt_bHbpLW1HUg` (Radiometric Dating), `mt_IP0PTVfTXp` (Mass Extinctions in Earth History), `mt_tGZ2sMzMGz` (Megafauna Extinction & De-Extinction), `mt_aulwq39aj8` (The Vast Scale of Space), `mt_v9uYnIY5-B` (Galaxies and the universe), `mt_iTjrKEdAOj` (Life Cycle of Stars), `mt_KYx0m4OyZv` (Where Elements Come From), `mt_rbY77m8_s1` (Observing with Light Waves), `mt_UjuriPLVgT` (Finding Exoplanets), `mt_Y2WcY2lOTK` (Gravity Pulls Things Down), `mt_1nl396BaVa` (Orbital Mechanics), `mt_oLjz18CxDg` (Universal Gravitation), `mt_7GwWplh-48` (Space Robots & Rovers), `mt_EIbltgXRWR` (Journey to Mars).
- **Hard prerequisites (verified):**
  - Internal S8: `mt_EGIlsfHxb6`, `mt_QHKqckBdAk`, `mt_u3Y3Tb-G_n`, `mt_ZhKuYCbXz1`, `mt_ae-cHHFR76`, `mt_w2xiMNkyyX`, `mt_33RrpbceZE`, `mt_oiqsIP97V3`, `mt_H9RAGGiHBL` (cleared in S8.1–S8.5; supply `mt_oiqsIP97V3`/`mt_H9RAGGiHBL` as a brief timeline card on the Mars/rover desk).
  - **External S6 bridge (inline, Bridge S6-A):** `mt_sUVeVXzRuq` (S6 *Mass vs Weight*) supplied via an inline pan-balance vs. spring-scale comparison across Earth, Moon, and Mars before the orbital/gravity slider.
- **Paraphrased misconception pratfalls:** Trying to carbon-14 date a 66-million-year dinosaur bone flatlines the C-14 gauge ("range ~50,000 years — switch to uranium-lead in volcanic ash layers!"). Turning gravity "off" in the orbital cannonball sim sends the Moon flying off in a straight line (orbit = falling sideways, not zero gravity!). Treating a light-year as a clock reading zooms the distance ruler instead (light-second to Moon, light-minutes to Sun, light-years to stars).
- **Five tests:**
```text
Five tests:
1 need: For the Act V/VI Sky-Watching Night exhibition, the Coven Witch and Librarian ask the explorer to prepare one working demonstration showing how scientists measure things too old or too far to touch directly.
2 handle: Flip a half-life decay grid (C-14 vs. U-Pb range check), match a periodic light-curve dip to a transiting exoplanet, slide a star's mass dial to branch its end state, or fire a mountaintop orbital projectile balancing speed and gravity.
3 demonstration: The Librarian runs one 2-half-life coin-decay flip (50% → 25%, never hitting zero in two steps) on a demo pad without resetting the explorer's exhibition bench.
4 different use: Mirrors S4.4's indirect ocean sensing (sonar/ice cores) and pairs with Act VI's "what we know and what we still don't know" public exhibition card.
5 lasts: mark a brass star-chart / transit-curve exhibit card displayed at `ribbon` tower roof and `cafe` Library | reaction At the Act VI welcome, Hollis inspects the exhibit card and shows the new apprentice how the same sky connects every town on the Ways.
```

---

### Strand H2 · Historical Worlds and Encounters

- **Spec 666 §4 anchor (H2-I):** At Lucie's bookstall (`paris`, [628](../../../docs/specs/628-lucies-bookstall.md)), the explorer uses the brass glass to sort Ancient Egyptian real-life objects (reed boat, loaf mould, writing palette) from myth scenes, finding one card that can be both (`mt_8UL1opbJEt`, `mt_P0HBNfp46z`, `mt_bvxkT1nepy`), and files the object card in the archive drawer.
- **Recurring spine toy:** **Lucie's Archive Glass, Drawer & Two-Visit Rotation Folder** (`paris` bookstall, linked from `cafe` Library Gazette/Desk and `vadoalto`/`saules` river letters). Following Jane's history rotation (studied in spec 666 §4), **no historical world takes more than two consecutive encounters** before rotating to another place or period, and every card carries a visible label separating *sourced history* from *Willowbank fiction* and *a story people told* (spec 120 §11).
- **Packs folded:** `pack-133` (Long Line), `pack-134` (Nile Year), `pack-135` (Roads and Water), `pack-136` (Who Gets a Voice?), `pack-137` (Mills, Bridges & Pilgrims), `pack-138` (Keepers of Books), `pack-156` (Houses of Forever), `pack-157` (Myth, Ash & Empire), `pack-158` (Castles & Longships), `pack-165` (Lighthouse & Library), `pack-180` (Rules, Rulers & Rebels).
- **Zero external hard prerequisites:** All 94 hard edges in H2 stay inside H2 (`dependencies.json` at `96a7933`). Note that `mt_szw1Ln490b` (*Vocabulary: ancient egypt*) is a hard prereq for 9 Egypt topics — make it an always-available picture-glossary rail inside Lucie's Egypt folder rather than a separate quiz!

#### H2.1 · Act II: Rivers That Set the Year — Nile Farming & Roman Waterworks (H2-II · Egypt → Rome rotation)
- **Act / Story beat:** Act II, *A Town of Our Own* — as Willowbank builds its seasonal almanac and mends its mill, Lucie opens two river-engineering folders: the Nile's yearly flood calendar (`pack-134`, `spec 120 §9`) and Roman aqueducts & straight roads (`pack-135`).
- **Place & cast:** `paris` (Lucie's bookstall) & `mill` (flood-post comparison); Lucie, Miller, Pip.
- **Topics (candidates):** `mt_szw1Ln490b` (Vocabulary: ancient egypt — picture-glossary rail), `mt_lSFwVU7V9g` (Upper and Lower Egypt), `mt_C3eNLQJlgt` (Egyptian Timelines and Maps), `mt_pTz6u49fQt` (Ancient Egypt on the Timeline), `mt_iFkd0CTwlA` (Hieroglyphs and Papyrus), `mt_mMMXD4v9Sh` (Ancient Greece and Rome on the Map), `mt_19qy2uuaKp` (Ancient life vs today), `mt_VjxyJLtIbT` (Roman soldiers & builders), `mt_6nqVnVdexe` (Daily Life in a Roman Town — aqueducts, forum, baths).
- **Hard prerequisites (verified):** `mt_8UL1opbJEt`, `mt_szw1Ln490b`, `mt_E7avIa-tcE` (supply short Pharaoh role card inline in the Egypt folder), `mt_mMMXD4v9Sh`, `mt_MlD0gwLSw9` (supply brief Roman expansion map card inline before `mt_6nqVnVdexe`). All internal H2.
- **Paraphrased misconception pratfalls:** Placing Upper Egypt at the *top* (north) of the map triggers a water-flow animation showing the Nile running south-to-north ("Upper = upstream, higher ground!"). Tilting a Roman aqueduct uphill makes the water pool back at the spring until given a steady gentle downward slope. Squeezing 3,000 years of Ancient Egypt into a tiny strip beside modern times triggers a scaled-rope zoom showing pharaonic Egypt lasted longer than the span from Rome to today.
- **Five tests:**
```text
Five tests:
1 need: The miller asks how real towns long ago measured river heights and carried clean water; Lucie opens her Nile and Roman folders beside the Paris 1910 flood photo.
2 handle: Match Nile seasons (flood, planting, harvest) to a Nilometer stone gauge, slope a Roman aqueduct channel from spring to town forum, and stretch Egypt/Rome duration bars on a scaled timeline rope.
3 demonstration: Lucie aligns one Nile flow arrow (south to north) and one Roman road layer cutaway on her sample mat, leaving the explorer's timeline and aqueduct slope untouched.
4 different use: The "compare real historical water choices with Willowbank's fiction" method returns at `mill` / `cafe` Gazette in Act IV (spec 120 §9: Nilometer, Valencia 1957, Room for the River).
5 lasts: mark a Nilometer brass slip and Roman aqueduct sketch tucked in `paris` Lucie's drawer | reaction Next visit to the `mill`, the miller compares her wooden flood post with the Nilometer slip and explicitly labels Willowbank's brook as fiction beside real Egypt.
```

#### H2.2 · Act III: Villages, Castles & Trade Routes — Medieval Life & Ancient Connections (H2-II / H2-III · Medieval → Greece/Egypt rotation)
- **Act / Story beat:** Act III, *Beyond Willow Bridge* — trading across the river with Vadoalto and Les Saules prompts Lucie and Léon to open folders on medieval villages, mills, towns, guilds, and Viking/Egyptian long-distance trade (`pack-137`, `pack-158`, `pack-134`, `pack-165`).
- **Place & cast:** `paris` (Lucie's bookstall) & `saules` / `vadoalto` (market & trade comparison); Lucie, Léon, Nuria.
- **Topics (candidates):** `mt_PThM5P7Umd` (Village Life), `mt_2NKzPeLzIm` (Medieval Food & Feasts), `mt_R1xLS1c2Pg` (Medieval Clothing), `mt_oN7fI4d_kU` (What Is a Castle?), `mt_doVAdMqfJg` (Castle Design Through the Ages), `mt_X5fdB4haHf` (The Vikings — raider, trader, settler, farmer), `mt_bjlY5TE1y-` (Medieval Pyramid of Power), `mt_UMOjbmLcbM` (Towns & Trade), `mt_5OxKnrGEMP` (Egyptian Trade and Economy), `mt_NnlnxCx1DO` (Egypt and Its Neighbours).
- **Hard prerequisites (verified):** `mt_2DBPJ38iWl` (Kings & Queens — inline role card), `mt_M_xcaRcvSo` (Knights & Armour — inline role card), `mt_bEvMBUv4eG` (Egyptian Social Hierarchy — inline card), `mt_lSFwVU7V9g` (H2.1). All internal H2.
- **Paraphrased misconception pratfalls:** Placing a horned-helmet costume on a Viking trader bounces it to "19th-century stage costume" beside the real iron Gjermundbu helmet! Putting zippers on a medieval peasant tunic pops them into the "modern fastenings" tray. Treating ancient Egypt as isolated flashes trade lines to Lebanon (cedar), Nubia (gold), Afghanistan (lapis lazuli), and Punt (incense).
- **Five tests:**
```text
Five tests:
1 need: While Willowbank sets up its first exchange with Vadoalto and Les Saules, Léon asks what ordinary medieval villages and ancient river towns actually traded, wore, and ate — beyond fairy-tale castles.
2 handle: Inspect museum object cards under Lucie's glass to sort medieval vs. modern fastenings and real vs. costume artefacts, match Viking roles (trader/settler/farmer/raider) to evidence, and trace trade commodities on an ancient Egypt–Mediterranean map.
3 demonstration: Lucie examines one Wharram Percy village plan and one horned-helmet card with her glass, explaining "I see / I think / I check", leaving the explorer's sorting tray untouched.
4 different use: The same "object clue vs. later myth/costume" habit returns in H2.3 (Troy: myth or archaeology) and H2.4 (who built the pyramids).
5 lasts: mark a cedar-and-lapis trade strip and Wharram Percy village card pinned inside `paris` Lucie's bookstall | reaction Léon references the medieval town charter card during Act III's river exchange at `saules`.
```

#### H2.3 · Act III / IV: Who Gets a Voice? — Athens, Rome & Myth vs. Evidence (H2-III / H2-IV · Greece & Rome rotation)
- **Act / Story beat:** Act III ending → Act IV opening (*The Town Has Two Stories*) — as Willowbank prepares for an honest town meeting where everyone speaks, Lucie's glass inspects how Athens and Rome decided who got a vote, who was excluded, and how Greek theatre/myths differ from historical records (`pack-136`, `pack-157`).
- **Place & cast:** `paris` (Lucie's bookstall) & `cafe` (Library Gazette / Story Loft); Lucie, Librarian, Bramble.
- **Topics (candidates):** `mt_CSGqz245rV` (Athens Versus Sparta), `mt_8ad4U6msea` (Athenian Democracy), `mt_EHiM4_qg1R` (Inclusion and Exclusion in Athens), `mt_vFYFvgrPgD` (Roman Republic and Empire), `mt_c-F__Qe23X` (Hidden Voices of Greece and Rome), `mt_N1744276Zu` (Evidence for Greek and Roman Life), `mt_PhIZNl2230` (Greek Myths and Heroes), `mt_zh_RyesCgZ` (Romulus & Remus), `mt_aXNlkbAeIk` (Troy: Myth or History?), `mt_f4O__f3OU4` (Greek theatre).
- **Hard prerequisites (verified):** `mt_mMMXD4v9Sh` (H2.1), `mt_6nqVnVdexe` (H2.1), `mt_H1pAi4F_Oh` (Greek gods — inline myth-attribute card). All internal H2.
- **Paraphrased misconception pratfalls:** Handing every resident of classical Athens a voting token lights up the eligibility filter showing women, enslaved people, and foreign residents (metics) excluded (~70% of adults). Treating Homer's *Iliad* as a direct eyewitness report pops up the Hisarlik mound layer-cake comparing three claims (the city existed / its name / a specific war).
- **Five tests:**
```text
Five tests:
1 need: Before Willowbank's Act IV town meeting, the Librarian asks how earlier cities ran public assemblies — and whose voices never made it onto the surviving stone or papyrus.
2 handle: Pass classical Athens resident cards through a citizen-eligibility sieve, sort Greek/Roman sources into "made by" vs. "made about" to map missing voices, and weigh Troy evidence cards on a "supports / complicates / still unknown" board.
3 demonstration: Lucie runs one Athenian metic card through the eligibility filter and tags one Romulus-and-Remus coin as "a founding legend people told", leaving the explorer's silence map and Troy board untouched.
4 different use: Transfers directly to Act IV's Willowbank Gazette (`cafe` Library) when checking whether the orchard families' voices and the miller's records are both represented before choosing a flood plan.
5 lasts: mark an Athenian voting-token card and "Whose voice is missing?" bookmark placed in `cafe` Library & `paris` drawer | reaction At the Act IV meeting, the Librarian pulls out the bookmark to make sure Bramble's objection for the orchard families is heard beside the marsh evidence.
```

#### H2.4 · Act IV / V: Checking the Stones — Pyramids, Rosetta, Magna Carta & Women's Records (H2-IV / H2-V · Egypt → Medieval rotation)
- **Act / Story beat:** Act IV–V, *The Town Has Two Stories* & *A Question of Your Own* — testing popular myths against physical evidence (who really built the pyramids, how Champollion cracked hieroglyphs, who benefited from Magna Carta, and how medieval women's letters survive) (`pack-156`, `pack-180`).
- **Place & cast:** `paris` (Lucie's bookstall) & `cafe` (Library / Keeper's Desk); Lucie, Librarian, Wren Halloway (or Guide).
- **Topics (candidates):** `mt_mmudyxf7bT` (Pyramids and the Great Sphinx), `mt_kgTN6yk4oE` (Building the Pyramids), `mt_xAG0aMeAIN` (Who Really Built the Pyramids), `mt_V_kAitNbLN` (Scribes and the Rosetta Stone), `mt_bhEuF-CCuY` (Historical Sources on Ancient Egypt), `mt_IR8kIjZn_V` (Discovering Tutankhamun's Tomb), `mt_yNGrY9xJ8Y` (Egyptian Tomb Paintings and Artefacts), `mt_8ShghTx0jd` (Magna Carta and Limiting Royal Power), `mt_uuB3owTqNY` (Women in the Middle Ages), `mt_8oAzr0WxRb` (The Black Death — social/labour shift via Ordinance of Labourers).
- **Hard prerequisites (verified):** `mt_szw1Ln490b`, `mt_iFkd0CTwlA` (H2.1), `mt_bjlY5TE1y-` (H2.2), `mt_2DBPJ38iWl` (H2.2 inline). All internal H2.
- **Paraphrased misconception pratfalls:** Assigning "enslaved captives" or "aliens" to the Giza pyramid evidence board flags the actual Giza workers' village finds (bakeries, cattle bones, medical care, worker-gang graffiti) — showing a paid, organised workforce while leaving exact ramp mechanics honestly open. Treating Magna Carta 1215 as "equal rights for everyone" highlights its "who benefits?" column (free barons first, later reinterpreted over centuries).
- **Five tests:**
```text
Five tests:
1 need: Two travellers at Lucie's bookstall disagree over who built the pyramids and whether Magna Carta freed every medieval villager; Lucie asks the explorer to check the claims against surviving evidence.
2 handle: Match parallel names on a three-band Rosetta-style puzzle, sort Giza village evidence cards against three competing pyramid-builder claims, and inspect Paston-letter and Magna-Carta clauses on a "who wrote it / who benefited / what is missing" board.
3 demonstration: Lucie inspects one Nebamun tomb painting with an "I see / I think / I wonder" card without moving the explorer's evidence-board placements.
4 different use: Same claim-vs-corroboration grid reappears in S8.5 (evaluating palaeoart confidence) and C1.4 (checking synthetic-media provenance at the Gazette).
5 lasts: mark a three-band Rosetta rubbing and Magna Carta "Who benefits?" slip in `paris` drawer | reaction Next visit, Lucie's cat naps beside a new Paston-letter card and Lucie asks what everyday object from Willowbank would survive 500 years.
```

#### H2.5 · Act V / VI: Keepers of Books & Archaeology Ethics — Connected Worlds Beyond Europe (H2-V / H2-VI)
- **Act / Story beat:** Act V–VI, *A Question of Your Own* & *The Opening of the Ways* — stepping beyond Europe and the Mediterranean to explore connected medieval centres of learning (Baghdad, Timbuktu/Mali, Song China), how knowledge travelled across cultures (including Egypt → Greece/Rome → Islamic scholars → Renaissance printing), and modern museum/archaeology ethics (`pack-138`, `pack-165`, `pack-180`; bridges directly to **Brief I3**).
- **Place & cast:** `paris` (Lucie's bookstall) & `cafe` (Library); Lucie, Hollis, Librarian.
- **Topics (candidates):** `mt_eosO26KE-Z` (Medieval Worlds Beyond Europe — Islamic Golden Age, Mali & Mansa Musa, Song Dynasty China, Silk Road), `mt_rf23aL6KwH` (Printing Press & Renaissance — including Goryeo Korea 1377, Mainz, Westminster), `mt_B1LdSGMP66` (Modern Archaeology and Egyptian Ethics), `mt_JdAnBKIDnw` (Ancient Egypt's Lasting Legacy — comparing Mesopotamia, Indus Valley, Shang Dynasty), `mt_Nj32xtOhno` (Greek and Roman Legacy Today — cultural transmission chains), `mt_Ik-WC2ARPf` (Medieval Legacy in Modern Life).
- **Hard prerequisites (verified):** `mt_LuwHnQItF_` & `mt_Zy-CKUkq34` (supply a concise, multi-perspective medieval trade-and-pilgrimage context card inline before `mt_eosO26KE-Z`), `mt_pitjUcaAdy` (inline manuscript-copying card before `mt_rf23aL6KwH`), `mt_IR8kIjZn_V` & `mt_yNGrY9xJ8Y` (H2.4), `mt_HZyUwycFvf` & `mt_PCX1jZZnf9` (inline Ptolemaic/Alexandria transition card), `mt_cUMUYkDqZp` & `mt_lzCcQzPJZi` & `mt_uzk7qs4KxE` (inline transmission cards), `mt_8ShghTx0jd` (H2.4). All internal H2.
- **Paraphrased misconception pratfalls:** Placing Baghdad, Timbuktu, and Hangzhou on separate isolated pages unlocks a c. 1300 parallel timeline showing them flourishing simultaneously and linked by trade/book routes! Putting Gutenberg alone as "the first movable type" opens the Goryeo Korea (1377) metal-type card beside Mainz (c. 1454). Clicking "display every artefact in one distant museum" opens a stakeholder ethics map (descendant community, local museum, conservator, visitor — no single forced answer).
- **Five tests:**
```text
Five tests:
1 need: Hollis's final pages call the explorer a "Keeper of the Ways"; Lucie asks how real keepers of books preserved and shared knowledge across Africa, Asia, and Europe — and how museums today weigh care against ownership.
2 handle: Align a c. 1300 parallel timeline (Baghdad, Mali/Timbuktu, Song China, Europe), compare hand-copying vs. movable-type stamp printing, and place stakeholder cards on an archaeology-ethics board (CT scanning vs. unwrapping; display vs. return).
3 demonstration: Lucie traces one transmission chain (papyrus & Indian/Arabic numerals moving along trade routes) on her own desk card, leaving the explorer's timeline and ethics board untouched.
4 different use: Feeds directly into Act VI's *Opening of the Ways* celebration (`cafe` Library) and Brief I3's non-Eurocentric source-review standard.
5 lasts: mark a "Keepers of Books" world-route card filed at the front of `paris` Lucie's drawer | reaction Hollis reads the transmission card with the new apprentice at Act VI's close, framing Willowbank's little library inside a much wider human story of shared learning.
```

---

### Strand C1 · Computing, Algorithms and AI Literacy

- **Spec 666 §4 anchor (C1-I):** At the Toy Shop's clockwork window (`cafe`, [642](../../../docs/specs/642-the-clockwork-window.md)), the explorer first contrasts a familiar everyday computer following one command (`mt_XbGfVhfiUz`, hard prereq!) with Bobbin executing a row of picture-card instructions literally (`mt__p5n8z5soJ`), fixing the funny mistake, and reusing the same card row on Léon's bell boat (`saules`, [626](../../../docs/specs/626-leons-bell-boat.md)).
- **Recurring spine toys:**
  1. **Bobbin's Clockwork Window & Mill Trundle Drum** (`cafe` Toy Shop + `mill` sack floor from [123](../../../docs/specs/123-clockwork-mill.md)) for literal instructions, sensors, rules, loops, and game AI.
  2. **The Borrowed Parcel Sorter** (`cafe` Post Office, bringing the proven finite exact-match/majority-vote lookup mechanic of [243](../../../docs/specs/243-borrowed-sorter.md) into the world!) for data, patterns, machine learning, mistakes, bias, recommendations, privacy, and fair-rule design.
- **Complete 21/21 topic coverage:** Because C1 owns only 21 pinned topics (all 21 matched in `teaching-research.json`, zero external hard prerequisites), these five encounters cleanly span **every single pinned C1 topic** across Acts II–VI, while keeping broader programming (`123-clockwork-mill.md` nested repeats & named moves) clearly labelled as the spec-documented extension beyond the pinned AI domain!

#### C1.1 · Act II: Smart vs. Not-Smart & Rules vs. Sensing (C1-I / C1-II)
- **Act / Story beat:** Act II, *The Weekly Market* — the Toy Shop bear and the miller test new workshop gadgets (a wind-up mouse, a sensor-bell door, a talking parrot clock) alongside Trundle's sack drum (`kind-123`).
- **Place & cast:** `cafe` (Toy Shop clockwork window) & `mill` (Trundle's floor); Toy Shop Bear, Miller, Bobbin.
- **Topics (candidates):** `mt_WRRv1ABECC` (Smart Versus Not-Smart Devices), `mt_AzTrT5ySCx` (AI in Daily Life), `mt_jvJ35MmCvK` (Real-World Robots), `mt_u6SYiVx7FX` (Voice Assistants and How They Work), `mt_fT4G0QloX5` (AI in Computer Games — simple rule-table opponent vs. adaptive opponent), plus extension link to `kind-123` (Clockwork Mill relative turns & repeats).
- **Hard prerequisites (verified):** `mt_XbGfVhfiUz` & `mt__p5n8z5soJ` (both in C1-I anchor). All internal C1.
- **Paraphrased misconception pratfalls:** Calling a polite-voiced speaking clock "alive and feeling sad" flips open its brass back panel showing `heard words → lookup rule → played chime` ("a tool, not a creature!"). Assuming Bobbin "knows what I meant" when a turn card is omitted sends Bobbin marching straight into the teacup! Comparing a rule-table Bramble-bot ("always take 1 seed") against a human player makes deterministic game rules visible.
- **Five tests:**
```text
Five tests:
1 need: The Toy Shop Bear's new door-chime and talking brass bird confuse Pip, who thinks the bird is alive; Bear asks the explorer to test what senses, what follows fixed rules, and what is just a plain tool.
2 handle: Sort pictured workshop/everyday devices along an input–rule–output board, test a voice-command chain where noisy rain mishears "pear" as "bear", and edit a 3-rule table controlling a mini clockwork opponent.
3 demonstration: Bear opens one toaster vs. sensor-door card on the shop counter showing "no sensor" vs. "sensor + rule", leaving the explorer's device sort and rule table untouched.
4 different use: The same sensor/rule-table trace reappears at `mill` on Trundle's sack drum (`kind-123`) and at `ribbon` on Bramble's dial (`kind-121`, L2.2).
5 lasts: mark a brass "How It Decides" card pinned beside Bobbin's window in `cafe` | reaction Next visit, Pip tests the talking brass bird with a silly rhyme, laughs when it mishears, and remembers it is following stored words, not thinking.
```

#### C1.2 · Act III: Teaching the Borrowed Parcel Sorter (C1-II)
- **Act / Story beat:** Act III, *Letters Up and Down the River* — Léon lends Dot a brass-and-wood **Borrowed Parcel Sorter** from Les Saules ([243](../../../docs/specs/243-borrowed-sorter.md)) to help sort incoming Vadoalto, Willowbank, and Les Saules mail by examples instead of hand-written step cards!
- **Place & cast:** `cafe` (Dot's Post Office) & `saules` (Léon's quay); Dot, Léon, Pip.
- **Topics (candidates):** `mt_kH1DzOPsXG` (Data and Information for Computers), `mt_ofOGCQ7FWj` (Patterns and Classification), `mt_K6qtan847r` (Machine Learning Basics), `mt_bPFToj0OhZ` (AI Mistakes and Limitations).
- **Hard prerequisites (verified):** `mt__p5n8z5soJ` (C1-I). All internal C1.
- **Paraphrased misconception pratfalls:** Feeding the sorter only dry sunny postcards and then testing a rain-damp Vadoalto parcel sends the damp parcel shooting into the "Lost" chute ("it only knows patterns from the examples people gave it — not magic!"). Thinking the sorter "already knew" every town before training is busted when an empty training tray outputs pure guesswork.
- **Five tests:**
```text
Five tests:
1 need: River mail from Vadoalto and Les Saules doubles Dot's postbag; Léon lends his wooden example-trained Parcel Sorter, and Dot needs to test whether it actually sorts unseen letters safely.
2 handle: Feed labelled training cards (numbers, stamps, colours, words) into the sorter's training tray, choose which visible features it reads, then drop held-out unseen test parcels down the chute and inspect every mistake.
3 demonstration: Léon feeds four balanced sample cards and tests one unseen card on a side chute to show "training tray vs. held-out test", leaving Dot's main tray and the explorer's examples untouched.
4 different use: The same "data → training examples → held-out test failure" mechanic returns at `cafe` (Toy Shop / Gazette) in C1.3 (recommendations) and C1.4 (bias & fairness).
5 lasts: mark a "Test Before Trust" wooden tag hung on Dot's Post Office sorter in `cafe` | reaction Next visit, Léon brings an unusual triangular parcel from Les Saules specifically to test whether the explorer's updated examples handle edge cases.
```

#### C1.3 · Act IV: Echoes on the Noticeboard — Recommendations, Privacy & Synthetic Prints (C1-III / C1-IV)
- **Act / Story beat:** Act IV, *The Town Has Two Stories* — someone attaches a "Most-Tapped Flyer Picker" to the town noticeboard and a too-good-to-be-true edited drawing arrives at the *Willowbank Gazette*; the town sees how click-tracking narrows what people see and why origin checks matter.
- **Place & cast:** `cafe` (Post Office & Library Gazette); Dot, Librarian, Bramble.
- **Topics (candidates):** `mt_EedcpioR0v` (Recommendation Systems and Filter Bubbles), `mt_HopZomN12L` (AI Data Collection and Privacy), `mt_tzMr83pS8v` (Deepfakes and AI-Generated Content).
- **Hard prerequisites (verified):** `mt_kH1DzOPsXG`, `mt_bPFToj0OhZ` (both cleared in C1.2). All internal C1.
- **Paraphrased misconception pratfalls:** Tapping two "Wall" flyers in a row causes the mock noticeboard recommender to fill all six slots with Wall flyers and hide every Sponge or orchard letter (a visible, playable filter bubble!). Checking a synthetic picture by "how polished it looks" fails — the provenance/corroboration checklist (who made it, where did it come from, does another record confirm it?) catches the fake.
- **Five tests:**
```text
Five tests:
1 need: Pip notices the new automatic noticeboard only shows cake flyers after he tapped one cake notice, and the Librarian receives a suspiciously altered photo of the flooded brook for the Gazette.
2 handle: Tap a fictional click-history strip to watch a recommender feedback loop narrow the board (then reset/diversify it), sort a data-collection flow (what is collected, why, what choice exists), and run a 4-step origin/corroboration check on benign labelled captured vs. synthetic pictures.
3 demonstration: The Librarian walks through one labelled synthetic drawing using the origin–context–corroboration checklist on a side desk, leaving the explorer's board and check cards untouched.
4 different use: Reinforces H2.4's source-corroboration grid at `paris` Lucie's archive ("checking origin works for old stone and new pixels alike").
5 lasts: mark a "Check the Source" stamp on the `cafe` Gazette desk | reaction Next visit, Dot turns off auto-ranking on the Post Office board so every neighbour's notice stays visible regardless of clicks.
```

#### C1.4 · Act IV / V: Who Gets Misrouted? — Bias, Fairness & Humans vs. Machines (C1-IV)
- **Act / Story beat:** Act IV–V — the Borrowed Parcel Sorter works fine on Willowbank addresses but misroutes every Vadoalto (Spanish-accented) and Hill-farm parcel because its training deck under-represented them; the town debates where machines help and where humans must stay responsible (`243-borrowed-sorter.md` extended to fairness).
- **Place & cast:** `cafe` (Post Office) & `vadoalto` (Nuria's post); Dot, Nuria, Guide.
- **Topics (candidates):** `mt__BbOjiY5A5` (Bias in AI Systems), `mt_cVp_nop-5L` (AI and Fairness in Decisions), `mt_oajUvqAiBJ` (Humans Versus Machines).
- **Hard prerequisites (verified):** `mt_K6qtan847r`, `mt_bPFToj0OhZ` (both cleared in C1.2). All internal C1.
- **Paraphrased misconception pratfalls:** Assuming "maths can't be biased" breaks down immediately when the explorer views the training-coverage bar (12 town cards, 2 hill cards, 1 Vadoalto card) and sees unequal error rates on held-out groups! Trying to hand a whole sensitive community decision (who gets flood-relief timber) to the sorter pops up the "who is responsible?" chain (designer / deployer / human reviewer).
- **Five tests:**
```text
Five tests:
1 need: Nuria's parcels keep landing in the wrong sack even though the Borrowed Sorter scores well on Willowbank town mail; Dot asks the explorer to find out why and decide which jobs should stay human.
2 handle: Inspect a group-by-group error table (false match vs. missed match), rebalance training examples to see what fixes — and what still fails — on held-out cases, and sort town tasks onto a "machine helps / human decides / human only" map with named responsibility.
3 demonstration: Dot tests one skewed 5-card sample deck on a mini-sorter and points to the missing hill-farm examples, leaving the explorer's deck and responsibility map untouched.
4 different use: Parallels H2.3's "who is left out?" lens and feeds directly into C1.5's Fair Rules Charter.
5 lasts: mark a balanced "All Three Towns" test deck stored beside the sorter at `cafe` Post Office | reaction Nuria's next parcel arrives cleanly at `cafe` and she asks what rules Willowbank will write before borrowing any bigger machine.
```

#### C1.5 · Act V / VI: The Town Charter for Clever Tools — Fair Rules, Energy & the Future (C1-V / C1-VI)
- **Act / Story beat:** Act V (*A Question of Your Own*) & Act VI (*The Opening of the Ways*) — before connecting a valley-wide mail/weather system between Willowbank, Vadoalto, and Les Saules, the explorer writes a plain-language Fair Rules Charter weighing benefits, energy/water costs, changing work, and human safeguards.
- **Place & cast:** `cafe` (Post Office & Library) & `mill` (waterwheel/energy link); Dot, Miller, Librarian, Hollis.
- **Topics (candidates):** `mt_1z-gJBJFlM` (Designing Fair AI Rules), `mt_ZpCcTU8j_o` (AI and the Environment), `mt__AWSThGJ0d` (AI and the Future of Work), `mt__LiAEHt9nk` (The Future of AI).
- **Hard prerequisites (verified):** `mt_K6qtan847r`, `mt__BbOjiY5A5`, `mt_cVp_nop-5L`, `mt_oajUvqAiBJ` (all cleared in C1.2 & C1.4). All internal C1.
- **Paraphrased misconception pratfalls:** Treating digital tools as "weightless / free of resource cost" is countered by a real energy-and-cooling-water flow card beside the mill's energy book (contrasting a useful weather-warning model with wasteful always-on runs). Assuming "AI takes every job" vs. "changes nothing" opens a task-by-task breakdown showing what changes, what stays human, and who audits the tool.
- **Five tests:**
```text
Five tests:
1 need: As the three towns open regular river exchange in Act VI, the Miller and Dot ask the explorer to write the valley's rules for any future smart tool: what it may do, what resource cost is worth it, and who can stop it.
2 handle: Assemble a 4-column charter card (rule / who it helps or could harm / test check / human owner & remedy), weigh benefit-vs-electricity/water cost cards, and sort job tasks into automated, shared, and human-led.
3 demonstration: The Miller fills one example row ("flood-gauge chime: helps early warning / could cry wolf / check against visual post / miller overrides") on a sample card without touching the explorer's charter.
4 different use: Reuses the exact stakeholder-and-trade-off craft of Act IV's town meeting and S4.5's conservation charter, applied to technology governance.
5 lasts: mark the framed "Clever Tools Charter" hung beside Bobbin's window and Dot's sorter in `cafe` | reaction At Act VI's finale, the new apprentice reads the charter aloud and asks which rule the explorer added first.
```

---

### Strand L2 · Learning Practices

- **Spec 666 §4 anchor (L2-I & L2-II):** Two anchors from spec 666 §4:
  1. **Cross-world Guide micro-loop (L2-I, always on across every encounter):** Every encounter's Demonstration (Test 3) can end with the Guide (Mira, Rowan, or Ari) naming one concrete habit aloud — *"I checked it against the question"*, *"I got stuck so I asked Dot"*, *"That first way didn't work, so I tried drawing it"* — grounding `mt_mvXufozy2s` (*Asking for Help*), `mt_8dstvf-KKb` (*Checking Your Own Work*), `mt_S4G6GLKr1-` (*Persisting When It's Hard*), and `mt_wvcFlwOrDl` (*Spotting Patterns*) in character with **zero tracking**.
  2. **The First Show & Guide's Sketchbook (`cafe` Story Loft, L2-II):** Planning a show order, rehearsing, seeing Mira's sketchbook page where she changed something, and optionally making an ephemeral drawing (`666 §4`, `670`).
- **Recurring spine toys:** **The Guide's Sketchbook** (opened from the Guide familiar or Story Loft / Library; holds the Guide's worked process pages and ephemeral/local-only child craft cards) + **Bramble's Games Table** (`ribbon`, [121](../../../docs/specs/121-games-table.md)).
- **Complete 18/18 topic coverage:** All 18 pinned L2 topics (all 18 matched in `teaching-research.json`, zero external hard prerequisites) map cleanly across the Guide micro-loop + 5 concrete Act II–VI encounters.
- **Hard ethical guardrail (`L2-VI` & spec 49 §5.7):** **Never** add a grit score, persistence counter, effort badge, or "good learner" rating. Never save or export child freehand drawings beyond an open session unless explicitly governed by spec 49 §5.7's local-only rules, and always tell the player before drawing.

#### L2.1 · Act II: Plan, Check & "Huh? Wait a Minute!" at the Story Loft (L2-I / L2-II)
- **Act / Story beat:** Act II, *The First Show* & *Weekly Market* — extending spec 666/670's Story Loft rehearsal with a tactile **Plan–Do–Check strip** and a **"Makes sense / Not yet"** confusion bookmark so noticing confusion becomes a proud, playable move rather than an embarrassment.
- **Place & cast:** `cafe` (Story Loft & Market); Dot, Guide (Mira/Rowan/Ari), Pip.
- **Topics (candidates):** `mt_QR3vxbN1o4` (Planning a Task), `mt_LE7nFEwS12` (Thinking Before Starting), `mt_klyw-tdlhP` (Feeling of not understanding), `mt_32B7xjUPwF` (Connecting New & Old Ideas), reinforcing roots `mt_8dstvf-KKb`, `mt_mvXufozy2s`, `mt_S4G6GLKr1-`.
- **Hard prerequisites (verified):** `mt_8dstvf-KKb`, `mt_S4G6GLKr1-`, `mt_mvXufozy2s` (all L2-I roots modelled in the Guide micro-loop and inline first-step card). All internal L2.
- **Paraphrased misconception pratfalls:** Skipping straight past a deliberately scrambled rehearsal cue ("Put the bow *before* the curtain opens?") makes Pip trip over the curtain and hold up a funny "?" flag — inviting the explorer to place a **"Doesn't make sense yet"** pin on the confusing step and pick a help move (*ask Dot / look at Mira's page / try a smaller piece*).
- **Five tests:**
```text
Five tests:
1 need: Pip keeps nodding along to Dot's rehearsal instructions even when one line is jumbled; the Guide opens their Sketchbook to show how stopping at the "huh?" moment saves the show.
2 handle: Arrange a 3-step Plan–Do–Check picture strip before rehearsing, tap a "Makes sense / Not yet" pin onto a deliberately puzzling cue line, and pair one "I already know..." card with the new scene.
3 demonstration: The Guide opens a stained sketchbook page showing their own "I got muddled here → I asked Dot → here's my second plan", leaving the explorer's strip and pins untouched.
4 different use: The exact same 3-step Plan–Do–Check strip and "Not yet" pin appear on the `mill` workbench / `cafe` cauldron help drawer as an optional way to pause when stuck.
5 lasts: mark a cloth "Not Yet?" bookmark tucked into the Guide's Sketchbook at `cafe` Story Loft | reaction Next visit, Pip proudly uses the "Not yet" bookmark himself when he doesn't understand Bramble's riddle and asks for a worked example.
```

#### L2.2 · Act III: Strategy Swap & Rule-Testing at Bramble's Games Table (L2-III)
- **Act / Story beat:** Act III, *Beyond Willow Bridge* — Bramble sets out her ribbon-tied Games Table ([121](../../../docs/specs/121-games-table.md): Seed Pile / Ribbon Rows) under the pear tree; when one tactic stops working against Bramble's "has a plan" dial, the explorer switches strategies, hunts counterexamples, and explains *why* a rule holds.
- **Place & cast:** `ribbon` (Bramble's gate / Games Table) & `vadoalto` (*La Garza* deck, per `121`); Bramble, Magpie, Nuria, Guide.
- **Topics (candidates):** `mt_95zxYqpP7m` (Trying a New Approach), `mt_TDUpy57QVM` (Learning from Mistakes), `mt_hbe_kdE_7C` (Describing Rules & Patterns), `mt_wvcFlwOrDl` (Spotting Patterns), `mt_6eTZUwKQZr` (Teaching It Back), `mt_Y6P9y1Rz-u` (Understanding Why).
- **Hard prerequisites (verified):** `mt_klyw-tdlhP`, `mt_QR3vxbN1o4`, `mt_LE7nFEwS12` (all cleared in L2.1), `mt_wvcFlwOrDl` (root). All internal L2.
- **Paraphrased misconception pratfalls:** Sticking blindly to "always take 2 seeds" when Bramble switches her dial loses cleanly in 3 moves — prompting a **Strategy Menu** card (*draw a tiny 3-seed case / work backwards / make a table*). Claiming "Every time, first player wins" lets Bramble's magpie drop a 4-seed counterexample! Explaining the winning rule aloud to Pip's toy bear (or a grown-up) reveals gaps ("I could not explain why 4 loses...").
- **Five tests:**
```text
Five tests:
1 need: Bramble boasts nobody can beat her "has a plan" dial at Ribbon Rows; the Guide suggests testing a smaller 4-seed pile, trading tactics when one stalls, and tracing why a move works.
2 handle: Pick a strategy card from the Strategy Menu (try a smaller case / draw it / work backwards), sort a failed round into an error-trace card (slip / misread rule / wrong guess), and test an "Every time..." rule against Bramble's counterexample cases.
3 demonstration: The Guide shows a two-column sketchbook page ("First try: guessed big → stopped working → Switched to: tried 3 seeds first") without touching the explorer's active game or rule card.
4 different use: The same Strategy Menu and counterexample hunt returns on *La Garza* at `vadoalto` (`121` Spanish number cards) and at `cafe` Toy Shop debugging Bobbin's clockwork steps (C1.1).
5 lasts: mark a pinned "Strategy Menu" card tucked under the ribbon box at `ribbon` Bramble's gate | reaction Next visit, Bramble flips her dial and teases, "Did you bring your little 3-seed trick again?"
```

#### L2.3 · Act IV: The Strategy Passport — Deliberate Transfer & Evidence of Understanding (L2-IV)
- **Act / Story beat:** Act IV, *The Town Has Two Stories* — right alongside the Guide changing their mind ([366](../../../docs/specs/366-guide-changes-their-mind.md)), the explorer compares *which* strategy actually helped across two different stops (e.g., comparing models in `marsh` vs. checking sources in `paris`), busting the "rereading feels easy so I know it" illusion.
- **Place & cast:** `cafe` (Library / Story Loft) & any second chosen stop (`marsh`, `paris`, or `mill`); Guide, Librarian, Dot.
- **Topics (candidates):** `mt_99G6Msdzw-` (Transferring Skills), `mt_q7zxOloj_L` (Choosing a Strategy), `mt_v5yDTWEiyQ` (Reflecting After Learning).
- **Hard prerequisites (verified):** `mt_32B7xjUPwF` (L2.1), `mt_95zxYqpP7m` & `mt_TDUpy57QVM` (L2.2). All internal L2.
- **Paraphrased misconception pratfalls:** Choosing "re-read the note three times fast" feels smooth in a short mock study-choice card for Pip, but when Pip tries to explain the flood ledger closed-book he blanks — contrasting passive fluency with active recall/testing/drawing (addressing the `mt_q7zxOloj_L` research misconceptions about rereading and fixed "learning styles" myth, paraphrased cleanly).
- **Five tests:**
```text
Five tests:
1 need: Pip wants to remember how the flood ledger works before the town meeting; he keeps re-reading the same page and still gets muddled, so the Guide invites the explorer to compare two study methods and stamp a Strategy Passport.
2 handle: Pick one strategy for Pip (re-read vs. explain-without-peeking vs. draw a tiny case), compare predicted vs. actual recall on a playful two-column sheet, and link two different valley stops on a Strategy Passport ("Checking an alternative explanation worked at `marsh` AND `paris`").
3 demonstration: The Guide shows their own Act IV sketchbook spread — "What I thought at first / what evidence changed my mind / what helped most" — leaving the explorer's passport cards untouched.
4 different use: The passport card links two real strands the explorer visited (e.g., S8.5 "known vs. inferred" and H2.4 "evidence vs. myth"), proving one habit works across domains.
5 lasts: mark a two-stop Strategy Passport stamp inside the Guide's Sketchbook | reaction Next visit, Pip tries explaining the ledger to Ember without peeking first and laughs when he catches his own missing step.
```

#### L2.4 · Act V: The Solid / Shaky / Not-Yet Map for Your Own Project (L2-V)
- **Act / Story beat:** Act V, *A Question of Your Own* — before launching any Act V project path on Page 5 (*For the next Keeper*), the explorer surveys what they feel solid on, what feels shaky, and what they need to look up or ask, setting one small, revisable project goal.
- **Place & cast:** `cafe` (Library Keeper's Pages / Project Table); Guide, Librarian, Dot.
- **Topics (candidates):** `mt_2uHYdoxD0H` (Finding Knowledge Gaps), `mt_jIszRCO2ij` (Setting Learning Goals).
- **Hard prerequisites (verified):** `mt_q7zxOloj_L` & `mt_v5yDTWEiyQ` (L2.3), `mt_QR3vxbN1o4` (L2.1). All internal L2.
- **Paraphrased misconception pratfalls:** Marking every topic "Solid!" before trying a quick brain-dump/example check lets the explorer voluntarily compare their guess against a sample card and slide any card to "Shaky" or "Ask Dot" with warm celebration ("spotting a gap is how a real Keeper plans!"). Setting a huge vague goal ("Learn all of space") offers a friendly "shrink to one good step" card (*What / How I'll check / Who I can ask*).
- **Five tests:**
```text
Five tests:
1 need: Page 5 is blank (*For the next Keeper*); before picking a project (night garden, newspaper, sky night, travelling show, courier route, or expedition), the Librarian offers a map to see what is already solid and what still needs checking.
2 handle: Place project-part cards into three voluntary trays ("Solid", "Shaky", "Not yet — ask or look up"), pick one small Goal Card (what I'm making / one thing to check / who I can ask), and revise the card after a first draft without erasing the first version.
3 demonstration: The Guide fills out a tiny sample map for their own side-question ("Solid: drawing a map; Shaky: river scale; Not yet: ask the miller"), leaving the explorer's map and goal card untouched.
4 different use: The Goal Card travels directly with whichever Act V project path the explorer chooses (S4.4 deep-sea expedition, S8.6 sky night, C1.5 tools charter, or H2.5 keepers of books) and closes with Act V's required "one stated limit".
5 lasts: mark the before-and-after Goal Card clipped to the kept Act V project on Page 5 (codes/choices only; any optional freehand sketch stays ephemeral per spec 666 §4) | reaction Next visit, the Librarian points out how the explorer's revised goal narrowed the project into something they could actually finish and share.
```

#### L2.5 · Act VI: Passing On the Sketchbook — Teaching the New Apprentice (L2-VI)
- **Act / Story beat:** Act VI, *The Opening of the Ways* — a new apprentice arrives in Willowbank carrying an unfamiliar parcel, feeling overwhelmed; the explorer (alongside their Guide and Dot) welcomes them by sharing a favourite strategy card, modelling how to ask for help, and walking them through one small first step.
- **Place & cast:** `cafe` (Willowbank square & Library) & `farm` (starting path); New Apprentice, Dot, Guide, Hollis.
- **Topics (candidates):** Synthesis of `mt_6eTZUwKQZr` (Teaching It Back), `mt_jIszRCO2ij` (Setting Learning Goals), `mt_mvXufozy2s` (Asking for Help), `mt_99G6Msdzw-` (Transferring Skills), honoring `L2-VI` ("Take responsibility for a project while keeping help available; no grit score").
- **Hard prerequisites (verified):** `mt_LE7nFEwS12`, `mt_QR3vxbN1o4`, `mt_32B7xjUPwF` (L2.1), and `mt_2uHYdoxD0H` (L2.4); all other L2 internal prerequisites cleared across L2.1–L2.4.
- **Paraphrased misconception pratfalls:** Handing the apprentice the finished answer right away makes the apprentice shrug ("Wait — how do I do the next one?"); choosing a *demonstration + leave their draft alone* card (mirroring Test 3!) lets the apprentice try their own move and beam.
- **Five tests:**
```text
Five tests:
1 need: A new apprentice arrives at the Act VI finale with an unfamiliar parcel and whispers that they don't know where to start; Dot asks the explorer to pass along one page of hard-won craft from the Sketchbook.
2 handle: Choose one real problem the apprentice faces, pick a helpful starter card (show one small example / try a smaller case / mark what's confusing / ask a neighbour), and watch the apprentice try their own move with the explorer's tip beside them.
3 demonstration: Dot models welcoming the apprentice first ("When I was new here I kept losing my hat — let's pick just one tiny job first"), leaving the explorer's chosen starter card untouched.
4 different use: Turns the entire five-test design of the game inside out: the explorer applies the same scaffolding they used across Acts I–V to help someone else begin — with help still open to the explorer too.
5 lasts: mark the explorer's chosen "First-Day Tip" page pinned inside the apprentice's new Sketchbook at `cafe` Library | reaction On continued post-finale play, the apprentice greets the explorer in the square using that tip and invites new optional parcels without ever re-breaking the town.
```

---

## 4. Cross-strand synergy & minimal build order (slice list)

Because these five strands share stops and toys, **five early slices** unlock the entire multi-act framework without blocking Act II household play:

| Priority | Proposed slice | Strand(s) & family | Stop & spine toy | Why this goes first |
| --- | --- | --- | --- | --- |
| **1** | **C1-I Anchor + C1.1 Smart vs. Rules** | C1-I, C1-II | `cafe` (Toy Shop) → `saules` (Bell Boat) | Zero external hard prereqs; extends already-live Bobbin ([642](../../../docs/specs/642-the-clockwork-window.md)) & Léon ([626](../../../docs/specs/626-leons-bell-boat.md)) directly; immediately creates a reusable instruction-card mechanic. |
| **2** | **L2.1 Sketchbook & Plan–Check Strip** | L2-I, L2-II | `cafe` (Story Loft) + Guide familiar | Builds directly onto just-shipped [670](../../../docs/specs/670-the-first-show.md) (First Show); establishes the Guide's Sketchbook and cross-world L2 micro-loop that every later strand's Test 3 can reuse. |
| **3** | **S4-I Anchor + S4.1 Layers & Poles** | S4-I, S4-II | `farm` (Postcard Wall) + Star-Whale ([656](../../../docs/specs/656-a-whale-over-willowbank.md)) | Zero external hard prereqs; gives the beloved star-whale a real curriculum spine and establishes the postcard wall + layer slider that carries Acts II–VI. |
| **4** | **H2-I Anchor + H2.1 Nile & Roman Water** | H2-I, H2-II | `paris` (Lucie's Bookstall, [628](../../../docs/specs/628-lucies-bookstall.md)) + `mill` | Zero external hard prereqs; activates Jane's two-visit history rotation and anchors the real-history flood thread (`spec 120 §9`) before Act IV needs it. |
| **5** | **S8-I Anchor + S8.1 Bank Strata (with S7-A/B) + S8.2 Wick's Sky** | S8-I, S8-II (+ S7 bridge) | `ferry` (Island Bank), `cafe` (Library Shelf), `woods`/`farm` (Wick, [646](../../../docs/specs/646-wicks-shadow-theatre.md)) | Clears the S7 rock/fossil/erosion external hard prereqs and `mt_K0mZxY2AM8` daylight bottleneck early so Acts III–VI deep-time and Coven Tower roof sky slices (`668`) have clean foundations. |

After those five Act II foundations, Acts III–VI roll out in parallel by act:
- **Act III wave:** `S4.2` (Floating Market origins & tide pools), `S8.3` (High-ford trackways), `S8.4` (Coven Roof scope — pairs with [668](../../../docs/specs/668-the-coven-tower.md) B3/B4), `H2.2` (Medieval villages & ancient trade), `C1.2` (Dot's Borrowed Parcel Sorter), `L2.2` (Bramble's Games Table strategy swap).
- **Act IV wave:** `S4.3` (Water engine & trophic cascades), `H2.3` (Athens/Rome voice & inclusion), `C1.3` (Noticeboard recommender & Gazette provenance), `C1.4` (Sorter bias & fairness), `L2.3` (Strategy Passport alongside Guide's change of mind).
- **Act V–VI wave:** `S4.4` & `S4.5` (Deep-sea/polar expedition + conservation trade-offs), `S8.5` & `S8.6` (Cladograms/palaeoart + deep clocks/exoplanets/orbits), `H2.4` & `H2.5` (Pyramids/Rosetta/Magna Carta + Keepers of Books beyond Europe & archaeology ethics), `C1.5` (Clever Tools Charter), `L2.4` & `L2.5` (Solid/Shaky/Not-Yet map + passing the Sketchbook to the new apprentice).

---

## 5. Pre-spec checks & open questions for owner / Brief I3

### 5.1 Upstream & programme reconciliation
- **Jane (`LESSONS.md` at `c29aa5a`, studied via spec 666 §7):** Studied only: teach with a worked example → guided practice → new context; stuck ladder leaving the learner's draft untouched; two-visit history rotation (`H2`). Bosses, medals, streaks, points, mastery locks, and Market drops are **not** adopted. No code or prose copied.
- **Marble (`96a7933` pin + `d0e6832` research cache):** All 270 pinned topics and all 295 incoming hard edges (289 internal, 6 external) verified programmatically. Misconceptions and representations from the 263 matched records are paraphrased into pratfalls and visual tools (CC BY-SA 4.0 respected; nothing copied verbatim). All 7 unmatched topics documented in §2.2; candidate IDs make no coverage or mastery claim.
- **Spec 49 & Spec 120:** Keeps all six dramatic acts, the single opening disaster, open destinations (no locks), separate farm vs. Library saves, explicit fiction vs. sourced-history labelling, no official moral winner in Act IV/VI trade-offs, and spec 49 §5.7's local-only data/audience boundary.

### 5.2 Open questions for owner & companion briefs
1. **Unmatched-topic policy before `REPIN`:** Confirm whether slice specs for S4 and S8 should keep citing the 4 hard-prereq bottleneck IDs (`mt_6Z42wJaKYG`, `mt_K0mZxY2AM8`, `mt_ZJu8s-Q1xa`, `mt_ZhKuYCbXz1`) paired with their research-backed sibling IDs until a formal `REPIN` updates `curriculum/marble/`.
2. **Handoff to Brief I3 (*Far places, honestly*):** `S4.2`/`S4.5` (Inuit, Sámi, Yanomami contemporary ecological knowledge and conservation trade-offs) and `H2.5` (Baghdad, Mali/Timbuktu, Song China, Goryeo Korea, and museum ethics) rely on I3's source-review protocol before any child-facing copy is drafted.
3. **Borrowed Parcel Sorter (`C1.2`–`C1.4`) vs. Library room `#post/sorter`:** Confirm whether Dot's world Post Office embeds a touch-first Phaser/panel version of [243](../../../docs/specs/243-borrowed-sorter.md)'s exact-match lookup core (sharing `*-core.mjs` logic with farm-owned marks) while keeping the Library room untouched.
4. **Coven Tower roof dependency (`S8.4` / `S8.6`):** Confirm that `S8.4`'s night-sky telescope mode layers onto [spec 668](../../../docs/specs/668-the-coven-tower.md) slice B3's roof telescope (so day = ribbons/valley, night = sky/planets/constellations) without requiring broom flight to reach the sky demo (`woods` night meadow remains an open alternative on foot, keeping spec 120 §11's no-lock rule).
5. **Guide's Sketchbook persistence (`L2.1`–`L2.5`):** Confirm that only closed-vocabulary codes (chosen bookmark, strategy-menu stamp, two-stop passport pair, Goal Card template code, and apprentice first-day tip code) persist on the farm save, while any optional child drawing stays strictly ephemeral for the open session per spec 666 §4.
