# 706 · Turn over the front page

Encounter 4 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act IV, the Gazette · Draft for review, 22 December 2026 · Docs only

The *Willowbank Gazette* is trying a sorting board that promises “stories you will like.” Bramble’s board has shown the miller’s storm story all week. The librarian’s story is still in print, face down under the pile. The player steps through pretend readers’ weeks, turns the board over, and tests whether the board responds to a reader’s reasons or only to what they opened first.

This is the visit-only first table trial of [691](691-c1-computing-ai-arc.md) C1-E4. It adds one test 691 lacks: two readers who open the same story for different reasons. It writes no `worldMarks.gazetteBoth` and adds none of 691’s privacy toggles. Building needs separate approval. No player trial, curriculum credit, atlas or coverage change is authorised here.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md), [702](702-next-encounters.md) and [705](705-three-table-studies.md).

- **Optional and open.** A closed fold among the Gazette’s other studies. The Paris label, headlines, meeting and offers stay as they are. Every case opens directly. Nothing is gated on a prior case, the Get ready station, story state or a right answer.
- **Fictional readers only.** Bramble, the baker, the orchard keeper and Rowan. The player operates their pretend choices. The player is never a reader: no record of what the player opens, prefers or reads, in the fold or anywhere else. No real platform names.
- **Visit-only.** State lives in memory for this opening. No `worldMarks`, `story`, `progress` or Library write. No timer, score or tally.
- **Deterministic rule.** One declared rule, printed on the board’s back: “Each day show one more story like the first one opened, until the front is full of that kind.” No randomness.
- **Independent settings.** `prefs.math` picks the first case (`pictures` and `work`: One reader’s week; `plan`: Two readers, two reasons). Use the case picker to switch without losing either board. Reading changes the prompts while keeping the headlines, predictions and card positions.
- **Access.** Muted, 320 px, offline, temporary play, reduced motion, keyboard and touch. Card sides and piles carry text labels. Turning a card over is a button. Vary the position of the fitting choice between questions; keep it stable within a question.

## 2. Where it lives

Host: `mountGazette` in `dist/world/act-four-gazette.mjs`. After the existing `study(... 'lantern-time' ...)` line add `study(root, 'front-page', 'Turn over the front page', node => mountFrontPage(node, prefs))`. New `dist/world/front-page-core.mjs` (pure) and `dist/world/front-page.mjs` (DOM, also exports `mountRack(node, prefs)` for §6), plus CSS. Add to `scripts/build-world-offline.mjs`. Tests: `test/world-front-page-checks.mjs` and `test/world-front-page-browser.py`. Transfer host: Lucie’s bookstall dialog from `attachBookstall` in `dist/world/bookstall.mjs`, as a closed `study()` fold.

**Bookstall visits (706, 708, 709, 710).** Put the closed studies after `#book-desk` when the desk opens successfully. Hide them during Help, Sources and Nile cards without losing the attempt. The dialog survives closing, so remove the studies in `cleanUp()` and mount afresh with `farms.preferences` on the next visit.

**Reading.** In each fold, start the local Reading control from `prefs.reading`, as in `lantern-time.mjs`. Offer short prompts, fuller directions or the original character’s wording. Keep the evidence and work in place. Never write the choice back to the farm.

## 3. The model

Six fictional story cards, three on each side of Act IV’s argument. Storm side: **Just a bad storm, says miller** (S1), **Rain gauge overflowed** (S2), **Biggest storm in years** (S3). Worse side: **We made it worse, says librarian** (W1), **Old map shows a marsh** (W2), **Orchard corner always wet** (W3). Each card shows its headline and a shape badge (cloud for S, puddle for W) so sides are never colour-only. Headlines S1 and W1 are the Gazette’s own (`content.headlines`).

