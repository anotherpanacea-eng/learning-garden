# 708 · Something under the floor

Encounter 6 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act II, Story Loft · Draft for review, 22 December 2026 · Docs only

Mira is rehearsing a scene for the first show: “Scritch. Scritch. The floorboards tickled Pip’s toes.” The drummer needs a sound cue and Pip needs to know how to move. The player matches a sound word and a touch word to two stage cues, swaps one word, and points to the word that changes how the scene should be played.

Building needs separate approval. No player trial, curriculum credit, atlas or coverage change is authorised here.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md), [702](702-next-encounters.md) and [705](705-three-table-studies.md).

- **Optional and open.** A closed fold in the Loft beside the costume rack and [707](707-pips-sliding-scenery.md)’s scenery. Show order, magpie, offers and exits unchanged. Every case opens directly.
- **Taps only.** The player selects words in printed lines and picks cues from labelled buttons. No typing, no microphone, no recording. Nothing judges a free answer.
- **Two defensible readings.** Where a line can be played more than one way, any reading is accepted once the player points to a word that supports it. The game never decides a line is “really” scary or funny.
- **Visit-only.** No `worldMarks`, `story`, `progress` or Library write. No timer or score.
- **Sound is optional.** Every line is printed. Offer **Hear it** when `audio.localVoice()` is available and `#mute-world` is unpressed. Use the Loft’s `audio.speak(couplet)` so world mute applies. Call `audio.stopHearing()` on leaving Get ready, closing the fold or leaving the Loft. Silent play is complete but is never described as listening.
- **Independent settings.** The in-fold Reading control starts at `prefs.reading` and sets line length (`short` uses the lines below; `longer` and `original` add one sentence of stage direction around each, same key words). `prefs.math` has no effect. Every selection survives a reading change.
- **Access.** Muted, 320 px, offline, temporary play, reduced motion, keyboard and touch. Each selectable word or phrase is a button labelled with its text. Cue cards carry text and an icon. Vary the fitting choice’s position across questions.

## 2. Where it lives

