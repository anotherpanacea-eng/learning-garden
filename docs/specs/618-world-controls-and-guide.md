# 618 · World controls and the next-step guide

Draft for review, written with its build in the same pull request. The owner played the production world on a phone and an iPad after the Home cutover ([spec 617](617-world-home-cutover.md)) and named three problems: it looks weak, nothing explains what to do, and the action button sits beside the thumbstick instead of under the other thumb. This spec covers the second and third problems and the rendering part of the first. The art itself stays with the art pass ([spec 610 §15](610-world-on-an-engine.md#15-art-and-audio-pipeline) and the art-pack work).

No teaching content, recipe, save format or story beat changes. The guide reads the existing round state; it adds no saved field.

## Two thumbs

The map fills the screen and the controls float over it.

- Thumbstick bottom-left, unchanged in size and behaviour.
- The context action becomes a large round button bottom-right (112 px, 96 px on narrow screens), under the right thumb. It appears only when something is in reach, as before.
- The bag counts and the short world messages sit centred along the bottom edge.
- The sound toggle moves to the header beside the grown-up panel button and Help. It keeps its label, "Mute world sounds", and still silences tones and speech. Before this change it sat bottom-right, where it read as the action slot and as a read-aloud button.
- The floating bars, the guide and the messages let taps through to the map. Only buttons take touches.

## The guide line

A line near the top of the screen says the next thing to do, with a read-aloud button (shown when the device has a local English voice). A small arrow bounces above the place to go. When that place is off screen, the arrow sits on the edge of the view, pointing the way. The arrow hides exactly when its target is the thing the action button offers, so the hand-off has no gap.

`nextStep(round, seen)` in `cauldron-core.mjs` returns a step code; the UI maps codes to words. `seen` is the set of places whose request the player opened during this visit. It is not saved, and it starts empty whenever a farm or a fresh visit is entered.

| Round state | Code | Says (shortened) | Arrow points to |
| --- | --- | --- | --- |
| Barn request not yet opened | `first-visit` | Dragons knocked the barn down! Talk to the neighbour. | The barn |
| Another place's request not yet opened | `visit` | Someone at the cottage needs help. | That place |
| Recipe still missing ingredients | `gather` | Find 🌸🌸 🌰 for the barn potion. | Nearest pickup of any missing kind |
| Bag holds the recipe | `mix` | Mix the potion at the cauldron. | The cauldron |
| Potion ready | `deliver` | Take the mending potion to the barn. | The place it is for |
| Every place mended, no broom | `coven` | Find the coven in town. | The coven |
| Broom, no egg | `egg` | Fly over the water to the island. | The egg |
| Everything done | `free` | Explore and repaint anything you like. | Nothing |

The spoken version names ingredients in words instead of pictures.

## First visit

With no saved farm on the device, the world opens straight into play. The farm picker opens on start only when saved farms exist or the farm list could not be read. "Keep this farm" in the grown-up panel still saves a visit. Browser checks wait on `document.body.dataset.visit` (`picking` or `playing`).

## Sharp drawing and a closer view

The canvas draws at the device pixel ratio, capped at 2, and the camera zoom keeps world sizes in CSS pixels. Shapes, the hero, building drawings and text markers become sharp on Retina screens. The 48 px placeholder tiles stay soft until the art pass supplies 2× tiles. A software WebGL renderer (SwiftShader, llvmpipe) stays at one canvas pixel per CSS pixel, because it cannot fill four times the pixels at a playable frame rate. That keeps Chromium emulation close to its earlier speed, and it means the browser suites don't exercise the Retina path. Screens whose shorter side is over 560 CSS px show the world up to 1.4× closer. The hero draws above building drawings and below the emoji markers.

`window.__worldWalk()` now reports the camera's world view (`x`, `y`, `width`, `height` in world units) and its `zoom`.

## Checks

- `test/world-guide-checks.mjs`: the step sequence through one full barn repair, then coven, egg and free play.
- World browser suites: first visits no longer tap "Just explore". `tap_world` walks toward a far target until it is on screen, as a player would, and refuses a point that a control covers. The layout assertion checks the thumbstick's corner instead of a canvas above it. The farm suite brings a tab to the front before walking it, because a background tab stops drawing frames.

## Not in this change

Art, hero walk animation, sound design, the guide's wording review by a child, and a physical iPad check. The owner's household play remains the gate for judging whether the world brings children back.
