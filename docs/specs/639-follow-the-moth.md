# 639 · Follow the moth

[LG-91](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1912) · [The walking world](611-engine-world-foundation.md) · [A day](621-valley-preview.md) · [Painting the day](622-painted-valley.md) · [The guide](631-story-and-guide-voices.md) · [Pip's invitation](638-pips-invitation.md)

## A light attracts company

A visitor at the Farm chose blue paper, lit a lamp for the café and came back to the path. The traveller was holding a beautiful little blue light. The big arrow and voice wanted a shop repair. A tiny word under the map knew about the café. The quick journey worked, but skipped the valley.

Let a little moth with bright eyes, feathery antennae and warm luminous wings notice the light. Its name is Wick. Offer a walk beside the direct trip at the end of making the lamp. From the path let the player call Wick, stop, wander off, return to repairs or take the map shortcut. An eight-second walk is long enough for a joke and a tune. The walk should also be nice for somebody who just wants to see where they live.

## Whose direction?

This changes the default *after choosing paper* from 621 and 622. Keep two distinct guides. One sign at a time.

- At a fresh morning, after walking away without choosing paper, and after sleep, keep the voiced repair guide and arrow unchanged. Keep the existing map label for the day.
- Picking paper starts an errand. Until sleep, give its next stop priority on the path. Read the current day, including after reloading the same farm. A half-made lantern belongs at the Farm, a lit one at the café, cloth and trimming at the mill, the finished pennant at the ferry, dusk back at the Farm. Take names and positions from the existing day and stops. At the destination, point to the existing Explore button for that place or let the walk button open that same place on a new press. Arriving never opens a window or hands anything over.
- A visible **Repairs** button brings back the same arrow, instruction and Hear action in one touch, without dropping a craft. From there offer a direct way to get Wick back. Respect the choice until the next intentional craft step or voluntary walk with Wick. Picking up an acorn, riding the ferry or peeking in a window must not select a different job. When a player makes or chooses to carry a potion, lead them to that repair. Advancing the day again selects the errand even then. A loaded farm with both a potion and an errand starts on repairs. No preference is saved.
- Never read the repair message under a day sign. The day has its own short labelled controls and pictures. Use no new speech. Cancel covered or superseded speech. Preserve all of the original recorded prompts when the repair guide is in use. On a fresh visit keep the twelve-word opening.

## A bell small enough for a moth

Show Wick and the bell only on the path with the errand guide active, from the paper choice through dusk inclusive. Give the player a little brass bell with a generous tap target. Let the child sound it on the move or while standing still. A clear first note, a visible ring and a drawn answer from Wick. On the next ring get a different pitch, movement and landing. Try **above your hat**, **beside your boots** and **on your hat**. For **on**, have Wick land upside down on top of the hat with both feet waving. Keep Wick in contact with the hat. Show where Wick landed in a short visible line with a polite live region. Replace the line on each ring. No in-game voice. The art and the words must agree, including when the traveller turns. Give the notes an order worth playing again. No number to get right, waiting period or counter.

Tint Wick’s wings with the lamp paper (day.colour during candle and hang, day.lantern thereafter, warm gold if missing). Never use the cloth colour. A child’s hand can interrupt the answer with another note without queuing up a noise. Use our existing local sound and mute path. Preserve the full joke as distinct still pictures with reduced motion. Hide the moth while a window covers the game, clear any pending effect on interruption or guide change, and start fresh on a different farm. No motion, sound or reading needed to reach the café.

## Go for a walk

Offer a direct button to walk to the named stop from the path. Also offer the walk on the first invitation after lighting the lantern, without losing the existing fast trip. Keep the current names of the direct travel actions and all map pins. Arriving somewhere else while holding the lamp or pennant must still offer the local experience. Give one location a joke every time the player visits with a lit lantern (hang), such as a moth mistaking the mill’s sails for enormous wings. Keep the local action first. Leave a clear way back to the intended trip, carrying exactly what you arrived with.

Use the traveller, walking speed, tile collisions and pathfinding already in the world. On the four ordinary trips between consecutive stops use a few open tile centres picked along the lanes in [landscape.mjs](../../dist/world/landscape.mjs) as waypoints for the same routeTo search. For example, skirt the farm rocks by the north road, then turn at Bramble’s gate. The waypoints I tried from the Farm to the café cost 42 tiles × 48 units at 245 units per second. From elsewhere, or if a waypoint fails, use the ordinary route straight to the stop. A blocked step must stop rather than trapping the traveller. Recalculate from actual feet after wandering away. If a destination cannot be reached on foot, as from the island, point to the working map shortcut. Never move the player through a wall or automatically take the ferry or the broom. Leave independent flight intact. A flying traveller can use the map or land before requesting a walk. Offer a stop while walking. Steering, tapping somewhere else, opening a panel, changing guide or farm, switching flight, rotation, hiding the page and losing focus have to interrupt a guided walk as they do an ordinary tap route. Only an explicit walk request restarts it. Take care with keys held as the destination comes into reach. No automatic activation from a key repeating or the end of a tap.

Checked the following waypoints with routeTo on the [current map](../../dist/world/maps/farm.json). Each is open, as is each connection. Use zero-based tile column and row, centre at 48 times the index plus 24. Start at the named stop, pass these corners in order and finish at the next stop.

| Walk | Corners | Tiles moved |
| --- | --- | ---: |
| Farm to café | (9,7) (9,6) (13,6) (13,7) (31,7) (31,10) (32,10) (32,11) (39,11) | 42 |
| Café to mill | (39,11) (32,11) (32,10) (31,10) (31,7) (18,7) (18,13) | 35 |
| Mill to ferry | (25,13) (25,17) (26,17) | 11 |
| Ferry to Farm | (26,17) (25,17) (25,13) (18,13) (18,7) (13,7) (13,6) (9,6) (9,7) | 36 |

No extra save fields, changes to the job or bag, unlocking, score, timers, writes on walking, paid calls or runtime network dependency. Keep walking Help truthful about the two guides. Support ordinary touch and keyboard controls with visible focus and at least 44 px buttons. Keep the guide to one strip. Use one toggle for Repairs and Wick, one button for “Walk to café”, “Stop” and “Open café” (name the actual place) and one for the bell. The ordinary repair guide replaces the latter two. Test the tightest screen with the place button, mail, a potion and flight. Leave the map, gear, help, mute and story reachable.

## Fit and play checks

In Act I of [49](49-six-act-curriculum.md) and [120](120-keeper-of-the-ways.md), carry a neighbour’s light through the places that will need it. Preserve the storm, supper visits, Keeper’s Page and [Rabbit's note](637-a-note-from-the-last-boat.md). The walk adds one optional encounter to the existing day.

Studied the refreshed [Jane pack format](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md), [Marble teaching notes](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and [upstream graph](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/dependencies.json). Keep Jane's short visual invitation and open access. Use Marble's stable landmark idea. A moving companion lets a child try the relationship again at will. No upstream code, text, generated lessons or mastery records.

For §5, model **above** with a visible gap over a hat. Compare a landing **on** the hat with that gap. Pair the bell's other landing with **beside** the boots. The pictures and a short line support repeated play. On another leg a grown-up could ask “Can you put Wick beside your boots?” Let the child play again after turning around. The notes repeat in order. Remembering the order supplies no evidence of spatial understanding. For §8, [M5-I](../six-act-strands.md) candidate mt_qeZYF6HZ4o has no hard prerequisite in the [local graph](../../curriculum/marble/dependencies.json). Following a path alone does not demonstrate turns, fractions, map reading or mastery.

Check the actual trip from the farm to a hung light, then to a raised flag and home. Exercise both guides, a potion midway, manual steering, repeated ringing, a detour, cancellation, direct travel and next morning. Compare a farm before and after a bell and an interrupted walk. Include a farm switch, offline restart in the middle, island recovery, a game without sound and a game without animation. Play on short and tall phones and a tablet. Check that the old day is still possible without meeting Wick and that a new player can tell where to take the lamp.
