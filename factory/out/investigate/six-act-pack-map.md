# Six-Act Pack, Carrier & Prerequisite Map

**Planning proposal · 14 December 2026.** Pinned at `main` `fc1a42ba` and Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Companion machine-readable table: [`six-act-pack-map.json`](./six-act-pack-map.json). Companion `L1` + `L3` story weave: [`L1-L3-story-weave.md`](./L1-L3-story-weave.md).

**Scope & honesty boundary.** This memo assigns candidate Acts I–VI and carrier families across all **119 proposal packs**, **11 kinds of play**, and **93 unplaced core-subject topics** (joining with [`I1`](./I1-five-strands-synthesis.md), [`I3`](./I3-far-places-synthesis.md), [`I4`](./I4-recurring-carriers-synthesis.md), [`clockwork.json`](../topic-triage/clockwork.json), [`market.json`](../topic-triage/market.json), and [`L1-L3-story-weave.md`](./L1-L3-story-weave.md) to account for all **1,590 / 1,590** pinned topics). It changes no runtime code, save schemas, or specs, and establishes **no** coverage, mastery, or teaching claims. Every assignment remains a candidate pending owner selection and per-slice review under [Spec 49](../../../docs/specs/49-six-act-curriculum.md) and [Spec 667](../../../docs/specs/667-task-factory.md).

## 1. Executive load balance across Acts I–VI

Today [`six-act-topic-plan.csv`](../../../curriculum/six-act-topic-plan.csv) still leaves all `1,590` rows unassigned to an act, and [`topic-coverage.csv`](../../../curriculum/topic-coverage.csv) maps `109` topics solely to Library benches (`0` citing `dist/world/`). Grouping the `1,590` topics by pack/carrier and verifying all **`2,025`** pinned hard prerequisite edges shows a clean, spiral six-act architecture with **zero hard-prerequisite window inversions (`0 / 2,025`)**:

| Act | Story spine ([Spec 120](../../../docs/specs/120-keeper-of-the-ways.md)) | New pack/kind entries (World / Library / Mixed) | Spiral revisits from earlier acts | Unplaced core topics folded in | `L1` topics | `L3` topics (Story / Family) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **I** | Storm recovery, first repairs, hearth & farm | **21** (16 / 5 / 0) | 0 | 13 | 3 | 14 / 1 |
| **II** | Market, town book, show & reusable toys open | **46** (34 / 6 / 6) | 18 | 18 | 13 | 21 / 0 |
| **III** | Crossing Willow Bridge, coast parcels & far worlds | **33** (29 / 4 / 0) | 31 | 14 | 10 | 14 / 3 |
| **IV** | Two accounts of the flood, town meeting & rules | **19** (17 / 2 / 0) | 44 | 18 | 5 | 13 / 1 |
| **V** | Independent inquiry, project plans & deeper models | **6** (6 / 0 / 0) | 41 | 21 | 4 | 9 / 4 |
| **VI** | Capstone synthesis, crossroads & doors left open | **5** (5 / 0 / 0) | 13 | 9 | 2 | 3 / 5 |

### Three structural findings from the load check

1. **Act II carries the heaviest new-entry surge (`46` rows: `34` world, `6` Library, `6` kinds/mixed).** Almost every reusable Willowbank toy opens in Act II, while Acts IV–VI are primarily **spiral revisits** (`44`, `41`, and `13` revisits) on those same toys. That quantitatively validates [`I4`](./I4-recurring-carriers-synthesis.md): scaling through content variations on the six built toy families avoids building dozens of one-off Act II screens.
2. **Wide-span packs are spirals, not single-act drops.** `78` hard edges cross a pack’s *entry* act because many proposal packs bundle foundational and advanced topics together (e.g., `pack-196` spans `42` fraction topics; `pack-212` spans `42` arithmetic topics). Giving those packs explicit **revisit acts** brings hard-prerequisite window inversions across all `2,025` pinned edges to **`0`**.
3. **Six concrete pack-boundary surprises uncovered by the crosswalk** (every one would cause a prerequisite inversion if its pack were built only in its entry act):
   - `pack-167` (*Mending Shed*, Act I) bundles `mt_zsYW61cn_q` (*The Reactivity Series*), which hard-needs `mt_Sc_SorJhXW` (`pack-168`, Act IV) and `mt_v0K6GRi4ZL` (`pack-235`, Act V) → **split/revisit in Act V** or relocate `mt_zsYW61cn_q` to `pack-235`.
   - `pack-140` (*Old Weather Station*, Act II) bundles `mt_DbI1kNg_0R` (*Climate Change Basics*), which hard-needs `mt_fkcxpeYP85` (*The Atmosphere*, `pack-228`, Act III) → **Act IV revisit** on the weather station.
   - `pack-133` (*Long Line*, Act II) bundles `mt_1badik7iKJ` (*Scale and similar shapes*, upper), which hard-needs `mt_2OtRUM_0zW` (`pack-206`, Act V) → **Act V revisit** on the timeline bench.
   - `pack-273` (*Two Stories of One Flood*, Act IV spine) bundles `mt_E_OryWIYkn` (*Narrator’s Point of View*), which hard-needs `mt_KmPZ5diLEP` (*Character Traits and Motivation*, `pack-272`) → **start `pack-272` in Act III** (revisiting in Acts V–VI).
   - `pack-170` (*Restless Ground*, Act III–IV) bundles `mt_rML9unnd9x` (*Famous Eruptions & Pangaea*), which hard-needs `mt_XG4RqUIXm8` (*Pompeii & Vesuvius*, currently parked in `pack-233` at Act V) → **Act V revisit** on `pack-170` or relocate Pompeii to Act III’s Rome/Vesuvius arc (`pack-157`).
   - `pack-155` (*Question Bench*) and `pack-277` (*For the Next Keeper*) hold foundational `S1` and `E4` prerequisites (`mt_XirhnAB6Ye`, `mt_82KKv0Fca3`, `mt_FW9_8F52bw`, `mt_OyOYHlZ2_T`) needed by earlier observation/writing topics → **open early footholds in Act I (`pack-155`) and Act III (`pack-277`)** before their Act IV–VI capstones.

