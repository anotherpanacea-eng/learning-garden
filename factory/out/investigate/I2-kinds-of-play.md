# I2 · What can Willowbank play on the next visit?

LG-92 · [Investigation order](../../orders/willowbank-next/INVESTIGATE-I2-kinds.json) · Game `0d4dd95342c194edfc8cd839ae55b701eb3e8625` · Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`

**Try Bramble’s border first.** A tune the player can already keep could become a sign they can mend tomorrow. Dot’s tally comes next. The third idea, a silent beat before the show, needs more offline work. All three use existing farm facts. These are recommendations for owner selection. No builds, coverage changes or retirements follow from this investigation.

## Eleven kinds checked against play

The October [survey](../../../docs/new-game-kinds.md) links each numbered proposal and its companion text. Followed all eleven pairs from [the inventory](../../packs.json). The survey’s opening status predates several working Library slices. Paths below start at `dist/`. Checked the routes and bindings in `app.mjs`, the [Library door](../../../dist/world/library-door.mjs), and the [world](../../../dist/world/index.html) through `world/cauldron.mjs` and `world/valley.mjs`. The door needs a connection. A Library activity alone cannot supply an offline world visit.

| Kind | Playable evidence at the pin | Where the rest belongs and why |
| --- | --- | --- |
| 115 · Rhythm Studio | Fill and echo a four-beat bar at `#studio/rhythm` (`rhythm-content.mjs`, `rhythm-core.mjs`). | Borrow a count-in for the Loft. Keep systematic practice in the Library. Eighth notes and overlapping parts exceed this bar model. |
| 116 · Field Guide Almanac | Log weather, build tallies and make sky notes (`weather-tally-ui.mjs`, `sky-notes-ui.mjs`). Dot’s `world/garden-book.mjs` uses supplied sparrow counts. | Borrow tallying for Dot. Preserve the Library’s distinction between practice and personal records. Defer the full garden identification key. |
| 117 · River Market | Place cargo and walk directions in Spanish at `#mercado` (`river-market-ui.mjs`, `river-market-content.mjs`). | Keep this as a language destination. The proposed recipe, weather and postcard need Spanish review against the panel resolution in 117. A coin counter cannot stand in for comprehension. |
| 121 · Games Table | Take seeds, close shutters to a dice total and remove ribbons from a row (`seed-pile-content.mjs`, `shutters-content.mjs`, `ribbon-rows-content.mjs`). | Keep the opponents and replay in the Library. Bramble can invite a later strategy comparison. Defer Seed Holes and Hex, which need different boards. |
| 122 · Lost and Found | Sort reports from guesses and test arrangements against clues at `#post/lost-and-found` (`lost-found-content.mjs`, `lost-found-core.mjs`). | Leave the first case in the Library. Check later mysteries for ambiguity before adding any. Its finite checker cannot decide how to interpret a historical object. |
| 123 · Clockwork Mill | Wind Bobbin towards Bear at a farm shop (`world/clockwork.mjs`, `world/clockwork-core.mjs`). | Use the actual shop window for [I1](I1-five-strands-synthesis.md) C1-E1. The toy counts gaps. It has no editable program, learned rule or loop. Defer Trundle’s designer. |
| 124 · Bank Builder | Mark two levels at the marsh (`world/reed-core.mjs`) or compare invented trays in `rain-paths-content.mjs`. | Keep the tray experiment in the Library. Defer bank construction until the flood and erosion model has a science review. Neither action predicts a flood. |
| 125 · Sign Painter | Compose a repeated ribbon tune at the gate (`world/counter.mjs`). Market Signs teaches prefixes and dictionary use (`market-signs-content.mjs`). | Try a border commission at the gate. Painted shapes, mirror work and pigment versus light remain proposals. A word exercise cannot replace visual design. |
| 126 · Shape Bench | Repeat a strip at the gate (`world/ribbon-core.mjs`) or move a lamp to project a shadow (`world/shadow-core.mjs`). | Defer the puzzle bench. Neither toy tests two-dimensional fit, folding cube nets or covering floors. Start with paper pieces if desired. |
| 127 · Four Beds | Turn seasonal pages in `world/garden-book.mjs` or compare supplied seedlings under two light conditions in `plant-study-content.mjs`. | Keep the study in the Library. Defer crop rotation. A calendar and seedling pictures cannot model soil over years. |
| 128 · Out and About | Field Kit already invites a real jug comparison and supports responses (`field-kit-content.mjs`, `field-kit-core.mjs`). | Keep 128 as optional off-screen invitations. Its return question records no completion. Review each card for safety before use. A response in Field Kit would be a different contract. |

## Three experiments in order