A reader’s week starts with S1 and W1 on the front. The player opens one for the reader. **Next day** adds the second story from that side on day 2. On day 3 its third story replaces the other side’s headline. Show the rest of the week together (“Days 3 to 5 · the same three stories”). **Turn the board over** always shows every card off the front in the **hidden pile**, each labelled “still in print.”

## 4. The cases

A case picker offers **Get ready**, **One reader’s week**, **Two readers, two reasons**.

**Get ready (hard prerequisites, on a spare sorting bench).** Three short steps with **Next**, separate from the board. Each step carries its own heading in all three reading choices (find the input and output; follow the reader’s rules in order; read the scan log), so the first step’s heading never stays on the later two:
1. *Computers in Everyday Life* (`mt_XbGfVhfiUz`). Bobbin sorts a tray of seed cards by hand. Beside it a pretend card reader reads a printed mark and drops each card into a tray. The player taps the **input** (the card) and the **output** (the tray it lands in) on the reader. The task says “Tap what goes in. Then tap where it comes out.” Each tapped tile gains a caption, **Input** or **Output**, and once both are found the reply names them: “The card is the input. The left tray is the output.”
2. *Step-by-Step Instructions* (`mt__p5n8z5soJ`). Put stars on the left, even if they also have a stripe. Read down and stop at the first match. “Star? Put it left. Stripe? Put it right. Otherwise put it in the middle.” Step through four cards (plain, stripe, star, striped star). Swap the first two lines and rerun. Only the striped star moves, from left to right.
3. *Data and Information for Computers* (`mt_kH1DzOPsXG`). A scan log line reads “Card 3 · star · left.” Which can the log tell us: **why Bobbin starred it**, **which tray card 3 went to**, or **both**? Only the tray. Explain: “The log records what was scanned. It can’t tell what Bobbin was thinking.”
Always available, never required.

**One reader’s week (full problem).** Prompt the player to open S1 for Bramble on day 1. Before advancing, the player predicts what the front will show on day 3 (choices: **both sides**, **only storm stories**, **only the librarian’s side**). Step to the end of the week. On day 3 the reply comes back to that prediction in its own words before moving on, for example “You predicted both sides. By day 3 the storm stories have pushed the librarian’s story off the front.” The same sentence stays under the prediction for the rest of the case. Then ask: “Where did the librarian’s story go?” (**the Gazette stopped printing it**, **Bramble said no to it**, **the board hid it**). Turn the board over to check. Then ask what the hidden pile shows about Bramble: **that she opened the miller’s story first**, **that she disagrees with the librarian**, **nothing at all**. The first fits (the last withholds too much: only the miller’s story could start this run under the printed rule); explain that a missing story says nothing about whether anyone agreed. Finally reverse the opening (Bramble opens W1) and rerun the week; the front fills with W cards and the storm stories go under.

**Two readers, two reasons (harder).** The baker opens S1 because he agrees with the miller. The orchard keeper opens S1 because she wants to argue with it. Both reasons are printed on their reader cards. The player predicts how the boards will compare on day 5 (same, different, can’t tell). Run both weeks: identical boards. The reply comes back to the prediction (“First run: you predicted different fronts. Both showed the same three storm stories, even with different reasons.”). The sentence kept under the prediction names the first run, so it stays true after a swap, and after the swap a player who predicted **different** hears that the fronts now differ only because one opening changed. Then the player may swap the first opening on **one** board only. Rerun: the boards now differ. Ask: “What does this board respond to?” **the reader’s reason**, **both**, **the first story opened**. The last fits. A player who picks **both** or **the reader’s reason** is shown the two boards from the first run side by side: different reasons, same board. Point to the printed rule, which uses only the opening. Nothing is marked wrong.

**Predictions after the reveal.** A locked prediction waits outlined, not filled. Once the run answers it, only a prediction that held fills green; a missed one turns cream with a dashed border, and **can’t tell** stays outlined. The sentence under the prediction says what happened, so the difference is never colour-only. Starting a new week clears it.

