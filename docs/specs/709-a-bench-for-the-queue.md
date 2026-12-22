# 709 · A bench for the queue

Encounter 7 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act IV, before the town meeting · Draft for review, 22 December 2026 · Docs only

The town has one spare bench to set out before the meeting about the low fields. Visitors will queue at the hall door and watch from beside the stage. The player recommends where the bench should go and gives a reason a tired visitor could use, then revises the request for a different visitor by changing one part.

**Paper first.** The first household trial uses the printable sheet in §5, with drawing, dictation to a grown-up or writing. The on-screen fold uses printed tiles only. Tiles give no evidence of oral rehearsal or independent composition, and the spec never says they do. Building needs separate approval. No player trial, curriculum credit, atlas or coverage change is authorised here.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md), [702](702-next-encounters.md) and [705](705-three-table-studies.md).

- **Optional and open.** A closed fold beside the meeting. The meeting, its three plans, offers and ending are untouched. The bench never counts as an idea offered to the meeting. Every case opens directly.
- **No typing in this slice.** The typed option is out of scope. Any later typed line must meet [702 §5](702-next-encounters.md)’s writing boundary in full (plain text in the open editor only, no storage, export, logs, model or network; cleared on discard, leaving, farm change or exit; warned before typing) and pass its own privacy review.
- **Many good answers.** Several bench places and reasons are defensible. Feedback asks about the visitor; it never grades a choice. A circular reason (“by the queue because the queue is there”) gets “What about the queue helps the visitor?”, adapted from Marble’s research.
- **Visit-only.** No `worldMarks`, `story`, `progress` or Library write. No timer or score.
- **Independent settings.** `prefs.reading` sets tile wording length; `prefs.math` has no effect. A change keeps every placed tile.
- **Access.** Muted, 320 px, offline, temporary play, reduced motion, keyboard and touch. Tiles are buttons; placing is tap tile, tap slot. The town map is labelled. Vary the fitting choice’s position.

## 2. Where it lives

Host: the Act IV panel. In `dist/world/act-four-panel.mjs`, when the meeting chapter is shown, add a closed `study()` fold **A bench for the queue** next to the meeting (not inside `mountMeeting`, so the meeting’s state stays separate). New `dist/world/queue-bench-core.mjs`, `dist/world/queue-bench.mjs` (also exports `mountInterval(node, prefs)` for §6) and CSS, added to `scripts/build-world-offline.mjs`. Tests `test/world-queue-bench-checks.mjs` and `test/world-queue-bench-browser.py`. Transfer host: Lucie’s bookstall (`attachBookstall`). Follow the private-draft pattern of `proof-desk.mjs` (draft and revision shown side by side, reread control) without its textarea.

## 3. The request

A small labelled map of the hall: **the door queue**, **beside the stage**, **the middle path**. A request sentence has three slots: **Put the bench** [place tile] **because** [reason tile] **for** [visitor tile]. Visitors: **a tired visitor** (sore feet, will wait a long time) and **a carter with a wide barrow** (needs a clear path through the hall). Reasons, printed: “the line is long and slow,” “you can see when the line moves,” “it keeps the middle path clear,” “the queue is there,” “it is a nice colour.”

## 4. The cases

A case picker offers **Get ready**, **Write the request**, **Change the visitor**.

**Get ready (hard prerequisites).** Three short steps, separate from the hall:
1. *Writing Process Vocabulary* (`mt_o8ciHks8t2`). Lucie’s lamp note appears as three cards labelled **plan**, **draft** and **revision**: a sketch of where the lamp could go, a first note, and the note changed so late readers can see the sign. The player matches each label to its card.
2. *Building sentences* (`mt_N8CpN1EJrP`). Join a subject tile and an action tile: **The visitor** + **sits down**. A second pair with no action (**The visitor** + **the bench**) is offered; Lucie asks what the visitor does.
3. *Saying Sentences Before Writing Them* (`mt_PJyCGJz5Hv`). “Say your sentence to someone nearby, or in your head, before you place it.” A **Ready** button continues. Nothing is recorded and nothing claims the sentence was said.
Always available, never required.

