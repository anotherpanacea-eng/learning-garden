# 709 · A bench for the queue

Encounter 7 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act IV, before the town meeting · Reviewed in [#777](https://github.com/anotherpanacea-eng/learning-garden/pull/777) · LG-166 production authorized

The town has one spare bench to set out before the meeting about the low fields. Visitors will queue at the hall door and watch from beside the stage. The player recommends where the bench should go and gives a reason a tired visitor could use, then revises the request for a different visitor one tile at a time.

**Paper first.** The first household trial uses the printable sheet in §5, with drawing, dictation to a grown-up or writing. The on-screen fold uses printed tiles only. Tiles give no evidence of oral rehearsal or independent composition, and the spec never says they do. The owner has approved the tile version for production alongside the [printable trial](../../factory/out/investigate/encounters-writing/bench.html). The paper prompt lets a writer keep the location. No household observation, curriculum credit, atlas or coverage change is implied.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md), [702](702-next-encounters.md) and [705](705-three-table-studies.md).

- **Optional and open.** A closed fold beside the meeting. The meeting, its three plans, offers and ending are untouched. The bench never counts as an idea offered to the meeting. Every case opens directly.
- **No typing in this slice.** The typed option is out of scope. Any later typed line must meet [702 §5](702-next-encounters.md)’s writing boundary in full (plain text in the open editor only, no storage, export, logs, model or network; cleared on discard, leaving, farm change or exit; warned before typing) and pass its own privacy review.
- **Many good answers.** Several bench places and reasons are defensible. Feedback says what the bench does for the visitor; it never grades a choice. A reason that fits the visitor closes without a question. Any question left in a reply names the tiles that answer it (“Which reason tile …?”), because the fold has no other control to answer with. A circular reason (“by the queue because the queue is there”) gets “That says where the queue is. Which reason tile says how the bench helps the visitor?”, adapted from Marble’s research.
- **Visit-only.** No `worldMarks`, `story`, `progress` or Library write. No timer or score.
- **Independent settings.** The in-fold Reading control starts at `prefs.reading` and sets tile wording length; `prefs.math` has no effect. A change keeps every placed tile.
- **Access.** Muted, 320 px, offline, temporary play, reduced motion, keyboard and touch. Tiles are buttons; placing is tap tile, tap slot. The town map is labelled. Vary the fitting choice’s position.

## 2. Where it lives