*(Note: [`I3`](./I3-far-places-synthesis.md)’s existing Spec 49 §8 documented exception for `mt_eosO26KE-Z` *Medieval Worlds Beyond Europe* → `mt_Zy-CKUkq34` *The Crusades* stays governed by `I3` and is unchanged by this map; both sit inside Acts III–IV.)*

## 2. Complete 130-row Six-Act pack and kind map

Every row from [`factory/packs.json`](../../packs.json) (`119` packs + `11` kinds of play), grouped by **Entry Act**, preserving [`I4`](./I4-recurring-carriers-synthesis.md)’s 17-row Library boundary and six Willowbank carrier families.

### Act I · After the Storm (21 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-145` | 145. The Baker's Window: changes you can undo and changes you can't | world: Pour, combine or pay | II | 14 | S5 | Baker’s Window: reversible vs irreversible changes during baking |
| `pack-149` | 149. The Orchard Year: how plants work, through one orchard's seasons | world: Observe and record | II, IV | 13 | S2 | Orchard Year: plant parts & seasons from Act I recovery through Act IV |
| `pack-151` | 151. The Meadow Comes Back: a flooded water-meadow recovers, one survey at a time | world: Observe and record | II, IV | 13 | S2, S3 | Meadow Comes Back: flooded water-meadow survey across recovery |
| `pack-155` | 155. The Question Bench: a thinking toolkit for asking, testing and changing your mind | world: Observe and record | II, IV, V | 14 | S1 | Question Bench: simple asking/observing (Act I–II) through testing & changing your mind (Act IV–V) |
| `pack-166` | 166. The Valley Animal Book: homes, nights, signals and keeping animals safe | world: Observe and record | II | 9 | S3 | Valley Animal Book: local homes, nocturnal life & care after the storm |
| `pack-167` | 167. The Mending Shed: materials for every job | world: Measure and fit | II, V | 12 | S5 | Mending Shed: storm-repair materials (Act V revisit/split for Reactivity Series) |
| `pack-183` | 183. The Stamp Drawer: sorting shapes by what they have | world: Order, repeat or predict | II | 16 | M5 | Stamp Drawer: sorting 2D shapes by properties |
| `pack-184` | 184. The Grain Loft: solids, their faces and how much they hold | world: Pour, combine or pay | III | 19 | M5 | Grain Loft: 3D solids, faces & volume |
| `pack-196` | 196. Fair Shares: fractions as numbers at the pie counter | world: Pour, combine or pay | II, III, IV | 42 | M1, M2, M3, M5, M6, M7 | Fair Shares: fractions as numbers from halves to equivalence |
| `pack-204` | 204. First Problems: Pip's puzzle basket of town jobs | world: Pour, combine or pay | II | 13 | M7 | First Problems: short everyday town word problems |
| `pack-208` | 208. The Measuring Walk: lengths, weights and good guesses | world: Measure and fit | II, III | 15 | M5 | Measuring Walk: lengths, weights & estimation around the valley |
| `pack-209` | 209. Market Till: dollars and cents, bills, change and best buys | world: Pour, combine or pay | II | 11 | M1, M5, M7 | Market Till: coins, bills, making change & best buys |
| `pack-211` | 211. The Hundreds House: place value to 1000 | world: Pour, combine or pay | II | 22 | M1 | Hundreds House: place value to 1000 |
| `pack-251` | 251. Dot's First Postcards: spaces, capitals for names, days and I, letter families, tricky words and a line from dictation | world: Inspect a source | II | 13 | E1, E2 | Dot’s First Postcards: spacing, capitals & first sentences |
| `pack-253` | 253. Supper-Table Talk: describing, wondering, opinions with reasons, turns, listeners and retelling | world: Rehearse and project | II, VI | 7 | E5 | Supper-Table Talk: speaking, listening, turns & retelling |
| `pack-257` | 257. Re-shelving the Library: book parts, kinds of texts, main topics, notes, linked ideas and why authors write | world: Inspect a source | II | 11 | E1, E3 | Re-shelving the Library: book parts, main topics & author purpose |
| `pack-210` | 210. Pairs and Bonds: matching, partners of ten and "the same as" at the duck pond | Library (M1/E1 Foundations) | — | 34 | E1, M1 | Pairs and Bonds: number bonds to 10 & matching in Library |
| `pack-212` | 212. Quick Sums: adding and taking away at the crossings ledger | Library (M1 Fluency) | II, III | 42 | M1, M2, M5 | Quick Sums: systematic addition & subtraction fluency in Library |
| `pack-250` | 250. Sounds in the Seed Packets: letter teams, the end e, r-controlled vowels and other spellings for known sounds | Library (E1 Phonics) | — | 10 | E1 | Sounds in Seed Packets: vowel teams & decoding in Library |
| `pack-252` | 252. Pip's Library Cushions: sight words, endings, compound words, syllable chunks, rereading and puzzle words | Library (E1 Word reading) | II | 9 | E1 | Pip’s Library Cushions: sight words, compounds & syllables in Library |
| `pack-254` | 254. One Seed, Many Words: plurals, verb endings, spelling changes, odd plurals and root words | Library (E1/E2 Word study) | II | 8 | E1, E2 | One Seed, Many Words: plurals, inflections & roots in Library |

