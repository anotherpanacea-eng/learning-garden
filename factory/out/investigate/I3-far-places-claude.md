# I3 · Far places, honestly (Claude pass)

Investigation output for brief I3 in [spec 667](../../../docs/specs/667-task-factory.md) §6, run as an independent Tier A-deep pass. Docs only: no runtime code, saves, specs or deployments change. Nothing here is built or decided. Each encounter is a candidate for its own slice spec and review.

- **Base.** `origin/main` at `a37581d5`. Read: the landed I1 memos and [the I1 synthesis](I1-five-strands-synthesis.md), which is the accepted starting sequence. No other branch, worktree, PR or I3/I4 file was read.
- **Pinned taxonomy.** [`topics.json`](../../../curriculum/marble/topics.json) and [`dependencies.json`](../../../curriculum/marble/dependencies.json) at Marble `96a7933` (1,590 topics, 3,221 edges).
- **Upstream research.** Marble `teaching-research.json` at `d0e6832`. Every misconception and practice below is paraphrased (CC BY-SA 4.0); none is copied, and the age ranges in those records are left out.
- **Jane.** `LESSONS.md` at `c29aa5a`, section "History rotation (world and Your Place)". Studied only. Its points, medals, bosses, streaks, timers and quest locks are not adopted, and neither is its rule of opening later topics only after earlier ones.
- **Places.** Only the ten stop IDs in [`valley.json`](../../../dist/world/content/valley.json). A sublocation after `·` names a spot inside a stop.

## 0. The answer in brief

The valley is a cosy fiction set in a real mountain range. Far places stay honest when **the fiction never travels to them and never speaks for the people who live there**. Real places reach Willowbank as labelled things: a photograph, a map, a page or a published account, each with a line saying where it came from. The cast reads, asks, compares and sometimes gets it wrong. Nobody in the cast belongs to a real living people, and nobody puts invented words in a real community's mouth.

Three things make this workable:

1. **Rules a slice author can apply line by line** (§1), drawn from what the repo already does well. The pack source audits already label fiction, voice no real community member and cut claims their sources disagree on ([153 audit](../../../docs/source-audits/153-cold-shelf.md)). Jane's history rotation is adapted to acts without locks.
2. **A source review that extends the spec 117 panel** from language to fact and representation (§2). It reuses the pack audits, the three-provider panel and its resolution rules. It adds one source floor: for living communities, at least one source the community publishes itself. It is honest that three models are not three communities.
3. **Three first encounters** (§3), each opening one honesty thread that I1's sequence lacks:
   - **I3-E1 · Who lives at the top of the world?** (S4, Act III). The Arctic has homelands and Antarctica has visitors. This is the strand's first encounter with a living community.
   - **I3-E2 · Two sides, one treaty** (H2, Act IV). Egypt among its African and Asian neighbours, checked against the other side's record. It fills a gap that [spec 165](../../../docs/specs/165-lighthouse-and-library.md) documents.
   - **I3-E3 · Books over the mountains** (H2, Act III). Baghdad, Mali and Song China reached directly, under a documented spec 49 §8 exception to the pinned route through the Crusades, which needs the owner's decision.

## 1. Design rules

The rules bind slice specs, companion text and art briefs. Each one names its source in the repo or upstream. Rules with no source are marked as this memo's proposals.

### 1.1 S4 far places and living communities

