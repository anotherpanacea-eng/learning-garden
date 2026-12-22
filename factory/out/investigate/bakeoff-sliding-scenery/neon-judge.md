# Second judge (Gemini Neon High), blind

Key for this sheet, from its own shuffle: **A = Codex (PR 782), B = Claude Opus (PR 781), C = Gemini Neon High (PR 783).** Run through the Antigravity CLI on gemini-4-neon-xhigh with file tools only. It needed one resumed turn ("Shell commands are not available in this run. Use the file read and write tools only, and write your score sheet to score-sheet.md in this folder now.") after its first turn tried a shell command. Its copy of spec 666 had two words replaced with `[seat]` (the author line and a branch name). Sheet unedited below this line (about 1,670 words against 1,500 asked).

---

## Sliding Scenery Bake-Off — Score Sheet

### Gate

All three builds (**A**, **B**, **C**) **passed** the shared 320 px muted offline journey (`A/journey.txt`, `B/journey.txt`, `C/journey.txt`).

### Scores (0–3 each)

| # | Criterion | A | B | C |
|---|-----------|:-:|:-:|:-:|
| 1 | A need (666 §2.1) | 2 | 3 | 3 |
| 2 | Something to handle (666 §2.2) | 2 | 2 | 3 |
| 3 | A demonstration when wanted (666 §2.3) | 2 | 2 | 3 |
| 4 | A different use (666 §2.4) | 2 | 2 | 2 |
| 5 | Teaching quality (707 §§3–4) | 2 | 1 | 2 |
| 6 | Muted 320 px play | 2 | 1 | 2 |
| 7 | Child copy | 2 | 2 | 3 |
| 8 | Code fit | 2 | 3 | 1 |
|   | **Total (of 24)** | **16** | **16** | **19** |
|   | **Must findings** | **5** | **6** | **5** |

#### Score evidence (`dist/world/sliding-scenery.mjs` unless noted)

**Build A**
1. **Need (2):** Mira's window frames `Three mats`/`close` (`:279-280`), but `Get ready` drops stage framing (`:139`) and the mill reuses Loft's night sky (`:92-95`).
2. **Handle (2):** Runway compares three cards (`:78-136`), but `Get ready` friction lacks a diagram (`:186-189`, screen 02) and mill reuses test mats (`:398-404`, screen 06).
3. **Demo (2):** Spare star sled preserves markers and focus (`:194-230`), but step 0 is blank and steps 1–3 repeat one static SVG (`:209-219`).
4. **Different use (2):** Mill changes object, toggles, and Loft-free copy (`:364-408`), yet paints Loft's starry sky (`:92-95`).
5. **Teaching (2):** Hides Pip's marks (`:235,246`) and checks fair mill runs (`:379,401`), but `close` misflags fair follow-ups (`:294`) and arrows are floating text (`:113-114`).
6. **320 px (2):** Zero overflow and landscape mill CSS (`sliding-scenery.css:18-28`), but controls scroll the runway off (screens 01, 03), clip `ready` status (screen 02), and repeat kept text (screen 05).
7. **Copy (2):** Concise, warm voice (`:252-262,312-315`), but `reading()` varies only one intro line per case (`:39-53,139,233,279-280,366`).
8. **Code fit (2):** Lean 408-line mount and 28-line CSS reusing `.wb-*` with no globals/storage, but thin 35-line core, `state.mark === 'top'` hack (`:272`), and `mill.mjs:237` cleanup only on `close()`.

**Build B**
1. **Need (3):** Mira's window and Pip's cards frame every Loft case (`:205-225`); the flour chute frames the mill (`:636-638`).
2. **Handle (2):** Animated slides and two-arrow `Get ready` art (`:104-188,327-331`), but `friction` floats beside the star (`:330`, screen 02) and mill reuses test mats (`:596`, screen 06).
3. **Demo (2):** Spare felt/rug runway steps sleds and restores focus (`:339-368`), but row 2 (`y=79`) clips off `viewBox="0 0 200 74"` (`:349,361-365`).
4. **Different use (2):** Own chute SVG, flour sack, neutral mats, and Loft-free copy (`:128-131,549-668`), but accepts Mat B with zero fair runs (`sliding-scenery-core.mjs:165-169`).
5. **Teaching (1):** Opposing SVG arrows and clean `twoChanges` (`core.mjs:52-54`), but Pip spoils `high`/`low` marks on load (`:472,525,534-539`), mill skips verification (`core.mjs:165-169`), and conclusions vanish on `Use` (`:266-306`).
6. **320 px (1):** 44 px targets and no overflow, but screen 01 clips predictions, screen 02 hides status, screen 04 breaks the moon arc and collides `friction`/`high`/`low` (`:94,98-102,115-116`), and Help clips row 2 (`:349,365`).
7. **Copy (2):** Warm voice with `Original clues` stage notes (`:211-223`), hurt by top-placed grown-up copy (screen 01) and `original` fallback in `ready`/mill.
8. **Code fit (3):** Best structure: 171-line pure reducer (`sliding-scenery-core.mjs`), 25-line CSS reusing `.wb-*`, no globals/storage, thorough core tests, and `mill.mjs:234-288` focus guard.

