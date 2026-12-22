# Build record · claude seat

```text
Seat: claude
Order id: SLICE-BUILD-scenery-claude
Kit pin / spec pin / base commit: cf7f6a4a / 8038d26f / cf7f6a4a (branch started at the kit pin)
Head commit: aa1059cf0bbac74667abe9871a18f6dbdc10aee4 for all code and test runs; this record is the only later commit
Started / finished (UTC), and wall-clock minutes spent: 13:10 / 13:57, about 47 minutes
Shared journey: fail at test/world-sliding-scenery-journey-browser.py line 65 (choose), reached from pips_run line 136
Own browser test: test/world-sliding-scenery-browser.py pass (three runs)
Costume-rack browser, mill browser, run-checks.mjs: pass, pass, pass (400 source suites)
Files added or changed (git diff --stat against the kit pin):
 dist/world/index.html                 |   1 +
 dist/world/loft.mjs                   |   2 +
 dist/world/mill.mjs                   |  18 +-
 dist/world/offline-worker.js          |  20 +-
 dist/world/sliding-scenery-core.mjs   | 171 +++++++++
 dist/world/sliding-scenery.css        |  25 ++
 dist/world/sliding-scenery.mjs        | 668 ++++++++++++++++++++++++++++++++++
 scripts/build-world-offline.mjs       |   1 +
 test/world-sliding-scenery-browser.py | 237 ++++++++++++
 test/world-sliding-scenery-checks.mjs | 119 ++++++
 10 files changed, 1256 insertions(+), 6 deletions(-)
Places where spec 707, the hook contract or the journey were unclear, and what you did: see below
Anything left unbuilt: see below
```

## Where the shared journey fails, and why

The hook contract says mat buttons are `[data-mat=…]` and that every `[data-marker]`
also carries `data-mat`. The journey's `choose(pane, 'mat', value)` looks up
`pane.locator('[data-mat=felt]')` and calls `is_visible()`, which is strict in
Playwright. In **Pip's longer run** the supplied felt-cloth marker (707 §4) is already
in the pane when the journey chooses the felt cloth, so the locator matches the button
and the marker and Playwright raises a strict-mode error. The same collision would
happen in the mill, where the journey chooses Mat A again after an unfair Mat A marker
exists, and chooses Mat B after a Mat B marker exists. Any build that follows the
contract hits it, so this is a contract-versus-journey disagreement. I did not edit the
journey or bend the markup around it.

Evidence that the rest of the journey passes: a scratch copy of the journey with only
line 64 changed to `pane.locator(f'[data-{hook}={value}]:not([data-marker])')` passed
end to end twice at the final head (four Loft cases, help, reading switch, mill
transfer, two isolated farms, offline at 320 px). The copy was not committed.

## Readings I chose where the text left room

- **Pip's replies.** 707 §4 says "The last reveals…" and then gives **That wasn't fair**
  its own follow-up. I read it as: **I need to see where you let go** and **That
  wasn't fair** both reveal the two marks; **That wasn't fair** also asks what Pip
  changed; **I agree** gets Pip's "Shall we check where I let go?" and a **Yes, let's
  check** button to the same reveal. The "what did Pip change" choices appear after
  any reveal. Nothing is marked wrong.
- **Markers.** One marker per mat and mark in a case; running the same pair again
  moves its marker to the end. Pip's rerun of felt from the high mark therefore sits
  beside the supplied felt-low card (three markers, as the journey expects).
- **Pip's case** offers only the board and felt mats, from the fixed high mark.
- **Use for the show.** The `[data-use]` button names the chosen mat ("Use the felt
  cloth for the show" when felt is chosen) because the contract says Mira keeps the
  player's setting.
- **Prediction** can change until the first run, then the other choices are disabled.
- **Reading.** Short, Full story and Original clues; Original adds Mira's or Pip's own
  note. Status lines are the same in every reading. Reading appears in both folds.
- **Help** uses felt cloth and rough rug from the low mark on a separate star sled, so
  it does not show the answer to either window.
- **Mill toggles.** Ticking **same chute mark** locks the mark to the top mark. A run
  with any toggle off uses the table tile and its marker reads "not a fair comparison ·
  changed: …" naming the unticked parts. The reason reply checks the chosen mat at the
  top mark: Mat B is accepted; Mat A with "it stopped before the marker" says it went
  past the flour; the other two reasons ask "What did the fair test show?".
- **Mill placement.** A closed fold at the foot of the mill dialog made the existing
  mill test fail (the landscape dialog must fit without scrolling). The closed summary
  now sits in the dialog's heading row; opened, it takes a full row under the heading.
  The fold is rebuilt on every mill opening (visit-only). The mill no longer moves
  focus to the plank slider after loading if the player has already moved into the
  crate fold; this fixed a race where the first Enter on the fold's summary was lost.
- No sound was added, so no written cues were needed.

## Left unbuilt

Nothing from 707 §§1 to 6. Test 5 (a lasting stage mat) is out of scope by the spec.
