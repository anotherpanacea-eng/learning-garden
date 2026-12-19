# 680 · Floating market and the high ford

LG-98 · Willowbank Act III route and first playable slice. **Draft route and specification for independent review and build admission. This PR changes no runtime, save or deployment file.** Game `main` `e369ed77`, Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Builds on the #657 investigation [act-iii-landing](../../factory/out/investigate/act-iii-landing.md). Story source: [act-3.md](../content/120-story/act-3.md). Ending contract: [326](326-both-ways-across-willow-bridge.md). World story: [627](627-six-act-story-in-the-world.md). Definition of done: [666](666-learning-in-the-world.md). Layering: [620](620-world-core-split.md). Rigor model: [673](673-late-ducks.md). Opening gate: [one-jug-trial](../../factory/out/investigate/one-jug-trial.md) (LG-97).

**Done when (LG-98).** A reviewed route runs from the Act II letter through the exchange, the ford and the two-way post to Page 3. It names the first playable slice, the visible return and the art needs.

**December 17 revision against `3e18f828`.** Build one market. This spec owns the ferry mat and the spare basket. [Spec 683](683-act-three-world-chapters.md) owns the other three chapters and the voluntary offer on that same mat. [Spec 681](681-world-story-layer-and-arrivals.md) supplies the shared story rules. The market-first decision rules out shipping the fallback rate tray from draft #699 alongside this encounter. See §9 before advancing production.

## 1. Observed at the original pin (`e369ed77`)

The following observations and line numbers describe the earlier world. On `3e18f828`, `story-layer-core.mjs` supplies later arrivals, Act III state and story merge rules. The older story whitelist and letter handling no longer describe the running game. Follow §2 for integration.

