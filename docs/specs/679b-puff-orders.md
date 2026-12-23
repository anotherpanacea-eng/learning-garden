# 679b · Puff orders (addendum to 679)

LG-97 / LG-100 · Act I · strand M2 (Ember's supper) · branch `claude/lg97-puff-orders-20261218` · main `f2d32c7c` · Marble pin `96a7933`

Spec 679's checked study and teaching requirements apply unchanged. Codex verified on Dec 17 that Jane LESSONS `58b0436` and Marble research and dependencies `d0e6832` are unchanged from §11.

## Teaching encounter

The existing optional guided **Ember needs a plate** stays exactly as it is. This addendum adds a separate optional challenge beside it.

After a six-puff sitting is served (§6.1, free 3×2 or welcome tables 2 and 5), **Ember's order** appears beside Next. It is offered only on six-puff sittings, is optional, and never opens itself. Inside, six puffs sit in a pile with one empty plate. Two cards are played in order, A then B.

- **A** “Two each. How many plates?”
- **B** “Two guests. How many each?”

B opens only after A is served. The player builds each table by adding or removing plates and moving puffs. The six puffs are conserved, so puffs are never added or removed. Removing a plate returns its puffs to the pile. No slot is prefilled, no plate count is drawn ahead, and neither the card, Hear nor any reply speaks the missing number. When both are served, they stand side by side as three pairs and two threes, each labelled with the player's own counts and a shared “6 puffs”.

## Candidate topics (for Codex review)

| Topic | Name | Hard prerequisite |
| --- | --- | --- |
| `mt_LpSuPgL31x` | Division as equal sharing (B) | `mt_zuKAX6lcYR` |
| `mt_iNdrM2-oJf` | What Division Means (A against B) | `mt_LpSuPgL31x` |
| `mt_0u4KLbvBa1` | Odd and even numbers (spare puff) | `mt_LpSuPgL31x` |

These are candidate homes only. Coverage claims wait for prerequisite support. Odd and even is exposure only and never claims coverage.

## Routes

1. **Fast welcome.** Next stays focused. The six sittings, cream whiskers, Fill all plates and resume position are untouched.
2. **Free supper.** The offer follows the §6.1 lifecycle and appears only on six-puff tables.
3. **Deeper order.** Card A, then card B. Closing at any point restores the served table, its locked tools and Next.

## Worked numbers

| Card | Correct table | Swapped table | Reply to swapped |
| --- | --- | --- | --- |
| A | 3 plates × 2 | 2 plates × 3 | “You gave more than two to a plate.” |
| B | 2 plates × 3 | 3 plates × 2 | “There's a plate with no guest.” |

## Feedback

The puzzle bell checks the arrangement and names only what the player can see. Replies may read the player's own table but never state the missing number. Nothing is fixed automatically. A swapped or uneven table stays as the player built it until they change it.

- Puffs left in the pile → “Some puffs are still waiting on the pile.”
- Swapped table → the row reply above.
- Uneven plates → “These plates don't match. Plate 2 has more than plate 1.” The reply names the first fullest and the first emptiest plate on the player's own table, as Ember's free table does. The fuller plate glows.
- Correct → **Toasty!** and the table locks.

**Show me** opens a separate tray with eight puffs. A shows four plates of two and B shows two plates of four. It closes without touching the six-puff table.

## Spare puff

After B is served, the player may optionally bake one more puff using the existing bake function. It is offered once. The player taps it to Pip or Ember. The chosen character plays one of their existing reaction poses with a warm line naming the gift. No new asset is added. The puff is delivered once and then gone. The two portions of three stay locked.

## Escape and Help

Close, Back, Next, a farm switch or a new `fresh()` discard the puzzle. Help hides it and keeps its state. Back from Help restores it exactly.

## Access

Hear reads the card and the player's current table (“Three plates. Two, two, two.”). Keyboard moves focus between pile, plates and add/remove controls, with Enter to move. Touch uses taps. Silence loses nothing because every reply is also on screen. The layout fits 320 px wide and short landscape without scrolling the bell off screen.

## State

Temporary and in memory only, within the open counter. No saving, score, story write or gate. The welcome bell stays credited once and disabled while the puzzle is open.

## Acceptance

1. A accepts only 3×2 and B only 2×3. B opens only after A.
2. Each swapped arrangement gets its row reply above and stays as built.
3. Uneven and incomplete tables get revision replies with no missing number in text or speech.
4. Six puffs are conserved through every add, remove and move.
5. The Show me tray uses eight puffs and leaves the six-puff table unchanged.
6. The extra bake reuses the existing bake function, is offered once after B, goes to Pip or Ember with their visible reaction, and the portions stay 3 and 3.
7. Help mid-puzzle then Back restores the exact arrangement.
8. **Restore** Close at any point restores the served table, its locked tools and Next.
9. **Welcome** the welcome route with Next only reaches the normal ending with resume intact, and the welcome bell stays credited once.
10. **Free** the offer appears only on six-puff tables and hides on any later edit.
11. **Temporary** after close or reload, no puzzle state, score or story write remains.
12. Existing guided Ember needs a plate behaves as before.
13. The layout passes at 320 px and in short landscape.
14. Offline reload serves the counter from cache.

## Implementation files

- `dist/world/counter.mjs` holds the offer, puzzle view, bell, Show me tray and extra bake offer.
- `dist/world/supper-core.mjs` gets the plate controls, move and bell check. The loose pile can hold all six, exceeding the ordinary scoop limit of five.
- `dist/world/supper-scene.mjs` draws the recipient in the existing happy pose.
- The existing bake function is reused unchanged.
- `dist/world/content/supper.json` holds card and reply text.
- The existing supper test module covers acceptance 1–12.

No new runtime files. A new test file is allowed only if the existing supper module cannot hold the cases. The index, shared controls and worker are coordinated with the jug branch. Codex owns offline cache regeneration.
