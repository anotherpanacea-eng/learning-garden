# 704 · What the neighbors bring back

**LG-146 · Specification for review only.** Six optional objects give [702](702-next-encounters.md) its fifth test, a consequence another character can use later. A player might put a strip beside Dot’s workshop, come back offline and find Dot comparing two new knocks. The strip says nothing about what the player already knows. No implementation, migration or curriculum credit in this change.

## 1 · Leave something for later

At each source offer two illustrated, named objects and a way to leave without choosing. Show who will use each object and where. Picking one explicitly leaves it, even before a first attempt. Show which one is there and let the player replace it or take it back at the source. Nothing is preselected on an empty farm. Neither variant represents a preferred answer. Keep controls outside the exercise, especially outside the writing editor. Never derive a choice from play.

On the next fresh opening of the receiving activity on that farm, show the chosen object and offer the matching extra case. Snapshot the invitation on entry. Reopening a help panel, changing support or unfolding the same study must preserve the current case, drafts, draws and focus. A later opening can be on the same visit. No clock, sleep, first-visit marker, consumption or automatic restart. Removing an item ends its invitation on the next fresh opening. No sender needs to know whether anybody came back.

Keep the original quick route and investigation. Anyone can try either extra case from the receiving activity without leaving an object. No prerequisite for opening it, no automatic solution and no penalty for declining. Leave offers, pins, Pages, binding, travel, endings and every existing story choice alone. No High Ford dependency.

## 2 · The six choices

Each row names one optional key inside `progress.worldMarks`. The only values are the two literal strings shown, in order. Each extra case uses the host’s existing controls or a separate example beside them. Never replace the original evidence with invented play history.

| Source and key | Two objects | Later invitation and observable difference |
| --- | --- | --- |
| 702 §1 · Bobbin’s farm rail → Act III seed sorter · `testCard` | `acorn` or `bell` on a sealed test card | The owl brings a fictional red, round, wet packet for the marsh or a gold, long, dry packet for the orchard. Compare color with water on the first and pod with water on the second. Predict before revealing the printed plan. Neither rule learns. |
| 702 §2 · Ferry mast → Act IV Gazette · `windBag` | `puff` or `gust` pennant | Rabbit opens a spare four-tile bag, two Puffs and two Breezes or two Gusts and two Breezes. Which finishes can happen? The boat cannot win with the first, the duckling cannot win with the second. Both can tie. Show the actual tiles separately from the original race log. |
| 702 §3 · Pip’s desk → Act VI bridge model · `cartSketch` | `apples` or `spools` drawn on the cart | A traveler brings five or six counters for two crossings on the three-token reed sample. Try two and three, then three and three. Accept either order when it fits. Keep four-square supports and the three-counter limit. The existing four-counter task stays intact. Nothing changes on the real route. |
| 702 §4 · Archive sleeve → Act V Gazette · `sourceQuestion` | `day` or `bell` tab | The bookseller brings Monday’s first-bell rehearsal sketch or Tuesday’s second-bell stage sketch. Both show three actors. Ask which detail prevents the picture from settling Tuesday’s first-bell dispute. Compare against the original stage log. Keep the town ledger untouched. |
| 702 §5 · Beside the Gazette proof desk → traveling show · `printerMark` | `star` or `moon` printer’s block | The mark appears on the bill. Mira needs a new cue for the hat thrower, just as a star rises or just after a moon disappears. Try two readings and revise aloud or on paper. Only the block can be left. The choice works without ever opening the editor. |
| 702 §6 · Beside Dot’s sound model → clear-day farm workshop · `knockStrip` | `dots` or `bars` on the strip | Dot puts up the strip and brings stretched waits of one and three steps or two and four. Compare first arrivals, then reverse the pair. Both start together. Use only illustrated mallets. No weather prediction, shelter advice, real distances or timed input. |

Check the [packet rules](../../dist/world/seed-owl-core.mjs), [wind outcomes](../../dist/world/wind-bag-core.mjs), [deck limits](../../dist/world/bridge-deck-core.mjs), [dated records](../../dist/world/last-crate-core.mjs), [proof desk](../../dist/world/proof-desk.mjs) and [mallets](../../dist/world/sound-paths.mjs) when building. In particular, `planTrips` assumes four counters. Give the extra case its own total and preserve four as the original default. Keep all explanatory text readable with audio off. Use labeled shapes, taps, keyboard, reduced motion, the same evidence at both reading settings, a visible hint and a separate worked example.

## 3 · Save boundary

