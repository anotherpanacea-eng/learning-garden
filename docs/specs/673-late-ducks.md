# 673 · Late ducks

LG-92 · [Late ducks order](../../factory/orders/willowbank-next/SLICE-SPEC-late-ducks.json) · Planning draft by Opus with Codex revisions. Game `0d4dd95342c194edfc8cd839ae55b701eb3e8625`, Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. No build or save change.

## 1. The scene

At Willowbank (`cafe`), open **Story Loft → Drinks**. In [Act II](120-keeper-of-the-ways.md) the neighbours bring what they have learned to the gathering. It is the interval at the first show in the Story Loft ([670](670-the-first-show.md)). Four ducks sit in the audience with their cups. Then the door creaks and two more waddle in, shaking rain off their feathers. Dot looks at the empty seats and then at the counter. Ember's café recipe card is pinned there beside the two drink jars, one cloud-blue and one star-gold. "One batch is just right for a pair," it says. Can the player make the late pair's drinks without remaking the whole party's?

The player can leave at any moment. The ducks drink happily either way and the show can continue without a timer.

## 2. Observed at the pin

- **The Drinks counter already exists.** `dist/world/loft.mjs:56-61` and `:238-251` hold a cup counter. It starts at zero on every open. At four cups the late pair arrives ("Now there are six seats"), and at six it reads "All six ducks have a drink!" A "Show me with pairs" note explains two pairs and a third. When the farm has the birthday offer, one remembered line appears (`:238`).
- **The recipe rules are pure.** `dist/world/birthday-core.mjs` uses an internal 500 mL capacity and exports `portion` (cloud 100, star 150) and three functions. `adjust(tray, kind, delta)` moves 50 mL per unit of delta and returns `null` outside 0 to 500. `addBatch(tray)` adds one whole portion to both jars or returns `null` if either would overflow. `checkTray(tray, guests)` returns each jar's difference from `guests / 2` batches and `matches`. The module holds no state, so it cannot leak a tray between visits.
- **The jars are a renderer.** `paintJar(c, v, t)` in `dist/world/birthday-jars.mjs` draws one jar from `{kind, amount, from}`. Its pour stream exists only when `0 < t < 1`, so `t = 1` gives the exact still frame with no motion.
- **The birthday tray is local.** `dist/world/birthday.mjs` keeps `tray` inside `attachBirthday` and resets it with `empty()` on open (`:219`).
- **Celebration reads only flags.** `offers` and `canCelebrate` in `dist/world/loft-core.mjs:4-11` read `page`, `garden`, `celebrated` and the chapter flags. This strip never changes any of these inputs.
- **Marble at the pin.** A check of `curriculum/marble/dependencies.json` and `topics.json` gives the results in §6.

## 3. The extension (planned)

This is one optional strip inside the existing Drinks panel. It is not a new room, toy or chapter.

1. The six-cup counter stays as it is and remains the whole Drinks activity. Visiting Drinks at all stays optional.
2. Once the counter reaches four, keep a button available for the rest of this visit, even after adding or removing cups. Use the existing `late` flag. The button reads "Use Ember's card for the late pair". It opens a strip under the cups with the two existing jars, the scoop buttons (more and less for each jar), "Add one batch", "Empty" and "Set out the tray for 2". Use the same actions as the birthday in separate controls. While open, pause cup editing. Keep all exits available.
3. The strip's tray starts at {cloud 0, star 0} every time it opens. The guest count is fixed at 2 by the story, so no party size is inferred.
4. Matching previews two filled glasses. “Save those two for us!” This is a recipe check. Never add cups from the strip. The player still controls the cup count. A mismatch says which jar is over or short and by how many scoops, using `checkTray`'s differences.
5. "Show me with Ember's card" opens a separate demonstration tray (§4). The player's own tray is untouched.
6. "Leave it" closes the strip and drops its tray. The cup count stays where the player left it.
7. Use the existing offer check for the opening line and card illustration. With the birthday offer, Dot says "I kept your birthday plan! Can we use it just for these two?" Without it, Dot says "Ember left this card at the counter. One batch is one pair." On a remembered visit show Dot unfolding the party card and covering the first two of three batch drawings. Keep the same help and working controls on both farms. Neither line starts the birthday chapter or opens the café dialog.

The strip writes nothing to the farm. Fresh props every visit, as spec 670 test 5 already requires.

**Story count and stage performers.** The drinks count ducks in the audience. That is four seated plus two late, so six cups, or one batch for the pair. Dot, Mira, Pip and the returning magpie are performers and are never counted. The prose, the cup labels and the tests must keep these two groups apart. A test fails if any line counts a performer as a guest.

## 4. Renderer-free trace (planned test)

The same functions with the same rules serve both visits. Only `guests` differs for the checks. Keep guest count and story lines in Loft content. Let `loft.mjs` own the temporary tray, example and exits. Leave the birthday host, both shared modules, farm reader and celebration rules untouched.

| Step | Call | Tray after | `checkTray(tray, 2)` |
| --- | --- | --- | --- |
| Empty | start | 0 / 0 | −100 / −150, no match |
| Uneven pour | `adjust` cloud +1 three times, star +1 twice | 150 / 100 | +50 / −50, no match |
| Correction | `adjust` cloud −1, star +1 | 100 / 150 | 0 / 0, match |
| Whole batch | `addBatch` from empty | 100 / 150 | 0 / 0, match |

The uneven pour swaps the portions, which is the mistake the card is there to catch. The demonstration plays exactly this sequence on its own tray and ends on the correction. The test deep-compares the player's tray before and after the demonstration and expects it to be unchanged.

