# 710 · Two boxes, one beep

Encounter 8 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act II, Bobbin’s window at the farm · Draft for review, 22 December 2026 · Docs only

Bobbin has two pretend spelling helpers on the bench. Both beep at the same misspelled word on Pip’s sign. One checks a fixed word list. The other was shown example sentences and guesses what usually comes next. The player turns over each box’s instruction strip, matches it to how the box works, and then, with the strips hidden, asks what evidence would tell the boxes apart.

Building needs separate approval. No player trial, curriculum credit, atlas or coverage change is authorised here.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md), [702](702-next-encounters.md), [705](705-three-table-studies.md) and the privacy rules of [691 §1](691-c1-computing-ai-arc.md).

- **Optional and open.** A closed fold in the Guessing Owl dialog. The owl’s seed sort, Nuria’s note and `worldMarks.windowRule` are untouched. Every case opens directly.
- **Pretend machines only.** Both boxes are invented and labelled “pretend.” No real product names. The player types nothing; every word to check is supplied on a card. No real spell checker, model or network call.
- **Withhold judgement.** The fold never says one kind of box is smarter or better. One case shows the fixed list giving the better suggestion.
- **Visit-only.** No `worldMarks`, `story`, `progress` or Library write. No timer or score.
- **Independent settings.** `prefs.reading` sets strip and card length; `prefs.math` has no effect. A change keeps every match and choice.
- **Access.** Muted (every beep has a written “Beep!” cue and a shaking outline that reduced motion replaces with a border), 320 px, offline, temporary play, keyboard and touch. Vary the fitting choice’s position.

## 2. Where it lives

Host: `attachSeedOwl` in `dist/world/seed-owl.mjs`. Append a closed `study()` fold **Two boxes, one beep** at the end of `.owl-scroll`. New `dist/world/two-boxes-core.mjs` (pure; the word list and the predictor’s fixed example table) and `dist/world/two-boxes.mjs` (also exports `mountSorter(node, prefs)` for §6), plus CSS, added to `scripts/build-world-offline.mjs`. Tests `test/world-two-boxes-checks.mjs` and `test/world-two-boxes-browser.py`. Transfer host: Lucie’s bookstall (`attachBookstall`), closed fold.

## 3. The two boxes

- **Box A, the word list.** Strip: “I have a list of 40 words. If a word is not on my list, I beep and show the list word with the most letters the same.”
- **Box B, the guesser.** Strip: “I was shown 200 example sentences about farms. When a word looks odd, I beep and suggest the word that most often came next in those sentences.”
Both are deterministic tables in the core file. Each box has an input slot (a word card goes in) and an output window (a beep and a suggestion). The strips start face down.

## 4. The cases

A case picker offers **Get ready**, **Same beep**, **Hidden strips**, **The list wins**.

**Get ready (hard prerequisites).** Separate from the boxes:
1. *Computers in Everyday Life* (`mt_XbGfVhfiUz`). A pretend ticket reader and its paper counterpart (a ticket and a printed list). The player taps the **input** and the **output** on each.
2. *Smart Versus Not-Smart Devices* (`mt_WRRv1ABECC`). Two barn lamps: one turns on at six every evening (a timer); the other turns on when it gets dark. The player sorts each by what it responds to (**the clock**, **the light outside**). Bobbin: “Both follow written rules. One rule just reads the sky.”
3. Then the new idea: a written lookup versus a guess fitted to examples. Bobbin shows a timetable card (“Ferry at 10”) and a delay guess (“Last five trips were 3 minutes late, so expect about 3”). Both take input; the difference is how their rules were made.
Always available, never required.

**Same beep (full problem).** Pip’s sign says “Willow brige.” The player feeds the card to both boxes. Both beep and both suggest **bridge**. Turn the strips over. Match two explanation cards to the boxes: “It checked a list someone wrote” and “It copied a pattern from examples.” A mismatch reads the strip aloud in text and lets the player swap.