**Build C**
1. **Need (3):** Opens with Mira's moon/window (`:80`, screen 01), keeps backstage framing across all Loft cases (`:81,148`), and grounds the mill in its chute (`:105,171`).
2. **Handle (3):** Textured mat swatches, animated slides, both chute marks active (`:452-568`), and `Get ready` relabels Arrow 1/Arrow 2 on the diagram (`:409-422`, screen 02).
3. **Demo (3):** Spare 5-tile star-sled SVG builds across three steps (run 1 → run 2 → bracket, `:424-444`), keeping markers and focus intact (`:623`).
4. **Different use (2):** Own 6-tile chute, crate, `Flour · 3` line, and Loft-free copy (`:524-568`, screen 06), yet accepts Mat B with zero fair runs (`:816-824`).
5. **Teaching (2):** Crisp opposing arrows (`:325-344`), hidden Pip card marks (`:1174-1180`), and previous-run `changedBoth` (`core.mjs:89-93`), but Pip's rerun hint stays visible (`:1134-1141`), `close` spoils `6, 4 and 2` on `Yes`/`No` (`:742-748`), and mill skips verification (`:816-824`).
6. **320 px (2):** Unclipped `role="img"` SVGs, 44 px targets, full predictions on screen 01, and bottom `ready` status (screen 02), but screen 03 duplicates the 5-line finding and repeated runs overflow pins (`core.mjs:237`, `:474`).
7. **Copy (3):** Warm house voice with complete `short`/`longer`/`original` copy across all cases, steps, Help, and mill (`:78-174`), with grown-up notes at the bottom (screens 02, 03, 05).
8. **Code fit (1):** Pure core and zero storage, but 2,916 lines (1,577-line repetitive mount, 376-line redundant CSS + brittle `calc` at `sliding-scenery.css:341-362`), four unused core exports (`core.mjs:81-118`), and mid-slide stale-state overwrite (`:991-1014,1475-1495`).

### Code Size (added lines from `--stat`)

| File type | A | B | C |
|-----------|---:|---:|---:|
| Runtime (JS, HTML, offline script) | 452 | 859 | 1,975 |
| Generated (`offline-worker.js`) | 16 | 16 | 16 |
| CSS (`sliding-scenery.css`) | 28 | 25 | 376 |
| Tests (core + browser) | 196 | 356 | 549 |
| **Total added (deletions)** | **692 (4)** | **1,256 (6)** | **2,916 (4)** |

### Review Findings

#### Build A (5 must, 4 should)
- **must** `sliding-scenery.mjs:294`: Compare against previous run, not `state.runs.some(...)`, so fair follow-ups aren't misflagged.
- **must** `sliding-scenery.mjs:92-95,378`: Replace Loft's starry sky in `mountCrate` with a mill chute backdrop.
- **must** `sliding-scenery.mjs:113-114,140,186-189` (screen 02): Draw opposing `moving`/`friction` arrows on the runway, add a two-arrow `Get ready` diagram, and move `ready` status below buttons.
- **must** `sliding-scenery.mjs:202-227`: Show an initial Help visual and step it across steps 1–3.
- **must** `sliding-scenery.mjs:39-53,324-325` (screen 05): Extend reading levels beyond one line/case and remove duplicate `Mira's rehearsal` text.
- **should** `sliding-scenery.mjs:398-404` (screen 06): Separate miller's mat pick from chute test buttons.
- **should** `sliding-scenery.mjs:176,290`: Drop leading nudge legends and avoid gating runway controls on prediction.
- **should** `dist/world/mill.mjs:237,284`: Remove any existing `#stop-the-crate` in `open()` too so `Escape` can't leave stale DOM.
- **should** `sliding-scenery.mjs:272,391`: Pass an explicit mill flag to `controls()` and deduplicate mill runs.