Use the [lesson brief](../../lesson-brief.md) and [five tests](../../../docs/specs/666-learning-in-the-world.md). These are Act II side visits. Keep every original action, exit and story route available without the extra activity. Close returns focus to the opener and discards the exercise. The existing host alone updates the farm. No Library work crosses over. Use labelled buttons with tap and keyboard, static pictures with text equivalents and optional sound. Use local text and drawn marks. For each later build, compare original and variant in both orders, sleep and reopen offline on the same farm, then check an older farm without the fact, temporary play and a second farm. Offer a sample when nothing was saved. Require no correct answer for a return.

### 1 · A sign you can hear

1. **Need.** At Bramble’s gate (`ribbon`), the magpie has pinched a tile from a show sign. Bramble knows the tune but needs help laying its border.
2. **Handle.** Use **Tie ribbons → My tune** to compose and keep a tune. Red, red, blue twice makes six spaces. Point to the shortest repeating part and preview its copies. A pair of reds looks promising until the third space.
3. **Show.** On a separate blue, gold strip, slide a two-space frame along both copies. Label each shape and play the notes on request. Restore the player’s frame untouched.
4. **Different use.** Return to the gate to repair a silent sign. Match each ribbon to a printed shape and stamp the missing tile. A writer can swap the shape key and gap position.
5. **Lasts.** Bramble hangs the border from the farm’s current `ribbons` and asks for a repair. Changing the tune changes the next sign. Never overwrite the tune from the sign.

**Proof.** Reuse `repeatPart` in `world/ribbon-core.mjs`. Add only a frame preview and a missing-tile overlay. Check AAB twice and AAA twice, whose smallest unit is A. Keep free composition independent of the puzzle. M5 `mt_WXW0hjNhph` has no hard prerequisite. Model one tile per sound first. Review labels for colour-independent play. No symmetry or optical claim.

### 2 · Dot counts the visits

1. **Need.** At the Farm (`farm`), Dot wants to know how often she actually saw an empty rail before planning duck lookouts.
2. **Handle.** In **Garden book**, move one token per observed check to Empty or Birds. Spring mornings have one empty check, five with birds and one lost note. A missing note is tempting to count as zero.
3. **Show.** On a separate strip Dot files a drawn zero, sets a torn note aside and leaves an unplanned slot blank. Keep the player’s tokens in place.
4. **Different use.** In **Story Loft → Audience** at Willowbank (`cafe`), tally checks with ducks to plan when to seat them. Six ducks seen together still give one check. A writer can change the week and animal.
5. **Lasts.** Keep **Offer my plan** available once the farm has its first Keeper’s Page. Dot brings `story.garden` to the Loft and asks which visits the tally missed. Local Loft changes leave the book alone.

**Proof.** Use `sighting` in `world/garden-core.mjs` and the two-day week in `world/loft.mjs`. Add a tally strip keyed to observed cells. Verify morning duck checks yield one empty and one lost, while teatime yields two occupied. Review sample labels and the unit of count. M6 `mt_u5HkSxZECM` has no hard prerequisite. Demonstrate one mark per check. Leave independent data collection and graph vocabulary to later teaching.

### 3 · The magpie’s quiet beat

1. **Need.** In **Story Loft → Stage** at Willowbank, Dot wants four beats of warning before Pip enters.
2. **Handle.** Lay a half note, a quarter note and a quarter rest above four lamps. Removing the rest leaves a gap. Silence can still occupy time.
3. **Show.** On a separate row Mira lights two spaces for one long note, then two single notes. Step through still frames or hear the example. Leave the cue order and bar alone.
4. **Different use.** On a return, arrange a pause for the magpie’s bow with four one-beat tiles. A writer can move the rest and change the performer’s reaction.
5. **Lasts.** The normal show offer keeps `story.show`. The returning bird needs a new cue. Remember the show only, never claim the player’s bar survived.

**Proof.** Reuse the four-beat arithmetic of `rhythmFacts` in `rhythm-core.mjs`. Add a local count-in before the unchanged performance. Test both bow orders and skip. Review music timing. The world offline list lacks the Library rhythm dependencies. Isolate only the duration rules for both callers and measure added bytes before choosing this experiment. Leave Library keeps and attempts untouched. Music is an extension. The M3 candidate `mt_k2WE0-22-4` concerns fractions of discrete sets and requires `mt_cFltwUQi-d`. A bar alone teaches neither. Start with a visible steady pulse.

## Evidence and decision

Checked IDs and direct hard edges in `curriculum/marble/{topics,dependencies}.json` against the [strand plan](../../../docs/six-act-strands.md). Ran the pinned rules headlessly for AAB and AAA, the spring morning observations, four occupied beats with a rest versus three without it, and Bobbin stopping short versus catching Bear. These checks establish the starting actions. The proposed visits still need play tests.

**Owner choice.** Which, if any, should go to a slice spec first? Choose the border for a visible personal return, the tally for a second use of a familiar record, or the count-in for performance. Keep I1’s later strategy game separate from the pattern repair.
