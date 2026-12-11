# 619 · Genie world experiment: one scene, by hand (LG-90)

Draft for review. Spec only. This is an experiment the owner runs by hand with their own Google AI Ultra access to [Project Genie](https://deepmind.google/models/genie/). It changes no game code, adds no integration and deploys nothing. The Phaser world at `/world/` ([spec 610](610-world-on-an-engine.md), [world-prototype.md](../world-prototype.md)) stays the game, and its HTML activities and local saves stay the authoritative game state.

The experiment asks three questions:

1. **Look.** Can Genie produce a striking, reproducible 2.5D look for Mending Hollow, and how close can our browser engine get to it?
2. **World.** In one scene, does a Genie world keep its layout, keep the consequences of an action, and come out much the same twice from the same inputs?
3. **Use.** Given the answers and Google's terms, which uses are open to us: style reference, pre-rendered story clips, or live play?

## 1. What is known before the test (2026-12-11)

Checked from public sources on 2026-12-11. The test's step 0 confirms each line on the owner's own account, because the product is weeks old and changing.

| Fact | What the sources say | Source |
| --- | --- | --- |
| Model | Genie 4, announced 2026-10-27. Worlds from a text prompt, with a reference image usable as the first frame. Natural-language steering while playing ("change the weather", "add a person or object"). Native audio. SynthID watermark on all video and audio. | [DeepMind Genie 4 post](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/) |
| Consumer access | Project Genie for Google AI Ultra subscribers (Genie 4 from about 2026-11-18). An early research prototype in Google Labs. 18 and over only. Session length reported between 60 seconds and 3 minutes depending on source and version. | [ppc.land](https://ppc.land/google-charges-developers-about-10-cents-a-second-for-genie-4-worlds/), [Wikipedia: Project Genie](https://en.wikipedia.org/wiki/Project_Genie_(website)) |
| API access | Gemini API and AI Studio from about 2026-11-19, paid tier. About $0.10 per streamed second, sessions up to 120 seconds, 1280×720 at 24 fps, landscape only, first frame in 5 to 9 seconds, served from the US, Western Europe and Japan. Finished sessions cannot be resumed. | [ppc.land](https://ppc.land/google-charges-developers-about-10-cents-a-second-for-genie-4-worlds/), [Unite.AI](https://www.unite.ai/google-opens-genie-4-world-generation-to-gemini-api-developers/) |
| Continuity | Google: coherent "over short sessions"; details and object permanence "can still shift or drift". Reports say landmarks can shift after about 8 seconds out of view or a full turn. Text and signs drift. | [DeepMind Genie 4 post](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/), [ppc.land](https://ppc.land/google-charges-developers-about-10-cents-a-second-for-genie-4-worlds/) |
| Children | The Gemini API terms require users to be 18 or over and bar use in any site or app "directed towards or … likely to be accessed by individuals under the age of 18". | [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms_preview) |

What this means for the experiment, before any test:

- **Live play inside Learning Garden is not open.** The age terms rule it out for this site, and a cloud stream also breaks the world's settled rules (offline, no network after load; spec 610 §3). The test still measures continuity, consequence and repeatability, because those findings decide whether pre-rendered clips are worth making and would matter if the terms ever change.
- **The owner is the only player.** Explorers do not use Project Genie. They may later watch an exported clip or see art that came from a Genie reference, through the same review as any other media.

## 2. Rules for the test

- **No real child goes in.** No photo, drawing, voice, name or description of an explorer in any prompt or reference image (spec 610 §3). The hero is the invented girl from the art pass. Don't paste an explorer's pitch text; use the place and story names already in this repo.
- **Own look.** Don't name any commercial game in a prompt or ask for its characters, buildings or palette ([world-art-pass.md](../world-art-pass.md#rules-for-every-image)).
- **Files stay out of the repo.** Exported clips, frames and the record sheet go in the media folder (`learning-garden-media/genie-test/`), not in git. The PR that follows a test carries only the findings in words.
- **Nothing ships from this test.** A frame becomes game art only by going through the art-pass pipeline (key, trim, 2x size, review). A clip enters the game only through the film adapter decision still open from the Motion films (PR 225), with SynthID noted.

## 3. Assets and mappings to reuse

The test is built from what the repo already has, so its results compare directly with the live world.

| Repo source | Used in the test as |
| --- | --- |
| Style sheet block, [world-art-pass.md](../world-art-pass.md#style-sheet) | Text style for every Genie prompt (palette, outline, three-quarter top-down view, light from the top left) |
| Style tile (`style-tile.png`, first prompt of the art pass) and any PR 561 sheets the owner has made | Reference image for the first frame |
| Willowbank square in [spec 610 §4](610-world-on-an-engine.md#4-the-world); the mending loop in [world-prototype.md](../world-prototype.md#the-slice) | The scene and the one action |
| `COLOURS` in `dist/world/core.mjs` | Palette check on captured frames |
| Live `/world/` build | Side-by-side screenshots of the same square |

Prompt mapping for the scene:

| World element | Genie prompt fragment | What to watch |
| --- | --- | --- |
| Square layout | "a small cobbled town square; a bakery with a broken roof on the north side, a café to the east, a post office to the west, a well in the middle" | Do all four stay where they were after a loop? |
| Hero | "a young girl in a green cloak, seen from behind and above" (invented; no real child) | Same look across runs? |
| Cauldron | "a bubbling copper cauldron by the well" | Stays put? |
| Mending (steering prompt) | "the girl pours a glowing potion and the bakery roof mends itself, bright honey yellow" | Does the change happen, and does it last? |
| Neighbour reacts (steering prompt) | "the baker comes out and waves" | Plausible reaction without text? |
| Weather (steering prompt) | "light rain starts" | Does the scene change and stay coherent? |

## 4. The one-scene test

About an hour of the owner's time. Record every run on the sheet in §5.

**Step 0. Account facts.** In Project Genie, note: session length, whether a reference image is accepted, whether a camera view other than first person (third person, top-down) can be chosen, how many runs a day the account allows, whether clips can be downloaded and in what format, and any visible terms on reuse. On the Gemini API side, note only whether the account can see Genie 4 and its listed price; make no API calls.

**Step 1. Look (3 runs).** Prompt = style block + square layout + hero + cauldron, with the style tile as reference image. Don't move for 5 seconds, capture a frame, then walk slowly once round the square. Keep the best frame from each run.

**Step 2. Spatial continuity (same runs).** From the start point, walk to the bakery, turn fully round, walk to the café, then return to the start. Score each landmark (bakery, café, post office, well, cauldron) as *same*, *moved* or *changed into something else*. Note the time at which the first change appears.

**Step 3. Interaction consequence (2 runs).** Face the bakery and send the mending steering prompt. Note whether the roof mends and its colour. Then look away for 10 seconds and look back, and walk away and return. Score *kept*, *partly kept*, *lost*. Try the neighbour and weather prompts once each.

**Step 4. Repeatability (same inputs, 3 runs).** Run step 1's exact prompt and reference image three times. Compare the three opening frames side by side: same layout, same palette, same hero? Score each from 0 (unrelated) to 3 (could be the same place).

**Step 5. Browser comparison.** Screenshot the live `/world/` square at the same rough angle on the iPad. Put it beside the best Genie frame and the best PR 561 art, if any. Note which qualities of the Genie frame the browser could plausibly reach (see §6) and which it can't.

## 5. Record sheet

One row per run, kept in the media folder:

| Run | Step | Prompt id | Reference | Length used | Landmarks kept (of 5) | First drift (s) | Mend kept? | Look score (0–3) | Clip saved | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Also note the day's run quota, any refusals and their wording, and total time spent.

## 6. Conventional browser fallback

If Genie's look is the thing worth having, the browser route is to get close to it in the engine we already ship. In order of cost:

1. **Use Genie frames as art direction only.** Feed the best frames into the PR 561 prompts as reference images ("match the lighting and depth of the attached image"). No engine change.
2. **2.5D inside Phaser 4.** Depth-sorted sprites by y (already the three-quarter view), a few parallax layers for sky and distant hills, soft drop shadows, a warm light overlay that changes with time of day, and normal-mapped lighting on buildings if Phaser 4's lighting pipeline holds up on the iPad. This keeps spec 610's engine and offline rules.
3. **Low-poly 3D (Three.js) with baked lighting.** Spec 610 §2 set it aside as art-bound. Revisit only if step 5 shows the depth matters to explorers and option 2 falls short.

All three keep the HTML activities, the Tiled maps and the local saves exactly as they are.

## 7. Uses, after the test

The owner decides from the record. This spec's expectation, to be checked:

| Use | Open? | Depends on |
| --- | --- | --- |
| Style reference for the art pass | Likely yes | Step 1 and 4 scores; frames kept in the media folder |
| Pre-rendered story clips (like the Motion films) | Maybe | Step 2 and 3: a mend that holds for a 20 to 30 second clip; downloadable output; reuse terms; film adapter decision (PR 225) |
| Live Genie play in the game | No | Gemini API age terms; offline rule. Re-check only if Google offers a supervised family product with a separate agreement |

Cost if API use were ever approved for adult-only work (for example, batch-making clips): about $6 per streamed minute at today's reported price. The consumer test costs nothing beyond the Ultra subscription the owner already has.

## 8. What this builds on

- No learning capability changes, so the AGENTS.md check against Jane and the Marble Skill Taxonomy doesn't apply here; nothing is reused from either.
- No teaching or story content changes. The scene uses spec 610's places and the prototype's mending loop as they stand on `main` at `6f6e0b5`.
- Related open work: PR 561 (art-pass prompts) is the natural destination for any style frames. PR 562 (controls and guide line) doesn't overlap.

## 9. Done when

The record sheet is filled for steps 0 to 5, the frames and clips are in the media folder, and a short follow-up PR adds a findings section to this spec with the owner's choice from §7. That closes fleet card LG-90.

## 10. Review

Needs an independent spec review (Codex) before the owner runs the test. Ask: "@codex review and fix".