Host: the Act IV panel. In `dist/world/act-four-panel.mjs`, when the meeting chapter is shown, add a closed `study()` fold **A bench for the queue** next to the meeting (not inside `mountMeeting`, so the meeting’s state stays separate). New `dist/world/queue-bench-core.mjs`, `dist/world/queue-bench.mjs` (also exports `mountInterval(node, prefs)` for §6) and CSS, added to `scripts/build-world-offline.mjs`. Tests `test/world-queue-bench-checks.mjs` and `test/world-queue-bench-browser.py`. Transfer host: Lucie’s bookstall (`attachBookstall`). Follow the private-draft pattern of `proof-desk.mjs` (draft and revision shown side by side, reread control) without its textarea. Follow [706 §2](706-turn-over-the-front-page.md#2-where-it-lives) for the bookstall visit and local Reading control.

## 3. The request

The hall map shows the queue and stage on opposite sides of a narrow middle path. From the stage you can see the line. A bench in the path blocks a wide barrow. Show the visitor above the request, fixed for each case. A tired visitor has sore feet and a long wait. A carter needs room for the barrow. The sentence has two slots, **Put the bench** [place] **because** [reason]. Offer **by the door queue**, **beside the stage** and **in the middle path** with the five reasons below.

## 4. The cases

A case picker offers **Get ready**, **Write the request**, **Change the visitor**.

**Get ready (hard prerequisites).** Three short steps, separate from the hall:
1. *Writing Process Vocabulary* (`mt_o8ciHks8t2`). Lucie’s lamp note appears as three cards for **plan**, **draft** and **revision**: a sketch of where the lamp could go, a first note, and the note changed so late readers can see the sign. Show how the note changed, then let the player match the loose labels to the cards.
2. *Building sentences* (`mt_N8CpN1EJrP`). Join a subject tile and an action tile: **The visitor** + **sits down**. A second pair with no action (**The visitor** + **the bench**) is offered; Lucie asks what the visitor does. Tap **sits down** to replace **the bench**, then reread the repaired sentence.
3. *Saying Sentences Before Writing Them* (`mt_PJyCGJz5Hv`). Show the visitor and an empty seat. “Try saying what the visitor does before you put the words down.” Let the player join **The visitor** and **takes a seat**. Nothing is recorded and nothing claims the sentence was said.
Always available, never required.

**Write the request (full problem).** Show the tired visitor. Let the player fill both slots. Keep every choice editable in both cases. For any bench in the middle path, first say it blocks the barrow’s way and ask which place tile keeps it out of the path. Never credit that placement with clearing the path. For either side spot, use these replies:
- “the line is long and slow” or “you can see when the line moves” helps the tired visitor rest or keep watch; say so, with no question. For the carter, say the reason is for the tired visitor and ask which reason tile says what the barrow needs.
- “the queue is there” gets “That says where the queue is. Which reason tile says how the bench helps the visitor?” At the stage first point out where the queue really is.
- “it is a nice colour” says a colour can’t rest sore feet (or make room for wheels, for the carter) and asks which reason tile helps.
- “it keeps the middle path clear” helps the carter: the barrow goes straight past, with no question. For the tired visitor, ask which reason tile says how the seat helps with the wait.

**Read it back** shows the whole sentence together, wrapping on a narrow screen, and hides the map until the player returns to editing.

**Change the visitor (revision).** Show the tired visitor’s completed request as **draft**. If none is complete, supply “Put the bench by the door queue because the line is long and slow.” Leave any unfinished work in Write the request alone. Copy the draft into **revision** for the carter. Invite one change, then let the player swap tiles and reread as often as needed. Keep the draft unchanged beside the revision (stack on a phone). The player chooses which to give the hall manager. A revision still word for word the draft is not taken: the status says so and asks for a tile change for the carter first. A note that is taken gets one line on what it does: a side place with “it keeps the middle path clear” lets the barrow roll through; the draft otherwise was written for the tired visitor; a changed revision that still misses says the carter needs the bench at the side and a reason about the barrow.

**Help · Who benefits?** From either request, offer Lucie’s lamp example on a separate sheet. Step through “Put the lamp by the door because people need to see the step,” then “Late readers can’t see the sign.” Move the lamp beside the sign and read the revised reason, “so late readers can read it.” Closing help returns focus and leaves both versions and any tile in hand untouched.

## 5. Paper sheet

Open **Paper version** in the fold. Show the hall map, the two visitors and space for *Put the bench ___ because ___.* / *For the carter, I would ___.* / a box to draw the hall. **Print** prints just this page. A grown-up note: draw, dictate or write; say the sentence first if that helps; nothing is collected.

## 6. A different use at the bookstall

Fold **A book for the interval**, fully supplied. A performer has only a short interval between scenes. Two books on Lucie’s counter: **a book of short poems** and **a long adventure novel**. The player builds “I recommend [book] because [reason]” from tiles (“each poem is quick to finish,” “it has a dragon on the cover,” “it is very long”). If the reason describes the other book, Lucie asks which book it describes. A reason that fits the time says so, with no question (short poems before the next scene; one very long story for the whole evening). A true reason that misses the time says why and asks which book fits (“too long to finish before the next scene”; “the performer wants one long story tonight”). The dragon on the cover gets its own reply: a cover doesn’t say how long a book takes, so which reason tile is about time? A fitting reason and a poor one never get the same reply. Then the performer has the whole evening and wants one long story. Keep the first recommendation visible and let the player change either or both tiles, for example from quick poems to the long novel because “it is very long.”

## 7. Five tests and claims

    Five tests:
    1 need: The hall manager must decide where one spare bench goes before the meeting about the low fields.
    2 handle: Pair a place and reason, read the request back and revise it for a new visitor.
    3 demonstration: Lucie moves a lamp and revises her reason for late readers without disturbing the player's request.
    4 different use: At Lucie's bookstall, recommend a book to a performer with a short interval, then revise for a free evening.
    5 lasts: later, after separate persistence review. Only a bench token stays in the hall; an actor in an enormous costume comes to sit there. Not built here.

**Candidate topic, not a coverage claim.** E4-I, Writing opinions (`mt_91f1XFvGZq`, pack `w09-e4.json`). Offered: naming a topic, stating a preference and giving a reason, by drawing, dictation or writing on paper. The on-screen tile version practises choosing a reason that fits a reader; it offers no evidence of independent composition or oral rehearsal.

**Hard prerequisites (pin `96a7933`).** `mt_91f1XFvGZq` ← Writing Process Vocabulary `mt_o8ciHks8t2` and Saying Sentences Before Writing Them `mt_PJyCGJz5Hv`; the latter ← Building sentences `mt_N8CpN1EJrP` and Writing Process Vocabulary. All taught in Get ready on separate material, in that order. Upstream `d0e6832` drops the edge from Writing Process Vocabulary into Saying Sentences Before Writing Them; keep the pinned edges.

**Spec 49 and 120.** Act IV, chapter 4: the town meets about the low fields. The bench is a small practice request beside that meeting. It takes no side among the Wall, the Sponge and Some of Each, adds no offer and reads no story state.

## 8. Checks before landing a build

Core: check §4 replies for both visitors, especially a bench blocking the very path it claims to clear, and that every question in a reply names the tiles that answer it. Revision leaves the draft untouched; a revision identical to the draft is not taken. §6 fitting, untimely and cover reasons each get a different reply. Browser, muted 320 × 640, offline, reduced motion: open the Act IV panel, open the fold by keyboard, open Change the visitor first with the supplied draft, step Get ready, write and read back a request, use the circular reason and swap it, try giving the unchanged revision, change the visitor and revise, switch reading and try help without losing either version, preview the paper sheet, then change both book and reason at the bookstall. Reopen the stall and check the recommendation has cleared. Confirm no `textarea` or `input[type=text]` exists in either fold. Meeting state and offers unchanged after the fold is used. Second farm and temporary farm start fresh; saved data byte-identical. Existing Act IV and bookstall suites still pass.

## 9. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s rule against one-right-answer fill-ins shapes the tile set. Marble’s research (opinion frames, talking reasons through first, accepting drawing and dictation, asking about circular reasons) is paraphrased in §§1 and 4. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`.
