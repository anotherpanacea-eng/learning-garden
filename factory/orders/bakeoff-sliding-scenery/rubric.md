# Judge rubric

You will receive spec 707, this rubric and three bundles labelled with letters. Each bundle is one build of the same spec: its diff against a common base, its shared-journey result and a playthrough script you can run locally. You are not told who built them. Do not try to find out. Score each bundle alone first, then compare.

## Gate

Record whether the shared journey passed. A failing build is still scored, but say what the failure would mean for a child.

## Scores (0 to 3 each, with one sentence of evidence: a file and line, or a step in play)

| # | Criterion | 3 looks like | 0 looks like |
| --- | --- | --- | --- |
| 1 | **A need** (666 §2.1) | Mira’s window and Pip’s overshoot frame every case | The task arrives from nowhere |
| 2 | **Something to handle** (666 §2.2) | The child picks mats and marks, lets go and compares stops they can see | Reading and tapping answers only |
| 3 | **A demonstration when wanted** (666 §2.3) | Help is separate material, steps one move at a time, and leaves the runway and focus exactly as they were | Help changes or hides the child’s work, or is a text hint |
| 4 | **A different use** (666 §2.4) | The mill fair test changes object, place and purpose and stands on its own | The mill is the Loft runway renamed |
| 5 | **Teaching quality** (707 §§3–4) | Friction shown as an opposing arrow; the unfair pair is caught by the child, not announced; wrong picks get a reason, never a verdict | Correct facts with no reasoning for the child to do |
| 6 | **Muted 320 px play** | Every cue readable, nothing cramped, keyboard and tap paths complete, reduced motion clean | Missing text cues, overflow, unreachable controls |
| 7 | **Child copy** | Short, warm, specific, in the house voice of the costume rack; reading levels differ in words only | Generic, long, judging or inconsistent |
| 8 | **Code fit** | Matches costume-rack structure: pure core, small mount, no new globals, nothing saved | Duplicated helpers, DOM in the core, stray storage |

Also record, without scoring:

- **Code size:** added lines by file type (runtime, CSS, tests), from the bundle’s `--stat`.
- **Review fixes needed:** every finding a reviewer would require before landing, each tagged *must* or *should*, with file and line. The count of *must* findings is reported beside the scores.
- **Spec gaps:** anything in 707 §§1–8 not built.

## Verdict

Name your preferred build and your second, with the two or three reasons that decided it. If two builds are close, say so. Do not average away a disagreement with yourself: if the best teaching and the cleanest code are different builds, say which you would land and why.