| # | Rule | Source |
| --- | --- | --- |
| S4-R1 | **The valley never travels; the world arrives.** The story whale asks questions and never lands the child in a real ocean, ice sheet or forest. Real places come by post, parcel, book and picture, and pin to the shared globe. | I1 synthesis, "Whale and letters" (globe recommended, owner to confirm the whale premise) |
| S4-R2 | **Every real thing carries a source line**: who made the photo, map or account, and when. A drawn copy of a real photo still names its original. | [Spec 120](../../../docs/specs/120-keeper-of-the-ways.md) §11 (fiction and history labelled), §8 writing rules (*check* until cleared) |
| S4-R3 | **No cast member belongs to a real living people.** No invented dialogue, letter or first-person caption for a real community. Their words appear only as attributed published text. | 153 audit, "Fiction labels": no community member is voiced |
| S4-R4 | **Present tense, specific names.** Name the people and place in the community's own terms (Inuit, Sámi, Yanomami), say they live there now, and show today beside tradition. Never a generic "tribe", never a people of the past. | Marble research for `mt_rqalOvjkj3` and `mt_2zJ1NrGgYm`, paraphrased |
| S4-R5 | **Knowledge, not magic.** This world has witches, spells and seven schools. Indigenous knowledge is never a spell, a school, a potion ingredient or a mystery. It is tested knowledge that named people hold. | This memo; research for `mt_rqalOvjkj3` frames it as tested environmental knowledge |
| S4-R6 | **No costume, no sacred props.** Clothing, patterns, drums, songs and ceremonies of a living people are never hats for the whale or Pip, never decoration or ambient sound, and never a dress-up choice. | Research for `mt_2zJ1NrGgYm` (costume framing as a misconception); [662](../../../docs/specs/662-the-whales-hat.md) hats stay fictional |
| S4-R7 | **People are not an adaptation.** Pair a human tool with an animal adaptation only to show the difference: people choose, invent, borrow and change their tools, and animals do not choose their bodies. | This memo, building on I1 S4-E6's blubber pratfall |
| S4-R8 | **Explorers had teachers.** Polar-explorer stories say whose knowledge the explorers relied on, and never call an inhabited place discovered. Antarctica, with no Indigenous people, is said plainly to be the exception. | 153 audit S36 and S50 (Amundsen and the Netsilik Inuit); pinned `mt_aO018DkCun` description |
| S4-R9 | **Change without doom or rescue.** Conservation and climate are told calmly, with the community as actors, never as people to be saved. Act III's exchanges run both ways. | [Spec 49](../../../docs/specs/49-six-act-curriculum.md) §4 Act III (not a saviour story); 153 audit (warming named calmly) |
| S4-R10 | **Topic descriptions are a scope list, not copy.** Some pinned descriptions lean on material-culture lists (snow houses, skins, sleds) that, used alone, make the past-tense picture the research warns against. Write from reviewed sources. | Pinned `mt_rqalOvjkj3` description against its own research record |

### 1.2 H2 historical worlds

| # | Rule | Source |
| --- | --- | --- |
| H2-R1 | **History happens in history, fiction happens in Willowbank.** The cast reads, asks and compares. They never appear inside a historical scene, and no real event happens in the valley. A fictional place shown beside a real picture says which is which. | Spec 120 §11; [six-act-strands](../../../docs/six-act-strands.md) H1-VI (no fictional-town substitution) |
| H2-R2 | **Attribute beliefs and claims.** "People in Egypt believed…", "The king's wall says…". Living religions (Islam, Christianity, Judaism, Buddhism and others) get the same attributive voice. Their rituals are never staged as play, sacred texts are never props, and the Prophet Muhammad is never depicted. | Research for `mt_Zy-CKUkq34` (attributive form), paraphrased; this memo for living-religion art |
| H2-R3 | **Two sides where there were two sides.** A war, conquest or treaty shows at least two attributed accounts. No people or religion is ranked good or bad. Violence stays off the page. | Research for `mt_Zy-CKUkq34` and `mt_NnlnxCx1DO`, paraphrased; spec 120 §8 (nobody dies in the fiction) |
| H2-R4 | **Contemporaries, not stages.** Every world sits on one shared timeline beside Europe. Never order societies as primitive to advanced. | Research for `mt_eosO26KE-Z`, paraphrased |
| H2-R5 | **Orient the map first.** North, which way the river flows and the coast come before any site. Egypt sits on a map of Africa. | Research for `mt_C3eNLQJlgt` and `mt_8UL1opbJEt`, paraphrased; Jane rule 2 (match geography) |
| H2-R6 | **Say "not sure" where scholars are not.** Punt's location, a battle's outcome and a disputed date stay uncertain in child text, with both sources cited. | [156](../../../docs/specs/156-houses-of-forever.md) trade map ("Punt's exact place is unknown") |
| H2-R7 | **Objects say where they are now.** An artefact card names the museum or site that holds it, and how it got there when that is known. Human remains are never toys or jokes. | Six-act-strands H2-V (archaeology ethics); this memo |
| H2-R8 | **No colour-coding people.** Art never uses skin colour to sort sides. A royal image of bound foreign captives appears only as a labelled royal claim, never as decoration. | This memo |
| H2-R9 | **Name the gaps in the pin.** H2-VI asks for worlds beyond Europe that the pin barely holds. Do not invent topic IDs. A beyond-the-pin world is an extension pathway with its own source-reviewed packs, as Jane's Andes path is. | Jane rotation (its own Andes and Peru path); six-act-strands H2-VI; owner question 3 |

