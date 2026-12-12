# 622 · The lights of Willowbank

An art and interaction pass on the [621 preview](621-valley-preview.md). The player should be able to see something they made in the place where it belongs. Stack the draft PR on the 621 preview branch in #566 and keep both unmerged into main until the owner approves the art and separately requests a release. The owner chooses what art can ship. No public game cutover, no change to the household record.

## The first screen

From the farmhouse doorstep you can see a weathered barn, a neighbour and a softly bubbling cauldron. The moonpetals and acorns should look collectible at phone size. The small traveller in a blue coat and a gold hat (constant across schools, with magic colours reserved for effects) needs a recognisable silhouette against both the grass and the road. Give the traveller a grounded walk and a still resting pose. Preserve the first arrow until the matching action is ready. Keep the thumbstick and action under separate thumbs. Use the warm ink, rounded forms, morning light and overhead perspective of the [art brief](../world-art-pass.md). No external images, tracking or personal material at runtime.

Use the existing Tiled ground and obstacle data as the sole movement geometry. Soften path edges, shade tree clusters, vary the garden beds, dress the shore and leave the main routes clear. Illustrate solid houses on their actual footprints. Keep repairs, neighbours and items anchored to the existing action points. Offset large pictures where needed so the guide, pickup and actor read separately. Distinguish an unrepaired barn, a repaired barn and the chosen paint colour. Preserve all five repairs, the selected business signs, the broom, the ferry and the egg. Foliage, roofs and foreground detail must not obscure the hero or an action.

## The player gets to see the change

- Make the ten-stop map a legible travel aid. Each destination keeps its name and a touch or keyboard target. Give the player a direct way back to walking. The errand guidance stays distinct from the repair guide. The player can still choose any destination, craft or explore on a fully mended farm, and visit the earlier site via the 621 handoff.
- During a delivery, show the player's colour and the recipient in the world. A compact caption or a dismissible scene may replace the full sheet. Leave the map closed or small enough to see the result. Pip the fox welcomes the lantern at the café. Dot, the ladybug postmaster, welcomes the pennant at the landing. Keep the colour names in accessible text. When the light comes on or the flag catches wind, the change must survive closing the scene, changing farms and coming back.
- At dusk a visiting boat, separate from the repairable one, finds its way home in the glow of the lights. Offer sleep and the way back to play. Show the morning light and both placements afterward. Keep the current immediate save before any flourish. Replay, skip or dismissal never writes another reward or advances time. No wall clock, penalties or gate on travel.
- Still mode under reduced motion. Focus the continue button on a caption, then return focus to the map button or the next action. No wait required to continue. Retain the mute control. Do not leave a delayed callback, movement or an old caption running after switching farms, closing an overlay or leaving the page.

## Implementation and checks

Use original artwork generated for this game in Gemini and authored canvas or vector details. Keep originals and keyed intermediates outside git. Fit the local sprites to the 2× art budget, at most 2048 px per atlas edge. Attribute sources and describe the packing step with the selected art. Use the existing scene renderer and static offline generation. Avoid per-frame terrain redraws or repacking. New art must be included in the verified world generation. Preserve walking and interactions when optional decoration is unavailable.

Run one journey from opening to the next morning, sampling landscape and narrow portrait frames. Exercise saved and temporary visits, keyboard and touch, still mode, closures, wrong turns, both repair states and real offline reload. Check the actual Phaser scene, visible placement colours and guide handoff. Re-run affected world checks and the source runner on the integrated candidate. Report Chromium separately from physical iPad Safari. A private preview can have unfinished secondary art. Report it candidly.

## Curriculum and story boundary

