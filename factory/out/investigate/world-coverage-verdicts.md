# Willowbank coverage verdicts (22 December 2026)

- **Status:** Applied. This pass writes the surviving Willowbank declarations into [`curriculum/atlas.json`](../../../curriculum/atlas.json) `manualReferences` and regenerates [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv), [`docs/learning-atlas.md`](../../../docs/learning-atlas.md) and [`dist/grownup-atlas.json`](../../../dist/grownup-atlas.json) with `node scripts/build-learning-atlas.mjs`. The CSV is a derived file, so a hand edit would fail `--check`.
- **Owner approval:** On 22 December the owner approved Claude editing `topic-coverage.csv` so that it records Willowbank's teaching. That approval replaces the earlier instruction to stay out of the atlas files.
- **Inputs:** [`world-coverage-audit.md`](world-coverage-audit.md) (audited at `1826bf97`) and its 15 December evidence review (checked at `e7fa3c53`). This pass checked current `main` at `008737a`.
- **Marble pin:** `96a7933`. Supplement topics (`d0e6832`) stay out until the pin changes.

## Result

| | Before | After |
| --- | ---: | ---: |
| Distinct topics with any reference | 109 | 124 |
| Declared references | 192 | 223 |
| Willowbank references | 0 | 31 |

One new game declaration, `willowbank` ("Willowbank walking world", route `#willowbank`), opens `/world/`. The world has no hash route for a single stop, so each scope names its stop or encounter.

## How a verdict was decided

- **Record (`scoped-practice`):** the player's own action carries the topic's core move inside a stated limit, and the game checks it. The game must not do the move for them.
- **Record (`explanation`):** the game shows or explains the idea in a worked example or a reply, but the player's action does not need it. These are exposure, not practice, which matches the 15 December "example only" calls.
- **Hold:** neither. The topic stays unmapped until an activity asks for the move.

Every scope states what is not observed. A reference records what an activity offers. Saved farms can retain work such as a chosen plank length or a pinned card sequence. The atlas reads none of it and makes no claim about learning, placement or completion.

## The seventeen proposed additions

| Topic | Encounter | 15 Dec call | Verdict | What decided it |
| --- | --- | --- | --- | --- |
| `mt_19j_5AuuQI` Numbers on a number line | Bobbin's wind | Inspect | Record, practice | Rounds run both ways (0→3, 5→1, 4→2). In wind mode the distance line is visually hidden and spoken only to screen readers, so sighted players read the 0–5 track themselves. A miss does not explain the count, which the scope says. |
| `mt_B3W5EfimJw` Pushes & Pulls | Regatta | Inspect | Record, practice | Three push strengths on the same boat against the same duck is the topic's "gentle versus strong push" evidence. Pulls, direction and Sail are excluded. |
| `mt_WXW0hjNhph` Patterns & Sequences | Ribbon gate | Inspect | Record, practice | The player repairs AB and AAB rows and completes an ABC row with three bare posts. Describing the rule is not asked. |
| `mt_qeZYF6HZ4o` Positional Language | Paper Quay | Inspect | Record, practice | Three cards use above/below alone. Three add a left or right step. Scope limits it to following, not describing. |
| `mt_6J1wmCWf41` Money Addition & Subtraction | Orchard; Loft bun | Narrow | Record, practice (two references) | Change from a dime at the orchard. At the Loft, the starting dishes include a short one (3¢) and an overpayment (5¢), as the review asked. Single items within 10¢. |
| `mt_9REmUc8r4D` Evidence from the Past | Bookstall | Narrow | Record, practice | The Neither stamp is the review's "something neither source settles". The direct gap to historical-thinking vocabulary remains a planning note. |
| `mt_BFJ-ch_8QU` Comparing and ordering measurements | Marsh post | Narrow | Record, practice | Two readings against one clip. Ordering and symbols stay out. |
| `mt_Cqm8iy48UI` Reading tables | Dot's sparrow book | Narrow | Record, practice | Since the audit, *Check Dot's claim* (`claimStepResponse`) has the player find the peak, a tie and a missing note. The program no longer does all the reading. |
| `mt_KaF0SQvaiu` Measuring length and height | Mill | Narrow | Record, practice | Counting spaces from a shared zero. Recording and standard units stay out. |
| `mt_uhuxX8sg9f` Comparing Lengths & Heights | Mill | Narrow | Record, practice | Short, fit and runway compare one plank with one gap. The review's overhang test is a future check, and the scope says only one plank is compared with one gap. |
| `mt_yqAL6O5i_v` Counting objects to 20 | Cauldron | Narrow | Record, practice | Count out one to three of each type. The recipe totals range from three to five. |
| `mt_h0gJcSuwdL` Ratio Problems | Birthday tray | Narrow | **Explanation** | The worked lesson contrasts adding to each jar with adding a whole batch. On the player's own tray, Add batch does the scaling, so no missing value is found by multiplication. Practice would overclaim. |
| `mt_C9ZfT-4cgn` Commutative Multiplication | Supper | Example only | Explanation | What if? shows concrete swaps. Nothing asks for a prediction first. |
| `mt_ezc2m_0dzN` Finding a missing number in addition | Loft bun | Example only | Explanation | The count-on demo carries the reasoning. |
| `mt_PpWSHA-0kv` Addition and subtraction strategies | Bobbin | Hold | Hold | A successful wind does not show counting on or back. |
| `mt_Wa44s-f8Ws` Simple tests and experiments | Regatta | Hold | Hold | The race fixes the comparison. Act IV's tray comparisons may qualify, and are listed below. |
| `mt_qZro923zvz` Light Travels in Straight Lines | Shadow stage | Hold | Hold | The projection belongs to the program. |

