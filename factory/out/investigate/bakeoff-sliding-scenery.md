# One encounter, three builders

**Bake-off report · 22 December 2026.** Claude Opus, Codex and Gemini Neon High each built [spec 707](https://github.com/anotherpanacea-eng/learning-garden/pull/777), Pip’s sliding scenery, alone and from the same pins ([kit](../../orders/bakeoff-sliding-scenery/README.md)). Two judges from different vendors scored anonymised bundles on [the rubric](../../orders/bakeoff-sliding-scenery/rubric.md) without the key. Their sheets: [Fable 5.2](bakeoff-sliding-scenery/fable-judge.md) and [Neon High](bakeoff-sliding-scenery/neon-judge.md). This is one encounter and two readings. Treat it as a first data point, not a ranking of models.

## Results

| Seat | PR | Lines added | Minutes (self-reported) | Shared journey | Fable total / musts | Neon total / musts | Rank (Fable, Neon) |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| Claude Opus | [#781](https://github.com/anotherpanacea-eng/learning-garden/pull/781) | 1,256 | 47 | pass on the revised journey | 18 / 2 | 16 / 6 | 2nd, 3rd |
| Codex (gpt-6.3-astra) | [#782](https://github.com/anotherpanacea-eng/learning-garden/pull/782) | 692 | 14, then checks | pass | **22 / 0** | 16 / 5 | **1st**, 2nd |
| Gemini (gemini-4-neon-xhigh) | [#783](https://github.com/anotherpanacea-eng/learning-garden/pull/783) | 2,916 | 21 | pass | 17 / 2 | **19** / 5 | 3rd, **1st** |

The judges disagree on the winner. Fable put Codex first, then Claude. Neon put Gemini first, then Codex. Codex is the only build that is first or second on both sheets. The Neon judge chose its own vendor’s build. The Fable judge did not choose Claude’s. One trial cannot separate taste from self-preference, so this report leans on the findings the two judges agree on.

## What both judges found

They read the same code differently but reported the same facts.

- **Pip’s unfair pair.** The spec’s key teaching beat is that the child catches Pip changing two things. The Claude build shows both release marks before the child replies, which announces the answer. Both judges made this a must. Codex and Gemini hide the marks. Neon notes Gemini still shows a rerun hint early.
- **The mill’s fair test.** Claude and Gemini accept “it stopped before the marker” for Mat B before any fair run. Codex requires the runs. Both judges flagged this.
- **The close entrance.** Gemini answers “the stops are 6, 4 and 2” before the child runs anything. Both made it a must.
- **Phone width.** Claude’s runway labels (“friction”, “high”, “low”) collide at 320 px. Gemini’s panes run 3,000 to 4,400 px tall and print the finding twice. Codex reads most cleanly to Fable; Neon found some of its status lines clipped too.
- **Help.** Codex’s worked example repeats one picture with changing words. Claude’s and Gemini’s step the picture. Neon found Claude’s second row clipped.
- **Code.** Claude has the clearest structure: a pure reducer with thorough tests. Codex is half its size with a thin core. Gemini’s core is sound, but the mount runs to 1,577 lines, the CSS to 376, and it rebuilds the SVG on every frame.
- **Art and copy.** Gemini has the richest pictures and the only fully written three reading levels. Codex varies about one line per case.

## Recommendation

**Send Codex’s build (#782) to ordinary Codex review and landing.** Each judge’s must list for it is small and local. Fable found no musts. Neon found five, mostly art and help pictures. Port two ideas from the others while fixing it: a stepped picture for help, and opposing arrows drawn on the runway. Close #781 and #783 unmerged and keep their branches for reference. The owner decides.

**Which seat for what, provisionally:**

| Kind of work | Seat | Why, from this trial |
| --- | --- | --- |
| Encounter builds where the logic carries the lesson | Codex | Kept both teaching beats (the unfair pair and the fair-run proof) in the smallest code |
| Core state, regression tests, kit and journey review | Claude | Best structure and tests. It also found the kit’s own test bug and explained it. It missed the unfair-pair beat, so a Claude build needs a beat-by-beat check against the spec |
| Pictures, three-level copy, help visuals | Gemini | Strongest child-facing material, but two answer spoilers and four times the code. Use it as a pass over another seat’s build or as a prototype, not as the sole builder |
| Judging | Two vendors, plus a fact checklist | The facts agreed and the weightings did not. Score the spec’s teaching beats as yes or no before any holistic score |

## What the kit got wrong

- **The shared journey checked mechanics, not teaching.** All three passed although two gave answers away. Next time, freeze behavioural checks for each teaching beat before building. For example: Pip’s cards name no release mark before a reply; the mill reason is refused before two fair top-mark runs; nothing states the high-mark stops before a run.
- **A test bug cost the first seat.** The journey’s `choose()` also matched markers that carry `data-mat`. Claude’s build stopped and reported it instead of bending its markup. I fixed the line and re-pinned the kit for Codex and Gemini. Claude’s unchanged build passes the revised journey.
- **The hook contract put `data-mark` on Pip’s markers from the start.** Gemini kept the attribute but hid the text. Claude showed it. The contract may have nudged toward the spoiler.
- **The conditions were unequal.** Claude ran in a cloud thread. Codex and Gemini ran in sandboxed command line tools with auto-approval on the owner’s Mac, because auto mode would not lift the sandbox. Gemini’s tool kept only a 26-line transcript. Claude’s build also noticed that a closed fold at the foot of the mill dialog fails the existing mill test’s landscape check. That was not passed to the later seats.

## Spec 707 points for its review

Both judges hit the same gaps. In §6, Mat B stops *on* tile 3 while the marker is “before the flour marker on tile 3”. The miller’s pick has no separate control and no fair-run prerequisite. The spec doesn’t say whether markers are capped at three or each run adds one, or whether “an earlier marker” means the previous run or any run.