- Reuse [farm-data.mjs](../../dist/world/farm-data.mjs) and [farm-panel.mjs](../../dist/world/farm-panel.mjs). Extend `readWorldMarks` with the six exact key/value pairs above. Require own properties and exact strings, no coercion. Preserve the existing true-only `windowRule` and `boxPatternRule`. Missing, malformed, unknown or mismatched values give no invitation. Read old farms as they stand, without a version change, inferred choices, backfill or writes on open.
- Store only the current object per source. No record of attempts, success, timestamps, history, player text, drafts, answers, drawings, explanations or inferred ability. A host passes only the named choice to the existing round and invokes `farms.changed()` on an actual change. No new store, network call, content analysis, log, speech capture or editor access. All other activity state stays visit-only under 702, including its §5 discard rules.
- `applyRound` currently overlays marks on previous progress. Simply dropping a key from the round would bring it back. On explicit removal delete it from the in-memory marks and remember just that key pending deletion in the round, outside serialized progress. Replacing it cancels deletion. When composing each save or copy, clone previous marks, remove only explicitly cleared known keys, then overlay validated marks. Omit the map if empty. Do not erase unfamiliar siblings during ordinary local writes. Retain removal intent across queued writes and retries for the same round. Reset both marks and deletion intent at `loadRound`, including fresh and empty farms. Leave no empty marks object to trigger a spurious keep-visit prompt.
- Use the existing farm ID, queued writes, revision check and status messages. Never announce a save on click or merely because the queue drained. On failure or an older tab losing a revision race, preserve the newer farm, show the existing recovery and copy options and require a fresh load before overwriting anything. Check the originating round before applying delayed callbacks. Dismiss stale invitations on a farm change.
- **Just explore** can carry a choice within the visit. It writes no farm. Only deliberate keep or copy may carry it further. Normal copies and recovery copies use the same validated projection through `portableProgress`, `makeCopy` and `previewCopy`. Preview a neutral object label, never raw input. A restored farm gets the objects in its copy only. Earlier builds can omit unfamiliar objects when exporting. Never claim an old copy can restore them or silently replace a newer farm.

## 4 · Teaching scope and evidence

Retain [702 §§1–6](702-next-encounters.md) and the [five tests](666-learning-in-the-world.md). The new contribution is a return opportunity. No result indicates independent reasoning, prerequisite completion or mastery. The following are the [pinned topics](../../curriculum/marble/topics.json) and all [hard prerequisite paths](../../curriculum/marble/dependencies.json) at `96a7933`. Each arrow leads from a topic to what it requires. Keep the separate prerequisite teaching in the referenced sections.

| 702 reference | Target → prerequisites |
| --- | --- |
| §1, line 31 · C1-I → II | `mt__p5n8z5soJ` → `mt_XbGfVhfiUz` |
| §2, line 48 · M6-III → IV | `mt_J4j7d3iAfg` → `mt_iFFKZd-Vgv` |
| §3, line 65 · S1-II → III | `mt_nNYo5A-7Bl` → `mt_hi8cVycbwn` → `mt_XirhnAB6Ye` and separately → `mt_ZFwPZaDJ0_` → `mt_Wa44s-f8Ws` → `mt_vJO5Bxk4z-` → `mt_XirhnAB6Ye`. Related practice `mt_e3-_toGuWf` has no hard prerequisite. |
| §4, line 82 · H1-II → III | `mt_2GDBmKCJxs` → `mt_VXcua6-txq` and → `mt_9REmUc8r4D` → `mt_VXcua6-txq` |
| §5, lines 97–99 · E4-I → III | `mt_I65kFjWwnF` → both `mt_o8ciHks8t2` and `mt_OyOYHlZ2_T` |
| §6, lines 118–123 · S7-II → IV | `mt_BO_AHGLCk0` → `mt_4pLvMN8uzL` and → `mt_IhWzO4sQPg` → `mt_TlLE4cZgOr`. Keep the separately reviewed safety path outside the model. |

[Jane’s review gates](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md#review-gates-spaced-review-built-into-quests) informed the return to an idea in a different setting. Here players control when to return. No review queue or unlocking rule. [Current Marble](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/dependencies.json) differs from the pin, including historical accounts and the ruler chain. No repin, atlas change, imported lesson text or new prerequisite exception.

## 5 · Before a playable release

1. Exercise all twelve variants and absence. Each changes the actual extra case as above. Test choosing before any attempt, replacing, taking back, cancelling, returning twice, and going straight to the receiver on a fresh farm. Playing, declining and asking for help never write an object.
2. Extend [farm checks](../../test/world-farm-checks.mjs) for old farms, malformed and mixed marks, unknown siblings, six choices with both legacy marks, and a removal followed by another save. Round-trip through offline reopening, ordinary copy, recovery copy and restore. Verify an older tab cannot resurrect a cleared choice. Test a save failure and a rapid choose, remove, replace sequence.
3. In a browser switch between two farms with differing choices, temporary play and a new farm while a save or callback is pending. Verify the actual invitation and object as well as storage. Compare story and offers before and after. Use synthetic editor text and verify it never appears in copies, persistent storage, logs or requests.
4. Check skipped entry, a changed case and a surprising valid answer at phone width with sound off, reduced motion, keyboard and touch. Verify support changes preserve work. A household observation remains separate evidence of whether anyone chooses to return or learns anything.

**Decision for production.** Approve the six optional choices and the same-visit return rule before implementation. Start with the ferry bag and Gazette to prove one complete cycle including removal and offline recovery before expanding to the other five. Keep the courier hold.
