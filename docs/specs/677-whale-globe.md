# 677 · Where does the whale live?

Fleet custody [#2006](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2006) · I1 encounter S4-E1 from the [five-strands synthesis](../../factory/out/investigate/I1-five-strands-synthesis.md) · Draft slice spec by Claude Opus, for independent Codex review. Game `d257ebc5` (after PR 651), Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Spec only: no build, save, content or art change in this PR.

## 1. The scene

The sky whale is a story whale. It swims in stars, it comes when a traveller casts the spell from [656](656-a-whale-over-willowbank.md), and it borrows hats ([662](662-the-whales-hat.md)). It has a question it keeps asking Dot: are there real whales, down there somewhere? Where do they live?

Dot keeps the post at the Lake ferry (`ferry`), on the landing where the player already hands over Nuria’s letters. In Act II, chapter 2 of [spec 120](120-keeper-of-the-ways.md), the town is learning to write things down so that next time it will know. Dot has a new thing on her post table: a globe, with a pin straight through it, and a small stack of picture cards. “The whale asked where real whales live. Help me find out?” (Ten words.)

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

1. **Opening.** At the ferry, a button beside Dot reads “Dot’s globe”. It appears from the first visit, with or without a letter, and opens a dialog. Closing returns focus to it.
2. **Turning the globe.** Drag sideways to spin it on its pin; drag up and down to tip it. Buttons do the same for keyboard and switch players: **Spin left**, **Spin right**, **Tip towards me**, **Tip away**, and **Show the whole globe** (resets the view). Arrow keys on the focused globe spin and tip. The pin stays drawn through the poles at every angle.
3. **Four pins.** Four flag pins stand on the globe: **Open ocean** (the middle of the Pacific), **Arctic sea ice**, **Antarctic ice** and **Rainforest canopy** (the Amazon). A pin is selectable only when it faces the player; a **Pins** list beside the globe names all four and turns the globe to any of them, so no player has to hunt by dragging.
4. **Six cards.** Each card is a credited picture of a real animal with one line of what it needs:
   - **Humpback whale**: comes up to breathe air; eats tiny animals in cold seas, has babies in warm seas.
   - **Polar bear**: needs sea ice to hunt from, in the far north.
   - **Emperor penguin**: needs ice to raise chicks on, in the far south.
   - **Leatherback turtle**: swims across open ocean and comes up to breathe air.
   - **Three-toed sloth**: needs tall, warm, wet forest with leaves to eat.
   - **Flying fish**: breathes water with gills, in warm open ocean.

   Choosing a card and then a pin (or the pin’s list entry) puts the card at that pin. A card can sit at more than one pin. **Take it off** removes it. Nothing stops a card going anywhere.
5. **Replies.** Each placement gets a short reply from the card’s own facts, by Dot or the whale. The reply never says “wrong”. It says what the card needs and whether this pin has it:
   - Polar bear at Antarctic ice: “There’s lots of ice here. But polar bears live in the far north. Penguins live down here.”
   - Sloth at Open ocean: the whale: “A sloth? Out here? Where would it hang?”
   - Humpback at Arctic sea ice, and then at Open ocean: Dot: “Both! It eats in cold seas and swims a long way to warm seas.” This is the card that fits two places.
6. **Pip’s two pratfalls.** Pip starts with the cards in his paws.
   - Pip puts the humpback with the flying fish and calls it a fish, because it swims. The whale peeks down and blows a spout of stars over his hat. “Do fish do that?” A small **Fish or whale?** card opens with two columns the player can fill from the card lines: breathes air / breathes water; feeds babies milk / lays eggs. The player may fill it or close it. It never scores.
   - Pip offers the whale a cup of water from the globe’s blue. He tastes it first. “Bleh! Salty!” Dot: “Sea water is salty. The lake is fresh water.” The ferry’s lake sits right there, and that is the contrast.
7. **Show me** opens Dot’s demonstration (§5). **Leave** closes the globe and drops placements, view and Pip’s columns.
8. **A postcard.** After any placement, **Pin a postcard on Dot’s wall** offers the four places as postcards. The player may choose one. It is an offer to Dot (§6), not an answer.

**Player action and program computation.** The player turns and tips the globe, chooses cards and pins, fills or ignores the fish-or-whale columns and picks a postcard. The program draws the globe at the player’s angle, shows the authored reply for each card and pin pair, and writes only the postcard. It keeps no answer key it reports against, no count of placements and no record of the columns.

## 5. Demonstration

**Show me** turns a spare small globe beside the main one, leaving the player’s globe, angle and cards untouched.

1. Dot holds up a **walrus** card (not in the player’s stack). “Needs: ice to rest on, in cold northern seas, and air to breathe.” She spins the spare globe until the pin’s top end faces her. “The far north, where the pin comes out.” She puts it at Arctic sea ice.
2. **Next.** She tips the spare globe upside down. “Still the north. The pin doesn’t move.”
3. **Next.** “I read what it needs, then I look for a place that has it. Sometimes I ask the whale.” She hands the spare globe back to its shelf.

**Back to my globe** works at every step and returns focus to Show me. No timer. A check compares the player’s placements and globe angle before and after.

## 6. Host and save boundary

**Recommended: one story code, written only when the player pins a postcard.**

- `story.globe`: one of `ocean`, `arctic`, `antarctic`, `canopy`. `readStory` keeps it only if it is one of these and otherwise drops it. It is not an Act II offer: `offers` and `canCelebrate` do not read it. Pinning another postcard replaces it. Card placements are never saved.
- **Lenient read.** A missing or unknown code is read as no postcard; the farm opens as usual. Export and restore carry it through `readStory`.
- **Host change.** `valley.mjs` gains the “Dot’s globe” button at the ferry and passes `round`, `farms.changed()` and the audio helpers to a new `attachGlobe` module, as other ferry and stop panels already receive them. The sky-whale spell is not changed; the whale in this panel is a small still or gently looping drawing that reuses `sky-whale.mjs`’s colours, not a second spell.

**Reaction.** With a postcard pinned, the ferry shows it on the post table behind Dot, and the globe opens with that pin lit and a new question from the whale about it: for `canopy`, “Does it rain there every day?”; for `arctic`, “Is the ice there all year?”; for `antarctic`, “Who lives on that ice?”; for `ocean`, “How deep does it go?”. Each question opens one extra card for that place (chosen at build, from the same source review). Without a postcard the globe opens as on a first visit.

**Fallback if review prefers no new field:** no postcard. Test 5 becomes “later”, carried by S4-E3’s return.

## 7. Presentation, access and offline

- **Keyboard and screen readers.** Tab order: the six cards, the Pins list, the globe (arrow keys), the spin and tip buttons, Show me, Fish or whale?, Postcard, Leave. A live region states the view after each turn (“The North Pole faces you.” / “You are looking at the Pacific Ocean.”), each placement and each reply. Every card’s picture has a text description and its need line.
- **Touch.** Controls at least 44 CSS pixels. On a 320 px phone the cards sit in a scrolling row under the globe.
- **Reduced motion.** The globe turns in steps with no easing. The whale’s spout is a still picture.
- **Silent.** No reply needs sound. A soft globe-creak and a spout under the world mute switch.
- **Offline.** New local files: a small land-outline file for the globe, six card pictures with credits (seven with the walrus), and `globe.json` (pins, cards, replies, postcards, whale questions). List them in the offline build and regenerate the worker (`node scripts/build-world-offline.mjs`). Report the added size in the build PR. Check an offline reopen with and without a postcard.
- **Leaving.** Closing the panel, leaving the stop, changing farm or reloading drops the globe’s angle, placements and Pip’s columns. Only a postcard survives.

## 8. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: the story whale keeps asking Dot where real whales live, and Dot wants to know before the next boat
2 handle: spin and tip the globe on its pin, find four pins, put real-animal cards where their needs are met; fill Pip's fish-or-whale columns if wanted
3 demonstration: Dot places a walrus on a spare globe, tips it upside down to show the north stays where the pin comes out. The player's globe, angle and cards stay as they were
4 different use: later, slice S4-E3 (Act III) turns the same globe to compare both ends of the world; Dot's garden book (635) asks what the sparrows need
5 lasts: mark story.globe (a postcard on Dot's wall) | reaction on the next visit the globe opens on that pin and the whale asks a new question with one new card
```

Test 4 is “later” for both uses. The teaching claim stays partial until a reviewer plays a linked return.

Candidates, checked against the pinned `curriculum/marble/dependencies.json`. **Complete chain**: every hard ancestor supported. **Missing earlier ancestor**: a gap two or more edges back. **Missing immediate prerequisite**: a direct hard edge without support.

| Candidate | Strand family | Direct hard prerequisites | Soft | Class | Status here |
| --- | --- | --- | --- | --- | --- |
| Whales & Dolphins Are Mammals `mt_mRCPP_Ab2W` | S4-I | none | Ocean Animal Variety `mt_ytUG3yjCYt` | Complete chain (root) | **Primary.** Pip’s fish mistake, the spout and the breathes-air / feeds-milk columns. The soft prerequisite is S4-E4’s. |
| What Ocean Animals Need `mt_m31_gPS8F1` | S4-I | none | What Is the Ocean? `mt_oAg79ju344` | Complete chain (root) | **Primary.** Every card is a need matched to a place. |
| What Is the Ocean? `mt_oAg79ju344` | S4-I | none | none | Complete chain (root) | **Touched.** Turning the globe shows far more sea than land, and Pip’s salty cup sets sea water against the fresh lake. The variety of ocean life is only hinted. |
| Where Are the Poles? `mt_4uPnLieBPN` | S4-I | none | none | Complete chain (root) | **Touched.** The poles are where the pin comes out, at any angle. No cause of cold is given (§3). |
| What Is a Rainforest? `mt_FZ_ixwU1p1` | S4-I | none | none | Complete chain (root) | **Touched.** One pin near the Equator line and one card. Hot and wet are stated; no more. |

All five are roots at the pin, so no chain has a missing ancestor. The two soft edges point inside S4. None of the five reaches outside S4.

**Spec 49 §5 encounter.** The teaching is Dot reading a card’s need and finding the place. The contrast is Pip’s fish and the polar bear at the wrong pole. Supported practice is the player’s own placements with Show me on hand. The new use is the humpback that fits two places, and on return a new card for the postcard’s place. The return is the postcard and the whale’s next question. Placement: Act II, chapter 2, at the ferry.

## 9. Sources and representation

Following I3 decisions 1, 8 and 10 and its source review:

- **Globe outline.** Candidate: Natural Earth 1:110m land polygons, which are in the public domain. Verify the licence and simplify to a small local file before the build. No borders.
- **Card pictures.** Real photographs or credited drawings, each with a source line on the card’s back. Prefer openly licensed museum, government science agency or encyclopaedia images. This spec names no specific record, because none was verified for rights. Codex verifies each before integration.
- **Card facts.** Each need line and each reply is logged in a new [source audit](../source-audits/) entry with a named source (a natural history museum, a polar research body or a government science agency) before child-facing copy is final. The humpback’s migration, the polar bear’s use of sea ice and the emperor penguin’s breeding on ice are the claims most worth a specialist check.
- **Fiction labelled.** The sky whale is a story whale every time it speaks. Its questions are the story’s; the cards and the globe are the evidence.

## 10. Checks (planned, synthetic farms only)

1. **Replies.** Every card at every pin has an authored reply, none containing “wrong” or a score word. The humpback’s reply names both its places.
2. **Globe model.** At any spin and tip, the pin’s top end is labelled North Pole and its other end South Pole. The Pins list reaches all four pins by keyboard from any starting angle.
3. **Show me.** Snapshot the player’s placements and angle; open Show me; leave at each step; compare. Focus returns to Show me.
4. **Two farms.** Farm A pins `canopy`; farm B pins nothing. Reload offline. A shows the postcard at the ferry, the lit pin and the canopy question with its new card; B shows the first-visit globe. Neither farm’s mail, egg trip, offers or `canCelebrate` changes. Export A and restore it; the postcard returns.
5. **Lenient read.** `story.globe` of an unknown string, a number or an object loads as no postcard, and the farm opens.
6. **Ferry unchanged.** Hand a letter to Dot with the globe open and closed; the egg trip and the sky-whale spell behave as today.
7. **Access.** Keyboard-only through every card and pin; screen-reader view announcements; reduced motion; muted; 320 px portrait and short landscape.
8. **Gate.** `git diff --check`, `node scripts/build-learning-atlas.mjs --check`, world Node checks, a new globe browser journey, the existing ferry and sky-whale journeys, and `node scripts/build-world-offline.mjs --check` after regenerating the worker.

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

**Open questions for review and the owner:**

1. **The whale premise.** I1 asked the owner to confirm it. This spec makes the sky whale a story whale that asks Dot questions and never carries the player. Is that the premise to keep?
2. **The wall.** The postcard sits on Dot’s post table at the ferry. Is the ferry the right home for the globe in later acts, as I4 recommends?
3. **Pictures.** Photographs or credited drawings for the cards? Photographs are better evidence; drawings are easier to clear and keep the valley’s look. Recommendation: photographs on the card, a drawing on the globe pin.

Playtest question: does a player turn the globe to look for the ice, or go straight to the Pins list?
