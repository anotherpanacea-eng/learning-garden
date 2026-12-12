# 624 · Cloud puffs and the magpie’s gate

Two short visits in the [LG-91 valley](621-valley-preview.md), alongside the [mill](623-millers-cart.md). A pocket-dragon wants a table of warm cloud puffs. A magpie has been very helpful with the ribbons. Let a player change the world with one finger and hear a little music in what they make.

## Two invitations

At Willowbank (the cafe stop) offer **Serve Ember**. Leave Pip’s lantern visible beside the table. At Bramble’s gate offer **Tie ribbons**. Coming by foot, broom or map reaches the same place. Keep the short day, all five repairs, island, Library, saved mill bridge and optional online doors intact. The new play is part of the offline world. No separate play account, fees, waiting or lost ingredients. Both invitations are always open. A prepared counter or a decorated gate remains after sleep. Let the player try any round again, even after the last delivery.

Give each place one illustrated spread. Play on the dishes and on the ribbons themselves, with a short request, pictures of what to do, a few tools and a prominent action. Twelve words at most before input, excluding numbers and pictures. Keep a native close button, mute, optional local reading, immediate undo or replacement, help, and a way to change the case. Gestures have tap and keyboard equivalents, visible focus, 44 CSS pixel controls and shape cues independent of colour. Give nonvisual players the request, current state of each target, changes and result. Show and sound a reaction within one second. Never block input while a character reacts. Preserve the still ending with reduced motion, including changes during a scene. No autoplay music. Respect mute, including mid-phrase.

## Ember’s kitchen counter

Ember, a tiny winged dragon, has company. Let her follow the scoop and put her paws up on the counter. Give each guest a real plate. A small order picture shows how many puffs belong on each plate. Make them warm and soft, easy to count and distinct from the invitation. A player can scoop one or two at a time. Drag the scoop to any plate, or choose it and press a plate. Let them take one back from a plate. Show the current groups and running total as they work. Cap a plate at five and leave a sixth puff in the bowl. Never silently split a double scoop. No scarcity.

Ring the bell to serve. When there is nothing on the table, Ember sneezes at air soup. With too little, her tummy rumbles. With too much, the tower wobbles and she gets a moustache of cream. With exactly the right total in uneven piles, she peers from the high plate to the low one. Keep the puffs where the player put them and give a way to fix the short or tall plate. Only equal helpings of the requested size satisfy the order. Show a warm puff of dragon breath and a pleased table, with the actual addition and total. She may ask for the same total in a different arrangement next.

Use the local [café](../../dist/cafe-core.mjs) small orders for Ember. Reproduce the following fresh orders as plain data. Check the guest, number of plates, bites, total and suitability of [cloud puffs](../../dist/cafe-content.mjs) with nextGuest and orderFor in Node once during design. Set cafe.range to small for each fresh seed. Keep the preview independent of later Library generator changes. No Library module or mutable Library record belongs in the offline world. Adapt [Scoop](../../dist/play/scoop.html)'s direct manipulation, [Dragon](../../dist/play/dragon.html)'s silliness and the order generator’s equal groups. Skip the stock ledger and recipe property quiz here.

| Seed | Guests | Puffs each | Total |
| --- | ---: | ---: | ---: |
| 9 | 2 | 2 | 4 |
| 105 | 3 | 2 | 6 |
| 297 | 2 | 3 | 6 |
| 489 | 4 | 3 | 12 |

Teach with the same puff shape on the order and on the dishes. On request show a different, small example of two guests getting one puff each. Compare two on one plate and zero on the other with one on each. Show how moving one keeps the same total. Let the player move between both arrangements without spoiling the draft. Use the two six-puff cases to change what a group means. The placed table outside the café keeps the chosen groups visible. On every opening start at the first order with empty plates. Next changes the order in sequence and wraps. Show a returning player the last placed table in the world and its group counts at the counter. Never infer an order index or progress from a saved table.

## The ribbon gate