### Act II · A Town of Our Own (46 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `kind-116` | Field Guide Almanac | world: Observe and record | III, IV | 21 | M6, S1, S2, S3, S7, S8 | Field Guide Almanac: weather, tallies & sky notes |
| `kind-123` | The Clockwork Mill | world: Order, repeat or predict | V | 2 | C1 | Clockwork Mill: Bobbin winding & step rules |
| `pack-133` | 133. The Long Line: a timeline bench | world: Inspect a source | III, IV, V | 15 | H1, H2, M1, M3, S8 | Long timeline bench tying valley records to Egypt, Greece & deep time (Act V revisit for scale) |
| `pack-134` | 134. The Nile Year: a river that set the calendar | world: Inspect a source | III | 15 | H2, M5, S7 | Nile Year flood calendar at Lucie’s desk (links H2-E1 Nile cards) |
| `pack-140` | 140. The Old Weather Station: instruments, the water cycle, and weather versus climate | world: Observe and record | III, IV | 18 | M1, M2, M6, S7 | Old Weather Station: instruments & water cycle (Act IV revisit for climate after Atmosphere) |
| `pack-141` | 141. The Sky-Watching Night: Earth, Moon, Sun and the planets | world: Rehearse and project | III | 19 | S8 | Sky-Watching Night: Earth, Moon, Sun & planets (S8-E2) |
| `pack-142` | 142. Footprints by the Ford: dinosaurs, tracks and deep time | world: Inspect a source | III | 14 | S8 | Footprints by the Ford: dinosaur tracks & deep time (S8-E1) |
| `pack-143` | 143. Letters from the Coast: tides, rock pools and the ocean | world: Ferry globe + Parcel | III | 12 | S4 | Letters from the Coast: tides, rock pools & ocean (S4-E1/E2) |
| `pack-146` | 146. The Bell and the Drum: how sound travels | world: Order, repeat or predict | III | 10 | S6 | Bell and the Drum: how sound travels across the valley & quay |
| `pack-147` | 147. Where the Mill's Energy Goes: stores, transfers and the brook | world: Measure and fit | IV | 11 | S6 | Where the Mill’s Energy Goes: stores, transfers & the brook |
| `pack-150` | 150. The Bee Meadow: insects, hives and the flowers they need | world: Observe and record | — | 11 | S3 | Bee Meadow: insects, hives & pollination in Act II meadow |
| `pack-154` | 154. Ramps, Levers and the Mill Hoist: forces you can see and forces from afar | world: Measure and fit | III | 13 | S6 | Ramps, Levers & Mill Hoist: simple machines repairing the mill |
| `pack-156` | 156. Houses of Forever: pyramids, beliefs and the people of ancient Egypt | world: Inspect a source | III | 18 | H2, S2, S6 | Houses of Forever: pyramids & beliefs in ancient Egypt (H2-E1 extension) |
| `pack-159` | 159. The Puppet's Bones: frame, strings and messages | world: Rehearse and project | III | 10 | S2 | Puppet’s Bones: skeleton, strings & movement behind the Loft |
| `pack-162` | 162. The Light Room: how light gets to your eyes | world: Rehearse and project | IV | 12 | S2, S6 | Light Room: how light gets to your eyes from Wick’s shadow theatre |
| `pack-175` | 175. Sorting Life: names, groups, keys and the long change | world: Observe and record | IV | 12 | S1, S2, S3 | Sorting Life: classification keys & branching trees |
| `pack-181` | 181. The Turning Tower: angles as turns, lines and the protractor | world: Measure and fit | IV | 22 | M5 | Turning Tower: angles as turns, lines & protractor |
| `pack-185` | 185. Fences and Plots: covering, going around, and sharing land fairly | world: Measure and fit | IV | 12 | M5 | Fences and Plots: area, perimeter & fair land sharing |
| `pack-187` | 187. Grid and Compass: position, turns, coordinates and moving shapes | world: Observe and record | IV | 17 | M1, M4, M5 | Grid and Compass: position, turns, coordinates & transformations |
| `pack-188` | 188. The Long Count: big numbers in the town ledger | world: Pour, combine or pay | IV, V | 28 | M1, M2, M3 | Long Count: big numbers & place value in the town ledger |
| `pack-190` | 190. Planting Rows: factors, multiples and primes in the orchard | world: Pour, combine or pay | III, IV | 24 | M1, M2, M7 | Planting Rows: arrays, factors, multiples & primes in the orchard |
| `pack-191` | 191. Long Orders: multiplying and dividing for the river exchange | world: Pour, combine or pay | III, IV | 27 | M1, M2, M3 | Long Orders: multi-digit multiplication & division for river orders |
| `pack-194` | 194. Ribbon Patterns: repeats, growing patterns, sequences and every way to choose | world: Order, repeat or predict | IV, V | 15 | M2, M4, M5, M7 | Ribbon Patterns: repeating, growing sequences & combinatorics |
| `pack-203` | 203. Reading the Record: sorting, tables, charts and scatter graphs in the flood record room | world: Observe and record | IV, V | 20 | M5, M6 | Reading the Record: sorting, tables, charts & scatter graphs |
| `pack-207` | 207. Bells and Calendars: order, duration, the calendar, the clock to the minute and timetables | world: Order, repeat or predict | III | 17 | M1, M5 | Bells and Calendars: duration, clocks, calendars & river timetables |
| `pack-230` | 230. Small and Many: minibeasts and insects | world: Observe and record | III | 15 | S2, S3 | Small and Many: minibeasts & insects in the valley |
| `pack-232` | 232. Who Eats What: feeding, sunlight energy and changed habitats | world: Observe and record | IV | 13 | S2, S3, S7 | Who Eats What: food chains, sunlight energy & changed habitats |
| `pack-255` | 255. The Puppet's Sentence Cards: nouns, verbs, determiners, pronouns, agreement and the upper-elementary terms | world: Rehearse and project | — | 9 | E2 | Puppet’s Sentence Cards: nouns, verbs, pronouns & agreement |
| `pack-256` | 256. Whose Parcel?: contractions, possessive apostrophes and plural or possessive | world: Inspect a source | III | 10 | E1, E2 | Whose Parcel?: contractions & possessive apostrophes on post labels |
| `pack-258` | 258. The Town Noticeboard: opinions with reasons, recounts, saying it first, reading aloud and a shared question | world: Rehearse and project | — | 9 | E4 | Town Noticeboard: short opinions, recounts & shared questions |
| `pack-260` | 260. Then, Now and Next: tense in the town's weather log | world: Observe and record | III | 8 | E2 | Then, Now and Next: verb tenses in the town’s weather log |
| `pack-261` | 261. The Fable Shelf: morals, themes, patterns across traditions, and chapter, scene and stanza | world: Rehearse and project | III | 9 | E3 | Fable Shelf: morals, themes & story structure across traditions |
| `pack-267` | 267. The Lending Shelf: book talk, recommending, comparing books, two stories on one topic, and reading wide | world: Inspect a source | IV | 7 | E3 | Lending Shelf: recommending & comparing two books on one topic |
| `pack-276` | 276. The Summer Show: poems, scripts and the stage | world: Rehearse and project | III, VI | 16 | E1, E3, E4, E5 | Summer Show: poems, scripts & stage rehearsal |
| `kind-115` | Rhythm Studio | mixed: Library + Loft count-in | III | 1 | M3 | Rhythm Studio: steady beat & bar arithmetic (I2) |
| `kind-121` | The Games Table | mixed: Library + Bramble invite | III, IV | 10 | L2, M1, M7 | Games Table: nim/shutters/ribbon strategy games |
| `kind-122` | The Lost and Found Board (mysteries) | Library (Lost & Found) | IV | 5 | E3, S1 | Lost & Found Board: sorting reports from guesses |
| `kind-124` | The Bank Builder | mixed: Observe and record | IV, VI | 6 | S7 | Bank Builder: marsh levels & erosion trays (science review needed) |
| `kind-125` | The Sign Painter | Library (Sign Painter) | — | 11 | M5, S6 | Sign Painter: border repeat at gate; colour/shape in Library |
| `kind-126` | The Shape Bench | deferred: Deferred (Paper / Library) | III | 6 | M5 | Shape Bench: 2D fit & nets deferred from world |
| `kind-127` | The Four Beds | mixed: Observe and record | III, IV, V | 5 | S2, S3, S7 | Four Beds: seasonal garden book + Library light study |
| `kind-128` | Out and About (off-screen missions) | offscreen: Off-screen (Field Kit) | III, IV, V | 2 | S5, S7 | Out and About: optional real-world off-screen invitations |
| `pack-148` | 148. Where Pip's Supper Goes: a journey through the body | Library (S2 Body) | III | 12 | S2 | Where Pip’s Supper Goes: digestion & body basics in Library |
| `pack-259` | 259. The Word Stall: sorting, opposites, shades of meaning, defining, the thesaurus and the vivid word | Library (E2 Vocabulary) | III | 9 | E2, E4 | Word Stall: synonyms, shades of meaning & thesaurus in Library |
| `pack-262` | 262. Which Hat?: describing words, comparisons, noun phrases and clear pronouns | Library (E2 Grammar) | III | 15 | E2 | Which Hat?: adjectives, comparatives & noun phrases in Library |
| `pack-263` | 263. Market Signs: other spellings for known sounds, prefixes, suffixes, a pattern word set and the dictionary | Library (E1 Spelling) | — | 12 | E1 | Market Signs: prefixes, suffixes & dictionary skills in Library |

