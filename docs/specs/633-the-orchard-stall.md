# 633 · Three red apples

[LG-91](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1902) · Willowbank market · [Act II](../content/120-story/act-2.md), chapter 1 · [world story plan](627-six-act-story-in-the-world.md)

## A wet corner

On the green a striped awning catches the wind. A spoon seller has only spoons. The orchard keeper has three apples and a problem. Pip hands her a dime. If the farm has found the map he also wants her to look at it. What used to grow where her trees are?

Visit from Willowbank’s stop on the valley map, even on the first morning. Offer the same stall from [the first Keeper’s Page](629-first-keepers-page.md) as a way to follow the orchard question. Keep the map, storybook, café, Library and return paths available. If the page has not been kept, play market without giving Pip the old map or skipping any part of the first story. After the page, the keeper can turn the map around twice and point out the low corner. Her grandfather never mentioned a marsh. He did tell her that corner was always wet. Let the child compare her memory to the picture. Neither dates the change. The visit can be made in either order. Visiting early never earns a later chapter by itself.

## Work the stall

Use bright, visibly countable goods and a low wooden tray with broad rims. Distinguish who paid, the price on the tag and what goes back across the counter. One penny is worth 1¢, a nickel 5¢ and a dime 10¢. These are labelled practice US cents. Use freely available props and whole amounts, with no wallet, time limit, score, inventory cost or paid feature.

- Start with the orchard keeper’s three apples. The whole bag costs 7¢. Pip hands the keeper a 10¢ dime. Help the keeper return change to Pip. Pip can nudge the coins with his nose. At handover the coins roll toward the customer. Keep the answer visible as the animation settles. The keeper offers Pip an extra apple and finds he already ate it.
- The spoon seller asks 4¢ for a spoon. He has no change. Help Pip pay the spoon seller exactly from the dish. An overpayment is a reason to take a coin back.
- Bramble asks 5¢ for a ribbon. Pip hands her a 10¢ dime. Help Bramble give change back to Pip. Try a single nickel and five pennies. Let Bramble tie two very different bows around the two equal amounts. Do not require both.
- Let players put coins in one by one, take one back, clear the dish, offer what’s there, and change it. Use buttons for keyboard and touch. Make the coin pictures themselves work. Show both number of coins and value. Hold up to eight coins. Leave undo and clear within reach at the limit. A short or overfull offer has a specific, repairable effect. Show the price, handed-over value and proposal separately. Confirm a payment or hand back the change only when the equation fits. Keep the story and joke open regardless. Respect mute and reduced motion. Avoid device speech as the default. No new paid audio in this slice.

## What the town remembers

For a farm holding Page 1, **Show the town my idea** records only `market: true` in the farm’s existing story, once. Extend `readStory` to keep that boolean independently of page state. It survives backup and restore and does not change where `openAt` opens the book. Make the action explicit and available with any proposal, including an empty dish. Pin a red apple to the stall on a later visit. A mark means someone shared an idea. It says nothing about correctness or help. Reading, checking, wondering, switching stalls, leaving and revisiting do not award it. Keep the market playable with no saved farm. Preserve a marked visit in backup and restore, and handle absent or damaged optional data as the rest of this story does. Clear transient props on close. Keep this separate from the [Library commission](248-a-town-of-our-own.md), which accepts a Coin Counter artifact. No reading or rewriting explorer records. No transfer, new schema version, economy, assessment or unlock for the ending here.

## Teaching and reuse

[Spec 49](49-six-act-curriculum.md) §§5 and 8, [spec 120](120-keeper-of-the-ways.md) and the [Act II companion](../content/248-a-town-of-our-own-text.md) put the market at the return of ordinary town life. Teach by showing which way the money moves. Contrast paying 4¢ exactly with giving change for a 10¢ piece. Offer a tap-by-tap count from seven to ten, with each extra cent visibly matched to its number. For the spoon, build four cents from zero, then show how a nickel would run one cent over. For the ribbon, count on from five to ten in pennies and compare to one jump of five. Leave the child’s own dish untouched for every example. Use the fresh 5¢ case to compare equal values in different coins. Invite a different way only at Bramble’s ribbon stall. An adult can help throughout.

Adapt the local [Coin Counter](57-market-day-coin-counter.md) denominations and [Market Change](67-market-change.md) relationships. The apples are a new authored case. Keep prices and goods portable and the calculations headless. The world must still install offline entirely under `/world/`. The Library modules bring their own rounds, records and page state. Use the small amount relationship in the world and cross-check the return cases against the original evaluator in Node with the existing ribbon source and a separate constructed 7¢ source for apples. Do not import the explorer host or widen service-worker scope.

Refreshed [Jane](https://github.com/kentlangley/Jane/blob/a5c5a7384cbb6decff698eb0b386067444a33dde/LESSONS.md) and [Marble](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/topics.json). Study only. Adapt stepwise examples and the practical use of money. No external words, data files, art, code or progression rules are incorporated. Candidate [strands](../six-act-strands.md) M5-II and L1-II, with M1-II counting on. The [local crosswalk](../../curriculum/marble/dependencies.json) and [audit](../source-audits/67-market-change.md) use mt_3tz3Otap5j. Current upstream uses mt_6_O6THdEDK for giving change. Both depend on mt_cChv2j_-Da, addition and subtraction within 100. Labels, movable coins and optional counting support that prerequisite. No proficiency, full topic coverage or real-coin recognition claim.

## Check the encounter

Use both entries, including a farm before and after a first page. Try empty, too little, exact and too much, multiple ways, undo and help with a part-made dish. Check rapid taps, narrow and short screens, keyboard, sound off, motion off, offline repeat, unsaved play, isolated farms, copy, stale tab and full return to the right panel. Inspect where each coin lands. A player who skips the market must still be able to mend, read, travel, sleep and return to the Library.