### 1.3 Jane's history rotation, adapted for Willowbank

Jane's rotation has a cap of two, matched geography, then a switch, and over a long cycle both world history and the learner's own place. Willowbank adapts each part as an **authoring rule for what the story offers next**. Nothing closes, and a child can revisit any world at any time.

1. **Cap of two.** At most two H2 encounters in a row on one world or region. Following Jane's own example, Greece and Rome count as one Mediterranean region, which answers I1 owner question 9: I1's Rome (H2-E3) then Athens (H2-E4) is one region, two visits, and allowed.
2. **Match geography.** Each H2 encounter uses a map of its own region, oriented first (H2-R5), and pins to the shared globe.
3. **Then switch** world or question. Over any two acts, include a world outside Europe and the Mediterranean, and include the valley's own real region.
4. **"Your Place" is the real Pyrenees, never the fictional town.** Jane's local-history thread maps onto spec 120 §9's archive packs (Valencia 1957, flood marks in France, Paris 1910), not onto Willowbank, which is fiction.
5. **No ladders.** Jane opens later Marble topics only after earlier rungs are taught. Willowbank teaches the needed earlier topics inside or before the encounter (I1's crosswalks) and never gates.

With the three encounters below, the H2 order becomes: Egypt (I1 H2-E1, Act II), Egypt (H2-E2, III), **medieval worlds beyond Europe (I3-E3, III)**, Rome (H2-E3, III), **Egypt and its neighbours (I3-E2, IV)**, Athens (H2-E4, IV), medieval valley (H2-E5, V), Crusades accounts (H2-E6, VI, optional after I3-E3). No world runs three times in a row, a non-European world appears in each of Acts II, III and IV, and the archive's real flood packs interleave as the Your Place thread.

### 1.4 Amendments to I1's accepted first encounters

- **S4-E1 (globe, Act II).** Animal and place cards are real photographs or credited drawings with source lines (S4-R2). No people cards yet. The first people card waits for I3-E1 and its review (§2).
- **H2-E1 (Nile, Act II).** The god card is labelled "people believed" (H2-R2). The map is Africa first (H2-R5). The loaf mould and palette cards name the museum that holds each object (H2-R7, *check*).
- **H2-E6 (Crusades, Act VI).** If the owner accepts the I3-E3 exception, H2-E6 becomes optional depth, not the route to the world beyond Europe.

## 2. A source-review method for the multi-model panel

### 2.1 What it reuses

- **Pack source audits.** Every S4 and H2 pack already has one under [`docs/source-audits/`](../../../docs/source-audits/), with a source table, claim checks, rights notes, fiction labels and open checks. The [153 audit](../../../docs/source-audits/153-cold-shelf.md) still lists "Inuit and Sámi review" as open, and the [138 audit](../../../docs/source-audits/138-keepers-of-books.md) asks a subject reviewer to confirm its West African, Islamic and Chinese sections against primary scholarship. The method closes those open items. It adds no new file type.
- **The spec 117 panel.** At least three current frontier models from different providers review independently from one recorded prompt. Fixes all agree on are applied. Disagreements take the simplest wording all accept, or the line is dropped. No line any reviewer marks as an error stays without a stated reason. The record goes in `docs/reviews/`, the review binds to a text revision, and changed lines are re-panelled ([117](../../../docs/specs/117-spanish-river-market.md), [resolution](../../../docs/reviews/117-spanish-panel/resolution.md)).
- **Spec 120's *check* marks** and spec 667's second-opinion rule.

### 2.2 Steps for each slice that puts real places or peoples in child text

1. **Claim table (slice author).** Every factual sentence, date, place name, word in another language and real image in the child text is one row with its source row from the pack audit, or a new source row. Unsourced rows stay *check* and do not ship.
2. **Source floor.** History needs a scholarly or museum source. Wikipedia and commercial pages point the way but do not count alone, which the 153 audit already notes. A living community also needs **at least one source the community publishes about itself**: one of its own organisations, parliaments or cultural bodies (named in the slice, *check*). A contested point cites both sides and the copy says "not sure" (H2-R6).
3. **Names and words in other languages** (Inuktitut, the Sámi languages, Arabic, Chinese) use the spelling of a cited community or scholarly source. Keep them few, and give each an English line beside it, as spec 120 does for Spanish and French.
4. **Panel prompt.** Each reviewer receives the child text, the claim table with links, the rules in §1 as a checklist and the slice's questions. For each problem it reports the line, the kind (factual error against the cited source, unsupported claim, representation problem with the rule number, name or spelling, load, giveaway), a fix, a confidence level **and the source behind its finding**. A finding without a source is marked "from memory" and starts a lookup, not an edit.
5. **Resolution** follows spec 117, with two additions. A factual dispute is settled by sources, not by vote. **A representation flag from any one reviewer is resolved by changing or dropping the line**, or by a stated reason tied to a source, and is never outvoted by the other two.
6. **Tier A opens every source a reviewer cites** and confirms it exists and says what the reviewer claims. This step replaces trusting a model's report about its own sources, which is the one kind of check that earns its cost.
7. **Images.** No generated images of real living peoples, real sacred sites, or real artefacts presented as real. Real things use credited photographs or open-access museum images, shown inside a fictional frame object such as a postcard, book page or archive card, as 628 frames its real photograph. Generated art (spec 667 ART-GEN) draws only the fictional cast, animals and landscapes, and its prompts never name a real people.
8. **Record and bind** in `docs/reviews/<slice>-source-panel/` (prompt, reports, resolution, reviewed revision). A changed line needs a new pass on that line.

### 2.3 Known limits, stated plainly

- **Three models are not three communities.** They share much of their training data and can agree on the same stereotype. The snow-house default sits in Marble's own description of `mt_rqalOvjkj3`. The panel can check text against sources and against a written rule list. It cannot tell whether an Inuk or Sámi reader would recognise themselves. Spec 117 accepted a residual risk of this kind for beginner Spanish. Representation of living peoples is a heavier risk, which is owner question 1.
- **Models misreport sources.** Step 6 exists for this. The pack audits also record sessions where page fetches were blocked and claims rested on search excerpts. That limit persists until a reviewer opens each page.
- **Spelling and transliteration** in Inuktitut, the Sámi languages and Arabic is where models are weakest. The rule is to keep such words few and copy them from the cited source.
- **Contested scholarship cannot be settled by a panel.** The copy carries the uncertainty instead.
- **Public material is not consent.** Using what a community publishes for outsiders keeps the content to what it has chosen to share. It does not mean the community endorses the game.
- **No check measures what a child leaves with.** Owner play remains the only test of whether a scene left a stereotype behind (spec 666 §2).

## 3. Three first encounters

Each block follows [spec 666](../../../docs/specs/666-learning-in-the-world.md) §2 and the I1 format. The hard-prerequisite crosswalk lists every hard edge reachable from the encounter's topics in the pinned graph, with where each prerequisite is taught. A five-test block is a design claim, and it stays partial until a reviewer plays its return.

### I3-E1 · Who lives at the top of the world?

- **Act and beat:** Act III ch4, letters up and down the river. It follows I1 S4-E3, where the child corrected the animal page in Bramble's grandmother's picture book. The book's last page says that nobody lives at either end of the world. Act III's purpose is discovering that other communities have lives, knowledge and needs of their own (spec 49 §4).
- **Place:** `ferry` · Dot's landing, the globe wall
- **Toy and cast:** the globe and its cards (I1's shared S4 carrier), the pole cross-section tiles; Bramble, Dot, Pip
- **Topics:** Comparing Arctic & Antarctic `mt_z9jn9HogfE`; Inuit & Sami Peoples `mt_rqalOvjkj3`
- **Misconceptions (paraphrased from the research records):** that both poles are the same place mirrored, that Antarctic ice floats like the Arctic's, that animal species are shared between the two ends (`mt_z9jn9HogfE`); that Inuit and Sámi belong to the past, that everyone in the Arctic lives in a snow house all year, that people there survive by toughness rather than knowledge, and that using animals shows no care (`mt_rqalOvjkj3`).
- **Pratfall:** Pip draws a snow house on every northern card and talks about "the people who used to live there". The guide turns over a photo card. It shows a street, a school and a snowmobile parked by a sled, dated this decade, and its caption says snow houses are mostly shelters for hunting trips (153 audit, *check*).
- **Packs folded:** `pack-153` (whose people book is still open for Inuit and Sámi review), `pack-227`

```text
Five tests:
1 need: Bramble is about to lend her grandmother's picture book upstream to Nuria, and its last page says nobody lives at either end of the world; she asks whether that page is right before it goes
2 handle: flip the globe between north and south, lay a cross-section tile at each end (ice floating on sea, thick ice on rock), then place cards: animals, a research station, and two present-day homeland cards, an Inuit town in Nunavut and a Sámi town in Sápmi, each with a photo and source line
3 demonstration: Dot places the research station in the south and says people come there to work for a season and then go home; she reads one card's source line aloud; the child's cards stay where they are
4 different use: the same three questions (who lives here, what do they call it, where is this picture from) return when the canopy backdrop gets its people card in a later rainforest slice built from pack 152, and when the child weighs two accounts in I3-E2
5 lasts: mark two homeland pins on the north of the globe (globe:north-homes) | reaction on a later visit Bramble has written a new last page into the book in her own hand, names both peoples, and reads it to Ember before the book goes upstream
```

**Hard-prerequisite crosswalk**

| Topic | Hard prerequisite | Where it is taught |
| --- | --- | --- |
| Inuit & Sami Peoples `mt_rqalOvjkj3` | Comparing Arctic & Antarctic `mt_z9jn9HogfE` | This encounter, first half (the cross-section and the animals before the people) |
| Comparing Arctic & Antarctic `mt_z9jn9HogfE` | Arctic vs Antarctic `mt_aO018DkCun` | [I1 S4-E3](I1-five-strands-claude.md?plain=1#L140-L157), Act III ch3 |
| Arctic vs Antarctic `mt_aO018DkCun` | Where Are the Poles? `mt_4uPnLieBPN` | [I1 S4-E1](I1-five-strands-claude.md?plain=1#L100-L117), Act II |

`mt_4uPnLieBPN` is a root. The only soft edge, Polar Animals `mt_7OJjLOl0fz`, is cited in I1 S4-E3. No exception is needed.

**Source and representation boundaries.** The homeland cards and their captions are the only people content. Name the two peoples as separate peoples with separate homelands and languages, not one "Arctic people" (the pinned title pairs them). Exclude the following:

- the older outsider name for Inuit, and the word "Lapp"
- clothing, patterns, drums or joik used as props or sound
- invented words in Inuktitut or a Sámi language
- the boarding-school history, which needs its own reviewed slice if any

The 153 audit's Inuit and Sámi sources (Canadian Encyclopedia, Store norske leksikon and others) are the starting claim table. At least one source from an Inuit organisation and one from a Sámi body must be added under §2 step 2. The story whale has no line here (S4-R1).

### I3-E2 · Two sides, one treaty

- **Act and beat:** Act IV ch3, the newspaper's two explanations and what other places did. The librarian is setting the Gazette's two flood stories side by side. Pip brings Lucie's book, open at a temple wall on which an Egyptian king says he won a great battle almost alone, and wants to print it as proof that one side can simply be right.
- **Place:** `paris` · Lucie's archive
- **Toy and cast:** the brass glass, the Life/Story stamps and the archive drawer (628, 654, 655); a Nile map and a timeline strip; Lucie, Pip, the librarian
- **Topics:** Egyptian Timelines and Maps `mt_C3eNLQJlgt`; Egypt and Its Neighbours `mt_NnlnxCx1DO`
- **Misconceptions:** neither research record lists any. The pratfall follows their practices, paraphrased: orient the map before locating anything, ask what the mapmaker chose to show, treat trade, tribute, conquest and treaty as different things, and test a king's claim against other evidence, including the treaty that survives in both kingdoms' versions.
- **Pratfall:** Pip reads the king's wall as the whole story and draws Egypt as an island with no roads in or out. The map's arrows show cedar arriving from the coast and incense from Punt. The glass finds that the other kingdom kept its own copy of the peace.
- **Packs folded:** `pack-165` (which documents this topic as a gap: "Hyksos and Kadesh untaught"), `pack-156` (trade map, Punt), `pack-134` (the Nile map), `pack-133` (the timeline bench)

```text
Five tests:
1 need: Pip wants to print the king's wall in the Gazette as proof that one side can just be right; Lucie asks what the other side wrote, and the librarian wants the answer before the paper goes out
2 handle: turn the Nile map until the river runs north, lay relationship cards (trade, gift or tribute, war, treaty) on arrows to Nubia upstream, Punt (a shaded area marked not sure), the Levant coast and the Hittite kingdom, and slide each onto the timeline strip; then hold the glass over two accounts of one battle and stamp what each claims
3 demonstration: Lucie lays the cedar arrow and says why a land with few tall trees needed timber, then holds the glass over the wall and asks who carved it; the child's cards and stamps stay
4 different use: at the Gazette table the child asks the same question of the town's two flood stories (who says so, and is there a second witness), in a different place for a different purpose; who got a voice returns at Athens in I1 H2-E4
5 lasts: mark the treaty card filed in Lucie's archive drawer (drawer:treaty) | reaction the next Gazette carries a small box headed "Two sides, one treaty", and the librarian asks Bramble and the orchard keeper to give their side of the low-fields story
```

**Hard-prerequisite crosswalk**

| Topic | Hard prerequisite | Where it is taught |
| --- | --- | --- |
| Egyptian Timelines and Maps `mt_C3eNLQJlgt` | none (root) | Its soft edges to telling time `mt_2yas4Unc8o` and first-quadrant coordinates `mt_jBQS-CicNn` are supported inline: the strip is labelled in centuries and the map has no grid |
| Egypt and Its Neighbours `mt_NnlnxCx1DO` | Egyptian Trade and Economy `mt_5OxKnrGEMP` | [I1 H2-E2](I1-five-strands-claude.md?plain=1#L362-L379), Act III ch1 |
| Egyptian Trade and Economy `mt_5OxKnrGEMP` | Egyptian Social Hierarchy `mt_bEvMBUv4eG` | I1 H2-E2 |
| Egyptian Trade and Economy `mt_5OxKnrGEMP` | Upper and Lower Egypt `mt_lSFwVU7V9g` | I1 H2-E2 |
| Egyptian Social Hierarchy `mt_bEvMBUv4eG` | Pharaohs and Tutankhamun `mt_E7avIa-tcE` | I1 H2-E2 |
| Egyptian Social Hierarchy `mt_bEvMBUv4eG` | Everyday Life in Ancient Egypt `mt_P0HBNfp46z` | [I1 H2-E1](I1-five-strands-claude.md?plain=1#L343-L360), Act II |
| Egyptian Social Hierarchy `mt_bEvMBUv4eG` | Vocabulary: ancient egypt `mt_szw1Ln490b` | I1 H2-E1 |
| Upper and Lower Egypt `mt_lSFwVU7V9g` | Egypt, the Nile, and the Desert `mt_8UL1opbJEt` | I1 H2-E1 |
| Upper and Lower Egypt `mt_lSFwVU7V9g` | Vocabulary: ancient egypt `mt_szw1Ln490b` | I1 H2-E1 |
| Pharaohs and Tutankhamun `mt_E7avIa-tcE` | Vocabulary: ancient egypt `mt_szw1Ln490b` | I1 H2-E1 |

`mt_8UL1opbJEt`, `mt_P0HBNfp46z` and `mt_szw1Ln490b` are roots. No exception is needed. The REPIN note from I1 (upstream moves two vocabulary edges to a newer topic) applies to H2-E2 and does not change this encounter.

**Source and representation boundaries.** Nubia appears as a kingdom with its own rulers, not only as a source of gold. Spec 165's note that Kushite kings later ruled Egypt as pharaohs is a later card, not this one. The battle is the one Egyptian records call Kadesh, between Ramesses II and the Hittite king. The treaty a few years later survives in an Egyptian and a Hittite version (*check* both against the 156 and 165 audits and a museum source). The other limits:

- No fighting is shown, only the two accounts and the treaty.
- Captive imagery appears only as a labelled royal claim (H2-R8), and no figure is coloured to show a side.
- The temple wall and the tablets name where they are now (H2-R7).
- The Hittite kingdom sits in what is now Türkiye (*check*) and is drawn on the same map, not off its edge.

### I3-E3 · Books over the mountains

- **Act and beat:** Act III ch4, letters up and down the river. The carried question is "What does upstream know?". Nuria, writing from Vadoalto on the Spanish side, has a copy of a page from a Latin book made in Spain from an Arabic original. She asks how a book from Baghdad came over mountains like theirs.
- **Place:** `vadoalto` · Nuria's reed post, where the built toy already packs a parcel
- **Toy and cast:** the parcel table at the reed post (625), route ribbons and the timeline strip shared with I3-E2; Nuria, Pip, the guide
- **Topic:** Medieval Worlds Beyond Europe `mt_eosO26KE-Z`
- **Misconceptions:** the research record lists none. Its practices, paraphrased, drive the pratfalls: place every society on one map and on a timeline shared with Europe, use named people and dated evidence, treat the Silk Road as many routes carrying goods, ideas and illness in both directions, and treat "golden age" and "richest ever" as later labels to question. Pack 138's misconception tags add one: that "Arabic numerals" were invented in Arabia.
- **Pratfall:** Pip draws one straight road from China to Spain. The ribbons will not lie flat on it, because the paper route bends through Samarkand and Baghdad. He then puts Baghdad's scholars "long before castles", and the timeline puts them beside Europe's cathedral builders.
- **Packs folded:** `pack-138` (Keepers of Books: Mali, Baghdad, Song China, and the copying bench), with its audit's sources

```text
Five tests:
1 need: Nuria wants to send Lucie a copy of the page and asks how a book from Baghdad reached a library on her side of the mountains before it can go on to Paris
2 handle: lay route ribbons from three far cities (Baghdad for numerals and algebra, Timbuktu in the Mali empire for books and gold, a Song city for paper and printing) along roads, rivers and seas to Spain and over the pass, set each city on the timeline strip beside a European marker, then pack the parcel with the route the child chose on its label
3 demonstration: Nuria lays the paper route aloud, from China through Samarkand and Baghdad to a paper mill in Spain, and pins its date on the strip; the child's ribbons stay
4 different use: Bobbin's card row (I1 C1-E1) turns out to be an algorithm, a word that comes from al-Khwarizmi's name (pack 138); in Act VI ch2 the same ribbons and strip compare the town's own exchange routes, and the optional Crusades accounts (I1 H2-E6) can follow
5 lasts: mark a book-route ribbon on the globe at Dot's landing (globe:books) | reaction on the next Paris visit Lucie's window shows a page from the city where the child's chosen route began, with its source line, and asks which route the next book should take
```

**Hard-prerequisite crosswalk**

| Topic | Hard prerequisite | Where it is taught |
| --- | --- | --- |
| Medieval Worlds Beyond Europe `mt_eosO26KE-Z` | The Crusades `mt_Zy-CKUkq34` | **Proposed spec 49 §8 exception**, below. Not taught before this encounter. Optional later in [I1 H2-E6](I1-five-strands-claude.md?plain=1#L442-L459), Act VI |
| The Crusades `mt_Zy-CKUkq34` | The Medieval Church `mt_LuwHnQItF_` | Not needed under the exception. Taught in [I1 H2-E5](I1-five-strands-claude.md?plain=1#L421-L438), Act V, before the optional H2-E6 |
| The Medieval Church `mt_LuwHnQItF_` | Village Life `mt_PThM5P7Umd` | Not needed under the exception. Taught in I1 H2-E5 |

Soft edges (Towns & Trade `mt_UMOjbmLcbM`, Greek and Roman Legacy Today `mt_Nj32xtOhno`) are not required. The timeline strip's European row supplies the period anchor they would give.

**The proposed exception (spec 49 §8).** Spec 49 §8 says every source hard prerequisite needs a reviewed earlier or same-unit lesson, explicit support or a documented design exception, and that a safety or meaning prerequisite cannot be waived to keep story timing. This exception rests on four points:

1. **The edge is about order, not meaning.** Its stated reason is that the Crusades bridge the European and wider medieval worlds. Nothing in the dependent topic's description (scholarship in Baghdad, Mali and Mansa Musa, Song China, connected trade routes) needs the Crusades to be understood.
2. **Marble's own research cuts against the edge.** The research record for The Crusades says, paraphrased, that the main route of Arabic learning into Latin Europe ran through translation in Spain and Sicily, with crusader contact a minor one. The encounter follows that main route. It runs through Spain, which is where the story's valley sits.
3. **The repo has already chosen this route.** Pack 138's crosswalk records the Crusades edge as a documented gap and shows contact through trade, pilgrimage and translation.
4. **The meaning the edge supplies is given explicitly.** The child needs to know that these places and medieval Europe existed at the same time. The timeline strip shows that in the same scene, with a European row that needs no prior lesson.

Under the pinned chain, the first non-European medieval encounter cannot come before Act VI. That makes "beyond Europe" the last thing a child meets. The exception moves it to Act III and leaves the Crusades as optional depth with three accounts. **This needs the owner's decision** (owner question 2). If it is declined, I3-E3 waits for I1 H2-E5 and H2-E6 and keeps the same five tests.

**Source and representation boundaries.**

- Pack 138's audit is the starting claim table. Its own open item, confirming the West African, Islamic and Chinese sections against primary scholarship, is closed under §2 before any copy ships.
- People are named with dates and attributed reports. Mansa Musa's wealth is one writer's report with its numbers, never "richest ever", as pack 138 already does.
- Islam is described attributively. There are no figurative images of the Prophet Muhammad, and no Qur'an or other sacred text is used as a prop.
- The Song city and the Mali empire are not drawn with stock costume clichés. Objects come from credited museum images.
- The Latin page is a credited facsimile of a real manuscript. Nuria's library is fiction and says so (H2-R1).
- Arabic and Chinese names follow pack 138's spellings, each with an English line.
- The paper mill in Spain and its date are *check* against the 138 audit.

## 4. Where the three fit

| Encounter | Act and chapter | Place | Follows (hard) | Shared surface |
| --- | --- | --- | --- | --- |
| I3-E1 | III ch4 | `ferry` | I1 S4-E1, S4-E3 | Globe (`globe:north-homes`) |
| I3-E3 | III ch4 | `vadoalto` | none under the exception | Globe (`globe:books`) |
| I3-E2 | IV ch3 | `paris` | I1 H2-E1, H2-E2 | Archive drawer (`drawer:treaty`) |

Marks are short codes on the shared surfaces I1 proposed (I1 owner question 7 decides the storage shape). Each records that the child offered or placed something, never whether it was right. Hollis stays offstage until Act VI ch4 and appears in none of these.

**Build order.** I3-E2 first: it reuses the built glass and drawer, its prerequisites are in I1's earliest H2 encounters, and its review load is history only. I3-E3 next, after owner question 2. I3-E1 last, because it needs the globe prop (I1 owner question 4) and the heaviest review (owner question 1).

## 5. Open owner questions

1. **Living-community review.** Accept the model panel with a stated residual risk for Inuit and Sámi copy, as spec 117 did for beginner Spanish? Or hold the homeland cards of I3-E1 (the animal half can ship) until a reader connected to each community can review them?
2. **The §8 exception.** Approve teaching Medieval Worlds Beyond Europe without the Crusades first (I3-E3 in Act III)? Or keep I1's chain, with beyond Europe in Act VI?
3. **Beyond the pin.** The pin holds no South Asia, East Asia beyond Song, Americas or Africa beyond Egypt and Mali as historical worlds. Open an H2 extension pathway like Jane's Andes path, with source-reviewed packs and no invented topic IDs? Or wait for the REPIN to see what upstream adds?
4. **Real photographs in a painted world.** Recommended: real photos and museum images only inside a fictional frame object (postcard, book page, card), as 628 does. Drawn copies of real people are the higher caricature risk.
5. **Rotation.** Confirm Greece and Rome count as one region (Jane's own example), which settles I1 question 9.

## 6. Verification

Run before committing by a scratch script outside the repository, against the files at `a37581d5`. Results are in the commit summary.

- Every `mt_*` ID here exists in the pinned `topics.json`, and its name matches the pinned title.
- Every `pack-*` ID exists in `factory/packs.json`.
- Every backticked place is one of the ten stop IDs in `valley.json`.
- Each of the three encounters has a five-test block with lines 1 to 5 in order and line 5 in the form `mark … | reaction …`.
- For each encounter, every hard prerequisite reachable from its topics in `dependencies.json` appears in its crosswalk table. The one untaught edge is marked as an exception.
- Every relative link resolves on disk.
- No age or grade wording. No mastery locks, points, medals, streaks, timers, grit counters or empathy scores proposed. Hollis appears only as offstage until Act VI. No run of eight words copied from `teaching-research.json`.
- `git diff --check` is clean, and only the two new memo files are added.