### Act III · Beyond Willow Bridge (33 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-135` | 135. Roads and Water: how the Romans kept their ways | world: Inspect a source | — | 12 | H2, M1, M5 | Roman roads & waterworks crossing beyond the bridge (H2-E2/E3) |
| `pack-137` | 137. Mills, Bridges and Pilgrims: a medieval valley | world: Inspect a source | IV | 14 | H2 | Medieval mills, bridges & pilgrims compared with Willowbank mill |
| `pack-138` | 138. Keepers of Books: medieval worlds beyond Europe | world: Inspect a source | IV | 15 | C1, H1, H2, M1 | Keepers of Books: beyond-Europe manuscripts via vadoalto translation (I3; Spec 49 §8 exception for Crusades) |
| `pack-139` | 139. How the Mountains Got Here: rocks, plates and the Pyrenees | world: Measure and fit | V | 23 | S5, S7, S8 | How the Mountains Got Here: rocks, plates & Pyrenees beyond the valley |
| `pack-144` | 144. The Ways of the Birds: migration over the mountains | world: Observe and record | — | 18 | S1, S2, S3, S4 | Ways of the Birds: migration over the mountains beyond Willow Bridge |
| `pack-152` | 152. Up Through the Canopy: rainforests from the floor to the sky | world: Ferry globe + Parcel | IV | 18 | S3, S4 | Up Through the Canopy: rainforest layers via parcel/source (S4-E3) |
| `pack-157` | 157. Myth, Ash and Empire: stories, records and endings in Greece and Rome | world: Inspect a source | IV | 13 | H2 | Myth, Ash & Empire: stories & records in Greece and Rome (H2-E2/E3) |
| `pack-158` | 158. Castles and Longships: medieval Europe beyond the valley | world: Inspect a source | IV | 13 | H1, H2 | Castles and Longships: medieval Europe beyond the valley |
| `pack-161` | 161. Like and Unlike: life cycles, inheritance, variation and adaptation | world: Observe and record | V | 14 | S2, S3 | Like and Unlike: life cycles, inheritance, variation & adaptation |
| `pack-169` | 169. Reading the Sky Ahead: forecasts, weather maps, the Sun's engine and building for weather | world: Observe and record | IV | 14 | S7 | Reading the Sky Ahead: weather maps, Sun’s engine & resilience |
| `pack-170` | 170. The Restless Ground: how people measure, watch and build | world: Measure and fit | IV, V | 20 | S7, S8 | Restless Ground: quakes, volcanoes & building safely (Pompeii link resolved by Act V or Act III split) |
| `pack-171` | 171. Down to the Deep: the open ocean, the sea floor and how we know | world: Ferry globe + Parcel | V | 12 | S4 | Down to the Deep: open ocean, sea floor & ocean evidence (S4-E2/E5) |
| `pack-173` | 173. Stones that Remember: fossils, fieldwork and the long story of life | world: Inspect a source | V | 19 | S2, S7, S8 | Stones that Remember: fossils, fieldwork & deep-time story of life (S8-E3) |
| `pack-179` | 179. Where the Warmth Goes: sun, shade and heat on the move | world: Pour, combine or pay | IV | 12 | S6, S7 | Where the Warmth Goes: sun, shade & heat transfer |
| `pack-182` | 182. The Truss Yard: angle facts, triangles and parallel beams | world: Measure and fit | V | 21 | M5 | Truss Yard: angle rules, triangles & parallel bridge beams |
| `pack-189` | 189. Below Zero: negative numbers at the flood post | world: Observe and record | IV | 9 | M1, M2, M5 | Below Zero: negative numbers on the winter flood post |
| `pack-197` | 197. Joining Fractions: new names, wholes and pieces, and adding with a common cut | world: Pour, combine or pay | IV | 19 | M2, M3 | Joining Fractions: common cuts, mixed numbers & fraction addition |
| `pack-199` | 199. Decimal Scales: tenths to thousandths at the river market | world: Pour, combine or pay | IV, V | 31 | M1, M2, M3, M5 | Decimal Scales: tenths to thousandths at the river market |
| `pack-202` | 202. The Chance Window: likelihood words, the 0-to-1 line and counting with circles | world: Observe and record | V | 18 | M3, M6 | Chance Window: likelihood, 0-to-1 probability & sample spaces |
| `pack-205` | 205. The Problem Shelf: multi-step problems, reasons, precision, tools, structure and models | world: Observe and record | V, VI | 24 | M7 | Problem Shelf: multi-step reasoning, precision & mathematical models |
| `pack-228` | 228. Water and Air: Earth's water, air and climate zones | world: Ferry globe + Observe | IV, V | 21 | S2, S3, S4, S6, S7 | Water and Air: Earth’s hydrosphere, atmosphere & climate zones |
| `pack-229` | 229. Under the Canopy: inside the rainforest, its crowds and its reach | world: Ferry globe + Parcel | V | 15 | S3, S4 | Under the Canopy: rainforest interdependence & reach (S4-E3/E5) |
| `pack-231` | 231. Animal Lives: records, minds, partners, groups and ocean travelers | world: Observe and record | IV | 14 | S3, S4 | Animal Lives: behaviour, groups & ocean travellers |
| `pack-264` | 264. Speech Marks for the Puppets: direct speech, commas, parenthesis and hyphens | world: Rehearse and project | — | 12 | E1, E2 | Speech Marks for the Puppets: dialogue punctuation & hyphens |
| `pack-265` | 265. The Magpie Takes It Literally: figurative language, idioms, allusion and effect | world: Rehearse and project | IV | 10 | E2, E3 | Magpie Takes It Literally: figurative language, idioms & allusion |
| `pack-270` | 270. The Archive Reading Room: two texts on one flood | world: Inspect a source | IV | 17 | E3 | Archive Reading Room: comparing two texts on one flood |
| `pack-272` | 272. The Long Story: character, structure, theme and evidence across two public-domain novels | world: Inspect a source | V, VI | 16 | E3 | Long Story: character traits (Act III) through full novel structure & theme (Act V–VI) |
| `pack-277` | 277. For the Next Keeper: paragraphs, linking, revising, research, evidence, form and effect | world: Observe and record | V, VI | 22 | E2, E3, E4 | For the Next Keeper: early drafting & notes (Act III) through full research, evidence & revision (Act V–VI) |
| `pack-278` | 278. The Exchange Manifest: lists, bullets, joined clauses, titles and layout | world: Inspect a source | IV | 10 | E2, E4 | Exchange Manifest: lists, headings & clear informational layout |
| `kind-117` | The River Market (Spanish) | Library (Spanish) | IV, VI | 0 | — | River Market: Spanish cargo & directions |
| `pack-234` | 234. Body Signals: senses, bones, nerves, balance and digestion | Library (S2 Body) | V | 14 | S2 | Body Signals: senses, nerves, balance & digestion in Library |
| `pack-266` | 266. The Grafting Bench: word families, verb prefixes, verb endings, Latin and Greek roots, and unknown words | Library (E1/E2 Morphology) | IV | 11 | E1, E2 | Grafting Bench: Latin/Greek roots & word families in Library |
| `pack-268` | 268. The Old Keeper's Spellings: silent letters, Latin and French endings, -able and -ible, doubling after -fer, homophones, the upper-elementary word list and long words by rule | Library (E1 Spelling) | IV, V | 11 | E1 | Old Keeper’s Spellings: advanced spelling rules in Library |

