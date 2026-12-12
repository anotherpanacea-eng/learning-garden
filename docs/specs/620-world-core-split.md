# 620 · The world without its engine: content, rules and presentation

Draft for review, proposed 2026-12-11 by Claude. **Writing only: nothing in this file changes the running game.** Base inspected: `main` at `6f6e0b5` (production world cutover, PRs 559 and 560), with the open world PRs [561](https://github.com/anotherpanacea-eng/learning-garden/pull/561) (art prompts), [562](https://github.com/anotherpanacea-eng/learning-garden/pull/562) (controls and guide, [spec 618](https://github.com/anotherpanacea-eng/learning-garden/blob/3cef9ed7e2f55f086f32e7f0b9e0abf3e1bbc2b9/docs/specs/618-world-controls-and-guide.md)), [563](https://github.com/anotherpanacea-eng/learning-garden/pull/563) (Genie experiment, spec 619) and [557](https://github.com/anotherpanacea-eng/learning-garden/pull/557) (art pack) read at their heads.

**Fleet.** Custody issue [fleet-coordination#1874](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1874).

**Commission.** The owner asked whether most of the world could be built independently of the engine, so that Phaser is the first implementation of the game and the game is not, at heart, a Phaser game. An outside proposal suggested a three-way split (content, rules, presentation), a TypeScript core, Ink or Yarn for dialogue, Tiled or LDtk for maps, declarative cutscenes, and a portable vertical slice built in both Phaser and RPG Paper Maker to compare engines. This spec audits the current code against that idea, checks the proposal's tool claims, and says what to build.

## 1. Answer in short

- **Yes, and most of the split already exists.** The world's rules live in plain modules with Node checks; Phaser is confined to one 250-line file and about forty lines of drawing inside the cauldron UI. What is missing is the content layer: recipes, places, request words, guide words and positions are written inside JavaScript, and a few positions are typed in as pixel numbers instead of read from the map.
- **Continue the split alongside Phaser features, as agreed in section 10.** Four small Codex PRs (section 9) pull content into data files, put a small command-and-event surface on the core, add a headless runner, and add one Ink conversation and one declarative cutscene. That is the portable slice.
- **Prove it twice: headless, then in a second renderer.** The slice first plays to the end in Node with no renderer, which proves the rules and content need no engine. Then step E draws the same slice in Three.js, a renderer with a different look (a tilted 2.5D camera, lit tiles, standing sprites), using the same core, content and art. That proves the presentation can be replaced and shows whether a richer look is within reach. Keeping the ability to leave Phaser is an explicit engineering goal. Ports to whole editors (RPG Paper Maker and others) are still not worth it: they redraw the content in their own tools (section 8).
- **Keep plain ES modules with JSDoc types**, checked by `tsc --checkJs` in the test suite. This gets the proposal's typed core without adding a build step to a site that has none.
- **Ink for dialogue, Tiled for maps.** Yarn Spinner has no official JavaScript runtime; LDtk has no Phaser loader and would mean redrawing a map that works (section 5).
- **Cutscenes are JSON step lists.** A film made elsewhere (Motion, or a Genie recording if spec 619 finds one can be kept) is one `film` step in such a list (section 7).
- **PR 562 should land as it is.** Its rule part (`nextStep`) is already in the core. Two small pieces move later (section 10). Phaser feature work continues alongside the split, following its layer rules (owner, 2026-12-11).

## 2. Audit of `dist/world/` at `6f6e0b5`

| File | Lines | Layer today | Engine ties | What moves |
| --- | --- | --- | --- | --- |
| `walk-core.mjs` | 112 | Rules: Tiled import, foot collision, walking with slide, routes, flight, landing | None. `farmFromTiled` turns Tiled JSON into a plain map model; nothing else reads Tiled | Stays. It becomes the only map importer |
| `cauldron-core.mjs` | 186 (+18 in 562) | Rules: `CauldronRound` (bag, pot, jug, brew, deliver, repaint, broom, egg), pickups, `nextStep` (562) | None | Pickup and reserve positions (pixel numbers) move to map markers |
| `core.mjs` | 280 | Mixed: content tables (schools, ingredients, colours, businesses, sites with request words and recipes), the brew check, `readSave`, and the hand-rolled prototype's map generator and path finder | None | Content tables move to data files. The old map code (`buildMap`, `findPath`, `W`, `H`, `FARMHOUSE` and the other fixed tile spots) is only used by the retired prototype and its checks |
| `farm-data.mjs`, `farm-store.mjs` | 98, 88 | Rules and saving: versioned farm records, copies, legacy preview; IndexedDB passed in | None (the store takes `indexedDB` as an argument) | Stays |
| `walk.mjs` | 254 (+70 in 562) | Presentation: the Phaser scene, hero drawing, thumbstick, tap to walk, camera, guide arrow | All of Phaser | Stays as the Phaser presenter |
| `cauldron.mjs` | 626 (+63 in 562) | Mixed: DOM panels (request, cauldron, paint, library, farm), speech, sounds, the round's orchestration, **and** Phaser drawing (`scene.add.text` markers and labels, `paintSite` graphics) | `scene.add.*` in about forty lines; it also calls `scene.hero`, `scene.flying`, `scene.travelTo`, `scene.setFlying`, `scene.stopWalking` | Split: orchestration to the core's command surface; Phaser drawing to the presenter; words to strings; the hard-coded barn and cauldron positions to map markers |
| `farm-panel.mjs`, `library-door.mjs`, `offline.mjs` | 315, 117, 102 | Presentation in HTML and CSS | None (DOM only) | Stay. DOM panels work over any browser renderer |
| `world.mjs` | 1178 | The retired hand-rolled prototype | None | Not loaded by `index.html` and not in the offline list. Keep it only while `test/world-engine-browser.py` compares against the prototype; that check already reads the prototype from git history, so the file can go |
| `maps/farm.json` | | Content: Tiled 1.11.2 map, `Ground`, `Obstacles`, and a `Markers` point layer with 14 named points | None | Gains markers for the barn, cauldron, pickups and reserves |

**What is already right.** Node checks (`test/world-checks.mjs`, `world-cauldron-checks.mjs`, `world-engine-checks.mjs`, and `world-guide-checks.mjs` in 562) run the rules with no browser. The save is a versioned record of codes. The UI panels are plain HTML, so the hardest presentation work (touch, read-aloud, focus) does not depend on Phaser.

**What is tangled.**

1. **Content in code.** Recipes, request words, guide sentences (`stepWords` in 562), brew reactions and place names are JavaScript literals. A writer or a second presenter cannot use them without importing UI code.
2. **Positions in two places.** The barn (`{x: 264, y: 408}`) and the cauldron (`{x: 360, y: 408}`) are typed into `cauldron.mjs`; 27 pickups and 4 reserves are pixel pairs in `cauldron-core.mjs`. Moving a tree in Tiled can strand an acorn inside it.
3. **No command surface.** `attachCauldron` owns the round, decides what a tap means, changes state, and draws the result in one closure. A different presenter would have to copy that closure.
4. **The core reaches the presenter by name.** The cauldron calls five scene members directly. That is a fine port, but it is unwritten.

## 3. The three layers

**Content** (`dist/world/content/`, data only): maps, places and sites, recipes and ingredients, schools, businesses, colours, words, dialogue, cutscenes and toy packs. Text is keyed by code so read-aloud audio and the spec 117 language panel can key by the same code.

**Rules** (`dist/world/*-core.mjs`): state, commands, checks, saving, routes and walkability on the plain map model. Rules receive content as plain data passed in by a loader (`createWorld(content, progress)`), and import only other `*-core.mjs` files and vendored engine-free libraries (inkjs). They never touch the DOM, `window`, `fetch`, Phaser or Three.js. Randomness and time are passed in. The rules decide; they never draw.

**Presentation** (`walk.mjs`, `cauldron.mjs` and the panels): reads state, sends commands, plays events. It owns pixels, sound, touch, camera, animation and timing.

The dependency points one way: presentation → rules → content. Content is reached through the loader, so a core module never imports a content file or a presenter. A check in `scripts/run-checks.mjs` fails if a `*-core.mjs` file names `document`, `window`, `fetch`, `Phaser` or `THREE`, or imports anything other than a `*-core.mjs` file or an allowed file under `vendor/`. A second check fails if a presenter file imports another presenter's modules (Phaser files from the Three.js presenter or the reverse). The loader (`content-loader.mjs`) is the one module that reads content files; it runs in the browser through `fetch` and in Node through `readFile`, and checks the data before handing it over.

**The command surface.** One object per farm, sketched:

```js
const world = createWorld(content, progress);   // progress from farm-data
world.state                                     // read-only view: bag, places, job, school, broom, egg, step
world.send({type: 'pick', id: 'petal-farm'})    // → {ok, events: [...]}
world.send({type: 'add', item: 'petal'})
world.send({type: 'fill', units: 1}); world.send({type: 'pour'}); world.send({type: 'stir'})
world.send({type: 'deliver', site: 'barn', colour: 2})
world.send({type: 'talk', who: 'barn-neighbour', choice: 1})
```

Events are codes the presenter turns into pictures and words: `{type: 'brewed', ok: false, problem: 'water-more'}`, `{type: 'mended', site: 'barn'}`, `{type: 'cutscene', id: 'barn-mended'}`, `{type: 'line', speaker, key}`. `CauldronRound` becomes the inside of `createWorld`; its methods and checks stay.

**The presenter port.** What the core needs from a presenter is written down as five calls (stop walking, place the hero at a marker, set flying, report the hero's position, report what is in reach). The Phaser scene already has them.

**Language.** The proposal names TypeScript. The site deploys `dist/` as static files with no bundler, and every world module is imported directly by the browser. Plain `.mjs` with JSDoc types, checked by `tsc --checkJs --noEmit` in the test run (TypeScript as a dev tool only), gives typed rules with no build step. Any JavaScript engine (Phaser, PixiJS, Three.js, a web view) can import these modules unchanged. Godot or a native engine could not use them as code either way; they would keep the content files and port the rules.

## 4. Content formats

| Content | Format | Read by |
| --- | --- | --- |
| Maps | Tiled JSON. Every gameplay spot is a named point in `Markers` with a Tiled class (`site`, `pickup`, `reserve`, `npc`, `crossing`) and properties (`item`, `site`). | `farmFromTiled` only |
| Places, sites, recipes, ingredients, schools, businesses, colours | `content/world/*.json` | The content loader, which checks them and passes them to `createWorld` |
| Words | `content/world/strings.en.json`, one key per guide step, reaction, request and label | Presenter; speech and audio key by the same id |
| Dialogue | Ink, compiled to JSON at authoring time and committed | inkjs runtime in the core (section 6) |
| Cutscenes | `content/world/cutscenes/*.json` step lists | Core validates; presenter plays (section 7) |
| Learning activities | Toy packs as in [spec 610 §6](610-world-on-an-engine.md#6-the-deep-toys) | Toy cores |
| Art | The original drawings and the engine-independent art manifest (names, anchor points, frame sizes, animation definitions, colour masks) that the art-pass work for PRs 557 and 561 is defining. That manifest is the source of truth. Phaser atlases and Tiled tilesets are derived output, rebuilt by script, and step E's Three.js textures are derived from the same manifest | Each presenter's own packer |
| Audio and films | Sound effects and read-aloud keyed by line id; MP4 and WebVTT for films | Presenter |

## 5. What the proposal claims, checked

Checked 2026-12-11.

| Claim | What holds | Source |
| --- | --- | --- |
| Phaser loads Tiled JSON with layers, objects and properties | Holds. Phaser 4's own tilemap notes list Tiled JSON, CSV and 2D arrays; no LDtk loader | [phaser 4.2.1 tilemaps notes](https://unpkg.com/phaser@4.2.1/skills/tilemaps/SKILL.md) |
| Tiled is active and portable | Holds. Tiled 1.12 (March 2026, 1.12.2 in May) added list-valued custom properties and in-place property editing. Our importer already reduces Tiled to a plain model, so Tiled-specific fields stop at one function | [Tiled 1.12](https://www.mapeditor.org/2026/03/13/tiled-1-12-released.html), [1.12.2](https://mapeditor.org/2026/05/27/tiled-1-12-2-released.html) |
| LDtk is a more modern alternative | Partly. LDtk 1.5.3 is the current stable release (a 1.5.4 preview exists) and its entity model is pleasant. Phaser needs a third-party importer for it, and GDevelop's LDtk import leaves entities out. No reason to redraw a working Tiled map | [LDtk download](https://ldtk.io/download/), [phaser-ldtk-importer](https://www.npmjs.com/package/phaser-ldtk-importer), [GDevelop tilemap](https://wiki.gdevelop.io/gdevelop5/objects/tilemap/) |
| Ink has a JavaScript runtime suited to the browser | Holds. inkjs is MIT, loads as a plain script, includes a compiler, and its 2.3 line matches inklecate 1.2 | [inkjs](https://github.com/y-lohse/inkjs) |
| Yarn is an equal option | Does not hold for this site. Yarn Spinner's 2026 plan supports Unity, Unreal (in progress) and Godot through C#; no official JavaScript runtime. Community TypeScript runners are at version 0.1 | [Yarn Spinner in 2026](https://yarnspinner.dev/blog/yarn-spinner-in-2026/), [yarn-spinner-runner-ts](https://www.pkgstats.com/pkg:yarn-spinner-runner-ts) |
| A Tiled-to-RPG-Paper-Maker path exists | **Not found.** RPG Paper Maker's pages and its 3.0 changelog mention no Tiled or external map import (only `.obj` and GLTF models). Maps would be redrawn in its editor. Tiled converters that do exist target RPG Maker MZ, a different product | [RPG Paper Maker](https://wano.itch.io/rpg-paper-maker), [3.0 changelog](https://github.com/RPG-Paper-Maker/RPG-Paper-Maker/blob/develop/changelogs/2-0-to-3.0.md), [Tiled plugin for MZ](https://visustella.itch.io/tiledpluginmz) |
| RPG Paper Maker runs in a browser | Holds for export. RPG Paper Maker 3.0 has shipped (Electron editor, Three.js games), and its current docs describe "Deploy for web browser" as a folder with an `index.html`, saying web games also work on phones and tablets. Its itch page lags and is not a reliable version check. Still unestablished: Tiled import, iPad Safari behaviour, and a clean way to carry over our HTML activities and saves | [Deploying your game](https://rpg-paper-maker.com/docs/deploying-your-game/), [3.0 changelog](https://github.com/RPG-Paper-Maker/RPG-Paper-Maker/blob/develop/changelogs/2-0-to-3.0.md) |
| GDevelop imports Tiled and LDtk | Partly. Orthogonal, fixed-size, one-tileset Tiled maps; LDtk without entities or collisions; no mention of custom properties | [GDevelop tilemap](https://wiki.gdevelop.io/gdevelop5/objects/tilemap/) |
| RPG Maker MZ has rich built-in RPG systems | Holds, and they are mostly what this game does not want (battles, menus, levels). Its editor is desktop only | [RPG Maker forum on tablets](https://guild.rpgmakerofficial.com/t/topic/1895?tl=en) |

## 6. Dialogue in Ink

- **Why Ink.** Branching talk written as text, a small MIT runtime that runs in the browser and in Node, and a compiler we can run in the test suite. It fits the "everything is text" rule that lets Codex work on it.
- **No build step at runtime.** `.ink` sources live in `content/world/dialogue/`; the compiled `.ink.json` is committed beside them; a Node check recompiles and fails on a difference. The runtime is vendored as one file under `vendor/` and recorded in `NOTICE`.
- **Our save stays ours.** Ink can save its own story state, and that state breaks when a script is edited. The world never saves Ink state. Each conversation starts fresh, reads world state through Ink variables (for example `barn_mended`, `school`), and reports its outcome as an event the core records as a code. That keeps the AGENTS.md save rules: codes in the save, text mapped in the UI, nothing rewritten on load.
- **Every line has an id.** Each line carries an Ink tag (`#line:barn.hello`). Read-aloud, recorded audio and the spec 117 language panel key by that id.
- **Choices never lock anything.** A branch changes words and, at most, sets a code that changes later words. It never closes a place or a toy (open destinations, AGENTS.md and spec 120 §11).
- **The story scripts stay where they are.** `docs/content/120-story/` remains the source. A scene moves into Ink only when it is staged in the world, with its wording kept where it fits ([spec 610 §7](610-world-on-an-engine.md#7-story-in-the-world)).

## 7. Declarative cutscenes

A cutscene is a JSON list of steps. The core checks it against the content (every speaker, marker, line and film exists); the presenter plays it.

```json
{"id": "barn-mended", "skippable": true, "steps": [
  {"camera": "Barn"},
  {"walk": "barn-neighbour", "to": "BarnDoor"},
  {"line": "barn.thanks", "speaker": "barn-neighbour"},
  {"react": "barn-neighbour", "pose": "cheer"},
  {"wait": 600}
]}
```

Step vocabulary for the slice: `camera`, `walk`, `line`, `react`, `wait`, `sound`, `film`. Rules:

- **Short and skippable.** Under 20 seconds, a skip button always visible, input returns at the end. Never before first play ([spec 610 §7](610-world-on-an-engine.md#7-story-in-the-world)).
- **Lines are read aloud** from the same keys as dialogue, with captions on screen.
- **A cutscene changes no state.** The command that caused it already did. Skipping loses nothing.

**Films as cutscenes.** A `film` step plays a local MP4 with a poster frame and a WebVTT caption file: `{"film": "films/dragon-night.mp4", "captions": "films/dragon-night.en.vtt"}`. The step does not care where the film came from. The Motion films already filed in the media folder fit, through the video adapter Codex was asked to decide in PR 225. **A Genie clip fits the same way, on conditions:**

1. Spec 619's owner-run test records that a scene can be saved as a video file, and that the account's terms allow using that recording in a family game. Live Genie stays out: it is cloud only, which breaks offline play, and its own limits (18+, session length, cost) are recorded in spec 619.
2. The clip shows no real person, child, face or voice, and no named game's look.
3. The file is reviewed frame by frame, trimmed, captioned and filed in the media folder before anything is committed, like every other piece of generated art.
4. It ships as a local file in the offline list, sized for the iPad (aim for under 10 MB per clip).

## 8. The portable slice, and which comparisons are worth doing

**The slice, mapped onto what exists.** One map (`maps/farm.json`); one NPC (the barn neighbour); one branching conversation (her request: "What happened?" tells the dragon night in two lines, "Can I help?" goes straight to the recipe; both end at the same request); one item (the moonpetal); one learning activity (the barn potion: two moonpetals, one acorn, and half a jug of water from a jug marked in halves); one cutscene (`barn-mended`, plus an optional `film` step once a film is chosen).

**Done when:**

1. A Node script plays the slice to the end through `createWorld` alone: walk by route on the map model, pick, brew wrong once, brew right, talk with each branch, deliver, receive the cutscene event. No DOM, no Phaser.
2. The Phaser world plays the same slice with no change to its behaviour, checked by the existing browser suites and the touch bot.
3. Content stays content: no word, recipe or position for the slice appears in a presenter file (a Node check scans for them).
4. A second renderer (step E, Three.js) plays the same slice to the end, driven by the same touch bot, with no copy of a rule or of content.

**Comparisons.**

| Comparison | Worth it? | Why |
| --- | --- | --- |
| Headless runner (done-when 1) | **Yes, first** | Proves the core and content need no engine. Costs about a day and becomes a permanent check |
| Second renderer in Three.js (step E) | **Yes, after A to D** | A headless run proves the rules are free of Phaser; it does not prove the presentation is replaceable, or that a more attractive look is reachable. Three.js renders very differently from Phaser (3D scene, perspective camera, lights), so it is the stronger test. It is a renderer, so camera, input and map drawing are hand-written, and that cost is part of what step E measures |
| RPG Paper Maker 3 compatibility probe | **Later, after the Phaser slice and step E** | Export a small RPG Paper Maker web build and open it on the household iPad in Safari; note frame rate, touch and load time, and whether our HTML activities and saves could be carried over. Do not port the slice first: no Tiled import exists, maps would be redrawn in its editor, and rules would live in its event system and plugins. Browser export itself is documented for 3.0. Like 3D ([spec 610 §2](610-world-on-an-engine.md#2-engine-choice-phaser-4-tiled-maps-no-build-step)), the look is art-bound |
| Godot web export | No | Spec 610 judged it too heavy for iPad Safari; nothing found since changes that |
| RPG Maker MZ | No | Paid desktop editor, built around battles and menus the world avoids |
| GDevelop | No | Its rules live in event sheets; our core would enter as an extension, and its LDtk import drops entities |
| PlayCanvas, Babylon | No | Three.js covers the same question with plain ES modules and no editor; full 3D models stay art-bound (spec 610 §2) |
| PixiJS or plain DOM as the second renderer | No | Too close to Phaser's 2D drawing to tell us much |
| LDtk in place of Tiled | No | Working Tiled map, native Phaser loader, and an importer that already stops Tiled at one function |
| Yarn in place of Ink | No | No official JavaScript runtime |

## 9. Build steps for Codex

Each is one small PR, behaviour-neutral unless it says otherwise, with `node scripts/run-checks.mjs` before landing.

| Step | What | Done when |
| --- | --- | --- |
| **A. Content out of code** | Move schools, ingredients, colours, businesses, sites, recipes and words (including 562's `stepWords` and the brew reactions) to `content/world/`. Add markers for the barn, cauldron, pickups and reserves to `farm.json` and read them through `farmFromTiled`. Delete `world.mjs` and the old map code in `core.mjs`, pointing the prototype comparison at git history as it already does. Add the layer check (section 3) and `tsc --checkJs`. | Existing world checks and browser suites pass unchanged. Map markers supply gameplay positions and content files supply child-facing sentences. Presenters own drawing geometry. |
| **B. Command surface and headless runner** | `createWorld(content, progress)` wrapping `CauldronRound`; events as codes; `cauldron.mjs` reduced to a presenter that sends commands and plays events; Phaser drawing from `cauldron.mjs` moved into the scene; 562's `guideTarget` choice of nearest item moved to the core. Add `test/world-slice-checks.mjs`. | Done-when 1 and 2 |
| **C. One Ink conversation** | Vendor inkjs; the barn neighbour's request as `barn.ink` with line ids; the compile check. | Both branches play in Node and in the browser; no Ink state in the save |
| **D. Cutscene player** | Validate and play `barn-mended`; the `film` step with poster, captions and skip, behind the PR 225 video decision. | Done-when 3; the cutscene plays on delivery and skipping changes nothing |
| **E. Second renderer** | A Three.js presenter at `dist/world/three/` (a grown-up route, never the child's front door), with Three.js vendored, pinned and listed in `NOTICE`. It draws the same Tiled map as textured tiles under a tilted perspective camera with simple lighting, the hero and the neighbour as camera-facing sprites, and the same markers, using textures derived from the art manifest. It uses the same `createWorld`, content loader, Ink conversation, cutscene list and HTML panels (request, cauldron, dialogue, controls). It may not import Phaser modules, and nothing outside `three/` may change to make it work, except a fix to the core or loader that also helps Phaser. | Done-when 4. Its PR reports: frame rate and first-load size on the household iPad (owner-run), lines of presenter code against the Phaser presenter, and every change it needed outside `three/` (target: none). The owner looks at both side by side. This is an experiment, not a switch |

**Effort.** A and B are the bulk, a few days of Codex work between them. C and D are smaller. E is about the size of A and B together, because Three.js has no tile maps, sprites or camera follow of its own.

## 10. Effect on the open PRs and on Phaser work

- **PR 562** (controls and guide): land as it is. It fixes the owner's three complaints and its rule (`nextStep`) is already in the core with Node checks. Step A moves its `stepWords` sentences to strings; step B moves its `guideTarget` item choice to the core. The thumbstick, action button, DPR rendering, camera and arrow drawing are presentation and stay in the presenter.
- **PRs 557 and 561** (art pack and prompts): unaffected. PNG sheets, atlases and Tiled tilesets are already portable content.
- **PR 563** (Genie): unaffected. Its findings decide whether a Genie clip ever becomes a `film` step (section 7).
- **No pause (owner, 2026-12-11).** Phaser feature work continues alongside steps A to D. To keep rework small, new work follows the layer rules now: new words, recipes and positions go in content files or map markers from the start, new rules go in a `*-core.mjs` file with Node checks, and the presenter only draws and sends. A feature that lands before step B is moved onto the command surface in step B or in its own follow-up.

## 11. Teaching, story and research checks

**The slice's activity** is the existing barn round and adds no new teaching. Its candidate topics and hard prerequisites, rechecked against the pinned Marble files in `curriculum/marble/` (last changed at `a75fee8`): Unit fractions `mt_k2WE0-22-4` (hard prerequisite: Fractions of amounts `mt_cFltwUQi-d`); Comparing Capacity `mt_zkFbMLpu3U` (hard: Measurable Attributes of Objects `mt_NtJYlJdUe9`); Capacity and volume `mt_4lp_b5Pzik` (hard: Comparing Capacity). The barn round asks for half of a jug marked in halves, so the round teaches inline what it uses: the jug fills to a line before any symbol, and "half" is read aloud. Candidate topics, never coverage claims. Six-act strand families ([six-act-strands](../six-act-strands.md)), also as candidates: M3 (unit fractions, same whole), M5 (capacity) and M1 (counting ingredients), as spec 610 §11 lists for the cauldron. The round sits in Act I (After the Storm, participation): the mending that spec 610 §7 places in Act I's world. Spec 49 §5's encounter order is unchanged by the split: teaching, contrast, supported practice, new use and return live in toy packs, which this spec moves to data without changing.

**Research refreshed 2026-12-11.** Jane `LESSONS.md` at `a5c5a7384cbb6decff698eb0b386067444a33dde` and Marble `data/teaching-research.json` at upstream `d0e68328407b5c60a45f1e40bc0ef3a4e601284e`, both unchanged since spec 610 read them earlier today. Studied, not incorporated: Jane writes each day's lesson as a JSON pack with typed item formats that one engine renders, which supports keeping activities as data. Its points, bosses, medals and remote storage are not adopted. No Jane code or prose is copied.

**Story.** No story beat changes. The two dragon-night lines in the barn conversation follow the change the owner accepted in [spec 610 §4](610-world-on-an-engine.md#where-mending-hollow-and-willowbank-meet) (the dragons as part of the storm) and keep [spec 49](49-six-act-curriculum.md)'s single-disaster rule. [Spec 120](120-keeper-of-the-ways.md)'s Act I opening (the parcel) is not in the slice. Story scripts stay in `docs/content/120-story/` and enter Ink only when staged.

## 12. Rules kept

Offline after first load, single device, iPad Safari first, no accounts, analytics or network calls. Every runtime (Phaser, inkjs) is vendored, pinned and listed in `NOTICE`. The hero is "the hero" in code and content. No real child's name, age, face, voice or drawing in content, generated art, films or GitHub. The save stays a versioned record of codes under the AGENTS.md rules; the slice adds no saved field.

## 13. Decisions for the owner

1. **Adopt the split; no pause** (section 10). Answered by the owner on 2026-12-11: adopt the split, and keep Phaser feature work going alongside it.
2. **Ink for dialogue** (section 6). Recommended.
3. **RPG Paper Maker:** a later compatibility probe of its documented 3.0 browser export, after the Phaser slice. Step E's Three.js presenter tests the 2.5D look with our own content first.
4. **Step E** (second renderer in Three.js) added after an outside architecture review, 2026-12-11. Recommended.

## 14. Review

Independent spec review by Codex before step A: "@codex review and fix".
