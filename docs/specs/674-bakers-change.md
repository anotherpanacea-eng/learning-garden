# 674 · The baker’s change

Fleet [#1988](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1988) · Follows [LG-92](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-92.json) and the [market triage](../../factory/out/topic-triage/market.json) · Draft spec by Claude Opus, for independent Codex review. Game `8025733a22f16fa4b3a60307cfbf38049facd4c8`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. No build or save change.

## 1. The scene

At Willowbank (`cafe`), open **Story Loft → Tickets**. This is Act II of [spec 120](120-keeper-of-the-ways.md), chapter 4, the first show in the Story Loft ([670](670-the-first-show.md)). At the ticket table the player already sells the baker a 6¢ seat. She pays with a dime and the player gives her change.

At the interval the baker sets out a tray of honey buns. Pip wants one. A bun costs 6¢ and he hands her the same kind of dime. She counts his change into a dish quickly, because the queue is long. Before Pip trots off, can the player help him check it?

Now the player is on the other side of the counter. The price, the dime and the coins are the same. What changes is who receives the change and why it needs checking.

The player can leave at any moment. Pip gets his bun either way, and nothing about the show waits on it.

## 2. Observed at the pin

- **The ticket table already exists.** `dist/world/loft.mjs:39-47` holds it, with “Penny · 1¢”, “Nickel · 5¢” and “Take one back” buttons, a status line and a “Show me how to count on” note that counts from 6¢ to the dime in pennies. `:241-251` sums the coins locally and calls 4¢ “Just right”. The dish is text only. It starts empty on every open. With the market offer, Dot says one remembered line (`:242`).
- **The relationship is pure.** `offer({price, paid}, coins)` in `dist/world/orchard-core.mjs` returns `{total, difference, result}` with `result` one of `empty`, `short`, `exact` or `over`. With `paid` it checks change against `paid − price`. It holds no state.
- **The dish is a renderer.** `drawDish(c, values, t)` in `dist/world/orchard-coins.mjs` draws up to eight coins on the orchard’s felt dish in a 480 × 146 space. The newest coin drops in while `0 < t < 1`. `coinArt` draws one coin, and `coinAt(values, x, y)` finds the top coin under a point. The orchard stall in `dist/world/orchard.mjs:54` already uses all three through `showPicture`.
- **The market offer is one flag.** `readStory` in `dist/world/first-page-core.mjs:15` keeps `market: true`. `offers` and `canCelebrate` in `dist/world/loft-core.mjs` read it. This strip never changes either.
- **The late-ducks strip set the pattern.** [673](673-late-ducks.md), built in #641, adds an optional strip inside a Loft counter. It has a local tray, a separate worked example and a reachable exit during help. Codex’s fix at `d4e11eae` kept the exit visible during the example and announced each change of level. This strip should match both.

## 3. The extension (planned)

This is one optional strip inside the existing Tickets panel. It adds no room, toy or chapter.

1. The ticket task stays as it is, and so does its dish. A button under it reads “At the interval: Pip buys a bun”. It is available from the start of every visit. Nothing about the ticket, right or wrong, opens or hides it.
2. The button opens a strip under the ticket dish. The strip has the orchard dish picture, the same three coin buttons in separate controls, and “Pip checks his change”. A row of words above the dish keeps three amounts apart: “Bun 6¢ · Pip paid a dime, 10¢ · Change in the dish”.
3. The baker supplies the dish. Each opening starts with her first dish. “Another bun” moves to the next of three fixed dishes and wraps around. The order is three pennies (1¢ short), four pennies (just right), then one nickel (1¢ too much). The supplied dishes and their lines live in Loft content, not in the rule.
4. The player may change the dish or leave it as it came. Adding a penny or a nickel adds to the end. “Take one back” removes the last coin, and tapping a coin removes that coin through `coinAt`. The dish holds up to eight coins and keeps “Take one back” within reach at the limit. The ticket table’s own dish is never touched.
5. “Pip checks his change” calls `offer({price: 6, paid: 10}, coins)` and replies by result. Each reply shows the sum.
   - `exact`: “6¢ for the bun and 4¢ back make 10¢. Pip says thank you and takes his bun.”
   - `short`: “6¢ and 3¢ make only 9¢. Pip is 1¢ short.”
   - `over`: “6¢ and 5¢ make 11¢. That’s 1¢ more than Pip paid. The baker would be 1¢ short.”
   - `empty`: “The dish is empty. Pip paid 10¢ and the bun is 6¢.”

   The reply never adds or removes coins. The player makes every correction.
6. “Show me how Pip checks” opens a worked example on its own dish (§4). The player’s dish is untouched. “Next” steps through it with no timer, and “Back to my dish” leaves it at any step. Leaving restores the player’s dish and returns focus to the button that opened it. The strip’s exit stays visible throughout.
7. “Leave it” closes the strip and drops its dish. Changing door or closing the dialog does the same.
8. The opening line uses the existing offer check. With the market offer, Dot says “Pip brought the dish from the orchard stall. Can you help him check it like you did at the market?” The orchard dish picture is the visible memory. Without the offer, Dot says “The baker’s in a hurry. Can you help Pip check his change?” Help and controls are the same on both farms.

The strip writes nothing to the farm. Each visit gets fresh props, as spec 670 test 5 already requires.

**Who pays whom.** Pip is the buyer. The baker is the seller. The player helps Pip check what came back. In the ticket task the player is the seller and the baker is the buyer. No line in either task may swap these roles. A test fails if a strip line calls Pip the seller or the baker the customer.

## 4. Renderer-free trace (planned test)

Both tasks use the same rule with the same price and dime. Only the direction of the change differs.

| Dish | `offer({price:6, paid:10}, coins)` | Correction | After |
| --- | --- | --- | --- |
| `[1,1,1]` (supplied) | total 3, −1, `short` | add a penny | `[1,1,1,1]`, 4, 0, `exact` |
| `[1,1,1,1]` (supplied) | total 4, 0, `exact` | none | unchanged |
| `[5]` (supplied) | total 5, +1, `over` | take it back, add four pennies | `[1,1,1,1]`, `exact` |
| `[]` | total 0, `empty` | add a nickel | `[5]`, `over` |

The worked example plays the first row on its own dish. Unlike the ticket table’s text note, it is Pip checking a dish he was given, and it shows the missing coin found by counting on. Pip starts at the bun’s 6¢ and counts on with each coin: “seven, eight, nine”. He stops at 9¢, one short of the 10¢ he paid. The baker drops in one more penny, he says “ten”, and the change is right. A test compares the player’s dish before and after the example and expects no change.

The contrast for spec 670 test 4 is the same `offer` call for the ticket table. With the player as seller, `[1,1,1,1]` matches the ticket as `exact`. The rule is the same. The question changes from “what do I give back” to “did I get the right amount back”.

`drawDish` gets the current coins after every change. With motion off, every call uses `t = 1`. Each change also updates the status line, for example “3 coins, 3¢ in the dish”, so screen readers hear the new amount.

## 5. Refining spec 670 test 4

Following the factory lesson brief:

| Can change without editing the rule | Fixed by the rule |
| --- | --- |
| Who pays and who checks (baker at the ticket, Pip at the bun tray) | Price + change = what was paid |
| Goods (a seat, a bun), the supplied dish and its order | Whole cents, penny 1¢, nickel 5¢, dime 10¢ |
| Opening line, replies, Pip’s reactions | At most eight coins in a dish |
| Which dish the strip owns | `exact` only when the sum fits exactly |

A third variation needs only content: a 7¢ bun with a dime, or a supplied dish of two pennies and a nickel. No rule edit is needed.

Proposed wording for test 4: “At the interval Pip buys a 6¢ bun with a dime. An optional strip lets the player check the baker’s supplied change and correct it, with its own worked example. Available with or without the market offer. No effect on the ending.”

## 6. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: the baker counts Pip's change in a hurry and the first dish is a penny short
2 handle: the orchard dish, the penny and nickel buttons, take-one-back, Pip's check
3 demonstration: Pip counts on from 6 to 9 on his own dish, then the missing penny makes 10. The player's dish is unchanged
4 different use: at the ticket table the player gives change as the seller. Here the player checks change as the buyer, with the same price and dime
5 lasts: mark story.market at the orchard stall | reaction Pip brings the orchard dish to the Loft on a later visit
```

Test 5 belongs to the two visits together. A player who shares a market idea after Page 1 sees Pip bring the orchard dish. Without that offer this is an optional practice visit with no lasting mark of its own. Neither visit awards credit for a correct dish.

Candidates, checked against the pinned `curriculum/marble/dependencies.json` (direct edges only):

| Candidate | Strand | Direct hard prerequisite | Status here |
| --- | --- | --- | --- |
| Making Change `mt_aWOK1npO5s` | L1-II | Coins & Notes `mt_FIkqA0qhnj` | **Supported.** Every coin button and status line names its value. Notes are left open. |
| | | Buying Things `mt_RNRymbz5SO` | **Supported.** Pip’s purchase is the scene, and the market stall had Pip pay the spoon seller. |
| Buying Things `mt_RNRymbz5SO` | L1-I | Coins & Notes `mt_FIkqA0qhnj` | **Supported**, as above |
| | | What Money Is `mt_SsS7GptD_o` | **Proposed exception.** The world treats practice cents as given and teaches neither money’s purpose nor its history. The topic has no prerequisite of its own at the pin. Leave it to a later Act II or Library encounter. |
| Checking Your Own Work `mt_8dstvf-KKb` | none assigned | No direct edges at the pin | Study only. This is the counting-on look-back in §4. |

Making Change also has two soft prerequisites, money problems `mt_6J1wmCWf41` and coin combinations `mt_AF2BeFQwfX`. The nickel and four-penny dishes touch the second. The arithmetic underneath is counting on within ten. That is far inside fluent adding and subtracting within 100, `mt_cChv2j_-Da`, which spec 633 already names for market change. No proficiency claim is made.

This strip does not claim Being a Good Seller `mt_cq711F7ruL`. Its hard prerequisite, Who Is a Customer `mt_vpMDMbx4pc`, is not taught anywhere here. The `over` reply mentions fairness to the baker only in passing.

**Spec 49 §5 encounter.** The teaching is Pip counting on from the price to what he paid. The contrast is the short dish against the nickel that overshoots. Supported practice is the player’s own dish with the example on hand. The new use is checking as a buyer instead of giving change as the seller. The return is Pip bringing the orchard dish after a market offer. Placement is Act II, at the interval of the first show.

## 7. Checks (all planned, synthetic farms only)

1. **Two farms.** Give both farms Page 1, birthday and garden. Farm A also has `market: true` and farm B has no market flag. Both reach the strip and work all three supplied dishes and an emptied dish. Both use the example, leave at each step, and leave the strip. Compare saved story and records before and after. Check `offers` and `canCelebrate` before and after on each farm. The ticket table’s dish and its “Just right” line behave as today, before, during and after the strip.
2. **Independent dishes.** Put three pennies in the ticket dish. Open the strip and get the baker’s first dish. Correct it, leave, and find the ticket dish still at three pennies. Open the orchard stall in the market and find its dish fresh. Nothing crosses between visits, dishes or farms.
3. **Offline return.** Regenerate the offline worker with `scripts/build-world-offline.mjs`, go offline, sleep and reopen the Loft. `orchard-core.mjs` and `orchard-coins.mjs` are already in the cached list. No new media is needed.
4. **Access.** The keyboard reaches every strip control in order. Focus moves to the strip heading on open and returns to the opener on leave. Tapping a coin and “Take one back” do the same thing. Motion off shows the settled dish. Mute is silent. The dish total is always in text. Touch targets match the ticket buttons. Check a 320 px wide phone and a short landscape screen.
5. **Leaving midway.** After a correction, leave the strip, the Tickets panel and the dialog in turn. Nothing is written, and reopening starts with the first supplied dish.
6. **Unit.** Run the §4 table in `node test/world-loft-checks.mjs`. Add the role check in §3 and the third-variation content check in §5. Run the browser checks in `test/world-loft-browser.py`, and `test/world-orchard-browser.py` to confirm the orchard dish is unchanged.

## 8. Research and pins

Refreshed 2026-12-14. Jane [`LESSONS.md` at `c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) and Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) are both unchanged since spec 673.