### Act IV · The Town Has Two Stories (19 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-136` | 136. Who Gets a Voice? The assembly at Athens | world: Rehearse and project | — | 15 | H1, H2 | Who Gets a Voice? Athens assembly paired with Act IV town meeting |
| `pack-153` | 153. The Cold Shelf: the Arctic, the Antarctic and the people of the North | world: Ferry globe + Parcel | V | 16 | S4 | Cold Shelf: Arctic, Antarctic & northern peoples via attributed sources (S4-E4, I3) |
| `pack-160` | 160. Small Worlds: microscopes and cells at the librarian's brass microscope | world: Inspect a source | V | 8 | S2 | Small Worlds: brass microscope & cells for deeper inquiry |
| `pack-163` | 163. Sparks and Switches: rewiring the lanterns after the storm | world: Measure and fit | V | 13 | S6 | Sparks and Switches: circuits & rewiring storm lanterns |
| `pack-164` | 164. Rockets, Rovers and the Long Way Up: how people and robots explore space | world: Rehearse and project | V | 9 | S6, S8 | Rockets, Rovers & the Long Way Up: human & robotic space exploration (S8-E4/E5) |
| `pack-168` | 168. The Cabinet of Little Drawers: tiny pieces of everything | world: Pour, combine or pay | V | 16 | S5 | Cabinet of Little Drawers: particles, atoms & mixtures |
| `pack-177` | 177. Moons, Comets and Other Suns' Planets: the Orrery Room | world: Rehearse and project | V | 11 | S8 | Moons, Comets & Exoplanets: the Orrery Room (S8-E4) |
| `pack-178` | 178. How Fast, Which Way: speed, motion graphs and combined forces | world: Measure and fit | V | 11 | S6 | How Fast, Which Way: speed, motion graphs & combined forces |
| `pack-192` | 192. The Order of the Day: number sentences, brackets and the agreed order | world: Order, repeat or predict | V | 10 | M2, M4, M7 | Order of the Day: number sentences, brackets & order of operations |
| `pack-198` | 198. Parts of Parts: multiplying and dividing fractions | world: Pour, combine or pay | V | 18 | M3, M7 | Parts of Parts: multiplying & dividing fractions |
| `pack-200` | 200. Out of a Hundred: percent, three names for one amount, and honest percent claims | world: Pour, combine or pay | V | 13 | M3, M7 | Out of a Hundred: percent, equivalences & honest percent claims |
| `pack-201` | 201. Mixing and Matching: ratio, proportion and the units between | world: Pour, combine or pay | V | 18 | M2, M3, M5 | Mixing and Matching: ratio, proportion & unit scaling |
| `pack-227` | 227. Ice World: the polar regions | world: Ferry globe + Parcel | V | 18 | S4 | Ice World: polar ecosystems & adaptation (S4-E4 companion) |
| `pack-271` | 271. To the Council, To a Friend: register, formal words, standard forms, dialect in stories and a short speech | world: Rehearse and project | V | 12 | E2, E3, E5 | To the Council, To a Friend: register, dialect & short speech |
| `pack-273` | 273. Two Stories of One Flood: accounts, narrators, purpose and audience | world: Inspect a source | — | 11 | E3 | Two Stories of One Flood: accounts, narrators & audience (Act IV spine) |
| `pack-274` | 274. The Gazette's Grammar: active and passive voice, the subjunctive, verb moods and the words for language | world: Inspect a source | V | 13 | E2, E3 | Gazette’s Grammar: active/passive voice & verb moods |
| `pack-275` | 275. Listening at the Meeting: reasons, paraphrase, building on, conclusions and a picture show | world: Rehearse and project | V | 12 | E3, E5 | Listening at the Meeting: reasons, paraphrase & building on others |
| `pack-174` | 174. Breath and Heartbeat: how a body moves air and blood | Library (S2 Body) | V | 11 | S2 | Breath and Heartbeat: lungs & circulation in Library |
| `pack-269` | 269. Clauses and Joins: word jobs, relative clauses, sentence shapes and how sure | Library (E2 Clauses) | V | 17 | E2 | Clauses and Joins: relative clauses & sentence shapes in Library |

