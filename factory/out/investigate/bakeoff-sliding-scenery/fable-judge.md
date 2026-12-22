# First judge (Fable 5.2), blind

Key for this sheet: **A = Claude Opus (PR 781), B = Codex (PR 782), C = Gemini Neon High (PR 783).** Line numbers are lines of each build's `build.patch`.

**Restored.** The first commit of this file kept only its heading because of a bug in the copy step. The sheet below is the judge's complete, unedited output, recovered byte-for-byte from the judging folder (`score-sheet.md`, 113 lines). The key above is from the shuffle that `bundle.py` wrote for this judge.

---

# Score sheet: spec 707, builds A, B, C

Line numbers are lines of each build's `build.patch`. "Screen N" is `screens/0N.png`. I read the patches and screens only; I did not apply or run any build.

## Gate

All three pass the shared journey (`journey.txt`: pass).

## Scores (0 to 3)

| # | Criterion | A | B | C |
| --- | --- | --- | --- | --- |
| 1 | A need | 2 | 3 | 3 |
| 2 | Something to handle | 3 | 3 | 3 |
| 3 | Demonstration when wanted | 3 | 2 | 2 |
| 4 | A different use | 2 | 3 | 2 |
| 5 | Teaching quality | 2 | 3 | 2 |
| 6 | Muted 320 px play | 2 | 3 | 2 |
| 7 | Child copy | 2 | 3 | 2 |
| 8 | Code fit | 2 | 2 | 1 |
| | **Total (of 24)** | **18** | **22** | **17** |
| | **Must findings** | **2** | **0** | **2** |

Evidence, one line per score:

**A**
1. Mats and close intros carry Mira and Pip (L556–568), but the Pip pane drops the window for "Pip lets go from the high mark now" (L827).
2. Mat and mark buttons, release, flags and a marker list (L828–853, L888).
3. Separate star sled on felt and rug from the low mark; the sled sits at the start, then moves, then compares (L583–588, L716); step lives in core, runway untouched.
4. Stands alone with crate, chute and miller, but the reason is accepted with no run made (L310–313).
5. Wrong picks get reasons (L602–606, L637–638), but Pip's release marks are printed before the child replies (L891, flags L502; screen 4 list).
6. Runway text is 9.5–12 units in a 360-wide SVG; "friction" collides with the tile numbers and flags (screen 4).
7. Clear and kind, though "longer" lines are instructions more than voice (L557, L580).
8. Pure reducer core (L215–269), but it rewrites the mill's own focus logic (L72–78).

**B**
1. Every runway shows "Mira's window · tile N" in a stage picture, and intros name the overshoot (L275, L485–486).
2. Predict, choose, let go, numbered flags and cards (L472–482, L324–329; screen 1).
3. Separate star sled, focus returns to the summary (L397), but all three steps draw the same finished picture, so only the words step (L408–417).
4. Reason is accepted only after both mats ran fair from the top; otherwise it sends the child back to test (L596–600).
5. Marks hidden on Pip's cards until the child replies (`secret`, L327, L434); each wrong pick gets a reason (L455–456, L381–387).
6. Large labels, full-width controls, one status line per case (screens 1, 2, 6).
7. Short and warm: "Pip goes too far! Mira needs the moon on tile 4." (L486).
8. Smallest by far, but the core mutates state (L144–147) and much visit state lives in view closures (L565–566, L580).

**C**
1. A persistent Mira lead line plus window badge in each case (L984, L1860).
2. Swatched mat buttons, marks, release, pins and cards (L1880–1915).
3. Separate example, one lane added per step (L1297–1299), but it is dots on a diagram; no sled is seen to run.
4. Stands alone, but tells the child "in a fair test, Mat B stopped…" whether or not one was run (L1719–1720).
5. Pip's marks are hidden until reveal (L2109–2114), but answering the close-entrance question hands over "the stops are 6, 4 and 2" before any run (L1643–1647).
6. Pages run 3,800–4,400 px at 320 wide; the finding is shown twice (screen 3); SVG text at 8–9.5 units (L1350, L1360).
7. Three full registers; "longer" is long and directive ("Look closely before answering", L1028); em dashes and stage-cue prose in "original" (L1048–1053).
8. Pure core, but a 1,577-line mount that rebuilds the whole SVG by `innerHTML` on every animation frame (L1898–1907).