From Jane, studied only “When the kid gets stuck”. Help shows a worked example of a similar problem and leaves the learner’s own attempt in place. From Marble, studied three records:

- **Buying Things `mt_RNRymbz5SO`.** Treats buying as a sequence that ends with checking the change, and suggests playing both shopper and shopkeeper. This strip is the shopper’s half of that pairing.
- **Coins & Notes `mt_FIkqA0qhnj`.** Warns that a coin’s size does not rank its value. The nickel dish is one coin worth more than three.
- **Checking Your Own Work `mt_8dstvf-KKb`.** Says to model a definite check aloud on a real slip. That is Pip’s count-on.

Making Change has no teaching record at `d0e6832`. No upstream prose, code or data is incorporated.

**Reused:** `orchard-core.mjs` (`offer`), `orchard-coins.mjs` (`drawDish`, `coinAt`) and the Loft’s three coin buttons. **Adapted:** the ticket table, which gains one strip. **Studied:** specs 633, 666, 670 and 673, the factory lesson brief and the market triage.

## 9. Out of scope and open questions

No game, save or curriculum change in this draft. No new room, separate Loft dialog, saved coins, attendance requirement, medals, gates or mastery labels. No paper notes. No orchard stall changes.

Decided by the owner on 2026-12-14, with Codex's build clarifications on PR 643:

1. The bun is available from the start of every Tickets visit. The ticket task is not a prerequisite.
2. With the market offer, a red apple pin sits on the dish handle, and the text says so. Both farms get the same playable dish.
3. Each opening starts one penny short. “Another bun” cycles short, exact, over, then short again. No index is saved. Reselecting Tickets is not a new visit.

Replies are worked out from the current dish after any edit. Tapping a coin removes that coin, “Take one back” removes the last, and a named button for each coin in the dish gives the same choice by keyboard. The strip has its own coin buttons, separate from the ticket table's handler.
