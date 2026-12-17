# 677 · Where does the whale live?

Fleet custody [#2006](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2006) · I1 encounter S4-E1 from the [five-strands synthesis](../../factory/out/investigate/I1-five-strands-synthesis.md) · Slice spec by Claude Opus. Codex review amendments against main `75dc528f` ([custody](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2108)). Original game pin `d257ebc5` (after PR 651), Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Spec only: no build, save, content or art change in this PR.

## 1. The scene

The sky whale is a story whale. It swims in stars, it comes when a traveller casts the spell from [656](656-a-whale-over-willowbank.md), and it borrows hats ([662](662-the-whales-hat.md)). It has a question it keeps asking Dot: are there real whales, down there somewhere? Where do they live?

Dot keeps the post at the Lake ferry (`ferry`), on the landing where the player already hands over Nuria’s letters. In Act II, chapter 2 of [spec 120](120-keeper-of-the-ways.md), the town is learning to write things down so that next time it will know. Dot has a new thing on her post table: a globe, with a pin straight through it, and a small stack of picture cards. “The whale asked where real whales live. Help me find out?”

The player turns the globe, finds four pins on it, and puts animal cards where they belong. Pip helps, and gets things wrong. The whale peeks down from the evening sky now and then and asks a question. It never lands, never carries anyone, and never takes the player anywhere. The world comes to the valley on a globe and some cards. The valley does not travel.

Nothing waits on this. The post, the ferry and the egg trip work as today. Hollis stays offstage until Act VI, and nothing here introduces Hollis.

## 2. Observed at the pin

- **Dot is at the ferry.** `dist/world/valley.mjs:184` draws Dot’s landmark beside the ferry stop. `mailStrip` (`:333-349`) offers “Hand to Dot” there when a letter is carried. The ferry stop text gives “Sail to the island…” when the egg is out (`:382`). There is no table, globe or panel at the ferry beyond those.
- **The whale is a spell, not a place.** `attachSkyWhale` in `dist/world/sky-whale.mjs` draws the whale over the traveller’s own view. Spec 662 keeps everything from it to one visit: no save, no task effect.
- **No globe or world map exists in the world.** I4 lists the globe as the one new prop its carrier needs and recommends trying it at `ferry` first ([I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md), “Spaces to defer”). Léon’s bell boat (`quay.mjs`) and the reed post (`reed-core.mjs`) supply no globe.
- **Story keys.** `readStory` in `first-page-core.mjs` drops unknown keys. Nothing named `globe` exists.
- **All five candidate topics are not yet mapped** in `curriculum/topic-coverage.csv`, and all five are roots in the pinned graph (§8).

So the globe is a **new prop on an existing stop**. This spec keeps it small enough to be one panel and reusable by S4-E3 (Act III, the two ends of the world) and later S4 encounters.

## 3. What the globe is, and is not

- **A simplified model.** A sphere with land and sea, drawn from public-domain coastline data at low detail. No country borders, no cities, no names except the four pin labels and “Equator” on a faint line. A note on the panel says “A globe is a small model of the Earth.”
- **A pin through the middle.** The globe spins on a visible pin. Where the pin comes out are the North and South Poles. The player can also tip the globe in their hands (§4 step 2), and the pin’s ends stay the poles whichever way is up. This follows the Marble caution that “top” on a map is a habit of drawing, not where the Earth keeps its cold.
- **No causes.** The panel says the poles are very cold and rainforests near the Equator are hot and wet. It does not explain why. A light-and-angle model belongs to a later S8 or S4 slice.
- **No people.** As [I3](../../factory/out/investigate/I3-far-places-synthesis.md) asks for S4-E1, the cards are animals and places only. The first people card waits for I3’s reviewed encounter C in Act III.

## 4. The extension (planned)

One optional panel opened from the ferry. It adds no room and no stop.

1. **Opening.** At the ferry, a button beside Dot reads “Dot’s globe”. It appears from the first visit, with or without a letter, and opens a modal dialog. Closing returns focus to it. A carried letter never hides or replaces it, and the globe never hides the mail strip.
2. **Turning the globe.** Drag sideways to spin it on its pin; drag up and down to tip it. Buttons do the same for keyboard and switch players: **Spin left**, **Spin right**, **Tip towards me**, **Tip away**, and **Show the whole globe** (resets the view). Arrow keys on the focused globe spin and tip. Spinning turns the globe around the pin, so the pin’s ends stay put; only tipping moves where the pin points. The pin stays drawn through the poles at every angle.
3. **Four pins.** Four flag pins stand on the globe: **Open ocean** (the warm, tropical middle of the Pacific, by Hawaii), **Northern seas and ice edge** (from the Canadian Atlantic up to Arctic sea ice), **Antarctic ice** (including the sea beside it) and **Rainforest canopy** (the Amazon). A pin is selectable only when it faces the player; a **Pins** list beside the globe names all four and turns the globe to any of them, so no player has to hunt by dragging. Each flag stands for a region. Show its extent in the Pins list and when focused. The northern flag covers two distinct habitats. A leatherback feeds off Atlantic Canada in summer. Farther north, a polar bear hunts from sea ice. Never put the turtle on that ice or claim it swims at the Arctic ice edge. The saved code `arctic` identifies this whole northern postcard.
4. **Six cards.** Each card is a credited photograph of a real animal with one line of what it needs. The humpback and the flying fish also carry one line on how their babies start, because Pip’s **Fish or whale?** card (step 6) asks for it. That line is printed on the card face and included in the card’s accessible text, so a player who reads only the cards, by eye or by screen reader, can fill both rows:
   - **Humpback whale**: comes up to breathe air; eats tiny animals in cold seas, far north and far south, and has babies in warm seas. *Babies:* a mother humpback feeds her calf milk.
   - **Polar bear**: needs sea ice to hunt seals from, in the far north.
   - **Emperor penguin**: needs ice to raise chicks on, in the far south.
   - **Leatherback turtle**: breathes air and crosses warm oceans. In summer it follows jellyfish north to Canada’s cool waters. It stays away from Antarctic ice.
   - **Three-toed sloth**: needs tall, warm, wet forest with leaves to eat.
   - **Flying fish**: breathes water with gills, in warm open ocean. *Babies:* flying fish lay eggs in the sea.

   The flying fish card names the species shown in the chosen photograph once its record is verified (§9), and its egg line is stated for flying fish only, never for “fish” in general. Choosing a card and then a pin (or the pin’s list entry) puts the card at that pin. A card can sit at more than one pin. A second tap on the same pair repeats the reply without adding a duplicate. **Take it off** removes only the selected card at that pin. Nothing stops a card going anywhere.
5. **Replies.** Each placement gets a short reply: Dot speaks from the card’s own facts, or the whale asks a question. The whale only asks; it never states a fact about where an animal lives. The reply never says “wrong”. It says what the card needs and whether this pin has it. A card fits wherever its animal really lives or feeds for part of the year, so seasonal and overlapping ranges get a yes, and Dot names the season or the difference (in the sea, not on the ice). All 24 card-and-pin replies are fixed in §4a. The humpback fits three places, the leatherback two.
6. **Pip’s two pratfalls.** Pip starts with the cards in his paws.
   - Pip puts the humpback with the flying fish and calls it a fish, because it swims. The whale peeks down and blows a spout of stars over his hat. “Do fish do that?” A small **Fish or whale?** card opens with two columns (humpback, flying fish) and two rows the player can fill from the two cards’ printed lines alone: breathes air / breathes water; feeds babies milk / lays eggs. Dot explains the second row: “Look at the babies line. A whale mother feeds her calf milk, like a cow or a cat or you. Animals that feed their babies milk are mammals. Most fish lay eggs, and this flying fish does.” The player may fill it or close it. It never scores.
   - Pip offers the whale a cup of water from the globe’s blue. He tastes it first. “Bleh! Salty!” Dot: “Sea water is salty. The lake is fresh water.” The ferry’s lake sits right there, and that is the contrast.
7. **Show me** opens Dot’s demonstration (§5). **Leave** closes the globe and drops placements, view and Pip’s columns.
8. **A postcard.** After any placement, **Pin a postcard on Dot’s wall** offers the four places as postcards. The player may choose one. It is an offer to Dot (§6), not an answer.

**Player action and program computation.** The player turns and tips the globe, chooses cards and pins, fills or ignores the fish-or-whale columns and picks a postcard. The program draws the globe at the player’s angle, shows the authored reply for each card and pin pair, and writes only the postcard. It keeps no answer key it reports against, no count of placements and no record of the columns.

### 4a. All 24 replies

Every card at every pin, in the order the build writes them into `globe.json`. **Fits** means the animal really lives or feeds there for at least part of the year. Wording may be line-edited; the fit and the fact may not change without a new fact check (§9).

| Card | Open ocean | Northern seas and ice edge | Antarctic ice | Rainforest canopy |
| --- | --- | --- | --- | --- |
| Humpback whale | **Fits.** Dot: “Yes. In winter, some humpbacks swim to the warm shallows near Hawaii to have their babies.” | **Fits.** Dot: “Yes, in summer. It eats in the cold water up north, not on the ice.” | **Fits.** Dot: “Yes, in the southern summer. Humpbacks eat in the cold sea around Antarctica, beside the ice, not on it.” | Whale: “A whale in the trees? Where would it swim?” |
| Polar bear | Dot: “Polar bears swim well, but they need sea ice to hunt from. There’s no ice out here.” | **Fits.** Dot: “Yes, out on the ice. It waits on the sea ice to catch seals.” | Dot: “There’s lots of ice here. But polar bears live only in the far north. Emperor penguins live down here.” | Whale: “Where would a polar bear find sea ice in those trees?” |
| Emperor penguin | Dot: “Emperor penguins swim in the cold sea right by the southern ice. This water is warm and far from any ice.” | Dot: “Lots of ice here, but no emperor penguins. They live only in the far south.” | **Fits.** Dot: “Yes. Emperor penguins raise their chicks on the ice, in the middle of winter.” | Whale: “Where would an emperor penguin find ice for its chick up there?” |
| Leatherback turtle | **Fits.** Dot: “Yes. Leatherbacks swim right across this warm ocean.” | **Fits.** Dot: “Yes, in the sea. In summer leatherbacks eat jellyfish off Canada’s east coast, well south of the ice.” | Dot: “Leatherbacks swim into cool southern water, but not this far. Antarctic ice is too cold for them.” | Whale: “Where would a turtle swim up there?” |
| Three-toed sloth | Whale: “A sloth? Out here? Where would it hang?” | Whale: “Are there any trees on the ice?” | Whale: “Are there leaves to eat on the ice?” | **Fits.** Dot: “Yes. Sloths hang in the warm, wet treetops and eat the leaves.” |
| Flying fish | **Fits.** Dot: “Yes. This flying fish lives in warm water like the sea around Hawaii.” | Dot: “Our flying fish lives in warm water. Try the warm Pacific.” | Dot: “Our flying fish needs warmer water than this.” | Whale: “Can a fish fly that far from the sea?” |

The leatherback’s visible and accessible clue distinguishes Canada’s summer feeding waters from Antarctic ice before any reply is revealed. The emperor penguin replies name emperor penguins, never penguins in general, because a few penguins live near the Equator. The whale questions on non-fitting pins have only one plain answer from the card (no, it can’t live there). They never hint that the card fits.

## 5. Demonstration

**Show me** turns a spare small globe beside the main one, leaving the player’s globe, angle and cards untouched.

1. Dot holds up a **walrus** card (not in the player’s stack). “Needs: ice to rest on, in cold northern seas, and air to breathe.” She tips the spare globe until the pin’s north end points at her. (Spinning only turns the globe around the pin and cannot point the pin at her.) “The far north, where the pin comes out.” She puts it at Northern seas and ice edge.
2. **Next.** She tips the spare globe upside down, so the north end of the pin is now at the bottom, below the south end. “Still the north, down here now. The north is wherever this end of the pin goes.”
3. **Next.** “I read what it needs, then I look on the globe for a place that has it. What does your card say?” She hands the spare globe back to its shelf.

**Back to my globe** works at every step and returns focus to Show me. No timer. A check compares the player’s placements and globe angle before and after.

## 6. Host and save boundary

**Mail boundary.** The globe dialog opens over the `valley` dialog, which holds the mail strip and its “Hand to Dot” button (`dist/world/index.html:319-322`). The valley dialog is itself opened with `showModal()` (`valley.mjs:736`). While the globe dialog is open, that parent mail button is therefore inert and cannot be pressed. The globe does not move, hide or rewire it. A letter can be handed to Dot before the globe opens and after it closes, exactly as today.

**One story code, written only when the player pins a postcard.**

- `story.globe`: one of `ocean`, `arctic`, `antarctic`, `canopy`. `readStory` keeps it only if it is one of these and otherwise drops it. It is not an Act II offer: `offers` and `canCelebrate` do not read it. Pinning another postcard replaces it. Card placements are never saved.
- **Write.** Pinning a postcard writes `round.story = {...round.story, globe}; farms.changed();` and nothing else. Other story keys are kept as they are.
- **Lenient read.** A missing or unknown code is read as no postcard; the farm opens as usual. Export and restore carry it through `readStory`. An invalid code is read as absent, not erased: `applyRound` (`farm-data.mjs:54`) merges the round’s story over the saved one, so a local key `readStory` dropped may stay in the local save until a postcard is pinned. Nothing here promises to clear it.
- **Arrival and restore.** Treat the postcard like Pip’s bow. Add `globe` to `ELIGIBLE_ONLY_KEYS` in `story-layer-core.mjs`. The arrival chooser reads raw keys, so even a malformed postcard alone must leave it available. Preserve all other blockers. Include a valid postcard in `farm-data.mjs`’s `formatProgressPreview` (“a postcard for Dot”), even when it is the only keepsake.
- **Host change.** `valley.mjs` gains the “Dot’s globe” button at the ferry and passes `round`, `farms.changed()`, `farms.temporary` and the audio helpers to a new `attachGlobe` module, as other ferry and stop panels already receive them. The sky-whale spell is not changed; the whale in this panel is a small still or gently looping drawing that reuses `sky-whale.mjs`’s colours, not a second spell.
- **Temporary visit.** On a temporary farm (`farms.temporary`, `farm-panel.mjs:381-382`) `changed()` saves nothing. The postcard stays on Dot’s table for the current visit only. The panel makes no promise that it will be there after a reload unless the farm is kept or exported.

**Reaction.** With a postcard pinned, the ferry shows it on the post table behind Dot, and the globe opens with that pin lit and a new question from the whale about it: for `canopy`, “Does it rain there every day?”; for `arctic`, “Is the ice there all year?”; for `antarctic`, “Who lives on that ice?”; for `ocean`, “How deep does it go?”. Each question opens a read-only evidence card answering it (chosen at build, from the same source review). It does not join the six placeable cards. Replacing a postcard changes the lit pin, question and evidence together next time. Without a postcard the globe opens as on a first visit.

## 7. Presentation, access and offline

- **Keyboard and screen readers.** Tab order: the six cards, the Pins list, the globe (arrow keys), the spin and tip buttons, Show me, Fish or whale?, Postcard, Leave. A live region states the view after each turn (“The North Pole faces you.” / “You are looking at the Pacific Ocean.”), each placement and each reply. Every card’s picture has a text description and its need line.
- **Touch.** Controls at least 44 CSS pixels. On a 320 px phone the cards sit in a scrolling row under the globe.
- **Reduced motion.** The globe turns in steps with no easing. The whale’s spout is a still picture.
- **Silent.** No reply needs sound. A soft globe-creak and a spout under the world mute switch.
- **Offline.** New local files: a small land-outline file for the globe, card photographs with credits (the six cards, the walrus and the four return cards from §6: eleven photographs, or fewer only if a return card reuses one of the others, and the build PR states the count), and `globe.json` (pins, cards, replies, postcards, whale questions). List them in the offline build and regenerate the worker (`node scripts/build-world-offline.mjs`). Report the added size in the build PR. Check an offline reopen with and without a postcard.
- **Leaving.** Closing the panel, leaving the stop, changing farm or reloading drops the globe’s angle, placements and Pip’s columns. Only a postcard survives, and on a temporary farm only until reload (§6).

## 8. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: the story whale keeps asking Dot where real whales live, and Dot wants to know before the next boat
2 handle: spin and tip the globe on its pin, find four pins, put real-animal cards where their needs are met; fill Pip's fish-or-whale columns if wanted
3 demonstration: Dot places a walrus on a spare globe, tips it upside down to show the north stays where the pin comes out. The player's globe, angle and cards stay as they were
4 different use: later, S4-E3 compares sea ice and land ice with Bramble’s polar cards in the woods (spec 688), and S4-E6 returns to the ferry globe for migration; Dot's garden book (635) asks what the sparrows need
5 lasts: mark story.globe (a postcard on Dot's wall) | reaction on the next visit the globe opens on that pin and the whale asks a new question with one new card
```

Test 4 is “later” for these uses. The teaching claim stays partial until a reviewer plays a linked return.

Candidates, checked against the pinned `curriculum/marble/dependencies.json`. **Complete chain**: every hard ancestor supported. **Missing earlier ancestor**: a gap two or more edges back. **Missing immediate prerequisite**: a direct hard edge without support.

| Candidate | Strand family | Direct hard prerequisites | Soft | Class | Status here |
| --- | --- | --- | --- | --- | --- |
| Whales & Dolphins Are Mammals `mt_mRCPP_Ab2W` | S4-I | none | Ocean Animal Variety `mt_ytUG3yjCYt` | Complete chain (root) | **Primary.** Pip’s fish mistake, the spout and the breathes-air / feeds-milk columns. The soft prerequisite is S4-E4’s. |
| What Ocean Animals Need `mt_m31_gPS8F1` | S4-I | none | What Is the Ocean? `mt_oAg79ju344` | Complete chain (root) | **Primary.** Every card is a need matched to a place. |
| What Is the Ocean? `mt_oAg79ju344` | S4-I | none | none | Complete chain (root) | **Touched.** Turning the globe shows far more sea than land, and Pip’s salty cup sets sea water against the fresh lake. The variety of ocean life is only hinted. |
| Where Are the Poles? `mt_4uPnLieBPN` | S4-I | none | none | Complete chain (root) | **Touched.** The poles are where the pin comes out, at any angle. No cause of cold is given (§3). |
| What Is a Rainforest? `mt_FZ_ixwU1p1` | S4-I | none | none | Complete chain (root) | **Touched.** One pin near the Equator line and one card. Hot and wet are stated; no more. |

All five are roots at the pin, so no chain has a missing ancestor. The two soft edges point inside S4. None of the five reaches outside S4.

**Spec 49 §5 encounter.** The teaching is Dot reading a card’s need and finding the place. The contrast is Pip’s fish and the polar bear at the wrong pole. Supported practice is the player’s own placements with Show me on hand. The new use is the humpback that fits three places (both cold seas, in their summers, and the warm open ocean), and on return a new card for the postcard’s place. The return is the postcard and the whale’s next question. Placement: Act II, chapter 2, at the ferry.

## 9. Sources and representation

Following I3 decisions 1, 8 and 10 and its source review:

- **Globe outline.** Candidate: Natural Earth 1:110m land polygons, which are in the public domain. Verify the licence and simplify to a small local file before the build. No borders.
- **Photographs on cards, drawings on pins.** Every evidence card (the six, the walrus and any extra return card from §6) uses a real photograph with a source line on the card’s back. The flag pins on the globe and the small markers placed there are drawings in the valley’s style. Candidate photographs, all to be checked before integration:
  - Public domain (US Fish and Wildlife Service): humpback whale <https://www.fws.gov/media/humpback-whale-1>, polar bear <https://www.fws.gov/media/polar-bearjpg>, emperor penguin <https://www.fws.gov/media/emperor-penguin>, leatherback turtle <https://www.fws.gov/media/leatherback-sea-turtle>, walrus <https://www.fws.gov/media/walrus>.
  - Attribution or licence terms to verify: flying fish <https://commons.wikimedia.org/wiki/File:Flying_Fish_%287609403272%29.jpg> (check the required attribution, and identify the species shown so the card’s name and egg line match it); three-toed sloth <https://commons.wikimedia.org/wiki/File:Brown-throated_three-toed_sloth_male.jpg> (check the share-alike terms and whether they suit a cropped card picture).
  - Before integration, Codex verifies each record’s licence and credit line, the actual crop used, and the same for every extra return card. A candidate that fails is replaced by another verified photograph, not by a drawing.
- **Card facts.** Each need line and every one of the 24 replies in §4a is logged in a new [source audit](../source-audits/) entry with a named source (a natural history museum, a polar research body or a government science agency) before child-facing copy is final. The audit reads the whole grid, not the examples. For each cell it records the source, the season where one applies, and whether the animal overlaps the pin’s place (distinguish the leatherback’s Canadian feeding waters from the polar bear’s hunting ice and from the humpback’s southern feeding waters). Starting sources: humpbacks feeding in Antarctic waters each summer ([Australian Antarctic Program](https://www.antarctica.gov.au/about-antarctica/animals/whales/humpback-whale/)) and leatherbacks foraging in cold northern water such as off Nova Scotia ([NOAA Fisheries](https://www.fisheries.noaa.gov/species/leatherback-turtle)). The polar bear’s use of sea ice, the emperor penguin’s winter breeding on ice, the flying fish’s warm-water range and the sloth’s range also need a named source. Use [Fisheries and Oceans Canada](https://www.dfo-mpo.gc.ca/species-especes/publications/mammals-mammiferes/leatherbackturtle-tortueluth/endangered-disparition-eng.html) for summer feeding off Canada and [NOAA](https://www.fisheries.noaa.gov/species/humpback-whale) for the Hawaiian shallows. Verify the pictured flying fish species actually occurs in the warm Hawaiian region. If the evidence contradicts a fit, hold that cell for review and correct the table and test together before release. A wording change cannot rescue a false fit. The first pass is [677-whale-globe-replies](../source-audits/677-whale-globe-replies.md). It sources all 24 cells and the card lines and marks three cells uncertain. None of the three changes a fit.
- **Fiction labelled.** The sky whale is a story whale every time it speaks. Its questions are the story’s; the cards and the globe are the evidence.

## 10. Checks (planned, synthetic farms only)

1. **Replies.** `globe.json` holds exactly the 24 card-and-pin replies of §4a, and each fit matches the table: humpback fits ocean, arctic and antarctic; leatherback fits ocean and arctic; polar bear arctic; emperor penguin antarctic; sloth canopy; flying fish ocean. No reply contains “wrong” or a score word, and no whale line states where an animal lives. Each fitting reply for a seasonal place names its season. Every cell has a logged source in the source audit (§9) before the build PR is marked ready.
2. **Globe model.** The pin’s north end is labelled North Pole and its south end South Pole at every spin and tip, including when the globe is tipped past upside down and the north end sits below the south end. Spinning alone never changes where the pin’s ends point; only tipping does. The Pins list reaches all four pins by keyboard from any starting angle. Drag on both axes, reject a direct tap on a rear pin, then bring it into view. Put a humpback at all three fitting pins. Check each displayed reply. Remove it at Antarctica and confirm the other two remain. Repeat by keyboard.
3. **Show me.** Snapshot the player’s placements and angle; open Show me; leave at each step; compare. Focus returns to Show me. At step 1 the spare globe’s north end points at Dot through a tip, not a spin. At step 2 the north end is below the south end and is still labelled North Pole.
4. **Evidence is enough.** Using only the text shown on the humpback and flying fish cards (their visible lines and their accessible text, with no reply or Dot line open), a reviewer fills both rows of **Fish or whale?**: breathes air / breathes water, and feeds babies milk / lays eggs. No card line says “fish” lay eggs in general. Before showing replies, check that both forms of the leatherback clue let a reader distinguish the two cold regions.
5. **Two farms.** For each code in `ocean`, `arctic`, `antarctic`, `canopy`: farm A pins it; farm B pins nothing. Reload offline. A shows the postcard at the ferry, that lit pin and that place’s question with its new card, its photograph loaded from the offline worker; B shows the first-visit globe. Neither farm’s mail, egg trip, offers or `canCelebrate` changes, and A’s other story keys are unchanged. Export A and restore it; the postcard returns. Also close and reopen without reloading, then switch farms. The angle, placements and columns reset. Replace A’s postcard and check its question, lit pin and evidence travel together.
6. **Temporary visit.** On a temporary farm, pin a postcard: it shows on Dot’s table and in the globe for the rest of the visit, and no copy promises it after a reload. Reload without keeping or exporting: the first-visit globe returns.
7. **Lenient read.** `story.globe` of an unknown string, a number or an object loads as no postcard, and the farm opens. Extend the free-play cases in `test/world-story-layer-checks.mjs`. Before and after reload, each valid or malformed postcard alone keeps the arrival choice open. A parcel still blocks it. A valid postcard alone appears in the restore preview and survives joining with the letter, export and restore.
8. **Ferry and mail unchanged.** With no letter carried, “Dot’s globe” is present and opens. With a letter carried: hand it to Dot before opening the globe; then, with a fresh letter, open the globe, confirm the parent “Hand to Dot” button is inert while the globe dialog is open, close the globe, and hand the letter over. Both deliveries behave as today. The egg trip and the sky-whale spell behave as today.
9. **Access.** Keyboard-only through every card and pin; screen-reader view announcements, including both cards’ babies lines; reduced motion; muted; 320 px portrait and short landscape.
10. **Gate.** `git diff --check`, `node scripts/build-learning-atlas.mjs --check`, world Node checks, a new globe browser journey, the existing ferry and sky-whale journeys, and `node scripts/build-world-offline.mjs --check` after regenerating the worker.

## 11. Research, pins and open questions

Refreshed 2026-12-15. Jane [`LESSONS.md` at `58b0436`](https://github.com/kentlangley/Jane/blob/58b0436a1a3ce9564f97bf97a5a795d7c4a99253/LESSONS.md), studied only: a worked example on a different case that leaves the learner’s work in place (§5). Market drops not adopted. Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), studied and paraphrased:

- **Whales & Dolphins Are Mammals.** Start from the surprise that a swimming animal is not a fish, and give a short list of features to check (breathing air, feeding young on milk) set against a real fish. The spout and the columns do that.
- **What Ocean Animals Need.** Needs are the same kinds as on land, met in different ways, and different parts of the sea suit different animals. Each card states one need and one place.
- **What Is the Ocean?** Let a globe show that blue covers most of it, and set salty sea against fresh water. The salty cup by the fresh lake does that.
- **Where Are the Poles?** Show the spin axis on a model and keep the poles at its ends while the model turns; avoid “top of the map” and distance-from-the-middle as explanations. Hence the pin, the tip control and no cause.
- **What Is a Rainforest?** Hot, wet, near the Equator, with lots of life. One pin and one card here; the canopy encounter S4-E2 is later.

No upstream prose, code or data is incorporated. **Reused:** Dot at the ferry, the sky whale’s look, the ferry stop’s panel pattern. **New:** the globe prop, its cards and one story code. **Studied:** specs 656 and 662, the I1, I3 and I4 syntheses and the [lesson brief](../../factory/lesson-brief.md).

Changed from the I1 draft: four pins instead of three, so the two poles are separate and the polar-bear-and-penguin mix-up has somewhere to happen. The whale asks; it is not homesick and never travels. The postcard is the player’s choice of place, not an answer.

**Out of scope.** No new room or stop, no travel, no people cards, no cause of seasons or cold, no saved placements, timer, medal, gate or mastery label. No change to the sky-whale spell, the post or the ferry crossing.

**Build decisions for this slice:**

1. **The whale premise.** Keep the sky whale as a fictional visitor who asks questions. It never carries the player.
2. **The wall.** Keep Dot’s postcard and globe at the ferry. Later encounters may reuse the cards elsewhere as described in spec 688.
3. **Pictures.** Settled in §9: photographs on the evidence cards, drawings on the globe pins. Open only until each candidate’s licence, credit and crop is verified.

Playtest question: does a player turn the globe to look for the ice, or go straight to the Pins list?
