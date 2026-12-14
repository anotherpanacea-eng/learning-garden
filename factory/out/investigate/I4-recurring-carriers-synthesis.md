# I4 · Which Willowbank toy can carry the next lesson?

**Factory guidance · 14 December 2026.** Start with an action a player can already take. Six groups of interactions give writers a place to look. They share neither a single implementation nor a fixed limit on future toys. [Spec 667](../../../docs/specs/667-task-factory.md) governs dispatch. This record resolves differences between the [Claude](I4-recurring-carriers-claude.md) and [Neon](I4-recurring-carriers-neon.md) investigations at `a37581d5`, using the [first topic passes](../../orders/willowbank-next/README.md) and [I2](I2-kinds-of-play.md) on `269285f2`. Use it in preference to either original map. All new visits below are proposals.

## Choose the action before the room

Check the [valley controls](../../../dist/world/valley.mjs#L627-L638) and [yard](../../../dist/world/cauldron.mjs#L631-L638). A family is a starting point for a writer. The middle column identifies a working action. The right column names the extra work.

| Starting point | What works now | What a variation would need |
| --- | --- | --- |
| Pour, combine or pay · M1, M2, M3, M5, S5, L1 | At `farm` use the [cauldron](../../../dist/world/cauldron-core.mjs). At `cafe` measure [birthday portions](../../../dist/world/birthday-core.mjs), pay or return [market coins](../../../dist/world/orchard-core.mjs) and count Loft cups. | [673](../../../docs/specs/673-late-ducks.md) proposes one pair’s batch in Drinks. Reuse the recipe and jar drawing. The Loft needs its own temporary tray. Never start the birthday chapter there. |
| Measure and fit · M5, S6, S7 | At `mill` compare a length with a gap using [crossing](../../../dist/world/mill-core.mjs). | A rock section needs ordered layers and evidence of relative age. A length check alone cannot model erosion, levers or circuits. |
| Inspect a source · H1, H2, E3, S8 | At `paris` move [Lucie’s glass](../../../dist/world/glass.mjs) and [bookmark the print](../../../dist/world/bookstall.mjs). | [672](../../../docs/specs/672-nile-cards.md) proposes bounded magnification and more than one defensible interpretation. Keep Paris’s single-answer checker local. No general archive drawer exists yet. |
| Observe and record · S1, S2, S3, S7, M6 | Dot’s [garden book](../../../dist/world/garden-core.mjs) at `farm` distinguishes zero, skipped and lost observations. At `marsh` inspect [water levels](../../../dist/world/reed-core.mjs) and [herons](../../../dist/world/herons.mjs). | I2 proposes tallying checks at the Loft instead of counting birds. Food webs and identification keys would need their own actions. |
| Order, repeat or predict · C1, M4, M5, M7, L2 | At `farm` [wind Bobbin](../../../dist/world/clockwork-core.mjs). At `ribbon` [repeat a tune](../../../dist/world/ribbon-core.mjs). | A missing tile can use a saved tune. A sensor or opponent needs a rule. The [Borrowed Sorter](../../../dist/borrowed-sorter-core.mjs) is Library code. The mouse cannot learn, sort features or execute an editable program. |
| Rehearse and project · E4, E5, S6, S8, L2 | Sequence cues in the [Loft](../../../dist/world/loft.mjs) at `cafe` and move [Wick’s lamp](../../../dist/world/shadow.mjs) by the cauldron at `farm`. | A quiet beat needs local duration arithmetic and a silent display. A moving shadow alone cannot model seasons or orbits. |

For act-by-act ideas use [Claude §2.2](I4-recurring-carriers-claude.md) by **name**, as its numbers differ from Neon’s. Retain the [strand families](../../../docs/six-act-strands.md) separately from stop IDs. The [I1 sequence](I1-five-strands-synthesis.md) supplies story order. A topic can have more than one use.

- **Acts I–II.** Keep simple payments, measures and patterns available. Use the archive and jar visits as the first reuse trials. Only Bobbin’s shop-window proposals C1-E1 and C1-E2 move from `cafe` to `farm`. Keep L2-E2 at `ribbon`.
- **Acts III–IV.** Keep C1-E3 at `marsh` and C1-E4 at `cafe`. Try [I3’s source comparisons](I3-far-places-synthesis.md) at the desk. For S8, try the glass for close evidence, the bank or mill for layers and the lamp or stage for the sky. State the model’s limits before proposing a new room.
- **Acts V–VI.** Keep C1-E5 at `vadoalto` and C1-E6 at `ferry`. Fairness comparisons need evidence across cases. Advanced measurement, physics and historical research can stay in specialist activities when the world supplies only a prompt.

**Spaces to defer.** Try the globe as a prop at `ferry` in I1 S4-E1 (Act II). Moving its introduction to Act III would change the plan. [Léon’s bell boat](../../../dist/world/quay.mjs) plays at `saules`. The reed post also handles parcels at `vadoalto`. Neither supplies a globe. Defer a separate Post Office. Try Bramble’s border before a Sign Shop. For the Act IV Meeting and Gazette, first test whether existing stage or page controls can hold two accounts and let the player revise a reason. Bring a specific missing interaction to the owner before committing to another room.

## What changed after the first two topic passes

- [Computing](../topic-triage/clockwork.json) returned **two partial fits at the farm, one at the archive and five without a home**. Repeating a wind predicts a distance. A reacting opponent can still follow a fixed rule. Keep later evidence about learning separate. A print’s credit can inform a discussion of provenance, but a lens cannot authenticate it.
- [Money](../topic-triage/market.json) returned **three close, four partial and three without a home**. Try reversing the transaction. Currently the baker pays a dime for a six-cent seat and the player returns four cents. Let Pip instead buy a six-cent bun and check what comes back. Four pennies settle it, three leave Pip short, a nickel costs the baker a penny. Reuse `offer` from the orchard. The Loft currently sums coins locally. Supply the dish and let the player accept or correct it. A new ticket price alone leaves the role unchanged.
- [I2](I2-kinds-of-play.md) ranks a border repaired from the saved ribbon tune, a tally of visits for Dot, then a quiet beat for the magpie. Keep systematic rhythm work in the Library. Its offline dependencies need checking before any stage adaptation. The owner chooses the next experiment.

## Reproduce the inventory boundary

At Marble `96a7933`, join by topic ID across both arrays of [packs.json](../../packs.json). Claude §2.1 assigned 113 of 130 rows to possible homes, including proposed ones. Those rows name **1,170** distinct IDs. The other **17** name **197**, including 60 shared with the first group. The difference is **137** exclusive IDs. Neon’s wider routing gives ideas for application. Neither map establishes instruction or retires a pack.

| Strand | Exclusive IDs | Contributing rows among the 17 |
| --- | ---: | --- |
| M1 | 49 | packs 210, 212 |
| E1 | 32 | packs 210, 250, 252, 254, 263, 266, 268 |
| E2 | 28 | packs 254, 259, 262, 266, 269 |
| S2 | 26 | packs 148, 174, 234 |
| M5 | 2 | pack 212 and kind 125 |

These are **14 packs and three kinds**. Keep systematic reading, grammar, fluency and body instruction in the Library. Use a sign or letter for a different purpose in the valley. Preserve River Market (117) as a language destination, Sign Painter (125) as a visual extension and Out and About (128) as optional off-screen activity. The M5 references do not make a complete art course.

## What remains to investigate

Start with the 1,590 distinct IDs in the [six-act plan](../../../curriculum/six-act-topic-plan.csv). Subtract sets in this order, always from the remainder.

| Remove | Removed | Left |
| --- | ---: | ---: |
| All IDs in either inventory array | 1,307 | 283 |
| [Coverage rows](../../../curriculum/topic-coverage.csv) with status other than `not yet mapped` | 32 | 251 |
| IDs in the 30 I1 playable-sequence rows only, excluding reserve notes | 26 | 225 |
| IDs reviewed in the clockwork and market passes, including poor fits | 18 | **207** |

Of the 207, L3 has 88, L1 has 26 and other strands have 93. C1 and L2 have none left **in this filter**. The eight no-fit rows from the two passes remain open design gaps. Keep L3 situations fictional and unscored. Start future triage with a bounded story need. Never translate this count into topics taught, mastered or deployed. Keep proposed upstream additions outside the pin.

For each new assignment use the [lesson brief](../../lesson-brief.md). Compare the two reuse trials [only after both have tested builds](../../orders/lesson-reuse/INVESTIGATE-lesson-reuse.json). Do not infer shared runtime code from a shared way of describing a lesson.
