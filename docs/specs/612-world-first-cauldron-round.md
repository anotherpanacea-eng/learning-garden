# 612 · A potion for the barn

Proposed for independent spec review. This is the first cauldron round from [spec 610](https://github.com/anotherpanacea-eng/learning-garden/blob/6e8bbc8407083dbeda73b37dad91dfbb867bf5c5/docs/specs/610-world-on-an-engine.md). Build it at `dist/world/` on a branch based on the [Phaser walking candidate in PR544](https://github.com/anotherpanacea-eng/learning-garden/pull/544). A preview can serve `/world/` from that branch. Keep the engine runtime off `main` and leave the published route alone until [prototype parity and save recovery are ready](https://github.com/anotherpanacea-eng/learning-garden/blob/cd07e5c36cbfcd66b33d7f8ad037f85dd0279558/docs/roadmap.md#engine-world-owner-decisions). [Fleet issue and scope](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1847).

## The round

A neighbour beside the barn holds up a picture request. “Can you mend my barn?” The request shows two moonpetals, one acorn, and the same jug the player will use, filled halfway. A tap on the request shows the picture again. A separate Hear button can read it aloud. Keep the path open between the barn, farm cauldron, and meadow. A player can collect ingredients or visit the cauldron before they speak to the neighbour.

1. Pick moonpetals and acorns from fixed, visible spots by the path. Place three moonpetals and two acorns reachable from the start so there is enough to try one extra of each. Move each picked ingredient into the bag once. Show the two totals beside their pictures.
2. At the cauldron, tap or drop one ingredient at a time into the pot. Show the recipe and what is in the pot together. Each item can be tapped out again. Show a straight-sided jug with two equal-volume sections and marks for half and full. Pick a mark, then pour the jug into the pot. Pouring empties the jug and adds that amount to the water already in the pot. Show the cumulative poured water beside the request using sections of the same jug picture. Two half pours show two filled sections, and a third adds a filled section in a second jug. For larger amounts, the picture can count identical full jugs together and show the remaining half separately. Pouring an empty jug prompts the player to fill it.
3. Stir. A correct mix puts one mending potion in the bag. Take it to the neighbour and offer it. The neighbour reacts, and the broken barn becomes visibly whole for the rest of the visit. Reopening the request shows the repair, and offering the potion again cannot apply another repair.

Make each manipulation available through a labelled button that works with touch or the keyboard. Keep touch targets at least 44 by 44 CSS pixels. Keep the movement controls separate from the recipe controls so opening and closing the cauldron cannot queue a ground tap. A route to a tapped ingredient or neighbour can use the shell's walking controls and should wait until the hero is close before offering the action.

## Revisions, interruptions and saves

Port the barn recipe and pure `brew` result categories and failure order from the [prototype core](../../dist/world/core.mjs) to the engine candidate's own pure module. The required counts are two moonpetals and one acorn. Use integer half-jug units, so half adds one and full adds two. Use a small, visible reaction within one second, such as a splash for too much water, bubbles for extra petals, or a squirrel for extra acorns. Under reduced motion, show a still reaction. Announce the stir result and the barn repair through a polite live region. For too little, name or picture what is missing. When the water amount is wrong, show the attempted poured sections next to the request's one filled section, even after resetting the pot. Keep that comparison available until the player resumes mixing or closes the panel.

The bag, unbrewed pot, jug fill, potion and delivered repair live in memory. Put an ingredient in the pot or return it to the bag as one action. A failed stir or closing the cauldron refunds every unbrewed ingredient once and clears the water and jug. A canceled drag adds nothing. A focus or orientation interruption clears the active gesture and leaves the completed construction steps in memory. A good stir empties the pot and creates one potion. Delivery consumes it and applies the repair once. The panel can close after either action without refunding spent ingredients. A reload starts a new temporary visit.

Show “This visit doesn’t save.” The candidate leaves all existing saves and browser settings alone, including `lg-world-prototype-v1`. The scope is one repair in an isolated engine candidate. Durable farms, migration, release, and the Home cutover have their own gates.

Use local action sounds after a user gesture when available, with a visible cue for each action and a separate mute control. Offer optional read-aloud when a device-local voice is available and keep the picture request available on every device. All reactions and help stay in the visit, with no learner observations or external service calls.

## What the player can notice

This is a short Act I repair during After the Storm, before the welcome-back supper. It establishes the hero helping the valley with a concrete job. The act ending, parcel and story scripts still follow [spec 49](49-six-act-curriculum.md) and [spec 120](120-keeper-of-the-ways.md). The preview neighbour and barn need only support this one job.

- **Teach and contrast.** One petal moved gives one visible petal in the pot. Its total updates as the last one arrives. On the jug, filling to the middle covers one of its two equal sections and leaves the other empty. Filling to the top covers both. Use the same jug for the contrast so the whole stays fixed.
- **Support.** Optional Help uses a separate picture jug and shows one of two equal sections before returning to the exact construction. The worked picture and narration are available before or after a failed attempt. They cannot alter the pot or spend an ingredient.
- **Apply and revisit.** In this round, the player uses the neighbour’s picture to select the matching mark on the playable jug. This is supported picture matching. Applying the idea in a different representation and returning to it in a new recipe belong to a later reviewed spec. A future recipe can revisit the same whole with quarter marks, using the barn request as a pictured reference.

Candidate [strand families](../six-act-strands.md) are M1-I counting, M3-I equal shares, and an M5-I capacity connection. The [pinned Marble descriptions and dependencies](../../curriculum/marble) give the following narrow references and hard prerequisites.

| Candidate | Hard prerequisites and support in this round |
| --- | --- |
| Counting objects to 20 `mt_yqAL6O5i_v`, used here for one and two | Pair each tap or drop with one pictured ingredient (`mt_WcfaSfVT33`). Keep the total visible after the last object is counted (`mt_dmNvjroCPT`). |
| What Is a Half? `mt_-hTTat0mBR` | Show one whole divided into two visibly equal sections before filling one (`mt_LpSuPgL31x`). |
| Comparing Capacity `mt_zkFbMLpu3U`, used here for fill states of one vessel | Name what is being measured and contrast empty, half full and full in the same jug (`mt_NtJYlJdUe9`). |

The pinned Unit Fractions topic `mt_k2WE0-22-4` describes discrete sets. Keep its evidence separate from this liquid measure. Jane’s worked-example-and-return pattern and Marble's narrow capacity contrast informed the optional help. These are design references. The recipe, quantities, and failure categories come from our prototype. There is no external teaching content or code to redistribute. [Jane `a5c5a73`](https://github.com/kentlangley/Jane/blob/a5c5a7384cbb6decff698eb0b386067444a33dde/LESSONS.md) · [Marble research `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json).

## Verification

- Pure checks compare the port with the prototype for each failure category and success. Check both jug marks, repeated pours, adding and returning one ingredient, and conservation through close, cancel, failure, success, and delivery.
- Use tablet touch to ask, gather, overfill, see the attempted sections next to the request after the pot clears, revise, interrupt a gesture, and deliver. Verify that two and three half pours have different pictures. Verify the barn’s change and a repeat interaction after delivery. Sample portrait layout and exercise the labelled controls by keyboard. Check the play budget on the engine candidate, including a complete round and immediate reaction.
- Verify that a return from Help preserves the exact unbrewed construction, reload resets the temporary state, and the prototype key and existing learner records remain byte-for-byte intact. Keep the prototype bot on the prototype tree until the parity slice ports it. Run the source suite on the integrated runtime candidate. Record physical play observations only when they actually occur.
