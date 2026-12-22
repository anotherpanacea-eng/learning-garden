Seat: Claude (combined build, after the bake-off)
Spec pin: 707 at 02adce5c (PR 777, revised after the bake-off builds)
Base: Codex build, PR 782 head 798dee05 (on kit f9d2d7ed, main 008737a1)
Art and copy source: Gemini build, PR 783 head ff3021ab

## What came from where

- **Codex (structure and teaching beats).** Module layout, the `line`-style reading helper, case panes, the hidden Pip marks until a reply, the prediction-first panel, the separate finding line, the mill mount after the plank takes focus, and the short-landscape mill layout.
- **Gemini (pictures and words).** Mat swatches and track textures (board lines, felt waves, rug dots), the moon sled, star sled, crate and paw art, the cream runway with window and high/low ramp marks, the mill chute, the push, pull, moving and friction arrows drawn in the pictures, the Get ready step pictures, nudge pictures and the two-arrow friction quiz, the stepped help example, the marker cards with swatches, and the three reading levels, trimmed to house length.
- **Left out of Gemini on purpose.** The close-entrance reply that states the high-mark stops before any run (the reply is now "Try it and see"), the mill reason accepted with no runs, the finding printed twice, unbounded markers, the SVG rebuilt every animation frame (now drawn once and moved with the Web Animations API), and the rerun hint shown before Pip's reveal.

## Changes for revised 707

- One marker per mat and mark; a repeat moves its marker to the end (`record()`).
- "That changed the mat and the mark together" compares with the most recent run only.
- Pip's cards carry no `data-mark` and no mark in their text until a reply.
- Mill: flour marker on tile 4; "before" means tile 3 or lower. Giving the miller a mat is its own step (`[data-give-mat]`, `[data-reason]`, `[data-give]`), refused until both mats have a fair top-mark run, then "What did the fair test show?" for the wrong reasons, "Look again" for Mat A and acceptance for Mat B. Reasons are in 707's order, fitting one last.

## New in neither build

- The help example is two lanes, each with its own ramp and the same release mark, built one step at a time.
- The mill gets its own backdrop (plank wall and a millwheel) and a flour-sack marker in place of the Loft's night sky.
- Arrow labels have a light halo so they stay readable over the window line.

## Tests

`test/world-sliding-scenery-checks.mjs` and `test/world-sliding-scenery-browser.py` rewritten for revised 707. The shared journey `test/world-sliding-scenery-journey-browser.py` updated for the revision (the bake-off copy stays frozen on PR 778), and the hook contract updated with the three mill hooks.