- **The Act II ending at that pin.** In `dist/world/first-page.mjs:268-274`, **Celebrate** is an explicit button that appears when `canCelebrate(round.story)` holds (`dist/world/loft-core.mjs:9-11`: `celebrated`, or at least three `offers`). It records `story.celebrated: true` once and opens `attachCelebration` (`dist/world/celebration.mjs`). That dialog leads from the party to Page 2 (`ledger`) and then to Nuria's letter (`upstream()`, `:40-49`), which ends with "To be continued…" and a `.town-controls` row holding the ledger button and **Back to the celebration**. **Page 2** and **Nuria's letter** stay as buttons on the map page once `celebrated` holds (`first-page.mjs:80`). The world never records that the letter was *opened*. The old app's Act III gate `actTwoView(state).letterVisible` (326) has no world counterpart.
- **The story record.** `readStory` (`dist/world/first-page-core.mjs:6-23`) keeps only known keys: `parcel`, `tables`, `page`, `show`, `celebrated`, `birthday`, `market`, `garden`, `reading` and `asked`. `applyRound` (`dist/world/farm-data.mjs:54`) merges `round.story` over the previous story, so unknown keys survive a save. `portableProgress` (`:107`) exports only what `readStory` returns, so a new story key needs a reader before it survives a farm copy. No Act III state exists.
- **The stops.** `dist/world/content/valley.json` has ten stops. They include `farm`, `ribbon` (Bramble's gate), `ferry` (Lake ferry), `marsh`, `vadoalto` ("The river market is open.", Library route `#mercado`) and `saules` ("Pip has a postcard for Léon.", `#library/copy`). The stops are wired in `dist/world/valley.mjs`, which `cauldron.mjs:1191` attaches through `attachValley`. `cauldron.mjs` itself wires its own actors (`:292-301`: the cauldron, the island ferry crossings, the Library door, the coven, the egg and the repair sites) and the farm panel (`farms`, `:1172`).
  - `vadoalto` opens Nuria's reed post (`toReed` → `reed.open('vadoalto')`, `valley.mjs:753-757`). Her stall is drawn by `paintNuria` in `attachRiverbank` (`riverbank.mjs:36-39`).
  - `saules` opens Léon's quay (`toQuay`, `:748-751`), with `attachMooring` and `bellBoat`.
  - `ferry` is where Dot takes letters. `giveToDot` accepts only `location === 'ferry'` (`reed-core.mjs:47-51`). The mail pocket hangs on the dock at `ferry.x + 55` (`riverbank.mjs:44`). `ferry` is also the active destination of the day's `fly` step (`valley.json:180-183`, "Raise the pennant"). When the player stands at the active destination, `draw` sets `ready` and so `visiting` and `invitation` are false (`valley.mjs:476-483`); the craft area shows the workbench instead (`:514-523`), and `invitation[0]` is not appended (`:566`). An invitation-only opener would therefore vanish at the ferry during the pennant step.
  - The generic invitation (`invite`, `valley.mjs:410-462`) clones a portrait template (`byId(invitations[id][1]).firstElementChild`, `:425`). A new invitation needs its own portrait source.
  - The orchard keeper's striped stall is the Act II **Weekly market** (`attachMarket`, `orchard.mjs:27`; `paintMarket`, `orchard-scene.mjs:8`). It has two entries, both into `attachMarket`'s `open` (`orchard.mjs:176`): the `#market-open` button at `cafe` (`index.html:334`, visibility at `valley.mjs:636`) and **Weekly market** on the map page (`first-page.mjs:264`, `town.market.open`). **No `orchard` stop exists.** The low wet corner appears in `content/orchard.json`'s `apples.map` text. The Sponge appears there, in the first-page overlay text (`content/first-page.json`), in `storm-window.mjs:211` and in `keepers-map.mjs:231`.
- **The posts.** `readMail` keeps `{carried, delivered}` seal codes from `shell | leaf | star` (`reed-core.mjs:32-39`). `sealLetter` replaces `carried`. `readQuay` keeps `{sign, level, gift}` from fixed lists (`quay-core.mjs:3-13`). `windowStory` (`mooring.mjs:5-7`) already turns a kept quay picture into one line. Both readers drop unknown fields.
- **Saving.** `farms.changed()` saves only when the farm has an owner (`farm-panel.mjs:381`). A temporary farm (`farms.temporary`) holds progress on `round` until **Keep this farm**; `visitNeedsCopy` (`:387-394`) lists the `round` fields that make an unsaved visit worth backing up. Every farm entry goes through `enter` (`:139-155`), which calls `loadRound` (`farm-data.mjs:59-80`) except when keeping the visit already on screen (`stayHere`). `round.close()` at the start of `loadRound` only empties the pot (`cauldron-core.mjs:134-137`).
- **Rate rule.** `orchard-core.mjs` has only `offer` (price, paid, coins). It has no grouping or rate rule. The rate in Slice 1 is new behaviour.

## 2. The route, from the Act II letter to Page 3

**Entry and ownership.** Keep free play at all stops before and after the story. Slice 1 ships only the free market at `ferry`. It changes no story fields, reserves no offers and leaves the Act II letter at “To be continued…”. Under Spec 683, the chapter button and the ferry button open the same market. The Act III integration owns these rules:

- **Earned letter.** Viewing Nuria’s letter after the celebration writes nothing. Only **Go upstream** in the opened letter calls `openUpstreamLetter` followed by `startAct(story, 'III')`.
- **Inherited letter.** Joining with the letter records an arrival. Explicitly opening it marks the inherited letter read through `markInheritedRead` as it does today. Only **Go upstream** starts the act. Keep existing earned and inherited progress on load, merge and export.
- **Offer a draft.** After Act III starts, the player can deliberately offer their own work, including a single loose basket or a trade they want to change. An opening, a demonstration or a pre-start visit never counts. Let a player here for the story put down just one basket, offer the draft and leave. No answer check precedes the offer. A successful offer records only the chapter code through `offerChapter(story, 'III', 'market')`. Repeating it leaves the save unchanged. Keep the opener, the mat and any return marker in place.
- **Keep going.** Every chapter remains optional. Page 3 signals “To be continued…” until Act IV is playable. Never infer an Act III accomplishment from an Act II Weekly market flag.

| # | Chapter | World place | What the player does | Visible return | Slice |
| --- | --- | --- | --- | --- | --- |
| 1 | Floating market | Willowbank landing at the `ferry` dock (open question 1) | Pip's apple-for-loaf joke, then the orchard keeper's 3-baskets-for-2-bundles lots at 9, then one more basket (10), then a fresh day to 12, and the spare basket | The spare basket handed back by whoever is at the chosen spot | **Slice 1 (this spec)** |
| 2 | Seed exchange | Nuria at `marsh` (Old marsh), travelling from Vadoalto. Reeds go to the keeper's stall (Weekly market) for the wet low corner | Carry apple seedlings upstream for Vadoalto's flattened orchard and bring reeds back. **These are seedlings and reeds, never baskets of fruit**, and Slice 1's mat and rate are not reused here | A reed clump at the keeper's stall naming the low corner, which `orchard.json`'s `apples.map` text already sets up | Slice 2 (parallel prep) |
| 3 | High ford | A walk from `ribbon` (Bramble's gate) along the old path. Off-map panels for the forks and the crossing (open question 2) | Carry the first letter by land. Blue left, gold right. At the unmarked crossing, choose a marker or follow the guide, and retrace freely (§4.1) | The returning courier uses that exact mark | Slice 3 (parallel prep) |
| 4 | Two-way post | `ferry` (Dot sorts), `vadoalto` (Nuria, up) and `saules` (Léon, down) | Send one letter upstream and one downstream. Give the reply courier the way home. Read the replies | Dot pins both replies. Nuria's and Léon's greetings recall earlier visits when the farm holds them | Slice 3 (parallel prep) |
| E | *Both Ways Across Willow Bridge* → Page 3 | Map page actions (as Act II's) | An explicit **Send the boats & seedlings** action once any 3 of the 4 chapters hold an offer. Then an explicit **Open Page 3** | Nuria at the flood post recognises Hollis's handwriting. Hollis stays offstage until Act VI | Slice 4 |

**Rules for the ending.**
- It needs offers from any three distinct chapters of four, plus the explicit action. It never auto-triggers.
- No trade result, spare-basket choice, ford mark, particular chapter, language, film or correct answer is a condition.
- A fourth offer never resets the ending.
- The film ([634](634-both-ways-film.md), LG-34, on hold) stays optional and never decides eligibility. The still and text ending is the complete delivery, as in 326.

**Kept from Neon High's proposal (act-iii-landing).** Cargo and route choices visibly change something: the spare basket (Slice 1) and the courier's mark (Slice 3).

**Rejected, and staying out.**
- No damage to the earlier parcel.
- No boat-first detour before the land route.
- No shortcut straight to Page 3.

**Familiar greetings, only when earned.** Their world glimpses (625 at `vadoalto`, 626 at `saules`) usually come before Act III (627 §6), but a fresh farm may reach Act III encounters without either. Each greeting is keyed independently to a fact the farm already holds, read leniently:
- **Nuria**, when `readMail(round.mail)?.delivered` holds: "Your Dot got my [seal] letter!" Otherwise a neutral line that claims no meeting, for example: "Hello, Willowbank! Come and see the river from up here."
- **Léon**, when `readQuay(round.quay)` holds: a line built on `windowStory`. Otherwise a neutral line that claims no meeting, for example: "Welcome to Les Saules. Mind the wet boards."

Neither default invents an earlier visit. The act-3.md text "Léon, who keeps the ferry at Les Saules" stays as the neutral introduction when the quay fact is absent, and gets a light familiar rewrite when it holds. Both rewrites belong to Slice 3's companion text and its language gate (§4.2).

## 3. Slice 1 · Floating market (first playable)

### 3.1 Scene

Boats come down from Vadoalto to Willowbank's landing.
- **Opening joke.** Pip offers one apple for one cartwheel loaf, and the Vadoalto baker sits down laughing. The joke has no controls and no check. Its Keeper's note: a fair rate isn't always one-for-one. The rate says nothing about the weights of apples and loaves. That comparison belongs to the Balance Stall job in act-3.md.
- **The keeper's problem.** The orchard keeper and the boat have agreed on today's rate: 2 reed bundles for 3 baskets of apples. Nine baskets sit on the bank beside a three-space mat.
- **Whose load goes first?** Dot needs four reed bundles to patch the roof over the post. The orchard keeper wants to send three baskets home for supper if she can. Show both requests beside the bank. Give the player an empty mat. After the second lot, the roof rack holds four bundles and three baskets remain. **Set these aside for supper** puts the remaining baskets in the keeper’s skiff. The skiff stays on the bank, so **Put them back** restores the same bank and reopens trading. If the player trades all nine, Dot stows two extra bundles under cover but the skiff is empty. **Pull a lot apart** gives the choice back. Dot and the keeper describe what they can do with this load. Neither plan loses an offer.
- **Leaving.** The player can leave at any moment, with no timer. The short options are to make one lot, watch the demonstration, or walk on.

### 3.2 Pure core (proposed `dist/world/market-rate-core.mjs`)

The core is independent of the renderer and imports nothing outside `*-core.mjs` (620 §3). The authored order is fixed at 9 opening baskets, 3 baskets per lot and 2 bundles per lot. Different rates or orders need revised art, examples and checks. The core holds no state, so no mat leaks between visits.

```js
// state: {bank, mat, lots}. rate: {baskets: 3, bundles: 2}, from content.
fresh(baskets)              // → {bank: baskets, mat: 0, lots: 0}
place(state, rate)          // one basket bank→mat; when mat reaches rate.baskets it becomes a lot (lots+1, mat 0); null if bank is 0
lift(state, rate)           // one basket mat→bank; null if mat is 0
pullApart(state, rate)      // reverses one completed lot: lots-1, bank += rate.baskets; its bundles go back aboard; null if lots is 0
bring(state, rate, n)       // bank += n; null unless n is a positive integer
tally(state, rate)          // → {baskets: bank + mat + lots * rate.baskets, lots, bundles: lots * rate.bundles, waiting: bank + mat}
spareOffered(state, rate)   // bank === 0 && lots > 0 && mat > 0 && mat < rate.baskets
```

**Validity.** A state is valid when `bank`, `mat` and `lots` are non-negative safe integers and `mat < rate.baskets`. A rate is valid when `baskets` and `bundles` are positive safe integers. Every function returns `null` for an invalid state or rate, including a structurally impossible state such as `mat >= rate.baskets`. A full mat never persists: the placing that fills it converts it at once. An incomplete mat yields 0 bundles. When the player steps back from the mat, its baskets show as "waiting on the bank". The rate is an agreement at this stall only. It is passed in, and it never touches `round.bag`, coins or any inventory.

**The single-spare handback** (§3.4) is authored for the ten-basket case only: it is offered when `spareOffered(state, rate)` is true **and** `tally(state, rate).waiting === 1`. Other states where `spareOffered` holds (for example eleven baskets, with two on the mat) show the baskets waiting on the bank and offer no handback choice.

**What the numbers cannot tell us.** Keep one panel-local day, `opening` or `fresh`, alongside the mat. Every open starts `opening` with `fresh(9)`, even when someone elsewhere holds a spare. Only **Fresh market day** sets the day to `fresh`. A lift, pull, rebuild, example, hint or change of plan never switches the day. Closing drops the whole panel draft. These are rehearsal days on a mat. They do not advance the valley clock.

A panel-local supper choice parks the three bank baskets in the drawn skiff. They are still the three bank baskets. Pause all mat edits while parked, leaving **Put them back**, Help and exit available. The player can leave with the skiff loaded. On the opening day after handling the tenth basket, keep the answer (`landing`, `orchard` or `later`) in this panel only. An answer ends that round of trading. Show the ten-basket tally as a receipt, freeze its mat and offer **Fresh market day** or exit. Only a named destination places a handback marker (§3.4).

**Controls and their core calls.** Buttons work without dragging. Evaluate the rules again on activation. In the table, “all nine” means exactly `bank === 0 && mat === 0 && lots === 3`. The tally also has to be nine. No keeper or Pip shipment can repeat after backing out a lot.

| Control | Call | Shown or enabled |
| --- | --- | --- |
| **Place a basket** | `place` | Disabled when `bank === 0` |
| **Take one back** | `lift` | Disabled when `mat === 0` (empty mat). It moves one loose basket off an incomplete mat and never touches a lot |
| **Pull a lot apart** | `pullApart` | Disabled when `lots === 0`. It reverses a lot that was completed when its third basket auto-converted: the three baskets return to the bank and its two bundles go back aboard. Its label and icon differ from **Take one back** |
| **Set these aside for supper** / **Put them back** | Park or release the three baskets, keeping the same tally | Only on the opening day with 3 bank, 0 mat and 2 lots. No basket can be traded while parked |
| **Add one more basket** | `bring(state, rate, 1)` | Only on `opening` with all nine. The keeper hands it over |
| **Fresh market day** | `fresh(9)` | Only on the answered opening receipt, or again on a fresh day to reset that day. Clears the receipt, mat, lots and skiff choice. Keeps any pending handback |
| **Bring Pip's three more** | `bring(state, rate, 3)` | Only on `fresh` with all nine, after Pip's contrast question. Disabled once brought |
| **Show me** | opens §3.5 | Always |
| **A hint** | shows the next hint line (§5 inline support) | Always |
| **Leave it** | closes the panel | Always |

### 3.3 Renderer-free trace (planned unit test)

The rate is `{baskets: 3, bundles: 2}`. The trace follows act-iii-landing steps 1 to 4 (`act-iii-landing.md:9-12`) as one playable sequence.

| Step | Calls | Bank | Mat | Lots | Baskets (`tally`) | Bundles | Waiting | Spare offered | Handback offered |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Start | `fresh(9)` | 9 | 0 | 0 | 9 | 0 | 9 | no | no |
| One on mat | `place` | 8 | 1 | 0 | 9 | 0 | 9 | no (bank > 0) | no |
| First lot | `place` ×2 more | 6 | 0 | 1 | 9 | 2 | 6 | no | no |
| Two lots | `place` ×3 | 3 | 0 | 2 | 9 | 4 | 3 | no | no |
| Keep three for supper | Park, then unpark | 3 | 0 | 2 | 9 | 4 | 3 | no | no |
| **Nine** | `place` ×3 | 0 | 0 | 3 | 9 | 6 | 0 | no (mat 0) | no |
| One more handed over | **Add one more basket** → `bring(1)` | 1 | 0 | 3 | 10 | 6 | 1 | no (bank > 0) | no |
| **Ten** | `place` | 0 | 1 | 3 | 10 | 6 | **1** | **yes** | **yes** |
| Ten, `pullApart` once | `pullApart` | 3 | 1 | 2 | 10 | 4 | 4 | no (bank > 0) | no |
| Ten, rebuilt | `place` ×3 | 0 | 1 | 3 | 10 | 6 | 1 | yes | yes |
| Receipt | Choose orchard, leave a marker there | 0 | 1 | 3 | 10 | 6 | 1 | frozen | pending |
| Fresh day, nine | **Fresh market day** → `fresh(9)`, `place` ×9 | 0 | 0 | 3 | 9 | 6 | 0 | no | no |
| Pip's three | **Bring Pip's three more** → `bring(3)` | 3 | 0 | 3 | 12 | 6 | 3 | no | no |
| **Twelve** | `place` ×3 | 0 | 0 | 4 | 12 | **8** | 0 | no | no |
| Twelve, `pullApart` once | `pullApart` | 3 | 0 | 3 | 12 | 6 | 3 | no (bank > 0) | no |
| Eleven (check only) | `fresh(11)`, `place` ×11 | 0 | 2 | 3 | 11 | 6 | 2 | yes | **no** (waiting ≠ 1) |

- **Same count, different invitations.** At the first nine only the keeper can add one. At fresh nine only Pip can add three. Pull a lot apart before delivery and neither is available. Rebuild and only that day's invitation returns. Close on fresh nine, reopen, place nine again and only the keeper appears. The orchard marker stays put throughout.
- **Pip's contrast.** Before `bring(3)`, Pip asks: "Three more than we started with. Three more bundles?" The table answers through action: three baskets make one lot, and one lot brings two bundles.
- **The tenth basket.** It is never a fourth lot. Adding it moves nothing aboard.
- **Boundaries.** `place` on an empty bank, `lift` on an empty mat, `pullApart` with no lots and `bring` with a non-positive or non-integer `n` each return `null` and leave the state unchanged. `{bank: 0, mat: 3, lots: 0}`, `{bank: -1, …}` and `{bank: 1.5, …}` return `null` from every function.

### 3.4 The tenth basket and the visible return

With ten in play and the handback offered (§3.2), the keeper asks what to do with the spare basket:
- **Leave it at the landing.** Dot keeps it by the mail pocket.
- **Bring it back to the orchard.** It goes to the keeper's stall.
- **Decide later.** Nothing is recorded.

Keep one outstanding basket. With a handback pending, the new ten-basket question shows who still has it. Only **Decide later** is available until the earlier basket is taken. It leaves that marker alone. The receipt shows the old tally, so the basket pictured there cannot also be lifted or spent. A pending basket never adds to a later mat. On the next visit to the chosen spot, the person there hands the basket back with one line and one explicit control, **Take the basket**:
- **Dot at `ferry`:** "Still here. Nobody trades just one." See §3.6 for how this coexists with the ferry's other actions.
- **The keeper in the Weekly market:** "Back where it started." The hook sits in `attachMarket`'s `open` (`orchard.mjs:176`), so it appears from **both** entries: `#market-open` at `cafe` (`valley.mjs:636`) and **Weekly market** on the map page (`first-page.mjs:264`).

Taking it back consumes the pending handback exactly once. Clear the visible marker and the button. No new inventory item appears. The choice is never right or wrong, never needed for an offer, and never shown as a score.

**Save boundary, paper test first.** act-iii-landing says "This tests a consequence before choosing any durable farm representation." So:

- **(a) Now: session and paper only. Zero farm fields.** Two lifetimes stay separate:
  1. **The mat and its lots are encounter-local.** They live in the market panel's closure and drop when the panel closes, like the late-ducks tray (673 §3). Reopening always starts the opening sequence from `fresh(9)`.
  2. **The pending handback is farm-visit-local.** It is held in session memory on `round` as `round.spareVisit: 'landing' | 'orchard' | undefined`. It is **not** copied by `applyRound`, not exported by `portableProgress` and not listed in `visitNeedsCopy`, so it is never saved and never makes a temporary farm look unsaved. It survives panel closes, so the player can leave the market, walk to the chosen spot and see the handback. **Take the basket** sets it to `undefined`. `loadRound` sets `round.spareVisit = undefined` as its farm-switch boundary, so choosing another farm, starting a new visit, loading a copy or recovering a town never carries it across farms. Both ways of keeping the current temporary visit preserve it: `keepHere(done)` (`farm-panel.mjs:292-300`, `enter(farm, true)`, bypassing `loadRound`) **and** the panel's ordinary **Keep this farm** button (`#keep-farm`, `keepVisit()` at `farm-panel.mjs:284-290`, which clears `afterKeeping` in `openPanel()` and calls `enter(farm, false)` at `:336-337`); for `#keep-farm` (`!staged.recovery`), `confirm` preserves `round.spareVisit` across `enter` rather than letting `loadRound` discard it. A `pagehide` handler also explicitly clears `round.spareVisit = undefined` (since `valley.mjs:703-719` only closes panels), and a reload loses it.

  In the paper trial, a basket marker is moved to the chosen spot and the scene is turned over. On "return", the facilitator plays the handing-back line. **Test 5 (a consequence that survives sleep, 666 §2) is deferred** until (b) lands. The first build shows a return within a visit only, and claims nothing across a sleep.
- **(b) Later: once promoted, after the §9 gates clear.** Add the smallest lenient fact, a top-level progress key `spare: 'landing' | 'orchard'`, which replaces `round.spareVisit` (one field, not two).
  - **Reader.** A `readSpare(value)` returns the code or `undefined`. Anything else reads as absent, never as an error.
  - **Load and export.** `loadRound` sets `round.spare = readSpare(progress.spare)`. `portableProgress` adds `...(spare && {spare})` from `readSpare(progress.spare)`.
  - **Merge, with removal.** Because `round.spare` is the live value after `loadRound`, `applyRound` must be able to drop a consumed key. The usual `...previous` spread would resurrect it, so `applyRound` first removes it from the copy:
    ```js
    const {spare: _consumed, ...kept} = previous;
    return {...kept, /* existing keys as today */, ...(round.spare && {spare: round.spare})};
    ```
    The same rule applies to `ford` (§4.1) if it ever becomes removable.
  - **Saving.** Both placement and **Take the basket** call `farms.changed()`.
  - **Temporary farm.** `visitNeedsCopy` (`farm-panel.mjs:390-393`) adds `round.spare`, so a temporary farm with a placed basket counts as unsaved; it holds it on `round` until **Keep this farm**.
  - **Required test.** Placement → save → reload (key present) → handback → save → reload (key absent) → export → import (key absent), plus the same with placement only (key present after export/import).
  - **What it never records.** No count, no correctness and no tie to the Act III offer. An older farm without the key plays unchanged. Another farm is untouched.

### 3.5 Demonstration

**Show me** opens a **separate demonstration mat** in the same panel. The Vadoalto boat trader plays three steps:
1. `fresh(6)`, filled to two lots and four bundles.
2. `pullApart` once, giving one lot, two bundles and three baskets waiting.
3. Putting that lot back.

The player's own state, `round.spareVisit` and any pending handback are untouched. The test deep-compares them before and after. **Back to my baskets** restores focus to the opener.

### 3.6 Lesson brief

| Part | Slice 1 |
| --- | --- |
| World | Act III, chapter 1, at the Willowbank landing (`ferry` dock). The orchard keeper needs reeds and the boat has set a rate. Open on any farm as a free visit. Spec 683 adds the voluntary offer here after Slice 1 (§2). If the player skips the slice, the ending still opens from the other three chapters. |
| Toy | New: the three-space mat and `market-rate-core.mjs`. Reused: Pip drawn from the `fox` atlas frame (as `valley.mjs:182`; `pip.mjs` paints a full interior scene and is not used here), the keeper's stall (`paintMarket`) for the orchard return, and the dock pocket position (`riverbank.mjs:44`). `orchard-core.mjs`, `reed-core.mjs` and `loft-core.mjs` are not edited. `orchard.mjs` gains only the handback hook in `open`. |
| Lesson | A writer can vary voices, names and lines. The amounts, rate and sequence are fixed for this trial (§3.2). Misunderstanding to expect: "one more basket, one more bundle" and "three more baskets, three more bundles" (additive against multiplicative). Help: the hint lines and the demonstration mat (§5). Different use: pending (§6, Test 4). |
| Curriculum | §5. Candidates only. |
| Presentation | Baskets, mat spaces and bundle pairs are discrete silhouettes. Baskets visibly leave the bank and the bank's remaining count is shown; each pair of bundles visibly joins a running total (§5). A live text status reads "3 lots · 6 bundles · 1 basket waiting". Keyboard and 44 px touch targets for every control in §3.2's table. Disabled controls say why in their accessible description ("The mat is empty"). Drag is optional and never the only way. With motion off, each step shows its final still. Sound off is silent and loses nothing. Read-aloud uses visible text only. Opens offline once added to the worker list. |
| Farm | Mat and lots drop on close; the pending handback lasts the farm visit and is cleared by `loadRound` (§3.4a). Promoted later: `spare` only (§3.4b). |

**Content, rules and presentation** (620):
- **Content:** a proposed `dist/world/content/market-rate.json` with the fixed order, lines, hint lines and demo steps.
- **Rules:** `market-rate-core.mjs`.
- **Presentation:** a proposed `market-rate.mjs` panel. A writer can change the dialogue without touching the rules.

**Host changes** (more than one, because the ferry is busy):
1. **A standing opener at the ferry.** A `#boats-open` `local-toy` button (like `#market-open`, `index.html:334`), shown when `current === ferry` and hidden elsewhere, set in `draw` alongside `toQuay.hidden` (`valley.mjs:627-638`). It is shown whether or not `ferry` is the active `fly` destination (`valley.json:180-183`), so the pennant step cannot hide it.
2. **An invitation for the plain visit.** `invitations.ferry = [boatsOpen, 'boats-visit']` (`valley.mjs:401-409`) with a new `#boats-visit` portrait template (the flat Vadoalto boat and Pip from the `fox` frame), because `invite` clones a portrait from its template (`:425`). It only applies when `visiting`; item 1 covers the pennant step.
3. **Dot's handback.** When `round.spareVisit === 'landing'` and `current === ferry`, `draw` appends Dot's line to the status and a **Take the basket** action. It is its own button with its own label and focus, as 625's ferry rule asks of each letter and pennant action.
4. **Simultaneous ferry actions.** At the ferry, the pennant workbench or its reaction, **Hand to Dot** (`give-mail`), the floating-market opener, **Take the basket**, the map, the online room and the exit must all be present and usable together, in either order, and the handback must not replace the pennant reaction or the mail greeting. At 568 × 320 they fit without scrolling (625, line 71); adjust the ferry framing (`valley.mjs:645-647`) and the compact grid if needed.
5. **The keeper's handback** in `attachMarket`'s `open` (`orchard.mjs:176`), covering both Weekly market entries.
6. **The farm-visit lifecycle boundary:** one line in `loadRound` clearing `round.spareVisit` (not a farm field), preservation across `#keep-farm` (`!staged.recovery` in `farm-panel.mjs:335-338`) alongside `keepHere`, and an explicit `round.spareVisit = undefined` on `pagehide`.

## 4. Parallel prep for Spec 683

The later slices here describe possible teaching extensions for the chapter owners. Leave `ford` and `letters` below out of the current save contract. The route and post must work without them.

### Different use at the marsh (Slice 2)

At the ferry the player knows how many baskets they have and discovers how many bundles come back. At the marsh Nuria has promised **four bundles of four seedlings** and the player has **twelve seedlings**. Let them draw empty ties and fill them from the crate. Three full bundles empty the crate. Now choose to fetch four seedlings or send three bundles and explain the empty tie. Show a fourth planted row or a marked space waiting for the next boat. Let the player untie and revise. Nuria’s worked example uses another crate. Start without a solved draft. The change is from finding output to planning the supply for a promised shipment. Do not carry apples or the 3-for-2 rate into this exchange. This is a proposed linked return to test. Teaching credit remains open.

### 4.1 Ford route (proposed `ford-core.mjs`, sketch)

Content lists the forks, with the unmarked crossing last:

```js
[{id: 'first', colour: 'blue', tail: 'left', side: 'left'},
 {id: 'second', colour: 'gold', tail: 'right', side: 'right'},
 {id: 'crossing', unmarked: true}]
```

State is `{at, dead, mark}`: `at` is the index of the fork the walker stands at (equal to the fork count on the far bank), `dead` is `null` or the side of a dead end being shown, and `mark` is `null` or the crossing mark.

- `walk(state, forks, side)`
  - At a marked fork: the marked side advances (`at + 1`). The other side sets `dead` to that side: a short dead end where brambles close in and the ribbon is on the other post. There is no count, no failure and no lost progress. While `dead` is set, `walk` returns `null` until `back`.
  - At the unmarked crossing: returns `null` while `mark` is `null` (the panel asks the player to mark the crossing or follow the guide). With a mark, it advances to the far bank.
- `back(state)` clears `dead` if set (the walker is back at the same fork). Otherwise it retraces one fork (`at - 1`), including from the far bank to the crossing. At the start it returns `null`. Retracing never clears `mark`.
- `markCrossing(state, choice)` takes `ribbon | cairn | guide` and is valid only at the crossing. It replaces any earlier mark. On a later walk, the stored mark is shown at the crossing and can be changed there before crossing again.
- **`guide` fallback.** **Follow the guide** is available at every fork. At a marked fork it advances along the marked side without a dead end and records nothing. At the crossing it sets `mark: 'guide'`: nothing is tied or stacked, and the guide walks a visible line across.

**Dual encoding within one knot family.** act-3.md (`:11`) says every ribbon is tied in "the same knot" as the bow Bramble tied on the parcel. So both ribbons use Bramble's bow (the shape drawn by the nested `bow(colour)` helper inside `ribbon-scene.mjs`, `:204`, used as a pattern or extracted, not imported as is). They differ by mirrored tails and position, never by knot type. Every fork shows three cues:
1. The colour.
2. The bow's long tail: hanging left for blue, hanging right for gold. Same knot, mirrored.
3. The ribbon's side of the post, plus a notch cut toward the branch.

The text label reads, for example, "Blue ribbon, Bramble's bow, tied on the left". All three non-colour cues must survive in greyscale at 320 and 390 CSS px. This keeps the story text and monochrome legibility in agreement without a text change (open question 3).

**Visible return.** When the courier comes back, they use the stored choice: they tie the player's ribbon, stop at the player's cairn, or walk the guide's line.
- **Durable later:** `ford: 'ribbon' | 'cairn' | 'guide'`, read leniently as in §3.4b. If it ever becomes removable, `applyRound` removes it the same way as `spare`.

### 4.2 Two-way post

**Reused as patterns, not as records.**
- Carry and **Hand to Dot** at `ferry` (the `giveToDot` location rule and the `mailStrip` UI).
- `envelope` (`paint.mjs:532`) for drawing letters.
- `readQuay` and `windowStory` for Léon's familiar line; `readMail(...).delivered` for Nuria's (§2, with neutral defaults).

**The navigation leg.** Chapter 4 reuses the ford skill, not just its theme. Nuria's reply comes down by land with a courier who has never walked the route. At `vadoalto`, the player tells the courier the way home, post by post, reading the same markers in reverse order: the crossing first, then the gold post, then the blue one. Going downstream, each turn is the mirror of the way up: the gold post's right turn going up is a left turn coming home. When the farm holds a readable Chapter 3 crossing mark (`ribbon`, `cairn` or `guide`), the courier uses that stored mark at the crossing. Because Chapter 3 is optional (§2), when no crossing mark is stored or the stored value is unreadable, the courier falls back to the guide's line across the crossing ("The guide will show the crossing") without granting Chapter 3 credit or writing a ford mark. A wrong turn at a fork shows the same short dead end and `back`, with no failure. This is what Test 4 for Slice 3 points at (§6). The downstream letter to Léon travels by boat from Dot's post.

**Not reused.** `mail` keeps exactly `{carried, delivered}` over `shell | leaf | star`, and `quay` keeps exactly `{sign, level, gift}`. Act III letters must not add a direction, a language or a second letter to either. `sealLetter` replaces `carried`, so mixing would drop the player's 625 parcel.

**Future option only, subject to a save decision.** A separate lenient record `letters: {up?: code, down?: code}`. Each code names a reply card id from content, never free text (49 §5.7). `readRiverPost` keeps each direction independently. A missing or unreadable direction reads as absent, and the other stays. Existing `mail` and `quay` values are read only: after any Act III post action, the saved `mail` and `quay` equal those of an otherwise identical ordinary save without the action. (The existing readers already normalise unknown fields, so the comparison is against that ordinary save, not against arbitrary raw input.)

**Language gate.** Spanish lines (Nuria) and French lines (Léon) each go through a **separate** LANG-PANEL review (spec 667 §3, following spec 117's panel and audio rules) before any build ships them. Neither review clears the other. The first free market can use English alone. Hold the Act III letters integration for both panels (§9).

## 5. Curriculum candidates and hard-prerequisite crosswalk

Candidates only, with no coverage claims and no atlas change. Strands come from [six-act-strands](../six-act-strands.md) domain ownership. Prerequisites are the **direct hard** edges in `curriculum/marble/dependencies.json`. Status comes from `curriculum/topic-coverage.csv` (`mapping_status`).

| Candidate | Domain → strand | Direct hard prerequisite → status | Status of candidate | Where |
| --- | --- | --- | --- | --- |
| Division as equal sharing `mt_LpSuPgL31x` | Multiplication & Division → M2 | Subtraction as taking away or separating `mt_zuKAX6lcYR` → scoped practice reference (`topic-coverage.csv:500`); supported inline below | scoped practice reference | Slice 1: how many lots of 3 |
| Multiplication as repeated addition `mt_PZ909yPrEC` | M2 | Addition as combining or putting together two `mt_OvyoRo47K-` → scoped practice reference (`topic-coverage.csv:470`; soft: Counting in 2s `mt_nvdpxAJTBG`); supported inline below | scoped practice reference | Slice 1: 2 + 2 + 2 bundles |
| Turns & Directions `mt_Y9XKzLrUAZ` | Geometry → M5 | Positional Language `mt_qeZYF6HZ4o` → not yet mapped (soft: `mt_-hTTat0mBR`) | not yet mapped | Slice 3: left and right forks, and the mirrored way home |
| Positional Language `mt_qeZYF6HZ4o` | M5 | none | not yet mapped | Slice 3: "tied on the left" |
| Asking Questions `mt_f8n4txtLej` | Speaking & Listening → E5 | Question Words `mt_6lHBTwQPrS`, Listening and responding `mt_mB7DVai-Uf` → both not yet mapped (soft: Exploring Ideas Through Talk `mt_n6GhzDPllD`, not yet mapped) | not yet mapped | Slice 3 post (as in 326; 291 owns the teaching) |
| Plants and animals in their habitats `mt_e6PP4ip39V` | Ecosystems & Habitats → S3 | What Living Things Need `mt_L1469gt34A` → not yet mapped | not yet mapped | Slice 2: reeds in wet ground (one fact, not a lesson) |

**Inline support for the Slice 1 prerequisites.** A "scoped practice reference" on `mt_zuKAX6lcYR` and `mt_OvyoRo47K-` shows that some activity practises them in a scoped way. It is not, by itself, the "reviewed earlier/same-unit lesson, explicit support or documented design exception" that 49 §8 (`:133`) and §9 (`:143`) require. Slice 1 therefore supplies explicit support in the encounter:
- **Taking away (`mt_zuKAX6lcYR` → `mt_LpSuPgL31x`).** Each placed basket visibly leaves the bank and lands on the mat. When a lot forms, the three baskets move aside together and the bank shows what remains, with its count in the status ("9 on the bank → 6 left on the bank"). The player sees each lot as three taken away from the bank.
- **Combining (`mt_OvyoRo47K-` → `mt_PZ909yPrEC`).** Each lot's pair of reed bundles visibly travels from the boat and joins a running bundle total beside the mat, with the total spoken and shown ("2 … 4 … 6 bundles"). The player sees the total grow by one pair per lot.
- **Actionable hint, beside the demonstration.** **A hint** gives the next small step, not the answer, in order: "Count the baskets left on the bank. Can they fill the mat?"; "Each full mat sends one pair of bundles. Count the pairs."; at ten, "Does the last basket fill a mat?" Hints are always available, never reduce the return and are recorded nowhere. The demonstration (§3.5) is the separate worked example, and **Back to my baskets** returns to the exact draft (49 §5 item 4, `:100`).

**Families.**
- **M2-I** covers equal groups and both meanings of division.
- **M2-II** covers remainders in context and additive against multiplicative comparison. This is the tenth basket and Pip's "three more".
- **M3-III**, "introduce ratio versus difference and unit rate", is the act's nearest proportion family. Slice 1 anticipates it and does not teach it.
- **M5-I** covers position and turns for the ford.

**Considered and not claimed.**
- *Division with remainders* `mt_p-nbe0w_lf`. Its description is multi-step four-operation problems. Its hard prerequisites are Multiply & Add Problems `mt_AR-K72OIIO` (authored task reference), Arrays for multiplication (age 9+) `mt_MCu_SNg_OW` and Long multiplication `mt_q9EaJc2FP8` (both not yet mapped). It is far above one spare basket.
- *Ratio (age 10+)* `mt_vmW2cb5c7A`. At the pin its description is mental calculation with mixed operations, not ratio. Its hard prerequisite is Mental addition and subtraction (age 9+) `mt_MWXPiaTnEu` (not yet mapped).
- *Ratio Notation and Relationships* `mt_yK51ZnKA8m`. Its four hard prerequisites are all not yet mapped: Proportional Reasoning Vocabulary `mt_ATYLKt0je-` (ages 11 to 14), Proportion Graphs `mt_FspV_imUGK`, One Quantity as a Fraction `mt_xAf2bu9wYK` and Ratio Notation `mt_XWSGuFW7It`.

Slice 1 leaves ratio notation, unit rate and any written remainder untaught. Both claimed Slice 1 candidates have mapped hard prerequisites, supported inline as above. Slice 3's unmapped prerequisites must be taught inline or the claim dropped.

**Spec 49 §5 encounter (Slice 1).**
- Teaching: three baskets leave the bank and fill the mat, and two bundles join the total.
- Contrast: ten baskets still bring six bundles.
- Supported practice: the player's mat, the hint lines and the demonstration at hand.
- New use: twelve baskets on a fresh day. Transfer to a changed context is **pending** (§6, Test 4).
- Return: the spare basket handed back, within the visit in the first build.
- Placement: Act III, chapter 1, connection; transfer not claimed.

## 6. Five tests

```text
Five tests (Slice 1):
1 need: the orchard keeper wants reeds for baskets and roofs; today's boat agrees 2 bundles for 3 baskets
2 handle: baskets onto a three-space mat, one more basket handed over, lots pulled apart, Pip's three more brought
3 demonstration: the trader's own mat, 6 → 2 lots → 4 bundles, then one lot pulled apart; the player's mat and pending handback are unchanged
4 different use: pending, later slice 2 — plan supplies for a promised seedling shipment at the marsh (§4). Require an observed linked return before claiming transfer
5 lasts: mark spare basket at landing | orchard (`round.spareVisit`, within the visit, first build) | reaction Dot or the keeper hands it back; across-sleep persistence deferred until `spare` is promoted (§3.4b)
```

Under 666 §2 (`:51`), the deferred tests keep Slice 1's teaching claim partial.

Route summary for the later slices:
- **Slice 2 (seed exchange).** Need: Vadoalto's orchard was flattened. Handle: bundles of seedlings. Demonstration: Nuria packs one bundle. Lasts: a reed clump at the keeper's stall. Test 4: play the ferry-to-marsh return in §4 before claiming transfer. Spec 601 reads a kept Rain Paths result (`601-act-four-orchard.md:10-16`) and leaves its Seedling job out of scope, so it does not supply seedling-grouping transfer.
- **Slice 3 (ford and post).** Need: Dot wants a courier who knows the land route. Handle: walk, retrace and mark. Demonstration: the guide walks the first fork. Lasts: the courier uses the mark, and replies are pinned. Test 4: the mirrored way home in the post leg (§4.2), counted only once built and played.
- **Slice 4 (ending).** A story scene, exempt under 666 §2.

## 7. Upstream study

Refreshed 2026-12-15.
- **Jane:** `kentlangley/Jane` `LESSONS.md`, checked against `main` on 2026-12-15 and unchanged since [`c29aa5a6132b3e0857ce68d4eb0439f570350f77`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md). The last commit touching `LESSONS.md` is `58b0436a1a3ce9564f97bf97a5a795d7c4a99253` (2026-12-12). Studied only: a separate worked example that leaves the learner's attempt alone (§3.5), and a new case after guided practice (the 12-basket day).
- **Marble:** `withmarbleapp/os-taxonomy` [`data/teaching-research.json`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and [`data/dependencies.json`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/dependencies.json), checked against `main` on 2026-12-15 and unchanged at `d0e68328407b5c60a45f1e40bc0ef3a4e601284e` (2026-11-30). Used for equal groups and remainders in context. The local taxonomy pin remains `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Nothing is copied: no code, research prose or assets. ODbL and CC BY-SA attribution stays as recorded in `topic-coverage.csv`. No bosses, medals, gates, timers or mastery labels.

## 8. Art audit

**Existing art, reusable now.**
- **Atlas `dist/world/art/willowbank.png` / `willowbank.json`.** Frames: `landing`, `market`, `ferry`, `skiff`, `ribbon`, `bramble`, `baker`, `dot`, `otter`, `tree` (the apple tree per the art README) and `marsh`. Pip standing alone uses the `fox` frame, as at the café (`valley.mjs:182`).
- **Scenery `dist/world/art/scenery.png` / `scenery.json`.** Frames: `reeds`, `ground-dock`, `ground-path`, `fence-h`, `rock` and `rock-small`. A stack of `rock-small` can stand in for a cairn.
- **Code drawings.**
  - `paint.mjs`: `paintNuria` (:688), `envelope` (:532), `bellBoat` (:501) and `signpost` (:126, a post base).
  - `orchard-scene.mjs`: `paintMarket` (the keeper's stall).
  - `ribbon-scene.mjs`: Bramble's bow, drawn by the nested `bow(colour)` helper (:204) inside the scene's drawing code. It is a pattern to follow or a helper to extract, not an exported function.
  - `keepers-map.mjs`: the old map, which labels the High ford (`content/first-page.json` alt text).
  - `pip.mjs` paints Pip inside a full interior scene, so it is not a standalone sprite for the landing.
  - Image: `dist/world/art/island-crossing.webp`.
- **Old app.** `dist/act-three-ending.svg` is 326's ending still. It is a candidate for Page 3 in the world, pending the owner's art decision.
- **Prompts.** `docs/world-art-prompts.md` already describes `boat.png`, `reeds` and `rock-small`.

**New art needed.** It is all small and can be drawn in code, like `paintMarket`. No generation is required.

| Slice | Need | Legibility rule at 320 and 390 px, in greyscale |
| --- | --- | --- |
| 1 | Three-place mat | Empty, filling and full spaces differ by outline and fill shape, not by hue |
| 1 | Apple basket | Count is legible from separate silhouettes, at least 24 CSS px each with visible gaps |
| 1 | Paired reed bundles | One cord ties each pair together, so the bundle count and pair count read without colour |
| 1 | Flat, wide Vadoalto boat (also the `#boats-visit` portrait) | Distinct from `skiff` and `bellBoat` by outline |
| 1 | Spare-basket marker at dock or stall | Same silhouette as the basket |
| 3 | Faded ribbon on a fork post, in Bramble's bow | Long tail direction (left or right), post side and branch notch readable in monochrome |
| 3 | Unmarked crossing, cairn, guide's line | Three distinct silhouettes |
| 3 | Courier on the path | Reuse the hero or a townsfolk frame where possible |
| E | Page 3 still | Reuse or adapt `act-three-ending.svg` |

**The paper test needs no new art, no generation and no new map area.** It uses cards, counters and a basket marker.

## 9. Production gate and playtest checklist

**No opening playtest result exists yet.** `one-jug-trial.md` (LG-97) records "No player observations yet." Investigation, this spec's review and paper trials of the floating market may proceed in parallel while the gate below is pending.

**Before expanding Act III production (§2, Spec 683 §1):**
1. **Primary gate: voluntary replay of the Willowbank opening (LG-97).** As the LG-98 note says, "Check voluntary replay of the opening before advancing production." In owner play of the one-jug opening, does the player return to the jug and try another pair without a prompt (`one-jug-trial.md:32`: "Look for a prediction, revision and voluntary replay")? Look for a new plan or a request to return after an opportunity to stop. An invited or forced retry does not count. The evidence bar is an owner decision (open question 7). Record the observation outside the repo. Record no names, ages or recordings.
2. **Secondary observation: floating-market replay.** Selecting **Fresh market day** to reach twelve is part of the scripted sequence and cannot by itself show voluntary replay. Note separately whether the player reopens the market or makes lots again after the sequence ends, unprompted. This informs Slice 1 only and does not stand in for item 1.
3. **Tenth-basket check.** On paper first: can the player show, by moving baskets, why ten bring six and one waits? A spoken or pointed explanation counts. A number answer alone does not.
4. **Return seen.** The player notices the handed-back basket on returning to the chosen spot.
5. Only after 1, 3 and 4 does §3.4b's `spare` field enter a build spec, and with it Test 5.

**Other gates.**
- Obtain and record two separate three-provider LANG-PANEL reviews and resolutions before merging the Act III letters, one for Spanish and one for French (683 §5). Include market and seed wording in the corresponding review. A passing browser journey cannot supply either clearance.
- An independent spec review of this file before any build, by a reviewer eligible under 667 §2 and §5: an uninvolved model from a vendor other than the author's, with no part in drafting, choosing or combining the solution. This revision combines the earlier draft with Codex amendments. Obtain independent Claude review of the revised head. An author never clears their own work.

**Unit checks (planned: `test/world-market-rate-checks.mjs`).**
- The §3.3 table row by row, including the eleven-basket check row.
- `tally.baskets === bank + mat + lots * rate.baskets` on every row. Check that parking or releasing the supper skiff never changes the bank count. A frozen receipt admits no further moves.
- Run both nine-basket states through the panel rules. Check each permitted delivery and reject the opposite one, double taps, eleven as a handback, and a second delivery after a pull and rebuild. **Decide later** must not clear a pending marker.
- Each `null` boundary leaves its input unchanged; impossible states (`mat >= rate.baskets`, negative or non-integer fields) and invalid rates return `null` from every function.
- The demonstration leaves a deep-copied player state and `round.spareVisit` unchanged.
- **Free visits:** a market visit, including a spare choice and a handback, leaves `applyRound` output and `makeCopy` output identical to the same farm without the visit, with zero new fields in the first build. `visitNeedsCopy` is unchanged by `round.spareVisit`.
- `loadRound` clears `round.spareVisit`.
- After promotion: `readSpare` accepts exactly `landing` and `orchard`; the §3.4b placement → save → reload → handback → save → reload → export/import sequence leaves no `spare`; `visitNeedsCopy` reports a placed spare on a temporary farm; an older farm and a second farm equal their otherwise identical ordinary saves; `mail` and `quay` stay unchanged.

**Browser checks (planned: `test/world-market-rate-browser.py`, one full journey plus responsive samples at 320, 390 and 568 × 320).**
- Open from `ferry` on a plain visit and while `ferry` is the active `fly` destination.
- Nine, **Add one more basket**, ten: choose the landing, close the panel, walk away, return and see Dot hand the basket back with **Take the basket**. Repeat with the orchard, checking the keeper's handback from both `#market-open` at `cafe` and **Weekly market** on the map page.
- At the ferry, with pennant, carried letter and pending handback together: each action keeps its own label and focus, works in either order, and everything fits at 568 × 320 without scrolling.
- Choose a spare, switch farms (and separately load a copy): no handback appears on the other farm, nor on returning to the first. Choose a spare on a temporary farm and test **both** keep paths — the shortcut `keepHere` path and the panel's ordinary **Keep this farm** (`#keep-farm`) button: the handback stays pending through both. Dispatch `pagehide` and verify `round.spareVisit` is cleared.
- **Fresh market day**, Pip's question, **Bring Pip's three more**, confirm **Bring Pip's three more** disables immediately after activation (cannot repeat to 15), place to twelve, then **Pull a lot apart** once (3 lots, 6 bundles, 3 waiting; **Bring Pip's three more** stays disabled because `tally.baskets === 12`).
- **Take one back** is disabled on an empty mat; **Pull a lot apart** is disabled with no lots.
- **A hint** and **Show me**, then back, with the mat unchanged.
- Reopen from a partial mat, an answered tenth basket, fresh nine and fresh twelve. In every case, nine unplaced baskets, the opening sequence, no supper reservation, and no free credit. With a marker pending at the orchard, repeat the opening through ten, set aside the question and try Fresh again. Only the keeper at the orchard can hand the old basket back, once.
- Trade two lots, park supper, release it, trade the third lot, reverse the third lot. Check the roof, the extra reeds and the skiff in both directions. Check that the run may end on either plan.
- In Spec 683 integration, show an incomplete draft offered by choice, free play before starting, no retroactive credit, explicit Page 3 and an intact fourth chapter after the ending.
- Keyboard order, focus to the heading on open and back to the opener on leave, 44 px targets, no overflow, motion-off stills, silence when muted, and the text status.
- Offline: rebuild with `node scripts/build-world-offline.mjs`, go offline and reopen the market. (Overnight persistence is not checked until §3.4b.)
- Existing suites still pass: `test/world-valley-browser.py`, `test/world-orchard-browser.py` and `test/world-reed-browser.py`.

The standing caveat applies: Chromium emulation does not qualify a physical iPad, Safari, audible speech or VoiceOver, and no check measures learning.

## 10. Decisions and open questions

1. **Where is "the landing"?** This spec puts the floating market at the `ferry` dock: Willowbank's side, where Dot takes post. The atlas frame named `landing` marks `saules`, and the `vadoalto` stop already carries the `market` frame and "The river market is open." The owner or reviewer should confirm.
2. **Where does the ford walk happen?** Spec 627 asks for "a real walk". The Tiled map has no high-ford area, and the paper test needs none. Slice 3 must choose between panels from `ribbon` and new map markers.
3. **Knot family: proposed resolution.** §4.1 keeps act-3.md's "same knot": both ribbons are Bramble's bow, told apart by mirrored tails, post side and branch notch. The owner should confirm the drawing reads at phone size in monochrome; if not, the fallback is two distinct knot shapes paired with a matching text change to act-3.md.
4. **Start rule resolved in Spec 683.** Use **Go upstream** after the earned or inherited letter as described in §2.
5. **Owner decision: session persistence scope before the paper check.** Is a within-visit handback (`round.spareVisit`, lost on reload) enough for the first build and its paper check, or should any durable `spare` field wait regardless of results? This spec assumes within-visit only.
6. **Ownership resolved.** Spec 680 owns the ferry market first. Spec 683 adds its story offer and the remaining chapters through Spec 681. Keep the review and replay gates.
7. **Owner decision: the LG-97 evidence bar.** What counts as voluntary replay of the one-jug opening (for example: how many players, fresh or returning, what counts as unprompted, and whether one owner session suffices) before Act III production advances?

## 11. Out of scope

- No game, save, curriculum, atlas or deployment change in this PR.
- No Keeper's Desk cases, Valencia teaser or Act IV.
- No film work (634 on hold).
- No change to Act I or II offers, `canCelebrate` or the Library's Act III (326).
- No story-layer writes (start flag, chapter offers) in Slice 1 (627 §4).
