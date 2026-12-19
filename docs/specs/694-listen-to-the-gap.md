# 694 · Listen to the gap

[Custody #2130](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2130) · Design for an optional Act I encounter. **The build and final player copy are on hold for §6.** This change adds no gameplay, save fields, art or curriculum credit.

## 1. Dot's question

In [the storm film](693-storm-film-pilot.md), Dot counts from the flash to the rumble. Did a longer wait mean the next wait had to be longer too? Let the player try a guess, see how it worked out and find out what two counts alone can tell them.

In [the Keeper story](120-keeper-of-the-ways.md), the opening on Page 1 gives us a place to do this without sending anybody on a new errand. Offer **Listen to the gap** beside Ember's song. Keep the song immediately playable. No film, sound, timed response, prior visit or answer is required. Leaving the activity never blocks the story, a destination or a song.

At game [97e1a0ce](https://github.com/anotherpanacea-eng/learning-garden/tree/97e1a0ce87b039a7d97110b8d0218e3658389365), `dist/world/storm-film.mjs` has three passive waits of 0.6, 2 and 3 seconds. `first-page.mjs` calls `singInRain` in `storm-song.mjs`, which uses the picture in `storm-window.mjs` and four native song controls. Use a separate practice strip at that window. Its whole beats are new illustrated examples, never a transcript of the film.

## 2. The first visit

Follow the [weather study](https://github.com/anotherpanacea-eng/learning-garden/blob/97e1a0ce87b039a7d97110b8d0218e3658389365/factory/out/investigate/neon-weather-storms-20261218.md#L25-L45). Labels here describe the proposed interaction for review. They await the source check in §6.

1. **Compare.** Give the observer a fixed spot. Each picture represents one flash at one distance. Explain that the light gets to Dot before the sound. In the picture, the farther the sound has to travel, the longer Dot waits. Start each row with a steady **Flash** badge. Reveal one numbered beat per second. Show **Rumble!** with the last number. Keep the two strips and counts in view together. Ask which flash was farther away with choices **A**, **B**, **Same**. Start with A at 1 and B at 3. For a different choice, point to the extra two beats in B's row. Allow a replay, another answer or moving on. Offer optional extra comparisons after step 5 with 3 then 1 and 2 then 2, so no single position or automatic trend works.
2. **Guess.** With the 1 and 3 still in view, ask for a prediction for C relative to B. Offer **Shorter than 3**, **About 3** or **Longer than 3**. Echo the chosen guess in a short line beside B before the test starts. Every choice leads to the same test. Leave the result hidden. The player can also skip the guess and watch.
3. **Count.** Play C from the beginning. Keep each new numeral visible as the row grows through **1 · 2 · 3 · 4 · 5**. Only now compare five with three. For a shorter guess, show the two extra beats instead of a shorter row. For about the same, align the first three and point out the remaining two. For longer, show the extra beats beyond three. The guess concerned the direction of change, never the exact count. With no guess, show only the comparison. No score or judgment of the guess.
4. **Can we be sure?** Ask a separate question about real storms. If the second wait is longer than the first, must the third be longer than the second? Offer **Yes, always** and **No, not for sure**. For “No”, affirm uncertainty. For “Yes”, ask the player to test that rule before explaining the result. A different flash can come from another part of the storm. The comparison concerns individual flashes and does not establish the storm's direction. A successful guess still leaves this question open.
5. **Try a different ending.** For “Yes”, play a second illustrated example. For “No”, offer it as an optional check. Show **1 → 4 → 2**. The wait first rose from one beat to four, then dropped from four to two. Count all three visibly. The last flash in this example was closer than the second. Return to the question and explain why the next wait is uncertain. Keep both examples available so the player can point to the increase in each and their different endings. A bare 4 → 2 pair would omit the increase the question depends on.

**Show me** uses a spare card. Dot follows the two beats in one row, then four in the other. She lines up their starts, points to the extra two beats and identifies the farther flash in her pair. Back restores the player's phase, rows, guess, feedback and focus on Show me. Leave the answer in the player's own trial to the player.

## 3. A different use on a later visit

In a later slice, on a clear visit in the valley (`dist/world/valley.mjs`), let the player locate the farther of two workers by the delay between a visible mallet strike and its **Knock!** caption. Use illustrated close-ups and deliberately stretched delays. Explain that these drawings let us compare waits, without representing the real valley's scale or the audibility of a distant mallet. Start the count at contact, with a steady **Strike** badge. Hold the viewpoint fixed. Use equally sized pictures, identical swings, and no distance labels before the choice. If enabled, play both captions' sound cues at equal volume so loudness cannot give away the answer. Give one worker a one-beat delay and the other four. Swap their order on another round. After the choice, show both strips and reveal their positions in the valley. See whether the player reuses the wait without a storm prompt. No real-time tapping or hearing required. This follow-up needs its own review and remains open to a first-time visitor. No saved flag unlocks it.

The farm saucers belong to a separate **Rain & Puddles** proposal. It can compare identical starting marks and exposure with only the clear lid changed. Evaporation never tests the sight-to-sound comparison. No farm controls or saucer logic belong in this build.

## 4. What counts as teaching

[Spec 666](666-learning-in-the-world.md) §2 and [spec 49](49-six-act-curriculum.md) §§5 and 8 apply. This first visit can support a limited comparison. It cannot establish coverage of Thunder & Lightning.

```text
Five tests:
1 need: Dot needs to know what her counts let her predict.
2 handle: Deferred. Choosing a guess and watching the count do not manipulate the interval.
3 demonstration: Dot compares 2 and 4 on her own card and hands the player's attempt back intact.
4 different use: Deferred to the clear-day mallet encounter in §3. Verify transfer in play.
5 lasts: Deferred. No lasting mark, saved result or changed greeting in this visit-only slice.
```

The story slot is Act I. The [weather triage](https://github.com/anotherpanacea-eng/learning-garden/blob/97e1a0ce87b039a7d97110b8d0218e3658389365/factory/out/topic-triage/s7-weather-1.json) proposes **S7-II** for the topic. An early observation can invite curiosity without advancing a lesson or certifying prerequisites. The [strand guide](../six-act-strands.md) reserves fuller forecast reasoning for S7-IV and cautions against safety advice from models in S7-VI.

| Pinned Marble topic | Direct hard prerequisites | What is missing |
| --- | --- | --- |
| Thunder & Lightning `mt_BO_AHGLCk0` | Storm Safety and Cloud Types | The strip compares delays only. The origin of lightning and the two prerequisite lessons remain separate. |
| Storm Safety `mt_4pLvMN8uzL` | None | Unassigned. Requires independently reviewed teaching. |
| Cloud Types `mt_IhWzO4sQPg` | Rain & Puddles | Unassigned. A sky illustration cannot supply cloud identification practice. |
| Rain & Puddles `mt_TlLE4cZgOr` | None | Indirect prerequisite. The separate saucer idea leaves the rain formation link open. |

## 5. How it should behave

Use a renderer-free core following [spec 620](620-world-core-split.md). Keep timing and interaction in the presenter. The core compares integer counts, stores nothing and never infers the motion of the storm. Use these behavior checks instead of a second store for examples.

| Check | Expected behavior |
| --- | --- |
| Compare 1/3, 3/1, 2/2 | Second, first, equal respectively. Show the absolute difference, including zero. |
| Guess shorter, about the same or longer against 3 | Acknowledge each without revealing C. In whole-beat examples “about” means the same displayed count. Test 2, 3 and 5 as shorter, equal and longer in the core. The opening always reveals 5. |
| Answer the certainty question | Either answer is independent of the guess. Check the guaranteed and optional routes to 1/4/2. |
| Invalid inputs | Reject missing or malformed trials, counts outside integers 1–10, nonfinite values, unknown choices and choices from another phase. Return explicit invalid-trial, invalid-beats or invalid-choice results without throwing or advancing. |
| Rapid replay and help | One active sequence. Space all lightning onsets by at least 3,000 ms, including help, replay and reopen within this visit. Measure onset to onset, including the time spent counting. A new onset also waits for the previous rumble. Test 2,999 and 3,000 ms after a completed short run. Reject reversed or nonfinite times. |

- Use a small steady cue. No bright flare, pulsing or full-screen change. Never prefill future numbers. Space onsets using a shared monotonic clock for the visit, including the spare example. Hide, exit and cancellation silence pending sounds and stop pending callbacks. When interrupted mid-count, preserve prior completed rows and the guess, and offer to replay the interrupted row from its start. Never dump missed beats on return.
- Playable with sound off and reduced motion together. Keep captions, stable numerals and a readable summary when each count finishes. Use native controls, visible keyboard focus and a coherent reading order. Keep each prompt and its choices together, scroll replies into view and keep targets at least 44 × 44 CSS pixels. Test at 320 × 568 and 568 × 320 without horizontal overflow.
- Pause any pending song reply while the strip is active. Keep Ember's tune intact. Back restores the song controls and focus to the strip opener. Leaving the window drops trial state. Add no save, progress, account or analytics fields.
- Before a future build lands, exercise the table in unit tests and the whole interaction in a muted keyboard and touch browser journey. Cover both answers, help mid-try, repeat taps, hiding and reopening, song continuity, leaving early, no farm writes and offline replay. Include new assets in the world manifest and regenerate the worker.

## 6. Review required before implementation

1. **Before any build, final player wording or child trial**, file a separate NOAA/NWS review of the model, demonstration, uncertainty wording, imagery and film context against [the science of thunder](https://www.weather.gov/safety/lightning-science-thunder) and [lightning safety guidance](https://www.weather.gov/safety/lightning-tips). This design review does not clear that gate. No distance conversion, storm tracking, all-clear timer, observation of a real storm from a window or presentation of the story's shelter as real guidance. Keep safety instruction in its own reviewed encounter.
2. **Before the same work**, record explicit support plans for both direct prerequisites and the indirect dependency, or obtain and document an owner exception under spec 49 §8. A source check alone cannot teach either prerequisite. No coverage change follows from this spec.
3. **Before release**, file the independent three-provider content review under `docs/reviews/` and separately verify the implemented encounter. Test any later transfer or persistent change in its own slice.

Sources checked on 18 December 2026. [Jane's lesson guide](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) informed the separate worked example. [Marble's teaching research](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) suggested counting the delay. We limit the inference to individual events and test uncertainty separately. The crosswalk uses the game's [pinned dependencies](https://github.com/withmarbleapp/os-taxonomy/blob/96a7933754af672e1bfdbf7ecb05c325860c6e0d/data/dependencies.json). No upstream prose, code, grading or progression rules are incorporated.
