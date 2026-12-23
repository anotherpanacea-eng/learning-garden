# 707 · Pip’s sliding scenery

Encounter 5 of [twelve next lessons](../../factory/out/investigate/twelve-next-lessons.md) (LG-147) · Act II, Story Loft · Draft for review, 22 December 2026 · Docs only

Mira wants the painted moon to glide onto the stage and stop at the window mark. Pip keeps sending it sailing past. The player tests three runway mats with the same sled from the same release mark, finds which one stops the moon where Mira wants it, and catches Pip changing two things at once.

The [three-model comparison](https://github.com/anotherpanacea-eng/learning-garden/pull/784) used [the frozen version of 707](https://github.com/anotherpanacea-eng/learning-garden/blob/8038d26f7ef7c9ca60d3e92d4e7cccd49ce54b00/docs/specs/707-pips-sliding-scenery.md). Keep that version for reproducing the comparison. Use the requirements and checks below for the game, including the miller’s release mark in §6. Building needs separate approval. No player trial, curriculum credit, atlas or coverage change is authorised here.

## 1. Rules this slice keeps

Follow [49 §§5 and 8](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md), [666 §2](666-learning-in-the-world.md), [696](696-choose-math-and-reading.md) and the shared rules in [702](702-next-encounters.md) and [705](705-three-table-studies.md).

- **Optional and open.** A closed fold beside the costume rack. The Loft’s show order, magpie, offers, costume rack and exits stay exactly as they are. Every case opens directly from a case picker. Nothing is gated on a previous case, a prerequisite station, a story flag or a correct answer.
- **Visit-only.** All state lives in memory for this opening of the fold. Closing the Loft, changing farm or reloading clears it. No `worldMarks`, `story`, `progress` or Library write. No timer, score, streak, star or tally of attempts.
- **Deterministic model.** The slide distances are a fixed invented table (§3). No physics engine, randomness or real-world claim beyond the direction of the effect.
- **Independent settings.** Read `prefs.math` (`pictures`, `work`, `plan`) and `prefs.reading` (`short`, `longer`, `original`) from `farms.preferences`. Math picks the first case shown. Reading changes wording only. Changing either keeps every placed sled, prediction and result.
- **Access.** Muted play works fully: every sound has a written cue and nothing needs audio. Every drag has a tap and keyboard path (buttons and selects only are fine). Labels and shapes carry meaning, never colour alone. Reduced motion shows the final position without animation. Works offline, in temporary play, and at 320 px wide with no horizontal scroll.

## 2. Where it lives

- Host: `attachLoft` in `dist/world/loft.mjs`. Directly after the costume-rack line, add
  `study(get('stage'), 'sliding-scenery', 'Pip’s sliding scenery', root => mountScenery(root, farms.preferences));`
  so the new fold sits immediately after `#costume-rack` inside `#loft-stage`.
- New files: `dist/world/sliding-scenery-core.mjs` (pure state and table, no DOM), `dist/world/sliding-scenery.mjs` (exports `mountScenery(root, prefs)` and `mountCrate(root, prefs)` for §6), `dist/world/sliding-scenery.css`.
- Add all three to the file list in `scripts/build-world-offline.mjs` beside `costume-rack.*` so the world stays offline-ready.
- Tests: `test/world-sliding-scenery-checks.mjs` (core) and `test/world-sliding-scenery-browser.py` (muted 320 px journey, §8), modelled on the two costume-rack tests.
- Transfer host (§6): the Brook mill dialog `#mill` in `dist/world/index.html`, wired from `attachMill` in `dist/world/mill.mjs` with the same `study()` helper from `workshop.mjs`. The plank job, cart and help there stay untouched.

## 3. The model

A toy runway drawn side-on: a short ramp on the left with two release marks, **high** and **low**, then a level run of 8 numbered tiles (1 to 8). A paper moon rides on a small wooden sled. A mat covers the whole level run. Only the level run after the ramp is compared.

| Mat (label and texture shape) | From the high mark | From the low mark |
| --- | --- | --- |
| Polished board (smooth, straight lines) | stops on tile 6 | stops on tile 3 |
| Felt cloth (soft, wavy lines) | stops on tile 4 | stops on tile 2 |
| Rough rug (bumpy, dotted) | stops on tile 2 | stops on tile 1 |

The sled, moon and ramp never change. Distances are whole tiles. Each run animates the sled down the ramp and along the mat, then stops on its tile. A short arrow labelled **moving** points along the run and a short arrow labelled **friction** points back against it under the sled while it slides. With reduced motion the sled appears on its final tile with both arrows drawn once. Each run writes one line to a `role="status"` region that ends by placing the stop against the current window mark: “Right at the window!”, “Past the window.” or “Short of the window.”, for example “Felt cloth · high mark · stopped on tile 4. Right at the window!” A player who finds the window on any run is told so on that run. A run leaves a labelled marker on its tile. Keep one marker per mat and mark pair: running the same pair again replaces its marker (same tile, since the table is fixed). Three mats can therefore show at most three markers and A close entrance at most six. Markers sharing a tile stack with both labels readable.

## 4. The cases

A case picker (buttons, keyboard reachable) offers **Get ready**, **Three mats**, **Pip’s longer run** and **A close entrance**. Start on **Three mats** for `pictures` and `work`, and on **A close entrance** for `plan`. Switching case keeps each case’s own markers, prediction and choices in visit memory, so switching back restores them exactly.

**Get ready (the hard prerequisites).** Taught on a spare star sled on a plain table, separate from the runway. Covers Pushes & Pulls (`mt_B3W5EfimJw`) and Forces Vocabulary (`mt_GBY8enpzO0`). Three steps, each with a **Next** button:
1. **Push** sends the star sled away from Pip’s paw. An arrow labelled **push** points away.
2. **Pull** on a string brings it back. An arrow labelled **pull** points toward Pip.
3. Pip gives one more push on a rough cloth. The sled slows and stops. Label the arrow along its path **moving** and the short arrow against it **friction**: “The cloth rubs against the sled. That rubbing works against the way it moves.”
Then the player taps **push** or **pull** for two pictured nudges (sled moving away, sled coming toward Pip) and places the **friction** label on one of two arrows. A wrong pick says what the arrow shows and lets them try again. This station is always available and never required.

**Three mats (the full problem).** Mira’s window mark is on tile 4. Ask first: “Which mat will stop the moon at the window?” The player picks one mat as a prediction (or **Not sure**). The prediction stays visible and is never scored. Then the player chooses a mat and presses **Let go from the high mark**. In this case the release mark is fixed at high. Run any mat any number of times. The first run of the predicted mat adds “That was your prediction.” to its line. After all three mats have run, show: “More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.” Then come back to the prediction, without judgement, whatever it was: “You picked the rough rug. It stopped on tile 2, short of the window.”, “You picked the felt cloth. It stopped on tile 4, at the window.”, or for **Not sure**, “You weren’t sure at first. Now the runs show it.” Mira can **Use the felt cloth for the show** (visit-only; the Loft show itself does not change).

**Pip’s longer run (a contrast).** Pip shows two marker cards already on the runway: polished board stopped on tile 6, felt cloth stopped on tile 2. The cards name only the mat and the tile. Neither card, nor any text, says which release mark was used until the player replies. Pip says: “The board slides three times as far!” Offer three replies: **I agree**, **I need to see where you let go** and **That wasn’t fair**, in that order (the fitting replies are second and third, unlike the mat prediction where the fitting mat sits second). Either of the last two reveals that the board went from the high mark and the cloth from the low mark. After the reveal, ask whether Pip changed anything besides the mat, with choices **only the mat**, **the release mark** and **the sled**. (“The mat” alone read as a wrong answer to a question that had just said Pip changed the mat.) **Only the mat** replies “The mat did change. Look at where Pip let go, too.” Choosing **the release mark** explains: “Two things changed. We can’t tell which one made the difference.” The player can then rerun the felt cloth from the high mark (tile 4). Close with: “The board still went farther, but 6 and 4. Three times as far came from changing two things.” **I agree** is accepted as a reply, and Pip asks: “Shall we check where I let go?” leading to the same reveal. Nothing is marked wrong.

**A close entrance (the harder variation).** Mira moves the window mark to tile 3, nearer the wings. Now the player may change the mat and the release mark. Before any run, ask: “Can any mat stop at tile 3 from the high mark?” (choices **Yes**, **No**, **Not sure**). The question and the reply to it must not state the high-mark stops; the reply only invites a test (“Try it and see”). The player finds the stops (6, 4 and 2, so none) by running. Let the player run any mat from either mark. The polished board from the low mark stops on tile 3. Accept it. If a run differs from the player’s most recent run in both mat and mark, note it as Pip would: “That changed the mat and the mark together.” A run is never refused. A second accepted finding: “Felt cloth can’t stop at 3 from either mark (4 or 2).” Once all three mats have run from the high mark, come back to the player’s answer: **Yes** gets “You said yes. The runs show none can from the high mark.” followed by “The low mark is what made tile 3 possible.” if board-low has run, or “Try the low mark too.” if not; **No** gets “You said no. The runs show the same.”; **Not sure** gets “You weren’t sure. Now the runs show it.” Mira keeps whichever setting the player chooses for the rehearsal (visit-only), and her reply places it against the window. A kept setting that misses names the miss and, if the player has already found a hit this visit, names that hit: “Mira keeps the felt cloth from the low mark for the rehearsal. It stops on tile 2, short of the window. The polished board from the low mark stopped right at it.” Keeping is never refused.

## 5. Help

A `details` fold labelled **Check where Pip let go** in every case except Get ready. Inside, a separate worked example on a second star sled with its own little runway, stepped with **Next**:
1. Both mats get a run from the same mark.
2. The only change is the mat.
3. Compare where each stopped.
The player’s runway, markers, prediction and focus are untouched while help is open. Closing help returns focus to the control that opened it. Help never reduces or changes anything else.

## 6. A different use at the mill

A closed fold **Stop the crate** in the Brook mill dialog, mounted by `mountCrate(root, prefs)`. Tell the player before the first run, “The miller sends crates from the top mark. Which mat stops the crate before the flour on tile 4?” Stopping on tile 3 or lower counts as before it. Two unlabeled mats, **Mat A** and **Mat B**, lie beside the chute. Table: from the chute’s top mark, Mat A stops the crate on tile 5 (past the marker) and Mat B on tile 3 (before it). From the middle mark, A on tile 3 and B on tile 2. Keep only the latest run for each mat and release mark. Each marker remembers the settings at release. Changing a toggle alone leaves the results intact. Repeating a run replaces its marker and rechecks the pair at that mark only.

Before running, the player sets up a test with three toggles: **same crate**, **same chute mark** and **only the mat changes**. A fair test compares two runs, so a single run is never labelled fair on its own. A run with all three toggles on reads “Try the other mat from the same mark too” until the other mat also has an all-on run from that mark; then both runs are labelled **fair test**. A run with any toggle off still runs but its marker reads **not a fair comparison** and names what changed. Choosing is a separate step with its own controls: pick **Mat A** or **Mat B**, then one reason from a short list (**it went farthest**, **it looked rough**, **it stopped before the marker**), then press **Give the miller this mat**. Check the comparison before judging the choice.

- With no fair pair yet, tell the player to test both mats from the top mark with the same crate and only the mat changing.
- With a fair pair from the middle alone, keep both fair labels. “That was a fair test. Both mats stopped the crate in time from the middle. The miller starts at the top. Try both mats from there.” Nothing is given yet. The middle results remain visible.
- Once there is a fair pair from the top, use those results even if the player tries the middle afterwards. Accept Mat B with **it stopped before the marker**. For another reason, ask “Where did it stop from the top?” For Mat A with the stopping reason, say “From the top, Mat A stopped on tile 5, past the flour.”

This case is fully supplied. It never refers to the Loft or assumes the player visited it.

## 7. Five tests and claims

    Five tests:
    1 need: Mira wants the moon to stop at the window for the first show, and Pip keeps overshooting.
    2 handle: Choose a mat and a release mark, let the sled go, compare stopping tiles, rerun Pip's unfair pair.
    3 demonstration: A separate star sled runs two mats from one mark, step by step, leaving the player's runway untouched.
    4 different use: At the mill, set up a fair test of two unknown mats to stop a crate before the flour marker.
    5 lasts: later, after separate persistence review. A chosen stage mat stays in the Loft and Mira moves the entrance, needing a different stop. Not built here.

**Candidate topic, not a coverage claim.** S6-II, Friction & Surfaces (`mt_-p_xp4hMvh`, pack `s6-forces-1.json`). The encounter offers comparing one object on several surfaces, more friction slowing a moving object sooner, and using the word friction. Fair testing is practised but no S1 inquiry candidate is named. The table is a model; say so in the grown-up text. No claim about real materials.

**Hard prerequisites (pin `96a7933`).** Pushes & Pulls (`mt_B3W5EfimJw`) and Forces Vocabulary (`mt_GBY8enpzO0`), both taught in Get ready on separate material. Neither has a further pinned hard prerequisite. Upstream Marble `d0e6832` renames Forces Vocabulary to “Early Forces Vocabulary”; the id and edge are unchanged, so keep the pinned name. Marble’s teaching research for this topic stresses the same object across three surfaces, friction as a force opposing motion with arrows, and the comparison as a fair test; all three are in §§3 and 4.

**Spec 49 and 120.** Act II, chapter 4 (the first show): making the town’s first original show. This is a rehearsal prop, so it adds nothing to the act’s offers or ending and reads no story state. Mira is the explorer’s guide companion as the existing Loft code names them; any guide can speak these lines.

## 8. Checks before landing a build

- Core: every mat × mark pair returns the §3 tile. Case switching round-trips state. Pip’s pair is board-high 6 and cloth-low 2. The close entrance accepts board-low only for tile 3. A mill run is labelled fair only when it and a run of the other mat from the same mark both have all three toggles on; a lone all-on run is not. Giving the miller a mat with the fitting reason is refused with zero runs and with only unfair runs, and accepted for Mat B after fair top-mark runs of both mats. A matched middle pair is fair but insufficient. Middle results cannot replace the top pair in either order. After a fair top pair, rerun A from the top with a toggle off. Both top markers lose the fair label and the miller waits. Repeat A with all toggles on to restore the comparison without rerunning B. The middle pair stays unchanged. Repeat runs never add a second marker for the same pair. Pip’s cards expose no release mark before a reply.
- Browser journey, muted, 320 × 640, offline after the world reports ready, reduced motion on:
  open Willowbank, open the Loft, open **Pip’s sliding scenery** with the keyboard, open Get ready and step through, run all three mats in Three mats, use help and confirm the runway markers are unchanged, answer **That wasn’t fair** and pick **the release mark**, rerun the cloth, open A close entrance and run board-low, close and reopen the Loft and confirm the fold starts fresh, then open the mill and complete Stop the crate with one unfair run, then a fair middle pair. Try to give Mat A for stopping before the marker. Check that both runs still say fair and the reply asks for the top mark. Test both mats from the top, reject A for passing tile 4 and give B with the stopping reason. Assert no horizontal scroll and that every status line is readable text.
- Feedback (added 23 December 2026): in Three mats, a felt run says “Right at the window!” on that run; the predicted mat’s first run says “That was your prediction.” once; the closing line names the prediction for every choice. In A close entrance, the answer to the opening question is revisited only after all three high-mark runs, and keeping a setting that misses names the miss and the earlier hit.
- Settings: with `plan` the first case is A close entrance; switching reading mid-case keeps markers.
- Isolation: a second farm and a temporary farm open the fold fresh; saved farm data is byte-identical before and after.
- Existing Loft and mill browser tests still pass.

## 9. Study record

Refreshed 22 December 2026: [Jane LESSONS.md](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) at `c29aa5a` and [Marble data](https://github.com/withmarbleapp/os-taxonomy/tree/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data) at `d0e6832`, both unchanged since the 19 December investigation. Jane’s teach, then guided step, then independent attempt order shapes Get ready, help and the cases. Crosswalk run against `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`, with the supplement’s drift file checked: no drift for this topic. No upstream code, prose or artwork incorporated.