At the café choose six guests. The uneven pour checked with `checkTray(tray, 6)` gives −150 / −350. The corrected 100 / 150 gives −200 / −300. Two further calls to `addBatch` reach 300 / 450 and match all six. That is the contrast for spec 670 test 4. The whole party needs three batches and the late pair needs one, and the recipe does not change.

`paintJar` gets `{kind, amount, from}` for each jar after every step in both visits. With motion off, every call uses `t = 1`.

## 5. Refining spec 670 test 4

The factory lesson brief's "Ember's jars" test names what may vary and what may not.

| Can change without editing the recipe | Fixed by the recipe |
| --- | --- |
| Guest count (6 at the party, 2 for the late pair) | 100 mL cloud and 150 mL star per pair |
| Who asks and why (Ember's party, Dot's interval) | 50 mL scoop and 500 mL jar |
| Opening line, table line, duck reactions | Separate jars, no mixing, no rounding |
| Which visit owns the tray | A whole batch fits or adds nothing |

Proposed wording for test 4 follows. "At the interval, after four cups, two late ducks arrive. An optional strip uses Ember's card and jars to make one batch for the pair, with its own demonstration. Available with or without the birthday offer. No effect on the ending."

## 6. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: two late ducks have no drink and the interval is short
2 handle: two jars, scoop buttons, one batch, the tray check
3 demonstration: Ember's card pours 150/100, then corrects it, on its own tray. The player's tray is unchanged
4 different use: spec 636 serves a whole party of 2, 4 or 6 at the café. Here the same recipe serves only the late pair at the Loft
5 lasts: mark story.birthday from the café | reaction Dot folds the remembered party plan down to one pair at the Loft on a later visit.
```

Test 5 belongs to the two visits together. A player who shares a birthday plan after Page 1 sees Dot reuse it after sleep. Without that offer this is an optional practice visit with no lasting mark of its own. Neither visit awards credit for pouring.

The two candidates from spec 636 are below. Check direct edges against the pinned `dependencies.json` (direct edges only).

| Candidate | Strand | Direct hard prerequisite | Status here |
| --- | --- | --- | --- |
| Multiplication as repeated addition `mt_PZ909yPrEC` | M2-II | Addition as combining `mt_OvyoRo47K-` | **Supported.** The cup counter combines four and two, and the pairs note shows it |
| Capacity and volume `mt_4lp_b5Pzik` | M5-II | Comparing Capacity `mt_zkFbMLpu3U` | **Supported.** Two jars are read against one shared scale |

Repeated addition also has one soft prerequisite, skip counting `mt_nvdpxAJTBG`. Neither candidate has another hard edge into it. Both jars can still reach 500 mL. Check that another scoop there returns null, and that a batch overflowing just one jar changes neither. Leave unit conversions and general multiplication open.

**Spec 49 §5 encounter.** The card pairs the two ducks with 100 mL cloud-water and 150 mL star-water. Show that three pairs take 100 + 100 + 100 and 150 + 150 + 150 mL in separate jars. Contrast is the swapped pour. Supported practice is the player's tray with help on hand. New use is a different count for a different reason. Return is Dot folding the card. Placement is Act II, the interval of the first show.

## 7. Checks (all planned, synthetic farms only)

1. **Two farms.** Give both farms Page 1, market and garden. Farm A also has `birthday: true` and farm B has no birthday flag. Both reach the strip, match, mismatch, use the demonstration and leave. Compare saved story and birthday data before and after each strip. A can already celebrate without watching. B still needs a third offer and can use the show. On each farm open the strip at four, five and six cups. Check the cup count, `offers` and `canCelebrate` before and after each try. Leave the six-cup line readable. After B offers the show, confirm that both can open the celebration film transcript or skip the film.
2. **Two visits.** Open the café, pour 200 / 300 and close. Open the Loft and get a fresh 0 / 0 tray. Pour 150 / 100, switch back to the café and get a fresh tray. Nothing crosses between visits or farms.
3. **Offline return.** Regenerate the offline worker with `scripts/build-world-offline.mjs`, go offline, sleep and reopen the Loft. The strip loads and its tray is empty. Both jar modules already appear in the cached list. No new media is needed.
4. **Access.** Keyboard reaches every strip button in order. Focus moves to the strip heading on open and returns to the opener on leave. Touch targets match the birthday controls. Motion off shows still jars. Mute is silent. Expose both numeric levels as text. The existing birthday help and focus at the café are unchanged. Leaving help restores the previous tray and focus.
5. **Leaving midway.** Leave the strip, the Drinks panel and the dialog each after an uneven pour. Nothing is written, and reopening starts fresh.
6. **Unit.** Run the §4 table in `node test/world-loft-checks.mjs`, with the demonstration deep-equality check. Run the browser checks in `test/world-loft-browser.py` and `test/world-birthday-browser.py`.

## 8. Research and pins

Adapt the separate worked example in [Jane’s lesson guide](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) and the equal groups and capacity comparisons in [Marble teaching research](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json). Keep the pin. No imported code or research prose.

**Reused** are the spec 636 batch model, `birthday-core.mjs` and `birthday-jars.mjs`. **Adapted** is the Loft's Drinks counter, which gains one strip. **Studied** are specs 636, 666 and 670 and the factory lesson brief.

## 9. Out of scope

No game, save or curriculum change in this draft. Open question for a build review. Does the card folding make Dot’s memory visible enough in still mode?

No new room, separate Loft dialog, saved pours or required attendance. No medals, gates or mastery labels. The birthday chapter never starts from the Loft.
