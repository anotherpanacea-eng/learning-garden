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
- **Sound is optional.** Every line is printed. The spoken couplet in Get ready uses the existing local voice (`localVoice()` in `narration.mjs`) only when available and unmuted. Silent play is complete but is never described as listening.
- **Independent settings.** `prefs.reading` sets line length (`short` uses the lines below; `longer` and `original` add one sentence of stage direction around each, same key words). `prefs.math` has no effect. Every selection survives a reading change.
- **Access.** Muted, 320 px, offline, temporary play, reduced motion, keyboard and touch. Each selectable word is a button with its word as the label. Cue cards carry text and an icon. Vary the fitting choice’s position across questions.

## 2. Where it lives

Host: `attachLoft` in `dist/world/loft.mjs`, `study(get('stage'), 'under-floor', 'Something under the floor', root => mountFloor(root, farms.preferences))` placed after the scenery fold. New `dist/world/under-floor-core.mjs`, `dist/world/under-floor.mjs` (also exports `mountRoom(node, prefs)` for §6) and CSS, added to `scripts/build-world-offline.mjs`. Tests `test/world-under-floor-checks.mjs` and `test/world-under-floor-browser.py`. Transfer host: Lucie’s bookstall (`attachBookstall`), closed `study()` fold.

## 3. The cases

A case picker offers **Get ready**, **Find the cues**, **One word changed**, **Where is the sound?**. Start on Find the cues.

**Get ready (hard prerequisite).** Listening to Texts Read Aloud (`mt_mLPEMpYb_R`). A separate couplet on a spare card: “Drip, drop, on the barn roof top. / Drip, drop, will it ever stop?” With voice available, **Hear it** reads the couplet once; then ask which sound came back (**roof top**, **drip, drop**, **ever stop**). Without voice, or muted, the couplet is printed with “Read it aloud to someone nearby, or read it yourself,” and the same question. A note for grown-ups says the printed route gives no evidence of listening. Always available, never required.

**Find the cues (full problem).** The line: “Scritch. Scritch. The floorboards tickled Pip’s toes.” Two cue slots: **Drummer** (what sound to play) and **Pip** (what Pip’s feet feel). The player taps a word in the line, then a slot. **Scritch** fits the drummer; **tickled** fits Pip. Other words placed in a slot get a specific reply (“Floorboards tells us where. Which word tells the drummer what to play?”) and stay in hand. Then Mira asks how to play it, with three cards: **giggle and wiggle**, **freeze**, **jump back**. Any card is accepted if the player then taps a supporting word. **giggle** with *tickled* fits. **freeze** or **jump back** with *Scritch* is accepted too (“A scratching sound under the floor could be alarming”). Picking a card and then a word that names no feeling or sound (*floorboards*, *Pip’s*) gets: “That word tells us where or who. Which word makes you play it that way?”

**One word changed (contrast).** Replace *tickled* with *caught*: “Scritch. Scritch. The floorboards caught Pip’s toes.” The drummer’s cue stays. Replay the same footsteps (written cue “scritch, scritch” and the existing stage drawing). Ask how Pip should play it now, with the same three cards in a new order. Then: “Which word changed how it feels?” (**Scritch**, **floorboards**, **caught**). Only *caught* changed between the two lines. A third version is shown on request: “Pip stood on the floorboards.” Ask which word tells Mira how to play it; offer the three words plus **no word here does**, which fits.

**Where is the sound? (harder).** “Pip lifted both feet. Scritch. Scritch.” Ask who or what is making the sound now (**Pip’s toes**, **something under the floor**, **can’t tell**). Pip is off the floor, so the sound keeps going without him: **something under the floor** fits and the line points to *lifted both feet*. Mira asks the player to choose a cue for the drummer’s second scritch: louder, same, or softer, each accepted with the word that supports it (no right answer). The written cue says what the drummer does.

## 4. Help

A `details` fold, **Which word could the drummer play?** On a spare card Mira rehearses “Plink. A cold drop slipped down my collar,” stepped with **Next**: find the sound word (*Plink*), find the touch words (*cold*, *slipped*), choose how to play it. The player’s cues and selections are untouched; closing returns focus.

## 5. A different use at the bookstall

Fold **A quiet, crowded room** at Lucie’s bookstall, fully supplied. Two short descriptions of a silent room. A: “The room was quiet. Six chairs stood in a row.” B: “The room was silent. Elbows and hat brims pressed in from every side.” Lucie asks which one feels crowded and which phrase does it. The player picks B and taps *pressed in from every side*. Choosing A asks: “Which words in A make it feel full of people?” Then swap: make A feel crowded by choosing one replacement for *stood in a row* from three printed phrases (**squeezed knee to knee**, **were painted blue**, **waited by the door**); only the first changes the feeling. Never mentions the Loft.

## 6. Five tests and claims

    Five tests:
    1 need: Mira's first show needs a drum cue and a way for Pip to move in the floorboard scene.
    2 handle: Tap words into cue slots, swap one word, choose and justify how to play the line.
    3 demonstration: Mira works through "Plink. A cold drop slipped down my collar" on a spare card, leaving the player's cues untouched.
    4 different use: At Lucie's bookstall, find the phrase that makes a silent room feel crowded and change another to match.
    5 lasts: later, after separate persistence review. A printed cue symbol stays in the Loft and the next rehearsal opens with the sound coming from inside a boot. Not built here.

**Candidate topic, not a coverage claim.** E3-II, Expressive and Sensory Language (`mt_fL1Xz8ostr`, pack `w06-e3.json`). Offered: words that appeal to the senses, how one word changes the feeling of a line, and saying why a phrase works. Recurring story language (“Once upon a time”) is not offered here. Marble’s research suggests a senses chart and favourite-phrase talk; the two cue slots adapt the chart to a stage.

**Hard prerequisites (pin `96a7933`).** Listening to Texts Read Aloud (`mt_mLPEMpYb_R`), with no further hard prerequisite. Taught in Get ready; silent play is recorded as not demonstrating it. Soft prerequisites Discussing and Questioning New Words and Shades of Meaning are not taught. Upstream `d0e6832` matches the pin for this edge.

**Spec 49 and 120.** Act II, chapter 4: rehearsing the town’s first original show. A rehearsal prop only. It adds no offer, changes no ending and reads no story state. Mira is the guide companion as the Loft code names them; any guide can say these lines.

## 7. Checks before landing a build

Core: slot fits (*Scritch* drummer, *tickled* Pip); any how-to-play card accepted with a sound or feeling word and refused politely with a where-or-who word; *caught* is the only changed word; “no word here does” fits the plain line; *lifted both feet* supports the off-the-floor answer. Browser, muted 320 × 640, offline, reduced motion: open the Loft, open the fold by keyboard, run Get ready silently and confirm the printed route and grown-up note, complete all three cases, open help and confirm selections unchanged, switch reading mid-case and confirm selections kept, then complete the bookstall fold. Second farm and temporary farm start fresh; saved data byte-identical. Existing Loft and bookstall suites still pass.

## 8. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s rule that open responses accept any sensible answer and say why it works shapes the two-readings rule. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`; the supplement lists *Words that show characters* (`mt_vPmPulZtJG`) as an upstream neighbour, not used here.