### Act V · A Question of Your Own (6 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-176` | 176. The Design Table: criteria, trade-offs, tests and reports | world: Measure and fit | VI | 15 | S1 | Design Table: criteria, trade-offs, tests & reports for Act V–VI projects |
| `pack-186` | 186. The Wheel and the Stones: leaning shapes, fraction sides, pi and prisms | world: Measure and fit | VI | 8 | M3, M5 | Wheel and Stones: parallelograms, pi, circles & prisms |
| `pack-193` | 193. Letters for Numbers: formulas, like terms, brackets and pairs | world: Order, repeat or predict | VI | 14 | M2, M4 | Letters for Numbers: formulas, expressions & equations |
| `pack-206` | 206. The Surveyor's Triangle: similar shapes, Pythagoras and first trigonometry | world: Measure and fit | VI | 10 | M3, M4, M5 | Surveyor’s Triangle: similarity, Pythagoras & first trigonometry |
| `pack-233` | 233. Deep Time and Genes: clocks in rocks, branching trees, peas and lost giants | world: Inspect a source | VI | 16 | S2, S3, S7, S8 | Deep Time and Genes: geological clocks, inheritance & extinction (S8-E6) |
| `pack-235` | 235. Changing Materials: mixtures, reactions, new materials and forces | world: Pour, combine or pay | VI | 13 | S5, S6 | Changing Materials: mixtures, chemical reactions & forces |

