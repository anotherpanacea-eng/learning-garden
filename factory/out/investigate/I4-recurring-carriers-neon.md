# I4 · Recurring toys as carriers

**Investigation brief:** [Spec 667 §6](../../../docs/specs/667-task-factory.md) · **Seat:** Neon (independent Tier A-deep pass)  
**Pinned repo revision:** `a37581d5` (`origin/main`, 2026-12-13) · **Marble pin:** `96a7933` (1,590 topics across 26 strands / 54 domains) · **Pack inventory:** [`factory/packs.json`](../../../factory/packs.json) (119 packs + 11 kinds of play) · **Owner external audit checked:** transfer audit and strand/topic ledgers (kept outside the repo; aggregate counts cross-checked against `main`, no private notes imported).

**Input gap stated upfront:** [Spec 667 §6](../../../docs/specs/667-task-factory.md) notes that I4 normally reads `TOPIC-TRIAGE` outputs. At `a37581d5`, no `factory/out/topic-triage/` outputs exist on `main`. Rather than block or fabricate triage records, this memo derives a reproducible structural triage directly from [`curriculum/six-act-topic-plan.csv`](../../../curriculum/six-act-topic-plan.csv), [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv), [`factory/packs.json`](../../../factory/packs.json), the built world scenes in `dist/world/`, and the owner's external audit counts. When `TOPIC-TRIAGE` batches later run, their per-topic placements should bind directly into the seven carrier slots below.

**Scope boundary:** Investigation memo only. Changes no runtime code, saved state, existing specs, or deployments. Every carrier assignment is a planning proposal; no pack or topic counts as taught until a slice spec passes independent review and [Spec 666 §2](../../../docs/specs/666-learning-in-the-world.md)'s five tests in play.

---

## 1. Structural triage of the 1,590 topics and 119 packs

Before choosing carriers, three quantitative facts from `a37581d5` determine where the real screen-proliferation pressure sits:

1. **Huge authoring library, tiny world surface.** `curriculum/topic-coverage.csv` maps **109 of 1,590** pinned topics to built Library rooms (`dist/room-registry.mjs`, 125 routes). Meanwhile, `factory/packs.json` already references **1,307 distinct pinned topics** (**1,292** across 119 proposal packs and **65** across 11 kinds of play; 82.2% of the entire Marble pin). Building one bespoke screen per pack would recreate the 125-room Library silo inside `/world/` and multiply art, UI, offline-cache, and QA cost by an order of magnitude.
2. **Four strands hold 56% of all un-specced topics.** Only **283 of 1,590** pinned topics appear in zero packs or kinds in `factory/packs.json` — and **159 of those 283** sit in just four strands: **L3** (88/88 unreferenced), **L1** (37/37), **C1** (19/21), and **L2** (15/18). In mathematics, English, history, and science, the bottleneck is **not** inventing new lesson ideas; it is **folding existing packs onto shared world toys**. In L1, L2, L3, and C1, the bottleneck is **new encounter authoring** on recurring toys.
3. **Most of the valley's physical machinery already exists in `dist/world/`.** Playable world modules already exist for the cauldron (`cauldron.mjs`), café/market counter (`counter.mjs`, `orchard.mjs`, `birthday.mjs`, `supper-scene.mjs`), mill workbench & reed/flood post (`mill.mjs`, `reed.mjs`), shadow & night lamp (`shadow.mjs`, `moth.mjs`), garden & marsh field scenes (`garden-book.mjs`, `garden-scene.mjs`, `marsh-scene.mjs`, `whale.mjs`), clockwork window, bell boat & ribbons (`clockwork.mjs`, `bell-boat.mjs`, `ribbon-scene.mjs`), post & quay (`post-scene.mjs`, `quay.mjs`, `letter-cat.mjs`), Lucie's bookstall & archive glass (`bookstall.mjs`, `glass.mjs`, `archive-core.mjs`), and the Story Loft & square (`loft.mjs`, `square.mjs`, `celebration.mjs`).

---

## 2. Options considered and recommendation

