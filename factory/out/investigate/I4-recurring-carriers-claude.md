# I4 · Recurring toys as carriers (Claude pass)

Investigation output for brief I4 in [spec 667](../../../docs/specs/667-task-factory.md) §6, run as an independent Tier A-deep pass. Docs only: no runtime code, saves, specs or deployments change. Nothing here is built or decided.

**Missing input, stated first.** Spec 667 says I4 reads the results of a first TOPIC-TRIAGE pass. None exists on `main` at `a37581d5`: `factory/out/` holds only `investigate/`. This map is therefore grounded directly in:

- [`factory/packs.json`](../../../factory/packs.json): 119 packs and 11 kinds of play, each with the pinned topics its spec names
- [`six-act-topic-plan.csv`](../../../curriculum/six-act-topic-plan.csv): the owning strand of all 1,590 topics
- [`topic-coverage.csv`](../../../curriculum/topic-coverage.csv)
- the world code under [`dist/world/`](../../../dist/world/)
- the owner's external audit ledgers, kept outside the repo, of which only aggregate counts are cited here

A topic "carried" below means **a pack that names it folds into that carrier**. That is a routing claim, weaker than a mention in a world spec and much weaker than teaching (spec 666 §2). TOPIC-TRIAGE should test this map one topic at a time. It should not inherit the map.

- **Base.** `origin/main` at `a37581d5`, plus the landed I1 memos and [synthesis](I1-five-strands-synthesis.md). No other branch, worktree, PR or I3/I4 file by another model was read.
- **Places.** Only the ten stop IDs in [`valley.json`](../../../dist/world/content/valley.json).
- **Pins.** Marble `96a7933` (topics, edges, plan); research at `d0e6832` was not needed here. Jane `LESSONS.md` at `c29aa5a`, studied only.

## 0. The answer in brief