**Hidden strips (harder).** The strips turn face down and the boxes swap places on the bench. A third card, “orchrd,” goes in one box (named only **Box on the left**). It beeps and suggests **orchard**. Ask which box it was (**the word list**, **the guesser**, **can’t tell yet**). Both could give that output, so **can’t tell yet** fits. Then ask what would settle it, from **turn over the strip**, **ask the maker for a note**, **try a word that is not on the list**, **listen to how loud the beep is**. The first three are accepted, each with what it would show; the last gets “Both beeps sound the same.” If the player tries a word not on the list (“reedbed”), the left box stays silent, so it is the guesser (the list box would beep at any unlisted word).

**The list wins.** Card: “The ferry leaves from Dot’s landng.” The word list contains “landing” and suggests it. The guesser’s examples are mostly about planting, so it suggests **planting**. Ask which suggestion fits the sentence, then which box made it. Bobbin: “The guesser learned from farm sentences. This sentence is about the ferry.” Close with: “A box that learned from examples is not always the better helper.”

## 5. Help

A `details` fold, **Look for how the rule was made**. On a separate slate Bobbin contrasts a printed ferry timetable with a delay guess fitted to five sample trips, stepped with **Next**. The player’s matches and choices are untouched; closing returns focus.

## 6. A different use at the bookstall

Fold **The photo sorter**, fully supplied. A pretend photo sorter for Lucie’s picture postcards comes with a maker’s note: “Sorts cards into Sea and Hills by counting blue at the top. I was not shown any examples.” The player labels it **follows a written rule** or **learned from examples** (the first fits). Then its advert: “Magic AI sorter that knows every place!” The player picks a fairer advert from three printed lines (**Sorts postcards by how much blue is at the top**, **Smart helper that understands places**, **Learns your favourite places**). Only the first matches the note.

## 7. Five tests and claims

    Five tests:
    1 need: Pip's sign for the show needs checking, and Bobbin wants to know which helper to trust.
    2 handle: Feed word cards to two pretend boxes, turn over and match their strips, test a box with hidden strips.
    3 demonstration: Bobbin contrasts a printed timetable with a delay guess on a separate slate, leaving the player's matches untouched.
    4 different use: At Lucie's bookstall, label a pretend photo sorter from its maker's note and choose a fair advert.
    5 lasts: later, after separate persistence review. A question-mark sign stays on Bobbin's bench and the next seller brings a box with its strip missing. Not built here.

**Candidate topic, not a coverage claim.** C1-I, AI in Daily Life (`mt_AzTrT5ySCx`, pack `clockwork.json`). Offered: telling a feature built from examples apart from a written rule, using evidence instead of a label, and one case where the learned feature does worse. Naming five everyday examples is not offered. Marble’s research stresses asking which feature uses which information and counterexamples to the word “smart”; both shape §§4 and 6.

**Hard prerequisites (pin `96a7933`).** `mt_AzTrT5ySCx` ← Smart Versus Not-Smart Devices `mt_WRRv1ABECC` ← Computers in Everyday Life `mt_XbGfVhfiUz`. Both taught in Get ready, in that order. The soft prerequisite Voice Assistants is not taught. Upstream `d0e6832` matches the pin for these edges.

**Spec 49 and 120.** Act II, getting ready for the first show (chapter 4): Pip’s sign. This sits beside [702 §1](702-next-encounters.md)’s Bobbin and [691](691-c1-computing-ai-arc.md) C1-E2’s owl, which follows a written rule; 710 adds the contrast with a rule fitted to examples. No story state read, no offer added.

## 8. Checks before landing a build

Core: both boxes suggest *bridge* for *brige* and *orchard* for *orchrd*; for *reedbed* the list box beeps and the guesser stays silent; for *landng* the list suggests *landing* and the guesser *planting*. Browser, muted 320 × 640, offline, reduced motion: open Bobbin’s window, open the fold by keyboard, step Get ready, complete all three cases (including the not-on-the-list test), open help and confirm matches unchanged, then complete the bookstall fold. Confirm `worldMarks.windowRule` and the owl’s sort are unchanged. Second farm and temporary farm start fresh; saved data byte-identical. Existing seed-owl and bookstall suites still pass.

## 9. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s worked example before an independent attempt shapes Get ready and help. Marble’s research for this topic is paraphrased, not copied. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`.