## The fourteen existing topics

Their existing references are unchanged. None raises the distinct count.

| Topic | Verdict | Note |
| --- | --- | --- |
| `mt_-hTTat0mBR` What Is a Half? | Record, practice | Halves on pre-marked jugs only. |
| `mt_4lp_b5Pzik` Capacity and volume | Record, practice | Birthday tray, 50 mL steps. |
| `mt_AF2BeFQwfX` Adding money and giving change | Record, practice | Ribbon stall accepts 5¢ or five 1¢ coins. |
| `mt_FbDKeLfBCo` Equivalent fractions | Record, practice (cauldron and jug) | The boat recipe asks for 1/3 on a jug marked in sixths. In Compare, Pip checks an optional prediction on two matching jugs. |
| `mt_Hw70LI5xza` Observation vs Interpretation | Explanation | After a rise or fall, the reply explains that the post cannot tell us why. |
| `mt_LpSuPgL31x` Division as equal sharing | Record, practice | The bell flags uneven plates. Ember’s order also checks sharing six between two guests and grouping six in pairs. |
| `mt_Lu4H4mbsqO` Evidence Versus Interpretation | **Explanation** (review said narrow) | The reply distinguishes visible posture from guessed feelings. The stamps sort sources. No interpretation is built or compared. |
| `mt_Oru08pKlxd` How Shadows Form | Explanation | |
| `mt_PZ909yPrEC` Multiplication as repeated addition | Record, practice | The player builds equal plates. The equation is shown. |
| `mt_TTzJTF-OkG` Questioning Historical Sources | Explanation | |
| `mt_cFltwUQi-d` Fractions of amounts | Record, practice | A third of a six-mark jug means finding two marks. |
| `mt_cPZwlUk8Nd` Coin Values | Explanation | |
| `mt_cqSf213hSa` Measuring length | Record, practice | Pre-aligned spaces, as the scope states. |
| `mt_qgb76wHN2X` Fair testing | Hold | The game fixes the race conditions. |

## Two post-audit encounters added in this pass

Both have a spec crosswalk naming the topic, and the code was checked here.