## 5. Help

A `details` fold, **Look under the first card**. Pip traces Rowan’s week on a separate board about songs and recipes (Rowan opens a song card first; recipes go under), stepped with **Next**. The player’s boards, predictions and focus are untouched. Closing returns focus to the opener.

## 6. A different use at the bookstall

Fold **The rack that repeats** at Lucie’s bookstall, fully supplied. A pretend shelf rack follows “Show more of the first kind of book sampled.” A reader sampled a dragon book first; the rack’s three front slots show only dragon books for two sample weeks. The player picks **one slot to rotate** through other kinds (poems in week one, maps in week two) and reruns two sample weeks. Accept any of the three slots. Ask when another kind appears (**week one only**, **week two only**, **both weeks**) and how many dragon slots it takes each week (**one**, **two**, **all three**). Point to the rotated slot in both weeks. Never mentions the Gazette.

## 7. Five tests and claims

    Five tests:
    1 need: The Gazette must decide whether its new board helps readers see both explanations of the flood.
    2 handle: Open the miller’s story for Bramble, advance days, turn the board over, reverse her opening and swap one reader’s opening in the pair.
    3 demonstration: Pip traces Rowan's week on a separate songs-and-recipes board, leaving the player's boards untouched.
    4 different use: At Lucie's bookstall, rotate one slot of a repeating rack and check two sample weeks.
    5 lasts: later, after separate persistence review: 691's two-story pin and Léon's fresh week. Not built here.

**Candidate topic, not a coverage claim.** C1-III, Recommendation Systems and Filter Bubbles (`mt_EedcpioR0v`, pack `c1-w3-1.json`). Offered: a suggestion following a declared rule over recorded activity; a narrowing selection; the difference between “shown more” and “true” or “agreed with.” Marble’s research cautions against claiming every user ends in a bubble; the fold says “this board,” never “all apps.” 691’s second candidate (`mt_HopZomN12L`) is not offered here.

**Hard prerequisites (pin `96a7933`).** `mt_EedcpioR0v` ← Data and Information for Computers `mt_kH1DzOPsXG` ← Step-by-Step Instructions `mt__p5n8z5soJ` ← Computers in Everyday Life `mt_XbGfVhfiUz`. All three taught in Get ready on separate material. Upstream `d0e6832` drops the edge from Computers in Everyday Life into Step-by-Step Instructions; keep the pinned chain.

**Spec 49 and 120.** Act IV, chapter 3: the Gazette prints both explanations side by side. This fold shows how a board could stop that from happening. It reads no story state, adds no meeting offer and never says which explanation is right.

## 8. Checks before landing a build

Core: day-1 front is S1 and W1; day 2 keeps both and adds S2 or W2 to match the opening, days 3 to 5 show only that side’s three cards, and the hidden pile always holds the rest; swapping one reader’s opening changes only that board; reasons never change any board. Browser, muted 320 × 640, offline, reduced motion: open the Gazette, open the fold by keyboard, step Get ready (three different headings; Input and Output captions appear only when tapped), run Bramble’s week, switch reading without losing the prediction, check the day 3 reply names the prediction and a missed one is not filled green while a held one is, turn the board over, reverse the opening, run both readers (the reply names the prediction), swap one, open help and confirm boards unchanged, then complete the bookstall fold. Reopen the stall and check the rack starts fresh. With `plan` check that the paired readers open first. Second farm and temporary farm open fresh; saved farm data byte-identical. Existing Gazette and bookstall suites still pass.

## 9. Study record

Refreshed 22 December 2026: Jane `LESSONS.md` at `c29aa5a` and Marble data at `d0e6832`, unchanged since 19 December. Jane’s worked example before an attempt shapes Get ready and help. Marble’s research for this topic (fictional records, a declared rule, a narrowing loop, an option to seek other sources) is studied and paraphrased; none is copied. Crosswalk against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`.
