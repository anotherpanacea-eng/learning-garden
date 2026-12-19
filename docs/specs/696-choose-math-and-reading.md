# 696 · Choose the math and the reading separately

[Willowbank 1.0](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-120.json) · Act I · [The Keeper of the Ways](120-keeper-of-the-ways.md) · [Teaching in the world](666-learning-in-the-world.md)

Pip has one jug. Two neighbours want water. One player might want help reading the orders and still want to solve the hardest delivery problem. Another might reach for the Keeper’s handwritten account and prefer to pour by sight. Both should be able to start there.

## 1. One farm, two choices · LG-123

At picture selection, offer a single optional **How I like to play** disclosure with two independent groups. Keep **Create farm** available without opening it. Also offer the choices through the gear on every farm, including existing ones, and from each affected activity without leaving the attempt. Let a player change either choice at any time, before the first task or halfway through. Show a sample next to each choice.

| Math | Example | Reading | Example |
|---|---|---|---|
| Try with pictures | Fit two water strips | Short | Look for the reeds |
| Work it out | Compare halves and quarters | Full story | Read what Pip and Dot noticed |
| Plan ahead | Find how much more the jug must hold | Original clues | Compare an old note with the map |

The columns are independent. All nine combinations work. Show the selected choice, allow changes in both directions and leave all tools, optional examples, listening, destinations and story exits open. A choice changes the first invitation and relevant materials. It never starts a chapter, declares ability, hides a task or requires passing a simpler round. Use the current quick opening until a preference is chosen. No diagnostic, automatic promotion, age question or earned unlock. Preserve the 12-word path opening.

**Switching.** Change text in place, keeping the same clues, page and work. On a math change, offer the new problem immediately while preserving the original arrangement. If the pieces differ, keep the old attempt in visit memory so switching back restores it, including a prediction. Show the selected problem before committing any outcome. Keep examples on separate material. Only the existing explicit actions commit an outcome. Switching, examples and challenge answers alone never count as deliveries, tables, offers or Pages. Clear these drafts on leaving the visit or changing farms.

**Storage.** Reuse the existing farm’s reading choice, with Short, Full story and Original clues resolving to `story.reading` values `short`, `longer` and `original`. Keep the Page 1 buttons in sync. Page 2 starts each opening with the current farm reading. Its amount buttons override the text only until close or the next explicit farm reading change, whichever comes first. A farm change takes effect immediately. A later local tap wins again for that opening. Store only one additional optional preference, `progress.mathChoice`, outside story. Use `pictures`, `work` and `plan` in the order shown. An absent value keeps current behavior. Ignore unknown values safely and preserve them on unrelated writes. Keep the new settings independent of [arrival eligibility](681-world-story-layer-and-arrivals.md), identity, name and Library data. A later arrival is a story choice.

Use the normal save queue, copy, restore and stale-tab recovery. Stage new-farm choices until successful confirmation, never writing to the leaving farm. Cancelling or a failed create changes neither farm. A fresh farm inherits nothing. In temporary play keep choices in memory only, carrying explicit choices into **Keep this farm** on successful creation. No saved attempts, mistakes, ability estimates or new tracking.

## 2. The first ten minutes · LG-124

Let a player reach each variation at the first opportunity. Ten minutes is the window for finding meaningful choices, not a deadline for earning the first Page. Test the first Page through normal play as well as a saved return. Keep the existing story order, including supper first.

**When orders change.** Each planning problem includes a selectable second order. It can be tried immediately and reopened as a fresh problem on a later visit, including after a real sleep. Restate the original quantities alongside the new order. Never assume the player tried it before or refer to a saved answer. No clock, sleep requirement, new flag or dependency on choosing a neighbour.

### Pip’s leak and the Farm

Keep [one jug](679-one-jug-and-six-puffs.md) and [its comparison](679a-jug-comparison.md). Offer two strips to fit by sight, a prediction comparing one half with two quarters, or this planning problem directly at the first leak.

A full jug holds 600 mL. Magpie needs three quarters of that amount and Baker needs one third. Can both go in one trip? If Pip takes a spare flask, how small can it be? Keep this a separate request from the ordinary neighbour board. Fix both orders against the original 600 mL. A larger container never resizes the orders.

- Allow a marks-only proof or a volume calculation. The orders take 9 and 4 of twelve equal parts. Each part is 50 mL. The combined order is 650 mL. A 50 mL flask suffices, a smaller one spills, a larger one works with room left. Two trips are also valid if the player gives up the single-trip goal.
- Let the player predict and revise before the pour. A separate example shows how to split a different jug into equal parts. Return to the neighbour board with the regular orders untouched. Delivering through the ordinary control is optional, as is tomorrow’s neighbour choice. Keep the direct Story exit even without a delivery. For the second order, change Baker to one quarter of the original jug. Can Pip leave the flask behind? The two orders now total exactly 600 mL. Leave the ordinary morning board unchanged.