- `mt__p5n8z5soJ` Step-by-Step Instructions, Bobbin's card rail (spec 675): **record, practice.** It is an existing topic, so the distinct count is unchanged. The prerequisite *Computers in Everyday Life* `mt_XbGfVhfiUz` is touched only by one contrast line and is not recorded.
- `mt_zkFbMLpu3U` Comparing Capacity, Pip's jug (spec 679): **record, practice.** Compare checks an optional prediction about two equal-sized jugs. The delivery board combines orders in one jug. This is the only new distinct topic from outside the audit. Spec 679's *Simple Fraction Sums* `mt_a1FdAsRKOF` is held, because the game computes the combined fill and does not ask the player to add like fractions. The order board displays fraction labels.

## Encounters built after the audit

The first pass left about twenty post-audit encounters unreviewed. The [second pass](#second-pass-23-december-2026) below covers them and specs 706 to 712.

## Checks run (first pass)

- `node scripts/build-learning-atlas.mjs --check`: 223 references across 124 topics.
- `node test/grownup-atlas-checks.mjs`: passed with 223 references and 124 linked topics.
- `node test/factory-f2f3-checks.mjs`: its pinned coverage counts move from 77 to 90 candidate topics covered and from 109 to 124 mapped. Those two numbers are the only test change.

## Second pass (23 December 2026)

- **Scope:** the post-audit encounters listed by the first pass, encounters 706 to 712 (front page, sliding scenery, under the floor, queue bench, two boxes, borrowed rhyme, Wick's lantern), and five more modules added since the audit (`music-box`, `score`, `nile-cards`, `proof-desk`, `wind-pennant`). Checked on `main` at `494a29f`.
- **Method:** the same rules as above. Each module's code was read for what the player does and what the game checks; spec crosswalks were used only to find candidates. Codex's corrections in PR 780 (`00c7964`) set the wording: say what the player does, what the game supplies, and what is not asked.
- **Saved progress:** none of these references reads a save. Visit-only work counts the same as kept work.

### Result

The release review against #802 counts the rain sequence and both clock journeys as explanations. The topic total is unchanged.

| | Before | After |
| --- | ---: | ---: |
| Distinct topics with any reference | 124 | 157 |
| Declared references | 223 | 277 |
| Willowbank references | 31 | 85 |
| Practice / explanation among the new 54 | | 38 / 16 |

`test/factory-f2f3-checks.mjs` pins two counts, which move from 90 to 117 candidate topics covered and from 124 to 157 mapped.

### Verdicts by encounter

Record means a new reference. Hold means the topic stays unmapped from this encounter. "No new" means the topic already has a Willowbank reference that covers the same move.

| Encounter (module) | Topic | Verdict | What decided it |
| --- | --- | --- | --- |
| 706 Front page (`front-page`) | `mt_EedcpioR0v` Recommendation Systems and Filter Bubbles | Record, practice | Finding the hidden story, saying what the pile shows and what the rule uses are each answered with distinct replies. Since #795 the day 3 and two-reader predictions are revisited and a miss is named. |
| | `mt_kH1DzOPsXG` Data and Information for Computers | Explanation | One optional Get ready question about what a scan log can record. |
| | `mt__p5n8z5soJ` Step-by-Step Instructions | No new | Scan and swap; the game states which card moved. Bobbin's rail already holds practice. |
| | `mt_XbGfVhfiUz` Computers in Everyday Life | Hold | Input and output taps only explain. |
| 707 Sliding scenery (`sliding-scenery`) | `mt_-p_xp4hMvh` Friction & Surfaces | Record, practice | Same sled, same mark, three mats, with a prediction. The finding sentence and the word friction are supplied. |
| | `mt_qgb76wHN2X` Fair testing | Record, practice | The miller's chute marks unfair runs and gives a mat only after fair top-mark runs and a supported reason. The first pass held this topic because the regatta fixes the race; here the player sets the comparison. |
| | `mt_B3W5EfimJw` Pushes & Pulls | Record, practice (second reference) | Get ready checks push or pull on two direction cards. The third question is about friction. The regatta reference covers strength only. |
| | `mt_GBY8enpzO0` Forces Vocabulary | Explanation | One word, friction, placed on the opposing arrow. |
| 708 Under the floor (`under-floor`) | `mt_fL1Xz8ostr` Expressive and Sensory Language | Record, practice | Sound and feeling words are tapped and checked, with a changed word and a crowded-room transfer. |
| | `mt_mLPEMpYb_R` Listening to Texts Read Aloud | Hold | The game itself says the printed route gives no evidence of listening. |
| 709 Queue bench (`queue-bench`) | `mt_91f1XFvGZq` Writing opinions | Record, practice | Tile opinion and reason; replies question reasons that do not fit. Since #796 the replies ask which place or reason tile would help, a fitting reason closes without a question, and an unchanged revision is refused. |
| | `mt_o8ciHks8t2` Writing Process Vocabulary | Record, practice | Plan, draft and revision labels are matched to cards and checked. Three terms only. |
| | `mt_N8CpN1EJrP` Building sentences | Explanation | The fragment repair has one supplied button. |
| | `mt_PJyCGJz5Hv` Saying Sentences Before Writing Them | Hold | A prompt to say it aloud; nothing observes speech. |
| 710 Two boxes (`two-boxes`) | `mt_AzTrT5ySCx` AI in Daily Life | Record, practice | List box versus learned guesser, decided from evidence, plus rule versus examples. Naming everyday AI is not asked. |
| | `mt_WRRv1ABECC` Smart Versus Not-Smart Devices | Record, practice | Timer lamp versus light lamp and reader versus person, each checked. |
| | `mt_XbGfVhfiUz` Computers in Everyday Life | Explanation | One contrast line about the reader following instructions. |
| 711 Borrowed rhyme (`borrowed-rhyme`) | `mt_YNe6siFTFq` Writing Poetry | Record, practice | Line two is built from beat tiles and stepped against four footprints; extra beats land in the puddle. Rhyme and recitation are not checked. |
| | `mt_4GiE83rJF_` Rhyming words | Hold | Get ready says only the player's ears can tell. Nothing is checked. |
| 712 Wick's lantern (`lantern-plan`) | `mt_loYPGHJ8lm` Reading and drawing circuit diagrams | Record, practice | Symbols matched, a plan copied by drawing wires, then tested, and the lighting plan chosen. |
| | `mt_Hah24nbToi` How switches work | Explanation | The switch demonstration. A Glow or Stay off choice is required before a test, but both guesses get the same feedback. |
| 676 Curiosity tray (`tray`) | `mt_dpM1l5IOk6` Dinosaurs Were Real | Record, practice | Real animal, story or can't tell stamps get distinct replies, and the time ribbon pushes the tag back. |
| | `mt_bKlnc7dyVK` Fossils & Palaeontologists | Hold | The words fossil and palaeontologist never appear. |
| | `mt_BnabTHkNIp` Famous Dinosaur Species | Hold | One species named on a card. |
| 677 Dot's globe (`globe`) | `mt_m31_gPS8F1` What Ocean Animals Need | Record, practice | Need cards pinned to places, each reply judged. |
| | `mt_mRCPP_Ab2W` Whales & Dolphins Are Mammals | Explanation | The fish-or-whale table is not checked; Dot explains once it is filled. |
| | `mt_oAg79ju344` What Is the Ocean?; `mt_4uPnLieBPN` Where Are the Poles?; `mt_FZ_ixwU1p1` What Is a Rainforest? | Explanation (each) | Shown on the globe and in replies; no question asks for the move. |
| 678 Tail bow (`bow`) | `mt_WXW0hjNhph` Patterns & Sequences | Record, practice (second reference) | The fold checks a guess about which colour meets itself. |
| | `mt_0u4KLbvBa1` Odd and even numbers; `mt_hR2Y7NhMSY` Lines of symmetry | Hold | Pairing picture without the words; a one-dimensional mirror joke. |
| Ribbon box (`ribbon-box`) | `mt_WXW0hjNhph` Patterns & Sequences | Record, practice (third reference) | The player names the repeat from the clasp, which the gate scope said was not asked there. |
| 679 Regroup (`regroup`) | `mt_C9ZfT-4cgn`, `mt_LpSuPgL31x` | No new | The oven question is not judged and Fill plates is supplied. The supper counter already holds both references. |
| 696 Batch planner (`batch-planner`) | `mt_Zdv-b-iW5K` Multiplication and Division Word Problems | Record, practice | Fewest whole batches for 14 or 18 puffs, with short, exact and over-baked replies. |
| | `mt_p-nbe0w_lf` Division with remainders | Explanation | The worked example rounds up; no notation. |
| Act III seed bundles (`act-three-seeds`) | `mt_Zdv-b-iW5K` | Record, practice (second reference) | Crates times seedlings per crate is checked against the total. |
| 680 Market rate (`market-rate`) | `mt_h0gJcSuwdL`, `mt_LpSuPgL31x`, `mt_PZ909yPrEC` | No new | The mat makes each exchange. Pip's pairs are counted for him. |
| 680/697 Reed trade (`reed-trade`) | `mt_h0gJcSuwdL` Ratio Problems | Explanation | The rate is fixed and the mat trades; replies judge the send but no missing value is found by multiplication, as with the birthday tray. |
| 705 Ribbon cut (`ribbon-cut`) | `mt_h0gJcSuwdL` Ratio Problems | Record, practice | The player builds both parts and finds Dot's 12 from Pip's 8. This is the first practice reference for the topic. |
| | `mt_ePXg_XyCKU` Bar Models for Ratios | Record, practice | Block counts and block size are the player's; the game checks fit and share. |
| 680 High Ford (`high-ford`) | `mt_Y9XKzLrUAZ` Turns & Directions | Record, practice | Left or right at two forks, mirrored on the way home, with a dead end for a wrong turn. |
| | `mt_qeZYF6HZ4o` Positional Language | No new | The quay reference covers it. |
| 697 Gazette headline (`headline`) | `mt_lp3qyEujIv` Inference vs Explicit Meaning | Record, practice | Photo and dispatch lines are judged on what the source shows. |
| | `mt_OyOYHlZ2_T` Responding to Writing Feedback | Record, practice | The line is changed after the editor's reply and judged again. Tiles only. |
| | `mt_I65kFjWwnF` Revising and editing | Hold | No spelling, punctuation or tense editing. |
| Guessing Owl (`seed-owl`) | `mt_ofOGCQ7FWj` Patterns and Classification | Record, practice | The player picks the rule that sorts every packet; colour fails on a counterexample. |
| Wind bag (`wind-bag`) | `mt_J4j7d3iAfg` Simple Chance Experiments | Record, practice | Draws with replacement, tallies against the expected two in four, then a changed bag. |
| Wind pennant (`wind-pennant`) | `mt_iFFKZd-Vgv` Likelihood Language | Record, practice | Possible and impossible headlines for a bag are checked. The wider vocabulary is only in a hint. |
| Bridge deck (`bridge-deck`) | `mt_nNYo5A-7Bl` Comparing Design Solutions | Record, practice | Two strips tested on cost and load, with replies. |
| | `mt_e3-_toGuWf` Testing Materials for Uses | Hold | Invented strip rules make no claim about real materials. |
| Sound paths (`sound-paths`) | `mt_BO_AHGLCk0` Thunder & Lightning | Record, practice | The game shows which sound arrives first. Only the choice of the farther worker is checked. |
| | `mt_TlLE4cZgOr` Rain & Puddles | Explanation | The game supplies the sequence before checking the picture order. Evaporation is not taught. |
| | `mt_IhWzO4sQPg` Cloud Types | Record, practice | Cumulus, stratus or too little, each checked. |
| | `mt_4pLvMN8uzL` Storm Safety | Explanation | The card names the right choice before the player picks. |
| Last crate (`last-crate`) | `mt_2GDBmKCJxs` Different Accounts of the Same Event; `mt_wWlZoLQBR6` Checking Sources Against Each Other | Record, practice (each) | Agree, conflict or different moments, and slip matching, all checked. |
| Missing date (`missing-date`) | `mt_wWlZoLQBR6` Checking Sources Against Each Other | Record, practice (second reference) | Shared detail and filing an undated page as open. |
| | `mt_X0Tr8IYaEd` Correlation vs Causation | Record, practice | Backed-or-check marks on a claim are judged; two same-year changes block the cause. |
| Act IV account (`act-four-account`) | `mt_X0Tr8IYaEd` Correlation vs Causation | Explanation | Either side is accepted; the replies and picnic example carry the idea. |
| | Ordering pages by year | Hold | The order depends on comparing year numbers. |
| Act IV orchard (`act-four-orchard`) | `mt_Hw70LI5xza` Observation vs Interpretation | Record, practice | Saw-or-guessed note sorting is checked. The existing reed-post reference stays an explanation. |
| | `mt_Wa44s-f8Ws` Simple tests and experiments | Hold | The trays are set by the game and the prediction is not judged, as with the regatta. |
| Act III route (`act-three-route`) | `mt_4emC463IyW` Comparing Time Durations | Explanation | The player picks an arrival time. The game supplies the duration and calculates the difference. |
| Act VI routes (`act-six-routes`) | `mt_4emC463IyW` | Explanation (second reference) | The reply counts both legs. Only the return time is checked. The latest-start question in `act-six-rain` is the same move and is not recorded separately. |
| Plan ahead (`plan-ahead`) | `mt_aWOK1npO5s` Making Change | Record, practice | Check, fix and make change two ways in cents. |
| Second shower (`second-shower`) | `mt_qgb76wHN2X` Fair testing | Record, practice (second reference) | The player sets starts and rain; the reply names what is unmatched. |
| | Drop predictions | Hold | Counting into a capacity, no new topic. |
| Returns (`returns`) | `mt_qgb76wHN2X`, `mt_h0gJcSuwdL`, `mt_lp3qyEujIv` | No new | The fair-test counterexample, basket reserve and witness line repeat moves recorded at the second shower, reed trade and headline. |
| Costume rack (`costume-rack`) | `mt_gu0NPDvlhY` Systematic Listing | Record, practice | Hat-by-bow grid, missing pairs and a guess before filling. |
| Lantern time (`lantern-time`) | `mt_KbCCmLmxYN` Interpreting visual information in texts | Record, practice | Phrase, strip marks and a supported boat or blank, checked; zero versus dash. |
| | `mt_OlhMP7ShFT` Pictures and Text Working Together | Record, practice | The example checks the named item and the detail only the drawing adds. |
| Acts III to VI other chapters (`act-three-letters`, `act-four-meeting`, `act-five-paths`, `act-five-props`, `act-six-journey`, `act-six-exchange`, `act-six-ending`) | none | Hold | Story choices, props and sorting rehearsals with no checked teaching move. The French and Spanish greeting cards are language choices this atlas does not map. |
| Proof desk (`proof-desk`) | `mt_OyOYHlZ2_T`, `mt_I65kFjWwnF` | Hold | The editor never reads the writer's words. |
| Nile cards (`nile-cards`) | H2 candidates | Hold | Its own header says readings and strips are free and never checked. |
| Music box, score (`music-box`, `score`) | none | Hold | Story-stage display. |

### Checks run (second pass)

- `node scripts/build-learning-atlas.mjs --check`: 277 references across 157 topics.
- `node test/grownup-atlas-checks.mjs`: passed with 277 references and 157 linked topics.
- `node test/factory-f2f3-checks.mjs`: passed after the two pinned counts changed.
- `node scripts/run-checks.mjs`: all checks passed (atlas, story packs, 406 source suites).
- `python3 test/grownup-atlas-browser.py`: 497 checks passed across 82 declared routes. It needs Python Playwright and `CHROME_PATH`, and takes about 20 minutes in the cloud container.

Marble Skill Taxonomy (v1) © Generative Spark, Inc. (Marble), pinned at `96a7933`. Database, graph and derived index: ODbL-1.0. Topic names and source-derived text: CC-BY-SA-4.0.
