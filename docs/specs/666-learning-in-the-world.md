# 666 · Learning that lives in the world

Draft for review. Planning spec only, proposed 2026-12-13 by Claude. It sets a definition of done for learning encounters in the world at `/world/`, makes Act II the milestone that proves the curriculum can live there, and gives the five strands with no home in the world a first place to live. It changes no game code, adds no saved state and deploys nothing. Each slice it names needs its own spec and review before it is built. Its companion, [667](667-task-factory.md), turns the work here into task types that several models can pick up.

Checked against `main` at `33a98b7` (PR 616) and the open Act II drafts [581](https://github.com/anotherpanacea-eng/learning-garden/pull/581), [582](https://github.com/anotherpanacea-eng/learning-garden/pull/582) and [583](https://github.com/anotherpanacea-eng/learning-garden/pull/583) (specs 633, 635 and 636, stacked on `codex/lg91-embers-birthday-20261212`).

## 1. The finding

On 2026-12-13 the owner audited the world against the original Learning Garden. The audit and its two inventories are kept outside the repo. Its conclusion: the world now plays well, and its teaching has barely started. The figures below are the audit's, except where this spec rechecked them.

- **Rooms.** All 125 registered activity rooms are kept behind the Library door. Seven are linked from a world stop.
- **New toys.** Three of the five principal world toys have a playable first version (cauldron, mill workbench, café counter). The sign shop and post office are still ideas.
- **Topics.** Rechecked here from [`curriculum/topic-coverage.csv`](../../curriculum/topic-coverage.csv): 109 of the 1,590 pinned Marble topics carry a reference (68 scoped practice, 25 authored task, 16 explanation). The audit found 60 mentioned in world specs and 21 in both. A mention is weaker than teaching.
- **Strands.** 21 of the 26 strands in [six-act-strands](../six-act-strands.md) have a candidate home in [spec 610](610-world-on-an-engine.md) §11's table. Five do not: S4 biomes and ocean, S8 deep time, fossils, Earth and space, H2 historical worlds, C1 computing and AI literacy (a tentative link in [626](626-leons-bell-boat.md) only), and L2 learning practices. Rechecked here: those five own 270 pinned topics and 2 of them carry a reference.
- **Homes on paper.** A home in 610's table is still only a candidate. The audit's strand ledger finds eight more strands with a home there and no topic mentioned by id in any merged world spec (610 to 665): M4, E4, E5, S2, S3, S5, L1 and L3.
- **Proposals.** 119 merged curriculum proposal packs (history and science 58, mathematics 32, English 29) and eleven proposed kinds of play were never reconciled against the world. This PR lists them in [`factory/packs.json`](../../factory/packs.json) (spec 667 F2), with the pinned topics each names and the strands those topics belong to.
- **The homeless strands have proposals.** From that inventory: S4 has a topic mentioned in 9 packs (among them 143, 152, 153, 171, 227 and 229), S8 in 11 (among them 141, 142, 173 and 233), and H2 in 11 (134 to 138 and 156 to 158 among them). C1 appears only in the Clockwork Mill kind of play ([123](123-clockwork-mill.md)) and one pack, and L2 only in the Games Table ([121](121-games-table.md)). The world lacks homes for these strands. The project already has much of the teaching design.
- **Design risk.** Recent world slices are charming single visits. A child meets an idea once, in one form, and nothing in the town remembers it.

Nothing was decided away. The exclusions that were decided stay: no compulsory progression, mastery locks, points, medals, automatic transfer of learning records or gates on exploration.

## 2. Definition of done for a learning encounter

A world encounter that claims to teach is done when a child can find all five of these in play. They are the world-facing reading of [spec 49](49-six-act-curriculum.md) §5. A bundle meets both: spec 49 says what the authoring must supply, this section says what the child must be able to find.

| Test | The child can find | Spec 49 §5 | Fails when |
| --- | --- | --- | --- |
| **1. A need** | Someone in the world needs this done, for a reason in the story or the town | (new) | The task arrives from nowhere, or the only reason is the game asking |
| **2. Something to handle** | A thing they move, build, measure, pour, arrange or say, whose changes they control | 2, 3 | The idea is read or watched only, or every move is a multiple-choice tap |
| **3. A demonstration when wanted** | A worked example or a shown move, at the child's request, that leaves their own attempt untouched | 2, 4 | Help replaces the child's draft, or help exists only as a text hint |
| **4. A different use** | The same idea again with a changed representation, quantity, person, place or purpose, in another toy or visit | 5 | The second case only changes numbers inside the same screen |
| **5. A consequence that lasts** | Something in the town is different on a later day because of what they did | 6 | Nothing survives a sleep, or the survival is a counter or score |

**A mark and a reaction do different work.** The red apple survives sleep. A reaction gives the player a reason to come back, as when Dot invites a market helper to run the ticket table. A mark proves persistence alone. Each teaching sequence needs a playable return under spec 49 §5.6 and each act needs at least one reaction across chapters. These are design checks only.

**What never counts toward done.** Correctness, speed, independence or a number of attempts. A consequence records that a child shared, made or offered something, never that it was right. Help is always available and never reduces a consequence. Story progress is not learning evidence ([spec 120](120-keeper-of-the-ways.md) §11). The five tests apply to the encounter's design. Nothing in the game checks them against the child.

**Where the tests apply.** Every encounter that names a Marble topic or strand family as a candidate. Pure play, story scenes and festivals are exempt, and may still carry a need and a consequence.

**How a slice spec shows it.** Every slice spec that claims a strand family adds a short block, in its own words:

```text
Five tests:
1 need: <who needs it, and why>
2 handle: <what the child moves>
3 demonstration: <the shown move; what it leaves untouched>
4 different use: <where else the idea comes back, by spec or planned slice>
5 lasts: mark <token> | reaction <who acts differently, when>
```

A test may be marked "later, slice N" when another planned slice supplies it. Test 4 usually lives in a different slice. A reviewer checks the block against the spec text, and the block against the build. Any deferred test keeps the teaching claim partial until a reviewer plays the linked return. Record the two places, the change in what the child does and the observed consequence. Count an ID or a prerequisite mention separately from an implemented encounter.

## 3. Act II as the curriculum milestone

[Spec 627](627-six-act-story-in-the-world.md) §7 put the story save first and then planned about an act a day. This spec replaces "an act a day" as the proof of the world's direction. The proof is one act whose chapters teach by all five tests and leave the town changed. Act II carries it, because its four chapters span mathematics, science, literacy and performance, and all happen in town.

The story save that 627 §7 put first exists in a first form. Since [629](629-first-keepers-page.md) the world farm holds `story` (`readStory` in `dist/world/first-page-core.mjs`), and later slices keep it through reload and resume. The Act II drafts already write their chapter contributions into it. What the milestone still needs from 627 §4 is the story layer (acts, chapters and endings as world state) and the shared contribution rule.

### Where each chapter stands

Scored from the draft specs, before owner play. "Later" means the test needs a slice that does not exist yet.

| Chapter | Draft | Strand families claimed | 1 need | 2 handle | 3 demo | 4 different use | 5 lasts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Market | 633, PR 581 | M5-II, L1-II, M1-II | Orchard keeper, Pip's dime | Coins | Count-on tap by tap, own dish untouched | Three goods, one changed way at Bramble's stall; weak | Mark: red apple. Reaction: later |
| Garden | 635, PR 582 | S1-II, S7-II, M6-II | The town should write down what it sees | Bean rail, Dot's columns | Yes | Later, apply the schedule at the show. Turning a page alone is insufficient | Mark: Dot's paper bird. Reaction: later |
| Birthday | 636, PR 583 | M2-II, M5-II | Ember's party | Tray, jars | Join two guest pairs first | Related supper work. Later, adapt the tray at the interval | Mark: ribbon on Ember's chair. Reaction: later |
| First show | proposed below | E5-II, E4-II, L2-II | Dot needs a running order | Picture cards and spoken lines | Mira rehearses her own pair | Direct the magpie from a cue card on the next visit | Dot returns to rehearse a different opening |

### What the milestone adds

1. **The first show** (new slice, Story Loft). Spec 49's Act II asks for a first show. Adapt pack [276, The Summer Show](276-summer-show.md), whose binding rule already fits: performing is spoken to a grown-up and nothing is recorded or typed. Proposed design: the child helps Dot put on a short show for the town in a small loft over the café. The child arranges three or four picture cards into an order that makes sense, chooses a line for each, rehearses, notices something that does not work, changes it or keeps it for a reason and can perform it to someone nearby or play it silently for the cast. Candidate families: E5-II (speaking and performance), E4-II (composition: sequence and revise), and L2-II (plan steps, explain a method). This is L2's first home (§4). No recording, no upload, no stored free text beyond the existing rules of spec 49 §5.7.

   Start with a surprise. The curtain drops before Pip can take a bow. Mira tries two cards on her own miniature stage, leaving the player's order alone. Replay, move a card or keep the joke. Offer the programme even if unfinished. After a sleep Dot asks the player to cue the magpie from a different entrance. Keep just the offer, with no claim about speech, confidence or whether anyone listened.
2. **Three returns at the Loft.** Use the existing offers on this farm. Refresh on a new visit, including after sleep offline. No date checks, new outcome log or replay of private attempts. Without a mark, use an ordinary invitation and the same props.
   - **Market.** When market is true Dot remembers that Pip had help at the stall. A ticket costs 6¢. Pip hands over 10¢. Can he make change with four pennies? Show counting on from six in a separate dish and let the child change the arrangement or pass. The ticket table supplies fresh coins.
   - **Garden.** Dot brings the chosen schedule (morning, tea, both or all) to a new sheet of audience observations. Compare two plans on the same sheet. A true zero, an unobserved teatime and a lost note must look and sound different. Offer another plan and see it used next visit. No season wait or inference about seedlings.
   - **Birthday.** Ember remembers the offer, never how many guests or what was poured. At the interval lay out four places, then two late arrivals. Make a pair of drinks, use a supplied pair or leave the tray unfinished. Preserve the ordinary café plate.
3. **Ending.** Retain [248](248-a-town-of-our-own.md) and spec 120. After **any three distinct offers of four**, make Celebrate available. Only an explicit celebration opens the ending with Dot staying, Page 2 (the flood ledger) and the courier’s letter. Keep the film optional with readable fallback. The omitted chapter stays open, including the show. Broom repair, a season, an audience and correct answers are never conditions.

   Accept offers explicitly made in the chapter after Page 1. Free play before it gives no automatic credit. Preserve the two booleans and the garden plan already on proposed farms. Replacing a plan counts once. The fourth offer never resets an ending. Try all four triples, two offers plus a repeat, help, a skipped show and an unavailable film. Resume before and after Celebrate offline. Export a farm and restore it separately. Check that a different farm and the Library explorer stay untouched.
4. **Owner play.** The milestone is done when the owner has played Act II on one farm across at least two days and judged that it teaches.

**Build order.** First implement 627 §4’s minimal farm story layer and shared contribution rule for Act II. Keep offers explicit and separate from free play. Then reconcile 581 → 582 → 583 with current main. Preserve the current counter, resume controls and offline files. Regenerate the combined offline manifest. Prove one farm can offer all three, sleep and reload offline. Then prove the ticket return and the first show before scaling out the two other returns and the ending. Check all four chapter designs for development, even though a player can celebrate after three. The optional broom repair in #618 can use the party setting independently. Estimate the rest after the first playable return.

## 4. Homes for the five strands

Each strand below gets a place, a recurring character or toy, and one first encounter that a slice spec can pick up. Most homes reuse places that recent world slices already built for play. The acts come from each strand's families in [six-act-strands](../six-act-strands.md). Entry topics are pinned topics with no hard prerequisite.

**Crosswalk result.** Against the pinned [`dependencies.json`](../../curriculum/marble/dependencies.json), four of the five strands have no hard prerequisite outside themselves. Only S8 reaches out: to three S7 topics (How fossils form, Types of rocks, Preventing erosion), one S6 topic (Mass vs weight) and one S2 topic (Evolution vocabulary). None of those five is mapped today. So S4, H2, C1 and L2 can start at their own entry topics without waiting for any mathematics or English work. S8's fossil and rock line needs S7's rock and fossil topics first.

### S4 · Biomes and ocean connections

- **Home.** The whale over Willowbank ([656](656-a-whale-over-willowbank.md), [662](662-the-whales-hat.md)) and the coast it came from. The whale can carry a visitor to three far places in turn: open ocean, polar ice and rainforest canopy.
- **First encounter (S4-I).** The whale is homesick and asks where it lives. The child sorts pictured animals and what they need into the three places, then finds the one that fits two places. Demonstration: Dot sorts one animal aloud. Lasting mark: a postcard from that place on the farm wall. Different use: the same needs return in Dot's garden book (S3).
- **Entry topics** (9): What Is the Ocean? `mt_oAg79ju344`, What Ocean Animals Need `mt_m31_gPS8F1`, Whales & Dolphins Are Mammals `mt_mRCPP_Ab2W`, Ocean Food Chains `mt_l6OpmOKMuT`, What Is a Rainforest? `mt_FZ_ixwU1p1`, Where Are the Poles? `mt_4uPnLieBPN`, and three more.
- **Packs to fold first.** 143 Letters from the Coast, 152 Up Through the Canopy, 153 The Cold Shelf, 171 Down to the Deep, 227 Ice World and 229 Under the Canopy (PACK-RECON in spec 667).
- **Open question for investigation.** How far places stay honest in a cosy valley, without caricaturing the people who live there (S4-VI).

### S8 · Deep time, fossils, Earth and space

- **Home, deep time.** The island roost and the dragon egg ([649](649-a-hum-from-the-island.md)) and what the storm washed up ([652](652-what-washed-up.md)). Dragons are fiction and dinosaurs were real, which is S8-I's first contrast ("real vs fictional dinosaurs"). The storm-cut bank below the roost shows layers.
- **Home, sky.** Wick's night walks ([639](639-follow-the-moth.md)) and the shadow theatre ([646](646-wicks-shadow-theatre.md)). The lantern already moves a shadow, which is the start of sun position and day length.
- **First encounter (S8-I).** Something washed out of the bank. Is it a dragon bone? The child compares it with one of Ember's shed scales and with a picture of a real fossil, and decides what kind of trace it is. Demonstration: the miller shows how a leaf print forms in mud. Lasting mark: the find goes on a shelf in the Library, labelled by the child. Reaction later: after the S7 rock slice, the bank shows which layer it came from.
- **Entry topics** (9 roots): Dinosaurs Were Real `mt_dpM1l5IOk6`, Sun, Moon & Stars `mt_PiWZA8Z0ZJ`, Why seasons change `mt_K0mZxY2AM8`, Changing Scientific Knowledge `mt_0T0Zf0YG6k`, How Telescopes Work `mt_-SZU6cVB_-`, and four more.
- **Packs to fold first.** 141 The Sky-Watching Night, 142 Footprints by the Ford, 173 Stones that Remember, 172 Beyond the Planets, 177 Moons, Comets and Other Small Worlds and 233 Deep Time and Genes.
- **Prerequisite work first.** S7's How fossils form `mt_mwirOvigWD` and Types of rocks before any rock-layer or fossil-formation encounter.

### H2 · Historical worlds and encounters

- **Home.** Lucie's bookstall and the Paris archive ([628](628-lucies-bookstall.md), [654](654-one-for-the-cat.md), [655](655-two-at-their-windows.md)), whose glass already examines real photographs. The Ways of spec 120 give the frame: Bramble's grandmother marked old paths, and old paths lead to old places.
- **First encounter (H2-I).** A book at Lucie's stall has a picture of the Nile and a story about a god. Which parts are about real people's lives and which are a story they told? The child sorts picture cards of real objects (a reed boat, a loaf mould, a writing palette) from scenes of myth, and finds one card that could be both. Demonstration: Lucie sorts one card aloud. Lasting mark: the object card goes into the archive drawer. Different use: Act IV's "whose sources survive" (H2-IV) reopens the drawer.
- **Entry topics** (13 roots): Egypt, the Nile, and the Desert `mt_8UL1opbJEt`, Everyday Life in Ancient Egypt `mt_P0HBNfp46z`, Ancient Greece and Rome on the Map `mt_mMMXD4v9Sh`, Evidence for Greek and Roman Life `mt_N1744276Zu`, What Is a Castle? `mt_oN7fI4d_kU`, Village Life `mt_PThM5P7Umd`, and seven more.
- **Packs to fold first.** 134 The Nile Year, 135 Roads and Water, 136 Who Gets a Voice?, 137 Mills, Bridges and Pilgrims, 138 Keepers of Books, 156 Houses of Forever, 157 Myth, Ash and Empire and 158 Castles and Longships.
- **Rotation.** Adapt Jane's history rotation: two visits on one world at most, then switch place or subject, with the map matching the world. Fiction and history labelled, as spec 120 §11 requires.
- **Open question for investigation.** Historical worlds beyond Europe and the Mediterranean (H2-VI), which the pinned topics do not cover.

### C1 · Computing, algorithms and AI literacy

- **Home.** The clockwork window in the toy shop ([642](642-the-clockwork-window.md)). Bobbin already winds up **one step at a time** and does exactly what the key says, which is C1-I's literal step-by-step instructions.
- **First encounter (C1-I).** Bobbin has to take a parcel to Bear, and this time the child writes the steps first: a row of picture cards (forward, turn, pick up, give). Bobbin follows them exactly, including the funny mistake. The child finds the wrong step and fixes it. Demonstration: the shopkeeper lays out a two-step route. Lasting mark: the working card row stays pinned in the window. Different use: the same card row steers Léon's bell boat ([626](626-leons-bell-boat.md)) along a new route.
- **Existing work.** The Library already teaches literal instructions ([54](54-instructions-for-a-reader.md)), repeats ([71](71-repeat-delivery-block.md)) and one condition ([84](84-willow-sorting-desk.md)). The Clockwork Mill proposal ([123](123-clockwork-mill.md)) adds relative turns, named moves and debugging. The clockwork window is the world home for that sequence.
- **Entry topic.** At the pin, Computers in Everyday Life mt_XbGfVhfiUz is the hard prerequisite of Step-by-Step Instructions mt__p5n8z5soJ. Show a familiar device following one command before Bobbin follows a sequence. Contrast turning on the spot with moving ahead.
- **Pin and upstream.** The pin groups those instructions under Artificial Intelligence. The newer taxonomy groups them under Algorithms & Programming. Use the existing pinned ID, as in spec 626. Review wider programming coverage separately before any repin.

### L2 · Learning practices

- **Home.** Two places. The first show (§3) is L2's chapter: rehearsing, noticing what does not work and changing it is the act itself. Across the world, Mira's sketchbook becomes the place where the guide shows how she figured something out.
- **First encounter (L2-II, in the first show).** Before the show, Dot asks the child to plan the order and say why. After the rehearsal, Mira shows a page of her own sketchbook where she got something wrong and changed it. The child may add a drawing of what they changed.
- **Cross-world pattern.** Every encounter's demonstration (test 3) can end with the guide's "I checked it again" or "I asked Dot". That is L2-I (ask for help, check and try again) carried by the cast. Nothing measures it.
- **Entry topics** (4 roots): Asking for Help `mt_mvXufozy2s`, Checking Your Own Work `mt_8dstvf-KKb`, Persisting When It's Hard `mt_S4G6GLKr1-`, Spotting Patterns `mt_wvcFlwOrDl`.
- **Existing work.** Only the Games Table proposal ([121](121-games-table.md)) names L2 topics. L2 is the strand with least prior design, so it is brief I1's first question in spec 667.
- **Guard.** No grit score, persistence count or effort label (L2-VI). The sketchbook holds the guide's pages and the child's optional drawings. Drawings last only for the open rehearsal and are never saved or exported. Tell the player before drawing.

## 5. The other 21 strands and the 119 packs

The 21 strands with a proposed home and the unreconciled proposal packs need the same treatment: each claimed pack is scored against §2 and given a place, a character and a first encounter. That is a large reading job with a determinate output per pack. Spec 667 defines it as a task type (pack reconciliation) so that it can run in parallel across seats.

## 6. Rules every slice keeps

Spec 120 §11 and spec 627 §8 apply unchanged. Spec 49 §5.7's data boundary applies to the first show and the sketchbook drawings. Offline, single device, no accounts, no network calls for play, no names or ages. No gates, mastery locks, points, medals, streaks or timers.

## 7. Pre-spec checks

- **Owner audit.** Read 2026-12-13 from the owner's copies of the transfer audit and its strand ledger, kept outside the repo. Its strand counts agree with this spec's recheck for all five strands. Its topic ledger was not needed here and is an input to spec 667's TOPIC-TRIAGE.
- **Jane.** [`LESSONS.md` at `c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md), refreshed 2026-12-13. The latest change (`58b0436`) adds limited-time Market drops, which this project does not adopt. Studied only: teach, then guided practice, then a new case (§2 tests 3 and 4); the stuck ladder of hint, worked example and skip without loss (§2 test 3); research-led misconception choices (spec 667's check list); the history rotation (§4 H2); and the publisher that refuses a pack failing its rules (spec 667's acceptance checks). Bosses, medals, hearts, streaks and quest locks are not adopted.
- **Marble.** [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged since 2026-11-30. Of the 270 pinned topics in the five strands, 263 still exist upstream and every one of them has a research record there (S4 75, S8 66, H2 83, C1 21, L2 18). Nothing imported. Topic ids above are candidates, not coverage claims.
- **Hard-prerequisite crosswalk.** Run against the pinned `curriculum/marble/topics.json` and `dependencies.json` at `96a7933` (1,590 topics, 3,221 edges). Result in §4: only S8 has hard prerequisites outside its strand. Each first-encounter slice redoes the crosswalk for its own topics.
- **Strand families.** S4-I, S8-I, H2-I, C1-I, L2-I and L2-II for the five homes; E5-II and E4-II for the first show; the Act II drafts' own claims as listed in §3.
- **Reconciliation with specs 49 and 120.** Act II's four chapters, page 2, the courier's letter and the film come from spec 49 §4 and spec 120 §§5 to 7 without change. The Story Loft and Dot staying for the show are spec 627 §3's. The dragons and the roost follow spec 610 §§4 and 7. The fossil encounter keeps the dragons labelled as fiction.

## 8. Done when

- The owner accepts or amends the five tests (§2) and Act II as the milestone (§3).
- Independent review finds the Act II scoring and the crosswalk accurate against `main` and the drafts.
- No runtime, save or deployment file changes in this PR.
