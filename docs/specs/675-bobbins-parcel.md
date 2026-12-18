# 675 · Bobbin’s parcel

Fleet custody [#2004](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2004) (draft) · [#2021](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2021) (revision) · I1 encounter C1-E1 from the [five-strands synthesis](../../factory/out/investigate/I1-five-strands-synthesis.md) · Draft slice spec by Claude Opus, revised after independent 6-pass audit (`e369ed77`), for independent Codex review. Game `e369ed77` (`dist/` unchanged since `e7fa3c53`), Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Spec only: no build, save or content change in this PR.

## 1. The scene

At the farm (`farm`), open any shop site that is not mid-decision (repaired or not; unrepaired shops default to `toys` per `dist/world/clockwork.mjs:282-283`) and choose **Wind up the mouse**. This is Bobbin’s box from [642](642-the-clockwork-window.md): a brass mouse on a six-stop rail, a teddy called Bear, and a key that winds one step per click.

A parcel for Bear sits on the shop floor, and the shopkeeper’s hands are full. (When both `story.page` and `story.market` are set — a callback to the weekly market idea shared in Act II from [spec 120](120-keeper-of-the-ways.md) and [633](633-the-orchard-stall.md) — the shopkeeper may note that the market cart dropped it off; otherwise the framing stays neutral so Act II chronology never leaks into Act I.) Bobbin can carry it. But this time the key is not enough: the parcel is not on Bobbin’s back, and sometimes Bear starts behind him. The shopkeeper hands over a little stack of picture cards. “Lay the cards. Bobbin does exactly what they say.” (Nine words, inside [610](610-world-on-an-engine.md) §10’s twelve.)

The player lays a short row of cards, presses **Go** and watches Bobbin follow them, one card at a time, including the silly bits. After the first run in card mode, the shopkeeper adds the contrast line once per visit: “Bobbin is clockwork with no computer inside — he only follows the cards in order.” Then the player finds the card that went wrong and changes it.

Nothing waits on this. The wind-up toy stays exactly as it is, the market chapter does not need it, and the player can close the box at any moment.

## 2. Observed at the pin

- **The box opens at the farm.** `dist/world/cauldron.mjs:631` attaches the toy and `:638` shows the invitation at any shop site that is not mid-decision (repaired or unrepaired; `clockwork.mjs:282-283` defaults an unrepaired shop to `toys`). [I4](../../factory/out/investigate/I4-recurring-carriers-synthesis.md) moved C1-E1 from `cafe` to `farm` for this reason. The dialog is `#clockwork` in `dist/world/index.html:1431-1456`.
- **The rule is one number.** `trip(at, bear, wind)` in `dist/world/clockwork-core.mjs` takes a start, Bear’s stop and a wind count on stops 0 to 5, and returns `{direction, distance, limit, end, result}` with `result` one of `sleep`, `short`, `past` or `catch`. It reuses `crossing` from `mill-core.mjs`. On a fresh round Bobbin faces Bear and always carries the parcel (`clockwork.mjs:117` flips `direction` after a `past` overshoot). There is no player-controlled turning, no lifting, no giving and no sequence.
- **The host keeps the toy stateless.** `attachClockwork({playSound, stopNotes, stopHearing})` in `dist/world/clockwork.mjs` receives no farm and runs at `cauldron.mjs:631`, **before** `const farms` is declared at `cauldron.mjs:1172` in the same function. Closing the box drops everything, and every open calls `begin(0)` (`clockwork.mjs:265`). Spec 642 item 6 (`642:22`) forbids a farm write for the wind-up toy.
- **The existing dialog already has Show me and rail dragging.** `#clockwork-help` (`index.html:1435`) sits in the dialog heading before the canvas (with `#clockwork-sound` and the Close button `×`) and toggles the wind example as “Show me” / “Back to Bobbin” (`clockwork.mjs:81-84`, `:151-175`). `track` (`clockwork.mjs:197-222`) binds pointer dragging to wind the key. `clockwork-stage.mjs:203-216` labels only relative wound steps from Bobbin (never zero-based stop numbers), and `paintStage` (`:279-292`) always draws the parcel on Bobbin’s back or lifting to Bear.
- **The pack is local.** `dist/world/content/window.json` holds five rounds, the two-step sample, per-business deliveries and three mishap lines (including `"sleep": "Bobbin snoozes. Try turning the key!"`). It is prefetched on attachment (`clockwork.mjs:27`), awaited on open with a retry fallback (`:257`), and already cached offline (`scripts/build-world-offline.mjs:43`).
- **Story is a small object.** `readStory` in `dist/world/first-page-core.mjs` keeps known booleans and a few codes (`parcel`, `tables`, `page`, `show`, `celebrated`, `birthday`, `market`, `garden`, `reading`, `asked`) and drops anything else. Note that `story.parcel` already exists and belongs to the storm opening; this slice must not reuse that key. Also note `applyRound` in `dist/world/farm-data.mjs:54` merges `{...previous.story, ...round.story}` so deleting a key from `round.story` does not erase it from a saved farm, and `farms.changed()` is a no-op on temporary farms (`dist/world/farm-panel.mjs:381`).
- **Existing Library versions for `mt__p5n8z5soJ`.** `curriculum/topic-coverage.csv` already lists three scoped Library practices for Step-by-Step Instructions `mt__p5n8z5soJ`:
  1. “Fly a garden delivery” (`#post`, `dist/post-office-core.mjs`, `dist/learning-invitations.mjs:9`): a message plan built from tapped clause cards (`appendPostClause`) with a heavier save.
  2. Picture-ticket step ordering (`#post/instructions`, `#loft/instructions`, `dist/instruction-core.mjs` & `dist/instruction-ui.mjs`): supplied picture tickets with Earlier / Later / Remove controls and a step-through runner.
  3. Repeated deliveries (`#workshop/repeats`).
  All three live behind the Library door with separate saves and hosts; they are studied here rather than reused, so the world’s own toy gains an offline, in-world card sequence without adding a room.

So the card row is a **new action** on an existing toy. The smallest missing piece is a pure rule that runs a row of four card kinds on the existing rail.

## 3. The extension (planned)

One optional mode inside the existing box. It adds no room, no shop and no chapter.

1. **Mode switch.** The box always opens in today’s wind mode, unchanged (`clockwork.mjs:265`). A pair of buttons directly below the canvas/status strip (inside the controls area, leaving the heading DOM untouched) reads **Wind the key** and **Lay the cards**. Choosing a mode keeps the other mode’s current trip or row in memory until the box closes. While in card mode, pointer dragging on `#clockwork-track` (`clockwork.mjs:197-222`) is disabled so touching the rail never winds the key.
2. **Four cards.** Forward (one stop the way Bobbin faces), Turn round, Pick up, Give. Each card is a native button with a pictogram and a word. Activating one adds it to the end of the row. The row holds up to eight cards. At eight, the four card buttons are disabled with a visible reason (“The row is full”).
3. **Editing the row.** Each card in the row is a button. Activating it selects it. A selected card offers **Move earlier**, **Move later** and **Take out**. **Clear** empties the row immediately (no confirmation needed for at most eight cards). No drag is required. A later build may add dragging as a second way, never the only way.
4. **Go.** Every run starts from the round’s starting picture: Bobbin’s stop and facing, the parcel’s stop or Bobbin’s back, and Bear’s stop. Bobbin plays the row card by card, about half a second per card. The current card lights up. Bobbin keeps going after a mishap, because he follows the cards, not the goal.
5. **What can happen.** These come from the rule (§4), not from a script:
   - Forward at the end of the rail: *bump*. Bobbin bonks the end post and stays.
   - Pick up where there is no parcel: *grab air*. Pick up while carrying: *already full*. Pick up at Bear’s stop after delivery: *grab air* (Bear keeps the parcel).
   - Give with the parcel where Bear is not: *put down*. The parcel sits on that stop, and a later Pick up there can lift it again.
   - Give with nothing carried: *empty paws*. Bobbin holds out empty paws.
   - Give with the parcel at Bear’s stop: *delivered*. Bear catches the parcel and today’s delivery flourish plays (`window.json` `deliveries` by business).
   - An empty row: Bobbin snoozes, with a card-mode line in `window.json` (`"Bobbin snoozes. Lay a card to wake him."`), not wind mode’s `"Try turning the key!"`.
6. **After a run.** The row stays as the player left it. After the first card-mode run of a visit, the shopkeeper adds the contrast line once (“Bobbin is clockwork with no computer inside — he only follows the cards in order.”). If the parcel was not delivered, the status line names the final settled state using relative steps like wind mode (`clockwork.mjs:61-65`), never zero-based stop numbers (“Bobbin stopped with the parcel, 3 steps past Bear.” / “Bobbin holds empty paws, 2 steps from the parcel.”). It never names a missing or wrong card. The player edits and runs again.
7. **Another parcel.** After any run, **Another parcel** moves to the next of three fixed rounds and wraps around. The row is kept, so the player can see what the same cards do in a new picture. **Clear** is still there.
8. **Show me** reuses the existing heading button `#clockwork-help` (`index.html:1435`), making it mode-aware: in wind mode it runs today’s wind sample unchanged; in card mode it opens the shopkeeper’s two-card strip (§5) and toggles its label to **Back to my cards**. The player’s row and round stay untouched.
9. **Pin it in the window.** Enabled after any completed non-empty run (1 to 8 cards, delivered or not) for the row just run; editing the row or clearing it to 0 cards disables Pin until the player presses **Go** again. See §6 for saved vs temporary farms.

### Player action and program computation

| The player does | The program does |
| --- | --- |
| Chooses which cards, in what order, and how many (0 to 8) | Nothing until Go. It never adds, removes, reorders or suggests a card |
| Presses Go | Runs `runCards(round, row)` once, from the round’s start, and gets the whole trace before animating |
| Watches, or steps through with motion off | Animates the trace step by step and lights the card being run. It does not stop early at the first mishap |
| Reads the result | Reports the final settled state in relative-step words (and per-card text only when stepping by hand). It never says which card was wrong, never scores and never counts runs |
| Edits and runs again, asks for Show me, switches parcel, pins or leaves | Keeps the row in memory until the box closes. Writes to a saved farm only on Pin (§6) |

## 4. The rule (planned, renderer-free)

`runCards(round, row)` in `dist/world/clockwork-core.mjs`, next to `trip`. Pure, no DOM. Content stays in `window.json`.

- **Input.** `round = {start, facing, parcel, bear}`, where `start` and `bear` are integers `0..5` with `start !== bear`, `facing` is `1` (right) or `-1` (left), and `parcel` is either `"carried"` or an integer `0..5` with `parcel !== bear`. `row` is an array of `0` to `8` codes from `forward`, `turn`, `pickup`, `give`. Anything else (invalid stop, `start === bear`, `parcel === bear`, unknown card code, >8 cards) returns `null`.
- **Output.** `{steps, result}`. Each step is `{card, at, facing, carrying, parcel, event}` after that card, where `parcel` is a stop `0..5`, `"carried"`, or `"bear"` (once delivered). `event` is one of `move`, `bump`, `turn`, `lift`, `grab-air`, `full`, `put-down`, `empty-paws`, `delivered`. `result` is `delivered` (if any step produced `delivered`), `sleep` (empty row), or `waiting`.
- **After delivery** the remaining cards still run (Bobbin walks on empty-pawed, `parcel` remains `"bear"`, `carrying` remains `false`, a later `pickup` at Bear’s stop produces `grab-air`, and `result` remains `"delivered"`).

The three rounds and the demonstration live in `window.json` under a new `cards` key, beside today’s `rounds`. Today’s keys do not change.

| Round | Start | Parcel | Bear | One row that delivers |
| --- | --- | --- | --- | --- |
| A | stop 0, facing right | on stop 1 | stop 3 | forward, pick up, forward, forward, give |
| B | stop 4, facing right | carried | stop 2 | turn, forward, forward, give |
| C | stop 1, facing right | on stop 2 | stop 0 | forward, pick up, turn, forward, forward, give |
| Show me | stop 0, facing right | carried | stop 1 | forward, give |

Traces a test should reproduce (expected values worked by hand from the rule above, not from code):

| Round and row | Steps | Result |
| --- | --- | --- |
| A · forward, forward, forward, give | move 1, move 2, move 3, empty-paws at 3. Parcel still on 1 | `waiting` |
| A · forward, pick up, forward, forward, forward, give | move 1, lift, move 2, move 3, move 4, put-down at 4 | `waiting`, parcel on 4 |
| A · forward, pick up, forward, forward, give | move 1, lift, move 2, move 3, delivered (`parcel: "bear"`) | `delivered` |
| B · forward, forward, give | move 5, bump at 5, put-down at 5 | `waiting`, parcel on 5 |
| B · turn, forward, forward, give | turn, move 3, move 2, delivered (`parcel: "bear"`) | `delivered` |
| C · pick up, forward, turn, forward, forward, give | grab-air at 1, move 2, turn, move 1, move 0, empty-paws at 0 | `waiting`, parcel on 2 |
| any · (empty) | none | `sleep` |
| A · forward, pick up, pick up | move 1, lift, full | `waiting`, carried |
| B · give, turn, forward, forward | put-down at 4, turn, move 3, move 2 | `waiting`, parcel on 4 |
| B · turn, forward, forward, give, pickup, forward | turn, move 3, move 2, delivered (`parcel: "bear"`), grab-air at 2 (`parcel: "bear"`), move 1 (`parcel: "bear"`) | `delivered` |

Row 9 teaches order most plainly: the same four cards that deliver the parcel in round B, in a different order, leave it on the floor where Bobbin started. Row 10 locks in post-delivery behaviour.

**Changeable without editing the rule:** rounds, starting picture, Bear’s stop, the parcel’s place, mishap lines, the per-business flourish, the demonstration. **Fixed by the rule:** six stops, four card kinds, at most eight cards, valid non-overlapping Bear placement, every card runs, a run always starts from the round’s picture.

## 5. Demonstration

Activating `#clockwork-help` (**Show me**) in card mode replaces the rail picture with the shopkeeper’s strip, on its own round (“Show me” row in §4). The player’s round and row are hidden, not changed.

1. The shopkeeper lays **give, forward** and runs it. Bobbin puts the parcel down where he stands, then walks to Bear with empty paws. “Oops. I gave it before he got there.”
2. **Next** swaps the two cards and runs **forward, give**. Bear catches the parcel. “Same cards. Different order.”
3. **Back to my cards** (the toggled `#clockwork-help` button) returns to the player’s row at either step, keeping focus on `#clockwork-help`. The exit is visible at both steps. No timer: each step waits for Next.

This shows a wrong order, then a right one, on a case different from all three rounds. It leaves the player’s attempt untouched, as [666](666-learning-in-the-world.md) §2 test 3 requires. A test compares the player’s row and round before and after Show me and expects no change.

## 6. Host and save boundary

**Recommended: one small story field, written only on Pin (non-empty rows).**

- `story.cards`: an array of 1 to 8 codes from `forward`, `turn`, `pickup`, `give`.
- **Whole-field lenient read.** Because a card row is an ordered program, filtering out an unknown code or truncating past 8 would silently rewrite the saved program into a different one (violating the repository rule against mutating saved results on load). Therefore `readStory` accepts `story.cards` only when it is an array of 1 to 8 known codes; otherwise it drops the whole `cards` field and leaves the rest of the farm open. It is never checked against today’s rounds, never required, and never compared with a delivery.
- **Pin is offered for any completed non-empty run (1–8 cards)**, delivered or not, matching §3.9 (unrun or edited-since-last-run rows keep Pin disabled until **Go** runs). [666](666-learning-in-the-world.md) §2 says a consequence records that the player made or offered something, never that it was right. A funny row pinned in the window is as welcome as a working one.
- **Replace only — no “Take it down” button.** Pinning again overwrites `round.story.cards` cleanly through `applyRound`’s `{...previous.story, ...round.story}` merge (`dist/world/farm-data.mjs:54`). Dropping “Take it down” removes a control, a branch and a silent save-resurrection bug (since deleting `round.story.cards` cannot erase `previous.story.cards` under `applyRound`). If a later owner decision wants unpinning, it must write an explicit clearing value such as `cards: []` (which `readStory` drops) rather than `delete`.
- **Temporary farms.** Because `farms.changed()` is a no-op without an owner (`dist/world/farm-panel.mjs:381`), Pin on a temporary farm keeps the strip in memory for the current visit only and never promises persistence across reloads (matching `loft.mjs:247`: e.g. “Pinned in the window for this visit!” rather than promising it will wait on the next open).
- **Not an Act II offer.** `offers` and `canCelebrate` in `dist/world/loft-core.mjs` do not read `cards`. The ending never waits on it.
- **Host change & TDZ safety.** `attachClockwork` gains the current `round`, a lazy save callback `() => farms.changed()`, and `isTemporary: () => farms.temporary` from `cauldron.mjs`, used only by Pin. **Do not pass `farms.changed` directly at `cauldron.mjs:631`** — `const farms` is not declared until `cauldron.mjs:1172` in the same function, so eager evaluation throws a `ReferenceError` on load. Wind mode never touches any of these. This is the one place the slice crosses spec 642 item 6 (`642:22`, “no farm write”), and it applies to card mode only.
- **Portability.** Farm export and restore already carry `story` through `readStory` (`dist/world/farm-data.mjs:67` and `:107`). A check exports a farm with a pinned row and restores it on another device profile.

**Fallback if review prefers no new field:** pin nothing. Test 5 then becomes “later”, and the reaction uses both existing `story.page` and `story.market` flags only for a market-callback opening line (“Another market parcel for Bear!”). The encounter still meets tests 1 to 3 on its own.

**What the window shows.** With a pinned row, the shop invitation’s little canvas shows a strip of card pictograms beneath the shop sign. Opening the box still enters wind mode unchanged (§3.1); when the player switches to **Lay the cards** on a fresh open with a pinned row, the pinned row is pre-loaded onto **round A** with the line “Your cards are still pinned up. Try them on a new parcel?” The player can run it, change it or clear it. Changing it does not change the pin until the player pins again.

## 7. Presentation, access and offline

- **Keyboard.** Preserve today’s dialog heading DOM (`index.html:1432-1438`) untouched so wind mode never changes. Tab order in card mode: heading actions (**Show me**, **Mute**, **Close** `×`), then the mode switch, the four cards, the row (each card a button), the selected card’s three controls (**Move earlier**, **Move later**, **Take out**), **Clear**, **Go**, **Another parcel**, **Pin it in the window**. Escape and Close return focus to the shop invitation as today. A held key does not repeat Go, add cards in bulk or race a run (today’s `e.repeat` guard extends to card mode).
- **Screen readers.** The row is a labelled list (“Your cards: 1 forward, 2 pick up …”). To avoid flooding the existing `aria-atomic="true"` live region (`index.html:1441`) at ~0.5 s intervals during animated playback, animated runs announce “Bobbin sets off.” on Go and the final settled state in relative steps when finished; per-card announcements fire during manual **Next card** stepping. Status text never exposes zero-based stop numbers.
- **Stage drawing scope (canvas code, no new PNGs).** `clockwork-stage.mjs` currently draws the parcel only on Bobbin’s back or lifting to Bear (`:279-292`). Card mode adds four code-drawn stage details: parcel resting on a rail stop, empty-pawed Bobbin, pick-up/give paw beat, and end-post bump.
- **Touch.** Every control at least 44 CSS pixels, as 642 §5. Check a 320 px wide phone and a short landscape screen; the row may wrap to two lines of four.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, each step jumps to its settled pose. A **Next card** control steps through the trace by hand (announcing each card’s outcome), and **Show all** jumps to the end. The written trace is the same as with motion.
- **Silent.** Each card event has a sound (a click, a bonk, a rustle, today’s fanfare) and a visible change. Mute uses the existing world switch. Nothing needs sound or speech to be understood.
- **Offline.** No new image or font. Card pictograms and the new stage poses are drawn in code inside `clockwork-stage.mjs`. The rule extends `clockwork-core.mjs` and the content extends `window.json`, both already cached. Regenerate the offline worker after the build (`node scripts/build-world-offline.mjs`) and check an offline reopen with and without a pinned row.
- **Leaving.** Closing the box, changing farm or reloading drops the row and round, as today (`clockwork.mjs:267-274`). Only a pinned row survives, and only on the saved farm where it was pinned.

## 8. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: a parcel for Bear sits on the shop floor and the shopkeeper's hands are full
2 handle: lay forward, turn round, pick up and give cards in a row, reorder or take them out, then run Bobbin
3 demonstration: the shopkeeper runs give-forward (parcel left behind) then forward-give (delivered) on a separate strip. The player's row and round stay as they were
4 different use: existing, the Library's delivery and picture-ticket activities (#post, #post/instructions, #workshop/repeats). Later, slice: Léon's bell boat route read as cards (626), its own spec
5 lasts: mark story.cards (a pinned non-empty row, any 1-8 cards) | reaction on the next open the shop window shows the strip and card mode offers the pinned row on round A
```

Test 4 stays partial until a reviewer plays a linked return. The Library activities (`#post` tapped clauses, `#post/instructions` picture tickets, `#workshop/repeats`) are different places and representations, but they live behind the Library door rather than in the world. The bell-boat route needs its own spec.

Candidates, checked against the pinned `curriculum/marble/dependencies.json`. Classes follow the kickoff: **complete chain** (every hard ancestor supported here or by named earlier play), **missing earlier ancestor** (a gap two or more edges back), **missing immediate prerequisite** (a direct hard edge with no support).

| Candidate | Strand family | Direct hard prerequisites | All hard ancestors | Class | Status here |
| --- | --- | --- | --- | --- | --- |
| Step-by-Step Instructions `mt__p5n8z5soJ` | C1-I | Computers in Everyday Life `mt_XbGfVhfiUz` | the same one | **Missing immediate prerequisite** (partly touched) | Primary candidate. The row is a short ordered instruction list, order changes the outcome, and Bobbin cannot guess what was meant. |
| Computers in Everyday Life `mt_XbGfVhfiUz` | C1-I | none | none | Root (complete chain, trivially) | **Touched by contrast only.** After the first run, the shopkeeper notes that Bobbin is clockwork with no computer inside, yet follows the cards in order (§1, §3.6). Identifying computers inside everyday objects is not taught here. |
| Smart Versus Not-Smart Devices `mt_WRRv1ABECC` | C1-I | Computers in Everyday Life `mt_XbGfVhfiUz` | the same one | Missing immediate prerequisite | **Not claimed.** Bobbin never senses Bear; a put-down at the wrong stop shows that. A sorting beat is deferred (§10). |

Neither claimed topic has soft prerequisites at the pin. No candidate reaches outside C1. (C1-I is an Act I strand family placed here as a candidate because Bobbin’s box opens on any shop visit from Act I onward.) The only gap is the one immediate edge from `mt__p5n8z5soJ` to `mt_XbGfVhfiUz`. Section 10 asks how to close it before build (per spec 49 §8, line 133).

**Spec 49 §5 encounter.** The teaching is the first card row Bobbin follows exactly. The contrast is the same cards in a different order (§5 and trace 9 in §4). Supported practice is the player’s own row with Show me on hand. The new use is the next parcel, with Bear behind Bobbin or the parcel on the floor, and later the Library activities and the bell boat. The return is the pinned row on the next open. Placement: farm shop (`farm`, available from Act I onward; market-callback flavour line optional when both `story.page` and `story.market` are set).

## 9. Checks (planned, synthetic farms only)

1. **Rule.** Run every row of the §4 trace table (including post-delivery trailing cards) in `test/world-clockwork-checks.mjs` (or a new `test/world-clockwork-cards-checks.mjs` beside it). Add invalid-input cases (a ninth card, an unknown code, stop 6, `start === bear`, `parcel === bear`) expecting `null`. `trip` keeps its current results.
2. **Wind mode unchanged & rail drag disabled in card mode.** Today’s clockwork browser journey passes unchanged before and after the build. Switching modes and back keeps a wound key and the card row; dragging `#clockwork-track` in card mode does not change `wind`.
3. **Two saved farms + temporary farm.** Farm A pins a non-delivering row after running it; farm B pins nothing. Reload offline. A opens in wind mode unchanged, shows the pinned strip on the shop canvas, and pre-loads the pinned row on round A when switching to card mode; B shows neither. Re-pinning replaces A’s row cleanly. Neither farm’s other story fields, offers or `canCelebrate` change. Export A and restore it under a new name, and the pinned row comes back. On a temporary farm, Pin keeps the row for the visit without promising persistence across reload. Verify Pin stays disabled on an empty row, before the first run, and after editing a row until **Go** is pressed again.
4. **Whole-field lenient read.** A saved `story.cards` with an unknown code, an empty array, nine codes, or a non-array loads without error, drops the whole `cards` field without rewriting it into a different program, and opens the rest of the farm cleanly.
5. **Show me.** Snapshot the row and round, open `#clockwork-help` in card mode, leave at step 1 and at step 2, and compare. Focus stays on `#clockwork-help`. Wind-mode `#clockwork-help` remains unchanged.
6. **Access.** Keyboard-only run through all three rounds in DOM tab order; reduced motion with Next card (per-card announcements) vs animated run (start + final relative-step announcement, no stop numbers); muted run; 320 px portrait and short landscape.
7. **Gate.** `git diff --check`, `node scripts/build-learning-atlas.mjs --check`, the world Node checks, the clockwork browser journey and `node scripts/build-world-offline.mjs --check` after regenerating the worker.

## 10. Research, pins and open questions

Refreshed 2026-12-15. Jane [`LESSONS.md` at `58b0436`](https://github.com/kentlangley/Jane/blob/58b0436a1a3ce9564f97bf97a5a795d7c4a99253/LESSONS.md), whose only change since spec 666 adds limited-time Market drops, not adopted. Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged since 2026-11-30.

From Jane, studied only: a worked example of a similar problem when stuck, with the learner’s attempt left in place (§5). From Marble, studied three records, paraphrased:

- **Step-by-Step Instructions.** Have someone carry out explicit steps so order and gaps show, ask for a prediction first, and look for the first unclear or missing step instead of blaming whoever followed it. Its named misconception is that the machine will fill in what you meant. Bobbin is that someone, and the status line blames no one.
- **Computers in Everyday Life.** Recommends a mechanically operated counterexample alongside devices with processors. Bobbin, clockwork with no computer, is that counterexample. The device fact cards it also recommends are not in this slice.
- **Smart Versus Not-Smart Devices.** Frames “smart” as sensing plus a programmed response, and warns against equating automatic response with AI. That is why this slice does not claim it: Bobbin senses nothing.

No upstream prose, code or data is incorporated. **Reused:** the box, rail, `#clockwork-help` heading button, Bear, flourish, mishap voice and `window.json` from 642. **Adapted:** the box gains a second mode, mode-aware Show me, and four code-drawn stage poses. **Studied:** the Library delivery plan (`post-office-core.mjs`), Library picture-ticket instructions (`instruction-core.mjs` / `instruction-ui.mjs`, `#post/instructions`, `#loft/instructions`), `#workshop/repeats`, specs 54, 71, 84 and 123, the [clockwork triage](../../factory/out/topic-triage/clockwork.json) and the [lesson brief](../../factory/lesson-brief.md).

Changed from the I1 draft: the place is `farm`, per I4. The pratfall of turning on the spot forever does not fit a straight rail, so the comic failures are bumping the end post, giving at the wrong stop and empty paws. The lasting mark is offered for any non-empty row, not only a working one. The “smart” sort is deferred.

**Out of scope.** No new room, shop, chapter, Act II offer, saved round index, run count, correctness record, timer, medal, gate or mastery label. No change to wind mode, `trip`, the dialog heading DOM, the market, the Loft or the Library activities.

**Open questions for review and the owner (must resolve Q1 before build per spec 49 §8):**

1. **The missing edge.** Close the `mt_XbGfVhfiUz` → `mt__p5n8z5soJ` gap by (a) adding a short fact-card beat in the shop before the first run (a kettle with a timer, a music box, a traffic light: which follows stored instructions?), (b) pointing to a Library encounter that is built first, or (c) recording a documented exception under spec 49 because the post-first-run contrast line (§1, §3.6) covers the one piece of the prerequisite this slice uses. Recommendation: (c) for this slice, with (a) as the opening of C1-E2.
2. **The pin.** Keep `story.cards` (recommended, replace-only), or the no-save fallback in §6.
3. **Smart sort.** Leave `mt_WRRv1ABECC` to C1-E2’s Guessing Owl, where a sensing machine is in the story. Recommended.

Playtest question: after one failed run, does a player look back along the lit cards for the one that went wrong, or clear the row and start again?