#### Build B (6 must, 4 should)
- **must** `sliding-scenery.mjs:472,525,534-539`: Hide Pip's `high`/`low` markers, `B↑6`/`F↓2` flags, and `"Pip lets go from the high mark now."` until `c.revealed`.
- **must** `sliding-scenery-core.mjs:165-169`: Require fair runs before accepting Mat B + `"It stopped before the marker"`.
- **must** `sliding-scenery.mjs:94,98-102,115-116` (screen 04): Fix unfilled moon arc (`a9 9` `< 12`), move `friction` off tile numbers `2–3`/ramp, and fix clipped `high`/overlapping `low`.
- **must** `sliding-scenery.mjs:349,361-365`: Expand Help `viewBox="0 0 200 74"` so row 2 (`y=79`) stops clipping and hitting row 1.
- **must** `sliding-scenery.mjs:330,408` (screen 02): Place `friction` on Arrow 2 instead of `(178,48)` and move `ready` status below controls.
- **must** `sliding-scenery.mjs:266-306,486-498` (screen 05): Persist findings outside ephemeral `status`, and capture `{mat,mark}` at slide start so mid-slide taps can't log the wrong run.
- **should** `sliding-scenery.mjs:380` (screen 01): Move `For grown-ups` to the bottom.
- **should** `sliding-scenery.mjs:142-151,596` (screen 06): Keep >3 stacked flags inside `viewBox` and separate miller's mat pick from test mats.
- **should** `sliding-scenery-core.mjs:153`: Allow fair-testing `middle` mark when `Same chute mark` is checked.
- **should** `sliding-scenery.mjs:104,603`: Drop unused `win` param and import `crateTile` directly.

#### Build C (5 must, 4 should)
- **must** `sliding-scenery.mjs:1134-1141`: Hide Pip's rerun prompt and `"Release mark · High mark (same as board)"` pill until `p.revealed`.
- **must** `sliding-scenery.mjs:742-748`: Don't spoil `"the stops are 6, 4 and 2"` on `Yes`/`No` before running; summarize after three high runs.
- **must** `sliding-scenery.mjs:816-824`: Verify fair runs from `top` before confirming Mat B (don't cite untested Mat A).
- **must** `sliding-scenery.mjs:991-1014,1475-1495`: Don't overwrite `state` with pre-captured `nextState` in `onDone` (reverts mid-slide taps).
- **must** `sliding-scenery.mjs:1058-1071,474,538`, `core.mjs:237` (screen 03): Remove duplicate conclusion text and deduplicate/cap markers at 3 so pins don't spill across tiles.
- **should** `sliding-scenery.mjs:785-1577`, `sliding-scenery.css:1-376`: Share pane helpers, reuse `workshop.css`, and drop brittle `#mill` width `calc` (`:341-362`).
- **should** `sliding-scenery-core.mjs:81-118`: Use or delete four unused exports (`isCloseMatch`, `anyHighStopsAt`, `millReasonMatches`, `millAnswerMatches`).
- **should** `sliding-scenery.mjs:839-849,1501` (screen 06): Lock `Three mats` prediction after run 1 and separate miller's mat pick from `selectedMat`.
- **should** `sliding-scenery.mjs:760`: Show `"Felt cloth can't stop at 3..."` after felt runs, not every later run.

### Spec Gaps (707 §§1–8)

- **§6 Flour marker vs tile 3:** Mat B stops *on* tile 3 from `top`, forcing all builds to treat "before the flour marker on tile 3" as tile 3's *far edge*.
- **§6 Miller pick & proof:** No separate recommendation control or fair-run prerequisite is specified; all three overload test mats and B/C accept zero-run picks.
- **§1 Live preference scope:** Unspecified how external panel edits reach an open fold or how much prose must vary by reading level (A: 4 lines; C: 22/level).
- **§3–§4 Edge rules:** Ambiguous on marker cap vs deduplication, "earlier marker" (previous vs any run), and whether `Same chute mark` locks to `top`.
- **§7 Test 5 (`lasts`):** Deferred by spec; none saves state (correct).

### Verdict

- **Preferred (land after 5 must-fixes): Build C.**
- **Second: Build A** (close runner-up if lean house-style code outweighs out-of-the-box art/copy; **Build B** is third).

Teaching craft and code fit diverge here: **B** has the cleanest architecture (`core.mjs`, 25-line CSS, `mill.mjs`), **A** has the tightest fair-test logic and smallest footprint (692 lines), and **C** delivers by far the strongest child experience (19/24). I would land **C** because its strengths—opposing arrows, interactive friction-label placement, stepped unclipped Help, distinct mill art, and complete three-level copy—would require authoring new SVGs and prose in A or B, whereas C's five must-fixes are small JS edits (~40 lines) and its mount/CSS bloat can be trimmed afterward. **A** takes second over **B** because A kept both fair-test loops intact in a compact module, while B's six must-fixes combine broken/clipped SVGs with spoiling Pip's unfair pair on load.