Take the hook and the eight positions of the tangled gate from [the proposed scene](../content/194-ribbon-patterns-text.md#scene-1-the-tangled-gate-act-i-chapter-2-deliver-and-explain). This spec commissions only a small world toy. No history claims, completion of spec 194 or route change. Bramble is the girl witch in the patched hat. Her magpie has tied the ribbons back after the storm and is very proud. Give the bird a comic double take. The broken row is red, blue, red, blue, **blue**, blue, red, blue. Grandmother’s part is red then blue. Repeating that pair four times changes just the fifth bar. Keep later blue and gold wayfinding ribbons separate.

Show a sample of the repeating part, tied above or beside the actual row. Red has dots, blue has stripes, and gold has stars. Let the player pick a ribbon then touch a bar, or drag a ribbon onto it. An eight-place row needs a compact layout on phones. Keep the order unambiguous and the targets generous even when wrapping. Show the bird following the new ribbon. Each ribbon sounds a different note. On **Play** let the bird hop through the row as the notes sound. If a ribbon breaks the sample, let a bow spring onto Bramble’s hat and show the first mismatch without changing the draft. On a match, the bow straightens and Bramble beams. Allow corrections anywhere. A player can hear the row as often as they like.

The gate has as many ribbon bars as the current row needs. Put up eight for the first case, nine for the second, six for the third. The same rule applies on the walking map. Show exactly part length times repeats ribbons, with no extra empty bars. Offer a second case repeating red, red, blue three times, with red instead of blue at bar three. A third case repeats red, gold, blue twice, with the last three positions empty to start. Use a separate worked example, blue then gold twice. Show what repeats and what a swap does to the melody. Keep the example out of the actual gate. Show an optional **My tune** mode from the beginning. Pick exactly three ribbons to make a phrase and repeat it twice on six bars. All three can be the same note. Open each visit at the first puzzle. A separate replay of a saved part shows its own length and repetitions, including older one- and two-ribbon parts. Play can place it on the real gate, and returning there can play the saved pattern. These are expressive choices. The magpie never locks the path.

## Story and learning

[120](120-keeper-of-the-ways.md), [610](610-world-on-an-engine.md) and [49 §§5 and 8](49-six-act-curriculum.md) guide the visits. Both can happen beside Act I's welcome-back supper and deliveries. Each anticipates Act II without completing the birthday, the official supper, the stories or the post office. Preserve Ember as a friendly cousin to the displaced dragons and Bramble as a clever neighbour. Reuse the local cast and the warmth of the [ribbon film](../../dist/bramble-film.html). No records of independent performance, support, scoring, badges or gates.

[Strand families](../six-act-strands.md) and candidate topics, checked against the local Marble dependency graph. These are design targets.

- M2 · mt_PZ909yPrEC, multiplication as repeated addition. Its hard prerequisite mt_OvyoRo47K- is putting two groups together. That depends on mt_dmNvjroCPT, cardinality, which needs mt_WcfaSfVT33, one-to-one counting. Model all this in reach with single scoops, visible objects, groups and totals. Multiplication notation is optional.
- M5 · mt_WXW0hjNhph, patterns and sequences. M7 · mt_uG2mjHFOlO, spotting mathematical patterns. Neither has a listed hard prerequisite. Model the unit as both a visible group and a sound, then repeat the same structure with different lengths. M4 algebra is a possible future use.

December 12 study. Jane LESSONS.md at a5c5a7384cbb6decff698eb0b386067444a33dde informed the separate worked examples. Marble data/teaching-research.json at d0e68328407b5c60a45f1e40bc0ef3a4e601284e informed the contrast between equal groups and equal totals and repetition of a whole unit. Design references only. No upstream code or text incorporated.

## Keep only what is placed

Keep portable JSON, engine-free checks on the two drafts and thin presentation. On a successful service save only the groups as supper = {guests, bites}. On a successful repair or a complete personal tune save only the part and repetition count as ribbons = {part, repeats}. Store stable colour codes. Read these optional v1 farm fields independently. Accept one to four guests, one to five bites, one to three ribbons per part (red, blue or gold) and one to nine repetitions with at most nine positions total. Check integers and shape without checking answers against current content. Preserve earlier readable work even when the other field is broken. Never write on load. Changing a draft, trying help, a wrong guess or an interruption cannot overwrite a placement. Replaying the same placement should not advance the farm revision. Include both objects in copy, restore, failed-write recovery and the offer to back up a temporary visit. No names or free text.

Closing, page hide or changing farms releases pointers, speech, pending notes and animations. Ignore late loads. A missing scene leaves a usable close button. Add all new assets to the verified world cache. Keep the Library on its own side of the door.

## Evidence

Cross-check the orders with the old café. Verify each row and each changed position from the supplied part. Check overshoots, incomplete rows, same-total wrong orders, an original tune, retries, older saves, no writes on load, recovery and copied visits. Walk and map to the counters in Chromium. Try taps, drag, cancel, keyboard, mute, live changes to reduced motion, help during play, offline reload, night, new farm and return. Inspect phone and tablet frames and the actual decorations. Exercise the mill, first repair and day again. Repair the older playtest recorder's expectation of an opening dialog so it measures today's direct entry and the guide separately, matching the engine and cauldron tests. Retain its timing and touch checks. Keep automated evidence separate from home play and device verification. No deployment.

## Follow-up from the kitchen table and the gate

Playing with four puffs on one plate uncovered a missing gesture. Ember asks us to share, yet we have to return a puff to the bowl and take a new one. At the gate the little ribbon sample suggests a tune but does not sing when touched. These additions let the hands and ears try out the two relationships in the existing lessons. The two examples, same four orders and three puzzles, story jobs, topics and prerequisite crosswalk above still apply. Keep the same save fields and the same commitments on **Ring** and **Play**.

### Pass one puff

Use an engine-free move(plates, from, to) in supper-core.mjs. Drag from a plate with puffs to a different plate with room. Under the existing seven-pixel threshold, keep the tap behaviour. Starting a drag clears any pending source. Pick up exactly one, even with the double scoop selected. Leave the original counts in place during a drag. Give a visible puff to carry and a clear landing place. Moving back, dropping outside the plates, dropping onto a full plate or starting empty must not change either pile. Retain the ordinary tap to scoop, the separate take-back tool and both scoop sizes. Add a pictorial share tool to make the same transfer with two taps or keyboard activations. Make the chosen source clear, including to a nonvisual player. Touch that source again to cancel. On a failed move, clear the selection and leave both counts intact. On success keep the tool and clear the source. A changed tool, Help, Last table, Ring, a new order, close or interruption clears the pending selection. No held gesture can serve a table, submit a tune or act on a later draft. Do not let a second pointer or key edit a held gesture. Keep sound, close and Escape available.

On a valid move, put the puff on the new plate and show the two counts changing together. Give it a short, lively hop across the counter with the guests looking on. Leave the addition and sum readable. Do not draw the travelling puff on both plates or let a plate hold six. Stop a flourish on the next interaction. Keep a clear still result. Let Help show the same sharing motion in the existing example. The moved puff changes no farm data until a correct serving.

The [owner’s day plan in #565](https://github.com/anotherpanacea-eng/learning-garden/pull/565) asks to see the changes the next morning. **Two invitations** above already calls for Pip's lantern beside the table. The old drawing always shows the same orange lamp, even after a player has made and hung a blue one. Match its paper to the last delivered lantern. Use the existing day.lantern value and the same colours as the outside lamp. Keep warm kitchen light without a delivery. No extra save or errand.

### Play me the little part

Make the repeating part at the top of the gate a real, tappable button with a play mark. Give the button an accessible name that includes the sequence. In a puzzle play the target part once. In Help play the example part. In a saved replay play that part. In **My tune** play the player's three choices once, including a quiet space for each empty slot. Show the sounding ribbon or rest in the sample, in order, even with sound off. Let Bramble or the magpie respond to the little phrase. Keep the distinct pitches and give the gate a light, plucked sound. The big **Play** still walks the actual row. The sample neither grades nor saves nor gives away a position. Keep partly tied rows, reply text and the tangled mark just as they were. The short phrase may interrupt the sound and the moving beat on the row.

Allow immediate interruption. Stop earlier playback on a new phrase, edit, Help, Next, close or page exit. Do not save a sample or alter the stored melody when playing only the example. Muting mid-phrase silences the notes. Respect reduced motion while preserving the visible beat. Use the same local audio and mute path as the rest of the valley. No music files, external sounds or autoplay on arrival.

### Arrival and proof

In the first café and gate draft at 568 × 320, the arrival panel cut off the bottom 19 pixels of **Serve Ember** and **Tie ribbons** while giving focus to **Keep walking**. A slow room then showed its name alone. This loses the usable touch invitation at the stop. The [owner’s plan](https://github.com/anotherpanacea-eng/learning-garden/pull/565) calls for a usable interaction at each stop and a prose-light day with the cast, and the owner asked for beauty and fun first. These are my design choices to meet that brief. Lead a local visit with the guest’s picture, a short request and the action. Use the same distinction as Brook mill between passing through and working on a current errand. Keep lantern work and Pip's immediate reaction first. After a table or melody is placed, let the invitation acknowledge the change. Use the picture during loading too. Preserve the map, path, delivery and online room on a short landscape screen.

Check that total puffs stay constant through each possible exchange, including boundary cases. In play, compare a four-and-zero table with the two-and-two one made from it. Test cancellation, interrupted play, saved and worked examples, empty notes and a complete custom phrase, with both touch and keyboard. Check the actual order of notes, mute, slow and failed openings, phone and tablet controls and offline return. No household or physical-device claims.

## When the square sings back

The table and tune are easy to miss on return. At 568 × 320 the old caption starts just 19 pixels below the traveller’s feet. The number and arrangement of puffs disappear. The blue stripes turn horizontal and the gold stars become crosses. This follow-up keeps the same orders, cases, study, Act I job and M2, M5 and M7 teaching choices above. Let a player recognise the saved arrangement outside and play it with one tap.

### Make a place at the table

- Frame the actual placements in the world above the café and gate captions, including on a small landscape phone. A little change to the camera during a visit is fine. Leave the traveller, other landmarks and movement alone. Restore the walking view on departure. Keep the face, the map and delivery route clear. Preserve the current first action, including when Pip is waiting for the light.
- Give Ember a place at the table. Let her peek over a checkered cloth, with her mint cheeks, gold horns and wings. Give her a little curl of steam. Set the actual plates far enough apart to count the puffs, with the three in a triangle. Keep the other readable sizes including one guest and five puffs. The total in the invitation may show the repeated addition.
- Give the gate ribbons a fold and a cut tail. Keep the same red dots, diagonal blue stripes and gold stars as the large examples. Put exactly one tie per saved position. Let the magpie join in when the tune plays. Leave a clear, still picture in reduced motion. No table or new ribbon row on an empty farm.

### Play what you left

Use the existing invitation portrait as a native play button with a clear play mark when there is a table or tune here. Keep the illustrated errand when hanging the lantern or hearing Pip’s reply. The play button belongs only to the invitation. Show the new button on return from the first successful order or pattern without moving focus off the regular invitation. A touch or keyboard player can start a replay or start again. Give the button an accessible name with the actual groups and total, or the ordered part and repeats. Leave the ordinary mute control available.

- At the café, count off the placed puffs in plate order, with one clear mark and one soft kitchen note per puff. Leave a little breath between dishes. Three pairs should sound different from two threes. On Bramble’s invitation play the whole row once with the pitches used at the gate and a matching beat on each ribbon. No extra beats. Both visits use the placed work even when a later draft goes wrong.
- A player who turns off sound still sees each count or beat. A player who reduces motion still sees each change in place. No automatic music on return. Stop the replay and release its sounds and visual marks on another replay, opening a counter, moving on, leaving the panel, changing farms or hiding the page. Do not block the next action. Keep this offline. No new save fields, revision change, learner record or dependency on Library state.

Check both six-puff tables, the four-plate feast, a personal song, older saved shapes, interruption, live mute and motion changes, fresh farm and offline return. Inspect walking and arrival views in portrait and landscape, with and without an errand, and recheck the first walk and the mill.
