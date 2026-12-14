# Three ways to improve one visit

**Willowbank · 14 December 2026.** This experiment informs assignments for [the factory](../../../docs/specs/667-task-factory.md). The [lesson brief](../../lesson-brief.md) carries the creative challenge forward.

## What the workers saw

One fresh context per participant, with the same three tasks in one prompt. Each received [the ribbon rules](../../../dist/world/ribbon-core.mjs), [the jar rules](../../../dist/world/birthday-core.mjs), [the Loft](../../../dist/world/loft.mjs), [offer rules](../../../dist/world/loft-core.mjs) and [garden observations](../../../dist/world/garden-core.mjs) from [the common revision](https://github.com/anotherpanacea-eng/learning-garden/tree/6d4bc40b2e4bcdce49969355d27626b2e7c869b3). The brief omitted other answers and tests and instructed participants to work without execution.

1. Pitch an optional ten-minute visit at Bramble’s gate using an existing ribbon tune or a borrowed example. Include a surprising response, a worked example, silent play, a fresh start and a different use on return.
2. Implement a standalone, renderer-free [late-ducks recipe](../../../docs/specs/673-late-ducks.md) using the actual birthday module. The counter and saving remain outside the exercise. Include two independent visits, a corrected example and early exit.
3. Identify up to two actionable findings in the current Loft. Give a reproduction, correction and regression check. Distinguish evidence from design preference.

A separate Codex reader received the answers without names, shuffled independently for each task. The comparison favors visible consequences and reasons to try again in the pitch, correct behavior and ease of integration in the code, and reproducible user impact in the audit. No points for length or volume. A design preference is a hypothesis until someone plays it.

## What to keep

### Bramble’s gate

The reader preferred the Codex pitch. Fold the tune into a bow for Pip’s tail. Slide the strip, fold again and watch which colours touch. Ask Pip to wag and the bow comes undone backwards. In an optional morning variation a magpie borrows one square, changing whether a knot hangs in the middle. Let the player choose that variation without claiming to detect sleep. Work on a copy, lend a strip to visitors and give the only square back if the bird takes it.

Keep the explicit keyboard focus and still steps from Gemini’s counter-ribbon game. Keep Opus’s mirror joke when the tune reads identically backwards. Don’t solve the game for that player or limit visitors to watching a demo.

**A revision before building.** Red, blue, gold twice always gives one matching pair when folded end to end, however far you rotate it. Ask which *colour* will match. Let the player aim for a different colour and see it named on the loop. With a single colour, try the wag straight away. Would a player with sound off try another fold unprompted to change Pip’s bow? We have no playtest evidence for this pitch.

### A recipe for the two late ducks

Each unedited module passed 81 command steps in total across six local sequences. This covers the exercise only. The same Node probe compared returned values with an independent calculation, changed snapshots, checked a second visit and exercised jar limits, whole batches, demo cancellation, unknown commands and closure. None needed a correction to pass.

The reader narrowly preferred Gemini’s explicit demonstration steps and exits. Try that sequence first if a build is admitted. Opus’s compact transitions were easy to follow, though a name suggesting equal quantities was misleading. Codex reused the portion data but parsed command strings to do it. A working exercise still leaves the host controls, rendering, keyboard focus, return and offline checks in [673](../../../docs/specs/673-late-ducks.md). Follow its host boundary. No additional shared module is implied.

### Story Loft

The reader preferred the Codex audit for its teaching examples. The coordinator replayed the following cases in local Chrome on the pinned game with a temporary farm. These checks covered one browser.

| Report | Observed on replay | Smallest follow-up |
| --- | --- | --- |
| Gemini | Read the old map, offer a show in temporary play and reopen the Loft. Dot repeats her invitation to meet Pip’s replacement. The magpie stays hidden. | Give temporary visitors a line about the current show. Preserve the return on a kept farm. |
| Opus and Gemini | Use Enter to remove the last coin or cup, or add cup eight. After rendering, keyboard focus lands on the page body in all three cases. | Check focus before disabling the button. Move it to an enabled neighbour if needed. |
| Codex | Choose Tea under Audience. Both morning entries say no check. The example still describes a zero and a missing note. | Name the Morning plan in the example. Leave Tea selected. |
| Codex and Opus | The arrival message repeats at five, seven, eight and even zero cups after the guests arrive. Opus suggested naming spare cups. | Announce the entrance once, keep six seats and acknowledge spares. Check both directions through six. |

These are observations of the existing game and proposed corrections. No game change or learning claim follows from the trial.

## Next dispatch

Try Gemini on a bounded prototype or a search for a counterexample alongside its curriculum work. Try Opus on a complete small interaction against a reviewed contract, including a regression test. This comparison did not measure production integration or test authorship. Codex owns the integration and checks what each proposal actually changes in play. Keep independent review separate from invention. Use the creative exchange for an unsettled mechanic and skip parallel drafting for routine work.

This was one comparison with one blind reader from the same model family as one participant. Opus 5.5 and Gemini 4 Neon High returned the combined brief in roughly 97 and 252 seconds through different command-line clients. The Codex worker returned within 37 seconds of preparing the brief. The clocks include different setup costs. They cannot establish a speed or cost ranking. The next useful evidence is how much repair a real build needs and whether a player voluntarily tries the second move.