**Eight carriers on six built bases.** Of the 130 pack and kind rows, 113 fold into eight recurring toys and situations, and 17 stay out on purpose (§3). Six carriers run on toys that already play on `main`. The other two need one new prop (a globe at Dot's landing) and one Act IV scene (the meeting table). No carrier needs a new one-visit bench.

| # | Carrier | Built base on `main` | Packs and kinds | Topics named |
| --- | --- | --- | ---: | ---: |
| 1 | Jug, scoop and coin | cauldron, café counter, market stall, birthday tray | 12 | 201 |
| 2 | Mill workbench and cart | miller's cart and planks | 18 | 210 |
| 3 | Brass glass and archive drawer | Lucie's bookstall and glass | 17 | 186 |
| 4 | Post, parcels and the globe | Léon's bell boat, Nuria's parcel table; **globe and post office not built** | 14 | 187 |
| 5 | Stage and lamp | Story Loft, Wick's shadow theatre | 15 | 141 |
| 6 | Card row and ribbon gate | Bobbin's clockwork window, Bramble's ribbons | 11 | 133 |
| 7 | Records: garden book and reed post | Dot's garden book, reed post, heron count | 19 | 239 |
| 8 | Meeting table and Gazette | **none; an Act IV situation** | 7 | 78 |

Together they carry 1,170 of the 1,307 topics that any pack names, out of 1,590 pinned. What screens cost is **bases, not carrier labels**. Merging the eight into five umbrella names would save no screen (§4 option D).

The gaps are as important as the map (§3). Systematic phonics, grammar, number fluency, the human body, L1 and L3 must not be dressed up as world toys. Nor should the 283 topics no pack names at all, which include almost all of C1, L1, L2 and L3.

## 1. How the map was built

1. **Start from what plays.** The bases come from the world code, not from plans. The valley mounts the mill, the counter, the market, the garden book, the Loft, the birthday tray, the reed post, Léon's quay and Lucie's bookstall from [`valley.mjs`](../../../dist/world/valley.mjs). The farm's walkable yard mounts the cauldron, the sky whale, the shadow theatre and the clockwork shop window from [`cauldron.mjs`](../../../dist/world/cauldron.mjs).
2. **Group by hands, not by subject.** A carrier is a set of verbs the child already knows from one or more bases. A new topic rides an old verb with new content, as spec 610 §6 frames toys as packs of rounds.
3. **Route every row once.** Each of the 130 rows in `factory/packs.json` gets one primary carrier or the gap list, by reading its title, strands and named topics. A pack can lend a single encounter to a second carrier: pack 138's book routes ride the post in [I3-E3](I3-far-places-claude.md), while the pack's home stays the glass. Counts come from a scratch script joining the routing to the pinned plan.
4. **Check against the owner's audit.** The owner's ledgers give the starting point. 125 Library rooms sit behind the Library door and 7 are linked from a world stop. Three of the five principal toys in spec 610 have a playable first version. 1,442 of 1,590 topics (90.7%) have neither an activity reference nor a world-spec mention. Seven strands have no atlas activity link: M4, E5, S4, S7, H2, L2 and L3. This map aims at that gap, and it moves nothing out of the Library.

**A correction to I1.** I1's carrier table puts Bobbin's clockwork window at `cafe`. On `main` it is mounted with the farm's shops (`attachClockwork` in `dist/world/cauldron.mjs`), so its stop is `farm`. The I1 encounters that use it (C1-E1 to C1-E6, L2-E2) keep their design and change only their place line.

## 2. The carrier map

### 2.1 Carriers, bases, verbs and packs

| # | Stops | Base (spec, file) | Core verbs | Strands carried (topics) | Packs and kinds absorbed |
| --- | --- | --- | --- | --- | --- |
| 1 · Jug, scoop and coin | `farm`, `cafe`, `ribbon` | Built: cauldron ([612](../../../docs/specs/612-world-first-cauldron-round.md), `cauldron-core.mjs`); counter ([624](../../../docs/specs/624-supper-and-ribbons.md), `counter.mjs`); market stall ([633](../../../docs/specs/633-the-orchard-stall.md), `orchard-core.mjs`); birthday tray ([636](../../../docs/specs/636-embers-birthday.md), `birthday-core.mjs`) | count in, scoop by ones and groups, fill to a line, pour, share, pay, give change | M3 75, M1 37, S5 27, M2 26, M5 16, M7 14, S6 5, M6 1; L1 by family only | `pack-145`, `pack-168`, `pack-191`, `pack-196`, `pack-197`, `pack-198`, `pack-199`, `pack-200`, `pack-201`, `pack-209`, `pack-211`, `pack-235` |
| 2 · Mill workbench and cart | `mill` | Built: miller's cart and planks ([623](../../../docs/specs/623-millers-cart.md), `mill-core.mjs`) | measure, saw to a mark, fit, stack, load and test with the cart | M5 74, S6 41, S7 35, H2 20, S1 15, S5 13, M3 5, S8 4 | `pack-135`, `pack-137`, `pack-139`, `pack-147`, `pack-154`, `pack-163`, `pack-167`, `pack-170`, `pack-176`, `pack-178`, `pack-182`, `pack-184`, `pack-185`, `pack-186`, `pack-206`, `pack-208`, `kind-124`, `kind-126` |
| 3 · Brass glass and archive drawer | `paris`, lent anywhere | Built: bookstall and glass ([628](../../../docs/specs/628-lucies-bookstall.md), [654](../../../docs/specs/654-one-for-the-cat.md), [655](../../../docs/specs/655-two-at-their-windows.md); `glass.mjs`, `archive-core.mjs`) | look closely, stamp a kind, file in the drawer, compare two accounts | H2 60, E3 49, S8 29, S2 11, M1 8, H1 7, S7 6, S3 5 | `pack-133`, `pack-134`, `pack-138`, `pack-142`, `pack-156`, `pack-157`, `pack-158`, `pack-160`, `pack-165`, `pack-173`, `pack-233`, `pack-257`, `pack-261`, `pack-267`, `pack-270`, `pack-272`, `kind-122` |
| 4 · Post, parcels and the globe | `ferry`, `saules`, `vadoalto` | Partly built: Léon's bell boat ([626](../../../docs/specs/626-leons-bell-boat.md), `bell-boat.mjs`, `quay-core.mjs`); Nuria's parcel at the reed post ([625](../../../docs/specs/625-reed-post.md), `reed-core.mjs`). Not built: the post office toy (spec 610 §6, a sketch) and the globe wall (I1 owner question 4) | read, address, pack, route a parcel on a map, pin to the globe, reply from word tiles | S4 70, M5 30, E2 20, E4 18, S3 14, E1 13, S7 9 | `pack-143`, `pack-144`, `pack-152`, `pack-153`, `pack-171`, `pack-187`, `pack-207`, `pack-227`, `pack-228`, `pack-229`, `pack-251`, `pack-256`, `pack-277`, `pack-278` |
| 5 · Stage and lamp | `cafe` · Story Loft, `farm` · yard | Built: the first show ([670](../../../docs/specs/670-the-first-show.md), `loft-core.mjs`); Wick's shadow theatre ([646](../../../docs/specs/646-wicks-shadow-theatre.md), `shadow-core.mjs`) | order picture cards, rehearse, cue, hang flats, move a light, cast a shadow | S8 39, S6 36, E2 25, E3 14, S2 11, E5 9 | `pack-141`, `pack-146`, `pack-159`, `pack-162`, `pack-164`, `pack-172`, `pack-177`, `pack-179`, `pack-236`, `pack-253`, `pack-255`, `pack-264`, `pack-265`, `pack-276`, `kind-115` |
| 6 · Card row and ribbon gate | `farm` · shop window, `ribbon` | Built: Bobbin's window ([642](../../../docs/specs/642-the-clockwork-window.md), `clockwork-core.mjs`); Bramble's ribbons and the magpie's tune ([624](../../../docs/specs/624-supper-and-ribbons.md), `ribbon-core.mjs`) | lay steps, wind and run, find the wrong step, tie a repeat, find the rule | M7 40, M5 35, M4 24, M6 15, M2 9, L2 3, C1 2; C1 by family through I1 | `pack-181`, `pack-183`, `pack-192`, `pack-193`, `pack-194`, `pack-195`, `pack-202`, `pack-204`, `pack-205`, `kind-121`, `kind-123` |
| 7 · Records: garden book and reed post | `farm`, `marsh`, `vadoalto` | Built: Dot's garden book ([635](../../../docs/specs/635-dots-garden-book.md), `garden-core.mjs`); reed post ([625](../../../docs/specs/625-reed-post.md), `reed-core.mjs`); heron count ([653](../../../docs/specs/653-how-many-herons.md), `herons.mjs`) | look, slide a marker, tally, rule a column, compare morning and later, keep a plan | S3 57, M1 35, S2 33, S7 30, M2 20, S1 17, M6 16 | `pack-140`, `pack-149`, `pack-150`, `pack-151`, `pack-155`, `pack-161`, `pack-166`, `pack-169`, `pack-175`, `pack-188`, `pack-189`, `pack-190`, `pack-203`, `pack-230`, `pack-231`, `pack-232`, `pack-260`, `kind-116`, `kind-127` |
| 8 · Meeting table and Gazette | `cafe` · the square | Planned: Act IV ch3 and ch4 of [spec 120](../../../docs/specs/120-keeper-of-the-ways.md) §7; no toy yet | hear each side, choose who speaks next, pin a reason, print a box in the Gazette | H2 20, E2 19, E3 14, E5 13, E4 9, H1 3; L3 by family only | `pack-136`, `pack-180`, `pack-258`, `pack-271`, `pack-273`, `pack-274`, `pack-275` |

Strand counts are distinct pinned topics named by the absorbed packs. A topic named by packs on two carriers counts on both. That is why the eight rows sum to more than 1,170.

### 2.2 Strand families per act

Families are from [six-act-strands](../../../docs/six-act-strands.md), as candidates. An act column means the carrier offers that family there, never that a child must visit. Built or accepted encounters are cited.

| # | I | II | III | IV | V | VI |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | M1-I, M2-I, M3-I, M5-I, L1-I, S5-I | M2-II (636), M5-II and L1-II (633), M1-II, M3-II | M3-III, L1-III (floating market), M1-III, S5-II | M3-IV, L1-IV, M2-IV | M3-V, L1-V | M3-VI, L1-VI, M2-VI |
| 2 | M5-I, S6-I, S5-I, S1-I | M5-II, S6-II, S1-II | M5-III, S6-III, S1-III, S7-II, H2-III (I1 H2-E3), S8-II (I1 S8-E3) | M5-IV, S6-IV, S7-IV, S1-IV | M5-V, S6-V, H2-V (I1 H2-E5), S1-V | M5-VI, S6-VI, S7-VI, S1-VI |
| 3 | H1-I, S8-I, S1-I, E3-I | H2-I and H2-II (I1 H2-E1), S8-I (I1 S8-E1), H1-II, E3-II | H2-III, H1-III, E3-III, S8-III | H2-IV (I3-E2), H1-IV, E3-IV, S8-IV, S2-IV | H2-V, H1-V, E3-V, S8-V | H2-VI, H1-VI, E3-VI |
| 4 | E4-I, E3-I, M5-I | S4-I and S4-II (I1 S4-E1), E4-II, E5-II | S4-II and S4-III (I1 S4-E3 and S4-E4, I3-E1), H2-III (I3-E3), M5-III, E3-III, E4-III, S3-III | S4-IV, M5-IV, E4-IV, S7-IV | S4-V, E4-V | S4-VI (I1 S4-E6), M5-VI, M1-VI, L1-VI, E4-VI |
| 5 | S6-I, S8-I, E5-I | E5-II, E4-II and L2-II (670), S6-II, S8-II | E5-III, E3-III, S6-III, S4-II (I1 S4-E2) | E5-IV, S6-IV, S8-IV | E5-V (the travelling show), S8-V | E5-VI, E4-VI |
| 6 | C1-I, M4-I, M5-I, M7-I | C1-I (I1 C1-E1), M4-II, M7-II | C1-II (I1 C1-E2), M4-III, M5-III, M6-III, L2-III (I1 L2-E2) | C1-III and C1-IV (I1 C1-E3, C1-E4), M4-IV, M7-IV, M6-IV | C1-V (I1 C1-E5), M4-V, M7-V | C1-VI (I1 C1-E6), M4-VI, M7-VI |
| 7 | S3-I, S7-I, M6-I, S1-I, S2-I | S1-II, M6-II, S7-II (635), S3-II, S2-II | M6-III, S3-III, S7-III | S1-IV, M6-IV, S3-IV, S7-IV, M1-IV (flood post below zero), S4-IV (I1 S4-E5) | M6-V, S1-V, S3-V, S7-V | M6-VI, S1-VI, S3-VI, S7-VI |
| 8 | (none) | E5-II, L3-II, E4-II | E5-III, E3-III, L1-III | E5-IV, L3-IV, E4-IV, E3-IV, H2-IV (I1 H2-E4), M6-IV | E4-V (the newspaper path), E5-V, L3-V | L3-VI, E5-VI, E4-VI |

L1 and L3 appear only as families. No pack names a single L1 or L3 topic, so these cells wait for TOPIC-TRIAGE to name IDs. L3 stays story and conversation, and nothing reads a child's choices as evidence of feeling or character (L3-VI).

### 2.3 Which carriers carry each strand

Distinct pinned topics per strand, by carrier. "Gap packs only" means topics named only by the packs in §3. "No pack" means topics no pack or kind names at all.

| Strand | Pinned | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Any carrier | Gap packs only | No pack |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| M1 | 118 | 37 | 2 | 8 | 3 | · | 2 | 35 | · | 64 | 49 | 5 |
| M2 | 57 | 26 | · | · | · | · | 9 | 20 | · | 45 | 0 | 12 |
| M3 | 85 | 75 | 5 | 1 | · | 1 | 3 | 2 | · | 77 | 0 | 8 |
| M4 | 25 | · | 1 | · | 1 | · | 24 | · | · | 24 | 0 | 1 |
| M5 | 137 | 16 | 74 | 3 | 30 | · | 35 | 8 | · | 128 | 2 | 7 |
| M6 | 33 | 1 | · | · | · | · | 15 | 16 | · | 32 | 0 | 1 |
| M7 | 48 | 14 | · | · | · | · | 40 | 2 | · | 46 | 0 | 2 |
| E1 | 52 | · | · | 1 | 13 | 3 | · | · | · | 17 | 32 | 3 |
| E2 | 96 | · | · | · | 20 | 25 | · | 8 | 19 | 63 | 28 | 5 |
| E3 | 79 | · | · | 49 | 2 | 14 | · | · | 14 | 66 | 0 | 13 |
| E4 | 38 | · | · | · | 18 | 1 | · | · | 9 | 23 | 0 | 15 |
| E5 | 21 | · | · | · | · | 9 | · | · | 13 | 20 | 0 | 1 |
| S1 | 30 | · | 15 | 3 | 3 | · | · | 17 | · | 28 | 0 | 2 |
| S2 | 88 | · | · | 11 | 3 | 11 | · | 33 | · | 50 | 26 | 12 |
| S3 | 85 | · | · | 5 | 14 | · | · | 57 | · | 69 | 0 | 16 |
| S4 | 77 | · | · | · | 70 | · | · | 6 | · | 72 | 0 | 5 |
| S5 | 40 | 27 | 13 | · | · | · | · | · | · | 39 | 0 | 1 |
| S6 | 80 | 5 | 41 | 2 | 1 | 36 | · | · | · | 76 | 0 | 4 |
| S7 | 76 | · | 35 | 6 | 9 | 2 | · | 30 | · | 67 | 0 | 9 |
| S8 | 71 | · | 4 | 29 | · | 39 | · | 5 | · | 69 | 0 | 2 |
| H1 | 7 | · | · | 7 | · | · | · | · | 3 | 7 | 0 | 0 |
| H2 | 83 | · | 20 | 60 | · | · | · | · | 20 | 83 | 0 | 0 |
| C1 | 21 | · | · | 1 | · | · | 2 | · | · | 2 | 0 | 19 |
| L1 | 37 | · | · | · | · | · | · | · | · | 0 | 0 | 37 |
| L2 | 18 | · | · | · | · | · | 3 | · | · | 3 | 0 | 15 |
| L3 | 88 | · | · | · | · | · | · | · | · | 0 | 0 | 88 |
| **Total** | **1,590** | | | | | | | | | **1,170** | **137** | **283** |

C1 and L2 look nearly empty here only because packs rarely name their IDs. The accepted I1 sequence names 13 of the 21 C1 IDs and all 18 L2 IDs and places them on carriers 6 and 5 and on the guide's demonstrations. S4's 70 on the post and globe are the reason that carrier is worth its one new prop.

## 3. The gaps no carrier covers

These are not failures of the map. They are things a world toy should not pretend to teach. Each has a better home.

| Gap | Size | Why not a world toy | Where it belongs |
| --- | --- | --- | --- |
| **Systematic phonics, decoding and spelling** (E1) | 32 topics only in `pack-250`, `pack-252`, `pack-254`, `pack-263`, `pack-266`, `pack-268`; 3 in no pack | A sound-by-sound sequence needs explicit, ordered teaching and recorded speech. A sign or an address label can be a different use (test 4), but not the sequence. E1-I and E1-VI keep handwriting as adult-observed paper work | Word Workshop and the Library's reading rooms, which spec 49 §8 keeps as the first priority; paper with a grown-up |
| **Grammar and vocabulary instruction** (E2) | 28 only in `pack-259`, `pack-262`, `pack-269` | Sentences appear in every carrier, but clause and punctuation teaching is a lesson, not a pratfall | Library rooms; carriers 4, 5 and 8 give uses |
| **Number fluency practice** (M1, M2) | 49 M1 topics only in `pack-210`, `pack-212`; M2-II's full table practice | A toy that drills becomes a timer by another name | Library practice rooms (Quick Sums and the like), never timed; carrier 1 uses the facts |
| **The human body and health** (S2) | 26 only in `pack-148`, `pack-174`, `pack-234`; 12 in no pack | S2-VI keeps specialist health separate, with no personal health assessment. Pip's supper is a story, not a body lesson | Library rooms with reviewed body packs; the stage's puppet (`pack-159`) carries only the frame model |
| **Self and relationships** (L3) | 88 topics; no pack names any | A toy that scores a kind choice turns care into points. L3-VI forbids inferring empathy or character from play | Story scenes (carrier 8 hosts the families), a grown-up beside the child; TOPIC-TRIAGE to name candidate IDs |
| **Money and enterprise IDs** (L1) | 37 topics; no pack names any | Carrier 1 already plays L1-I and L1-II (633), but no topic is named | TOPIC-TRIAGE first; no real-money transactions (L1-VI) |
| **Learning practices** (L2) | 15 topics named by no pack | Accepted in I1 as the guide's demonstrations, not a toy | The cast across all carriers, starting at the Loft (I1 synthesis); nothing measured |
| **Specialist and higher work** | M4-V and VI, M5-V and VI trigonometry, M6-V, S5-VI apparatus, S6-V quantitative circuits | Each needs a defined model, units and its own reviewed activity (spec 49 §7) | The Keeper's Desk (spec 118) and subject-reviewed Library activities; a carrier can host a later use |
| **Off-screen and real observation** | `kind-128` Out and About | Real fieldwork happens with an adult, outside. Spec 49 §5 keeps adult reports a separate source kind | Off-screen, adult-led |
| **Language destinations** | `kind-117` River Market (Spanish); the Paris French rooms | Full language work needs its own panel-reviewed text (spec 117) | Their own destinations at `vadoalto` and `paris`; carrier 4 carries letters, not the course |
| **Pathways outside Marble** | `kind-125` Sign Painter; music, keyboarding, programming beyond the pin | Spec 610's sign shop is still a sketch (owner question 2). A bell or a painted sign does not make a course | Their own extension pathways |
| **History beyond the pin** | H2-VI worlds the pin lacks | No topic IDs exist to carry | An H2 extension pathway, [I3](I3-far-places-claude.md) owner question 3 |
| **Topics no pack names** | 283 across all strands | Routing them by guesswork would invent placements | TOPIC-TRIAGE (spec 667), then revisit this map |

## 4. Options considered

| Option | Shape | For | Against |
| --- | --- | --- | --- |
| A. One home per strand | 26 homes | Simple to brief | 26 places to build and revisit; repeats spec 666's one-visit risk |
| B. Spec 610's five principal toys | Cauldron, workbench, counter, sign shop, post office | Already the plan of record | Leaves H2, S4, S8, C1 and L2 homeless (the spec 666 finding). Makes the sign shop pretend to be a phonics sequence. Two of the five are unbuilt |
| **C. Verb carriers on built bases** | Eight carriers, six built bases, one prop and one Act IV scene | Every topic rides hands the child already knows; 113 of 130 rows fold in; the gaps are explicit | Some carriers span two or three stops, so slice specs must say which base hosts which round |
| D. Five umbrella carriers | Merge 2+6 (mechanisms), 3+4 (paper), 5+8 (rooms of the town) | A shorter list | Bases, not labels, cost screens, so this saves nothing and blurs which verbs a round uses |
| E. One curiosity cabinet | A new museum room for every strand | One place to see progress | A new bench, which spec 666 asks to avoid; pulls learning out of the story (also rejected in I1) |

**Recommendation: C.** Keep 610's cauldron, workbench and counter as they are (carriers 1 and 2). Fold the post office into carrier 4, where letters ride with parcels and the globe. Do not build the sign shop as a carrier unless the owner wants it as a different-use surface for Word Workshop (owner question 2).

## 5. Consolidation and build priority

Ordered by the existing Act II milestone, then by the strands with no home, then by the size of what folds in for the least new building.

1. **Carriers 1, 7 and 5, for the Act II milestone.** All built. Spec 666 §3's three returns (ticket table, garden plan sheet, interval tray) and the Loft rehearsal (I1 L2-E1) are each one new round on an existing base. New screens: none.
2. **Carrier 3, the glass and drawer.** Built. It hosts the first H2 and S8 encounters (I1 H2-E1, S8-E1) and I3-E2. Its 17 packs fold in as card sets for a toy that already exists. New screens: none.
3. **Carrier 6, the card row and ribbon gate.** Built. It hosts I1 C1-E1 and the M4 and M7 packs. Its one open question is the Guessing Owl (I1 owner question 3).
4. **Carrier 2, the mill.** Built, and it carries the largest M5 and S6 share. Its packs are mostly Act III and later, so it waits for spec 627's story layer more than for code.
5. **Carrier 4, the post and globe.** The main new build. Add the globe as a prop on the existing `ferry` stop first (I1 S4-E1, I3-E1), and decide whether a post office screen is needed at all once letters already ride Léon's boat and Nuria's parcel table. It carries 70 of S4's 77 topics, the strand with no home today.
6. **Carrier 8, the meeting and Gazette.** Specify it with Act IV. Nothing gets built before then.

**Folding rule for PACK-RECON.** Spec 667's PACK-RECON record already has a "world home" field. Use this map's carrier and stop as the proposed value for each row, and record any change there. No new file or registry is needed.

## 6. Open owner questions

1. **Eight carriers, or fewer?** Accept the eight? Or keep the six built ones and leave 4 and 8 until their acts are specified?
2. **The sign shop.** Drop it as a carrier and keep E1 in Word Workshop, with the post and market signs as different uses (recommended)? Or keep it as spec 610 planned?
3. **The globe prop at `ferry`.** Carrier 4 rests on it (I1 owner question 4).
4. **A post office screen.** Is one needed once Léon's boat and Nuria's parcel table carry letters?
5. **TOPIC-TRIAGE next.** Run it on the 283 topics no pack names, and on all L1 and L3 topics, before any carrier claims them?
6. **The clockwork window's stop.** Confirm `farm` (as the code mounts it) for the I1 C1 encounters.

## 7. Verification

Run before committing by a scratch script outside the repository, against the files at `a37581d5`. Results are in the commit summary.

- Every `pack-*` and `kind-*` ID here exists in `factory/packs.json`. The routing places all 130 rows exactly once (113 in carriers, 17 in the gaps).
- Every `mt_*` ID (none is cited here) exists in the pinned `topics.json`.
- The counts in §0, §2.1, §2.3 and §3 reproduce from `packs.json` and `six-act-topic-plan.csv`.
- Every backticked place is one of the ten stop IDs in `valley.json`. Every cited `dist/world/` file exists.
- Every relative link resolves on disk.
- No age or grade wording. No mastery locks, points, medals, streaks, timers, grit counters or empathy scores proposed. No private paths or private notes: the owner's ledgers are cited by aggregate counts only.
- `git diff --check` is clean, and only the two new memo files are added.
