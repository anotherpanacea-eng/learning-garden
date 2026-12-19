# 679 · One jug and six puffs

LG-97 · Willowbank first ten minutes · **Live playtest authorized on December 17 — no runtime, save, or deployment changes in this PR.** Game `main` at `e369ed77`, Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Builds on the D1 investigation ([#648](https://github.com/anotherpanacea-eng/learning-garden/pull/648)) and the paper trial [One jug at the pump](../../factory/out/investigate/one-jug-trial.md) ([#657](https://github.com/anotherpanacea-eng/learning-garden/pull/657)). Related: [658](658-embers-second-helpings.md), [666](666-learning-in-the-world.md), [620](620-world-core-split.md). Fleet card `LG-97` (`backlog/cards/LG-97.json` on `fleet-custody-state` of fleet-coordination), admitted 2026-12-15, stage `build`.

**LG-97.** Keep the trip, revision, spare example, story exit and supper transfer available. Review the build independently before release. Observe voluntary returns on the regular game site before closing the trial.

**A first decision.** With the barn and Otter aboard there is still room. Deliver both now, keep the barn and swap Otter for the baker, or keep Otter and swap the barn for the cottage. All three plans serve two neighbours. Only the last two use every drop. Pip names the two neighbours actually served and describes the room left. Changing a plan changes who can greet you in the morning. No order arrives selected, no demonstration fills the live jug, and Story remains a direct exit.

**Depth by choice.** A player can match two shapes, use Marks to explain why two strips with different graduations are the same height, or use the split bar to investigate whether *any* partner fits the magpie. The strongest answer can be a refusal to pair. At supper a player can pass puffs one by one, or plan where an extra puff will go before moving any. All these actions are available together, without levels or an assessment of the player.

## 1. The scene

**Part A.** It's the first visit and the barn is down. Pip's lantern paper is getting wet under a leak (`#pip-leak`, `dist/world/cauldron.mjs:577-600`). Pip has one jug and five neighbours asking for water, all at once. “Two orders, one jug, right to the brim. Which neighbours fit together?” The player can stack two order strips in the jug, change them, place a bar first, ask Pip for a spare example, say “We need another trip” or just leave. The map and story stay one tap away. The barn request stays open underneath if you came from Pip’s leak. After a carried trip, or after agreeing that one order needs a trip of its own, the player can choose which neighbour Pip visits first tomorrow. After the next *Sleep until morning*, that neighbour comes back and two orders on the board have changed.

**Part B.** At supper, Ember's free counter (Willowbank → **Serve Ember**) already has a table of three plates with two puffs each (`content/supper.json` `orders[1]`). After the player serves it, Ember takes one plate away to the next table and leaves its two puffs on her tray. Now two guests want three each. “Does the oven need lighting?” The player can answer, move puffs, use Ember's quick fill or leave. The 4×3 order offers the same beat with twelve puffs (→ 3×4).

Both parts are optional. Nothing is deducted, nothing is locked and no answer is required to continue.

## 2. Observed at the pin

Line references in this section describe the original pin. The revision also checks merged main at `3e18f828`. The preview formatter now lives in `farm-data.mjs` (§9).

- **The five orders are live recipes.** `SITES` in `dist/world/core.mjs:49-60`: water is `[parts, whole]` and `jug` is how many marks the brewing jug has. Barn `[1,2]` on a jug of 2 (`valley.json` `barn.recipe`), shopA `[1,2]` jug 4, cottage `[2,3]` jug 3, shopB `[3,4]` jug 4, boat `[1,3]` jug 6. On the brewing jug that is `parts × jug / whole` marks out of `jug`. On a 12-unit jug the height is `parts × 12 / whole`.
- **The request dialog draws the reduced recipe, not the brewing graduations.** `showRecipe` (`cauldron.mjs:190-205`) calls `showWater(water, ...recipe.water)` (`:203`, `:45-57`), so the request picture shows the baker as 1 of 2 and the boat as 1 of 3, while their brewing-jug graduations are 2 of 4 and 2 of 6. `pictureJug` (`:24-35`) is module-private.
- **Names come from the art, not the site id.** `actorFrames` in `dist/world/paint.mjs:212-216` draws barn as `fox`, shopA as `baker`, cottage as `mouse`, shopB as `magpie` and boat as `otter`. The request dialog says “first shop” and “second shop” (`names`, `cauldron.mjs:20`), and the boat dialog says “Otter’s skiff” (`:643`). The player picks shopA's *business* after mending (`BUSINESSES`, `core.mjs:38-44`; `refreshDecision`, `cauldron.mjs:1000-1008`), so it may not be a bakery. Copy in this spec says “the baker” for the character and never names the shop's trade.
- **There is no pump.** `WELL` (`core.mjs:64`) is used only by the retired `buildMap` (`:84-132`) and `world.mjs`, which spec 620 §2 marks as the old prototype. `maps/farm.json` has no well or pump marker. The closest live moment is Pip's leak in the barn request while the barn is unmended (`leaking`, `cauldron.mjs:645-650`). This spec stages the jug there and at the Farm stop, and adds no pump drawing (§8, §13).
- **The cauldron jug is a different thing.** `CauldronRound` already has `round.jug` (`cauldron-core.mjs:114-130`) for the fill level in the brewing panel. A new field must not be called `jug`.
- **The day cycle has a real morning.** `advanceDay` (`dist/world/valley-core.mjs:18-40`) maps `dusk` → `{phase: 'paper', lantern, pennant}`. In `valley.mjs`, `make()` sets `round.day`, calls `farms.changed()` (`:544-549`) and, from dusk, calls `wake(changed)`, which draws the `morning` view with Rabbit's note (`:463-468`, `:563`). `readDay` (`valley-core.mjs:5-16`) stores only the phase and colour codes, with no date and no counter.
- **`attachValley` does not expose child toys.** Its return object (`valley.mjs:773-777`) is `{nearby, startPaper, moth, herons, marshAt, stopCalls, refresh, open}`. The `open` getter covers the panel, the story and the herons only.
- **Supper rules are pure.** In `dist/world/supper-core.mjs`, `scoop(plates, i, amount)` accepts −1, 1 or 2 and caps a plate at 0..5, returning the same array when it refuses (`:2-7`). `move(plates, from, to)` passes one puff or returns the same array (`:10-16`). `serve(plates, bites)` returns `empty`, `short`, `over`, `uneven` or `served` (`:18-24`). `anotherTable({guests, bites})` turns 3×2 into 2×3 and 4×3 into 3×4 (`:28-34`), and `readSupper` reads 1–4 guests and 1–5 bites.
- **The supper host.** `dist/world/counter.mjs` owns the draft, tools, Help (`example = 'help'`, demo plates `[2, 0]` → `[1, 1]`, `:247-248`, `:536-549`), the **Last table** memory button and the “What if?” replay that draws `anotherTable(last())` as a filled imagined table (`:241-248`, `:573-584`), **Fill all plates** (`together`, welcome supper only, `:585-596`) and `remember()`, which writes `round.supper` and, in the welcome supper only, `round.story.tables` (`:110-123`). The six welcome tables are `supper.json` `sitting`, and the free counter cycles the four `orders`.
- **The free bell returns nothing.** `ring()` (`counter.mjs:497-520`) returns `undefined`. It calls `remember()` only inside its `result === 'served'` branch (`:501-512`), and it disables the plates and tools only in the welcome supper (`:504-511`). After a free-counter **Toasty!** the table stays editable (`place`, `:420-436`; `pass`, `:386-405`).
- **Plate handlers are index-based on `#counter-spots`.** `fresh()` seats guests and builds cream faces (`:132-148`). The drag source selector is `#counter-tools button, #counter-spots button` (`:322-330`), drop targets come from `targetAt` (`:289-291`), and `share`/`sourcePlate` index `targets.children` (`:379-418`). `supper-scene.mjs` animates a pass only when `from` is an integer (`:535-538`) and indexes `plates[from]` inside the array it was given (`:20-23`, `:595-605`). Without `from`, a changed plate draws as an added puff (`:606-611`).
- **Farm boundary.** `applyRound` (`dist/world/farm-data.mjs:43-57`) keeps optional fields with `...(round.x && {x: round.x})` over `...previous`. `loadRound` (`:59-80`) re-reads every optional field on each farm load. `portableProgress` (`:94-118`) exports known keys only. `farms.changed()` saves only when there is an owner, and `farms.temporary` is `!owner` (`farm-panel.mjs:381-382`). `visitNeedsCopy` (`:387-394`) lists every round field that makes a temporary visit worth backing up, and `library-door.mjs:21-26` uses it to offer a copy before leaving.
- **Story exit.** `attachFirstPage(...)` returns `{open, close, entrance, ...}` (`dist/world/first-page.mjs:388`). `#pip-story` and `#story-tag` both call `open()` (`:382-387`).

## 3. Lesson brief

| Part | Answer |
| --- | --- |
| World | Act I (After the Storm, [spec 120](120-keeper-of-the-ways.md)), first visit at the farm. Pip needs water carried, so the need is real. Enter from Pip's leak in the barn request or from the Farm stop on the map. Leave by ×, Escape, **Map**, **Story** or the origin's return exit (§4.1) at any step. If the player skips it, everything works as it does today. |
| Toy | **New:** one jug with five order strips (`jug-core.mjs` plus the `jug.mjs` presenter). It is the smallest missing action, because the cauldron jug fills one recipe and cannot compare two demands against one rim. **Reused:** supper plates (`supper-core.mjs`, `counter.mjs`) gain one strip after a 3×2 or 4×3 table. Current users of both stay unchanged. |
| Lesson | Writers can change orders (`[parts, whole]`), the morning changes, neighbour lines, which neighbour opens the morning, Ember's reason for taking a plate, and which supper orders offer the beat. Example: barn ½ and baker 2⁄4 fill the jug. A likely misconception is “each fits, so both fit” (boat and magpie). Help is a spare jug or a separate practice tray. The idea is used again at supper (a fixed total regrouped), and Test 5 is the return the next morning. |
| Curriculum | Candidates M3-II and M5-I (jug), M2-I and M2-II (supper). Topics, Spec 49 §5 steps, edges and prerequisite supports are in §10. This leaves untaught: symbolic fraction addition, unlike-denominator procedures, fraction and division notation and capacity units. |
| Presentation | Strips, two jug outlines, a bar, plates and a tray. Keyboard, tap, drag, still and silent alternatives are in §8. No new art is required. |
| Farm | Everything closes with the panel except one optional `trip` code, the chosen neighbour (§9). There is also a zero-field fallback. |

**Content, rules and presentation** ([620](620-world-core-split.md) §3):

| Can change without editing rules | Fixed by rules |
| --- | --- |
| Day-1 orders from the pinned recipes and morning changes in `content/jug.json` | Each order must allow whole marks on its own jug and the 12-unit scale. Fit both largest strips in the 17-unit frame. |
| Neighbour lines, the morning greeting for each chosen site, Pip's prompts | At most two strips per stack, with **different site ids**, bottom up, both always visible. Two different sites may share a height |
| Spare jug quantities and markings (default 2⁄8 + ¾) | `exact` = 12, `short` < 12, `over` > 12. An order that is not a whole number of twelfths is left off the board |
| Supper orders that offer the beat, Ember’s reason, the oven words | During a regrouping, count plates **and** tray. Only lighting the oven can increase the total, once by one. Every other edit transfers existing puffs. |
| Placement of answer choices for each case (§6.2) | No timers, no auto-help, nothing deducted, no correctness saved |

## 4. Part A · One jug — interaction contract

### 4.1 Entry, exits and routes

1. **Entry A.** A new button, **Carry water with Pip**, beside **Catch a drip** inside `#pip-leak` (`index.html:1486-1493`), shown whenever `#pip-leak` is shown. It never replaces **I’ll help**, **Hear** or the recipe. It calls `day.jug.open('leak')`.
2. **Entry B.** A **Pip's jug** button in the Farm stop's folded view, toggled exactly like `garden-open` (`valley.mjs:634`, `current?.id === 'farm'`). This keeps the jug reachable after the barn is mended and on later days. It calls `jug.open('farm')`.
3. **Exits, always visible:** × and Escape (close, nothing written), **Map** (closes the jug and any barn request, then opens the valley map) and **Story** (closes the jug and calls the first-page `open()`). Story is offered on every board and in every state, including mid-stack.
4. **Return exit, by origin.**
   - From Entry A, **Mend the barn** closes the jug and returns to the barn request exactly as it was, with focus on **Carry water with Pip**.
   - From Entry B there is no barn request open. × and Escape return to the Farm stop's folded view with focus on **Pip's jug**. **Mend the barn** appears from Entry B only while the barn is unmended, and only if the build wires it to open the barn request itself. If that cannot be done within the TDZ rules (§9), Entry B omits the button and relies on **Map**.
5. There's no level select and no gating. All five strips are available at once, in a fixed order that differs from the table below (§4.2). Strip order is stable within a board and differs between the two boards.

### 4.2 Day-1 board (from live recipes)

| Strip (art) | Site | Recipe `water`, `jug` | Brewing-jug graduations | Height /12 |
| --- | --- | --- | --- | ---: |
| Barn (fox) | `barn` | `[1,2]`, 2 | 1 of 2 | 6 |
| Baker | `shopA` | `[1,2]`, 4 | 2 of 4 | 6 |
| Cottage (mouse) | `cottage` | `[2,3]`, 3 | 2 of 3 | 8 |
| Magpie | `shopB` | `[3,4]`, 4 | 3 of 4 | 9 |
| Otter | `boat` | `[1,3]`, 6 | 2 of 6 | 4 |

Each strip shows its site's **brewing-jug graduations** (2, 4, 3, 4 or 6 marks) with the right number filled. For the baker and the otter that is an *equivalent* representation of the request picture, which draws the reduced recipe (1 of 2, 1 of 3; §2). Strips reuse the `.jug-picture` CSS pattern (`--sections`, `.filled` marks) in `jug.mjs`. They do not call or export the private `pictureJug`. Strip widths are equal and only height carries the amount.

### 4.3 Stack, bar and the alone probe

- **Stack states.** The stack holds zero, one or two site ids.
  - **0 strips — idle.** **Pour**, **Carry** and **We need another trip** are disabled, with Pip's opening question on screen.
  - **1 strip — alone.** **We need another trip** is enabled. **Pour** and **Carry** stay disabled.
  - **2 strips with different site ids — pair.** **Pour** is enabled. **We need another trip** is disabled. **Carry** is enabled only after a Pour with `exact` or `short`.
- **Stack.** Tap or drag a strip into the plain jug and it sits at the bottom. A second, different strip sits on top. A strip already in the jug is greyed in the tray and cannot be added again. **Every input method rejects a duplicate site id**: tap, drag, Enter/Space and the bar's below/above slots all go through `add` (§5), which returns the stack unchanged, and the status says “The barn's order is already in the jug.” Two *different* sites with the same height (barn 6 + baker 6) are accepted. Each placed strip has a **Take off** control, and **Start over** clears both. Any change to the stack clears the Pour result. Changing is free and unlimited, and pointing counts as playing.
- **Reading.** With two strips, Pip asks “What will the water do?” and waits. The player can tap **Pour** or keep changing. Pour shows one of three outcomes: exact (brim line glows, “Right to the brim!”), short (dashed outline of the gap, “Room for N more”), or over (top strip sticks out N units above the rim with drops, “Splash! N over”). For a two-strip pair, the shapes are visible for estimation. Withhold the calculated total, gap and spill from copy, speech and status before Pour (§8; the player-requested alone probe below is explicitly exempt).
- **Split first (voluntary).** A **Bar** button lays a movable bar across the empty jug. Its top edge steps by one unit from 1 to 11 (buttons ▲▼, arrow keys or drag). Pick the lower order first, then the upper one. The bar records a prediction. It never filters or snaps orders to fit. The stack always grows from the base. On Pour, show where the lower order actually ends compared with the bar. A misplaced bar never blocks Carry. The bar is offered only as a button. **It never appears or changes because of undo speed, the number of attempts or time.** An undo can be an experiment.
- **Alone probe.** With one strip in the jug, **We need another trip** is a valid answer, never a failure. Tapping it shows Pip's line for that strip and two choices, **Another trip** and **Keep looking**. For the magpie alone: “Nine up, three spaces left. Is any order three?” If a filler exists (for example the barn alone, where the baker fits): “Six up, six spaces left. Two trips works too. Could one more order fit?” **Keep looking** returns to the stack unchanged. **Another trip**: for the magpie, Pip replies “Right, nobody asks for three. Two trips!”; for a strip with a filler, “Two trips it is.” Either way the chosen-neighbour step follows with that one neighbour (§4.5). No answer is marked wrong.
- **Carry.** Available after a Pour with `exact` or `short`. Strips are demands, not deliveries (`one-jug-trial.md:21`), so a short stack still fills both orders in full and the jug has room to spare. Exact: “Both orders fit. Right to the brim!” Short: “Both orders fit. {gap} spaces left.” (for example 10/12: “Both orders fit. Two spaces left.”). Copy never says that anyone gets less. An `over` stack cannot be carried until changed. That's the physical rule of the rim, not a penalty.

### 4.4 Marks, Hear and the spare example (help contract, §7)

- **Marks** toggles twelve ticks on the second, marked outline (the trial's “one plain and one marked”). It is independent of **Hear**, which reads the board and the names in the current stack aloud, and the Pour result only once Pour has been tapped. Neither touches the stack.
- **Show me** first asks “Shall I show you with a spare jug?” (**Yes, show me** / **Not now**). On yes, a separate spare jug opens beside the player's. The demonstration places a quarter on a jug marked in eighths (2⁄8 = ¼ = 3⁄12) and then three quarters on a jug marked in quarters (¾ = 9⁄12), for 12/12. Two different markings meet at the brim, as every Day-1 brim pair does, and eighths appear on neither day's board, so the example hands over no pair. Its spoken line is `example` in `content/jug.json`. The player's board, jug, strips, bar and Pour result are deep-equal before and after. **Back** closes the spare jug and returns focus to **Show me**.
- The 2⁄8 + ¾ example contains a clue for the magpie probe, because ¾ is the magpie's order. Nothing in the game treats an attempt after the demonstration as unaided. The private observer sheet records whether the demonstration came before the magpie question (§12).

### 4.5 Chosen neighbour and the next morning

1. **After any Carry**, Pip asks “Who should we visit first tomorrow?” and shows the two carried neighbours' portraits plus **Not now**.
2. **After Another trip with a single strip** (§4.3), Pip asks the same question and shows that one neighbour's portrait plus **Not now**. This is the only route by which the magpie (`shopB`) can be chosen, because every Day-1 and morning pair containing it overflows (smallest 9 + 4 = 13, §5.1–§5.2).
3. Only an explicit portrait tap writes `round.trip = {site, morning: false}` and then calls `farms.changed()` immediately (§9). **Not now** writes nothing.
4. When the player next uses **Sleep until morning** (`advanceDay(..., 'dusk')` in `valley.mjs` `make()`), the host sets `trip.morning = true` before `farms.changed()`. That is the only new host hook in `make()`.
5. **Morning access rule.** Whenever the jug opens with `round.trip?.morning === true`, the chosen neighbour greets the player first (content line for each site, below) and the jug shows the **morning board**. **Yesterday's orders** switches to the Day-1 board and **Today's orders** switches back. Switching boards writes nothing and leaves `trip.morning === true`, so both boards stay available on every open for as long as `trip.morning === true`. Switching clears the current stack, bar, probe and result, and announces the new board. Never silently recalculate a draft against different requests.
6. **A new choice schedules a fresh overnight wait.** Choosing a neighbour on either board replaces `trip` with `{site, morning: false}`. The board on screen stays until the jug closes. From the next open, the jug shows the Day-1 board with no greeting until the next *Sleep until morning*, when the newly chosen neighbour greets the player. There is no permanent access to the morning board across a new choice. Nothing ever needs deleting.
7. On a temporary farm the choice lasts for the open visit only. The morning greeting appears if the player sleeps within the same visit. Copy never promises a return after reload, following `loft.mjs:247`. A trip-only temporary visit still triggers the Library backup offer (§9).

| Chosen | Morning line (content) | Their new situation |
| --- | --- | --- |
| `barn` | “Same order for me. But yesterday’s partner changed!” | Baker now leaves two spaces. Otter fills the jug with the barn (6 + 6) |
| `shopA` | “Only one of three today.” | Now 4. The cottage fits (4 + 8) |
| `cottage` | “Same as yesterday. Did the otter change?” | Otter no longer fits, baker now does (8 + 4) |
| `shopB` | “Still three of four!” | Still another trip, because nobody asks for three |
| `boat` | “Three of six today. A bigger skiff!” | Now 6. The barn fits (6 + 6) |

### 4.6 Morning board (`content/jug.json`, changes only)

Two orders change and three stay. These are lesson content and never touch `SITES` recipes, so potions are unaffected.

| Strip | Day 1 | Morning | Height /12 |
| --- | --- | --- | ---: |
| Barn | 1 of 2 | 1 of 2 | 6 |
| Baker `shopA` | 2 of 4 | **1 of 3** (`[1,3]`, jug 3) | **4** |
| Cottage | 2 of 3 | 2 of 3 | 8 |
| Magpie `shopB` | 3 of 4 | 3 of 4 | 9 |
| Otter `boat` | 2 of 6 | **3 of 6** (`[1,2]`, jug 6) | **6** |

**Why this board.** The two Day-1 exact pairs change in different ways: barn + baker falls 2 short, cottage + otter spills 2 over. The first is still deliverable. The second needs a different plan. The new exact pairs show equivalence on one scale: ½ + 3⁄6, and ⅓ + ⅔. The largest pair is still 17, so the frame is unchanged. The magpie still needs another trip for a stable reason (nothing is 3/12). The cottage's filler changes (from otter to baker), while the magpie remains the only unfillable order. No exact pair repeats the ¼ + ¾ demonstration.

## 5. `dist/world/jug-core.mjs` (planned, renderer-free)

Imports nothing. Board data comes from the caller, following 620 §3, and ids are passed in.

```js
export const RIM = 12, HEADROOM = 5;
// [parts, whole] → height in twelfths, or null if not whole twelfths.
export function height([parts, whole]) {}
// Keep positive demands up to a full jug, with integral marks on both scales. Reject invalid denominators.
export function board(orders) {}
// stack: [] | [site] | [site, site], bottom first. Returns a new stack, or the SAME array when
// site is already present, the stack is full, or an explicit slot differs from stack.length (bottom first).
export function add(stack, site, slot) {}
export function mode(stack) {}      // → 'idle' (0) | 'alone' (1) | 'pair' (2 distinct ids)
// units: one or two heights, bottom first.
export function pour(units) {}      // → {total, result:'exact'|'short'|'over', gap:max(0,RIM-total), spill:max(0,total-RIM)}
export function pairs(b) {}         // → 10 rows {a, b, total, result} in board order, distinct sites only
export function alone(b, site) {}   // → {gap, fillers:[sites ≠ site with units === gap]}
export function split(b, edge) {}   // edge 1..11 → {below:[sites units===edge], above:[sites units===RIM-edge]}
export function fitsFrame(b) {}     // largest two heights ≤ RIM + HEADROOM
export function readTrip(value, siteIds) {} // → {site, morning: boolean} | undefined
```

**`readTrip` rule (identical in §9 and §12).** It returns `undefined`, never throwing, unless all of these hold:

- `value` is an object, not `null` and not an array;
- `value.site` is a string and `siteIds.includes(value.site)`;
- `value.morning` is either missing (`value.morning === undefined`) or `typeof value.morning === 'boolean'`.

It then returns `{site: value.site, morning: value.morning === true}`, so a missing `morning` reads as `false`. A present non-boolean `morning` (`'yes'`, `1`, `null`, `{}`) returns `undefined`. Writers always store a boolean.

The Day-1 board is `board(SITES.map(({id, recipe}) => ({site: id, ...recipe})))`. The morning board merges `content/jug.json` changes over that by site.

### 5.1 Trace · Day-1 board, all ten pairs

| Pair | Units | `pour` | Gap / spill |
| --- | --- | --- | --- |
| barn + shopA | 6 + 6 = 12 | exact | 0 (two different sites, same height) |
| cottage + boat | 8 + 4 = 12 | exact | 0 |
| barn + boat | 6 + 4 = 10 | short | gap 2 (“Both orders fit. Two spaces left.”) |
| shopA + boat | 6 + 4 = 10 | short | gap 2 |
| barn + cottage | 6 + 8 = 14 | over | spill 2 |
| shopA + cottage | 6 + 8 = 14 | over | spill 2 |
| barn + shopB | 6 + 9 = 15 | over | spill 3 |
| shopA + shopB | 6 + 9 = 15 | over | spill 3 |
| cottage + shopB | 8 + 9 = 17 | over | spill 5 (fills the frame exactly) |
| boat + shopB | 4 + 9 = 13 | over | spill 1 (Pip's “both fit” claim) |

That gives 2 exact, 2 short and 6 over, matching the trial. Every pair containing `shopB` is over, so `shopB` can be carried, and chosen for tomorrow, only through the alone path (§4.3, §4.5 step 2). `alone`: barn → gap 6, filler shopA. shopA → barn. cottage → gap 4, boat. boat → gap 8, cottage. **shopB → gap 3, no fillers.** `split(edge)`: 6 → below {barn, shopA}, above {barn, shopA}, and `add` rejects the same site in both slots. 4 → boat / cottage. 8 → cottage / boat. 9 → shopB / none. 3 → none below. `add(['barn'], 'barn')` returns the same array. `add(['barn'], 'shopA')` returns `['barn', 'shopA']`.

### 5.2 Trace · morning board, all ten pairs

| Pair | Units | `pour` | Gap / spill |
| --- | --- | --- | --- |
| barn + boat | 6 + 6 = 12 | exact | 0 |
| shopA + cottage | 4 + 8 = 12 | exact | 0 |
| barn + shopA | 6 + 4 = 10 | short | gap 2 (Day-1 pair) |
| shopA + boat | 4 + 6 = 10 | short | gap 2 |
| barn + cottage | 6 + 8 = 14 | over | spill 2 |
| cottage + boat | 8 + 6 = 14 | over | spill 2 (Day-1 pair) |
| shopA + shopB | 4 + 9 = 13 | over | spill 1 |
| barn + shopB | 6 + 9 = 15 | over | spill 3 |
| boat + shopB | 6 + 9 = 15 | over | spill 3 |
| cottage + shopB | 8 + 9 = 17 | over | spill 5 |

That gives 2 exact, 2 short and 6 over. Again every `shopB` pair is over. `alone`: barn → boat. boat → barn. shopA → cottage. cottage → shopA. **shopB → none.** `fitsFrame` holds on both boards (max 17).

### 5.3 Trace · demonstration and preservation

The spare jug is `board([{site:'demo-a', water:[1,4], jug:8}, {site:'demo-b', water:[3,4], jug:4}])` → 3, 9 (marks 2 of 8 and 3 of 4), and `pour([3, 9])` → exact. The pure check snapshots `{board, stack, bar, result}`. The presenter check (§12) does the same through `jug.mjs`: it records the rendered stack, bar value, Pour status text and focus before **Show me**, runs the demonstration and **Back**, and requires them to be identical, with focus back on **Show me**.

## 6. Part B · Six puffs at supper — contract

### 6.1 Where and when

- **Free counter** (`counter.open('cafe')` without `onSupper`, so `welcome()` is false). The beat qualifies on an order where `anotherTable(order).guests === order.guests − 1`. In `supper.json` `orders` that is `{3,2}` (→ 2×3, six puffs) and `{4,3}` (→ 3×4, twelve puffs). The 4×3 case shows the lesson changing through material alone. Both 2×2 (→ 4×1) and 2×3 (→ 3×2) add a plate, so they don't offer it.
- **Offer lifecycle in `counter.mjs`.** `ring()` returns `undefined`, so nothing upstream inspects its result. The build adds one call inside the existing `result === 'served'` branch (`:501-512`), guarded by the qualifying order in free play or the matching welcome tables below: it stores `served = {order, plates: [...draft]}` and shows **Ember needs a plate**. Because free play stays editable after serving, any later `place` or `pass` on that table, **Next**, closing or a new `fresh()` hides the offer and drops `served`. Opening **Help** hides the offer visually while keeping the `served` snapshot intact; **Back** from Help re-shows the offer if `draft` still deep-equals `served.plates`.
- **Welcome supper.** After serving table 2 or 5 (three guests with two each), offer the same optional six-puff puzzle alongside **Next table**. Keep focus on Next and never open the puzzle automatically. Table 6 goes straight to the normal ending. The welcome bell has already credited the table exactly once. Keep it disabled. Let the player use the puzzle’s own bell and practice tray. On leaving, restore the served table, its locked tools and Next. Preserve the six sittings, cream whiskers, Fill all plates and existing resume position. Discard the puzzle on close, advance or farm switch. No new story writes.

### 6.2 The beat

Let `next = anotherTable(served.order)`: `{guests: 2, bites: 3}` for 3×2, `{guests: 3, bites: 4}` for 4×3.

1. After **Toasty!**, **Ember needs a plate** appears. It's optional, and **Next** and close stay where they are.
2. **Entering the strip.** Tapping it creates `strip = liftPlate(served.plates)`. Copy the served counts, leaving the original draft untouched. Only the role of the final index changes: it becomes Ember's tray. Everything visible derives from `next`, never from literals:
   - guests re-seat with `stage.seat(next.guests, -1)` and the cream-face buttons are rebuilt from its return value, as in `fresh()` (`counter.mjs:137-145`);
   - the title is `onePuff(next.bites) + ' each'` (“3 puffs each”, “4 puffs each”), the order sample is `puff.repeat(next.bites)` and its label is `dishes(next.guests) + ', ' + onePuff(next.bites) + ' each'`;
   - `#counter-spots` shows only `guests(strip)`. Ember's tray is a separate button, `#ember-tray` (“Ember’s tray, N puffs”), outside `#counter-spots`;
   - `stage.show` always receives **guest-only plates** with `bites: next.bites`.
   While the strip is open, **Last table** (`#counter-memory`) and **What if?** (`#counter-compare`) are hidden, because What if? draws the filled `next` table (§2).
3. **Oven question.** Before anything moves, Ember asks “Does the oven need lighting?” with two supplied choices. Their order is fixed by case and is the same every time that case is shown, including after **Practice** and **Back**:
   - 3×2 → 2×3: **We have enough**, **Light the oven**;
   - 4×3 → 3×4: **Light the oven**, **We have enough**.
   The original supply exactly fills the new order. The choice to bake leaves one spare if the guests get their shares. The two choices swap positions between cases. Dismiss the oven question after either choice, the first successful transfer, **Fill plates** or **Ring**. Selecting a tool, refusing a transfer, Hear or a trip to Practice leaves the question alone. An open strip can never reopen a dismissed question.
4. **We have enough**: “Let’s see!” Nothing moves for the player.
   **Light the oven** adds exactly one puff to the tray via `bake`. Ember says “One more, just in case.” At the five-puff tray cap she says “My tray is full already.” Consume the question either way before handling another event. A second tap, held key or late callback cannot bake again. The decision matters when the player decides where to leave the extra puff.
5. **Move only what exists.** For as long as the strip is open, route tool use, dragging, tapping and keyboard activation to the same strip operations. Bypass ordinary free-counter `place`, `pass`, `ring` and draft writes. Make the tray count visible throughout. After each move update the tray, guest badges, spoken state and a total that counts both, and clear stale bell feedback.

   | Action | Operation | Consequence |
   | --- | --- | --- |
   | Tap the tray then a plate, or drag from the tray | `shift(d, trayIndex, i)` | Pass one puff to this guest. |
   | **Scoop one** or **Scoop two** on a guest | `adjust(d, i, 1)` or `adjust(d, i, 2)` | Draw the whole scoop from the tray. If only one remains, a double scoop moves nothing. |
   | **Take one back** on a guest | `adjust(d, i, -1)` | Return one puff to the tray. |
   | **Share a puff**, then two plates, or drag plate to plate | `shift(d, from, to)` | The tray stays as it was. |
   | Share from a plate to the tray, or drag plate to tray | `shift(d, i, trayIndex)` | Same return as **Take one back**. |

   - Enter or Space on the same controls mirrors taps. The tray button accepts drops in strip mode. A selected source takes precedence over the current scoop. Choosing a tool cancels the source. Keep the tray selection outside the guest-only `targets.children` indices. A pointer release commits at most one action. Ignore the duplicate click.
   - If a source is empty or a destination would exceed five, show the reason and leave the entire batch in place. A drop outside, cancelled drag or same-dish pass cancels selection without changing the counts. On rotation or lost capture, discard the drag.
   - Animate a guest pass with guest indices for both `focus` and `from`. For tray transfers omit `from` and focus the affected guest. The tray is never a seat in `supper-scene.mjs`. Keep a two-puff transfer atomic in the picture as well as the counts.

6. **Ring** checks only the guest plates (`ring(strip, next.bites)`). It never calls `remember()` or `farms.changed()`, so `round.supper` keeps what the 3×2 or 4×3 bell already wrote. Replies reuse `supper.json` strings with `{bites: next.bites}`: `empty`, `short` (or `sameShort` when the guest plates are alike, e.g. “We have 2 each. We need 3 each.”), `over`, `uneven` and `served`. The plate number comes from the guest plates only. One new string, `spare`, is appended at a served bell with puffs left on the tray: “A spare for Ember!”
7. **Fill plates** calls `fillFromTray(strip, next.bites)` (§6.3). It uses the tray only. For example, with guest plates 4 and 2 and an empty tray, nothing moves. Ember says “The tray is empty. Can one guest share?” The player may pass between plates or move a puff back to the tray. If the guests already have enough, leave any spare where the player can see it.
8. **Leaving or resetting.** **Leave it** ends the attempt. Restore the original served order, guest seats and buttons, draft copied from `served.plates`, title, sample, served reply and **Ember needs a plate** offer. Focus that offer. A new attempt always starts with the original six or twelve puffs and a fresh question. A baked spare belongs only to the previous attempt. **Next** moves to the next ordinary order. × or Escape outside Practice closes the counter. On each transition clear the drag, selected source, pending animation, strip controls and practice state. `fresh()` and `clear()` also discard the offer snapshot on table or farm change. Nothing here changes the farm.

### 6.3 `dist/world/regroup-core.mjs` (planned)

Keep the ordinary `supper-core.mjs` rules. Import its `move`, `scoop`, `serve` and `anotherTable` for a local state `{dishes, guests}`. The last dish is always the tray at index `guests`. Each dish holds 0–5 whole puffs. Never mutate the input or its dishes.

```js
export function offers(order)              // anotherTable(order) when its guests === order.guests - 1, else null
export function liftPlate(plates)          // [...plates] → {dishes:[...plates], guests: plates.length - 1}; null if < 2 plates
export function guests(state)              // state.dishes.slice(0, state.guests)
export function tray(state)                // state.dishes[state.guests]
export function total(state)               // sum of all dishes, tray included
export function shift(state, from, to)     // move(dishes, from, to); the SAME state object if move returned the same array
export function adjust(state, i, amount)   // tray ↔ guest transfer, amount in {-1,1,2}, atomic
export function bake(state)                // scoop(dishes, guests, 1); the SAME state if refused (cap)
export function ring(state, bites)         // serve(guests(state), bites)
export function fillFromTray(state, bites) // see below; never adds a puff, always terminates
```

For `adjust`, reject unknown amounts and non-integer or out-of-range guest indices. For positive amounts the source is the tray and the target is plate i. Reverse these for −1. If the source holds fewer than the requested amount or the destination lacks space for all of it, return the same state. Otherwise call `shift` once per puff and commit only the final state. The sole direct call to `scoop` in this strip is `bake`. The presenter owns the one-shot question. A successful bake starts a seven- or thirteen-puff supply. No other operation creates or discards a puff within an attempt.

`fillFromTray` loops: if `tray(state) === 0`, stop. Find the first guest index `i` with `dishes[i] < bites`; if there is none, stop. Let `after = shift(state, guests, i)`; if `after === state`, stop. Otherwise continue from `after`. Each continuing step lowers the tray by exactly one, so the loop runs at most five times.

### 6.4 Trace · 3×2 → 2×3 (bites 3; tray is index 2)

| Step | Call | Dishes (plate, plate, tray) | `total` | `ring(·,3)` |
| --- | --- | --- | ---: | --- |
| Served 3×2 | `serve([2,2,2], 2)` | 2, 2, 2 | 6 | (was `served`) |
| Lift | `liftPlate([2,2,2])` | 2, 2, **2** | 6 | `short` (`sameShort`). Total 6 = 2 × 3, so the oven isn't needed |
| Tray → 1 | `shift(d, 2, 0)` | 3, 2, 1 | 6 | `short` |
| Tray → 2 | `shift(d, 2, 1)` | 3, 3, 0 | 6 | **`served`** (3×2 = 2×3 = 6) |
| Pass | `shift(d, 0, 1)` | 2, 4, 0 | 6 | `uneven` |
| Take one back | `adjust([3,3,0], 0, -1)` | 2, 3, 1 | 6 | `short` |
| Double refused | `adjust([2,3,1], 0, 2)` | 2, 3, 1 | 6 | `short`, same state |
| Scoop one | `adjust([2,3,1], 0, 1)` | 3, 3, 0 | 6 | `served` |
| Scoop two | `adjust([2,2,2], 0, 2)` | 4, 2, 0 | 6 | `uneven` |
| Quick fill, no oven | `fillFromTray([2,2,2], 3)` | 3, 3, 0 | 6 | `served` |
| Oven | `bake([2,2,2])` | 2, 2, 3 | 7 | `short` |
| Quick fill after oven | `fillFromTray([2,2,3], 3)` | 3, 3, 1 | 7 | `served`, plus `spare`. Stops with tray 1 because no plate is short |
| Quick fill, nothing short | `fillFromTray([3,3,1], 3)` | 3, 3, 1 | 7 | same state returned, no loop |
| Oven puff, added | `shift([3,3,1], 2, 0)` | 4, 3, 0 | 7 | `over` |
| Tray runs out | `fillFromTray([1,4,1], 3)` | 2, 4, 0 | 6 | `uneven` |
| Recover by sharing | `shift([2,4,0], 1, 0)` | 3, 3, 0 | 6 | `served` |
| Oven at cap (content guard) | `bake([3,3,5])` | 3, 3, 5 | 11 | same state, no bake announced |

**4×3 → 3×4 (bites 4; tray is index 3).** `liftPlate([3,3,3,3])` → 3, 3, 3, **3**, total 12 = 3 × 4, `sameShort`. Three tray moves → 4, 4, 4, 0, `served`. `fillFromTray([3,3,3,3], 4)` → 4, 4, 4, 0. `bake` → 3, 3, 3, 4, total 13, then `fillFromTray` → 4, 4, 4, 1, `served` plus `spare`.

**Twelve-puff variation.** From `[3,3,3,3]`, scoop two onto the first plate → `[5,3,3,1]`. Fill from the tray → `[5,4,3,0]`. Ring says `uneven`. The player can pass directly from plate 1 to plate 3, or return one from plate 1 to Ember and give it to plate 3. Both reach `[4,4,4,0]`. If the oven was lit before scooping, the same scoop and fill lead to `[5,4,4,0]` and `over`. Return one from plate 1 for `[4,4,4,1]` and a spare. An attempt to bake at the cap in the table above tests the helper only. The live prompt never starts at that cap.

## 7. Separate demonstration and help contract

- **Preservation.** No help changes the player's attempt. The spare jug and the supper practice tray are separate state. Deep-equal checks (§5.3, §12) cover the jug stack, bar, Pour result, live dishes, tray, seated guests, the oven question's state and its choice order. Include the chosen tool, any tapped source, last bell feedback and total. Cancel in-flight drags before opening Practice. Route all input while it is open to the example alone. Leaving the strip, closing the counter or changing the table or farm discards the attempt.
- **Supper practice** follows 658: **Help** inside the strip opens a **Practice** tray with a visibly different look. It shows two plates of one, lifts one, and the remaining plate takes both (`liftPlate([1,1])` → one guest plate plus tray 1, then `shift(d, 1, 0)` → `[2, 0]`). These are small numbers, not the live answer. **Back** or Escape restores the live strip, focus to Help, order words and, if still open, the oven question with the same choice order.
- **Asked, not pushed.** Show me asks before demonstrating. No hint, bar or demonstration appears because of time, repeated undo, a short or over Pour, or a wrong bell.
- **No spoilers before the prediction.** For a two-strip jug pair, totals, gaps and spills are not shown, spoken or written to `role="status"` before Pour (the player-requested alone probe in §4.3 is explicitly exempt because the player asked about one strip's remaining room). In the supper strip, **What if?** is hidden (§6.2), so the filled `next` table cannot appear before the oven question. A **What if?** replay used *before* **Ember needs a plate** is existing behaviour. The observer records it (§12).
- **Aided ≠ unaided.** Nothing saved distinguishes or credits either one. Copy never says “by yourself”. A supplied grouping (**Fill plates**, demonstration) is not evidence of independent work (658). The private observer playtest sheet, not the game, records any prior **What if?** replay, demonstration, supplied fill, or unknown prior exposure, and when it happened.

## 8. Presentation, accessibility and offline

- **Targets.** Every strip, jug, bar step, tray, plate and choice is at least 44 × 44 CSS px, with visible focus.
- **Three ways for every move.** Jug: drag strip → jug, tap a strip to place it, or Enter/Space on a focused strip (it goes to the next free slot). All three, plus the bar slots, use `add`, so a duplicate site is refused the same way everywhere (§4.3). Each placed strip has a **Take off** button. The bar has ▲▼ buttons and arrow keys, and is exposed as a `slider` with `aria-valuenow` 1–11 and the text “Bar at 6 of 12”. Supper: tap tray then plate, drag tray → plate, or activate the focused tray and plate with Enter or Space (§6.2 step 5).
- **Text for every picture.** Strips read “Barn, 1 of 2, 6 of 12 high”. **Before Pour** the stack reads only the names (“Barn and otter in the jug. What will the water do?”). **After Pour** it adds the result (“10 of 12, room for 2”, “2 over the rim”, “Right to the brim”). The tray reads “Ember’s tray, N puffs”. Exact, short and over each have a shape cue that works without colour: brim line, dashed gap outline, drops above the rim. Each also has a `role="status"` sentence, written only after Pour. Every spoken line (Hear, Pip, Ember, morning greeting) is also on screen.
- **Still and quiet.** With reduced motion (`scene.still.matches`, as at `cauldron.mjs:595`) every pour and pass draws its final frame (t = 1). Mute (`data-mute-world`) silences everything, and the visuals carry the meaning on their own.
- **Layouts.** At 320 and 390 CSS px wide, the two jug outlines sit side by side above a two-row strip tray, and the bar controls sit under the jug. Exits wrap to a final row and never scroll out of reach. At 820 px and wider the strip tray sits beside the jugs. Supper uses the existing counter layout, with `#ember-tray` as one extra button under the plates.
- **Art.** **No new art assets.** Strips use CSS blocks with the existing `actorFrames` portraits (`portrait(scene, id)`). Jugs and strip graduations reuse the `.jug-picture` CSS pattern. Puffs and plates reuse `counter.mjs` and `supper-scene.mjs`. Adding a drawn pump is out of scope (§13).
- **Offline.** New files: `jug-core.mjs`, `jug.mjs`, `content/jug.json` and `regroup-core.mjs`. The build first adds all four to `runtimePaths` in `scripts/build-world-offline.mjs:10-48`, then runs `node scripts/build-world-offline.mjs` and confirms that `--check` passes and each path appears in `dist/world/offline-worker.js` (`supper-core.mjs` is already listed). The offline return check (go offline, reload, open the jug, sleep, reopen and see the morning board) runs in `test/world-valley-browser.py` beside `offline_day` (`:80-156`). It does not run in `test/world-cauldron-browser.py`, whose context blocks service workers (`:72`).

## 9. Host and save boundary

**Hosts.**

- `jug.mjs` exports `attachJug(scene, round, farms, audio, exits)` returning `{open(origin), close(), get active()}`. It is attached **from `valley.mjs`**, which already receives `round`, `farms` and `audio` and owns the story, the map panel and the Farm stop.
- **`attachValley` will export the handle.** Its return object (`valley.mjs:773-777`) gains `jug`, and its `open` getter also reports `jug.active`. Entry A in `cauldron.mjs` calls `day.jug.open('leak')` from a click handler. Entry B calls `jug.open('farm')` inside `valley.mjs`.
- `exits` supplies `story` (first-page `open()`), `map` (close any barn request as at `valley.mjs:166`, then show the map view) and, per origin, the return exit (§4.1).
- **Saving.** A portrait tap in the chosen-neighbour step sets `round.trip = {site, morning: false}` and calls `farms.changed()` straight away. This does not wait for dusk.
- `valley.mjs` `make()` gets one line before `farms.changed()` (`:548-549`): `if (day.phase === 'dusk' && round.trip) round.trip = {...round.trip, morning: true};`.
- `valley.mjs` `reset()` (`:703-718`) adds `jug.close()`.
- `counter.mjs` hosts the supper strip with its own local `served` and `strip` state, reset in `fresh()` and `clear()`. It bypasses `remember()` for the whole strip (§6.2 step 6).

**TDZ in `cauldron.mjs`.** `render()` runs at `:1165`, *before* `let day` (`:1166`), `const farms = attachFarmPanel(...)` (`:1172`), `const library` (`:1190`) and `day = attachValley(...)` (`:1191`). `activate` (`:818`, `:832`) names `farms` and `library` safely only because it runs after attach. Rules for the build:

- Nothing reachable from the initial `render()` (that is, `renderRequest`, `renderRecipe` or `renderGuide`) may read `farms`, `library` or `day`, including Entry A's visibility logic, which must read `round` only.
- Jug code must not run before `:1191`. Entry A's click handler reads `day.jug` only when clicked.
- The farm-switch callback passed to `attachFarmPanel` (`:1172-1185`) must not reference `farms`. It runs through `enter()` (`farm-panel.mjs:139-155`), which as read is only called after construction. Keep it that way.

**Field.** `progress.trip = {site: <SITES id>, morning: <boolean>}`, optional.

- `loadRound`: `round.trip = readTrip(progress.trip, siteIds)` under the §5 rule (missing `morning` → `false`; present non-boolean `morning`, unknown site or non-object → `undefined`). It is **always assigned**, so farm A's choice can't leak into farm B through the shared `CauldronRound`.
- `applyRound`: `...(round.trip && {trip: round.trip})`. This is merge-safe, but `undefined` never clears a saved trip. The design only ever replaces it, so no code may `delete round.trip` or set it to `undefined` expecting removal, because the previous value would come back.
- `portableProgress`: `...(trip && {trip})` after `readTrip`, so export and restore carry it.
- `readableProgress` is **unchanged**. A damaged `trip` reads as absent and never rejects a farm.
- Older farms have no field, so they get the Day-1 board.
- An older build loading a newer farm keeps `trip` locally through `...previous`, and its own export drops it.
- No correctness, pair, attempt or help flag is stored. The only stored data is a site id and a boolean, so there is no free text and no personal data (Spec 49 §5 item 7).

**Temporary farms and copy preview.** `round.trip` lives in memory for the visit. `farms.changed()` doesn't persist it. No reload promise. `visitNeedsCopy` (`farm-panel.mjs:387-394`) adds `round.trip` to its list, so `library-door.mjs:21-26` offers a backup copy for a temporary visit whose only change is a chosen neighbour. `formatProgressPreview` (`farm-data.mjs`, imported as `progressPreview` by the farm panel) also includes a valid `progress.trip` (for example `'a water trip planned'`) in its `objects` list so a trip-only backup copy does not report “No progress in this town.” on restore.

**Zero-field fallback.** If review prefers no new field: the chosen neighbour and `morning` live only in jug module memory, under the same access rule (§4.5 steps 5–6). The morning board appears after a *Sleep until morning* in the same page session, and is otherwise reachable as **Another morning** after any carry or another trip. Test 5 then becomes “later” (§10). No `farm-data.mjs` or `farm-panel.mjs` change. Clear this in-memory choice on farm change. The trip-specific persistence, backup and offline-reload tests apply only to the saved variant.

**Files a build should leave untouched:** `supper-core.mjs`, `core.mjs` (`SITES`), `cauldron-core.mjs`, `first-page-core.mjs`, `valley-core.mjs`, `content/supper.json` (except one new string, `spare`), and `content/valley.json`.

## 10. Five tests, curriculum and crosswalk

```text
Five tests:
1 need: Pip's paper is getting wet and five storm-hit neighbours want water. At supper, Ember needs a plate for the next table
2 handle: order strips in one jug, a bar, Pour, Carry, another trip. At supper: plates, Ember's tray, scoops and passes
3 demonstration: spare jug 2⁄8 + ¾ (two markings, one brim) after asking. Supper Practice tray lifts a plate of one. Live jug, dishes and guests unchanged
4 different use: the morning board changes two orders (Day-1 pairs fail). At supper a fixed total is regrouped into fewer, larger shares (3×2 → 2×3, 4×3 → 3×4)
5 lasts: mark trip.site | reaction: the chosen neighbour greets the player first after Sleep until morning, with their changed situation. Zero-field fallback: later, partial
```

**Placement.** Act I (After the Storm, participation), first visit at the farm and the free café counter. It fills Act I's job of making help with the mending feel shared.

**Verified Marble crosswalk.** These are candidates, not coverage claims. Titles and domains come from `curriculum/marble/topics.json`, direct edges from `curriculum/marble/dependencies.json`, and status (`mapping_status`) from `curriculum/topic-coverage.csv`, all at `96a7933`. The pinned files were checked against upstream `main` on 2026-12-15 (§11).

**A CSV status is not instruction.** A `scoped practice reference`, `explanation reference` or `authored task reference` status names a *different* activity (for example `fraction-trail`, `sharing-counter`, `bramble`) that a first-visit Act I player may never have opened. So no prerequisite below is treated as established by its CSV status. Each one gets either an inline support in this activity or a documented exception that narrows the candidate claim (Spec 49 §8, `49-six-act-curriculum.md:133`, `:143`).

**Candidates mapped to Spec 49 §5 steps** (2 teaching, 3 contrast, 4 supported practice, 5 new application, 6 revisit):

| Candidate · domain · CSV status | Family | Teaching | Contrast | Supported practice | New application | Revisit |
| --- | --- | --- | --- | --- | --- | --- |
| **Comparing Capacity** `mt_zkFbMLpu3U` · Measurement · `not yet mapped` | M5-I | One strip in the plain jug, rising against the brim line | Exact vs short (dashed gap) vs over (drops above the rim) | Marks, Hear, spare jug, Take off / Start over | Morning board | Chosen neighbour's greeting next morning |
| **Equivalent fractions** `mt_FbDKeLfBCo` · Fractions · `scoped practice reference` | M3-II | Barn 1 of 2 and baker 2 of 4 reach the same height | Baker 2 of 4 vs cottage 2 of 3: same filled count, different heights | Marks shows twelfths; spare jug 2⁄8 + ¾ meets the brim with two markings | Morning: ½ = 3⁄6 (barn + otter), ⅓ (baker 1 of 3) | Morning greeting; Day-1 pairs fail on the changed board |
| **Simple Fraction Sums** `mt_a1FdAsRKOF` · Fractions · `not yet mapped` (**partial**) | M3-II | Two strips stacked to one height | Boat + magpie: each fits, together 1 over | Bar split; alone probe (gap 3) | Morning pairs ½ + 3⁄6, ⅓ + ⅔ | Next morning. No symbols, so same-denominator symbolic sums stay untaught |
| **Multiplication as repeated addition** `mt_PZ909yPrEC` · Multiplication & Division · `scoped practice reference` | M2-I | The served bell's `3 × 2 = 2 + 2 + 2 = 6` line (`counter.mjs:99-107`) | 2 plates of 3 vs 3 plates of 2, same 6 | Practice tray; take back; tray badge counts | 4×3 → 3×4 | Same as 658: later free-counter tables |
| **Commutative Multiplication** `mt_C9ZfT-4cgn` · Multiplication & Division · `not yet mapped` (**weak**) | M2-II | Regrouping 3×2 into 2×3 with the same puffs | Oven question: does the total change? | Practice; **Fill plates** (supplied) | 4×3 → 3×4 | Later free-counter tables. Arrays and the division clause are untouched |
| **Division as equal sharing** `mt_LpSuPgL31x` · Multiplication & Division · `scoped practice reference` | M2-I | Six puffs shared onto two plates | `uneven` (2, 4) vs `served` (3, 3) | Practice; plate-to-plate share tool | Twelve shared onto three plates | Later free-counter tables. No division notation |

**Direct hard prerequisites** (`dependencies.json`; soft edges listed separately):

| Candidate | Hard | Soft |
| --- | --- | --- |
| `mt_zkFbMLpu3U` | Measurable Attributes of Objects `mt_NtJYlJdUe9` | none |
| `mt_FbDKeLfBCo` | Understanding fractions `mt_MyGblah2yY`, Fraction Notation `mt_vKcxX6iNOA` | Fractions on a number line `mt_Kr3IyA6m-O` |
| `mt_a1FdAsRKOF` | Fractions on a number line `mt_Kr3IyA6m-O` | **Addition as combining or putting together two** `mt_OvyoRo47K-` |
| `mt_PZ909yPrEC` | `mt_OvyoRo47K-` | Counting in 2s `mt_nvdpxAJTBG` |
| `mt_C9ZfT-4cgn` | `mt_PZ909yPrEC` | Arrays for multiplication `mt_GRWwTDZ3wD` |
| `mt_LpSuPgL31x` | Subtraction as taking away or separating `mt_zuKAX6lcYR` | none |

**Full hard-prerequisite chain.**

- `mt_MyGblah2yY` needs `mt_cFltwUQi-d` and `mt_vKcxX6iNOA`; its soft edge is `mt_8RmpkDxT9L`.
- `mt_Kr3IyA6m-O` needs `mt_cFltwUQi-d`; its soft edge is `mt_YzM5goBctT`.
- **Fractions of amounts `mt_cFltwUQi-d`** needs `mt_g3W0mdADVu`, `mt_-hTTat0mBR` and `mt_vKcxX6iNOA` (all hard), plus `mt_LpSuPgL31x` as soft (`dependencies.json:4884-4907`).
- The halves and quarters chain continues through equal sharing. `mt_g3W0mdADVu` needs `mt_-hTTat0mBR` (`:7062-7067`), and `mt_-hTTat0mBR` needs `mt_LpSuPgL31x` (`:8190-8195`), which is the supper candidate. That needs `mt_zuKAX6lcYR`, then How Many in Total? `mt_dmNvjroCPT`, then One-to-one counting `mt_WcfaSfVT33`.
- `mt_OvyoRo47K-` needs `mt_dmNvjroCPT`, which needs `mt_WcfaSfVT33`.
- `mt_vKcxX6iNOA`, `mt_NtJYlJdUe9` and `mt_WcfaSfVT33` have no prerequisites.

The CSV's `prerequisite_ids` column mixes hard and soft edges (for example `mt_a1FdAsRKOF`, `mt_cFltwUQi-d`), so these tables use `dependencies.json` only.

**Support or exception for every hard prerequisite reached.**

| Prerequisite · domain · CSV status | Inline support in this activity, or documented exception |
| --- | --- |
| Measurable Attributes of Objects `mt_NtJYlJdUe9` · Measurement · `not yet mapped` | **Support:** equal strip widths, so height is the only attribute that varies. The brim line and the full / room left / over cues name the attribute in the interaction itself. |
| Understanding fractions `mt_MyGblah2yY` · Fractions · `explanation reference` | **Support:** every strip draws its whole jug as equal marks with the filled count (“1 of 2”), read aloud by Hear and written in the label. The demonstration names two eighths as a quarter beside 2 of 8, then adds three quarters beside 3 of 4. **Exception:** fraction words beyond these, and notation, are not taught. |
| Fraction Notation `mt_vKcxX6iNOA` · Fractions · `scoped practice reference` | **Exception:** the jug uses no notation. “N of M” words and drawn graduations stand in for it. The Equivalent fractions claim is limited to equal heights on one visible scale. |
| Fractions of amounts `mt_cFltwUQi-d` · Fractions · `scoped practice reference` | **Support:** no fraction of an amount is ever computed. Each strip's height is drawn, and Marks lets the player count twelfths directly. **Exception:** the topic itself (finding ¼ or ¾ of a quantity) is not taught or claimed. |
| Fractions on a number line `mt_Kr3IyA6m-O` · Fractions · `scoped practice reference` | **Support:** the marked outline is a vertical measuring line, 0 at the base and one whole jug at the rim, with twelve equal ticks. **Exception:** it has no labelled fraction points, so Simple Fraction Sums stays *partial*. |
| Finding halves and quarters `mt_g3W0mdADVu` and What Is a Half? `mt_-hTTat0mBR` · Fractions · `authored task reference` | **Support:** the barn's 1 of 2 and the demonstration's 2 of 8 (one quarter) and 3 of 4 show halves and quarters as equal parts of one jug. Equal sharing is supported at supper (below). |
| Division as equal sharing `mt_LpSuPgL31x` · Multiplication & Division · `scoped practice reference` | **Support:** it is a candidate row here. Shares are visible puffs, and `uneven` names the unequal plate. |
| Subtraction as taking away or separating `mt_zuKAX6lcYR` · Addition & Subtraction · `scoped practice reference` | **Support:** Ember lifts a plate (separating a group), and **Take one back** returns a single puff from a guest to the tray. The guest has one fewer while the combined total stays the same. **Exception:** no subtraction notation. |
| Addition as combining or putting together two `mt_OvyoRo47K-` · Addition & Subtraction · `scoped practice reference` | **Support:** stacking two strips puts two amounts together in one jug. At supper the reply line shows the sum, as in `2 + 2 + 2 = 6` (`counter.mjs:105-107`). |
| How Many in Total? `mt_dmNvjroCPT` and One-to-one counting `mt_WcfaSfVT33` · Counting & Cardinality · `not yet mapped` | **Support:** one drawn puff per count on every plate, a numeric badge on each plate and the tray, and twelve separately countable ticks under Marks. A live regrouping has 6 or 12 puffs, or 7 or 13 after baking. Overflow stacks at the jug reach 17. **Exception:** counting is supported, not taught. The jug's full / room left / over reading works without counting, so a player who cannot yet count to twelve can still play. |
| Multiplication as repeated addition `mt_PZ909yPrEC` (for Commutative Multiplication) | **Support:** it is a candidate row here, through the bell's `×` and `+` line. |

**Soft edges inspected.** `mt_Kr3IyA6m-O` (Equivalent fractions) has the number-line support above. `mt_OvyoRo47K-` (Simple Fraction Sums) has the combining support above. Counting in 2s `mt_nvdpxAJTBG` (`authored task reference`) is not needed: puffs are counted singly. Arrays for multiplication `mt_GRWwTDZ3wD` is not used, so the commutative claim stays *weak*. Missing non-source bridge: “strips are demands, not deliveries” is taught by the carry copy (§4.3).

## 11. Upstream study

**Refresh verified 2026-12-15** (required before code by `AGENTS.md:5`):

- [Jane `LESSONS.md`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) was checked against `main` on 2026-12-15. It is unchanged since `c29aa5a6132b3e0857ce68d4eb0439f570350f77`, and the last commit touching `LESSONS.md` is `58b0436a1a3ce9564f97bf97a5a795d7c4a99253` (2026-12-12).
- Marble [`data/teaching-research.json`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) and [`data/dependencies.json`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/dependencies.json) were checked against `main` on 2026-12-15. Both are unchanged at `d0e68328407b5c60a45f1e40bc0ef3a4e601284e` (2026-11-30). The local taxonomy pin used in §10 remains `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

What this spec takes from them:

- **Studied only:** Jane's separate worked example, the skip-without-loss stuck ladder, and Marble's research records for equivalent fractions, capacity comparison and equal groups.
- **Reused:** our own `supper-core.mjs`, the `counter.mjs` patterns, the `.jug-picture` CSS pattern (not the private `pictureJug` function) and the `actorFrames` portraits.
- **Adapted:** the free counter gains one strip.
- **New:** `jug-core.mjs`, because no existing toy compares two demands against one rim, and `regroup-core.mjs` for the tray role.

No upstream code, text or assets are copied, and the license layers stay as recorded in `docs/upstream-opportunities.md`. No medals, gates, mastery labels or timers.

## 12. Playtest and acceptance checklist

**Household observation pending.** Automated checks can verify that the game remembers a choice. Only a playtest can show whether a player wants to come back.

**Proposed observation for LG-97 and the Act III handoff.** Observe play on the regular game site. Record any optional paper trial separately. Keep the choice to leave visible and avoid directing the first move. Once the player has a natural stopping point, watch whether they start a different plan on their own or ask to return. Record what they tried, what changed and whether they revised it. A required retry, an accidental reopening, complying with “try another” or following the demonstration is not voluntary replay. A player who used Help can still later choose to replay. Keep that observation distinct from unaided reasoning.

Record only anonymous observations on the private sheet with the version, fresh or returning context, prior support, first choice, consequence, spontaneous return or exit, and any prompt before the return. Keep paper evidence separate from screen evidence. If everyone only taps through or leaves, revise the opening before advancing. If the player cannot find Story, repair the exit first. Sample size and the decision to advance remain with the owner under Spec 680 §10. No timer, tracking, score or playtest assertion belongs in the farm.

**Playtest questions** (from the trial, kept on the private observer sheet, never in the game):

1. Does a fresh or returning player find Pip’s job without a prompt?
2. Once a pair is down, record any spontaneous prediction before Pour. If you ask, mark the prediction as prompted. Save the specific cases below for a separate pass after free play.
3. When the barn and Otter leave space, does the player carry both, change a partner or try something else? What happens next?
4. After Pip suggests Otter and the magpie fit together, does the player test his idea, notice the spill and try another trip?
5. Was the spare example used before or after the magpie question?
6. Does the player revise or replay voluntarily? If they cycle through pairs, offer the bar on a separate run and record that as prompted. If they leave, let them.
7. Next morning, does the greeting register? What happens if they revisit a pair that now leaves room or spills?
8. At supper, what does the player predict about the oven before moving anything? Do they transfer tray puffs, use **Fill plates** or try another approach?
9. Note earlier exposure to **What if?**, Help, a demonstration or **Fill plates** before the oven question. Mark unknown exposure as unknown.
10. Do they find Story and Map without help? Where do they leave?

**Automated checks** for the build slice, on synthetic farms only:

- **Unit** (`test/world-jug-checks.mjs`, new):
  - §5.1 and §5.2 tables as independent expected values: counts 2/2/6, `alone`, `split`, `fitsFrame`, and that every `shopB` pair is `over`.
  - `height([1,5])` returns `null`, and that order is dropped.
  - `add` and `mode`: `[]` → `idle`. One site → `alone`. `add(['barn'], 'barn')` returns the same array. `add(['barn'], 'shopA')` → `pair`. A third `add` returns the same array, and so does a taken bar slot.
  - `readTrip` with `siteIds` = the five sites:
    - `{site:'barn'}` → `{site:'barn', morning:false}`;
    - `{site:'barn', morning:true}` → `morning: true`;
    - `{site:'barn', morning:false}` → `morning: false`;
    - `undefined` for `{site:'barn', morning:'yes'}`, `morning: 1`, `morning: null`, `{site:'well'}`, `null`, `'barn'` and `[]`.
  - The pure demonstration deep-equal check.
- **Unit** (in `test/world-counter-checks.mjs`):
  - Every §6.4 row as an independent expected value, including the 4×3 rows.
  - `offers` is non-null for `{3,2}` and `{4,3}` and null for `{2,2}` and `{2,3}`.
  - `fillFromTray` terminates and returns the same state for `[3,3,1]` (bites 3), and `bake` returns the same state at the tray cap.
  - `supper-core.mjs` exports unchanged.
  - **Conservation:** exercise all legal distributions with two guests and a tray totalling 6 or 7, and three guests and a tray totalling 12 or 13. For each trial compare every single, double, return, pass and quick fill with independent count arithmetic. Require unchanged total, bounded dishes, and no mutation. Reject partial doubles, self-passes, missing sources, invalid indices and full destinations without changing object identity. Include the tray cap for a return as well as for baking. Check that only a successful bake adds one.
- **Farm** (`test/world-farm-checks.mjs`):
  - Load farms with no `trip`, a valid `trip`, a `trip` without `morning` (reads `morning: false`), and a damaged `trip` (`morning: 'yes'`, unknown site). All open, and the damaged ones read absent.
  - `applyRound` keeps `trip` across unrelated saves and replaces it on a new choice.
  - Switching farm A (with trip) to farm B (without) leaves `round.trip` undefined.
  - `makeCopy` then `previewCopy` round-trips the field, and `formatProgressPreview` describes a trip-only farm rather than reporting “No progress in this town.”.
  - `readableProgress` is unchanged.
  - `visitNeedsCopy()` is true on a temporary farm whose only change is `round.trip`.
- **Browser, Chromium — jug** (`test/world-cauldron-browser.py`, `test/world-valley-browser.py`):
  - One full journey from Entry A: idle state (Pour, Carry and another trip disabled), stack, a duplicate tap, drag and keyboard press each refused, barn + baker accepted, Pour, revise, bar, Carry. Then choose a neighbour, Story exit and back, **Mend the barn** returning to the request, and Map exit.
  - For a two-strip pair, no total, gap or spill text appears in the status region, Hear text or labels before Pour (the player-requested alone probe is exempt).
  - **Presenter demonstration preservation:** build a stack and bar and Pour, record the rendered state and status, then Show me → Back. Everything is identical and focus is on **Show me**.
  - **Magpie route:** magpie alone → **We need another trip** → **Another trip** → choose the magpie → Sleep until morning → reopen. The magpie greets first (“Still three of four!”) on the morning board.
  - Sleep through dusk, reopen, check the greeting and board, then toggle Yesterday's orders and Today's orders. Close and reopen, and the morning board is still shown.
  - **Re-choosing:** on the morning board, carry and choose a different neighbour. Reopen: Day-1 board, no greeting. On an owned farm, reload before sleeping: still Day-1 board, no greeting, and the saved `trip` has `morning: false`. Sleep, reopen: the new neighbour greets first.
  - Entry B from the Farm stop: × returns focus to **Pip's jug**, and **Mend the barn** is absent or opens the barn request (§4.1).
  - Temporary farm: choosing a neighbour makes the Library door offer a backup copy. No reload promise.
  - **Offline reload** in `test/world-valley-browser.py` (service workers allowed): go offline, reload, open the jug, sleep, reopen, morning board.
  - No bar or hint appears after ten rapid undos.
- **Browser, Chromium — supper** (`test/world-counter-browser.py`, motion enabled unless noted):
  - **Offer lifecycle:** serve 3×2 and **Ember needs a plate** appears. Edit a plate and it disappears. Serve 2×2 and 2×3: no offer.
  - **3×2 no-oven trace:** fresh strip → two seats, “3 puffs each”, choices in the order **We have enough**, **Light the oven** → **We have enough** → tray → plate 1, tray → plate 2 (each tray transfer omits `from` and plays an added-puff animation per `supper-scene.mjs:538,607`, with no console error) → Ring `served`, no spare. Then pass plate 1 → 2 (pass animation) → `uneven`. Then Practice → Back: strip, oven state and choice order unchanged. Then **Leave it**: three plates of two and the served reply restored, and `round.supper` unchanged.
  - **3×2 oven trace** (separate fresh strip): **Light the oven** → “One more, just in case”, tray 3 → **Fill plates** → 3, 3, tray 1, and the page stays responsive → Ring `served` plus “A spare for Ember!” → tray → plate 1 → Ring `over`.
  - **One-shot oven:** select a tool, refuse a move, try Help and return. The question remains. Make a successful move, then check it stays dismissed across Practice. Repeat with a bell and with **Fill plates** as the first action. Rapid oven activation can add only one puff.
  - **Reversal and reset:** take one back from a served guest, verify the tray gains one, try the refused double, then restore the guest by single scoop. Repeat by dragging a guest puff to the tray and tapping it back. Cancel a drag and check counts. Open Practice with a source selected, then Back and check source, tool, feedback, counts and focus. Leave after baking, start again and verify the original total. Next, close, reopen and switch farms without a stale offer, drag or oven flag.
  - **4×3 → 3×4 trace:** three seats, “4 puffs each”, **Fill plates** label, choices in the order **Light the oven**, **We have enough**, and the same order after Practice → Back. Three tray moves (tap, drag, keyboard), then `served`. A fresh strip with **Fill plates** gives `served`. Repeat the twelve- and thirteen-puff traces in §6.4 with a double, fill, share or return. Check totals on every move and that both correction routes work.
  - **What if?** and **Last table** are hidden throughout the strip.
  - `round.supper` and farm writes are unchanged by every strip action.
- **Browser, Chromium — regressions:**
  - Welcome supper in `test/world-first-page-browser.py`: serve all six, enter and leave the optional puzzle at table 2, skip at 5. Confirm the offer is absent elsewhere, the original bell stays disabled, a late click cannot advance progress, and **Next table**, resume, cream whiskers and **Fill all plates** still work. No puzzle action increments `story.tables` or changes the saved supper.
  - Keyboard-only run, reduced motion, mute.
  - 320, 390 and 820 px samples.
  - `node scripts/build-world-offline.mjs --check` passes, with the four new paths in `runtimePaths`.

Chromium checks don't qualify a physical iPad, Safari, audible speech or VoiceOver, and no check proves learning.

## 13. Live playtest decisions · December 17

Use Pip’s leak and the Farm stop. Return from the Farm via Map. Offer Ember’s optional puzzle at both matching welcome tables and in free play (§6). Keep the optional neighbour question, the farm’s single trip field and the existing sleep transition (§9). Observe whether this choice interrupts play. The owner authorized playtesting on the regular game site after independent build review. Keep household evidence private.

Out of scope: any change to potions, `SITES`, the cauldron jug, the story layer, ending or celebration rules. Also out: new art, timers, scores and stored attempts.