### Ember’s supper

Offer a sample tray before the first required serving, also from the free counter. Retain [the existing six-puff invitations](679b-puff-orders.md) and the quick supper. The player can deal one by one, reverse the question between two guests and two each, or take a kitchen order immediately.

For the kitchen order, seven guests need two puffs each. The oven makes six at once. What is the smallest number of whole batches that feeds them all? Where should the extras go? Two batches leave the tray two puffs short. Three batches make 18, leaving four. Show the empty places or surplus. Accept any distribution that gives everyone two with four put aside. A larger batch count can feed everyone but uses more than necessary. For a separate demonstration use four guests, two each, and batches of five. For the second order try nine guests with the original oven and investigate why no puff is left. Return directly to the current real table with the plates as the player left them. A player can use the existing Fill all plates control and ring once, without doing a second compulsory puzzle. No sample tray, help or challenge rings the real supper bell.

### Pip’s parcel and the first Keeper’s Page

Bring the reading choice forward to the parcel. Preserve the parcel, drying, six tables and [old map](629-first-keepers-page.md) logic. Before Page 1 the original can show the actual parcel label with a legible transcription. Never reveal a covered clue early. At Page 1 let the player point to the old reed patch and today’s orchard, follow Pip and Dot’s fuller account, or compare the Keeper’s note with the new map.

Keep the same essential evidence in pictures, short lines and full text. Include the old note’s water clue in plain words alongside its damaged wording. Ask what changed, what the note actually says and what the two maps **cannot** prove about flooding. Pointing, hearing and comparing are valid ways to investigate. Allow uncertainty. Model the difference between seeing and inferring on a different landmark. Reopen the comparison from the book after a detour. No reading quiz blocks the next invitation.

## 3. Review and proof · LG-125

Apply [the factory lesson brief](../../factory/lesson-brief.md) to each encounter. Use a visible goal, a manipulable object, separate help, a changed use and a return with a real consequence. The normal neighbour greeting, supper lights and reopened Page remain the story consequences. Check separately whether each harder idea gets a later use. Report missing evidence honestly. New work must explain how its deeper question changes reasoning and how a player can still enter directly with support.

- Test all nine settings pairs and both switch directions. On a narrow phone and tablet, exercise two contrasting farms in detail. One uses short text with planning, the other original clues with pictures. With sound off, follow both stories. Switch just one control mid-pour, mid-tray and mid-reading. Verify preserved work, independent help and unchanged story decisions.
- Try keyboard, touch, reduced motion, optional audio with transcript, an offline restart, an older farm with a reading choice, unknown data, copy and restore, temporary play, cancellation, storage failure, a stale tab and a farm switch. Confirm story destinations and arrival eligibility remain correct.
- For each toy, show a plausible mistake and an alternative correct plan. Verify an ordinary quick visit still works. Use existing saves and synthetic fixtures for automation. No child data. A browser run establishes behavior only.

## 4. Curriculum sources and limits

[Spec 49](49-six-act-curriculum.md) §§5 and 8 govern the encounters. These are candidate connections under the [six-act strands](../six-act-strands.md). No atlas, mastery or coverage change. Refreshed [Jane’s lesson guide](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) and the [Marble source revision](https://github.com/withmarbleapp/os-taxonomy/tree/d0e68328407b5c60a45f1e40bc0ef3a4e601284e) on 19 December 2026. Retain the separate example and skip-without-loss approach studied in 679. No upstream code or text imported. Use [the project’s pinned edges](../../curriculum/marble/dependencies.json) at 96a7933.

| Candidate | Direct hard prerequisites and entry support |
|---|---|
| M3 fractions of amounts `mt_cFltwUQi-d` | `mt_g3W0mdADVu`, `mt_-hTTat0mBR`, `mt_vKcxX6iNOA`. Start with a full outline and equal parts, halve and halve again. |
| M3 equivalent fractions `mt_FbDKeLfBCo` and sums `mt_a1FdAsRKOF` | Equivalence needs `mt_MyGblah2yY` and `mt_vKcxX6iNOA`. Sums need `mt_Kr3IyA6m-O`. Align both scales to one whole and offer twelfths. Retain the chain and supports in 679. |
| M2 equal groups `mt_PZ909yPrEC` | `mt_OvyoRo47K-`. Build one group, add another and count the whole. Keep single scoops. |
| E3 inference `mt_lp3qyEujIv` | `mt_GugVunb2lI` needs `mt_scBgiMKhG_`. Reread a line, find its pictured referent, check a guess against it. |
| H1 questioning sources `mt_TTzJTF-OkG` | `mt_2GDBmKCJxs` and `mt_VXcua6-txq`. Name the sources, match landmarks, compare accounts and show the limit of the evidence. Retain 629’s support. |

The planning problems are applications. They do not establish general proficiency in volume conversion, division or historical analysis.