### Act VI · The Opening of the Ways (5 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-165` | 165. The Lighthouse and the Library: Alexandria, where Egypt, Greece and Rome meet | world: Inspect a source | — | 12 | H1, H2, M5, S6 | Lighthouse & Library: Alexandria crossroads connecting Egypt, Greece & Rome in Act VI |
| `pack-172` | 172. Beyond the Planets: stars, the solar system's scale and galaxies | world: Rehearse and project | — | 10 | S6, S8 | Beyond the Planets: stars, solar scale & galaxies capstone (S8-E6) |
| `pack-180` | 180. Rules, Rulers and Rebels: who makes the rules, who keeps them, and who tells the story | world: Rehearse and project | — | 11 | H2 | Rules, Rulers & Rebels: governance & perspective capstone across historical worlds |
| `pack-195` | 195. Lines and Graphs: straight lines, crossings, two brackets and the U | world: Observe and record | — | 14 | M4 | Lines and Graphs: linear graphs, intersections & quadratics capstone |
| `pack-236` | 236. Light, Stars and Signals: rays, the spectrum, codes and the lives of stars | world: Rehearse and project | — | 13 | S6, S8 | Light, Stars & Signals: rays, spectrum, codes & star life cycles capstone |

## 3. Placement of the 93 unplaced core-subject topics

After subtracting the `1,307` inventory topics, `32` mapped-outside-packs topics, `26` `I1` playable-row topics, `18` triaged topics (`clockwork.json` + `market.json`), and the `114` `L3` (`88`) + remaining `L1` (`26`) topics mapped in [`L1-L3-story-weave.md`](./L1-L3-story-weave.md), exactly **93** core-subject pinned topics remain. Almost all fold directly onto an adjacent existing pack, a Library body/fluency lane, or an explicit off-screen family boundary (only `2` `S2` health topics stay off-screen):

| Strand | Count | Candidate Act(s) | Surface | Nearest pack / home & topic IDs |
| --- | ---: | --- | --- | --- |
| **E1** | 2 | I, II | library | `pack-250` (1), `pack-251` (1) — `mt_PvU3eoikev`, `mt_02DH7sGXCi` |
| **E2** | 4 | I, II, III | library/world | `pack-251` (1), `pack-255` (1), `pack-269` (1), `pack-259` (1) — `mt_6lHBTwQPrS`, `mt_2NfIKEYdbm`, `mt_j2idD_jq73`, `mt_WzOyJFKDIu` |
| **E3** | 11 | I, II, III, IV, V | library/world | `pack-257` (4), `pack-273` (2), `pack-261` (1), `pack-252` (1), `pack-265` (1), `pack-267` (1), `pack-270` (1) — `mt_5n-O41lUgn`, `mt_LH714Riydn`, `mt_8-POYyg7GJ`, `mt_scBgiMKhG_`, `mt_E5KC4AnRLW`, `mt_rQ2YJJi4uh`, `mt_QB4qIGJIIj`, `mt_GLY3R3YSlf`, `mt_xjl6AEhnjk`, `mt_ak_ZgoMKRQ`, `mt_gMSFymQlrW` |
| **E4** | 13 | II, III, IV, V, VI | world | `pack-277` (5), `pack-258` (2), `pack-270` (2), `pack-271` (2), `pack-278` (1), `pack-276` (1) — `mt_j6ENpc8--_`, `mt__MDiDU9Vck`, `mt_hp2qJ-QRBn`, `mt_dRLP8g0SAg`, `mt_I65kFjWwnF`, `mt_ZxdfRbwkKM`, `mt_cB7hV8sw7X`, `mt_tn1rY9GbEZ`, `mt_zCUIJLdK_s`, `mt_Qxyikkkzam`, `mt_BLzNxSSdWu`, `mt_curkA82CmO`, `mt_Qcsl1Z1x0l` |
| **E5** | 1 | V | world | `pack-275` (1) — `mt_Yrjn8jAt1c` |
| **M1** | 2 | I | library | `pack-210` (2) — `mt_sYpKWbq5ra`, `mt__YRJ23GuIK` |
| **M2** | 7 | II, III, IV | library/world | `pack-190` (4), `pack-191` (3) — `mt_wh3UqnWsa7`, `mt_zOWwLxa77y`, `mt_HhuSDxwDNM`, `mt_wQ89AEXhz3`, `mt_DyGBW3ZHh3`, `mt_EmR5n58jZt`, `mt_18fK9sQdIz` |
| **M3** | 1 | III | world | `pack-196` (1) — `mt_hyvHv2BCwb` |
| **M4** | 1 | VI | world | `pack-195` (1) — `mt_i2F1nWxJjv` |
| **M5** | 3 | I, II, III | world | `pack-208` (3) — `mt_zkFbMLpu3U`, `mt_BFJ-ch_8QU`, `mt_-af65bxfdp` |
| **M7** | 2 | I, V | world | `pack-204` (1), `pack-205` (1) — `mt_lMz9nAs7VO`, `mt_j5YqQnN6xe` |
| **S1** | 2 | I, IV | world | `pack-155` (2) — `mt_vJO5Bxk4z-`, `mt_CVywzrjT_c` |
| **S2** | 12 | III, IV, V, VI | library/offscreen | `pack-148` (5), `pack-174` (4), `family` (2), `pack-160` (1) — `mt_OSfCeIeBak`, `mt_sDmrVCfzqt`, `mt_NZHFcEtTyI`, `mt_2x-EwdBsgl`, `mt_4k3HGahK2k`, `mt_4JpMXUIxeD`, `mt_83KkBCtVyR`, `mt_fCvmdI6xGO`, `mt_tQkCzRcWG7`, `mt_LkOMijDvL7`, `mt_roinupb_7L`, `mt_2R3xRpYhMa` |
| **S3** | 11 | II, IV, V, VI | world | `pack-161` (3), `pack-151` (2), `pack-232` (2), `pack-166` (1), `pack-140` (1), `pack-171` (1), `pack-233` (1) — `mt_-vsLvsxp0L`, `mt_e6PP4ip39V`, `mt_deexfCHU9m`, `mt_EygMHKs8Ed`, `mt_V2lNzEex_a`, `mt_ot9rcUwBtK`, `mt_yNWt3GQBNp`, `mt_44HkROUnzE`, `mt_mKNmXqz_Oo`, `mt_fqAkSv3cUE`, `mt_YNrrNE23dZ` |
| **S4** | 5 | IV, V | world | `pack-171` (4), `pack-228` (1) — `mt_6Wx--Du8j3`, `mt_Mp_CpVK6e-`, `mt_EXO1bJ3G_v`, `mt_kKxbPHi5Db`, `mt_NPTjGJIyb3` |
| **S5** | 1 | I | world | `pack-167` (1) — `mt_ZAJvTcroFO` |
| **S6** | 4 | II, VI | world | `pack-162` (1), `pack-163` (1), `pack-236` (1), `pack-179` (1) — `mt_p6frRFuxS6`, `mt_9nxyFoYD_b`, `mt_-2VNlwAR5z`, `mt_DI1cyAyGyN` |
| **S7** | 9 | I, IV, V, VI | world | `pack-228` (3), `pack-170` (2), `pack-140` (1), `pack-139` (1), `pack-173` (1), `pack-169` (1) — `mt_fI-8iqf_Id`, `mt_iYOcfzFqMw`, `mt_gv_uoHkdjR`, `mt_olFzbawexJ`, `mt_EQQWKz03P8`, `mt__wWHVvqMWb`, `mt_Am_iTzHjoe`, `mt_QwWo6an9N1`, `mt_Wzj1RETm9A` |
| **S8** | 2 | II, III | world | `pack-141` (1), `pack-142` (1) — `mt_tMLsTPQHwF`, `mt_M8UQTURODF` |

