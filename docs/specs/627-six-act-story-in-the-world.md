# 627 · The six acts in the world: what remains

Draft for review. Planning spec only. It sizes the story work left after the LG-91 day build and proposes an order. It changes no game code, adds no saved state and deploys nothing. Each slice it names needs its own spec and review before it is built.

Checked 2026-12-12 against `main` at `6f6e0b5` and the LG-91 stack up to `3a8d659` (PR 572). A readable version of the same breakdown, with bar strips per act, is kept outside the repo for the owner.

## 1. The finding

The six-act story of [spec 49](49-six-act-curriculum.md) and [spec 120](120-keeper-of-the-ways.md) is mostly built, in the old app behind the Willowbank Library door. The world at `/world/` has almost none of it yet.

- **Old app.** Acts I to V are built end to end. Act VI has chapters 1 and 2 ([606](606-act-six-opening.md)). Chapter 3 (the long rain), chapter 4 (the first journey) and the ending are written with tests in draft PRs [526](https://github.com/anotherpanacea-eng/learning-garden/pull/526), [527](https://github.com/anotherpanacea-eng/learning-garden/pull/527) and [528](https://github.com/anotherpanacea-eng/learning-garden/pull/528) (specs 607 to 609), unmerged since 2026-11-08.
- **World.** The LG-91 build followed the ten-stop plan in [PR 565](https://github.com/anotherpanacea-eng/learning-garden/pull/565). It added six stacked drafts, [566](https://github.com/anotherpanacea-eng/learning-garden/pull/566) to [572](https://github.com/anotherpanacea-eng/learning-garden/pull/572) (specs 621 to 626). They hold a map with ten stops, one full day, and six toys. Every one is framed as an Act I errand or an early glimpse that "decides nothing". The world keeps no story state: no parcel, no Keeper's Pages, no chapters and no endings.

**Estimate.** The subtotals below are additive and do not overlap. Act sizes (§3) count only the scenes, places and contribution adapters for that act. Shared work (§4) counts the pieces every act uses, once. Neither includes film production or language and source review, which are calendar time rather than slices.

| Scope | Acts (§3) | Shared (§4) | Total in the world | Plus old app |
| --- | --- | --- | --- | --- |
| **Native**, all six acts built as world scenes | 32 to 36 | 12 to 13 | **44 to 49** | 3 (Act VI, PRs 526 to 528) |
| *Provisional:* native with an Act V desk shortcut (see Act V) | 28 to 31 | 12 to 13 | *40 to 44* | 3 |
| **Doors only**, story stops open the old act screens (§5, option C) | about 3 | about 2 | **about 5** | 3 |

**From slices to agent days.** On 2026-12-12 the LG-91 build produced six encounter PRs (1,800 to 4,000 lines each, with tests) in about four hours. Story slices carry more scene and art work, so this spec assumes **7 to 9 slices per ten-hour agent day**. That gives about **5 to 7 days** for the full native scope, plus review, art generation, language panels, merging and owner play. The doors-only version works only online (§5).

## 2. What the LG-91 stack adds

| PR | What it adds | Spec | Story placement it claims |
| --- | --- | --- | --- |
| 566 | Map with ten stops, lantern and pennant day, sleep and morning | 621 | Act I errand |
| 567 | Painted valley, painted cauldron yard, last boat home | 622 | Act I, does not advance the supper |
| 568 | Miller's cart: cut a plank and roll a cart across | 623 | Optional Act I delivery |
| 570 | Ember's café plates and Bramble's ribbon tunes | 624 | Beside Act I; anticipates Act II |
| 571 | Frog's hat at the marsh; Nuria's storm-mark parcel at Vadoalto | 625 | Glimpse of Act III; rehearses Act IV |
| 572 | Léon's bell boat: deliver a picture to a window | 626 | Glimpse of Act III correspondence |

All six are held as drafts for owner play. None is merged or deployed.

## 3. Act by act

Sizes are PR-sized slices to stage the act natively in the world. They are estimates, not commitments.

### Act I. After the Storm (4 slices)

- **Specs ask for.** The storm parcel in First Morning. Pip asks every neighbour whether they are the Keeper. Four chapters: find and feed, deliver and explain, investigate and plant, mend the village. The welcome-back supper of six tables, and page 1, the old map.
- **Old app has.** The parcel scene, the Keeper's Pages, the supper and page 1 (spec 120 §16). The chapters run as existing games.
- **World has.** The barn and five-repair mending chain, the lantern and pennant day, Ember's café plates and the mill cart. Spec 610 §4 already makes the dragon night and the storm one event (owner, 2026-12-11): the storm flooded the dragons' last roost and they stampeded through town. The dragon line is spoken in the barn request, and the first visible prompt is "Broken barn? Go talk to the neighbour." There is no parcel.
- **Missing.** (1) Carry spec 610 §4's dragon-and-storm opening into the parcel scene, keeping the spoken dragon line and the first prompt. (2) The parcel scene at the farm, with Pip asking neighbours if they are the Keeper. (3) The supper as a town event; the café encounter can host it. The old supper reads the café's served-table count (six or more, `keeper-story-core.mjs`), so the world needs its own rule for which café services count, without importing learner activity or crediting the LG-91 plates retroactively. (4) Page 1 on the bakery sill.

### Act II. A Town of Our Own (5 to 6 slices)

- **Specs ask for.** A weekly market, a garden across the seasons, Ember's birthday and the town's first show. Then the ending film, page 2 (the flood ledger) and the courier's letter from Vadoalto.
- **Old app has.** The Act II ending, page 2 and the English letter from Vadoalto ([248](248-a-town-of-our-own.md)). Chapter contributions come from existing games, and the milestone film plays.
- **World has.** The café and Bramble's ribbons, which "anticipate Act II without completing" it. There is no market and no Story Loft, and the world has day and night but no seasons.
- **Missing.** A market stall with the orchard keeper's apples; seasons in the world for the garden chapter; Ember's birthday as an extension of the café encounter; a Loft building for the first show, where Dot is asked to stay; the ending scene, film playback, page 2 and the courier's letter. The old chapter readers take kept records from four activities (coin counter for the market, town record for the garden, whole batches for the birthday, the Loft for the show; `act-two-core.mjs`). Each world chapter needs its own contribution event in place of those records, counted inside these slices, and no early toy is credited.

### Act III. Beyond Willow Bridge (5 slices)

- **Specs ask for.** The floating market, the seed exchange, the route by the high ford, and letters up and down the river. Then the ending, *Both Ways Across Willow Bridge*, and page 3, when Nuria recognises Hollis's handwriting.
- **Old app has.** The ending, with the seeds, route and letters readers, the illustrated ending and page 3 ([326](326-both-ways-across-willow-bridge.md)). River Market is a separate room.
- **World has.** Vadoalto and Les Saules stops, with Nuria's parcel (625) and Léon's bell boat (626) as first-visit glimpses.
- **Missing.** The river market as a world encounter; the seed exchange (reeds for apples); the high-ford route as a real walk marked by faded ribbons; letters as deliveries, reusing the lantern and pennant pattern, with Spanish and French model-panel review; the ending, page 3 and the film (specced separately in [PR 569](https://github.com/anotherpanacea-eng/learning-garden/pull/569)).

### Act IV. The Town Has Two Stories (6 to 7 slices)

- **Specs ask for.** Page 4 and Bramble's objection; the wet orchard corner; the Gazette's two explanations and the archive; the meeting with the Wall, the Sponge or Some of Each. Then the ending, *The Map We Changed*, with the guide's change of mind.
- **Old app has.** All four chapters and the ending ([352](352-act-four-opening.md), [601](601-act-four-orchard.md), [602](602-act-four-meeting.md), [603](603-act-four-gazette.md)).
- **World has.** The marsh frog and waterline toy, which rehearses "a change is not a cause". The Paris stop opens the Archive door, online only.
- **Missing.** The orchard corner at the marsh; a Gazette place in town; the meeting scene with the three plans and their costs; the kept plan visibly changing the map, which needs three map variants and their art; the dragons' roost as a stake in all three plans (spec 610 §§4 and 7: the Sponge gives the dragons a home, the Wall leaves them on the island); the guide's change of mind and the ending. This is the heaviest act for art.

### Act V. A Question of Your Own (1 slice, or 5 to 6)

- **Specs ask for.** Page 5, *For the next Keeper*; six project paths; make, change and keep with a stated limit; then the ending, *A Question of Our Own*.
- **Old app has.** The opening, the six paths, the project page and the ending ([604](604-act-five-opening.md), [605](605-act-five-projects.md)).
- **World has.** Nothing yet.
- **Missing.** A native version gives each path a place or prop in town: night garden, gazette, sky night, travelling show, courier route and the Sponge again (5 to 6 slices).
- **The desk shortcut is deferred.** A Keeper's Desk that opens the old project page (1 slice, online) was costed as a shortcut. Under option A (§5) it does not work as a completion route: the old Act V can start only when that explorer's Act IV has ended (`act-five-core.mjs`), and Act VI starts only from the same save's Act V ending (`act-six-core.mjs`). A farm-owned story would not advance from a return link. The desk can stay as an optional visit, or its choices must run against farm state, which is most of the native cost. The 40 to 44 total in §1 stays provisional until that is settled.

### Act VI. The Opening of the Ways (7 to 8 slices, after 3 in the old app)

- **Specs ask for.** A partner and a purpose; routes and a kept exchange plan; the long rain meeting the Act IV plan; the first journey, Hollis coming home and a new apprentice arriving. Then page 6, Hollis's letter.
- **Old app has.** Chapters 1 and 2. Chapters 3 and 4 and the ending are in PRs 526 to 528; reviving, rebasing and reviewing them is about 3 slices.
- **World has.** Nothing yet, though the map already holds the river, the ferry, Vadoalto and Les Saules.
- **Missing.** The three Ways drawn on the map; rain and rising water that damage nothing the explorer mended; three plan-specific flood scenes plus spec 120's missing-plan fallback; the journey upriver, Hollis's arrival, Bramble's ribbons and the apprentice; the island egg hatching after the long rain under every plan (spec 610 §§4 and 7); the ending and page 6.

## 4. Shared work every act needs (12 to 13 slices)

| Piece | Why | Size |
| --- | --- | --- |
| Story save (§5) | World farms and explorer saves never link today; the story has to live in one place | Owner decision, then 2 |
| Story layer in the world | Acts, chapters, pages and endings as world state, plus the Keeper's Pages | 2 |
| Dialogue and cutscene format | [Spec 620](https://github.com/anotherpanacea-eng/learning-garden/pull/564)'s Ink and JSON cutscenes, so scenes stop being bespoke code. 620 is a proposal until it is decided | 2 |
| Contribution rule | One shared contract for which world events count as a story contribution: events in the world, never imported learner activity, and no credit to toys played before the story reached them. Each act's adapters (§3) follow it | 1 |
| Arriving later | [Spec 249](249-story-arrivals.md)'s three entrances (storm, after the mending, with the letter) | 1 |
| Seasons, festivals, Storm Day | Spec 120 §6; unbuilt in both the old app and the world | 3 to 4 |
| Film playback in the world | Act endings carry films. Each film's own production is outside the slice count | 1 |

## 5. Owner decision: which save owns the story

**Decided 2026-12-12 by the owner: option A, the world farm owns the story.** The Library keeps its own independent story on the explorer save.

**What already exists.** Checked on `main` (`6f6e0b5`) and the LG-91 stack (`36e7306`): every world farm is already one record in IndexedDB (`lg-world-farms` / `farms`, `farm-store.mjs`), with readable progress, a copy and preview path, and a one-way read of the legacy `lg-world-prototype-v1` key. So the farm is already the owner of all world progress. **No story state is stored on farms yet,** and nothing reads the explorer saves. The story-layer slice adds story fields to the farm record through the existing `readableFarm` and copy paths, and the one-time copy below. No conflict with the LG-91 stack was found: none of its encounters writes story, acts or pages.

The world keeps farms in IndexedDB (`lg-world-farms`, store `farms`; the `lg-world-prototype-v1` key is legacy input only), and spec 621 says "no matching farms to explorers". All story progress lives in the old explorer save (`number-garden-v1`). The world cannot see where an explorer is in the story, and the old act screens cannot see the world. Every slice in §3 depended on settling this.

| Option | What happens | Cost |
| --- | --- | --- |
| **A. The world farm owns the story** (recommended) | Story state (arrival, acts, chapters, plans, Storm Day) is stored on the farm. A farm whose story has not started can offer a one-time local copy of story progress from one chosen explorer on the same device (rules below). The old act screens keep working on the explorer save for anyone who visits through the Library. | 2 slices. One save to test offline. Story progress may diverge between the two places after the copy. |
| **B. A farm links to an explorer** | A farm is linked once, on the device, to one explorer. The world reads and writes that explorer's `story` record. | 2 slices. The world then depends on the old save's shape and loader, and two codebases write one record. |
| **C. Doors only** | Story stops in the world open the old act screens through the Library handoff. No world story state. | About 5 slices in all. Fails offline, because the handoff needs a connection. Keeps the story in the old interface. |

**Rules for option A's one-time copy.** Explorer saves are per explorer: the old app keeps a roster under `learning-garden-explorers` and one save per explorer under `number-garden-v1:<id>`. So the copy must never guess.

- **Explicit source and destination.** The player picks one source explorer from the roster, shown with the old app's existing explorer badge and notebook disambiguator, and one destination farm, shown with its picture. The roster's active explorer is never used as a default.
- **Known story fields only.** Project the fields the world recognises from the source's `story` record (arrival, acts and their chapters and endings, plans, Storm Day, seen scenes) and omit everything else, including unknown entries under `acts`. A wholesale clone would carry extra data that a current reader may accept. No answers, notes, support or attempt records, and no explorer id, name or other identifier is stored on the farm.
- **Empty destinations only.** The copy is offered only for a farm whose story has not started. At commit, check again that the farm's revision is the one previewed and its story is still empty; if not, write nothing. A farm with any story state is never overwritten. The farm's ordinary progress (repairs, day, crafts) is kept.
- **Source untouched.** The explorer save is read, never written.
- **Once, and not a link.** After the copy, the farm and the explorer are independent. There is no profile matching, no later sync and no record of which explorer was copied.
- **No-copy fallback.** If the roster or saves cannot be read (another browser origin, such as a private preview, storage off, or no explorers), no copy is offered and the farm begins its story through spec 249's arrivals. Nothing is written until the player chooses.
- **Unreadable story.** A source story the world cannot read is not copied, and the farm starts its story as above, per AGENTS.md's rule to keep the rest of the game open.

**Acceptance for the slice that builds the copy:** two explorers and two farms on one device. Change the active explorer before copying. Copy the non-active explorer's story into one empty farm. Verify that only the selected story landed in only the selected farm, that the other farm and both explorer saves are byte-for-byte unchanged, that the destination farm's ordinary progress is unchanged, that a farm with a started story is not offered the copy, and that the copied story survives an offline reload. Also: a source story with an extra unknown field under `acts` arrives without it; and another tab beginning that farm's story after the preview makes the copy write nothing. Spec 249's no-copy route stays available throughout.

**Why A** (recommended by Claude and by Codex's review before the owner chose it). The world is now Home and works offline. Story progress is not learning evidence (spec 120 §11), so a one-time copy carries no assessment risk. The old act cores (`act-two-core.mjs` to `act-six-core.mjs`) are already engine-free, so their rules can be reused against the farm's record rather than rewritten.

## 6. What the LG-91 choices make easier or harder

**Easier**

- The map already holds the story's geography: Vadoalto, Les Saules, the ferry, the old marsh, the mill and the Paris stop.
- The request, make, deliver, dusk, sleep and morning loop is the rhythm spec 120 wants for pages coming free and a night to wonder between acts.
- Delivery is a solved pattern (lantern, pennant, reed-post parcel, bell-boat card) for letters, the exchange and the first journey.
- Nuria and Léon are drawn and characterised on illustrated quays.
- Rules are engine-free and content is JSON per encounter, and the old act rules are engine-free too.
- Fourteen browser journeys, offline checks and the touch-bot recorder make each later slice safer.

**Harder**

- The two saves never meet (§5).
- Doors into the old app need a connection, while the world works offline.
- Spec 620 was applied only to the barn. There is no Ink dialogue, cutscene list or room registry yet. Every scene so far is hand-built Canvas code, which is slow for dozens of story scenes and less portable to another engine.
- Glimpses come before their acts. Nuria and Léon meet the player on the first visit, while spec 120 has Léon write first in Act III and Nuria's recognition of Hollis's handwriting land at the Act III ending. The Act III first-contact lines need a light rewrite so the world and the script agree.
- Spec 610 §§4 and 7 add story the world must carry: the dragon-and-storm opening, the dragons' roost in all three Act IV plans and the egg hatching after the long rain. These are in the act sizes above.
- The LG-91 drafts are stacked seven deep and unmerged. Story slices built now would stack further.
- Spec number 623 is used twice: the miller's cart (PR 568) and the Act III film (PR 569). One needs renumbering before either lands.

## 7. Suggested order

1. **Done: the owner chose A (§5).** The copy rules above become part of the story-layer slice's spec.
2. **Land Act VI in the old app** by reviving PRs 526 to 528, so the whole story exists somewhere playable. About 3 hours.
3. **First milestone: the story save on one farm.** Save (2 slices) and story layer (2): prove the parcel, a sleep, a reopen and the Keeper's Pages on one farm, offline. About half a day.
4. **Second milestone: Act I.** Contribution rule (1), dialogue and cutscene format (2, once spec 620 is decided), Act I (4) and arrivals (1). About a day.
5. **Then about one act per agent day:** II, III, IV (about a day and a half, for the three map variants), V, VI (about a day and a half).
6. **Festivals and Storm Day last.** They are unbuilt everywhere and add the yearly rhythm, not the plot.

Under option A, Act V cannot be shortened to a desk link without blocking Act VI (§3, Act V).

## 8. Rules every slice keeps

Spec 120 §11 applies unchanged: no locks, no re-breaking the town, no score for story, fiction and history labelled, no moral handed down, story progress is not learning evidence, no pressure from the calendar. Spec 49 §5's teaching contract applies to any slice that teaches. The world's existing rules apply: single device, offline after install, no accounts, no network calls for play, no names or ages.

## 9. Pre-spec checks

- **Jane.** `LESSONS.md` at HEAD is [`a5c5a73`](https://github.com/kentlangley/Jane/blob/a5c5a7384cbb6decff698eb0b386067444a33dde/LESSONS.md), unchanged from the pin used by specs 612 to 626. Its separation of authored packs from presentation supports §4's dialogue and cutscene format. Nothing is imported.
- **Marble.** `data/teaching-research.json` at HEAD is [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged from the same pin. Nothing is imported.
- **Strand families.** None. This spec plans story staging only, and names no strand from [six-act-strands](../six-act-strands.md) as a candidate.
- **Hard-prerequisite crosswalk.** This spec claims no topic and adds no teaching encounter, so no hard prerequisite in `curriculum/marble/dependencies.json` applies to it. Each slice in §3 that moves an act's activity into the world inherits that act's existing crosswalk (specs 248, 326, 352, 601 to 609) and must redo it against the pinned files if the activity changes.
- **Reconciliation with specs 49 and 120.** The acts, chapters, pages and endings in §3 are taken from spec 49 §4 and spec 120 §§5 to 7 without change. Spec 610 §§4 and 7 (owner, 2026-12-11) already reconcile the dragons with the storm and add the roost and the egg; §3 carries them. The early Nuria and Léon glimpses (§6) are named for the Act III slices that resolve them. Nothing is changed here.

## 10. Done when

- The owner has read the per-act sizes and the order. The §5 choice (A) is recorded.
- Independent review finds the per-act inventory accurate against `main` and the LG-91 stack.
- No runtime, save or deployment file changes in this PR.