| Option | Screen / toy architecture | Why chosen or rejected |
| --- | --- | --- |
| **A. Pack-per-room porting** | Give each of the 119 proposal packs its own world stop or sub-bench (as many packs originally proposed `#library/poles`, `#mill/snowwell`, `#loft/rainforest`, etc.). | **Rejected.** Explodes screen count, art budget, and save schema complexity; breaks [Spec 666 §2](../../../docs/specs/666-learning-in-the-world.md) Test 4 (children meet a bench once and never return to reuse its verb in a new way). |
| **B. Strict Spec 610 five-toy cap** | Restrict the world strictly to the original five principal toys (cauldron, workbench, kitchen counter, sign shop, post office). | **Rejected.** Leaves S4 far places, H2 historical worlds, C1 computing/AI, and L2/L3 reflective/performance strands squeezed onto awkward metaphors, forcing hacks or punting 5+ strands back behind the Library door. |
| **C. Seven recurring world carriers + two intentional boundaries (Recommended)** | Consolidate the entire valley into **7 recurring toys and situations** (within Spec 667 §6's 5–8 target) anchored on existing `valley.json` stops and built `dist/world/` modules, layering new modes/packs onto the same tactile verbs across Acts I–VI — while deliberately routing off-screen/human/specialist work to `kind-128` (*Out and About*) and the Library door. | **Recommended.** Accounts for all **119 packs** and **11 kinds** across 7 world carriers (plus `kind-128` off-screen and the Library door) without spawning one-visit benches, gives every strand from M1 through L3 an authentic physical handle, directly powers Test 4 (*a different use*) across acts, and stays honest about what screens cannot replace. |

---

## 3. The carrier map (seven recurring toys and situations)

Every carrier below reuses exact stop IDs from [`dist/world/content/valley.json`](../../../dist/world/content/valley.json) (`farm`, `woods`, `cafe`, `mill`, `ribbon`, `ferry`, `marsh`, `vadoalto`, `saules`, `paris`), names its built `dist/world/` foundation, lists its strand families across **Acts I–VI** from [`docs/six-act-strands.md`](../../../docs/six-act-strands.md), and lists the exact `factory/packs.json` IDs it absorbs.

---

### Carrier 1 · The Kitchen Counter, Cauldron & Market Till
- **Valley stops:** `cafe` (counter & birthday table), `farm` (cauldron & orchard stall), `vadoalto` (river market stall).
- **Built base:** `cauldron.mjs`, `counter.mjs`, `orchard.mjs`, `birthday.mjs`, `supper-scene.mjs`.
- **Core tactile verbs:** Scoop, pour, slice/partition equal shares, scale recipes, weigh/compare capacity, mix/heat/cool substances, count coins and make change, balance a simple stall ledger.
- **Strands carried:** **Primary:** `M1` (118), `M2` (57), `M3` (85), `S5` (40), `L1` (37). **Secondary:** `M5` (capacity/mass/money slice), `S2` (nutrition/digestion entry), **Spanish** market errands (`kind-117` at `vadoalto`).
- **Families per act:**
  - **Act I:** `M1-I` (count & compare ingredients), `M2-I` (equal groups & sharing), `M3-I` (equal shares, unit fractions in the cauldron), `M5-I` (compare capacity), `S5-I` (material properties), `L1-I` (needs/wants, pretend coins).
  - **Act II:** `M1-II` (place-value bundles, regrouping at the till), `M2-II` (arrays, remainders, birthday trays), `M3-II` (equivalent fractions, tenths/hundredths), `M5-II` (money & mass units), `S5-II` (states, heating/cooling, dissolving, reversible vs. irreversible baking), `L1-II` (change, costs/revenue, budget), `S2-II` (nutrition/digestion entry).
  - **Act III:** `M1-III` (decimal sums & inverse checks), `M2-III` (factors, multiples, multi-digit river orders), `M3-III` (mixed/improper, unlike denominators, ratio & unit rate for recipe scaling), `S5-III` (separating mixtures, conservation of mass, particle drawer), `L1-III` (fair trade, supply chains, marketing vs. information).
  - **Act IV:** `M1-IV` (choosing useful accuracy), `M2-IV` (decimal multiplication/division), `M3-IV` (fraction scaling & non-integer scale factors), `S5-IV` (elements/compounds, physical vs. chemical change), `L1-IV` (financial trade-offs, borrowing assumptions, enterprise ethics).
  - **Act V:** `M2-V` (efficient methods under constraints), `M3-V` (direct/inverse proportion, percentage change, compound units), `S5-V` (materials choices & energy in changes), `L1-V` (pitch/test a town stall or social enterprise).
  - **Act VI:** `M3-VI` (defend exchange allocation models), `L1-VI` (sustainable Vadoalto–Willowbank exchange plan).
- **Packs & kinds absorbed:** `pack-145`, `pack-148`, `pack-167`, `pack-168`, `pack-188`, `pack-190`, `pack-191`, `pack-196`, `pack-197`, `pack-198`, `pack-199`, `pack-200`, `pack-201`, `pack-209`, `pack-210`, `pack-211`, `pack-212`, `pack-235`, `kind-117` (market errands).
- **Five-test fit:** Naturally supplies Test 4 (*different use*) by moving the same fraction/ratio/coin mechanic from cauldron potions (`farm`) → birthday trays (`cafe`) → river-market orders (`vadoalto`); Test 5 marks stay on the café shelf, mended stalls, and orchard dishes.

---

### Carrier 2 · The Mill Workbench, Flood Post & Sky Lamp
- **Valley stops:** `mill` (workbench, waterwheel & flood post), `marsh` (low-fields bank), `woods` (Wick's night walk & shadow lamp).
- **Built base:** `mill.mjs`, `reed.mjs`, `shadow.mjs`, `moth.mjs`, `lantern-river.mjs`, `wick.mjs`.
- **Core tactile verbs:** Measure length/angle/time, cut/join/build ramps, levers, circuits, and bank models, change one variable in a controlled trial, read flood marks (including below zero) and weather instruments, move Wick's lamp to test shadows, light rays, day/night, and seasons.
- **Strands carried:** **Primary:** `M5` (137), `S1` (30), `S6` (80), `S7` (76), `S8` (sky/space half, ~42 of 71). **Secondary:** `M1` (negative numbers at the flood post), `M6` (weather/flood time-series), **Music/Sound** (`kind-115` acoustics link), **Cartography** (compass/scale/surveying).
- **Families per act:**
  - **Act I:** `M5-I` (lengths, shapes, turns), `S1-I` (observation vs. inference, supplied controlled model), `S6-I` (pushes/pulls, ramps, shadows, sound comparisons, simple circuits), `S7-I` (weather observations, water-path limits, rocks/soil), `S8-I` (sky observations).
  - **Act II:** `M5-II` (time, perimeter/area, symmetry), `S1-II` (choose comparison, units, record conditions), `S6-II` (friction, magnets, reflection, pitch vs. loudness, circuit behaviour), `S7-II` (water cycle, erosion, weather instruments, local records), `S8-II` (spin/orbit/seasons, moon models).
  - **Act III:** `M5-III` (coordinates, transformations, angles, conversions, map scale), `S1-III` (fair tests, change one factor, repeated trials), `S6-III` (force diagrams, speed-time, mechanisms, energy stores/transfers, sound travel), `S7-III` (weather vs. climate, atmosphere, rock cycle, tectonic evidence), `S8-III` (solar-system scale, telescope explanations).
  - **Act IV:** `M1-IV` (signed quantities / below zero on the flood post), `M5-IV` (nets, volume, constructions, similarity/scale maps), `S1-IV` (alternative explanations, correlation vs. cause, revise claims), `S6-IV` (balanced forces, qualitative circuits, ray diagrams), `S7-IV` (forecasts, uncertainty, flood-plan trade-offs, climate change), `S8-IV` (gravity & light evidence).
  - **Act V:** `M5-V` (circles, Pythagoras, surveying), `S1-V` (learner-chosen method, reliability, structured report), `S6-V` (quantitative work/efficiency/waves), `S7-V` (systems/feedback, plate boundaries, climate/hazard records), `S8-V` (stars/galaxies, competing models).
  - **Act VI:** `M5-VI` (navigation/engineering route plans), `S1-VI` (defend model limits), `S6-VI` (defend an engineered system), `S7-VI` (compare watershed designs using evidence), `S8-VI` (optional Mars/space expedition packs).
- **Packs & kinds absorbed:** `pack-139`, `pack-140`, `pack-141`, `pack-146`, `pack-147`, `pack-154`, `pack-155`, `pack-162`, `pack-163`, `pack-164`, `pack-169`, `pack-170`, `pack-172`, `pack-176`, `pack-177`, `pack-178`, `pack-179`, `pack-181`, `pack-182`, `pack-183`, `pack-184`, `pack-185`, `pack-186`, `pack-187`, `pack-189`, `pack-206`, `pack-207`, `pack-208`, `pack-228`, `pack-236`, `kind-124` (Bank Builder), `kind-126` (Shape Bench), `kind-115` (Rhythm Studio acoustic tie).
- **Five-test fit:** One workbench/lamp/post instrument cluster carries physics, earth science, sky models, and geometry from Act I planks through Act IV's flood-board debate and Act V's sky-watching night; lasting marks live on mended bridges, flood-post chalk marks, and the mill's energy book.

---

### Carrier 3 · The Field Notebook, Garden Beds & Globe Wall
- **Valley stops:** `farm` (four garden beds), `woods` (north woods), `marsh` (reeds & storm-cut bank), `ferry` (Dot's landing globe wall, from [I1 synthesis](I1-five-strands-synthesis.md)), `cafe` (Library stone shelf).
- **Built base:** `garden-book.mjs`, `garden-scene.mjs`, `marsh-scene.mjs`, `heron-pond.mjs`, `whale.mjs` (+ I1's globe wall & stone shelf).
- **Core tactile verbs:** Observe & tally in structured columns (true zero vs. blank), classify specimens with yes/no keys, build food-chain and food-web arrows (`food → eater`) and pull one link to test knock-on effects, order rock/fossil layers in the storm-cut bank, spin the globe to pin far-place postcards/biomes, run probability draws.
- **Strands carried:** **Primary:** `S2` (88), `S3` (85), `S4` (77), `S8` (fossils/deep-time half, ~29 of 71), `M6` (33). **Secondary:** `S1` (field records & observation vs. inference), `S7` (local seasonal records & soil).
- **Families per act:**
  - **Act I:** `S2-I` (basic needs, plant parts, animal groups, senses), `S3-I` (local organisms & habitat needs), `S4-I` (recognise habitats; compare pictured organisms), `S8-I` (fossils as traces; real dinosaurs vs. fictional dragons), `M6-I` (sort/record; simple tables & bars).
  - **Act II:** `S2-II` (life cycles, plant transport/reproduction, skeletons/organs), `S3-II` (classification keys, simple food chains), `S4-II` (ocean/polar/rainforest climate, adaptations, informed cultural accounts per I3), `S8-II` (rock-layer order, fossil formation), `M6-II` (scaled bars, blank vs. true zero in Dot's book).
  - **Act III:** `S2-III` (body systems, inheritance vs. environment, cells), `S3-III` (food webs, pollination, environmental change), `S4-III` (water/nutrient cycles, conservation, human relationships), `S8-III` (evidence for changes in life), `M6-III` (time graphs, means, likelihood & simple trials).
  - **Act IV:** `S2-IV` (photosynthesis, respiration, interdependence), `S3-IV` (energy transfer vs. matter cycling, biodiversity, sampling), `S4-IV` (ocean-climate links, habitat change, interventions), `S8-IV` (evolutionary trees, reconstructing past environments), `M6-IV` (choose representation, sampling, theoretical vs. experimental chance).
  - **Act V:** `S2-V` (variation, regulation, reviewed body packs), `S3-V` (selection, species distribution, ecosystem resilience), `S4-V` (deep ocean, acidification/current models, competing evidence), `S8-V` (dating limits, extinction explanations), `M6-V` (scatter graphs, correlation vs. causation, uncertainty).
  - **Act VI:** `S2-VI` (biological explanations), `S3-VI` (evaluate intervention trade-offs), `S4-VI` (source-reviewed expedition packs without caricature), `M6-VI` (qualified evidence claims).
- **Packs & kinds absorbed:** `pack-142`, `pack-143`, `pack-144`, `pack-149`, `pack-150`, `pack-151`, `pack-152`, `pack-153`, `pack-159`, `pack-160`, `pack-161`, `pack-166`, `pack-171`, `pack-173`, `pack-174`, `pack-175`, `pack-202`, `pack-203`, `pack-227`, `pack-229`, `pack-230`, `pack-231`, `pack-232`, `pack-233`, `pack-234`, `kind-116` (Field Guide Almanac), `kind-127` (Four Beds).
- **Five-test fit:** Reuses the exact same `food → eater` arrow board, dichotomous key tray, and field-tally sheet across Willowbank's meadow (`S3`), the Antarctic/Arctic/ocean/rainforest correspondence boxes (`S4`), and the Library fossil shelf (`S8`); marks collect on the globe wall (`ferry`), Dot's garden book (`farm`), and the stone shelf (`cafe`).

---

### Carrier 4 · The Clockwork Window, Bell Boat & Ribbon Gate
- **Valley stops:** `cafe` (toy-shop clockwork window), `ferry` (Léon's bell boat), `ribbon` (Bramble's gate).
- **Built base:** `clockwork.mjs`, `bell-boat.mjs`, `ribbon-scene.mjs`, plus `dist/borrowed-sorter-core.mjs`.
- **Core tactile verbs:** Lay out literal command/loop/branch cards, wind up Bobbin or steer the bell boat and trace every step, spot and fix a funny bug, select sorting features for the Guessing Owl and inspect exact vote tallies (seeing how biased training examples skew outputs), extend ribbon/tile sequences into algebraic rules, balance scales, formulas, and two-constraint graphs.
- **Strands carried:** **Primary:** `C1` (21), `M4` (25), `M7` (48). **Secondary:** `M2` (order of operations, multiplicative rules), `L2` (spotting patterns, checking work, debugging), **Programming beyond AI** extension (`kind-123`).
- **Families per act:**
  - **Act I:** `C1-I` (devices vs. computers vs. AI; literal step-by-step instructions), `M4-I` (repeating ribbon patterns, missing quantities), `M7-I` (model a situation, explain a move).
  - **Act II:** `C1-II` (data, features, classification, rules vs. learning), `M4-II` (generalise arithmetic patterns, balance/equality, systematic listing), `M7-II` (choose representation, show reasoning, check & revise), `L2-II` (plan steps & explain method).
  - **Act III:** `C1-III` (AI mistakes, humans vs. machines, recommendations, privacy choices), `M4-III` (words to expressions/formulas, tables & ordered pairs), `M7-III` (multi-step strategy, generalise patterns), `L2-III` (compare strategies, learn from an error).
  - **Act IV:** `C1-IV` (bias, fairness tests, filter bubbles, synthetic media), `M4-IV` (substitution, like terms, linear equations/inequalities), `M7-IV` (critique arguments, find counterexamples), `L2-IV` (transfer deliberately).
  - **Act V:** `C1-V` (design/test fair rules, evaluate AI claims & environmental/social impacts), `M4-V` (sequences, *n*th term, linear graphs/gradient, rearranging formulas), `M7-V` (construct arguments, compare models & assumptions).
  - **Act VI:** `C1-VI` (responsible collaboration; programming extension), `M4-VI` (two constraints & intersections), `M7-VI` (defend mathematics in a self-directed project).
- **Packs & kinds absorbed:** `pack-192`, `pack-193`, `pack-194`, `pack-195`, `pack-204`, `pack-205`, `kind-121` (Games Table logic puzzles), `kind-123` (Clockwork Mill), plus `pack-138`'s procedure-card bridge and [I1's C1 sequence](I1-five-strands-synthesis.md).
- **Five-test fit:** Directly connects Bobbin's window cards (`cafe`) → Léon's bell boat routes (`ferry`) → Bramble's ribbon rules (`ribbon`), making Test 4 transfer unmistakable; working card rows and ribbon rules remain pinned in the window and gate.

---

### Carrier 5 · The Sign Shop, Post Office & Correspondence Desk
- **Valley stops:** `cafe` (square sign shop & town noticeboard), `saules` (Léon's French post), `vadoalto` (Nuria's Spanish river post), `ferry` (courier postbag).
- **Built base:** `post-scene.mjs`, `letter-cat.mjs`, `quay.mjs`, `first-page.mjs` (plus planned Sign Shop letter blocks from [Spec 610 §11](../../../docs/specs/610-world-on-an-engine.md)).
- **Core tactile verbs:** Snap letter/grapheme/morpheme blocks with adult-recorded phonics audio, assemble and punctuate sentences/clauses/dialogue, choose register and precise words for a named recipient, draft and revise notices, manifests, and Willowbank Gazette pages, decode and reply to Spanish/French postcards using glossed phrase tiles.
- **Strands carried:** **Primary:** `E1` (52), `E2` (96), `E4` (38). **Secondary:** **Spanish** & **French** extensions, **Visual Art & Design** (`kind-125`), **Keyboarding/Transcription** extension.
- **Families per act:**
  - **Act I:** `E1-I` (sound-letter blending/segmenting on shop signs), `E2-I` (complete sentences, boundaries, questions, word meanings), `E4-I` (sequence & revise a short message for its reader).
  - **Act II:** `E1-II` (alternative graphemes, syllables, inflections), `E2-II` (clauses, pronouns, tense, dialogue punctuation, roots/affixes), `E4-II` (paragraphs, instructions, plan/draft/revise).
  - **Act III:** `E1-III` (morphology/etymology, exception spellings), `E2-III` (paragraph cohesion, expanded syntax, register), `E4-III` (genre/form/tone, note-taking/paraphrase, elementary bibliography), **Spanish/French** cross-river correspondence.
  - **Act IV:** `E1-IV` (subject words, dictionary checks, spelling revision), `E2-IV` (modals, relative clauses, active/passive voice, figurative language), `E4-IV` (evidence-led argument with counterclaims for the Gazette/meeting).
  - **Act V:** `E1-V` (apply spelling strategies in longer writing), `E2-V` (sentence rhythm, punctuation for effect, connotation), `E4-V` (sustained research/narrative, pacing, revision).
  - **Act VI:** `E1-VI` (unfamiliar meaningful words), `E2-VI` (language choices for a real audience, dialect respect), `E4-VI` (publish a self-authored page for the next Keeper; human-read, never auto-graded).
- **Packs & kinds absorbed:** `pack-250`, `pack-251`, `pack-252`, `pack-254`, `pack-255`, `pack-256`, `pack-258`, `pack-259`, `pack-260`, `pack-262`, `pack-263`, `pack-264`, `pack-266`, `pack-268`, `pack-269`, `pack-271`, `pack-274`, `pack-277`, `pack-278`, `kind-117` (River Market Spanish correspondence), `kind-125` (Sign Painter).
- **Five-test fit:** Every piece of writing goes somewhere real in the valley — a shop sign stays hung on the mended storefront, a postcard crosses the river to `vadoalto` or `saules`, and a notice/Gazette page stays posted in the square.

---

### Carrier 6 · Lucie's Bookstall, Magnifying Glass & Travelers' Archive Drawer
- **Valley stops:** `paris` (Lucie's bookstall & Travelers' Archive), `cafe` (Library reading corner).
- **Built base:** `bookstall.mjs`, `glass.mjs`, `archive-core.mjs`, `windows.mjs`, `cat-counter.mjs`.
- **Core tactile verbs:** Sweep the magnifying glass over real photographs, objects, and texts; separate what is directly visible from inference; inspect origin labels (*who, when, for whom, how did they know?*); place dated events on a parallel timeline rail; sort details into *agree / disagree / only one mentions* across two accounts; read at Short, Longer, or Keeper's-note length and quote supporting evidence.
- **Strands carried:** **Primary:** `H1` (7), `H2` (83), `E3` (79). **Secondary:** `H2-VI` beyond-pin historical extensions (per I3), `M1`/`M5` historical numerals & calendars (`pack-133`, `pack-134`, `pack-138`), **French** archive readings.
- **Families per act:**
  - **Act I:** `H1-I` (object/photo vs. inference; event order), `H2-I` (sourced entry stories; myth vs. history), `E3-I` (read/hear, sequence, explicit detail vs. inference).
  - **Act II:** `H1-II` (creator, time, purpose; check accounts), `H2-II` (everyday life, geography, chronology — e.g., Egypt's Nile year), `E3-II` (main ideas, causal links, motives, text features).
  - **Act III:** `H1-III` (evidence vs. interpretation, corroboration, missing voices), `H2-III` (trade, power, artefacts & comparison — under Jane's 2-visit rotation), `E3-III` (summarise, compare accounts, quote evidence).
  - **Act IV:** `H1-IV` (historical context, continuity/change, causal limits), `H2-IV` (inclusion/exclusion, conquest, whose sources survive — e.g., Athens & Rome), `E3-IV` (evaluate reasoning, relevant/sufficient evidence, narrator perspective).
  - **Act V:** `H1-V` (research across incomplete/conflicting records), `H2-V` (causes/legacy, archaeology & museum ethics), `E3-V` (whole texts, theme, structure, unreliable narration).
  - **Act VI:** `H1-VI` (qualified public account; no fictional-town substitute for history), `H2-VI` (beyond-Europe source-reviewed packs — Baghdad, Mali/Timbuktu, Song China — plus non-pinned extensions), `E3-VI` (synthesise sources across sustained works).
- **Packs & kinds absorbed:** `pack-133`, `pack-134`, `pack-135`, `pack-136`, `pack-137`, `pack-138`, `pack-156`, `pack-157`, `pack-158`, `pack-165`, `pack-180`, `pack-257`, `pack-261`, `pack-265`, `pack-267`, `pack-270`, `pack-272`, `pack-273`, `kind-122` (Lost and Found mystery-evidence board).
- **Five-test fit:** One glass-and-drawer interaction handles Paris 1910, Ancient Egypt, Athens, Rome, Medieval Europe, Keepers of Books beyond Europe, and Willowbank's Act IV flood accounts — proving Test 4 across both history and literature, with provenance cards filed in Lucie's drawer and soft 2-visit world rotation on return.

---

### Carrier 7 · The Story Loft, Town Meeting & Guide's Sketchbook
- **Valley stops:** `cafe` (Story Loft & town square meeting), `farm` (supper table), plus Mira's sketchbook carried as a cross-world pause tool.
- **Built base:** `loft.mjs`, `celebration.mjs`, `ask-around.mjs`, `square.mjs`, `morning.mjs`, `evening.mjs`.
- **Core tactile verbs:** Arrange picture/cue cards into a running order, rehearse and revise a show or spoken explanation (performed aloud to a real person, never audio-recorded), place competing town-plan cards beside their stated costs and neighbour objections (Act IV meeting), open Mira's sketchbook to inspect a mistake, compare two strategies, and decide voluntarily what helps next.
- **Strands carried:** **Primary:** `E5` (21), `L2` (18), `L3` (88). **Secondary:** `E4` (oral composition & revision), `M7` (explaining & defending reasoning aloud).
- **Families per act:**
  - **Act I:** `E5-I` (listen, ask questions, retell with an adult at supper), `L2-I` (notice confusion, ask for help, check and try again — modelled by the guide in every Test 3 demo), `L3-I` (name fictional feelings, kindness, turn-taking, calm strategies).
  - **Act II:** `E5-II` (give directions, rehearse & perform the first show), `L2-II` (plan steps, explain a method in the Loft — landed I1 playtest), `L3-II` (perspective, cooperation, group roles, consequences).
  - **Act III:** `E5-III` (present, build on others, audience awareness), `L2-III` (choose & compare strategies, learn from an error), `L3-III` (feedback, fairness/equity, changing relationships, bias).
  - **Act IV:** `E5-IV` (structured discussion & evidence-based response at the low-fields meeting), `L2-IV` (deliberate transfer, voluntary reflection on understanding), `L3-IV` (conflict repair, evidence vs. value disputes, representing objections fairly — Bramble is allowed to be right).
  - **Act V:** `E5-V` (lead purposeful discussion, travelling show to Vadoalto), `L2-V` (identify knowledge gaps, set & revise voluntary project goals), `L3-V` (uncertainty, habits & competing values in facilitated discussion).
  - **Act VI:** `E5-VI` (public welcome & explanation), `L2-VI` (project ownership with help always open; **zero grit score**), `L3-VI` (negotiate a shared future; **zero empathy/personality inference**).
- **Packs & kinds absorbed:** `pack-253`, `pack-275`, `pack-276`, `kind-121` (strategy reflection), plus [I1's L2 progression](I1-five-strands-synthesis.md).
- **Five-test fit:** Directly houses the landed Act II first-show playtest (`L2-E1` / `E5-II`) and Act IV's town meeting, while preserving strict privacy and non-judgmental boundaries (drawings ephemeral, spoken performance unrecorded, zero diligence/empathy counters).

---

## 4. Complete 26-strand coverage & pack-authoring deficit summary

Every pinned Marble strand (all 26 strands, 1,590 topics) maps cleanly to one primary carrier, with secondary bridges where concepts genuinely cross toys.

| Strand | Topics | Mapped today (`topic-coverage.csv`) | In `packs.json` | Primary carrier | Secondary carrier(s) | Main bottleneck |
| --- | ---: | ---: | ---: | --- | --- | --- |
| **M1** Whole-number & additive | 118 | 15 | 113 | **C1** Counter/Till | C2 (below zero), C6 (numerals) | Fold packs onto C1 |
| **M2** Multiplicative structure | 57 | 11 | 45 | **C1** Counter/Till | C4 (order/rules) | Fold packs onto C1 |
| **M3** Fractions, decimals, ratio | 85 | 17 | 77 | **C1** Counter/Till | C2 (scale) | Fold packs onto C1 |
| **M4** Patterns, algebra, functions | 25 | 0 | 24 | **C4** Clockwork/Ribbon | C2 (formulas) | Fold packs onto C4 |
| **M5** Space, geometry, measurement | 137 | 19 | 130 | **C2** Mill Workbench | C1 (capacity/money) | Fold packs onto C2 |
| **M6** Data, statistics, chance | 33 | 4 | 32 | **C3** Field Notebook | C2 (instrument graphs) | Fold packs onto C3 |
| **M7** Mathematical practices | 48 | 2 | 46 | **C4** Clockwork/Ribbon | C7 (explain aloud) | Fold packs onto C4 |
| **E1** Word reading & spelling | 52 | 1 | 49 | **C5** Sign Shop/Post | *Gap: paper handwriting* | Record phonics audio + fold |
| **E2** Grammar & vocabulary | 96 | 3 | 91 | **C5** Sign Shop/Post | C6 (word study in texts) | Fold packs onto C5 |
| **E3** Reading & interpretation | 79 | 6 | 66 | **C6** Bookstall/Archive | C5 (letters/Gazette) | Fold packs onto C6 |
| **E4** Composition & revision | 38 | 4 | 23 | **C5** Sign Shop/Post | C7 (oral composition) | Fold + author Act IV–VI |
| **E5** Speaking & performance | 21 | 0 | 20 | **C7** Story Loft/Meeting | *Gap: live human talk* | Adapt `pack-276` + off-screen |
| **S1** Scientific inquiry | 30 | 6 | 28 | **C2** Mill Workbench | C3 (field records) | Fold packs onto C2 |
| **S2** Organisms, cells, body | 88 | 1 | 76 | **C3** Field Notebook | C1 (nutrition); *Gap: lab/body* | Fold packs onto C3 |
| **S3** Ecology & classification | 85 | 8 | 69 | **C3** Field Notebook | — | Fold packs onto C3 |
| **S4** Biomes & ocean | 77 | 0 | 72 | **C3** Globe Wall/Notebook | C1 (food chains/supply) | I3 source panel + fold |
| **S5** Matter & materials | 40 | 3 | 39 | **C1** Cauldron/Counter | C2 (materials); *Gap: wet lab* | Fold packs onto C1 |
| **S6** Forces, energy, waves | 80 | 3 | 76 | **C2** Mill Workbench | — | Fold packs onto C2 |
| **S7** Earth, water, weather | 76 | 0 | 67 | **C2** Mill/Flood Post | C3 (seasonal logs) | Fold packs onto C2 |
| **S8** Deep time, fossils, space | 71 | 1 | 69 | **C2** (sky) & **C3** (fossils) | C6 (timelines) | S7 rock/fossil bridge + fold |
| **H1** Historical inquiry | 7 | 3 | 7 | **C6** Bookstall/Archive | C2 (flood ledger) | Fold packs onto C6 |
| **H2** Historical worlds | 83 | 0 | 83 | **C6** Bookstall/Archive | C3 (globe location) | I3 source panel + rotation |
| **C1** Computing & AI literacy | 21 | 1 | 2 | **C4** Clockwork/Owl | C6 (`pack-138` steps) | **New authoring** (19 un-specced) |
| **L1** Money & enterprise | 37 | 1 | 0 | **C1** Market Till | C7 (enterprise pitch) | **New authoring** (37 un-specced) |
| **L2** Learning practices | 18 | 0 | 3 | **C7** Loft/Sketchbook | C4 (debugging/patterns) | **New authoring** (15 un-specced) |
| **L3** Self & community | 88 | 0 | 0 | **C7** Town Meeting/Supper | *Gap: human reflection* | **New authoring** + strict non-scoring |
| **Total** | **1,590** | **109** | **1,307** | **7 carriers** | — | — |

**Extension pathways outside Marble (`docs/six-act-strands.md`):** French & Spanish → **C5** (correspondence) + **C1** (`vadoalto` market) + **C6** (archive texts); Cartography → **C2** & **C3**; Visual Art/Design → **C5** (`kind-125`); Keyboarding → **C5**; Programming beyond AI → **C4** (`kind-123`); Music/Sound → **C2** acoustics link + Library Bell Studio (`kind-115`).

---

## 5. Gaps no carrier covers (and where they belong)

An honest carrier map must draw a hard line around learning that **no screen toy in Willowbank should pretend to absorb**. Attempting to cram these seven areas into the seven world carriers would either fake mastery, break privacy rules, or degrade into click-through quizzes.

| Gap class | Affected strands / topics | Why no world carrier can cover it honestly | Where it belongs instead |
| --- | --- | --- | --- |
| **1. Physical handwriting & paper transcription** | `E1` (*Handwriting & Transcription*, 5 pinned topics: pencil grip, capital/letter formation, digits 0–9, joining letters). | Fine-motor paper writing cannot be observed or taught authentically by tapping blocks on an iPad screen. | **Adult-observed paper work** via `kind-128` (*Out and About* / off-screen grown-up prompts); never a story gate ([Spec 49](../../../docs/specs/49-six-act-curriculum.md)). |
| **2. Live human conversation, debate & community performance** | `E5` (*Speaking & Listening*, 21 topics) and spoken *say-why* prompts across all strands. | Carrier 7 can cue and rehearse a show or town discussion, but a screen cannot genuinely listen, respond to nuance, or assess spoken clarity without violating the no-child-recording rule. | **Human audience at home** (reading/performing to a grown-up or sibling), unrecorded and ungraded (`pack-276`, Spec 666 §3). |
| **3. Personal emotional, social & health reflection** | `L3` (88 topics, 0 packs in `packs.json`) & `S2` personal health/body topics. | Carrier 7 can host fictional character dilemmas and town-meeting trade-offs, but a child's own feelings, friendships, self-regulation, or body/health disclosures must **never** be logged, inferred, or scored by software (`L3-VI`, `S2-VI`). | **Facilitated human conversation** prompted gently by fictional story beats; zero persistence of personal disclosures or empathy scores. |
| **4. Real-world physical labs, microscopy, wet chemistry & field safety** | `S1` real-world sampling variability, `S2` real microscopy (`pack-160`), `S5` acids/alkalis/reactions & lab apparatus (`S5-VI`), `S7` real-world flood/hazard safety (`S7-VI`). | Model outputs are never field evidence (`S1-VI`), digital slides are not physical microscopes, chemistry apparatus carries physical safety rules, and toy rain trays must never serve as safety/evacuation guidance. | **`kind-128` (*Out and About*)** adult-supervised off-screen experiments (e.g., paper drying, blubber glove, kitchen ice-melt) + **Library door** subject-reviewed specialist packs for lab chemistry. |
| **5. Sustained whole-book reading & long-form independent composition** | `E3-V/VI` (whole books) & `E4-V/VI` (sustained research/narrative). | World scenes honor the 2-minute play budget ([Spec 610 §10](../../../docs/specs/610-world-on-an-engine.md)); long books and multi-page essays belong on paper or a calm reader, with human feedback rather than prose auto-graders. | **Real books & paper/keyboard drafts** paired with the Library door (`dist/world/library-door.mjs`) and Act V/VI Keeper's Desk prompts. |
| **6. Beyond-pin curriculum extensions** | `H2-VI` non-European worlds outside `mt_eosO26KE-Z`, `C1` full programming beyond the 21-topic AI pin, fluent **French/Spanish** speech, **Music** performance (`kind-115`), **Visual Art** studio (`kind-125`). | The pinned Marble graph does not contain these curricula, and some (musical timbre, spoken language fluency, artistic craft) depend on real instruments, human ears, or dedicated audio pipelines. | Explicit extension pathways (`docs/six-act-strands.md`), Spec 117 language/transcribe-back panels, and the Library door (Bell Studio) where world toys only touch the entry slice. |
| **7. Specialist advanced mathematics & physics stretches** | `M1` infinity, `M4` quadratics, `M5` trigonometry, `S6` quantitative circuit equations/motors/thermal math, `S8` radiometric dating & orbital mechanics. | Require symbolic notation, multi-step algebraic manipulation, and focused calm desk space that fight Willowbank's 12-word-before-touch world toy budget. | **Library door / Keeper's Desk** specialist packs linked from Act V–VI as optional stretch work, never blocking the valley story. |

---

## 6. Recommended consolidation and build sequence

Instead of building seven new systems from scratch, prioritize **reusing what is already running in `dist/world/`** and closing the biggest strand deficits in order:

1. **Prove Carrier 7 + Carrier 1 + Carrier 3 in Act II (already in motion):** Land the Act II milestone ([Spec 666 §3](../../../docs/specs/666-learning-in-the-world.md)) and the landed I1 Loft playtest (`L2-E1` / `E5-II` on **C7**), reconciling `orchard`/`birthday` (**C1**) and `garden-book` (**C3**). This proves the 5-test return loop on three already-built carriers before adding new UI.
2. **Unlock the four high-leverage existing shells for the homeless strands:**
   - **C6** (`bookstall.mjs` / `glass.mjs` at `paris`) → `H2-E1` (Nile/Egypt) + `H1` sourcing, then `I3-3` (Keepers of Books beyond Europe) after the I3 source panel.
   - **C4** (`clockwork.mjs` / `bell-boat.mjs`) → `C1-E1` (Bobbin's parcel) + `M4`/`M7` ribbon rules; starts closing C1's 19-topic authoring deficit.
   - **C3** (add the lightweight globe wall at `ferry` + Library stone shelf at `cafe`) → `S4-E1`, `S8-E1` (fossils), and `I3-1`/`I3-2` after community/source review.
3. **Wire the two remaining Spec 610 literacy/engineering anchors:**
   - **C2** (`mill.mjs` / `reed.mjs` / `shadow.mjs`) → fold S7 rocks/fossils bridge (`mt_mwirOvigWD`, `mt_bqL8DD1SbV`) first so S8 fossil layers unlock cleanly, then fold M5/S6/S7 packs.
   - **C5** (Sign Shop letter blocks + `post-scene.mjs` / `quay.mjs`) → once adult-recorded phonics audio lands (brief 55), **C5** unlocks 19 already-authored English packs (`pack-250`–`pack-278`) plus Spec 117 Spanish/French correspondence.
4. **Author targeted packs for the three under-specced life strands:** Only after `C1`, `C4`, and `C7` prove return play, commission lightweight world-native packs for **L1** (37 un-specced topics on **C1** Market Till), **L2** (15 un-specced on **C7** Loft/Sketchbook), and **L3** (fictional town-meeting dilemmas on **C7**, strictly non-scoring).

---

## 7. Pre-spec checks and open owner questions

### Pre-spec checks
- **Programmatic inventory check (`a37581d5`, `96a7933`):** Verified all 26 strands (1,590 topics), `topic-coverage.csv` (109 mapped), `factory/packs.json` (119 packs + 11 kinds covering 1,307 distinct topics; 283 unreferenced), every cited `pack-*` and `kind-*` ID, and every `valley.json` stop ID (`farm`, `woods`, `cafe`, `mill`, `ribbon`, `ferry`, `marsh`, `vadoalto`, `saules`, `paris`).
- **Owner external audit reconciled:** Aggregate strand counts and candidate-home findings align with the external transfer audit and strand ledger without copying private notes or paths into the repo.
- **Guardrails verified:** Zero age/grade wording, zero personal identifiers, zero mastery locks/points/medals/timers/grit scores/empathy inference, and explicit separation of off-screen human work (`kind-128`) and Library-door specialist work from the seven world carriers.

### Open owner questions (with recommended defaults)
1. **Adopt the 7-carrier ceiling as a Spec 667 `PACK-RECON` rule?** Require every future `PACK-RECON` output to assign a pack to one of these 7 carriers, `kind-128` (off-screen), or the Library door — and require explicit owner sign-off before adding an 8th world toy? **Default: yes.**
2. **Treat `S8` as split across two existing carriers (`C2` sky lamp + `C3` fossil shelf/bank) rather than creating an 8th observatory/dig toy?** **Default: yes** (matches Spec 666 §4 and avoids an extra screen).
3. **Prioritize `TOPIC-TRIAGE` on the 283 un-specced topics (`L3`, `L1`, `C1`, `L2`) before triaging the 1,307 topics already covered by `factory/packs.json`?** **Default: yes for `C1`, `L1`, `L2` (and a lightweight privacy-bounded pass for `L3`), since math/English/science/history already have 119 packs ready for `PACK-RECON`.**
4. **Keep `kind-115` (Bell Studio / Rhythm) behind the Library door with only an acoustic bridge on `C2` Mill Workbench?** **Default: yes** (until I2 rules on all eleven kinds of play).