Host: `attachLoft` in `dist/world/loft.mjs`, `study(get('stage'), 'under-floor', 'Something under the floor', root => mountFloor(root, farms.preferences, audio))` after the costume rack and any scenery fold. New `dist/world/under-floor-core.mjs`, `dist/world/under-floor.mjs` (also exports `mountRoom(node, prefs)` for §5) and CSS, added to `scripts/build-world-offline.mjs`. Tests `test/world-under-floor-checks.mjs` and `test/world-under-floor-browser.py`. Transfer host: Lucie’s bookstall (`attachBookstall`), closed `study()` fold. Follow [706 §2](706-turn-over-the-front-page.md#2-where-it-lives) for the bookstall visit and local Reading control.

## 3. The cases

A case picker offers **Get ready**, **Find the cues**, **One word changed**, **Where is the sound?**. Start on Find the cues.

**Get ready (hard prerequisite).** Listening to Texts Read Aloud (`mt_mLPEMpYb_R`). A separate couplet on a spare card: “Drip, drop, on the barn roof top. / Drip, drop, will it ever stop?” With voice available, **Hear it** reads the couplet once; then ask which sound came back (**roof top**, **drip, drop**, **ever stop**). Without voice, or muted, the couplet is printed with “Read it aloud to someone nearby, or read it yourself,” and the same question. A note for grown-ups says the printed route gives no evidence of listening. Always available, never required.

**Find the cues (full problem).** The line: “Scritch. Scritch. The floorboards tickled Pip’s toes.” Two cue slots: **Drummer** (what sound to play) and **Pip** (what Pip’s feet feel). The player taps a word in the line, then a slot. Either **Scritch** fits the drummer; **tickled** fits Pip. Other words placed in a slot get a specific reply (“Floorboards tells us where. Which word tells the drummer what to play?”) and stay in hand. Then Mira asks how to play it, with three cards: **giggle and wiggle**, **freeze**, **jump back**. Accept any card with either *Scritch* or *tickled*. Read back the chosen action and cue, for example “Jump back at the scritch!” or “Giggle and wiggle when it tickles!” For any other word, or no word yet, keep the card and point back to the printed line: “Now tap a word in the line above, one you can hear or feel.” The question under the cue slots says the same: “Pick a move, then tap a word in the line above to go with it.”

**One word changed (contrast).** Supply the first line and both cues even on direct entry. Let the player swap *tickled* for *caught*. “Scritch. Scritch. The floorboards caught Pip’s toes.” Replay the drummer’s written “scritch, scritch” in the fold. Ask how Pip should play it now, with the same three cards in a new order. Accept any with *caught* or either *Scritch*. Then ask “Which word changed how it feels?” (**Scritch**, **floorboards**, **caught**). Only *caught* changed. A third version is shown on request. “Pip stood on the floorboards.” Which word tells us what his feet feel? Offer **Pip**, **stood**, **floorboards** and **no word here does**. The last fits, and the reply says so first (“Yes, no word here does.”) before naming what *stood* and *floorboards* do tell us. Each other pick says what the word tells us and that it is not what his feet feel: *Stood* tells us what Pip did.

**Where is the sound? (harder).** “Pip lifted both feet. Scritch. Scritch.” Ask “Where did that sound come from?” (**can’t tell**, **under the floor**, **inside a boot**). Point to *lifted both feet*. We still hear the sound when Pip’s feet are up, but no words tell us where it comes from. Mira lets the player direct the second scritch. Accept louder, same or softer and show the chosen volume in the written cue.

## 4. Help

A `details` fold, **Which word could the drummer play?** On a spare card Mira rehearses “Plink. A cold drop slipped down my collar,” stepped with **Next**: find the sound word (*Plink*), find the touch words (*cold*, *slipped*), choose how to play it. The player’s cues and selections are untouched; closing returns focus.

## 5. A different use at the bookstall

Fold **A quiet, crowded room** at Lucie’s bookstall, fully supplied. Two short descriptions of a silent room. A: “The room was quiet. Six chairs stood in a row.” B: “The room was silent. Elbows and hat brims pressed in from every side.” Lucie asks which one feels crowded and which phrase does it. Offer the first sentence, subject and final phrase of each description as three buttons. In B, *pressed in from every side* gives the sense of crowding, and so does *Elbows and hat brims* (people so close that elbows and hats are all you see). Either opens the swap. Every other pick names what that phrase does tell us (how the room sounds, how many chairs, how they line up) and then asks “Which words show how little space there is?”, so the player can try either description again. Then swap: make A feel crowded by choosing one replacement for *stood in a row* from three printed phrases (**were squeezed together**, **were painted blue**, **waited by the door**); the first shows how close the chairs are. Never mentions the Loft.

## 6. Five tests and claims

    Five tests:
    1 need: Mira's first show needs a drum cue and a way for Pip to move in the floorboard scene.
    2 handle: Tap words into cue slots, swap one word, choose and justify how to play the line.
    3 demonstration: Mira works through "Plink. A cold drop slipped down my collar" on a spare card, leaving the player's cues untouched.
    4 different use: At Lucie's bookstall, find the phrase that makes a silent room feel crowded and change another to match.
    5 lasts: later, after separate persistence review. A printed cue symbol stays in the Loft and the next rehearsal opens with the sound coming from inside a boot. Not built here.

**Candidate topic, not a coverage claim.** E3-II, Expressive and Sensory Language (`mt_fL1Xz8ostr`, pack `w06-e3.json`). Offered: words that appeal to the senses, how one word changes the feeling of a line, and saying why a phrase works. Recurring story language (“Once upon a time”) is not offered here. Marble’s research suggests a senses chart and favourite-phrase talk; the two cue slots adapt the chart to a stage.

**Hard prerequisites (pin `96a7933`).** Listening to Texts Read Aloud (`mt_mLPEMpYb_R`), with no further hard prerequisite. The grown-up note in Get ready explains why silent play gives no evidence of listening. Soft prerequisites Discussing and Questioning New Words and Shades of Meaning are not taught. Upstream `d0e6832` matches the pin for this edge.

**Spec 49 and 120.** Act II, chapter 4: rehearsing the town’s first original show. A rehearsal prop only. It adds no offer, changes no ending and reads no story state. Mira is the guide companion as the Loft code names them; any guide can say these lines.

## 7. Checks before landing a build

Core: slot fits (*Scritch* drummer, *tickled* Pip); any how-to-play card accepted with a sound or feeling word and prompted again for any other word; *caught* is the only changed word; “no word here does” fits the plain line and its reply confirms it; both crowding phrases in B open the swap and every other room phrase has its own reply; the sound continues but its source is unknown, and all three volumes work. Browser, muted 320 × 640, offline, reduced motion: open the Loft, open the fold by keyboard, run Get ready silently and confirm the printed route and grown-up note, enter One word changed before Find the cues, then complete all three cases, open help and confirm selections unchanged, switch reading mid-case and confirm selections kept, then complete the bookstall fold and check its selections clear on leaving the stall. Second farm and temporary farm start fresh; saved data byte-identical. Existing Loft and bookstall suites still pass.

## 8. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s rule that open responses accept any sensible answer and say why it works shapes the two-readings rule. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`; the supplement lists *Words that show characters* (`mt_vPmPulZtJG`) as an upstream neighbour, not used here.

## 9. Feedback repair, 23 December 2026

A tablet play-through of the built slice (main `494a29f`) found three replies that did not fit the answer. *Elbows and hat brims* got the same “try again” reply as the wrong phrases, the right plain-line answer was not confirmed, and the prompt to pair a move with a word did not say the word was in the printed line. §§3, 5 and 7 now describe the repaired replies, which live in `under-floor-core.mjs` (`findWord`, `plainReply`, `roomReply`) so the core checks cover them.
