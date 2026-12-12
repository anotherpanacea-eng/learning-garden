# 610 · The valley on an engine: a fuller walkable world (sketch)

Proposed 2026-12-11 by Claude; the owner answered all eight decisions the same day (section 13). Base inspected: `main` at `e012e06`, with the open world PRs [535](https://github.com/anotherpanacea-eng/learning-garden/pull/535) (prototype, `dist/world/`), [536](https://github.com/anotherpanacea-eng/learning-garden/pull/536) (playtest bot), [537](https://github.com/anotherpanacea-eng/learning-garden/pull/537) (art-pass kit) and [533](https://github.com/anotherpanacea-eng/learning-garden/pull/533) (LG-78 toys) read at their heads. **A sketch spec: direction, structure and build order.** Each stage below gets its own short build spec (or a section appended here) before Codex writes code for it. Nothing in this file changes the running game.

**Commission.** The owner, 2026-12-11: rebuild the walkable world on a good engine, and spec a fuller world that brings in the Learning Garden work so far, at sketch level, for the owner to build with Codex.

**Fleet.** Custody issue [fleet-coordination#1829](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1829). Proposed card LG-89 tracks the world prototype; this spec is its next step if the owner admits it.

## 1. Why this, and what "fuller" means

The six-act game is well made and children do not come back to it on their own. The review answer behind the [play-first plan](../roadmap.md#play-first-plan--2026-11-09--current) put it as a missing unit of play: somebody asks, you make it with your hands, you take it there, and they react. The walkable prototype (PR 535) is the first thing in this repo built around that round, and it came from an explorer's own handwritten pitch: a girl moves from the city to a farmhouse, finds she has powers, dragons knock the town down, she picks a school of magic, gathers ingredients for a saving spell, rebuilds the town (boat, buildings, colours, businesses), and a coven teaches her to fly a broom. The pitch asks for a world to explore.

A fuller world means four things:

1. **A real engine** so the world can grow past one hand-rolled canvas file: tile maps, sprite sheets, cameras, scenes, sound, loading by region.
2. **More places** that hold the curriculum the repo already has, reached by walking, boat and broom.
3. **A few deep toys** (cauldron, workbench, kitchen counter, then sign shop and post office) that are played round after round, fed by content packs. They replace the one-visit bench as the thing a child meets.
4. **The story in the world.** The Keeper of the Ways (spec 120) and the six acts (spec 49) become chapters of the valley, told by the people who live there, with the explorer's pitch as the opening.

What it keeps from the current game: the cast and voice, the honest record kept apart from play, the privacy stance, open destinations, optional help, and the existing benches (moved behind a grown-up door, and mined for packs).

## 2. Engine choice: Phaser 4, Tiled maps, no build step

**Recommendation: [Phaser 4](https://phaser.io/download/stable)** (stable since 4.0 "Caladan", 4.1 "Salusa" in April 2026, 4.2.x current), vendored as one ES module file under `dist/world/vendor/`, with maps drawn in **Tiled** and saved as JSON.

Reasons:

- **Runs where the children play.** WebGL 2D in iPad Safari, with a canvas fallback. Touch, multi-touch and Web Audio are built in. A 2D tile game at 60 fps is well inside what an iPad does.
- **Fits the repo.** The site is static ES modules in `dist/` with no bundler. Phaser ships an ESM build that can be imported directly, so the world needs no build step and still deploys with the same `wrangler deploy --assets ./dist`. The pure game logic stays in plain `*-core.mjs` files, testable in Node like today.
- **Has what the world needs out of the box.** Tiled map loading with layers and object layers, texture atlases and sprite-sheet animation, cameras that follow and clamp, scenes for each place and toy, tweens for the "town reacts" moments, a loader with progress, and an audio manager with sprites.
- **Codex can work in it.** Everything is text: JS scenes, Tiled JSON, atlas JSON. Phaser is one of the most documented web game libraries, so a coding model writes it well.
- **Offline is ordinary.** A service worker precaches the world's files. Nothing calls the network after load.

Considered and set aside:

| Option | Why not now |
| --- | --- |
| Stay hand-rolled | Fine for one screen. The fuller world needs tile layers, atlases, cameras and per-region loading that Phaser already has. |
| Godot 4 web export | Strong editor, but the export is a large WebAssembly download, starts slowly, and Godot's own forums report iPad and iPhone Safari crashes and WebGL context loss. Scenes are text files, though less pleasant for a coding model than plain JS. Judged too heavy for the iPad again. |
| PixiJS | A renderer only. We would hand-build scenes, tile maps, input and audio. |
| Excalibur, Kaplay | Pleasant, smaller communities and thinner tile-map tooling. |
| 3D (Three.js, Babylon) | Art-bound: every building and character becomes a model. Revisit only if the 2D world earns it. |

**Pinning.** Vendor one exact Phaser 4 release and record its version and licence (MIT) in `NOTICE`. Upgrade only in its own PR.

## 3. Rules the world keeps

Settled, unchanged:

- Offline, single device, no accounts, no analytics, no network after load, no multiplayer or online content.
- No age placement. Challenge is described by task shape. No act completion certifies a level (spec 49 §3).
- The hero is an invented girl, called "the hero" in code and docs; her name is chosen at home on the device and kept only in the local save. No real child's face, voice, drawing or name goes into a hosted generation tool.
- Own look. The pitch named a commercial farm-and-magic game as a reference for the *kind* of game. Never name it, copy its names, art, layout or palette.
- Saved work follows AGENTS.md: read what can be read, drop what can't, never rewrite saved results on load, store codes and map them to text in the UI.

Arguable since the stickiness pivot, and this spec's position:

- **No scores, streaks, timers, medals or log-in gifts.** Kept. The world's reward is that it keeps what you made: the bridge you cut stands where you put it, the shop you named has your sign, the potion colour is your school's.
- **Characters notice what you did.** Adopted. The town is hungry, delighted, cross and grateful, and reacts to exactly what was made. The record stays agnostic: a reaction is fiction, never a claim about what the child knows.
- **Fail funny.** Adopted from the prototype. A wrong amount makes a frog hop out of the pot or a cart drop into the brook, within a second, and the materials come back.

## 4. The world

One valley, read left to right as the brook flows. Each place is a Phaser scene loaded on entry, with its own Tiled map. Distances are short: any two neighbouring places are under a minute's walk.

| Place | What is there | Toys and requests it holds |
| --- | --- | --- |
| **The farm** (the hero's house at the top of the hollow) | Farmhouse, kitchen, garden beds, cauldron in the yard, a shed | Cauldron; garden beds (Living Garden, seed and plant work); kitchen counter (early rounds) |
| **The meadow and north woods** | Ingredients to gather, creatures, a weather post | Gathering for recipes; field notebook searches; weather tally; life stages and pollen |
| **Willowbank square** | Bakery (pages dry on the windowsill), café, post office (Dot), library with the Travelers' Archive and later the Gazette, workshop, empty plots for new businesses | Kitchen counter (café); post office; sign shop; workbench; the town's request board |
| **The brook and the mill** | Footbridge, mill and flood boards, flood post, ferry deck | Workbench (planks, boards, bridges); Rain Paths and water models; measuring flow |
| **Bramble's ribbon gate** | Bramble and her magpie, ribbon posts, a path up to the coven's tower | Bramble's puzzles (patterns, equal groups, rules that survive a counterexample); broom lessons |
| **The lake and the island** | Dock, boat, island, a dragon egg | Boat trips; the dragons' story; later, the marsh |
| **The low fields and the old marsh** | Orchard, the drained Sponge | Act IV's question (Wall, Sponge, Some of Each), with real costs on the map |
| **Upstream: Vadoalto** (by boat, later broom) | Nuria's flood post, a market | Spanish letters and the River Market |
| **Downstream: Les Saules** (by boat, later broom) | Léon's town, rooms to visit | French letters, rooms and questions |
| **The library's Paris door** | The 1910 flood archive | Paris stories and the Travelers' Archive, reached through the library |

**Every place is open from the first day** (open destinations, as in AGENTS.md and spec 120 §11). Chapters change what happens in a place (its scenes, who is there, what they ask), never whether a child can go there. Before the boat is mended, a ferry raft on a rope crosses to the island and the river towns; mending the boat and learning the broom add faster and more fun ways to travel, and close nothing. A place whose chapter has not begun is quiet but playable: its toys, gathering and any bench behind it work as usual.

### Where Mending Hollow and Willowbank meet

The prototype's town is called Mending Hollow with placeholder neighbours. The six-act story's town is Willowbank, with Pip, Dot, Bramble, Ember, the miller, the baker, the librarian, the orchard keeper and Hollis's parcel. The owner chose **one valley** on 2026-12-11: the hero's farm sits in the hollow above Willowbank, and the prototype's neighbours are replaced by the established cast. The explorer's pitch becomes Act I's opening.

To make the pitch's dragons and spec 120's storm one event (owner, 2026-12-11):

- The dragons used to roost in the Sponge, the marsh the town drained for orchards long ago (spec 120 §2). The storm flooded their last dry roost on the island, and they stampeded through the town in the night. That is why the town is knocked down.
- The dragons are frightened, never villains. Ember, the café's pocket-dragon, is one of their small cousins and helps calm them.
- Act IV's Sponge plan now also gives the dragons a home, which is a real benefit on the board beside its real cost to the orchard families. The Wall keeps the orchard and leaves the dragons on the island. Bramble still argues for the Wall, and her points are still fair. No plan is handed down as right.
- The egg on the island hatches in Act VI, after the long rain, whatever plan was kept.

This keeps spec 49's rule that the town is never broken a second time: the dragon night is the one opening disaster.

## 5. The core loop

Four verbs at three time scales, built inside out (hands first, then rounds, then the day).

1. **Hands (1 to 5 seconds).** Touch something and it moves, sounds and changes: drag an acorn into the pot, pour from the jug, saw a plank, scoop berries, press a letter block. Quantities are real.
2. **Round (30 seconds to 2 minutes).** **Ask:** someone wants something (a neighbour, a letter, the request board, a dragon). **Make:** you make it in a toy with your hands. **Deliver:** you walk it there. **React:** they react to exactly what you made, and what you made stays in the town.
3. **Day (10 to 15 minutes, once).** Morning in the town, with yesterday's work still standing. A handful of requests across two or three toys. Place what you made. Evening: lamps come on and a short story strip plays (a page dries, someone new arrives, a shadow crosses the lake). The town sleeps and the session ends. Missing a day loses nothing.

A slower beat (seasons, festivals, the six acts, pages of the parcel) runs on top, as spec 120 §6 already describes.

**Requests come from people, not menus.** A request is a character standing somewhere with a speech bubble and a picture of what they want, plus a read-aloud button. The scroll button beside the action button repeats the current request. The request board in the square lists open requests as pictures for a child who wants to choose.

**Choice.** A child can always walk away from a request, play a toy freely, repaint a building, or fly. Jane's idea that the learner picks what comes next is studied here (section 11): on some mornings two neighbours ask at once and the child picks.

## 6. The deep toys

Each toy is one Phaser scene with a pure `*-core.mjs` beside it that generates rounds from a content pack and judges what was made. The first three come from things that have already been tried in this repo.

| Toy | Hands | First curriculum it carries | Comes from |
| --- | --- | --- | --- |
| **Cauldron** (farm yard) | Drag ingredients in by count, fill a marked jug to a line and pour, stir | Counting, unit and equivalent fractions of a jug, capacity | The prototype's brewing (PR 535) |
| **Workbench** (workshop, later the mill) | Measure with a rule, saw to a mark, fit planks, test with a cart | Length, measuring, comparing, adding lengths, later area and angles | LG-78 plank bridge (PR 533); Measuring Desk, Hinge, Lift Yard |
| **Kitchen counter** (café, farm kitchen) | Scoop by ones and by a scoop of n, plate up, ring the bell; pay and give change | Counting, equal groups, multiplication and division, money, recipes and ratio | LG-78 scoop café and dragon plates; the café's order generator; Measuring Kitchen, Whole Batches, Coin Counter |
| **Sign shop** (a business the hero can open) | Press letter blocks into a sign, hear each sound, read the sign aloud | Blending, segmenting to spell, word lists, later prefixes and suffixes | The pitch's "choose businesses"; Word Room Sounds, Letterpress, Message Spelling, Long Word Workshop, Pattern Stall |
| **Post office** (Dot) | Open, read and sort letters; write short replies by picking and arranging words | Reading for meaning, letter writing, Spanish and French letters | Post Office, Two Letters, Parcel Labels, French Questions, River Market |

Later candidates, each only if a child asks for it: the garden beds as a toy, the Loft stage (shadow theatre, rehearsal), Bell Studio as the music school's instrument, a map table (coordinates, routes), the broom course (angles and directions, never timed).

**Misconceptions become pratfalls.** Each toy's pack lists characteristic wrong answers and gives each its own comic consequence in place of a paragraph of feedback. Example for the cauldron, from the capacity and fraction research studied in section 11: filling to a taller line on a narrower jug ("taller means more") overflows the pot; reading the bottom number as the count ("¼ means 4") makes four bubbles and a sulky frog. Help stays one tap away and shows a worked example on request.

**Content packs.** A pack is a JSON file per toy: rounds or generators, who asks, what they want, the pratfall for each wrong-answer family, and its spec 49 teaching encounter (§5: teaching, contrast, supported practice, new use, return). Packs keep spec, independent review and receipt, as the play-first plan says. A toy's first pack reuses the pure logic of existing cores where it fits (the café generator, Living Garden's renewable searches, the measuring and spelling cores).

## 7. Story in the world

The six acts become chapters of the valley. Each chapter changes the map, the people and the requests. Spec 49 keeps ownership of each act's teaching purpose and spec 120 of its plot; this table only says where each lands in the world.

| Act | In the world | The pitch's beats |
| --- | --- | --- |
| I. After the Storm | Arrive at the farm; the dragon night; first powers; the cauldron; choose a school of magic; mend the first buildings; Pip and Dot find the parcel; the welcome-back supper. | City to farmhouse, powers, dragons, school, saving spell, rebuild |
| II. A Town of Our Own | Choose the empty plots' businesses, colours and signs; Ember's birthday at the café; Bramble's ribbons; the first show; Dot stays. | Choosing buildings, colours and businesses |
| III. Beyond Willow Bridge | Mend the boat; letters with Nuria; trips to Vadoalto and Les Saules; the coven arrives and broom lessons begin. | Boat; coven and broom flying |
| IV. The Town Has Two Stories | The old map; the low fields and the marsh; the dragons' roost; the meeting with three plans. The guide's change of mind (spec 366) happens here. | (new) |
| V. A Question of Your Own | The explorer's own investigation at the field notebook, library or flood post, with a place in the town to show it. | (new) |
| VI. The Opening of the Ways | The long rain; warnings passed by broom and boat; the plan holds; Hollis comes home; the egg hatches; a new apprentice arrives. | (new) |

The already written scripts (spec 120's companion and `docs/content/120-story/`, Acts I to VI including 607 to 609 in review) are the source for scenes. They are re-staged as in-world moments (a character walks up, a short exchange, the evening strip), and their wording is kept where it fits. The story's length per act is unchanged; what changes is that each beat is something that happens in a place.

**The guide becomes a familiar.** Mira, Rowan or Ari (dist/companions.mjs) walks beside the hero as a small familiar, comments on what just happened, can be asked for help, and keeps spec 366's arc in Act IV.

**Schools of magic** (music, fire, earth, air, water, visions, invisibility). The choice changes how spells look and sound everywhere. It opens no door and closes none. Each school also offers one optional side errand that leans on a strand: music with Bell Studio and rhythm, fire in the kitchen, earth in the garden, air with the weather post and broom, water with Rain Paths and the mill, visions with predictions in science, invisibility with Bramble's riddles. A child can change school later at the coven.

**Films.** The Motion films (take 2 default) are found objects in the world: the Story Loft screen, a magic lantern in the library. Never a cutscene before first play.

## 8. One player per farm

The world is a one-player game (owner, 2026-12-11). Each explorer keeps a separate farm and save, chosen from a picture on the title screen (never an age), and plays alone. Records are private per explorer, and nothing compares them. Nothing passes between farms inside the game: trading between explorers happens some other way, away from the device (LG-85's in-game trading is declined).

## 9. Save and data

- **Store:** IndexedDB through a tiny wrapper, one record per explorer, plus a small settings record. `localStorage` holds only a pointer to the current explorer.
- **Shape (sketch):** `{version, explorer: {picture, heroName?}, school, day, season, act, places: {id: {state, colour, business, sign}}, made: [{kind, where, data}], requests: {open, done}, story: {...spec 120 state codes}, bag: {...}, settings}`. All text is stored as codes, except the hero's name, which the household types on the device.
- **Migration:** on first run, read `lg-world-prototype-v1` with the prototype's `readSave` rules and carry over what it holds (mended buildings, colours, businesses, school, bag). Leave the old key in place.
- **The learning record is separate.** Support, familiarity and independent attempts (AGENTS.md) are written to their own store per explorer and shown only on the grown-up side. The town never reads them.
- **Keeping saves on an iPad.** Safari can clear site storage after a stretch without use. The world asks for persistent storage, runs best added to the Home Screen (which also gives full screen and an icon), and the grown-up menu offers **Save a copy to Files** and **Load a copy** as a JSON file.
- **Content changes never lock a child out:** a saved request whose pack entry has gone is shown as finished and dropped from the open list.

## 10. iPad controls and the play budget

- Keep the prototype's controls: joystick bottom left, a contextual action button bottom right with the scroll button beside it, tap to walk, tap a thing to walk there and use it, arrow keys on a keyboard.
- Toys use drag, pour and press gestures, each with an accessible button path for VoiceOver and switch users.
- Landscape first; portrait shows the same world with a taller camera.
- Touch targets at least 44 points, nothing under the controls' corners, no select elements on a child's screen.
- Every toy and the day loop meet the [play budget](../roadmap.md#play-budget): something moves within 5 seconds, at most 12 words before the first touch, every action makes a sound, a wrong move shows a consequence within 1 second, a round ends within 2 minutes.
- Performance: 60 fps target on the household iPad; atlases at most 2048 px square; load each place's art on entry and release the last place's.

## 11. What this builds on

**Jane** (`LESSONS.md` refreshed at `a5c5a7384cbb6decff698eb0b386067444a33dde`, 2026-12-11). Studied, not incorporated: teach first with one worked example, then guided practice, then independent rounds; a stuck learner gets a nudge before the answer; the learner picks what comes next from a small offered set. The world keeps the order (a toy's first round of a new idea is shown, then supported, then free) and the choice (two neighbours ask at once). It does not adopt points, bosses, medals, mastery labels, locks or remote storage. No Jane code or prose is copied.

**Marble** (pinned files in `curriculum/marble/` at `96a7933754af672e1bfdbf7ecb05c325860c6e0d`; `teaching-research.json` refreshed at upstream `d0e68328407b5c60a45f1e40bc0ef3a4e601284e`). Candidate topics, not coverage claims:

| Toy | Candidate topics (pinned ids) | Hard prerequisites in the pinned graph | What the toy must teach inline or support |
| --- | --- | --- | --- |
| Cauldron | Unit fractions `mt_k2WE0-22-4`; Equivalent fractions `mt_FbDKeLfBCo`; Comparing Capacity `mt_zkFbMLpu3U`; Capacity and volume `mt_4lp_b5Pzik` | Fractions of amounts `mt_cFltwUQi-d`; Understanding fractions `mt_MyGblah2yY`; Fraction Notation `mt_vKcxX6iNOA`; Measurable Attributes of Objects `mt_NtJYlJdUe9` | Show the jug filling to a line before any symbol; read ½, ⅓, ¼ aloud and as lines; start with one jug marking before mixed markings |
| Kitchen counter | Coin Values `mt_cPZwlUk8Nd`; plus the equal-groups topics already mapped for Equal Groups and the café | Reading and writing numbers to 20 `mt_fR0UtsSREU` | Numerals on coins are read aloud; counting by ones is always available beside the scoop |
| Sign shop | Blending Sounds to Read Words `mt__KHQttMde3`; Decoding unfamiliar words `mt_14OR-MhGJ9` | Single Letter Sounds `mt_F978c32kDr`; Onsets & Rimes `mt_PvU3eoikev`; Reading High-Frequency Words by Sight `mt_YKkCM63fSC` | Every letter block plays its sound (adult-recorded per brief 55); signs start with short regular words |
| Map table (later) | First Quadrant Coordinates `mt_jBQS-CicNn` | none listed | |

Source issues to keep visible: one pinned "Understanding fractions" (`mt_IHipFGTFEY`) lists unlike-denominator addition and fraction line plots as hard prerequisites, which looks inverted; it is not used here. Upstream's current topic ids no longer include the pinned fraction ids, so research for those topics was read under upstream's renamed topics (equivalent fractions on a number line, equivalent fractions, comparing capacity). Its common misconceptions (height means more liquid, different-looking fractions can't be the same amount, adding the same to top and bottom keeps a fraction equal) informed the pratfall idea in section 6, paraphrased. Each toy's build spec redoes this crosswalk for its own pack.

**Six-act strand families** ([six-act-strands](../six-act-strands.md)), as candidates the toys could carry. They are authoring families, not coverage claims; each toy's build spec picks its cells and gaps.

| Toy or place | Candidate families |
| --- | --- |
| Cauldron | M3 (fractions; M3-I equal shares, same whole, unit fractions), M5 (capacity; M5-I), M1 (counting ingredients), S5 (matter and materials, mixing) |
| Workbench | M5 (length, measuring, later area and angles), M1 (adding lengths), S1 and S6 (testing, forces, engineered things) |
| Kitchen counter | M1, M2 (equal groups and both division meanings; M2-I), M3 (recipes and ratio, later), L1 (coins, customers; L1-I) |
| Sign shop | E1 (blending and segmenting; E1-I), E2 (word meanings, prefixes and suffixes), visual art and design extension (spec 125's Sign Painter) |
| Post office | E3 (reading for meaning), E4 (composition, letters), E5 (reading aloud), Spanish and French extensions |
| Meadow, woods, garden | S2, S3 (living things, habitats), S7 (weather tally), M6 (records and tallies) |
| Brook, mill, low fields | S7 (water, weather, hazards), S1 (models and fair tests), M6 (data), H1 (the archive and the old map), L3 (the town meeting) |
| Bramble's gate | M4 (patterns and rules), M2, M7 (reasoning, counterexamples) |
| Map table, broom (later) | Cartography extension, M5 (position and turns) |

**Spec 49 and spec 120.** Reconciled in section 7: act order, chapter lists, teaching purposes and the single-disaster rule are kept. The owner accepted two changes on 2026-12-11: the dragons as part of the opening disaster, and the dragons' roost as a stake in Act IV's plans. Spec 120 is amended when those stages are specified. Spec 120's single-player, separate-towns rule is kept (owner, 2026-12-11).

**This repo.** The world prototype (535), playtest bot (536), art kit (537), LG-78 toys (533), play budget check (PR 530), play receipt and decision rules (PR 529), companions (spec 366), Motion film notes (`docs/motion-film-integration.md`), phonics audio plan (brief 55 amendment), language review method (spec 117).

## 12. Build order for Codex

Each stage is one PR (or a short stack), with independent review and the usual landing. A stage starts with a short build spec section. **Household play follows a playable build.** Neither a week of home play nor two unsolicited requests is required to start the next stage. Record ordinary play privately once there is a playable candidate, and use it to decide what to refine. See the [ten-hour build plan](../plans/2026-12-12-world-build.md).

| Stage | What | Done when |
| --- | --- | --- |
| **0. Shell** | Replace the prototype in `dist/world/` with vendored Phaser 4 (the prototype stays in git history and its save key is migrated); boot and preload scenes; the prototype's map redrawn in Tiled at 48 px tiles with code-drawn placeholder tiles; hero walking with joystick and tap; camera follow; service worker precache; IndexedDB save with migration from the prototype key; grown-up menu (start over, save a copy, load a copy). | The prototype's walk test passes on the new shell; works offline after one load; `test/world-checks.mjs` logic suite runs against the new core. |
| **1. Port the slice** | Gather, cauldron toy, choose a school, mend with colours and businesses, boat, coven, broom, egg, as in PR 535, now as Phaser scenes with the same rules and placeholder art, except that the island is reachable from the start by the ferry raft (section 4). Every action has a sound. | Parity with the prototype; play budget check passes; the playtest bot (536) drives it by touch. |
| **2. First art pass** | The owner generates, from the PR 537 kit: style tile, hero, ground tiles, trees, the five ruins and their mended versions, farmhouse, cauldron. Keyed, packed into atlases by a small script, wired one drawing at a time. | Placeholder art replaced for those items; atlases within budget; a screenshot set in the media folder. |
| **3. The day** | Morning and evening, the request board, neighbours who ask, deliveries that stay placed, the evening strip, sleep. Add to Home Screen manifest and icon. | A whole day runs in 10 to 15 minutes; yesterday's work is visible next morning. |
| **4. Workbench and kitchen counter** | Two more toys with first packs (planks and bridges at the brook; the café counter with scoops, plates and coins). What they make is placed in the town. | Each toy meets the play budget; each pack has its review and receipt. |
| **5. Willowbank and Act I to II** | The established cast placed in the square; the parcel and pages on the bakery windowsill; Act I's supper; Act II's businesses, Ember's birthday, ribbons, the first show. The familiar walks with the hero. | Act I and II beats play in the world from the existing scripts. |
| **6. Sign shop and post office** | Letter blocks with recorded sounds; shop signs that stay on the buildings; letters to read and answer. | Phonics audio in place for the first letter set; signs persist. |
| **7. Beyond the bridge** | The lake, Vadoalto and Les Saules as places; Spanish and French letters and markets; broom travel between places. | Language content passes the spec 117 panel review. |
| **8. Replace the old site** | The site's root opens the world. The current Home moves to a library route behind a grown-up door in the world's library, and every bench runs there as it does today. Same origin, same storage keys, so no saved bench data moves or changes. Old links to bench routes still work. This stage can come earlier, once the Library, offline and save checks pass and the owner approves the cutover. | The root opens the world offline; every current bench is reachable from the library door; existing saves load unchanged. |
| **9. Acts III to VI** | The remaining chapters as world events: the old map and the meeting, the explorer's question, the long rain, Hollis, the egg, the apprentice. | Each act's beats play in the world; spec 49 purposes kept. |

Throughout: pure logic in `dist/world/*-core.mjs` with Node checks; browser suites through the touch bot; `node scripts/run-checks.mjs` before landing runtime changes.

## 13. Owner decisions

Answered by the owner on 2026-12-11.

1. **The world is the survivor.** It is Phase 2's "build around the survivor" of the play-first plan, with the cauldron, workbench and counter as its toys. The owner later removed the pre-build household-play gate; see section 12.
2. **One valley.** Mending Hollow merges into Willowbank with the established cast (section 4).
3. **Dragons and the storm.** The dragon night is part of the storm, and the dragons' roost is a stake in Act IV's plans (section 4). Spec 120's opening and Act IV board gain these in their own amendments when those stages are specified.
4. **Engine.** Phaser 4 with Tiled (section 2).
5. **The world replaces the old site.** It becomes what the site opens to. Stage 0 builds it in place of the prototype at `dist/world/`; Stage 8 makes it the site's front door (section 12).
6. **The old front door moves behind the library door** (LG-87). The current Home and every bench stay reachable from there for the parent-led slot.
7. **One player.** No trading between farms inside the game; it happens some other way (section 8).
8. **The hero's name is chosen** at home on the device, stored only in the local save, and never sent anywhere. Code, specs and tests call her "the hero".

## 14. Left open on purpose

- The full map layout and each place's size. Stage 0 starts from the prototype's map and grows it.
- Exact pack contents, round counts and generators. Each toy's build spec owns them.
- Music and ambience. Every action has a sound from Stage 1; music comes later through the household's ElevenLabs or Lyria route, with the owner listening to every take.
- The look of the seven schools' spells beyond colour and sound.
- Whether the broom gets its own toy.
- How the evening strip is drawn (generated panels, or in-engine scenes).

## 15. Art and audio pipeline

- **Images.** Claude writes prompts and a style block (PR 537's kit is the start); the owner runs them in Gemini's or Codex's image model; results are keyed (magenta), trimmed, sized at 2x and filed in the media folder before anything is committed. A pack script builds atlases and Tiled tilesets from the keyed files. The same rules as PR 537: one thing per image, three-quarter top-down view, light from the top left, no real children, no named games.
- **Sprites.** Characters as short sprite strips (idle, walk four ways, one react); start with idle and one walk direction mirrored, add more only where a child notices.
- **Voice.** Narration and read-aloud by an ElevenLabs stock voice; isolated sounds and blends recorded by the owner (brief 55); Spanish and French reviewed by the spec 117 panel with a transcribe-back check.
- **Sound effects.** A small library of short effects, one per action, played through Phaser's audio manager; all local files.

## 16. Review

This sketch needs an independent spec review (Codex) before Stage 0's build spec. Ask: "@codex review and fix".
