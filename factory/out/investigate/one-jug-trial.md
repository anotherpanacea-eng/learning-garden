# One jug at the pump

LG-97 · First priority · Paper investigation following [D1](https://github.com/anotherpanacea-eng/learning-garden/pull/648). No game or farm changes. No player observations yet.

## First encounter

Leave the barn repair and free walk immediately available. Put two wet requests beside Pip at the pump. Let the player take the ordinary route or pick up the jug. All five neighbours are available at once. No level selection. Offer marks independently of reading help. Ask before demonstrating. Stop whenever the player wants to go.

“Two orders, one jug, right to the brim. Which neighbours fit together?”

Make two equal outlines twelve units tall, one plain and one marked. Leave five units clear above each rim. Use one strip per order, equal widths. Stack any two different strips end to end from the bottom. Both strips stay visible. Let players change a strip or start over freely. Alternatively, lay a movable bar across the jug first and find an order for each side of its top edge. Pointing and moving pieces both count.

| Order | What the neighbour sees | Strip height |
| --- | --- | ---: |
| Barn | 1 of 2 | 6 |
| Boat | 2 of 6 | 4 |
| Magpie | 3 of 4 | 9 |
| Baker | 2 of 4 | 6 |
| Cottage | 2 of 3 | 8 |

These use the [barn recipe](../../../dist/world/content/valley.json) and the [four other recipes](../../../dist/world/core.mjs) expressed in each jug’s graduations. The strips represent demand. No inventory moves. No ingredient calculation supplies the answer.

## What to watch

Give a fresh player and a returning player the same opening. First watch whether either discovers the job. Once a pair is down, ask what the water would do. Wait before offering “Can you find another way?” Try the following prompts only after the player's own attempt.

- Barn and boat leave two units of space. Does the player keep one order and replace the other? Barn and baker fit. Cottage and boat also fit.
- Pip says “The boat fits. The magpie fits. So they can go together!” Try it. The top sticks out by one unit. Place the magpie strip alone. Can anyone fill the three units of space left in the jug exactly? The shortest other strip is four. Accept a second trip.
- Only on request, show a separate example with a quarter and three quarters. Keep the original untouched. Record whether the example came before the magpie question. It supplies a clue. Never treat a supported demonstration as unaided.
- At supper give Ember six puffs and three plates. After making three pairs, take one plate away and keep all six puffs. Now the two remaining plates need three each. Ask whether the oven needs lighting before the player moves anything. Keep the ordinary serving shortcut available.

Across all ten pairs there are two exact fills, two short stacks and six overflows. A correct pair by itself tells us little. Look for a prediction, revision and voluntary replay. If players simply cycle through pairs, try the split-first invitation on a fresh run. If they miss the invitation, change placement first. If they leave, let them.

Opus proposed the spare demonstration and second pair. Neon High proposed splitting first and an automatic change after rapid undo. Keep splitting voluntary. An undo can be an experiment. An independent Claude read added the underfill probe and the warning about the hint. This paper trial does not establish playability on a screen. A subsequent spec should test discovery, silent and keyboard use, reversible help, unchanged farms and a direct story exit.
