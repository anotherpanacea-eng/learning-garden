# Six-act curriculum map

**First release target.** Try the [one-jug opening](https://github.com/anotherpanacea-eng/learning-garden/blob/d257ebc5/factory/out/investigate/one-jug-trial.md) and six puffs at supper first. Can a player predict a shortage, change a plan and choose to return the next morning? Then aim for one encounter apiece in H2 (Nile evidence), C1 (Bobbin’s parcel), L2 (checking a stage order), S4 (whale habitats) and S8 (fossil evidence). Prepare the [Act III exchange](https://github.com/anotherpanacea-eng/learning-garden/blob/d257ebc5/factory/out/investigate/act-iii-landing.md) alongside that work. Watch a household try each milestone. If nobody wants another turn, revise the visit before expanding production. A playtest is a design signal. It cannot establish learning.

**What the numbers mean.** This is a planning proposal across [26 strands](../../../docs/six-act-strands.md) for [the six acts](../../../docs/specs/120-keeper-of-the-ways.md). The [official ledger](../../../curriculum/topic-coverage.csv) still has 192 references across 109 topics. [The world audit](https://github.com/anotherpanacea-eng/learning-garden/blob/d257ebc5/factory/out/investigate/world-coverage-audit.md) identifies twelve possible practice additions awaiting evidence. No new reference, game behaviour, saved field, geography strand or build is approved here. The full inventory includes unresolved work. A deferral counts only as a review decision.

## 1. How to read the schedule

| Act | Pack and kind entries | World / Library / other | Returning rows | Distinct topics for review |
| --- | ---: | ---: | ---: | ---: |
| I | 21 | 16 / 5 / 0 | 0 | 278 |
| II | 46 | 34 / 6 / 6 | 18 | 464 |
| III | 32 | 28 / 4 / 0 | 33 | 436 |
| IV | 19 | 17 / 2 / 0 | 44 | 260 |
| V | 6 | 6 / 0 / 0 | 41 | 95 |
| VI | 6 | 6 / 0 / 0 | 13 | 57 |

Each pack or kind enters once. A revisit is another opportunity to use it. The last column counts distinct topic IDs at their proposed review point, including off-screen and deferred topics. The units differ. One pack can contain dozens of topics and the same topic can occur in several packs.

Act II is the busiest. Treat its 46 entries as options. Reserve the actual opening for the small release above. For harder work in sound, energy, light and angles, try a short observation in town and take the unresolved question to a later visit. Keep entry open in every act. The [teaching criteria](../../../docs/specs/666-learning-in-the-world.md) still require a reason to act, an object to manipulate, optional help on separate material, a different use and a visible return. A story ending or a topic ID in a pack cannot substitute for these checks.

### Where all 1,590 topics come from

Join the [JSON companion](./six-act-pack-map.json) to [the pinned plan](../../../curriculum/six-act-topic-plan.csv) by topic ID. This is a disjoint accounting of the review queue.

| Distinct topics | Source | How to find the proposed home |
| ---: | --- | --- |
| 1,307 | [Inventory](../../packs.json) | Join each pack or kind ID to `rows`. Use the union of the entry and revisit windows across all its hosts. The three `extra_introductions` add a possible earlier lesson for one ID each. |
| 93 | `unplaced_93` | The name records their original status. Each now has a suggested act and an adjacent pack or family route. |
| 125 | `story_weave` | [37 L1 and 88 L3 topics](./L1-L3-story-weave.md), including 15 family suggestions. Includes the ten market triage IDs and the existing pocket-money reference. |
| 65 | `other_65` | 31 remaining topics with existing references, 26 [I1](./I1-five-strands-synthesis.md) encounter IDs outside the packs, and eight from [clockwork triage](../topic-triage/clockwork.json). |

For the 31, `home` is the first activity key in the existing reference list, retained for traceability. Its act is a suggested review point. For the 26, use the I1 encounter code and act. For clockwork, keep the two proposed farm comparisons and one archive comparison tentative. Five have no suitable current host. Their act is a time to reconsider them. Do not count those five as lessons. The earlier [routing check](https://github.com/anotherpanacea-eng/learning-garden/blob/d257ebc5/factory/out/investigate/six-act-routing-check.md) identified this 65-topic gap. Its earliest-entry totals predate the sequencing changes here.

### Check the whole chain

Read `review_order` from I to VI, in array order within each act. For each hard [dependency](../../../curriculum/marble/dependencies.json), `prerequisiteId` comes before `topicId`. To reproduce the order, take the lexicographically first available ID with no remaining hard predecessor. Assign it to its earliest proposed window at least as late as every already assigned predecessor. Remove it from the graph and repeat. Group by assigned act, keeping that order within each group. Alphabetical ties are for reproducibility only. An empty set of eligible windows is an unresolved conflict, never a reason to ignore an edge.

The revised windows have **89** edges where the earliest opportunity for a topic precedes the earliest one for a prerequisite. Following whole chains puts **177** topics in later windows. In the resulting review order **1,397** edges stay within an act and **628** cross acts. All **2,025** run forward. That proves an ordering exists. It does not establish that a prerequisite lesson exists, that a child has taken it or that a deferral supplies support. For each actual build check prior evidence, an accessible example or an explicit exception under [spec 49 §8](../../../docs/specs/49-six-act-curriculum.md). Never lock a destination.

### Changes that make the order possible

- **Sky and angles.** Introduce planet names and the familiar sky at the Act II sky watch before asking about movement. Let the player make a turn at the Turning Tower before measuring one. These three small introductions avoid waiting for Act VI packs 172 and 165. Try tracing a ray at the Light Room in IV before white light and signals.
- **Gardens and shapes.** Revisit packs 166 and 183 in III. Compare habitats before making claims about endangered species. Use the triangle work before returning to shape classification.
- **Whose story?** Start character inference in III. In IV compare viewpoints, then motives at pack 272, then the narrator’s account at pack 273. A later revisit in V alone comes too late for the flood dispute.
- **Older records.** Keep [Keepers of Books](../../../docs/source-audits/138-keepers-of-books.md) in VI. Review the Crusades prerequisite `mt_Zy-CKUkq34` before `mt_eosO26KE-Z`. The [I3](./I3-far-places-synthesis.md) proposal to bring this encounter forward still needs an owner decision. Retain its source and community review conditions.
- **Later material.** Leave reactivity at the Mending Shed and scale at the Long Line until V. Study Pompeii before eruptions and plate motion in V. At the weather station introduce the atmosphere before climate change and revisit the records in IV.

## 2. Packs and kinds of play

The [I4 comparison](./I4-recurring-carriers-synthesis.md) guides reuse. The table identifies an existing or proposed interaction, never a requirement to build a new room. Keep systematic reading, grammar, fluency and body instruction in the Library. A mixed row can use a story cue while leaving the systematic lesson there. The six other rows in II comprise four mixed, one deferred and one off-screen.

### Act I · After the Storm (21 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-145` | 145. The Baker's Window: changes you can undo and changes you can't | world: Pour, combine or pay | II | 14 | S5 | Baker’s Window: reversible vs irreversible changes during baking |
| `pack-149` | 149. The Orchard Year: how plants work, through one orchard's seasons | world: Observe and record | II, IV | 13 | S2 | Orchard Year: plant parts & seasons from Act I recovery through Act IV |
| `pack-151` | 151. The Meadow Comes Back: a flooded water-meadow recovers, one survey at a time | world: Observe and record | II, IV | 13 | S2, S3 | Meadow Comes Back: flooded water-meadow survey across recovery |
| `pack-155` | 155. The Question Bench: a thinking toolkit for asking, testing and changing your mind | world: Observe and record | II, IV, V | 14 | S1 | Question Bench: simple asking/observing (Act I–II) through testing & changing your mind (Act IV–V) |
| `pack-166` | 166. The Valley Animal Book: homes, nights, signals and keeping animals safe | world: Observe and record | II, III | 9 | S3 | Valley Animal Book: local homes, nocturnal life & care after the storm |
| `pack-167` | 167. The Mending Shed: materials for every job | world: Measure and fit | II, V | 12 | S5 | Mending Shed: storm-repair materials (Act V revisit/split for Reactivity Series) |
| `pack-183` | 183. The Stamp Drawer: sorting shapes by what they have | world: Order, repeat or predict | II, III | 16 | M5 | Stamp Drawer: sorting 2D shapes by properties |
| `pack-184` | 184. The Grain Loft: solids, their faces and how much they hold | world: Pour, combine or pay | III | 19 | M5 | Grain Loft: 3D solids, faces & volume |
| `pack-196` | 196. Fair Shares: fractions as numbers at the pie counter | world: Pour, combine or pay | II, III, IV | 42 | M1, M2, M3, M5, M6, M7 | Fair Shares: fractions as numbers from halves to equivalence |
| `pack-204` | 204. First Problems: Pip's puzzle basket of town jobs | world: Pour, combine or pay | II | 13 | M7 | First Problems: short everyday town word problems |
| `pack-208` | 208. The Measuring Walk: lengths, weights and good guesses | world: Measure and fit | II, III | 15 | M5 | Measuring Walk: lengths, weights & estimation around the valley |
| `pack-209` | 209. Market Till: dollars and cents, bills, change and best buys | world: Pour, combine or pay | II | 11 | M1, M5, M7 | Market Till: coins, bills, making change & best buys |
| `pack-210` | 210. Pairs and Bonds: matching, partners of ten and "the same as" at the duck pond | library: Library (M1/E1 Foundations) | — | 34 | E1, M1 | Pairs and Bonds: number bonds to 10 & matching in Library |
| `pack-211` | 211. The Hundreds House: place value to 1000 | world: Pour, combine or pay | II | 22 | M1 | Hundreds House: place value to 1000 |
| `pack-212` | 212. Quick Sums: adding and taking away at the crossings ledger | library: Library (M1 Fluency) | II, III | 42 | M1, M2, M5 | Quick Sums: systematic addition & subtraction fluency in Library |
| `pack-250` | 250. Sounds in the Seed Packets: letter teams, the end e, r-controlled vowels and other spellings for known sounds | library: Library (E1 Phonics) | — | 10 | E1 | Sounds in Seed Packets: vowel teams & decoding in Library |
| `pack-251` | 251. Dot's First Postcards: spaces, capitals for names, days and I, letter families, tricky words and a line from dictation | world: Inspect a source | II | 13 | E1, E2 | Dot’s First Postcards: spacing, capitals & first sentences |
| `pack-252` | 252. Pip's Library Cushions: sight words, endings, compound words, syllable chunks, rereading and puzzle words | library: Library (E1 Word reading) | II | 9 | E1 | Pip’s Library Cushions: sight words, compounds & syllables in Library |
| `pack-253` | 253. Supper-Table Talk: describing, wondering, opinions with reasons, turns, listeners and retelling | world: Rehearse and project | II, VI | 7 | E5 | Supper-Table Talk: speaking, listening, turns & retelling |
| `pack-254` | 254. One Seed, Many Words: plurals, verb endings, spelling changes, odd plurals and root words | library: Library (E1/E2 Word study) | II | 8 | E1, E2 | One Seed, Many Words: plurals, inflections & roots in Library |
| `pack-257` | 257. Re-shelving the Library: book parts, kinds of texts, main topics, notes, linked ideas and why authors write | world: Inspect a source | II | 11 | E1, E3 | Re-shelving the Library: book parts, main topics & author purpose |

### Act II · A Town of Our Own (46 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-133` | 133. The Long Line: a timeline bench | world: Inspect a source | III, IV, V | 15 | H1, H2, M1, M3, S8 | Long timeline bench tying valley records to Egypt, Greece & deep time (Act V revisit for scale) |
| `pack-134` | 134. The Nile Year: a river that set the calendar | world: Inspect a source | III | 15 | H2, M5, S7 | Nile Year flood calendar at Lucie’s desk |
| `pack-140` | 140. The Old Weather Station: instruments, the water cycle, and weather versus climate | world: Observe and record | III, IV | 18 | M1, M2, M6, S7 | Observe weather in II. Study the atmosphere before the climate comparison, then revisit the records in IV. |
| `pack-141` | 141. The Sky-Watching Night: Earth, Moon, Sun and the planets | world: Rehearse and project | III | 19 | S8 | Start with planet names and the familiar sky. Compare models of motion on the return. |
| `pack-142` | 142. Footprints by the Ford: dinosaurs, tracks and deep time | world: Inspect a source | III | 14 | S8 | Footprints by the Ford: dinosaur tracks & deep time |
| `pack-143` | 143. Letters from the Coast: tides, rock pools and the ocean | world: Ferry globe + Parcel | III | 12 | S4 | Letters from the Coast: tides, rock pools & ocean |
| `pack-146` | 146. The Bell and the Drum: how sound travels | world: Order, repeat or predict | III | 10 | S6 | Bell and the Drum: how sound travels across the valley & quay |
| `pack-147` | 147. Where the Mill's Energy Goes: stores, transfers and the brook | world: Measure and fit | IV | 11 | S6 | Where the Mill’s Energy Goes: stores, transfers & the brook |
| `pack-148` | 148. Where Pip's Supper Goes: a journey through the body | library: Library (S2 Body) | III | 12 | S2 | Where Pip’s Supper Goes: digestion & body basics in Library |
| `pack-150` | 150. The Bee Meadow: insects, hives and the flowers they need | world: Observe and record | — | 11 | S3 | Bee Meadow: insects, hives & pollination in Act II meadow |
| `pack-154` | 154. Ramps, Levers and the Mill Hoist: forces you can see and forces from afar | world: Measure and fit | III | 13 | S6 | Ramps, Levers & Mill Hoist: simple machines repairing the mill |
| `pack-156` | 156. Houses of Forever: pyramids, beliefs and the people of ancient Egypt | world: Inspect a source | III | 18 | H2, S2, S6 | Houses of Forever: pyramids & beliefs in ancient Egypt |
| `pack-159` | 159. The Puppet's Bones: frame, strings and messages | world: Rehearse and project | III | 10 | S2 | Puppet’s Bones: skeleton, strings & movement behind the Loft |
| `pack-162` | 162. The Light Room: how light gets to your eyes | world: Rehearse and project | IV | 12 | S2, S6 | Light Room: how light gets to your eyes from Wick’s shadow theatre |
| `pack-175` | 175. Sorting Life: names, groups, keys and the long change | world: Observe and record | IV | 12 | S1, S2, S3 | Sorting Life: classification keys & branching trees |
| `pack-181` | 181. The Turning Tower: angles as turns, lines and the protractor | world: Measure and fit | IV | 22 | M5 | Turn a pointer around a fixed corner before measuring degrees. |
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
| `pack-255` | 255. The Puppet's Sentence Cards: nouns, verbs, determiners, pronouns, agreement and the Year 2 terms | world: Rehearse and project | — | 9 | E2 | Puppet’s Sentence Cards: nouns, verbs, pronouns & agreement |
| `pack-256` | 256. Whose Parcel?: contractions, possessive apostrophes and plural or possessive | world: Inspect a source | III | 10 | E1, E2 | Whose Parcel?: contractions & possessive apostrophes on post labels |
| `pack-258` | 258. The Town Noticeboard: opinions with reasons, recounts, saying it first, reading aloud and a shared question | world: Rehearse and project | — | 9 | E4 | Town Noticeboard: short opinions, recounts & shared questions |
| `pack-259` | 259. The Word Stall: sorting, opposites, shades of meaning, defining, the thesaurus and the vivid word | library: Library (E2 Vocabulary) | III | 9 | E2, E4 | Word Stall: synonyms, shades of meaning & thesaurus in Library |
| `pack-260` | 260. Then, Now and Next: tense in the town's weather log | world: Observe and record | III | 8 | E2 | Then, Now and Next: verb tenses in the town’s weather log |
| `pack-261` | 261. The Fable Shelf: morals, themes, patterns across traditions, and chapter, scene and stanza | world: Rehearse and project | III | 9 | E3 | Fable Shelf: morals, themes & story structure across traditions |
| `pack-262` | 262. Which Hat?: describing words, comparisons, noun phrases and clear pronouns | library: Library (E2 Grammar) | III | 15 | E2 | Which Hat?: adjectives, comparatives & noun phrases in Library |
| `pack-263` | 263. Market Signs: other spellings for known sounds, prefixes, suffixes, a pattern word set and the dictionary | library: Library (E1 Spelling) | — | 12 | E1 | Market Signs: prefixes, suffixes & dictionary skills in Library |
| `pack-267` | 267. The Lending Shelf: book talk, recommending, comparing books, two stories on one topic, and reading wide | world: Inspect a source | IV | 7 | E3 | Lending Shelf: recommending & comparing two books on one topic |
| `pack-276` | 276. The Summer Show: poems, scripts and the stage | world: Rehearse and project | III, VI | 16 | E1, E3, E4, E5 | Summer Show: poems, scripts & stage rehearsal |
| `kind-115` | Rhythm Studio | mixed: Library + Loft count-in | III | 1 | M3 | Keep rhythm instruction in the Library. A later cue at the Loft would need its own interaction. |
| `kind-116` | Field Guide Almanac | world: Observe and record | III, IV | 21 | M6, S1, S2, S3, S7, S8 | Field Guide Almanac: weather, tallies & sky notes |
| `kind-121` | The Games Table | mixed: Library + Bramble invite | III, IV | 10 | L2, M1, M7 | Games Table: nim/shutters/ribbon strategy games |
| `kind-122` | The Lost and Found Board (mysteries) | library: Library (Lost & Found) | IV | 5 | E3, S1 | Lost & Found Board: sorting reports from guesses |
| `kind-123` | The Clockwork Mill | world: Order, repeat or predict | V | 2 | C1 | Clockwork Mill: Bobbin winding & step rules |
| `kind-124` | The Bank Builder | mixed: Observe and record | IV, VI | 6 | S7 | Bank Builder: marsh levels & erosion trays (science review needed) |
| `kind-125` | The Sign Painter | library: Library (Sign Painter) | — | 11 | M5, S6 | Sign Painter: border repeat at gate; colour/shape in Library |
| `kind-126` | The Shape Bench | deferred: Deferred (Paper / Library) | III | 6 | M5 | Shape Bench: 2D fit & nets deferred from world |
| `kind-127` | The Four Beds | mixed: Observe and record | III, IV, V | 5 | S2, S3, S7 | Four Beds: seasonal garden book + Library light study |
| `kind-128` | Out and About (off-screen missions) | offscreen: Off-screen (Field Kit) | III, IV, V | 2 | S5, S7 | Out and About: optional real-world off-screen invitations |

### Act III · Beyond Willow Bridge (32 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-135` | 135. Roads and Water: how the Romans kept their ways | world: Inspect a source | — | 12 | H2, M1, M5 | Roman roads & waterworks crossing beyond the bridge |
| `pack-137` | 137. Mills, Bridges and Pilgrims: a medieval valley | world: Inspect a source | IV | 14 | H2 | Medieval mills, bridges & pilgrims compared with Willowbank mill |
| `pack-139` | 139. How the Mountains Got Here: rocks, plates and the Pyrenees | world: Measure and fit | V | 23 | S5, S7, S8 | How the Mountains Got Here: rocks, plates & Pyrenees beyond the valley |
| `pack-144` | 144. The Ways of the Birds: migration over the mountains | world: Observe and record | — | 18 | S1, S2, S3, S4 | Ways of the Birds: migration over the mountains beyond Willow Bridge |
| `pack-152` | 152. Up Through the Canopy: rainforests from the floor to the sky | world: Ferry globe + Parcel | IV | 18 | S3, S4 | Up Through the Canopy: rainforest layers via parcel/source |
| `pack-157` | 157. Myth, Ash and Empire: stories, records and endings in Greece and Rome | world: Inspect a source | IV | 13 | H2 | Myth, Ash & Empire: stories & records in Greece and Rome |
| `pack-158` | 158. Castles and Longships: medieval Europe beyond the valley | world: Inspect a source | IV | 13 | H1, H2 | Castles and Longships: medieval Europe beyond the valley |
| `pack-161` | 161. Like and Unlike: life cycles, inheritance, variation and adaptation | world: Observe and record | V | 14 | S2, S3 | Like and Unlike: life cycles, inheritance, variation & adaptation |
| `pack-169` | 169. Reading the Sky Ahead: forecasts, weather maps, the Sun's engine and building for weather | world: Observe and record | IV | 14 | S7 | Reading the Sky Ahead: weather maps, Sun’s engine & resilience |
| `pack-170` | 170. The Restless Ground: how people measure, watch and build | world: Measure and fit | IV, V | 20 | S7, S8 | Restless Ground: quakes, volcanoes & building safely (return to Pompeii in V before discussing eruptions) |
| `pack-171` | 171. Down to the Deep: the open ocean, the sea floor and how we know | world: Ferry globe + Parcel | V | 12 | S4 | Down to the Deep: open ocean, sea floor & ocean evidence |
| `pack-173` | 173. Stones that Remember: fossils, fieldwork and the long story of life | world: Inspect a source | V | 19 | S2, S7, S8 | Stones that Remember: fossils, fieldwork & deep-time story of life |
| `pack-179` | 179. Where the Warmth Goes: sun, shade and heat on the move | world: Pour, combine or pay | IV | 12 | S6, S7 | Where the Warmth Goes: sun, shade & heat transfer |
| `pack-182` | 182. The Truss Yard: angle facts, triangles and parallel beams | world: Measure and fit | V | 21 | M5 | Truss Yard: angle rules, triangles & parallel bridge beams |
| `pack-189` | 189. Below Zero: negative numbers at the flood post | world: Observe and record | IV | 9 | M1, M2, M5 | Below Zero: negative numbers on the winter flood post |
| `pack-197` | 197. Joining Fractions: new names, wholes and pieces, and adding with a common cut | world: Pour, combine or pay | IV | 19 | M2, M3 | Joining Fractions: common cuts, mixed numbers & fraction addition |
| `pack-199` | 199. Decimal Scales: tenths to thousandths at the river market | world: Pour, combine or pay | IV, V | 31 | M1, M2, M3, M5 | Decimal Scales: tenths to thousandths at the river market |
| `pack-202` | 202. The Chance Window: likelihood words, the 0-to-1 line and counting with circles | world: Observe and record | V | 18 | M3, M6 | Chance Window: likelihood, 0-to-1 probability & sample spaces |
| `pack-205` | 205. The Problem Shelf: multi-step problems, reasons, precision, tools, structure and models | world: Observe and record | V, VI | 24 | M7 | Problem Shelf: multi-step reasoning, precision & mathematical models |
| `pack-228` | 228. Water and Air: Earth's water, air and climate zones | world: Ferry globe + Observe | IV, V | 21 | S2, S3, S4, S6, S7 | Water and Air: Earth’s hydrosphere, atmosphere & climate zones |
| `pack-229` | 229. Under the Canopy: inside the rainforest, its crowds and its reach | world: Ferry globe + Parcel | V | 15 | S3, S4 | Under the Canopy: rainforest interdependence & reach |
| `pack-231` | 231. Animal Lives: records, minds, partners, groups and ocean travelers | world: Observe and record | IV | 14 | S3, S4 | Animal Lives: behaviour, groups & ocean travellers |
| `pack-234` | 234. Body Signals: senses, bones, nerves, balance and digestion | library: Library (S2 Body) | V | 14 | S2 | Body Signals: senses, nerves, balance & digestion in Library |
| `pack-264` | 264. Speech Marks for the Puppets: direct speech, commas, parenthesis and hyphens | world: Rehearse and project | — | 12 | E1, E2 | Speech Marks for the Puppets: dialogue punctuation & hyphens |
| `pack-265` | 265. The Magpie Takes It Literally: figurative language, idioms, allusion and effect | world: Rehearse and project | IV | 10 | E2, E3 | Magpie Takes It Literally: figurative language, idioms & allusion |
| `pack-266` | 266. The Grafting Bench: word families, verb prefixes, verb endings, Latin and Greek roots, and unknown words | library: Library (E1/E2 Morphology) | IV | 11 | E1, E2 | Grafting Bench: Latin/Greek roots & word families in Library |
| `pack-268` | 268. The Old Keeper's Spellings: silent letters, Latin and French endings, -able and -ible, doubling after -fer, homophones, the Years 5-6 word list and long words by rule | library: Library (E1 Spelling) | IV, V | 11 | E1 | Old Keeper’s Spellings: advanced spelling rules in Library |
| `pack-270` | 270. The Archive Reading Room: two texts on one flood | world: Inspect a source | IV | 17 | E3 | Archive Reading Room: comparing two texts on one flood |
| `pack-272` | 272. The Long Story: character, structure, theme and evidence across two public-domain novels | world: Inspect a source | IV, V, VI | 16 | E3 | Introduce inference in III. Compare viewpoints and motivation in IV before the rival flood accounts. Return to structure and theme in V and VI. |
| `pack-277` | 277. For the Next Keeper: paragraphs, linking, revising, research, evidence, form and effect | world: Observe and record | V, VI | 22 | E2, E3, E4 | For the Next Keeper: early drafting & notes (Act III) through full research, evidence & revision (Act V–VI) |
| `pack-278` | 278. The Exchange Manifest: lists, bullets, joined clauses, titles and layout | world: Inspect a source | IV | 10 | E2, E4 | Exchange Manifest: lists, headings & clear informational layout |
| `kind-117` | The River Market (Spanish) | library: Library (Spanish) | IV, VI | 0 |  | River Market: Spanish cargo & directions |

### Act IV · The Town Has Two Stories (19 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-136` | 136. Who Gets a Voice? The assembly at Athens | world: Rehearse and project | — | 15 | H1, H2 | Who Gets a Voice? Athens assembly paired with Act IV town meeting |
| `pack-153` | 153. The Cold Shelf: the Arctic, the Antarctic and the people of the North | world: Ferry globe + Parcel | V | 16 | S4 | Cold Shelf: Arctic, Antarctic & northern peoples via attributed sources |
| `pack-160` | 160. Small Worlds: microscopes and cells at the librarian's brass microscope | world: Inspect a source | V | 8 | S2 | Small Worlds: brass microscope & cells for deeper inquiry |
| `pack-163` | 163. Sparks and Switches: rewiring the lanterns after the storm | world: Measure and fit | V | 13 | S6 | Sparks and Switches: circuits & rewiring storm lanterns |
| `pack-164` | 164. Rockets, Rovers and the Long Way Up: how people and robots explore space | world: Rehearse and project | V | 9 | S6, S8 | Rockets, Rovers & the Long Way Up: human & robotic space exploration |
| `pack-168` | 168. The Cabinet of Little Drawers: tiny pieces of everything | world: Pour, combine or pay | V | 16 | S5 | Cabinet of Little Drawers: particles, atoms & mixtures |
| `pack-174` | 174. Breath and Heartbeat: how a body moves air and blood | library: Library (S2 Body) | V | 11 | S2 | Breath and Heartbeat: lungs & circulation in Library |
| `pack-177` | 177. Moons, Comets and Other Suns' Planets: the Orrery Room | world: Rehearse and project | V | 11 | S8 | Moons, Comets & Exoplanets: the Orrery Room |
| `pack-178` | 178. How Fast, Which Way: speed, motion graphs and combined forces | world: Measure and fit | V | 11 | S6 | How Fast, Which Way: speed, motion graphs & combined forces |
| `pack-192` | 192. The Order of the Day: number sentences, brackets and the agreed order | world: Order, repeat or predict | V | 10 | M2, M4, M7 | Order of the Day: number sentences, brackets & order of operations |
| `pack-198` | 198. Parts of Parts: multiplying and dividing fractions | world: Pour, combine or pay | V | 18 | M3, M7 | Parts of Parts: multiplying & dividing fractions |
| `pack-200` | 200. Out of a Hundred: percent, three names for one amount, and honest percent claims | world: Pour, combine or pay | V | 13 | M3, M7 | Out of a Hundred: percent, equivalences & honest percent claims |
| `pack-201` | 201. Mixing and Matching: ratio, proportion and the units between | world: Pour, combine or pay | V | 18 | M2, M3, M5 | Mixing and Matching: ratio, proportion & unit scaling |
| `pack-227` | 227. Ice World: the polar regions | world: Ferry globe + Parcel | V | 18 | S4 | Ice World: polar ecosystems & adaptation |
| `pack-269` | 269. Clauses and Joins: word jobs, relative clauses, sentence shapes and how sure | library: Library (E2 Clauses) | V | 17 | E2 | Clauses and Joins: relative clauses & sentence shapes in Library |
| `pack-271` | 271. To the Council, To a Friend: register, formal words, standard forms, dialect in stories and a short speech | world: Rehearse and project | V | 12 | E2, E3, E5 | To the Council, To a Friend: register, dialect & short speech |
| `pack-273` | 273. Two Stories of One Flood: accounts, narrators, purpose and audience | world: Inspect a source | — | 11 | E3 | Two Stories of One Flood: accounts, narrators & audience (Act IV spine) |
| `pack-274` | 274. The Gazette's Grammar: active and passive voice, the subjunctive, verb moods and the words for language | world: Inspect a source | V | 13 | E2, E3 | Gazette’s Grammar: active/passive voice & verb moods |
| `pack-275` | 275. Listening at the Meeting: reasons, paraphrase, building on, conclusions and a picture show | world: Rehearse and project | V | 12 | E3, E5 | Listening at the Meeting: reasons, paraphrase & building on others |

### Act V · A Question of Your Own (6 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-176` | 176. The Design Table: criteria, trade-offs, tests and reports | world: Measure and fit | VI | 15 | S1 | Design Table: criteria, trade-offs, tests & reports for Act V–VI projects |
| `pack-186` | 186. The Wheel and the Stones: leaning shapes, fraction sides, pi and prisms | world: Measure and fit | VI | 8 | M3, M5 | Wheel and Stones: parallelograms, pi, circles & prisms |
| `pack-193` | 193. Letters for Numbers: formulas, like terms, brackets and pairs | world: Order, repeat or predict | VI | 14 | M2, M4 | Letters for Numbers: formulas, expressions & equations |
| `pack-206` | 206. The Surveyor's Triangle: similar shapes, Pythagoras and first trigonometry | world: Measure and fit | VI | 10 | M3, M4, M5 | Surveyor’s Triangle: similarity, Pythagoras & first trigonometry |
| `pack-233` | 233. Deep Time and Genes: clocks in rocks, branching trees, peas and lost giants | world: Inspect a source | VI | 16 | S2, S3, S7, S8 | Deep Time and Genes: geological clocks, inheritance & extinction |
| `pack-235` | 235. Changing Materials: mixtures, reactions, new materials and forces | world: Pour, combine or pay | VI | 13 | S5, S6 | Changing Materials: mixtures, chemical reactions & forces |

### Act VI · The Opening of the Ways (6 new entries)

| ID | Title | Surface / Carrier | Revisit acts | Topics | Strands | Story hook |
| --- | --- | --- | --- | ---: | --- | --- |
| `pack-138` | 138. Keepers of Books: medieval worlds beyond Europe | world: Inspect a source | — | 15 | C1, H1, H2, M1 | Keepers of Books in Act VI after the Crusades prerequisite. Earlier placement awaits an owner decision. |
| `pack-165` | 165. The Lighthouse and the Library: Alexandria, where Egypt, Greece and Rome meet | world: Inspect a source | — | 12 | H1, H2, M5, S6 | Lighthouse & Library: Alexandria crossroads connecting Egypt, Greece & Rome in Act VI |
| `pack-172` | 172. Beyond the Planets: stars, the solar system's scale and galaxies | world: Rehearse and project | — | 10 | S6, S8 | Beyond the Planets: stars, solar scale & galaxies capstone |
| `pack-180` | 180. Rules, Rulers and Rebels: who makes the rules, who keeps them, and who tells the story | world: Rehearse and project | — | 11 | H2 | Rules, Rulers & Rebels: governance & perspective capstone across historical worlds |
| `pack-195` | 195. Lines and Graphs: straight lines, crossings, two brackets and the U | world: Observe and record | — | 14 | M4 | Lines and Graphs: linear graphs, intersections & quadratics capstone |
| `pack-236` | 236. Light, Stars and Signals: rays, the spectrum, codes and the lives of stars | world: Rehearse and project | — | 13 | S6, S8 | Light, Stars & Signals: rays, spectrum, codes & star life cycles capstone |

## 3. Adjacent topics

Read each row of `unplaced_93` as a separate review request. For **19** topics the proposed act falls outside the nearest pack’s own windows. These carry `separate_review: true`. For example, the first weather observation can use a farm visit before the weather station opens. A proposed Library variation may also sit beside a world pack. Do not silently enlarge the pack or count a topic as taught by association. Two S2 topics remain family proposals outside the game.

| Strand | Count | Candidate acts | Surface | Nearest home and topic IDs |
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
| **S6** | 4 | II, IV, VI | world | `pack-162` (2), `pack-163` (1), `pack-179` (1) — `mt_p6frRFuxS6`, `mt_9nxyFoYD_b`, `mt_-2VNlwAR5z`, `mt_DI1cyAyGyN` |
| **S7** | 9 | I, IV, V, VI | world | `pack-228` (3), `pack-170` (2), `pack-140` (1), `pack-139` (1), `pack-173` (1), `pack-169` (1) — `mt_fI-8iqf_Id`, `mt_iYOcfzFqMw`, `mt_gv_uoHkdjR`, `mt_olFzbawexJ`, `mt_EQQWKz03P8`, `mt__wWHVvqMWb`, `mt_Am_iTzHjoe`, `mt_QwWo6an9N1`, `mt_Wzj1RETm9A` |
| **S8** | 2 | II, III | world | `pack-141` (1), `pack-142` (1) — `mt_tMLsTPQHwF`, `mt_M8UQTURODF` |

## 4. Supplement and next decisions

Keep [the 335 supplemental topics](../../../curriculum/marble-supplement/README.md) separate. In particular, only eight of the 31 Computing topics belong to Algorithms & Programming. The Data & Statistics domain contains 30 topics. Geography’s 34 topics could inform map work at the ferry. None changes the 26 strands or the pinned totals. Check prerequisite drift and obtain a scope decision before adopting any.

Before advancing a pack, inspect the actual interaction, name the part worth reusing and record what the player must still do independently on return. Start with the [lesson comparison](https://github.com/anotherpanacea-eng/learning-garden/blob/d257ebc5/factory/out/investigate/lesson-reuse.md). Keep a first trial small enough to discard.

Prepared from `fc1a42ba`, checked against `d257ebc5` on 15 December 2026. Marble Skill Taxonomy v1 by Generative Spark, Inc. (Marble), pin `96a7933`. See the [curriculum attribution](../../../curriculum/README.md) and [NOTICE](../../../NOTICE) for ODbL-1.0 database and CC-BY-SA-4.0 text terms. Topic labels may be shortened. The ID is authoritative.