Full per-topic rows (all `93` IDs, names, domains, acts, surfaces, and notes) are stored in [`six-act-pack-map.json`](./six-act-pack-map.json) under `unplaced_93`.

## 4. Selective `d0e6832` supplement plug-in points (advisory)

Per [`curriculum/marble-supplement/README.md`](../../../curriculum/marble-supplement/README.md), the `335` supplemental topics stay outside the `96a7933` pin until individually adopted with a `prerequisite-drift.csv` check. Five high-value clusters plug cleanly into this six-act map without adding rooms:

| Supplement cluster | Count | Best Act window | Natural Willowbank home |
| --- | ---: | --- | --- |
| **C1 · Algorithms & Programming** | 31 | Acts II–V | Bobbin’s clockwork window (`farm`) & Clockwork Mill (`kind-123`) — supplies genuine loop/branch/variable progression beyond AI literacy |
| **Geography (currently no owning strand)** | 34 | Acts II–VI | `ferry` globe prop + Cartographer’s Table — plans, scale, compass, hemispheres & coordinates |
| **M6 · Data & statistical displays** | 33 | Acts II–V | Dot’s garden book (`farm`), marsh water log (`marsh`) & flood record room (`pack-203`) |
| **S1 + Design & Technology** | 19 | Acts I–V | Mending Shed (`pack-167`), Act II broom (`Spec 668`) & Design Table (`pack-176`) |
| **Food & Cooking + Music + Visual Art + French** | 15 | Acts II–VI | Ember’s kitchen (`cafe`), Bell Studio (`kind-115`), Bramble’s gate (`ribbon`), River Market / Paris |
| **Low-fit regional civics/history (leave unused)** | ~51 | — | Australian/Canadian modern history & civics; keep out of Willowbank per Spec 120 |

## 5. Open decisions for Codex and owner

1. **Act II pacing vs. Act III spillover:** `34` world packs enter in Act II. Should mid-programme science/math packs with light Act II hooks (e.g., `pack-146` sound, `pack-147` mill energy, `pack-162` light room, `pack-181` angles) shift their first entry to Act III so Act II stays focused on the core town-opening loop?
2. **Pack splits for the 6 crosswalk catches:** When `PACK-RECON` runs on `pack-167`, `pack-140`, `pack-133`, `pack-272/273`, `pack-170/233`, and `pack-155/277`, keep them as multi-act spiral packs (revisit acts) or relocate outlier upper-ladder topics like `mt_zsYW61cn_q` (*Reactivity Series*) and `mt_XG4RqUIXm8` (*Pompeii*) to their natural act packs?
3. **New Geography strand?** The `34` Geography supplement topics fit the `ferry` globe and valley map directly but currently have no owning strand in `six-act-strands.md` — fold into `S4`/`S7` or open a dedicated `G1` strand during `REPIN`?
4. **Close the `0 / 109` world coverage blind spot:** Admit a bounded audit mapping the `17` built `dist/world/*-core.mjs` toys into `curriculum/topic-coverage.csv` so the coverage ledger reflects live Willowbank play.

## Verification

- Verified all `130` inventory rows (`119` packs + `11` kinds), all `93` unplaced core-subject topics, all `37` `L1` topics, all `88` `L3` topics, all `32` mapped-outside-packs topics, all `26` `I1`-only topics, and all `8` `clockwork.json` topics (`1,590 / 1,590` pinned IDs accounted for).
- Verified all **`2,025`** hard prerequisite edges in `curriculum/marble/dependencies.json`: **`0` hard-prerequisite window inversions**.
- Verified zero `dist/` changes, zero save-schema changes, zero verbatim research copying, and zero age/grade placement wording.