**Write the request (full problem).** Visitor: the tired visitor. The player fills the three slots. Any place is accepted. The reason tile drives the reply:
- “the line is long and slow” with the door queue, or “you can see when the line moves” with beside the stage: Lucie reads it back and says who it helps.
- “the queue is there”: “What about the queue helps the visitor?” The tile stays; the player may swap it.
- “it is a nice colour”: “Would a tired visitor care about that?” The tile stays.
- “it keeps the middle path clear”: accepted as a reason, and Lucie asks whether it helps a tired visitor or someone else.
A **Read it back** control shows the whole sentence as one line and hides the map, so the player rereads the request as the hall manager would. Keep the draft visible as **draft**.

**Change the visitor (revision).** The visitor becomes the carter. Show the first request as **draft** and a copy as **revision**. The player may replace exactly one tile per turn and read it back. The middle path is a poor place for the carter; Lucie asks “Can the barrow get through?” A revision that moves the bench out of the middle path, or changes the reason to “it keeps the middle path clear,” is read back with who it helps. Both versions stay side by side; the player chooses which to give the hall manager.

## 5. Paper sheet

One printable page in the same fold (**Print a paper version**): the hall map, the two visitors, and three lines: *Put the bench ___ because ___.* / *For the carter, I changed ___.* / a box to draw the hall. A grown-up note: draw, dictate or write; say the sentence first if that helps; nothing is collected.

## 6. A different use at the bookstall

Fold **A book for the interval**, fully supplied. A performer has only a short interval between scenes. Two books on Lucie’s counter: **a book of short poems** and **a long adventure novel**. The player builds “I recommend [book] because [reason]” from tiles (“each poem is quick to finish,” “it has a dragon on the cover,” “it is very long”). Lucie asks about the interval for any reason that ignores it. Then the performer says they have the whole evening free; the player revises one tile.

## 7. Five tests and claims

    Five tests:
    1 need: The hall manager must decide where one spare bench goes before the meeting about the low fields.
    2 handle: Place a place, reason and visitor tile, read the request back, revise one tile for a new visitor.
    3 demonstration: Lucie's lamp note shows plan, draft and revision on separate cards, leaving the player's request untouched.
    4 different use: At Lucie's bookstall, recommend a book to a performer with a short interval, then revise for a free evening.
    5 lasts: later, after separate persistence review. Only a bench token stays in the hall; an actor in an enormous costume comes to sit there. Not built here.

**Candidate topic, not a coverage claim.** E4-I, Writing opinions (`mt_91f1XFvGZq`, pack `w09-e4.json`). Offered: naming a topic, stating a preference and giving a reason, by drawing, dictation or writing on paper. The on-screen tile version practises choosing a reason that fits a reader; it offers no evidence of independent composition or oral rehearsal.

**Hard prerequisites (pin `96a7933`).** `mt_91f1XFvGZq` ← Writing Process Vocabulary `mt_o8ciHks8t2` and Saying Sentences Before Writing Them `mt_PJyCGJz5Hv`; the latter ← Building sentences `mt_N8CpN1EJrP` and Writing Process Vocabulary. All taught in Get ready on separate material, in that order. Upstream `d0e6832` drops the edge from Writing Process Vocabulary into Saying Sentences Before Writing Them; keep the pinned edges.

**Spec 49 and 120.** Act IV, chapter 4: the town meets about the low fields. The bench is a small practice request beside that meeting. It takes no side among the Wall, the Sponge and Some of Each, adds no offer and reads no story state.

## 8. Checks before landing a build

Core: every place is accepted; each reason tile gives its §4 reply; the revision allows one tile change per turn and keeps the draft unchanged. Browser, muted 320 × 640, offline, reduced motion: open the Act IV panel, open the fold by keyboard, step Get ready, write and read back a request, use the circular reason and swap it, change the visitor and revise one tile, open the paper sheet, then complete the bookstall fold. Confirm no `textarea` or `input[type=text]` exists in either fold. Meeting state and offers unchanged after the fold is used. Second farm and temporary farm start fresh; saved data byte-identical. Existing Act IV and bookstall suites still pass.

## 9. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s rule against one-right-answer fill-ins shapes the tile set. Marble’s research (opinion frames, talking reasons through first, accepting drawing and dictation, asking about circular reasons) is paraphrased in §§1 and 4. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`.
