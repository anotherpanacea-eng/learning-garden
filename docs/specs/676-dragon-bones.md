# 676 · Dragon bones at the market

Fleet custody [#2005](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2005) · I1 encounter S8-E1 from the [five-strands synthesis](../../factory/out/investigate/I1-five-strands-synthesis.md) · Draft slice spec by Claude Opus, for independent Codex review. Game `e7fa3c53` (after PR 657), Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Spec only: no build, save, content or art change in this PR.

## 1. The scene

Market week, Act II of [spec 120](120-keeper-of-the-ways.md), the chapter of the weekly market ([633](633-the-orchard-stall.md)). At Willowbank (`cafe`), open the market and choose **Bramble’s ribbon**. Beside the ribbons Bramble has set out a little curiosity tray. Its hand-painted sign reads “Dragon bones, 2¢. From the time when dragons and people lived together!”

On the tray: a pale stone that the storm washed out of the bank at the Old marsh (`marsh`), which Bramble is sure is a dragon’s tooth; one of Ember’s shed scales, which Ember would like back, thank you; and, borrowed from the Library, a museum photograph of a real fossil tooth with a museum card tied to it. The photograph shows a cast or the original, whichever the verified Smithsonian picture shows (§8).

Ember is offended. Dragons do not leave bones lying about, and anyway Ember is in a story. Bramble wants to know what to put on the sign. The player can look closely with Lucie’s brass glass, which Bramble has borrowed too, and help her sort out what is real, what is story, and what nobody can tell just by looking.

Nothing else waits on this. Buying the ribbon works exactly as today, and the player can leave at any moment.

## 2. What this model can and cannot show

Stated before any design, as I4 asks for S8 work.

**The glass can show** only what is in the picture under it: shape, edge, surface and any marks. [`glass.mjs`](../../dist/world/glass.mjs) magnifies a fixed local image about 2.6 times and adds no detail. A ridge visible under the glass is a ridge in the photograph.

**The glass cannot** tell the age of anything, test whether something has turned to stone, tell a tooth from a tooth-shaped pebble when the picture does not show the difference, name a species, or show the rock layer something came from. Those claims come from **sources**: the museum card on the cast, the Library’s book and, in a later slice, the bank itself.

**The tooth is a photograph, and the card says only what the record confirms.** The tray holds one verified Smithsonian photograph of a real fossil tooth, which may show a cast or the original (§8). The card says which it shows, and states only facts confirmed in the verified object record or a named source: what animal, roughly when it lived, who looks after it, and where it was found only if the record says. The player handles the picture and the card, never the object. “The tooth copy” is this spec’s working name; if the verified photograph shows the original, the label becomes “the museum tooth” and every “copy” line changes to match (§8).

**The ribbon timeline is not to scale.** Bramble’s ribbon (§4 step 5) shows order and a very large gap, using fold marks to say “much, much longer than this”. It does not show millions of years at any constant length, and it says so.

**The marsh find stays Willowbank fiction.** A stone from a fictional bank in a fictional valley must never stand in for a real fossil site ([I3](../../factory/out/investigate/I3-far-places-synthesis.md) decision 1). Under the glass, beside the cast, the player can see that it does not look like the cast (§4). That is all looking can show: nobody in the scene says what the stone is. Bramble keeps it as “a lovely stone for now”. The fiction does not claim a real find.

**No new room.** Everything happens inside the existing market dialog at Bramble’s stall, with the existing glass. Layers and relative age need ordered strata, which no current toy models (I4: a length check cannot model layers). That is S8-E4’s job, later.

## 3. Observed at the pin

- **The stall exists.** `dist/world/content/orchard.json` holds three stalls: `apples` 7¢, `spoon` 4¢ and `ribbon` 5¢ (“Bramble’s ribbon”, with `ask`, `alt`, `trade`, `many` and `tale`). `dist/world/orchard.mjs:159-201` chooses a stall and opens the dialog. Sharing a market idea sets `story.market` (`:151`).
- **The glass exists twice.** `attachGlass(frame, photo, onMove, onChoose)` in `dist/world/glass.mjs` is used by Lucie’s bookstall (`bookstall.mjs`) and the window scene (`windows.mjs`). It takes an `<img>`, supports pointer, touch and arrow keys, and chooses on release or Enter.
- **Bounded glass is proposed, not merged.** PR 655 (spec 672, Nile cards) adds an optional region and sample cap to `attachGlass`. It is open at `1a866afb`. This spec works with today’s unbounded glass and names where the bounded mode would help (§4 step 3).
- **Ember and Bramble are drawn in code or the atlas.** Ember is code-drawn, the mint pocket dragon in `birthday-scene.mjs`. The atlas (`dist/world/art/willowbank.json`) has `bramble`, `marsh`, `shell` and `egg` stamps among others. No fossil image exists in the game.
- **The Library has fossil material.** Types of Fossils `mt_1VSFoM44JU` carries an explanation reference to `#living/fossils` (`fossil-close-ui.mjs`) in `curriculum/topic-coverage.csv`. The four candidates here are all `not yet mapped`.
- **Story keys.** `readStory` in `first-page-core.mjs` drops unknown keys. `story.parcel` and `story.market` are taken.
- **The marsh stop text is in the valley, not the orchard.** `orchard.mjs` has no marsh or water code. `dist/world/valley.mjs:386-388` returns the Old marsh stop text: “Morning … · Later …” when `round.marsh` holds the player’s water reading, otherwise `stop.story` from `dist/world/content/valley.json` (“Look for the waterline in the reeds.”).

## 4. The extension (planned)

One optional strip inside Bramble’s ribbon stall. It adds no room, stall or chapter.

1. **Opening.** Under the ribbon task, a button reads “Bramble’s curiosity tray”. It is there from the first visit. Opening it shows the tray and the sign, with Bramble’s line: “Is it a dragon bone? Have a close look.” (Eight words.)
2. **Three things, one glass.** The tray has three picture buttons: **the stone from the marsh**, **Ember’s scale** and **the tooth copy**. Choosing one puts its picture in the frame under the glass. The player moves the glass by touch, pointer or arrow keys exactly as at Lucie’s desk.
   - The **scale** is drawn from the mint colours of Ember in `birthday-scene.mjs` into a local image at open time. It shimmers, overlaps like a fish scale and has a tiny scorch mark.
   - The **stone** is drawn in code too: smooth, rounded, pale, with water-worn pits, no edge ridges and no root.
   - The **tooth copy** is one credited photograph of a real theropod tooth or a museum cast of one (§8). Under the glass the player can find whatever the chosen crop actually shows, such as a saw-edged rim. No look promises a root or any other part the photograph does not show.
3. **Named looks.** Beside each picture, two or three named buttons (for example “the edge”, “the tip”) aim the glass at authored points, so keyboard and screen-reader players get the same looks. Each look comes with a one-line description of what is visible there, written from the picture. The tooth copy’s looks are named only after the photograph is chosen (§8), from features visible in that crop. If PR 655 lands, the tooth copy uses its bounded mode so the lens stays on the cast and off the museum card text.
4. **Stamps.** Each thing can be stamped **Real animal**, **Story** or **Can’t tell by looking**. The player may stamp in any order, change a stamp, or stamp nothing. Each stamp gets a reply from the person who knows that thing. The reply says what the evidence shows. It never says “wrong”.
   - Scale, *Story*: Ember: “Thank you. I am in a story, and so is my scale.”
   - Scale, *Real animal*: Ember: “I’m real in Willowbank. But you won’t find dragon scales in a museum anywhere. Dragons are story.”
   - Scale, *Can’t tell*: Ember: “You can tell. I’m right here. I’m a story dragon.”
   - Tooth copy, *Real animal*: the librarian reads the card: what animal, whether the picture shows a copy or the original, and what the verified record says about who looks after it and where it was found.
   - Tooth copy, *Story*: the librarian: “This one has a card. Someone dug up the real tooth, and it’s kept in a museum. Read it with me?”
   - Tooth copy, *Can’t tell*: the librarian: “Looking alone, fair enough. But the card tells us where it came from. Shall we read it?”
   - Stone, *Can’t tell*: Bramble: “Hmm. Let’s put it beside the tooth copy.” This opens the side-by-side (step 6).
   - Stone, *Real animal* or *Story*: Bramble: “Is it a tooth at all? Let’s put it beside the tooth copy.” Also opens the side-by-side.

   The stone is the case where withholding judgement makes sense, and the reply moves the player to evidence they can check. No stamp is scored or recorded.
5. **Bramble’s ribbon.** After the tooth copy’s card has been read, by stamp or by its **Read the card** button, Bramble unrolls a ribbon along the tray. Tags hang on it in order: “last market day”, “the storm”, “the first market at Willowbank”, “the first people”, then fold, fold, fold, then the tooth copy’s animal. The player drags the tooth tag, or moves it with arrow keys, to where they think it goes. Then Bramble unrolls the ribbon to the true place, beyond all three folds. If the player put the tag nearer than that, Bramble says “Further. Much further. Long before any people.” If the player already put it beyond all three folds, Bramble does not say “Further”; she says “Yes, way out there. Long before any people.” A note on the ribbon reads “Not to scale. Each fold is much, much longer than the whole ribbon.” This is where Bramble’s sign meets the evidence.
6. **Side by side.** The stone and the tooth copy appear in two frames. The glass moves on either. Named looks pair up from features visible in the chosen crop, for example “edge of the tooth, edge of the stone”. Bramble decides aloud: “It doesn’t look like this tooth. Let’s call it a lovely stone for now.” The stone stays uncertain: no one claims to know what it is. The player is never asked to say this.
7. **A new sign.** **Help Bramble with her sign** offers three wordings, any of which the player can choose or skip:
   - “Real tooth? Ask at the Library.”
   - “Lovely stones, 2¢. Dragon scales not for sale.”
   - “Dinosaurs were real. Dragons are story.”

   Choosing one is an offer to Bramble (§6). There is no correct sign.
8. **Show me** opens the librarian’s own example (§5). **Leave the tray** closes the strip and drops all stamps.

**Player action and program computation.** The player chooses what to look at, where to put the glass, which stamp to give, where to hang the tag and which sign to offer. The program shows the picture under the glass, plays the authored reply for that thing and stamp, unrolls the ribbon to the authored position, and writes only the sign offer. It holds no answer key it reports against, keeps no tally of stamps and infers nothing about what the player believes.

## 5. Demonstration

**Show me** opens the librarian’s spare card on its own frame, leaving the tray and any stamps untouched. It uses a contrast not on the tray: two existing pictures, a **grey heron** and the **dragon egg** stamp (the `egg` frame in `dist/world/art/willowbank.json`).

The heron has no atlas frame and the Old marsh painting (`art/heron-pool.webp`) shows no bird, so the sample is the game's own heron drawing. When Show me first opens, the strip renders it once: `drawHeron(c, {bird: 0})` from `dist/world/heron.mjs` onto an offscreen canvas, translated so the planted toes sit at the bottom centre with the whole bird (about 230 drawing units tall) in frame, on a plain marsh-green ground. `canvas.toDataURL('image/png')` becomes the `src` of the `<img>` that `attachGlass` takes, as for any other picture. No new art file, no new atlas frame and no change to `heron.mjs`; it is already in the offline worker, so the sample opens offline. The build PR shows the rendered sample at 320 px and on a wide screen. This is the same bird the player meets at Old marsh, which is why the librarian can say she has seen one there.

1. The librarian moves the glass to the heron. “A heron. I’ve seen one at the marsh. Herons are real animals, alive today.” Stamp: Real animal.
2. **Next.** The glass moves to the egg. “The dragon egg from the island. A good story, and it’s a story. No museum has a dragon egg.” Stamp: Story.
3. **Next.** “And when I can’t tell from looking, I find out who knows.” The librarian points at the museum card on the tray but does not read it.

**Back to the tray** works at every step and returns focus to Show me. No timer. A check compares the tray’s pictures and stamps before and after and expects no change.

## 6. Host and save boundary

**Recommended: one story code, written only when the player offers a sign.**

- `story.sign`: one of `ask-library`, `lovely-stones`, `dinosaurs-real`. `readStory` keeps it only if it is one of these codes and otherwise drops it. It is not an Act II offer: `offers` and `canCelebrate` in `loft-core.mjs` do not read it. Choosing another sign replaces it. Nothing records stamps, ribbon placements or the order of looks.
- **Why a code and not a boolean.** The town shows the player’s own sign on later visits (the reaction in test 5). The three codes map to text in content, so a later copy edit changes the wording without touching saves.
- **Write.** Offering a sign runs `round.story = {...round.story, sign}; farms.changed();`, the same non-destructive spread as `story.market` (`orchard.mjs:151-152`), so every other story key stays as it was.
- **Lenient read.** A missing or unknown code is read as no sign. The rest of the farm opens. Export and restore carry it through `readStory` as they do every story field. An invalid code is only read as absent; nothing promises to physically erase a prior stored key under `applyRound`. The next valid offer replaces it.
- **Temporary visits.** On a farm with no owner, `farms.changed()` saves nothing (`farm-panel.mjs:381-382`). The offered sign stays in `round` for the rest of that visit, so the tray and the marsh line react within the visit, but nothing promises it survives a reload unless the player keeps the farm or saves a copy.
- **Host change.** Two files plus the `readStory` code list. `orchard.mjs` writes the sign and shows the tray reaction; it already has `round`, `farms.changed()` and `refresh()` (`:150-153`). `valley.mjs` gets the marsh line: in the marsh branch of the stop text (`:386-388`), when `round.story?.sign` is set, “Bramble is looking for more stones by the bank.” is appended after whichever water text it returns now. Neither water observation is replaced: the “Morning … · Later …” reading and “Look for the waterline in the reeds.” both stay in full. Nothing else in the valley changes. If review prefers a smaller host change, drop the marsh line and keep the whole reaction at the stall; `valley.mjs` is then untouched.

**Reaction.** On the next market visit the tray shows the offered sign. Bramble has a new line for each sign. With `ask-library` the librarian has left a second card on the tray, for a fossil footprint, so there is a new thing to look at. At the Old marsh, the stop text adds “Bramble is looking for more stones by the bank.” after the existing water text. Without a sign, the tray opens as on a first visit and the marsh text is unchanged.

**Fallback if review prefers no new field:** offer the sign for the open visit only. Test 5 becomes “later”.

## 7. Presentation, access and offline

- **Keyboard and screen readers.** Tab order: the three things, the named looks, the frame (arrow keys move the glass, as today), the three stamps, Read the card, the ribbon tag (arrow keys move it along named positions), Show me, the sign choices, Leave. Each stamp reply and each look updates a status line in a live region. The ribbon’s tags are a list in reading order, and the tag’s position is announced by the tag beside it.
- **Touch.** Every control at least 44 CSS pixels. The ribbon may scroll sideways on a phone; the tag stays reachable without dragging, through its buttons.
- **Reduced motion.** The ribbon appears fully unrolled with the fold marks; the glass jumps to named looks without easing.
- **Silent.** No reply needs sound. Stamps thump, the ribbon rustles, under the world mute switch.
- **Offline.** One new local image (the tooth photograph), plus the footprint card’s image for the return, verified the same way (§8), and one content file (`tray.json`: things, looks, replies, ribbon tags, signs). The scale and stone are drawn in code. List every new file in the offline build and regenerate the worker (`node scripts/build-world-offline.mjs`). Check an offline reopen with and without a saved sign.
- **Leaving.** Closing the stall, the market or the farm drops stamps, glass position and ribbon. Only the offered sign survives (on a kept farm or in a saved copy, §6).

## 8. Sources and representation

Following [I3](../../factory/out/investigate/I3-far-places-synthesis.md) decisions 7 and 10 and its source review:

- **The tooth photograph.** Use one openly licensed museum photograph of a cast or original of a theropod tooth (Tyrannosaurus rex is the familiar choice), with its credit, licence, holding museum and object record kept beside the local file and shown on the card. **The build is on hold until the photograph is verified.** Codex’s review (2026-12-15) checked two candidates:
  - Smithsonian `PAL603855` ([object record](https://www.si.edu/object/nmnhpaleobiology_11769142)) has an image marked public domain. The specimen is a **partial tooth**. Use it only if the named looks (§4 step 3) match what the actual crop shows, and promise no long root from the fragment.
  - Smithsonian `EO53203`, a cast ([object record](https://www.si.edu/object/nmnheducation_10023390)), has CC0 **metadata** only. That does not establish rights in the photograph, so it cannot be used on that basis.

  Before the build, verify the selected image, its credit and its visible details together: the image’s own rights statement, the credit line as the museum gives it, and that every named look and every line of look text describes something visible in the chosen crop. If the photograph shows the original rather than a cast, the “tooth copy” label becomes “the museum tooth” and the card says it shows the original (§2). The footprint card on the return goes through the same check.
- **The card text** says, in plain words: what animal; whether the photograph shows a cast or the original, matching the verified image; roughly when the animal lived, as “long before any people”, with the number in the grown-up note only; who looks after the tooth; and where it was found (region and country) only if the verified record states it. The card names no finder unless the verified record does. Every claim on the card comes from the verified object record or a named museum or scholarly source, logged in a new [source audit](../source-audits/) entry before the build; anything those sources do not confirm is left off.
- **No human remains.** The tray holds no bone that could be read as human.
- **Dragons are labelled fiction** every time they appear, as spec 666 §7 already requires for the roost. Ember says it herself.
- **Model-only review.** I3 asks for three independent frontier reviewers on facts and representation before release. Fossils raise no living-community questions, so a specialist reader is not required, but a palaeontology fact check of the card text is recommended.

## 9. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: Bramble's sign says "dragon bones" and that dragons and people lived together; Ember is offended and Bramble wants a better sign
2 handle: move the glass over a marsh stone, Ember's scale and a museum photograph of a real fossil tooth (cast or original, per §8); stamp each Real animal, Story or Can't tell by looking; hang the tooth's tag on Bramble's ribbon; compare stone and tooth side by side
3 demonstration: the librarian stamps a heron Real and a dragon egg Story on a spare card, then says to ask who knows when looking is not enough. The tray and the player's stamps stay as they were
4 different use: existing, the Library's fossil close-up (#living/fossils). Later, slice: S8-E3 a print in the mill mud, and the glass's two-reading Nile cards (672) at Lucie's desk
5 lasts: mark story.sign (the offered sign) | reaction next market visit the sign hangs on the tray, Bramble reacts to it, and with "ask at the Library" a fossil footprint card waits on the tray
```

Test 4 stays partial until a reviewer plays a linked return. The Library close-up is a different place and representation but not in the world.

Candidates, checked against the pinned `curriculum/marble/dependencies.json`. **Complete chain**: every hard ancestor is supported here or by named earlier play. **Missing earlier ancestor**: a gap two or more edges back. **Missing immediate prerequisite**: a direct hard edge without support.

| Candidate | Strand family | Direct hard prerequisites | All hard ancestors | Class | Status here |
| --- | --- | --- | --- | --- | --- |
| Dinosaurs Were Real `mt_dpM1l5IOk6` | S8-I | none | none | Complete chain (root) | **Primary.** A museum photograph of a real tooth with its card, the real/story contrast with Ember, and the ribbon gap that answers Bramble’s “lived together” sign. |
| Fossils & Palaeontologists `mt_bKlnc7dyVK` | S8-I | Dinosaurs Were Real `mt_dpM1l5IOk6` | the same | Complete chain (prerequisite taught in this encounter) | **Primary.** The card names the museum that looks after the tooth, and names a finder only if the verified record does. A tooth is one kind of fossil; the second card on return adds a footprint. |
| Famous Dinosaur Species `mt_BnabTHkNIp` | S8-I | Dinosaurs Were Real `mt_dpM1l5IOk6` | the same | Complete chain, topic **partial** | **Touched, if the crop allows.** One species named with one feature visible in the verified crop (for example its saw-edged rim, only if the crop shows the serrations). If the crop shows no such feature, this row is not claimed. The topic asks for several species; the rest stay open. |
| Real Dinosaurs vs Fiction `mt_JednrdYqpt` | S8-I | Famous Dinosaur Species `mt_BnabTHkNIp` | `mt_BnabTHkNIp`, `mt_dpM1l5IOk6` | **Missing immediate prerequisite** (partly supported) | **Not claimed.** Its immediate prerequisite is only partly taught here, and its own evidence concerns flying and swimming reptiles and screen dinosaurs, not dragons. Bramble’s sign touches the screen-dinosaur half only. |

All four sit in S8 and none reaches outside it. Spec 666 §4’s S8 bridges (How fossils form `mt_mwirOvigWD`, which needs Properties of materials `mt_R6YoRXkRxS`) are **not** touched: this slice says a fossil is a trace of an animal from long ago, and never explains how fossils form. That stays with S8-E3 after the S7 rock work.

**Spec 49 §5 encounter.** The teaching is the museum tooth photograph (cast or original, per §8) with its card. The contrast is Ember’s scale (story) and the stone (it doesn’t look like the tooth, and looking cannot say what it is). Supported practice is the player’s own stamps with Show me on hand. The new use is the side-by-side and the ribbon, and on return a fossil footprint card. The return is the sign, the only lasting choice. Placement: Act II, market week, Bramble’s stall at the café green, with the find’s origin at the marsh.

## 10. Checks (planned, synthetic farms only)

1. **Replies.** For each of the nine thing-and-stamp pairs, the authored reply appears and no stamp is stored after leaving. A content check confirms every reply exists and none contains “wrong” or a score word.
2. **Show me.** Snapshot tray, stamps and glass target; open Show me; leave at each step; compare. Focus returns to Show me.
3. **Two farms.** Farm A offers `ask-library`; farm B offers nothing. Reload offline. A shows the sign, Bramble’s line, the footprint card and the marsh line; B shows the first-visit tray and the marsh text unchanged. On A, check the marsh stop text both with and without a saved water reading (`round.marsh`): the line is appended after “Morning … · Later …” and after “Look for the waterline in the reeds.”, and both water texts stay in full. Neither farm’s `market`, offers or `canCelebrate` changes. Export A and restore it; the sign returns. Offering the sign leaves A’s other story keys (`page`, `market`, `parcel`) unchanged.
4. **Temporary visit.** On a farm with no owner, offer `lovely-stones`: no save is queued, and a later market visit in the same visit shows the sign and Bramble’s line. Reload without keeping the farm: the tray opens as on a first visit. Save a copy before reloading and restore it: the sign returns.
5. **Lenient read.** `story.sign` of an unknown string, a number or an array loads as no sign, and the rest of the farm opens.
6. **Ribbon.** Every tag position by keyboard and by drag; the final unroll is the same wherever the tag was placed; reduced motion shows it settled. **Direct hit:** a tag placed beyond all three folds gets “Yes, way out there. Long before any people.” and never “Further”. **Nearer guess:** a tag at every nearer position, including between the folds, gets “Further. Much further. Long before any people.”
7. **Ribbon stall unchanged.** The existing ribbon purchase, change and tale work before, during and after the tray, on both farms.
8. **Access.** Keyboard-only through every look and stamp; screen-reader text for each look; 320 px portrait and short landscape; muted.
9. **Gate.** `git diff --check`, `node scripts/build-learning-atlas.mjs --check`, world Node checks, the orchard and bookstall browser journeys (to prove the shared glass is unchanged), and `node scripts/build-world-offline.mjs --check` after regenerating the worker.

## 11. Research, pins and open questions

Refreshed 2026-12-15. Jane [`LESSONS.md` at `58b0436`](https://github.com/kentlangley/Jane/blob/58b0436a1a3ce9564f97bf97a5a795d7c4a99253/LESSONS.md), studied only: a worked example on a similar case, with the learner’s own work left alone (§5). Market drops are not adopted. Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), studied and paraphrased:

- **Dinosaurs Were Real.** Anchors “real” in fossils and sets it against made-up creatures like dragons. It names the belief that people and dinosaurs shared the world as a misconception to face directly, and suggests a time ribbon that puts people and dinosaurs far apart in relative words, not numbers. That is Bramble’s sign and Bramble’s ribbon.
- **Fossils & Palaeontologists.** Recognition before mechanism; fossils as things found and looked after by people; a “fossil or not?” picture set. The stone-beside-tooth comparison is a small version of the last.
- **Famous Dinosaur Species.** One name, one visible feature, kept apart from diet and size. The feature is whatever the verified crop shows (the saw edge, if the serrations are visible); with no such feature in the crop, the topic is not touched.
- **Real Dinosaurs vs Fiction.** Focuses on reptiles that fly or swim and on film dinosaurs. Hence not claimed.

No upstream prose, code or data is incorporated. **Reused:** the market dialog and Bramble’s stall, `glass.mjs`, Ember’s drawing colours, atlas stamps. **Adapted:** the stall gains a strip. **Studied:** specs 633, 652, 666 and 672, the I1, I3 and I4 syntheses and the [lesson brief](../../factory/lesson-brief.md).

Changed from the I1 draft: the stall is at the market (`cafe`) with the find’s origin at `marsh`. Stamps gain **Can’t tell by looking**. The lasting mark is Bramble’s sign on the farm, because the Library keeps its own records and no farm fact can be shelved there. The Library shelf label becomes a reaction (the second card).

**Out of scope.** No new room or stall, no rock layers, no fossil formation, no species line-up, no collection, no saved stamps, timer, medal, gate or mastery label. No change to the shared glass in this slice.

**Open questions for review and the owner:**

1. **The tooth image.** Which openly licensed photograph? The build waits on the verification in §8: image rights, credit and visible details checked together.
2. **The second card on return.** Settled: a footprint (a trace fossil), because it sets up S8-E3’s print in the mill mud.
3. **The sign field.** Keep `story.sign` (recommended) or use the no-save fallback.

Playtest question: when the stone sits beside the tooth copy, does a player go looking for the features the verified crop shows (its named looks) without being pointed to them?
