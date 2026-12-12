# 622 · The lights of Willowbank

An art and interaction pass on the [621 preview](621-valley-preview.md). The player should be able to see something they made in the place where it belongs. Keep it on the preview branch. The owner chooses what art can ship. No public game cutover, no change to the household record.

## The first screen

From the farmhouse doorstep you can see a weathered barn, a neighbour and a softly bubbling cauldron. The moonpetals and acorns should look collectible at phone size. The small traveller in a blue coat and a gold hat needs a recognisable silhouette against both the grass and the road. Give the traveller a grounded walk and a still resting pose. Preserve the first arrow until the matching action is ready. Keep the thumbstick and action under separate thumbs. Use the warm ink, rounded forms, morning light and overhead perspective of the [art brief](../world-art-pass.md). No external images, tracking or personal material at runtime.

Use the existing Tiled ground and obstacle data as the sole movement geometry. Soften path edges, shade tree clusters, vary the garden beds, dress the shore and leave the main routes clear. Illustrate solid houses on their actual footprints. Keep repairs, neighbours and items anchored to the existing action points. Offset large pictures where needed so the guide, pickup and actor read separately. Distinguish an unrepaired barn, a repaired barn and the chosen paint colour. Preserve all five repairs, the selected business signs, the broom, the ferry and the egg. Foliage, roofs and foreground detail must not obscure the hero or an action.

## The player gets to see the change

- Make the ten-stop map a legible travel aid. Each destination keeps its name and a touch or keyboard target. Give the player a direct way back to walking. The errand guidance stays distinct from the repair guide. The player can still choose any destination, craft or explore on a fully mended farm, and visit the earlier site via the 621 handoff.
- During a delivery, show the player's colour and the recipient in the world. A compact caption or a dismissible scene may replace the full sheet. Leave the map closed or small enough to see the result. Pip the fox welcomes the lantern at the café. Dot, the ladybug postmaster, welcomes the pennant at the landing. Keep the colour names in accessible text. When the light comes on or the flag catches wind, the change must survive closing the scene, changing farms and coming back.
- At dusk a small boat finds its way home in the glow of the lights. Offer sleep and the way back to play. Show the morning light and both placements afterward. Keep the current immediate save before any flourish. Replay, skip or dismissal never writes another reward or advances time. No wall clock, penalties or gate on travel.
- Still mode under reduced motion. No wait required to continue. Retain the mute control. Do not leave a delayed callback, movement or an old caption running after switching farms, closing an overlay or leaving the page.

## Implementation and checks

Use original artwork generated for this game in Gemini and authored canvas or vector details. Keep originals and keyed intermediates outside git. Fit the local sprites to the 2× art budget, at most 2048 px per atlas edge. Attribute sources and describe the packing step with the selected art. Use the existing scene renderer and static offline generation. Avoid per-frame terrain redraws or repacking. New art must be included in the verified world generation. Preserve walking and interactions when optional decoration is unavailable.

Compare opening, daylight, dusk and next morning in landscape and narrow portrait. Exercise saved and temporary visits, keyboard and touch, still mode, closures, wrong turns, both repair states and real offline reload. Check the actual Phaser scene, visible placement colours and guide handoff. Re-run affected world checks and the source runner on the integrated candidate. Report Chromium separately from physical iPad Safari. A private preview can have unfinished secondary art. Report it candidly.

## Curriculum and story boundary

This changes presentation and feedback. The [Act I](120-keeper-of-the-ways.md) errands precede the supper and do not advance it. The player still measures water for the barn and can try another recipe later. No new lesson or proficiency evidence. Retain [621’s study and hard-edge crosswalk](621-valley-preview.md#teaching-and-story) for M1, M3 and M5, including the pictured model, contrast, optional help, new use and return of [49 §§5 and 8](49-six-act-curriculum.md). Same December 12 upstream checks, Jane LESSONS.md at a5c5a7384cbb6decff698eb0b386067444a33dde and Marble data/teaching-research.json at d0e68328407b5c60a45f1e40bc0ef3a4e601284e. Design references only. No changes to pinned dependencies, learner data or locks.