## Size (added lines, from `stat.txt`)

| | A | B | C |
| --- | --- | --- | --- |
| Runtime (core + mount + wiring) | 171 + 668 + 22 = 861 | 35 + 408 + 9 = 452 | 389 + 1,577 + 9 = 1,975 |
| CSS | 25 | 28 | 376 |
| Tests | 356 | 196 | 549 |
| Generated offline worker | 20 | 20 | 20 |
| Total insertions | 1,256 | 692 | 2,916 |

## Review fixes needed

**A**
- **must** L891, L502: Pip's marker list and flags show "high mark" and "low mark" from the start. The unfair pair is announced, not caught. Hide marks until reveal.
- **must** L310–313, L987: "It stopped before the marker" with Mat B gets "Mat B stopped the crate on tile 3" even with no run. Require fair top-mark runs first.
- should L72–78: restore the mill's original focus and scroll behaviour; the spec says the plank job stays untouched.
- should L453–456, L469–470: enlarge runway labels; "friction" and "low" overlap other marks at 320 px (screen 4).
- should L887: status text is reassigned on every paint, including reading switches, which can re-announce.
- should L197–199: two-changes note compares only with the last run, not any earlier marker.
- should L895–896: "Use the … for the show" is offered for any mat before any run.

**B**
- should L408–417: help should show one move per step (start, run, compare), not the end state three times.
- should L53: the mill fold is added on every `open()` without removing a stale one first; `close()` may return early, so a duplicate `#stop-the-crate` looks possible. I could not confirm without `mill.mjs`.
- should L286, L587: only the last three markers are kept, but findings read hidden ones (L500, L512).
- should L372, L385–388: the friction label is placed with text buttons after the picture is cleared; draw the two arrows.
- should L433–464 (screen 4): in Pip's case the release button sits far below the runway; move the runway beside it.
- should L179–189: the `:has()` landscape rule restyles the mill dialog; confirm against the existing mill test.
- should L130–155, L793–823: core `slide` throws on an unknown mat, and the core test is thin (30 lines).

**C**
- **must** L1643–1647: "No — … the stops are 6, 4 and 2" gives a verdict and the data before any run. Reply without the stops.
- **must** L1719–1720: claims a fair-test result that may not exist. Gate on fair top-mark runs.
- should L1963–1966 with L1586–1591: the finding is rendered twice (screen 3).
- should L356, L383: markers grow without limit on repeat runs; dedupe per mat and mark.
- should L326–331: the prediction can be changed after runs.
- should L1623: "where he let go" genders Pip; other copy does not.
- should L1898–1907: stop rebuilding the SVG each frame.
- should L982–1079: cut copy and CSS (376 lines) to house scale.

## Spec gaps

- **All three:** the mill's "same crate" toggle is a declaration only; no second crate exists. None gates anything on a correct answer. I could not check §8 settings and isolation beyond the shared journey.
- **A:** §4 Pip's reveal is pre-empted. §2 "plank job untouched" is bent.
- **B:** §4 "place the friction label on one of two arrows" is reduced to two text buttons. §5 stepping is words only. Controls stay hidden until a prediction is made (L491, L497), stricter than "ask first".
- **C:** §3 "up to three markers" becomes an unbounded list. §4 prediction is not held once runs start.

## Verdict

**Preferred: B. Second: A.**

1. B is the only build where the child catches Pip's unfair pair and the only one where the mill reason must rest on runs the child actually made. Those are the two points the rubric weights most in teaching and transfer, and A and C each fail one or both.
2. B reads best on a 320 px phone: large in-picture labels, short lines, one status region per case. A's runway text is too small and C's panes are very long.
3. B is about half the size of A and a quarter of C, with no must findings.

A and B are not close on teaching, but they disagree on code. A has the cleanest structure: an immutable, well-tested reducer and the best worked example. I would still land B, because A's two musts change what the child learns, while B's fixes are local. If B lands, port A's stepped help example and consider moving B's view-held state into the core.

C is third. Its core is sound and it hides Pip's marks correctly, but its size, duplicated output and the answer given away in the close entrance would cost the most review time.
