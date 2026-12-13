# I1 · Five strands across six acts (Claude pass)

Investigation output for brief I1 in [spec 667](../../../docs/specs/667-task-factory.md) §6, run as an independent Tier A-deep pass. Docs only: no runtime code, saves or existing specs change. Nothing here is built or decided; each encounter is a candidate for its own slice spec and review.

- **Base.** `origin/main` at `7a52511f`. No other branch and no other `factory/out/investigate/*` file was read.
- **Pinned taxonomy.** [`curriculum/marble/topics.json`](../../../curriculum/marble/topics.json) and [`dependencies.json`](../../../curriculum/marble/dependencies.json) at Marble `96a7933`. Both files are byte-identical to upstream at that commit (checked with `cmp`): 1,590 topics, 3,221 edges.
- **Upstream research.** Marble `teaching-research.json` at `d0e6832` (still upstream HEAD on 2026-12-13). Its retirement maps and archived research at the same commit were used for the unmatched-topic audit. Research text is CC BY-SA 4.0: every misconception below is paraphrased, none is copied.
- **Jane.** `LESSONS.md` at `c29aa5a` (HEAD on 2026-12-13, unchanged since spec 666's read). Its last change (`58b0436`, limited-time drops) is not adopted.
- **Story frame.** [Spec 120](../../../docs/specs/120-keeper-of-the-ways.md) §7 chapters, [spec 49](../../../docs/specs/49-six-act-curriculum.md) §4 acts, [spec 627](../../../docs/specs/627-six-act-story-in-the-world.md) (the world farm owns story), [spec 610](../../../docs/specs/610-world-on-an-engine.md) §§4, 7, [spec 666](../../../docs/specs/666-learning-in-the-world.md) §4 homes, [spec 668](../../../docs/specs/668-the-coven-tower.md) broom and tower.
- **Places.** Only the ten stop IDs in [`valley.json`](../../../dist/world/content/valley.json): `farm`, `woods`, `cafe`, `mill`, `ribbon`, `ferry`, `marsh`, `vadoalto`, `saules`, `paris`. A sublocation after `·` names a spot inside a stop; none is a new stop.

## 0. The answer in brief

Spec 666 §4 gives each strand one home. That is the right start, and it is not enough for five acts: a single home per strand either becomes a one-visit bench or has to invent reasons for the child to keep walking back to it. The recommendation is to **carry each strand on toys and characters the world already has, and bring far places to the valley by post, parcel and boat**, so every strand visits three or four different stops across Acts II to VI and every visit reuses a handle the child already knows.

Concretely:

- **Five carriers do most of the work.** Lucie's brass glass and stamps ([628](../../../docs/specs/628-lucies-bookstall.md), [654](../../../docs/specs/654-one-for-the-cat.md), [655](../../../docs/specs/655-two-at-their-windows.md); `attachGlass` in `dist/world/glass.mjs`), Bobbin's card row ([642](../../../docs/specs/642-the-clockwork-window.md)), Wick's lamp ([646](../../../docs/specs/646-wicks-shadow-theatre.md)), Léon's bell boat ([626](../../../docs/specs/626-leons-bell-boat.md)) and the guide's sketchbook (spec 666 §4 L2). Each carries at least two strands, and the sketchbook carries all five.
- **Marks gather on four shared surfaces** instead of one per strand: a globe and postcard wall at Dot's landing (`ferry`), Lucie's archive drawer (`paris`), the Library stone shelf (`cafe`), and the guide's sketchbook. The child sees one place fill up from several strands.
- **The whale stays a story whale that asks questions.** It does not fly the child to real oceans, ice or forest. "Story whale, real whale" is S4's version of S8's "story dragon, real dinosaur", and it keeps far places honest (spec 666 §4's open S4 question).
- **Thirty encounters** follow: six per strand, each with a full five-test block, verified pinned topics and complete hard-prerequisite chains inside the strand. None needs a topic outside the five strands.

## 1. Options considered

| Option | Shape | For | Against |
| --- | --- | --- | --- |
| **A. One home per strand** | Spec 666 §4 as written: whale for S4, roost and theatre for S8, bookstall for H2, window for C1, Loft and sketchbook for L2, each revisited per act | Simple to brief; each home already exists | Five acts at one place repeats the same scene; S4's whale must "carry a visitor" to real far places, which turns a story animal into a travel device and caricatures the places it lands; S8 needs S7 rocks before its home's first encounter works (§3.2) |
| **B. Carrier toys across strands** | A few built toys carry several strands; a strand moves from stop to stop with the story | Every visit reuses a handle the child knows; each toy earns more uses; fits spec 666's "no new one-visit benches" | Toys can get crowded; needs a rule for which toy owns which move |
| **C. One curiosity cabinet** | A single new museum room collects every strand | One place to show progress | It is a new bench, and the brief asks for none; it pulls learning out of the story |
| **D. Correspondence-led far places** | Far places arrive by letter, postcard, parcel and visitor; the valley never travels to them | Honest about distance; reuses the letter-and-reader pattern (spec 120 Act III ch4); puts Nuria, Léon and Lucie to work | On its own it is reading-heavy and has no handle to move |

**Recommendation: B with D.** The toys give each encounter something to handle (test 2); the post gives each far place a person who sends it and a reason to ask (test 1); and the shared surfaces give marks somewhere visible to collect (test 5). This keeps spec 666's homes as each strand's first encounter while letting later acts move on.

### 1.1 Carriers

| Carrier | Stop | Built or specced | Strands | Move it owns |
| --- | --- | --- | --- | --- |
| Brass glass and stamps | `paris`, lent anywhere | 628, 654, 655, `glass.mjs` | H2, S8 | Look closely, then stamp a kind (Life/Story/Both, Real/Story) |
| Globe and postcard wall | `ferry` · Dot's landing | **New prop on an existing stop** (owner question 4) | S4, H2, C1 | Pin a place, trace a route, pin a card |
| Library stone shelf | `cafe` · Library door | Spec 666 §4 S8-I mark | S8 | Label a find and its layer |
| Bobbin's card row and the window | `cafe` · toy-shop window | 642 | C1, L2 | Lay picture cards, run, fix |
| Guessing Owl (window) | `cafe` · toy-shop window | **Proposed** (owner question 3) | C1 | Learn from example cards, show its tally |
| Wick's lamp | `farm` · by the cauldron | 646 | S8, S4 | Move a light, read a shadow |
| Léon's bell boat | `saules` | 626 | S4, L2, C1 | Carry post and routes |
| Mill workbench and mould tray | `mill` | `mill-core.mjs` | S8, H2 | Press, stack, build |
| Coven tower and magpie cards | `ribbon` | 668 B3, B4 | S8, C1 (soft) | View from above (optional), direction cards |
| Story Loft rigging | `cafe` · Story Loft | 670 | S4, L2 | Hang and order |
| The guide's sketchbook | travels with the guide | 666 §4 L2 | L2, all | Guide pages that show checking, asking, changing |

### 1.2 Shared persistence (proposal only)

Each encounter's mark is a short code. The simplest shape matching spec 668's `sky` field and spec 635's `story.garden` is one optional map on the world farm, for example `kept: {globe: ["first", "poles"], shelf: ["tooth"], sketch: ["checked"]}`, holding codes only. Unknown or damaged codes are ignored; it round-trips through the existing portable copy; it records offers, never correctness, attempts, timings or help. Whether to use one map or a field per slice is owner question 7. Nothing in this memo writes state.

## 2. Unmatched-topic and prerequisite audit

**Counts.** The five strands hold 270 pinned topics (H2 83, S4 77, S8 71, C1 21, L2 18). Upstream research at `d0e6832` covers 263 of them. All seven unmatched topics are **upstream merges**: each was retired into another topic after the pin (Wave 3 on 2026-11-29, Wave 5 on 2026-11-30), and each has an archived research record under its original ID. None is missing research for a content reason.

### 2.1 The seven unmatched topics

| Pinned topic | Strand | Upstream fate | Bottleneck or misleading title | How slice authors handle it before a REPIN |
| --- | --- | --- | --- | --- |
| Fossils as Evidence `mt_6Z42wJaKYG` | S8 | Merged into `mt_gTDqxYkLs9` (pin title "Life Changed Over Time", upstream "Fossils as Evidence of Change Over Time") | In the pin it is a hard prerequisite of `mt_gTDqxYkLs9`, and itself hard-needs S7's How fossils form `mt_mwirOvigWD` | Do not cite. Teach fossils as evidence inside How Fossils Form `mt_iycQEai3dK` (S8-E3). Leave "Life Changed Over Time" out until the REPIN; it also needs S2 Evolution vocabulary `mt_lWqmKn5Jvr` |
| Earth's Frozen Water `mt_cMmG8VLbAp` | S4 | Merged into `mt_5_kErPeeNu` (upstream "Glaciers, Ice Sheets & the Cryosphere") | A sink: nothing depends on it | Cite `mt_5_kErPeeNu` instead if a polar slice needs ice sheets; the plan below does not |
| Inside a Rainforest `mt_ntxlccnYzB` | S4 | Merged into What Is a Rainforest? `mt_FZ_ixwU1p1` | A sink | Cite `mt_FZ_ixwU1p1` (S4-E1); treat "inside" content as part of Rainforest Layers `mt_-0cjwyYhce` (S4-E2) |
| Scale of the Solar System `mt_TlGhXAqC4p` | S8 | Merged into The Vast Scale of Space `mt_aulwq39aj8` | A sink in the pin (it depends on The Eight Planets) | Cite `mt_aulwq39aj8` (S8-E2) |
| Why seasons change `mt_K0mZxY2AM8` | S8 | Merged into S7 Seasonal changes `mt_go5i87u2b9` | **Misleading title.** Its content is noticing that day length and weather change through the year, not Earth's tilt (tilt is Earth's Tilt `mt_lFiDFPkVmH`). Spec 666 §4 lists it as an S8 entry topic. In the pin it is a hard prerequisite of Sun, Moon, and stars `mt_fk33IEGP-T` (upstream "Predictable Sky Patterns") and Earth's rotation and day/night `mt_q15w--Fb5H`; upstream removed both edges | Do not cite. Where an observation of day length is wanted, use `mt_go5i87u2b9`, which spec 635 already cites. Avoid `mt_fk33IEGP-T` and `mt_q15w--Fb5H` until the REPIN, or list `mt_K0mZxY2AM8` as their prerequisite with the note that it is the seasonal-observation topic |
| Rapid earth changes `mt_ZJu8s-Q1xa` | S8 | Merged (Wave 5) into S7 Fast & Slow Earth Changes `mt_adpdEaKEBC` | In the pin it is a hard prerequisite of `mt_GheLsWvrJ4` and S7 `mt_cpDpjJaE5u`; its own hard prerequisite S7 Preventing Erosion `mt_m6UaSmrQVG` became soft upstream. `mt_GheLsWvrJ4` is titled "How fossils form" in the pin, a **misleading duplicate** of S7 `mt_mwirOvigWD`; upstream retitles it "Rock Strata & Landscape Change" | Do not cite either. Rock strata wait for an S7 slice (pack 139 or 170). S8-E4 teaches relative order with Rock Layers & Relative Dating `mt_EGIlsfHxb6`, whose only hard prerequisite is inside S8 |
| Star Brightness & Distance `mt_ZhKuYCbXz1` | S8 | Merged into `mt_ae-cHHFR76` (pin title "Why the Sun Looks Brightest", upstream retitled "Star Brightness & Distance") | Hard prerequisite of Galaxies `mt_v9uYnIY5-B` in the pin | Leave galaxies and star brightness to a later S8 slice after the REPIN; cite `mt_ae-cHHFR76` with its upstream title in mind |

### 2.2 External hard prerequisites leaving the five strands

Spec 666 §4 found five. All five are confirmed against the pinned graph and resolved here:

| External topic | Strand | Needed by (pin) | Status upstream | Resolution |
| --- | --- | --- | --- | --- |
| How fossils form `mt_mwirOvigWD` | S7 | `mt_6Z42wJaKYG`, `mt_GheLsWvrJ4` | Merged into S8 How Fossils Form `mt_iycQEai3dK`, which in the pin only soft-depends on it | Effectively internal to S8. Teach it as S8-E3's mould tray. Neither topic that hard-needs it is cited |
| Types of rocks `mt_bqL8DD1SbV` | S7 | `mt_GheLsWvrJ4` | Merged into Types of Rock `mt_NYA50DFcOO` | `mt_GheLsWvrJ4` is not cited. Rock strata wait for an S7 rock slice |
| Preventing Erosion `mt_m6UaSmrQVG` | S7 | `mt_ZJu8s-Q1xa` only | That edge became soft; `mt_ZJu8s-Q1xa` is retired | Nothing cited needs it |
| Mass vs Weight `mt_sUVeVXzRuq` | S6 | Universal Gravitation `mt_oLjz18CxDg` | Unchanged | Not cited. Gravitation waits for an S6 forces slice |
| Evolution vocabulary `mt_lWqmKn5Jvr` | S2 | `mt_gTDqxYkLs9` | Unchanged; a root | Not cited. If a later slice uses `mt_gTDqxYkLs9`, teach the vocabulary inline first |

**Result.** None of the 88 topics cited in the encounters below has a hard prerequisite outside the five strands, and every internal hard prerequisite is cited in the same or an earlier encounter of the same strand (§7 checks this by script). S8 no longer waits for S7: its fossil line starts from real-versus-story and moulds, and leaves rock strata to S7.

### 2.3 Other findings for slice authors

- **A Eurocentric bottleneck.** Medieval Worlds Beyond Europe `mt_eosO26KE-Z` hard-needs The Crusades `mt_Zy-CKUkq34`, which hard-needs The Medieval Church `mt_LuwHnQItF_`, in both the pin and upstream. So the pinned way into H2-VI's "beyond Europe" runs through a war seen from Europe. H2-E6 below cites all three to keep the chain closed, and owner question 5 asks whether to record a spec 49 §8 design exception instead.
- **Spec 666's S8 first encounter needs a split.** S8-I has the miller show how a leaf print forms (How Fossils Form) and the bank show its layer. Both are later ideas. Here the real-or-story comparison comes first at the market (S8-E1), the leaf print at the mill (S8-E3) and the bank's layers in Act IV (S8-E4).
- **Coverage today.** [`topic-coverage.csv`](../../../curriculum/topic-coverage.csv) maps only two of the 270 topics: Step-by-Step Instructions `mt__p5n8z5soJ` and Types of Fossils `mt_1VSFoM44JU`.
- **REPIN deltas for topics cited below.** At `d0e6832`: How Fossils Form `mt_iycQEai3dK` gains a hard prerequisite, S7 `mt_R6YoRXkRxS` (pin title "Properties of materials", upstream "Properties of Rocks"); `mt_szw1Ln490b` is retitled "Vocabulary: Ancient Egypt (Basic)", and Upper and Lower Egypt `mt_lSFwVU7V9g` and Egyptian Social Hierarchy `mt_bEvMBUv4eG` move their hard prerequisite to a new upstream-only "Developing" vocabulary topic; Step-by-Step Instructions `mt__p5n8z5soJ` loses its hard edge from `mt_XbGfVhfiUz` (now soft); `mt_mvXufozy2s` is retitled "Knowing When to Seek Help"; `mt_TDUpy57QVM` is retitled "Error Analysis: Learning from Mistakes"; Reflecting After Learning `mt_v5yDTWEiyQ` loses its hard edge from it. None breaks the plan; S8-E3 and H2-E2 need a note at REPIN.
- **Programming beyond the pin.** The pin files all 21 C1 topics under Artificial Intelligence. Upstream adds an Algorithms & Programming domain. This memo names those ideas (sequences, repeats, debugging) only by description and leaves their IDs to the REPIN.

## 3. Per-strand progressions

Each encounter gives: act and story beat (spec 120 §7, spec 49 §4), place, toy and cast, topics with their hard prerequisites, a misconception-led pratfall (paraphrased), packs and kinds from [`factory/packs.json`](../../../factory/packs.json), and the five tests. "Hard prerequisites" lists every hard prerequisite of every cited topic and where it is taught. Following spec 666 §4 L2, each demonstration may end with the guide saying "I checked it again" or "I asked"; that is never measured.

### 3.1 S4 · Biomes and ocean connections

Arc: the story whale asks where it lives (II), far places arrive by parcel, picture book and post (III), a web shows what one change does (IV), Hollis brings the coast home (VI). Carrier: the globe and postcard wall at Dot's landing. Packs to fold: 143, 152, 153, 171, 227, 229, 231.

#### S4-E1 · Where does the whale live?

- **Act and beat:** Act II ch2, a garden across the seasons ("so next time we'll know"). Spec 666's S4-I.
- **Place:** `ferry` · Dot's landing, the globe wall
- **Toy and cast:** globe and picture cards (new prop, recurs in E3 to E6); the story whale ([656](../../../docs/specs/656-a-whale-over-willowbank.md), [662](../../../docs/specs/662-the-whales-hat.md)), Dot, Pip
- **Topics:** What Is the Ocean? `mt_oAg79ju344`; What Ocean Animals Need `mt_m31_gPS8F1`; Whales & Dolphins Are Mammals `mt_mRCPP_Ab2W`; Where Are the Poles? `mt_4uPnLieBPN`; What Is a Rainforest? `mt_FZ_ixwU1p1`
- **Hard prerequisites:** none (all five are roots)
- **Pratfall:** Pip files the whale card under "fish" because it swims; the whale surfaces, breathes out a spout over Pip's hat and asks whether fish do that. Later Pip offers the whale a cup of seawater to drink.
- **Packs:** `pack-143`, `pack-171`, `pack-231`, `pack-152`

```text
Five tests:
1 need: the story whale is homesick and asks which pin on Dot's globe is home; Dot wants the cards sorted before the next boat
2 handle: drag picture cards of animals and what they need (salt water, ice, shade, air at the surface) onto three pins: open ocean, polar ice, rainforest canopy
3 demonstration: Dot sorts one card aloud and finds it fits two pins; the child's cards stay where they put them
4 different use: the same needs return in Dot's garden book (spec 635, S3) for the sparrows; ocean animals return in S4-E4
5 lasts: mark postcard of the chosen place pinned on the globe wall (globe:first) | reaction on the next whale call the whale circles that pin and asks about the card that fit two places
```

Label: the whale is a story whale; the cards are real animals and real places.

#### S4-E2 · Up through the canopy

- **Act and beat:** Act III ch2, the seed exchange. A packet in the exchange is marked as coming from a rainforest far away.
- **Place:** `cafe` · Story Loft, the backdrop rigging
- **Toy and cast:** the Loft's painted flats and lamp ([670](../../../docs/specs/670-the-first-show.md)); Dot, the guide, Nuria by letter
- **Topics:** Rainforest Layers `mt_-0cjwyYhce`; Where Rainforests Are `mt_0u3QNroZ34`
- **Hard prerequisites:** `mt_FZ_ixwU1p1` (S4-E1) for both
- **Pratfall:** Pip paints the forest floor bright and sunny; when the Loft lamp shines down through the hung flats, almost none of it reaches the floor.
- **Packs:** `pack-152`, `pack-229`

```text
Five tests:
1 need: Dot is painting a rainforest backdrop for the next show and wants each plant and animal at the right height; the exchange packet came from the canopy
2 handle: slide four flats (floor, understory, canopy, emergent) on the rigging, hang animal cut-outs at heights, then pin the band of rainforests on the globe
3 demonstration: the guide hangs one animal and says why it lives there (light, food); the child's flats stay as hung
4 different use: light falling off through layers is Wick's lamp again (spec 646); canopy animals return in S4-E5's web
5 lasts: mark the child's hung order stays in the Loft's backdrop rack (loft:canopy) | reaction at the next Loft visit Dot rehearses in front of that backdrop
```

#### S4-E3 · Two ends of the world

- **Act and beat:** Act III ch3, the route by the high ford. Bramble packs for cold uplands and brings her grandmother's picture book.
- **Place:** `woods` · north woods, Bramble's reading log
- **Toy and cast:** Bramble's picture book and the globe cards; Bramble, Ember
- **Topics:** Arctic vs Antarctic `mt_aO018DkCun`; Polar Animals `mt_7OJjLOl0fz`; Penguins `mt_CK2orHetl3`; Polar Bears `mt_O9dH94NFae`
- **Hard prerequisites:** `mt_4uPnLieBPN` (S4-E1); `mt_aO018DkCun` (this encounter) for the other three
- **Pratfall:** the picture book shows a polar bear and a penguin sharing one floe; Pip then argues the penguin is not a bird because it cannot fly.
- **Packs:** `pack-153`, `pack-227`, `pack-144`

```text
Five tests:
1 need: Bramble thinks one page of her grandmother's book is wrong and wants it fixed before she lends it upstream
2 handle: move animal stickers between a north ice map and a south ice map, flipping the globe to compare land and sea at each end
3 demonstration: Bramble places the polar bear in the north and says what is around it; the child's stickers stay put
4 different use: these animals build S4-E5's polar food chain; bird routes over the mountains in pack 144 (S3)
5 lasts: mark corrected page tucked into Bramble's book and a north and south sticker on the globe (globe:poles) | reaction on a later visit Bramble reads the corrected page to Ember
```

#### S4-E4 · Letters from the coast

- **Act and beat:** Act III ch4, letters up and down the river. Léon forwards postcards that came upriver from the coast.
- **Place:** `saules` · Léon's quay
- **Toy and cast:** Léon's bell boat ([626](../../../docs/specs/626-leons-bell-boat.md)) and a knotted sounding line; Léon, Pip, the guide
- **Topics:** Ocean Animal Variety `mt_ytUG3yjCYt`; Ocean Food Chains `mt_l6OpmOKMuT`; The Ocean Floor `mt_yxL1v4LuqR`
- **Hard prerequisites:** `mt_oAg79ju344` (S4-E1)
- **Pratfall:** Pip says the seabed is flat like the bottom of a bath; the sounding line finds a mountain and a trench. Pip also reads a chain's arrow as "eats" and sends the fish after the seal.
- **Packs:** `pack-143`, `pack-171`, `pack-231`

```text
Five tests:
1 need: Léon's postcards are muddled and he asks where each animal lives and what eats what before he sends them on to Dot's wall
2 handle: drop the knotted line at marked spots across a painted cross-section to draw the seabed, then lay animal cards in a chain with arrows pointing to the eater
3 demonstration: Léon drops the line once and reads the knot aloud; the guide lays one arrow and says "is eaten by"; the child's line and chain stay
4 different use: the arrows return in S4-E5's web; depth by a marked line returns at Nuria's reed post (spec 625)
5 lasts: mark seabed drawing and postcard pinned on the globe wall (globe:seabed) | reaction Léon's next letter names the chain the child sent
```

#### S4-E5 · Pull one thread

- **Act and beat:** Act IV ch2, a puzzling change at the bottom of the orchard. The heron is back at the wet corner.
- **Place:** `marsh` · frog post
- **Toy and cast:** a string-and-card web board, using S4-E4's arrows; Dot, the heron, the frog
- **Topics:** Ocean Food Webs `mt_OnV_DTp5i8`; Polar Food Chains `mt_7nduoLvoB1`
- **Hard prerequisites:** `mt_l6OpmOKMuT` (S4-E4); `mt_7OJjLOl0fz` (S4-E3)
- **Pratfall:** Pip proposes chasing the heron off so the frogs do better; on the board, pulling the heron loosens more threads than he expected.
- **Packs:** `pack-171`, `pack-143`, `pack-153`, `pack-227`

```text
Five tests:
1 need: reeds nobody planted grow at the wet corner and the heron is back; Dot asks what one change does to everyone else
2 handle: tie threads between animal cards on a board (ocean, then polar, then the marsh's own), then lift one card and watch which threads go slack
3 demonstration: Dot lifts one card on the ocean board and traces two threads aloud; the child's marsh board is left alone; the board is labelled a model
4 different use: the meeting's Sponge plan (spec 120 Act IV ch4), where reeds and frogs are part of the cost and benefit
5 lasts: mark the child's marsh web stays on the frog post (web:marsh) | reaction at the Act IV meeting Dot holds up the board when the Sponge is discussed
```

#### S4-E6 · Where the whales go

- **Act and beat:** Act VI ch4, the first journey and someone new. Hollis comes home up the river path from the coast.
- **Place:** `ferry` · Dot's landing, the globe wall
- **Toy and cast:** the globe and adaptation cards; Hollis, the story whale, Dot
- **Topics:** The Five Oceans `mt_8QOeG3CuKc`; Ocean Animal Adaptations `mt_9EoS35vaYB`; Ocean Animal Migrations `mt_Te-ulgYMUd`
- **Hard prerequisites:** `mt_oAg79ju344`, `mt_m31_gPS8F1` (S4-E1); `mt_ytUG3yjCYt` (S4-E4); `mt_8QOeG3CuKc`, `mt_9EoS35vaYB` (this encounter)
- **Pratfall:** Pip says the whale decided to grow blubber because the water was cold; Hollis asks how long a whale would have to decide.
- **Packs:** `pack-231`, `pack-143`

```text
Five tests:
1 need: Hollis asks where the coast's whales go each year; the story whale wants to know whether real whales travel the way it does
2 handle: trace a route with a finger across named oceans on the globe, and match adaptation cards (blubber, baleen, blowhole) to stops on the trip
3 demonstration: Hollis traces one real route aloud and names each ocean; the child's trace stays; story whale and real whales are labelled apart
4 different use: bird routes in pack 144 (S3); the exchange routes of Act VI ch2
5 lasts: mark a ribbon route on the globe (globe:route) | reaction after each later exchange Hollis pins a coast postcard naming an ocean on that route
```

### 3.2 S8 · Deep time, fossils, Earth and space

Arc: real or story (II), scale and moulds (III), layers and changing knowledge (IV), the sky show (V), the egg hatches and birds are dinosaurs (VI). Carriers: Lucie's glass, the Library stone shelf, Wick's lamp, the coven tower. Packs to fold: 133, 141, 142, 172, 173, 177, 233, 236, kind 116.

#### S8-E1 · Dragon bones at the market

- **Act and beat:** Act II ch1, the weekly market ([633](../../../docs/specs/633-the-orchard-stall.md)). The find washed up by the storm ([652](../../../docs/specs/652-what-washed-up.md)) has reached Bramble's curiosity tray.
- **Place:** `cafe` · market green
- **Toy and cast:** Lucie's brass glass, lent; Real and Story stamps; Bramble, Ember, the librarian
- **Topics:** Dinosaurs Were Real `mt_dpM1l5IOk6`; Fossils & Palaeontologists `mt_bKlnc7dyVK`; Famous Dinosaur Species `mt_BnabTHkNIp`; Real Dinosaurs vs Fiction `mt_JednrdYqpt`
- **Hard prerequisites:** `mt_dpM1l5IOk6` (this encounter) for the next two; `mt_BnabTHkNIp` (this encounter) for the last
- **Pratfall:** Bramble's sign says the tooth is a dragon bone, and that dinosaurs and people lived together. Ember, offended, says dragons do not leave bones like that, and anyway she is in a story.
- **Packs:** `pack-173`, `pack-142`, `pack-133`

```text
Five tests:
1 need: Bramble's stall sells "dragon bones" and Ember is offended; the librarian wants the tooth for the Library if it is real
2 handle: hold the glass over Ember's shed scale, a cast of a real fossil tooth and a painted dinosaur picture, and stamp each Real or Story
3 demonstration: the librarian stamps the cast aloud and says who dug it up and from what; the child's stamps stay
4 different use: the same stamp move at Lucie's bookstall (H2-E1); a real trace in the mill mud (S8-E3)
5 lasts: mark the tooth cast on the Library stone shelf with the child's chosen label (shelf:tooth) | reaction next market day Bramble's sign reads "dinosaur? ask the Library"
```

Label: Ember and her scale are story; dinosaurs and the tooth are real.

#### S8-E2 · The solar system on the lane

- **Act and beat:** Act III ch3, the route by the high ford. The coven paints a scale model on the lane for travellers.
- **Place:** `ribbon` · foot of the coven tower
- **Toy and cast:** planet pebbles and a sun lantern; the tower roof and telescope ([668](../../../docs/specs/668-the-coven-tower.md) B3) as an optional view; a coven witch, Bramble
- **Topics:** Sun, Moon & Stars `mt_PiWZA8Z0ZJ`; Our Solar System `mt_XlyF294bPR`; The Sun is a star `mt_u3Y3Tb-G_n`; The Eight Planets `mt_AVk2EmSULC`; The Vast Scale of Space `mt_aulwq39aj8`
- **Hard prerequisites:** `mt_PiWZA8Z0ZJ`, `mt_XlyF294bPR`, `mt_u3Y3Tb-G_n` (each taught earlier in this encounter)
- **Pratfall:** the witch paints all eight planets in a tidy row a stride apart, as in picture books; Pip then insists the Sun cannot be a star because stars are small.
- **Packs:** `pack-141`, `pack-172`, `pack-177`, `pack-164`

```text
Five tests:
1 need: the coven wants a solar system on the lane for passing travellers and cannot make it fit; Bramble wants it right before the route opens
2 handle: walk the lane placing planet pebbles at paced distances from the sun lantern at the gate
3 demonstration: the witch paces out Earth aloud and sets its pebble; the child's pebbles stay; the roof view is extra, never needed
4 different use: from the roof the telescope shows the pebble line from above (spec 668 B3, optional); Earth and Moon balls return in S8-E5
5 lasts: mark the pebble line stays along the lane (lane:planets) | reaction next morning the coven has set a little name stone by each pebble the child placed
```

#### S8-E3 · A print in the mill mud

- **Act and beat:** Act III ch4, letters up and down the river. Nuria writes about footprints in stone near Vadoalto's ford.
- **Place:** `mill` · millpond mud and workbench
- **Toy and cast:** the mill workbench's mould tray; the miller, Pip, Nuria by letter
- **Topics:** How Fossils Form `mt_iycQEai3dK`; Types of Fossils `mt_1VSFoM44JU`; Reading Dinosaur Trackways `mt_Wpvuz3mvBq`
- **Hard prerequisites:** `mt_bKlnc7dyVK` (S8-E1); `mt_1VSFoM44JU` (this encounter)
- **REPIN note:** upstream adds S7 `mt_R6YoRXkRxS` (upstream title "Properties of Rocks") as a hard prerequisite of How Fossils Form; show that rock is made of packed grains inline here
- **Pratfall:** Pip thinks a fossil is the old bone, kept unchanged; then he reads a line of footprints as a picture of what the animal looked like.
- **Packs:** `pack-142`, `pack-173`

```text
Five tests:
1 need: Nuria asks whether Willowbank has stone footprints too; the miller says his mud keeps prints, and Pip wants to know how a print could last
2 handle: press a leaf, a shell and a bird's foot into the tray, turn a "long time" dial (labelled as squeezed time) and sort body, trace and mould results; follow a trackway's spacing to say walking or running
3 demonstration: the miller presses one leaf, lifts it and shows the print with the leaf gone; the child's tray stays
4 different use: the Library shelf gets a trace fossil beside the tooth (S8-E1); layers in S8-E4
5 lasts: mark the child's print on the mill windowsill (mill:print) | reaction Pip's reply to Nuria carries a sketch of the print the child offered
```

#### S8-E4 · Which layer is older?

- **Act and beat:** Act IV ch1 and ch3, the old map and the Gazette's two explanations. The Gazette says the bank's find is a dragon bone.
- **Place:** `ferry` · island bank below the roost (by boat; the broom is optional)
- **Toy and cast:** the brass glass on the storm-cut bank; the guide, the librarian, Pip
- **Topics:** Rock Layers & Relative Dating `mt_EGIlsfHxb6`; Changing Scientific Knowledge `mt_0T0Zf0YG6k`
- **Hard prerequisites:** `mt_iycQEai3dK` (S8-E3); `mt_0T0Zf0YG6k` has none
- **Pratfall:** the guide orders the layers bottom-is-oldest, then spots a fold where a slip has turned the layers over, and changes their mind out loud. Pip says that if scientists change their minds you cannot trust any of it; the librarian disagrees.
- **Packs:** `pack-233`, `pack-133`, `pack-139` (later, after S7)

```text
Five tests:
1 need: the Gazette prints that the bank's find came from Ember's family; the librarian asks how anyone could tell which layer is older
2 handle: peel painted layers off the bank with the glass in the order they were laid, and set the shelf's finds against the layer they match
3 demonstration: the guide orders two layers aloud, finds the fold, says so and stays trusted (spec 366); the child's order stays
4 different use: the Gazette's two explanations (spec 120 Act IV ch3); ordering without dates in the flood ledger (H1)
5 lasts: mark the find's layer label added on the Library stone shelf (shelf:layer) | reaction next week's Gazette prints a correction box about the find
```

#### S8-E5 · The sky-watching night

- **Act and beat:** Act V, the sky-watching night project path (spec 120 Act V).
- **Place:** `farm` · Wick's theatre by the cauldron
- **Toy and cast:** Wick's lamp ([646](../../../docs/specs/646-wicks-shadow-theatre.md)) with an Earth ball and a Moon ball; the coven's telescope carried down; Wick, the guide, a coven witch
- **Topics:** Earth's Spin & Orbit `mt_w2xiMNkyyX`; Moon Phases `mt_ByXgbTld6R`; How Telescopes Work `mt_-SZU6cVB_-`
- **Hard prerequisites:** `mt_u3Y3Tb-G_n` (S8-E2); `mt_PiWZA8Z0ZJ` (S8-E2); `mt_-SZU6cVB_-` has none
- **Pratfall:** Pip says night comes because the Sun walks away, then that Earth's shadow takes bites out of the Moon; later he calls the telescope a magnifier and is surprised a bigger one shows fainter stars.
- **Packs:** `pack-141`, `pack-177`, `pack-236`, `kind-116`

```text
Five tests:
1 need: the child's Act V project is a sky night for the town and Dot asks why the Moon changes shape
2 handle: turn the Earth ball under the fixed lamp, carry the Moon ball round it, and look from Earth's side
3 demonstration: Wick sets the Moon half lit and shows the bright side faces the lamp; the child's positions stay
4 different use: spec 646's shadow rule; the pebble line (S8-E2); a moon line in the Field Guide Almanac (kind 116)
5 lasts: mark phase cards pinned on the theatre frame (theatre:moon) | reaction on a later night in the world Dot asks which card tonight's Moon matches
```

#### S8-E6 · What does a hatchling eat?

- **Act and beat:** Act VI ch4. The egg hatches, Hollis is home.
- **Place:** `ferry` · island roost
- **Toy and cast:** the brass glass and tooth casts from the Library shelf; Ember, the hatchling, Hollis, the librarian
- **Topics:** Plant-Eaters vs Meat-Eaters `mt_DJh2JPwTf6`; Dinosaur Hip Groups `mt_yrSdVrXrsF`; Birds Evolved from Dinosaurs `mt_T8JGTJ-oNI`
- **Hard prerequisites:** `mt_dpM1l5IOk6`, `mt_BnabTHkNIp` (S8-E1); `mt_DJh2JPwTf6`, `mt_yrSdVrXrsF` (this encounter)
- **Pratfall:** Pip says every dinosaur ate meat, then that birds came from dinosaurs but stopped being dinosaurs; Dot's sparrows (spec 635) take offence.
- **Packs:** `pack-142`, `pack-173`, `pack-233`

```text
Five tests:
1 need: the hatchling is hungry and Pip asks what it eats; Hollis brings a heron feather and asks where birds sit in the dinosaur family
2 handle: sort tooth casts into plant-eater and meat-eater, sort hip pictures into two groups, and place a sparrow card on a branching tree
3 demonstration: the librarian sorts one tooth aloud and says what its shape is for; the child's sort stays
4 different use: what eats what in S4-E5's web; Dot's garden sparrows (spec 635)
5 lasts: mark sparrow card on the Library shelf's family tree (shelf:tree) | reaction on later garden visits Dot calls the sparrows "my dinosaurs"
```

Label: the hatchling is story; the dinosaurs, teeth and birds are real.

### 3.3 H2 · Historical worlds and encounters

Arc: life and story along the Nile (II), surplus at a river market and a Roman road (III), who got a voice (IV), a medieval valley (V), books that crossed the world (VI). Carrier: Lucie's glass, stamps and archive drawer. Jane rotation, at most two visits per world in a row: Egypt, Egypt, Rome, Greece, medieval Europe, beyond Europe. Rome and Greece share a region; owner question 9 asks whether that counts as a switch. Every history card cites a source in its slice; Willowbank, Vadoalto and Les Saules stay labelled fiction (spec 120 §11).

#### H2-E1 · Life or story by the Nile

- **Act and beat:** Act II ch2. The town starts keeping records "so next time we'll know"; Lucie has a book about a river whose flood set a calendar. Spec 666's H2-I.
- **Place:** `paris` · Lucie's bookstall
- **Toy and cast:** the brass glass and stamps (628, 654, 655); Lucie, the guide
- **Topics:** Egypt, the Nile, and the Desert `mt_8UL1opbJEt`; Everyday Life in Ancient Egypt `mt_P0HBNfp46z`; Vocabulary: ancient egypt `mt_szw1Ln490b`; Egyptian Gods and the Afterlife `mt_bvxkT1nepy`
- **Hard prerequisites:** `mt_szw1Ln490b` (this encounter) for the gods topic
- **Pratfall:** Pip decides everyone in Egypt lived in a palace, and reads a picture of a god weighing a heart as a news report.
- **Packs:** `pack-134`, `pack-156`

```text
Five tests:
1 need: Lucie wants to know which pictures in her Nile book show real people's lives and which show stories they told
2 handle: hold the glass over cards (a reed boat, a loaf mould, a writing palette, a god weighing a heart) and stamp Life, Story or Both
3 demonstration: Lucie stamps the loaf mould aloud and says "people believed" about the god card; the child's stamps stay
4 different use: the Real and Story stamp at the market (S8-E1); grain and surplus in H2-E2; whose sources survive in Act IV
5 lasts: mark the object card in Lucie's archive drawer (drawer:egypt-life) | reaction next visit Lucie has put the card the child stamped Both in her window with a question tag
```

#### H2-E2 · Who gets the grain?

- **Act and beat:** Act III ch1, the floating market. Vadoalto's traders sell grain by the sack.
- **Place:** `vadoalto` · river market
- **Toy and cast:** scoops and jars from the café counter, carried upstream; Nuria, a Vadoalto trader
- **Topics:** Pharaohs and Tutankhamun `mt_E7avIa-tcE`; Upper and Lower Egypt `mt_lSFwVU7V9g`; Egyptian Social Hierarchy `mt_bEvMBUv4eG`; Egyptian Trade and Economy `mt_5OxKnrGEMP`
- **Hard prerequisites:** `mt_szw1Ln490b`, `mt_8UL1opbJEt`, `mt_P0HBNfp46z` (H2-E1); `mt_E7avIa-tcE`, `mt_bEvMBUv4eG`, `mt_lSFwVU7V9g` (this encounter). REPIN note: upstream moves the vocabulary prerequisite of two of these to a "Developing" vocabulary topic
- **Pratfall:** Pip puts Lower Egypt at the bottom of the map, as "lower" sounds; the river on the map flows the other way.
- **Packs:** `pack-156`, `pack-134`

```text
Five tests:
1 need: Nuria is reading a borrowed book about Nile grain and asks why some people ate more than others and who decided
2 handle: scoop one harvest into jars for farmer, scribe, priest, storehouse and trading boat, and turn the Nile map so the river runs the way it does
3 demonstration: Nuria fills the storehouse jar aloud and says what a surplus is for; the child's jars stay
4 different use: change both ways at the floating market (M5-III); voices in H2-E4
5 lasts: mark a jar label posted to Lucie's archive drawer (drawer:egypt-trade) | reaction Nuria's next letter mentions the jar the child filled first and asks about Willowbank's market
```

#### H2-E3 · Is the old bridge Roman?

- **Act and beat:** Act III ch4, letters. Léon writes that everyone at Les Saules calls the old bridge Roman.
- **Place:** `mill` · workbench
- **Toy and cast:** the mill workbench and the brass glass; the miller, Léon by letter
- **Topics:** Ancient Greece and Rome on the Map `mt_mMMXD4v9Sh`; Roman soldiers & builders `mt_VjxyJLtIbT`; Evidence for Greek and Roman Life `mt_N1744276Zu`
- **Hard prerequisites:** `mt_mMMXD4v9Sh` (this encounter)
- **Pratfall:** Pip says any old stone building must be Roman; the glass finds a mason's mark from centuries later on one of his examples.
- **Packs:** `pack-135`, `pack-157`

```text
Five tests:
1 need: Léon asks how anyone could know whether his town's bridge is Roman
2 handle: stack road layers on the workbench and set arch stones over a frame, then hold the glass over evidence cards (a coin, an inscription, a mosaic, a later bridge)
3 demonstration: the miller sets one arch stone, pulls the frame and says why it stands; the child's build stays
4 different use: Athens on the same map (H2-E4); the mill's own flood boards (H2-E5)
5 lasts: mark the arch model on the mill shelf (mill:arch) | reaction Léon's reply says what the child's chosen evidence card suggests about his (fictional) bridge
```

#### H2-E4 · Who got a voice?

- **Act and beat:** Act IV ch4, before the meeting about the low fields. Pip wants to "do it like Athens".
- **Place:** `cafe` · the meeting room on the square
- **Toy and cast:** voting pebbles and two jars; Bramble, the librarian, Pip
- **Topics:** Athens Versus Sparta `mt_CSGqz245rV`; Athenian Democracy `mt_8ad4U6msea`; Inclusion and Exclusion in Athens `mt_EHiM4_qg1R`
- **Hard prerequisites:** `mt_mMMXD4v9Sh` (H2-E3); `mt_CSGqz245rV`, `mt_8ad4U6msea` (this encounter)
- **Pratfall:** Pip says everyone in Athens voted; when the figures line up at the door, most are turned away.
- **Packs:** `pack-136`, `pack-180`, `pack-157`

```text
Five tests:
1 need: Pip proposes running the meeting like Athens, and Bramble asks who got a voice there
2 handle: move figures (citizen, woman, enslaved worker, foreign trader, Spartan) into or out of the assembly by Athens' rule, and drop pebbles in two jars
3 demonstration: the librarian walks one figure to the door and says the rule that kept them out; the child's figures stay
4 different use: at the Act IV meeting the child chooses who speaks next; rules and rulers in pack 180
5 lasts: mark a pebble jar on the meeting table (meeting:pebbles) | reaction at the meeting Pip asks whether everyone at the table has had a turn
```

The meeting's three plans keep their own costs; nothing here picks a winner (spec 120 §11).

#### H2-E5 · A shell behind the flood boards

- **Act and beat:** Act V, the new courier route project path. The child wants to know how people crossed the valley long ago.
- **Place:** `mill` · flood-board wall
- **Toy and cast:** the brass glass over a medieval picture laid on today's map; a carved scallop shell; the miller, Pip
- **Topics:** Village Life `mt_PThM5P7Umd`; The Medieval Church `mt_LuwHnQItF_`
- **Hard prerequisites:** `mt_PThM5P7Umd` (this encounter)
- **Pratfall:** Pip dismisses a monk's chronicle because the monk took sides, so the whole book must be useless.
- **Packs:** `pack-137`, `pack-158`

```text
Five tests:
1 need: the child's courier route project needs old ways across the valley; the miller finds a carved scallop shell behind a loose flood board
2 handle: place figures (miller, ploughers, church, lord's hall, pilgrims) on the old picture with the glass and follow a pilgrim route card
3 demonstration: the miller says who paid to use a medieval mill and who was paid; the child's figures stay
4 different use: the exchange route plan in Act VI ch2; book routes in H2-E6
5 lasts: mark the shell hung on the flood-board wall (mill:shell) | reaction the courier's next route card shows a shell beside the old way the child pointed to
```

`mt_oN7fI4d_kU` What Is a Castle? (pack 158) is a root and can join here if a slice wants it; it is left out to keep the visit small.

#### H2-E6 · Books that crossed the world

- **Act and beat:** Act VI ch2, compare routes and keep a plan. Lucie receives copies of far-travelled books.
- **Place:** `paris` · Lucie's archive
- **Toy and cast:** the brass glass, the archive drawer, the globe route ribbons; Lucie, Léon
- **Topics:** The Crusades `mt_Zy-CKUkq34`; Medieval Worlds Beyond Europe `mt_eosO26KE-Z`
- **Hard prerequisites:** `mt_LuwHnQItF_` (H2-E5); `mt_Zy-CKUkq34` (this encounter). See §2.3 and owner question 5
- **Pratfall:** Pip tells the Crusades as goodies against baddies; three accounts of one siege disagree. Then he draws the Silk Road as one straight road.
- **Packs:** `pack-138`, `pack-165`

```text
Five tests:
1 need: Lucie has copies of books that travelled from Baghdad and Córdoba to a northern monastery and asks how a book could make that trip
2 handle: hold the glass over three accounts of the same events written from different sides, then lay book route cards along roads and seas on the globe
3 demonstration: Lucie reads one account aloud and says who wrote it and what they could not see; the child's routes stay
4 different use: whose sources survive (Act IV); the exchange routes of Act VI
5 lasts: mark a book route ribbon on the globe at Dot's landing (globe:books) | reaction next visit Lucie's window shows a book open at the place the child's route began
```

### 3.4 C1 · Computing, algorithms and AI literacy

Arc: Bobbin follows exactly what the cards say (II), a made-up machine learns from examples (III), its mistakes and the Gazette's board (IV), a biased owl abroad (V), a fair rule for the exchange (VI). Carrier: the toy-shop window, with Bobbin and a proposed clockwork Guessing Owl, labelled "a made-up machine" whose tally the child can always open. Fictional data only; nothing reads or stores the child's data.

The programming thread runs alongside on built toys: Bobbin's card row, then Léon's bell boat (626), then the magpie direction cards (668 B4), then Trundle at the Clockwork Mill (kind 123). Those are REPIN candidates under Algorithms & Programming and carry no IDs here.

#### C1-E1 · Bobbin's parcel

- **Act and beat:** Act II ch1, the weekly market. Spec 666's C1-I: a parcel for Bear.
- **Place:** `cafe` · toy-shop window
- **Toy and cast:** Bobbin and the picture-card row ([642](../../../docs/specs/642-the-clockwork-window.md)); the shopkeeper, Bear
- **Topics:** Computers in Everyday Life `mt_XbGfVhfiUz`; Step-by-Step Instructions `mt__p5n8z5soJ`; Smart Versus Not-Smart Devices `mt_WRRv1ABECC`
- **Hard prerequisites:** `mt_XbGfVhfiUz` (this encounter) for the other two
- **Pratfall:** Bobbin turns on the spot forever because the child meant "go round the shelf"; it knows only the cards. Pip calls the music box "smart" because it plays by itself.
- **Packs:** `kind-123`, `pack-138`

```text
Five tests:
1 need: Bobbin must take a market parcel to Bear across the window
2 handle: lay a row of picture cards (forward, turn, pick up, give), wind the key, fix a wrong card; sort shop toys into "does one thing when pressed" and "notices and changes"
3 demonstration: the shopkeeper lays a two-step route and runs it; the child's row stays
4 different use: the same cards steer Léon's bell boat (spec 626) and the magpie (spec 668 B4)
5 lasts: mark the working card row pinned in the window (window:row) | reaction next visit Bear waves the parcel from the shelf
```

#### C1-E2 · Rules for the seed packets

- **Act and beat:** Act III ch2, the seed exchange. The window's new Guessing Owl needs sorting rules.
- **Place:** `cafe` · toy-shop window
- **Toy and cast:** the Guessing Owl (proposed) and seed packet cards; the shopkeeper, Dot, Nuria by letter
- **Topics:** Data and Information for Computers `mt_kH1DzOPsXG`; Patterns and Classification `mt_ofOGCQ7FWj`
- **Hard prerequisites:** `mt__p5n8z5soJ` (C1-E1); `mt_kH1DzOPsXG` (this encounter)
- **Pratfall:** Pip's rule "red packets are apples" works three times and fails on red beans.
- **Packs:** none in `factory/packs.json` for these topics (spec 666 §4)

```text
Five tests:
1 need: the exchange needs Willowbank's packets sorted for Vadoalto, and the owl can only sort by a rule someone gives it
2 handle: sort packet cards into bins by a feature the child names, then turn a pile of tally marks into a small table the owl can read
3 demonstration: the shopkeeper sorts one packet by its "likes wet ground" label and says the rule; the child's bins stay
4 different use: the card sorts of S4-E1 and H2-E1; the owl's own learning in C1-E3
5 lasts: mark the rule card on the owl's perch (window:rule) | reaction the parcel to Vadoalto goes in the child's order and Nuria's reply mentions one packet
```

#### C1-E3 · The owl calls every wet thing a reed

- **Act and beat:** Act IV ch2, the puzzling change at the orchard's wet corner.
- **Place:** `marsh` · frog post, the owl in its travelling box
- **Toy and cast:** the Guessing Owl and example cards; Dot, the shopkeeper
- **Topics:** Machine Learning Basics `mt_K6qtan847r`; AI Mistakes and Limitations `mt_bPFToj0OhZ`; Humans Versus Machines `mt_oajUvqAiBJ`
- **Hard prerequisites:** `mt_kH1DzOPsXG`, `mt_ofOGCQ7FWj` (C1-E2); `mt_K6qtan847r` (this encounter)
- **Pratfall:** the owl learned from pictures of reeds that all had water behind them, so it calls a wet boot a reed. Pip says the labels were right, so the owl must have learned reeds.
- **Packs:** none

```text
Five tests:
1 need: Dot wants help spotting the reeds nobody planted; the owl calls every wet picture a reed
2 handle: feed the owl example cards (reed, rush, grass, wet and dry backgrounds) and open its tally to see which feature it counted
3 demonstration: the shopkeeper adds one reed on a dry background and shows the tally shift; the child's cards stay; the owl is labelled a made-up machine
4 different use: the owl abroad in C1-E5; the marsh web in S4-E5
5 lasts: mark the owl's "I guessed wrong" card on its box (owl:mistake) | reaction on later visits Dot checks the owl's guess herself before writing it down
```

#### C1-E4 · Stories you will like

- **Act and beat:** Act IV ch3, the Gazette's two explanations.
- **Place:** `cafe` · Gazette notice board on the square
- **Toy and cast:** a pretend reader's board and story cards; Pip as editor, Bramble
- **Topics:** Recommendation Systems and Filter Bubbles `mt_EedcpioR0v`; AI Data Collection and Privacy `mt_HopZomN12L`
- **Hard prerequisites:** `mt_kH1DzOPsXG` (C1-E2); `mt_EedcpioR0v` (this encounter)
- **Pratfall:** Pip says the board shows what everyone likes; Bramble's board has shown her only "Just a bad storm" for a week.
- **Packs:** none

```text
Five tests:
1 need: the Gazette wants a board that shows each reader "stories you will like", and the two explanations reach only the people who already agree
2 handle: run made-up readers' weeks by the rule "more of what they opened", flip a board to see what it hides, and choose which made-up facts the board may keep
3 demonstration: Pip runs one reader's week aloud and shows the hidden pile; the child's choices stay
4 different use: the two explanations side by side (spec 120 Act IV ch3); who gets a voice (H2-E4)
5 lasts: mark a "both stories" pin on the Gazette board (gazette:both) | reaction the next edition prints both explanations on the front for everyone
```

#### C1-E5 · The owl goes upstream

- **Act and beat:** Act V, the travelling show to Vadoalto project path.
- **Place:** `vadoalto` · river market
- **Toy and cast:** the Guessing Owl and its tally split by town; Nuria
- **Topics:** Bias in AI Systems `mt__BbOjiY5A5`; AI and Fairness in Decisions `mt_cVp_nop-5L`
- **Hard prerequisites:** `mt_bPFToj0OhZ`, `mt_K6qtan847r` (C1-E3); `mt__BbOjiY5A5` (this encounter)
- **Pratfall:** Pip says the owl is right most of the time overall, so it works; split by town, it is mostly wrong about Vadoalto's baskets.
- **Packs:** none

```text
Five tests:
1 need: the owl, trained only on Willowbank goods, keeps mislabelling Vadoalto's reed baskets at the market
2 handle: split the owl's right and wrong guesses into two piles by town and compare, then add Vadoalto example cards
3 demonstration: Nuria splits one tally aloud; the child's piles stay
4 different use: the fair crate rule in C1-E6
5 lasts: mark Vadoalto cards added to the owl's box (owl:vadoalto) | reaction on the next visit Nuria lends the owl one more basket to learn
```

#### C1-E6 · A fair rule for the crates

- **Act and beat:** Act VI ch2, compare routes and keep a plan. The boat cannot take every crate at once.
- **Place:** `ferry` · Dot's landing
- **Toy and cast:** rule cards and made-up crates from both towns; Dot, Léon
- **Topics:** Designing Fair AI Rules `mt_1z-gJBJFlM`
- **Hard prerequisites:** `mt__BbOjiY5A5`, `mt_cVp_nop-5L` (C1-E5)
- **Pratfall:** Pip writes "be fair" on a card and adds an Approve button, and says that settles it; Dot's test crates show who still waits.
- **Packs:** none

```text
Five tests:
1 need: the regular exchange needs a rule for which crates go first when the boat is full
2 handle: build a rule from cards, test it on made-up crates from both towns, and add a step where a person checks
3 demonstration: Dot tests one rule aloud and shows which crate it leaves behind; the child's rule stays
4 different use: the exchange plan (spec 120 Act VI ch2); who got a voice (H2-E4)
5 lasts: mark the rule card nailed on the landing (landing:rule) | reaction in the long rain the courier loads crates by the child's rule and Nuria remarks on it
```

### 3.5 L2 · Learning practices

Arc: check and ask (II), think before starting and carry an idea to a new place (III), change your mind (IV), choose a strategy and set a goal (V), teach it back (VI). Carrier: the guide's sketchbook. It holds the guide's pages only. The child's optional drawings are never saved or exported (spec 666 §4 guard); a mark records only that a guide page was offered. No persistence count, effort label or grit score.

#### L2-E1 · Check the order before the curtain

- **Act and beat:** Act II ch4, the first show ([670](../../../docs/specs/670-the-first-show.md)). Spec 666's L2-II.
- **Place:** `cafe` · Story Loft
- **Toy and cast:** spec 670's three cues and rehearsal; the sketchbook; Dot, the guide
- **Topics:** Asking for Help `mt_mvXufozy2s`; Checking Your Own Work `mt_8dstvf-KKb`; Planning a Task `mt_QR3vxbN1o4`
- **Hard prerequisites:** `mt_8dstvf-KKb` (this encounter)
- **Pratfall:** Pip finishes the running order and calls it done because it is finished; in rehearsal the bow comes before the joke. Then he asks Dot to fix it before looking himself.
- **Packs:** none (`pack-276` The Summer Show sits in English strands)

```text
Five tests:
1 need: Dot needs the show's order before the curtain (spec 670)
2 handle: arrange the cues, rehearse, and tap "check it again" or "ask Dot"
3 demonstration: the guide opens a sketchbook page where they checked a plan and changed it; the child's order stays
4 different use: every later encounter's demonstration can end with the guide's "I checked it again" (spec 666 §4)
5 lasts: mark the guide's "I checked it" page appears in the sketchbook (sketch:checked) | reaction at the next Loft visit Dot asks the child to check the order with her
```

#### L2-E2 · The ribbon pattern in the game box

- **Act and beat:** Act III ch3, the route by the high ford. Bramble's grandmother's game box has a ribbon puzzle.
- **Place:** `ribbon` · Bramble's gate
- **Toy and cast:** the game box (the Games Table, kind 121, as a box); Bramble, the guide
- **Topics:** Spotting Patterns `mt_wvcFlwOrDl`; Describing Rules & Patterns `mt_hbe_kdE_7C`; Persisting When It's Hard `mt_S4G6GLKr1-`; Thinking Before Starting `mt_LE7nFEwS12`
- **Hard prerequisites:** `mt_wvcFlwOrDl`, `mt_S4G6GLKr1-` (this encounter)
- **Pratfall:** Bramble lays the same wrong tile three times and says she will just try harder; the guide asks what she could do differently instead.
- **Packs:** `kind-121`

```text
Five tests:
1 need: Bramble wants the pattern's rule before her walk, because her grandmother's ribbons followed it
2 handle: lay ribbon tiles to continue a pattern, say the rule with word cards, and pick one of three plan cards before starting
3 demonstration: Bramble stops after the third try, picks a plan aloud and says the rule; the child's tiles stay
4 different use: the faded ribbons on the high-ford route (spec 668 B5, spec 627 Act III)
5 lasts: mark the rule card tucked in the game box (box:rule) | reaction on her morning walk Bramble uses the child's rule to spot the next faded ribbon
```

#### L2-E3 · Same idea, new boat

- **Act and beat:** Act III ch4, letters. Léon needs a new delivery route for the bell boat.
- **Place:** `saules` · Léon's quay
- **Toy and cast:** Léon's bell boat (626) and Bobbin's card row from C1-E1; Léon, the guide
- **Topics:** Connecting New & Old Ideas `mt_32B7xjUPwF`; Transferring Skills `mt_99G6Msdzw-`
- **Hard prerequisites:** `mt_LE7nFEwS12` (L2-E2); `mt_32B7xjUPwF` (this encounter)
- **Pratfall:** Léon is sure a boat needs a completely new way of planning, and starts from nothing.
- **Packs:** `kind-123`

```text
Five tests:
1 need: Léon needs a new route for the bell boat and thinks nothing the child knows will help
2 handle: lay Bobbin's card row beside the boat's address cards and mark which cards carry over and which change
3 demonstration: the guide's sketchbook page says "this is like Bobbin" and shows one card that changed; the child's marks stay
4 different use: the magpie direction cards (spec 668 B4)
5 lasts: mark the guide's "same idea, new place" page in the sketchbook (sketch:transfer) | reaction on the next delivery Léon names the card row the child brought
```

#### L2-E4 · The guide was wrong about the map

- **Act and beat:** Act IV ch1, the old map and Hollis's account ([366](../../../docs/specs/366-guide-changes-their-mind.md)).
- **Place:** `cafe` · Library door
- **Toy and cast:** strategy cards and a Games Table puzzle (kind 121); the guide, the librarian
- **Topics:** Feeling of not understanding `mt_klyw-tdlhP`; Trying a New Approach `mt_95zxYqpP7m`; Learning from Mistakes `mt_TDUpy57QVM`
- **Hard prerequisites:** `mt_mvXufozy2s`, `mt_QR3vxbN1o4` (L2-E1); `mt_klyw-tdlhP`, `mt_95zxYqpP7m` (this encounter)
- **Pratfall:** Pip keeps turning the old map the same way until it fits, then says next time he will just look harder.
- **Packs:** `kind-121`

```text
Five tests:
1 need: the guide read the old map wrong and the town is about to repeat the mistake
2 handle: when a puzzle stalls, pick a strategy card (look again, ask, try another way, rest) and try it
3 demonstration: the guide says they did not understand, tried another way and changed their mind, and stays trusted (spec 366); the child's card stays
4 different use: the Act IV meeting, where someone changes their mind because of evidence
5 lasts: mark the guide's "I changed my mind because" page in the sketchbook (sketch:changed) | reaction when someone changes their mind at the meeting the guide points back to that page
```

#### L2-E5 · For the next Keeper

- **Act and beat:** Act V, the page headed *For the next Keeper* (spec 120 Act V).
- **Place:** `cafe` · café table
- **Toy and cast:** strategy and goal cards, the project page; the guide, Dot
- **Topics:** Choosing a Strategy `mt_q7zxOloj_L`; Reflecting After Learning `mt_v5yDTWEiyQ`; Finding Knowledge Gaps `mt_2uHYdoxD0H`; Setting Learning Goals `mt_jIszRCO2ij`
- **Hard prerequisites:** `mt_95zxYqpP7m`, `mt_TDUpy57QVM` (L2-E4); `mt_QR3vxbN1o4` (L2-E1); `mt_q7zxOloj_L`, `mt_v5yDTWEiyQ`, `mt_2uHYdoxD0H` (this encounter)
- **Pratfall:** Pip's project plan is "learn everything about the sky"; the guide asks which one thing he does not know yet.
- **Packs:** `kind-121`

```text
Five tests:
1 need: the child's Act V project needs a first question and a plan, and the page asks what to find out first
2 handle: pick a strategy card for one step, tag one thing "not sure yet", and choose a goal card
3 demonstration: the guide fills one line aloud ("I am not sure how the Moon changes, so I will ask Wick first"); the child's cards stay
4 different use: every Act V project path, such as the sky night (S8-E5)
5 lasts: mark the chosen strategy and goal codes on the project page (page:plan) | reaction at the end of Act V the bound page shows the "not sure yet" tag as the project's stated limit
```

#### L2-E6 · Teach it back

- **Act and beat:** Act VI ending: a new apprentice arrives with an unfamiliar parcel, and Dot gets there first.
- **Place:** `ferry` · Dot's landing
- **Toy and cast:** the child's kept marks from every strand; the apprentice, Dot, the guide
- **Topics:** Teaching It Back `mt_6eTZUwKQZr`; Understanding Why `mt_Y6P9y1Rz-u`
- **Hard prerequisites:** `mt_LE7nFEwS12` (L2-E2); `mt_6eTZUwKQZr` (this encounter)
- **Pratfall:** Pip explains the globe by repeating Dot's words exactly; the apprentice asks "but why?" and Pip has no answer.
- **Packs:** none

```text
Five tests:
1 need: the apprentice does not know how anything works and asks the child
2 handle: choose which kept marks to show and pick a "because" card for each
3 demonstration: the guide explains one mark back with its "because"; the child's choices stay
4 different use: every carrier in this memo becomes something to show
5 lasts: mark the apprentice's first page lists the marks the child chose (page:apprentice) | reaction on the next visit Dot repeats the child's "because" to the apprentice
```

## 4. Slice build order

Ordered by what is already built, then by story dependency. Act III onward waits for spec 627's story layer.

1. **L2-E1 sketchbook page** inside spec 670 (built on main): one guide page and one mark. Smallest slice; starts the sketchbook carrier.
2. **H2-E1 at Lucie's bookstall:** reuses `attachGlass` and the stamp pattern from 654 and 655 with new cards.
3. **C1-E1 Bobbin's parcel:** extends 642's window with a card row.
4. **S8-E1 market tray:** needs the market (633) and the glass lent from 628; adds the Library stone shelf.
5. **S4-E1 globe wall:** adds the shared globe carrier at Dot's landing. Hold until owner questions 1, 2 and 4 are answered.
6. **Shared `kept` map** (if owner question 7 says yes), before any second mark lands.
7. **Act III set** after spec 627's story layer: S8-E2 (needs 668 B3 for its optional roof only), L2-E2 (with 668 B5), S4-E2, C1-E2 (needs owner question 3), H2-E2, S4-E3, then the letters chapter S4-E4, S8-E3, H2-E3, L2-E3.
8. **Act IV set:** S8-E4, L2-E4, S4-E5, C1-E3, C1-E4, H2-E4.
9. **Act V set** with the project paths: S8-E5, H2-E5, C1-E5, L2-E5.
10. **Act VI set:** C1-E6, H2-E6 (after owner question 5), S4-E6, S8-E6, L2-E6.

Packs fold into the slice that uses them (PACK-RECON in spec 667); no slice needs a pack folded first.

## 5. Pre-spec checks for each slice

- **Jane.** Re-read `LESSONS.md` at its current HEAD; this memo read `c29aa5a`. Adopt the worked example, shown help and new-case pattern; keep out bosses, medals, streaks and limited-time drops.
- **Marble.** Re-read `teaching-research.json`, `topics.json` and `dependencies.json` at current HEAD (this memo: `d0e6832`) and confirm the cited topics are still active. Check §2.1 and the REPIN deltas in §2.3.
- **Crosswalk.** Against the pinned [`dependencies.json`](../../../curriculum/marble/dependencies.json), list every hard prerequisite of every cited topic, as each encounter here does, and say where each is taught.
- **Spec 49 and 120.** Name the act and chapter; keep spec 120 §11's rules (no locks, no re-breaking, no score for story, fiction and history labelled, no moral handed down, story progress is not learning evidence, no calendar pressure); keep Hollis offstage until Act VI ch4.
- **Spec 666.** Write the five-test block; a consequence records an offer, never correctness.
- **Privacy and data.** No ages or grade placements in any slice text. Teaching-research summaries contain age ranges; leave them out. Fictional data only in C1. Nothing saved beyond short codes.

## 6. Open owner questions

1. **The whale.** Keep it as a story whale that asks questions and never carries the child to real places (recommended), or follow spec 666 §4's "carry a visitor to three far places"?
2. **Who sends the coast postcards?** Pack 143 signs them "H.", but spec 120 keeps Hollis offstage until Act VI and has Nuria reveal in Act III that Hollis retired to the coast. Recommended: Léon forwards them unsigned in Act III (S4-E4), and Hollis brings the coast home in Act VI (S4-E6).
3. **A clockwork Guessing Owl** in the toy-shop window as C1's AI carrier, labelled "a made-up machine" with an open tally. Yes, or another carrier?
4. **The globe wall** at Dot's landing as the shared mark surface for S4, H2 and C1.
5. **The Crusades link.** Medieval Worlds Beyond Europe hard-needs The Crusades in pin and upstream. Teach the chain with three viewpoints (H2-E6 as written), or record a spec 49 §8 design exception and reach beyond Europe through the book trade alone?
6. **REPIN timing.** Before or after the first S8 slice? S8-E3 gains a prerequisite upstream; the C1 programming thread needs upstream IDs.
7. **Persistence.** One shared `kept` code map on the farm, or a field per slice like `story.garden` and `sky`?
8. **Act V paths.** This memo uses the sky night (S8, L2), the courier route (H2), the travelling show to Vadoalto (C1) and the Keeper's page (L2). Which paths should host strands?
9. **Jane rotation.** Does Rome then Greece (H2-E3, H2-E4) count as a switch, or should a medieval or non-Mediterranean visit sit between them?

## 7. Verification

Run before committing, by a script outside the repository, against the files at `7a52511f`:

- Every `mt_*` ID in this file exists in the pinned `topics.json`, and every encounter topic is in one of S4, S8, H2, C1, L2.
- Every `pack-*` and `kind-*` ID exists in `factory/packs.json`.
- Every place is one of the ten stop IDs in `valley.json`.
- Every encounter has a five-test block with lines 1 to 5 in order and line 5 in the form `mark ... | reaction ...`.
- Every hard prerequisite of every encounter topic is listed on its "Hard prerequisites" line and taught in the same or an earlier encounter of that strand; none is outside the five strands.
- Every relative link resolves.
- No age or grade wording, and no sentence of eight or more words copied from teaching research.
- `git diff --check` is clean.

Results are in the pull request description.