This changes presentation and feedback. The [Act I](120-keeper-of-the-ways.md) errands precede the supper and do not advance it. The player still measures water for the barn and can try another recipe later. No new lesson or proficiency evidence. Retain [621’s study and hard-edge crosswalk](621-valley-preview.md#teaching-and-story) for M1, M3 and M5, including the pictured model, contrast, optional help, new use and return of [49 §§5 and 8](49-six-act-curriculum.md). Same December 12 upstream checks, Jane LESSONS.md at a5c5a7384cbb6decff698eb0b386067444a33dde and Marble data/teaching-research.json at d0e68328407b5c60a45f1e40bc0ef3a4e601284e. Design references only. No changes to pinned dependencies, learner data or locks.

## Second look at the pictures and the way home

Follow-up within the painted preview. Play showed where the close-up pictures and the walking scene disagreed. Keep the same requests, actors, places, recipe controls, saves, refund rules and paired errands. These changes affect how existing actions look and read.

### In the yard

The pot in the grass has a copper rim, dark enamel and a moon on its belly. Keep that pot when it opens. Give the player a close-up with the planted yard behind it and a dish for the request. Make the pot itself a drop target alongside its counts. Let each ingredient fall into the pot, the water stream from the jug, and the stir send a ripple through the surface. Show what happened on a miss, such as a great blue splash after too much water, and let a successful potion catch the colour of the chosen school. Let the player see the bottle after reopening. An empty pot has no water. The town with all repairs finished has no outstanding potion request.

Keep [612](612-world-first-cauldron-round.md)’s request, bag, removable contents, straight-sided jugs and marks together. Ingredients in motion are decoration. Only the existing pictures, counts and calibrated jug marks show quantity. Do not imply a fraction of a round pot is the measure. Distinguish a selected fill from a pour and the attempted amount from an emptied pot after a miss. Keep the current controls for tap, drag, keyboard, help and retry. An interrupted drag commits nothing. Effects must be interruptible, and a quick next action must work normally.

### On the road

- Give the lantern and pennant a little illustrated work surface on the farm and mill captions. Show the material changing into the chosen colour and the action that follows it. Carry that colour into the greeting and the map. Place the tiny finished lantern and flag clear of place labels, retain their names in text, and avoid asking for an errand already finished at dusk.
- Keep the walking arrow for repairs as in 621 and the reviewed opening. When a craft is in hand, give the map its own plainly visible destination cue. Explain the difference in Help. Close walking Help on opening a map or arrival. Do not leave a visible, unreachable control standing over the scene.
- If the player visits a different stop with a craft in hand, lead the caption with the local picture and invitation. Retain a separate way to see the delivery destination and continue there. At the right stop or after handoff, keep the delivery or greeting first. Make any local action in the later stacked stops easy to find when integrating. Never lose a draft, spend a second item or advance the time on travel.
- Give the marsh arrival a landing under both boots. The mill stream should pass under a little crossing where the shells are. Keep the same Tiled position, water boundary and pickup coordinates. Distinguish shallow wading from the deep lake.

### Checks on this pass

All art is local and original. A missing illustration cannot block a control. Keep the pictures separate from game state. Still mode responds to the live preference. Closing, page exit and switching farms end any effect. No sound when muted. Keep controls at least 44 CSS pixels in both orientations. Check the smallest phone layout, tablet and keyboard, with no horizontal overflow or hidden required action. Preserve the guide, the separate copy and recovery path, and the portable rules. Exercise a drop into the picture, a cancel, refund and retry, different jug and school, all craft colour choices, a detour with a delivery, visible finished colours at dusk, and the next morning offline. This pass adds no new learning capability. The same curriculum crosswalk and study above apply.

## Clear paths on a small screen

Walking the painted preview on a short phone exposed two intercepted taps. At 568 × 320 the map takes the last moonpetal and the thumbstick takes the pot. A walk to the northern boundary can hide the traveller's whole face. And a visitor following the mushroom errand can arrive in North woods without seeing a tree.

### Walking and finding the way

- Keep the opening guide, save status, arrow and action handoff of [the first walk](611-engine-world-foundation.md) and 621. Use the shorter opening already tested in the later preview, “Broken barn? Go talk to the neighbour.” Keep the dragons in the request. Count the whole opening including the guide in the separate recorder. A first visit goes straight to play. Keep the twelve-word limit. Use actual input and keep testing the stick’s range, release and fine movement away from a neighbour’s hit area.
- Fit the guide, buttons, bag and stick around a clear path in short landscape. Keep the guide readable, buttons at least 44 CSS pixels each, the full stick excursion and a clear view of the traveller’s face at rest. Keep the separate cues for a delivery and a repair and leave room for the later nearby-place button. Check the broom, Help, save status and sound with these controls present. Keep the action and stick in stable positions during play.
- Retain the same Tiled map, world coordinates, movement, arrival and pickup rules. A small camera adjustment is fine. Where 611 clamps the camera to the playable map, allow it to see a narrow, painted margin of scenery beyond the boundary so that a walker at the northern edge stays in view. Keep the camera bounded, tied to walking and still when stopped. No new walkable or flyable space. An out-of-bounds walking tap remains blocked. The original ground and controls must still work if decorative art is unavailable.
- Keep a directional arrow in sight during the approach, clear of the guide and controls, pointing to the right actor or ingredient. Let the action take over in reach. Keep point translation correct after resize and preserve the keyboard, cancellation, touch capture and Help behavior. With a flat screen some faraway targets may still take a walk before a direct tap, as in portrait.

### A glade under the leaves

Use the existing obstacle footprints and atlas to give North woods a canopy. Frame a sunlit trail with broken leaf shade and ferns. Show trees from the phone arrival. Keep mushrooms distinct and reachable, with readable edges to the blocked ground. Let the barn roof soften when the traveller crosses it, then restore its paint, damage or pennant intact. Give Pip a small greeting if it reads naturally. Use only local, original artwork and simple presentation effects. Keep foliage and ground static, with no new loading step or per-frame terrain work. Respect live reduced motion. No changes to the travel map, saves, story, curriculum or actor identities. The 622 study and crosswalk above still apply.

### Play checks

From a fresh farm at 568 × 320, tap Pip and the centres of the first flower, acorn and last flower. Check that the middle and foot of the pot are on open canvas at the last pickup. Open it, finish and reopen a saved repair. Sample the same approaches at 640 × 360 and 667 × 375 and check a narrow portrait, tablet and rotation. Look at the actual scene at the woods, on the northern edge, over the barn and with a delivery in hand. Exercise a blocked tap, a missing illustration and still mode. Recheck the opening recording, relevant browser journeys, source checks and offline generation. Recheck the later place button and its portraits on integration.

## By hand, from the jug to the last boat

In the integrated play pass, a player could drag ingredients into the pot, but pulling the filled jug to it did nothing. Circling the spoon had no effect. Pip’s paper, Dot’s three rolls, the candle and the needle all looked ready to touch. They were only illustrations. After the barn was mended the repair guide led east past Pip. His separate request was easy to miss. The repaired barn was behind a panel announcing the repair twice. At the short landing the greeting covered the boat it mentioned.

Make the existing actions answer those gestures. Keep the rules and order in 612 and 621, the two colour choices in the day, six acts, teaching encounter, candidate topics, hard prerequisites and study above. The main aim is for the player to recognise their own work in the world. No new puzzle, quantity, saved field, chapter or required gesture. Existing button, keyboard and nonvisual paths remain first-class and as short as before.

### Pour and stir

Let the filled jug lift out of its place, still showing the selected level. Bring it over the actual pot picture or the same pot area that accepts ingredients. Tip and pour on release there. An empty jug never adds water. Tapping the measuring jug (`#mix-jug`) also pours. The pot’s level indicator (`#poured-jug`) stays read-only. Preserve the usual empty-jug hint. Keep the jug and pot amounts distinct.

Let the spoon follow a circular sweep on the surface of the painted pot (`#pot-picture`) and send a ripple around the water. An obvious stir in either direction followed by release in the pot invokes **Stir** once. A little wobble, straight stroke, accidental tap on the surface or pull off the pot does nothing. Give the player something to catch hold of. No perfect circle, speed or precise endpoint required. A drag that starts on an ingredient or the jug is only a drop, never a stir. Keep the existing recipe, spills, partial contents, exact measurement, undo, refund on close, school choice, finished bottle and wake-up state. Judge the same attempt exactly once. No fee for trying again.

### The barn shows its new paint

At completion show Pip beside the barn and let the roof come together. Show the chosen colour on a substantial piece of the building, such as the doors or fascia, both here and in the yard. Keep the chosen flag. The old colour must give way to a repaint. Show a still completed barn on a later visit. Preserve the roof cutaway, door position, recipe, colour codes and ability to visit without a potion. Keep a single visible confirmation and announce the result. Leave **Paint it** and close within reach. If the art is missing the player can still finish, confirm and repaint. Do not leave a stale repair message on the morning walk.

Give Pip’s paper request a visible invitation in the repaired barn panel, including when the traveller is beside Pip but off the Farm pin. Use the paper or lantern as the invitation. Let the player go straight from Pip to the paper when the day is at that step, or just close, carry on with repairs or go anywhere else. The map’s cue can also invite them to the farm. Keep the twelve-word fresh opening. The walking arrow stays with repairs. After making or placing something keep the cue pointing at the right errand, including the mill when Dot needs cloth. After the last boat or when starting again, never point at an old delivery.

### Pip’s lamp and Dot’s flag

Let the player handle the objects in the existing day illustrations. On the Farm and Brook mill work surfaces, let a player tap a sheet or bolt by colour or pull it out of the fan to the waiting neighbour. Keep the chosen material recognisable as it folds into a lantern or opens into a flag. Show and name the colours as before.

- Light the candle in the picture with a tap or bring a little light to the wick. Make the glow travel with the chosen lantern. At Willowbank hang that lantern on a visible hook by hand or tap it home. Let Pip respond to the actual colour.
- At the mill pull the needle along the edge towards the point. Let the gold stitches follow the finger. At the ferry let a tug on the line run the flag up. Each step also works by tapping the pictured tool or item. Keep Dot’s greeting and show the boat she spots above the short caption. Echo the ribs of the lamp and the gold hem on the walking sprites. Both colours still belong in the evening crossing and on the next morning’s map.
- On a miss bring the material or tool back for another try. A lit lantern ready to carry cannot be hung at the farm. A finished flag cannot be raised at the mill. Keep travel explicit. Each gesture performs only its own step. It cannot also travel or perform the following step. Preserve direct map actions and onward actions on detours. The map can open the same work surface, but keep the labelled colour and action buttons. Never hide the map, close, online doors or invitations to local activities.

### Touch and return

Use actual releases over generous targets. Keep the same action available through a native button of at least 44 CSS pixels for each tool or material. Keep keyboard focus, accessible names, response and next action predictable. Reuse the existing state transitions and drawing code where possible. Keep artwork, hand position and temporary feedback out of the save. Stop on cancellation, loss of capture, blur, geometry changes, hiding the page, farm switch or close. A stray second press, a held Enter or a late follow-up click must not make a choice. A stationary finger on the background is fine. Keep picture motion interruptible, reduced motion live, sound optional and no forced wait before the next input. Include the new art and code in the offline generation.

Play one day through the pictures only for the making and placing steps, another with the buttons. Compare saves. Try each colour, a wrong landing, a cancelled drag, a reversal, two competing inputs, back to the path with a half-made craft, failed write and recovery, and a morning offline. Inspect the barn in two colours and on repaint and reload. Check the painted and measured jug under a second recipe, a small accidental motion, an attempted stir in either direction, a refund after cancellation and a successful mending potion. Look at the real views on a phone and tablet including 568 × 320, with and without an additional errand on integration. Recheck the walk, opening, library handoff, offline generation and existing compatibility. This is the same private preview.
