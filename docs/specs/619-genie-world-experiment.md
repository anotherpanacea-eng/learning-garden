# 619 · Genie world experiment: one scene, by hand (LG-90)

Draft for review. Spec only. This is an experiment the owner runs by hand with their own Google AI Ultra access to [Project Genie](https://deepmind.google/models/genie/). It changes no game code, adds no integration and deploys nothing. The Phaser world at `/world/` ([spec 610](610-world-on-an-engine.md), [world-prototype.md](../world-prototype.md)) stays the game, and its HTML activities and local saves stay the authoritative game state.

The experiment asks four questions, in two independent tests. The **world test** (§4) treats Genie as a possible engine. The **cutscene test** (§4a) treats it as a film camera. One can fail while the other passes, so neither waits on the other.

1. **Look.** Can Genie produce a striking, reproducible 2.5D look for Mending Hollow, and how close can our browser engine get to it?
2. **World.** In one scene, does a Genie world keep its layout, keep the consequences of an action, and come out much the same twice from the same inputs?
3. **Cutscene.** Can Genie make a compelling twenty-second clip of a story beat, good enough to play as a cutscene? A short directed shot asks much less of the model than a world that must hold together, so this may succeed where the world test fails.
4. **Use.** Given the answers and Google's terms, which uses are open to us: style reference, cutscene clips, or live play?

## 1. What is known before the test (2026-12-11, refreshed 2026-12-13)

Checked from public sources on 2026-12-11, and re-checked against Google's own pages on 2026-12-13. Where an official page now answers, it replaces the secondary source. Rows still resting on secondary reporting say so. The test's step 0 confirms each line on the owner's own account, because the product is weeks old and changing.

| Fact | What the sources say | Source |
| --- | --- | --- |
| Model | Genie 4, added to Project Genie on 2026-11-18 ("our most realistic and interactive world model yet"). Genie 3 stays in the model picker. Worlds from a text prompt; you can also upload an image, and Google mentions seeding worlds from 360-degree panoramas and personal photos. You can "type a new prompt while you navigate your world" (for example adding characters or changing the weather). Native audio. All video and audio generated in Project Genie includes SynthID watermarking, according to the 2026-11-18 post. The DeepMind Genie 4 post is dated 2026-10-27. | [Google blog, 2026-11-18](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/), [Labs help page](https://support.google.com/labs/answer/16875695?hl=en), [DeepMind Genie page](https://deepmind.google/models/genie/), [DeepMind Genie 4 post](https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/) |
| Consumer access | Project Genie is a Google Labs prototype for Google AI Ultra subscribers, 18 and over ("You must be 18 years of age or older"). At the May 2026 global rollout Google named "all eligible AI Ultra $200 subscribers", so the cheaper $100 Ultra plan may not include it; Google AI Pro members can join a waitlist. Countries differ by page: the January post said U.S. only, the May post said global, the help page says wherever Google AI Ultra is available, and the Labs FAQ says "launched countries". Views: first or third person. Controls: WASD to move, Spacebar to jump, arrow keys for the camera. | [Labs help page](https://support.google.com/labs/answer/16875695?hl=en), [Google blog, 2026-05-19](https://blog.google/products-and-platforms/products/google-one/google-ai-subscriptions/), [Google blog, 2026-01-29](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/) |
| Usage limits | "How long you can explore depends on the model and experience." The 2026-11-18 post says Genie 3 now runs "up to 3 minutes per generation (up from 60 seconds)". For Genie 4, Google's model page lists as a limitation that "the model currently supports around a minute of continuous interaction, rather than extended sessions" (wording read through a summarizing fetch). Expect about a minute per Genie 4 world. "Daily usage limits apply and may vary by plan and demand"; no number is published. | [Labs help page](https://support.google.com/labs/answer/16875695?hl=en), [Google blog, 2026-11-18](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/), [DeepMind Genie page](https://deepmind.google/models/genie/) |
| Keeping and sharing | "Visit History and playthrough video downloads are available for solo sessions and session hosts." For a published world, "Anyone with the link can view, explore, and remix it." On repeatability the help page warns that replaying an experience "can generate different results", so step 4 should expect variation; no seeds are offered. The API "does not support session resumption across completed interactions." No Project Genie-specific terms on commercial use or redistribution of downloaded videos were found. The Labs FAQ says "Google won't claim ownership over that content" and points to the general Google Terms of Service. | [Labs help page](https://support.google.com/labs/answer/16875695?hl=en), [Labs FAQ](https://labs.google/fx/en/faq), [Gemini API Genie docs](https://aistudio.google.com/docs/genie) |
| API access | Model `genie-4` in the Gemini API (Interactions API) and Google AI Studio since 2026-11-19. Needs "a paid-tier Gemini API key". About $0.10 per second with audio. Continuous 720p at 24 fps. Stability "may degrade past 60-90 seconds (hard cap 120 seconds)". WebRTC is the recommended browser transport, with backend-minted ephemeral tokens. Served from the US, Western Europe and Japan. "Portrait aspect ratios (9:16) and configurable frame rates are not supported." "Initial world setup takes roughly 5-9 seconds before the first frame arrives." No session resumption across completed interactions. | [Gemini API Genie docs](https://aistudio.google.com/docs/genie), [Google developers blog, 2026-11-19](https://blog.google/innovation-and-ai/technology/developers-tools/genie-4-in-gemini-api/) |
| Continuity | "Visual details and object permanence can shift or drift over time." Genie 4 "maintains a rolling visual horizon rather than a persistent 3D mesh." Google lists "long-term scene permanence" among open problems. Legible text appears reliably only "when it's in the input world description". Reports (secondary) say landmarks can shift after about 8 seconds out of view or a full turn. | [DeepMind Genie page](https://deepmind.google/models/genie/), [Gemini API Genie docs](https://aistudio.google.com/docs/genie), [Google blog, 2026-11-18](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/); secondary: [ppc.land](https://ppc.land/google-charges-developers-about-10-cents-a-second-for-genie-4-worlds/) |
| Children | Project Genie: 18 and over. The Gemini API terms (effective 2026-03-23): "You must be 18 years of age or older to use the APIs. You also will not use the Services as part of a website, application, or other service ... that is directed towards or is likely to be accessed by individuals under the age of 18." No Family Link, supervised-account or education availability was found, and no rule on showing consumer outputs to children (the help page says only that Project Genie "features precautions to protect minors"). Google's Generative AI Prohibited Use Policy also bars "Misrepresenting the provenance of generated content by claiming it was created solely by a human, in order to deceive", so credit Genie on any clip that is shown. | [Labs help page](https://support.google.com/labs/answer/16875695?hl=en), [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms), [Prohibited Use Policy](https://policies.google.com/terms/generative-ai/use-policy) |

What this means for the experiment, before any test:

- **Live play inside Learning Garden is not open.** The age terms rule it out for this site, and a cloud stream also breaks the world's settled rules (offline, no network after load; spec 610 §3). The world test still measures continuity, consequence and repeatability, because those findings would matter if the terms ever change. Cutscene clips are judged separately (§4a).
- **The owner is the only player.** Explorers do not use Project Genie. They may later watch an exported clip or see art that came from a Genie reference, through the same review as any other media.

## 2. Rules for the test

- **No real child goes in.** No photo, drawing, voice, name or description of an explorer in any prompt or reference image (spec 610 §3). The hero is the invented girl from the art pass. Don't paste an explorer's pitch text; use the place and story names already in this repo.
- **Own look.** Don't name any commercial game in a prompt or ask for its characters, buildings or palette ([world-art-pass.md](../world-art-pass.md#rules-for-every-image)).
- **Files stay out of the repo.** Exported clips, frames and the record sheet go in the media folder (`learning-garden-media/genie-test/`), not in git. The PR that follows a test carries only the findings in words.
- **Nothing ships from this test.** A frame becomes game art only by going through the art-pass pipeline (key, trim, 2x size, review). A clip enters the game only as a reviewed local film, played as a `film` step in a declarative cutscene (spec 620 §7, PR 564) through the film adapter decision still open from the Motion films (PR 225), with SynthID noted.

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

## 4. The world test (one scene)

About an hour of the owner's time. Record every run on the sheet in §5.

**Step 0. Account facts.** In Project Genie, note: which Google AI Ultra plan the account has, which model is picked (Genie 4 or Genie 3; use the same one for every run and record it), session length, whether a reference image is accepted, whether a camera view other than first person (third person, top-down) can be chosen, how many runs a day the account allows, whether clips can be downloaded and in what format, and any visible terms on reuse. On the Gemini API side, note only whether the account can see Genie 4 and its listed price; make no API calls.

**Step 1. Look (3 runs).** Prompt = style block + square layout + hero + cauldron, with the style tile as reference image. Don't move for 5 seconds, capture a frame, then walk slowly once round the square. Keep the best frame from each run.

**Step 2. Spatial continuity (same runs).** From the start point, walk to the bakery, turn fully round, walk to the café, then return to the start. Score each landmark (bakery, café, post office, well, cauldron) as *same*, *moved* or *changed into something else*. Note the time at which the first change appears.

**Step 3. Interaction consequence (2 runs).** Face the bakery and send the mending steering prompt. Note whether the roof mends and its colour. Then look away for 10 seconds and look back, and walk away and return. Score *kept*, *partly kept*, *lost*. Try the neighbour and weather prompts once each.

**Step 4. Repeatability (same inputs, 3 runs).** Run step 1's exact prompt and reference image three times, and in every run make the same scripted movement: stand still 5 s, walk to the bakery (about 5 s), turn fully round, walk to the café, return to the start. Capture frames at the same fixed times in each run: 0 s, 5 s, 15 s and 30 s (and at the end if the session runs longer). Compare the runs frame by frame at each time: same layout, same palette, same hero? Score each time point from 0 (unrelated) to 3 (could be the same place). The 0 s frame matches largely because the reference image is the same, so it doesn't count toward the result; the later frames do.

**Step 5. Browser comparison.** Screenshot the live `/world/` square at the same rough angle on the iPad. Put it beside the best Genie frame and the best PR 561 art, if any. Note which qualities of the Genie frame the browser could plausibly reach (see §6) and which it can't.

## 4a. The cutscene test (one beat)

Separate from §4: different scoring, and it can run first or alone. About 45 minutes. The camera is directed, the shot is short, and nothing needs to stay put once the camera has left it.

**The beat.** The barn mending, which spec 620 already names as the slice's cutscene (`barn-mended`): the hero pours a glowing potion over the broken barn, the boards lift and knit, the roof settles, the barn glows its new colour and the neighbour steps out. Twenty seconds, no dialogue, no on-screen text.

**Inputs.** Style block from [world-art-pass.md](../world-art-pass.md#style-sheet), the style tile and any finished barn or hero art from PR 561 as the reference first frame. Write the beat as three short camera directions sent as steering prompts about six seconds apart: (1) slow push in on the broken barn with the hero in the foreground, (2) the potion pours and the boards lift and knit, (3) pull back as the barn glows and the neighbour waves. If Project Genie offers a third-person or fixed camera, use it.

**Takes.** Up to four takes of the same inputs. Export each if the product allows it; otherwise screen-record it on the device and note that.

**Score each take:**

| Measure | How |
| --- | --- |
| Compelling | Owner's gut, 0 to 3: would an explorer want to watch it again? |
| On-model | Matches the style tile's palette, outline and view (0 to 3) |
| Holds for 20 s | Barn, hero and neighbour stay recognisable through the whole shot (yes, partly, no; time of first break) |
| Beat lands | The mend is legible without words (yes, partly, no) |
| Clean | No garbled text or signs, no extra limbs, nothing frightening; audio usable or easy to mute |
| Keepable | Exported as a file? Format, resolution, length, size after trimming (aim under 10 MB, spec 620 §7) |

**Comparison.** If one of the Motion films covers a mending beat, watch the best Genie take beside it. Note which one an explorer would rather see and why.

**Result.** A take is a candidate source of `film` steps only if it meets all of these: 2 or more on compelling and on-model, holds for the full 20 seconds, the mend lands without words (*yes*, not *partly*), clean on every item, keepable, and the reuse terms are confirmed in step 0. Nothing is filed for the game before all are met.

## 5. Record sheets

Kept in the media folder. World test, one row per run:

| Run | Step | Prompt id | Reference | Length used | Landmarks kept (of 5) | First drift (s) | Mend kept? | Look score (0–3) | Match at 5 / 15 / 30 s (0–3 each, step 4) | Clip saved | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Cutscene test, one row per take:

| Take | Reference | Camera mode | Compelling (0–3) | On-model (0–3) | Holds 20 s (first break) | Beat lands | Clean | Exported (format, size) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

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
| Cutscene clips (like the Motion films) | Maybe, judged on its own | §4a result; downloadable output; reuse terms (step 0); spec 620 §7 conditions; film adapter decision (PR 225). Not gated on the world test |
| Live Genie play in the game | No | Gemini API age terms; offline rule. Re-check only if Google offers a supervised family product with a separate agreement |

Cost if API use were ever approved for adult-only work (for example, batch-making clips): about $6 per streamed minute at Google's listed price (about $0.10 per second with audio, Gemini API Genie docs, read 2026-12-13). The consumer test costs nothing beyond the Ultra subscription the owner already has.

## 8. What this builds on

- No learning capability changes, so the AGENTS.md check against Jane and the Marble Skill Taxonomy doesn't apply here; nothing is reused from either.
- No teaching or story content changes. The scene uses spec 610's places and the prototype's mending loop as they stand on `main` at `6f6e0b5`.
- Related open work: PR 561 (art-pass prompts) is the natural destination for any style frames. Spec 620 (PR 564) defines the `film` cutscene step and the conditions a Genie clip must meet. PR 562 (controls and guide line) doesn't overlap.

## 9. Done when

Both record sheets are filled (§4 steps 0 to 5 and §4a), the frames and clips are in the media folder, and a short follow-up PR adds a findings section to this spec with the owner's choice from §7. Fleet card LG-90 closed on the desk work (this spec plus the 2026-12-13 fact refresh; owner, 2026-12-13); the owner runs the test himself, with no new card.

## 10. Review

Needs an independent spec review (Codex) before the owner runs the test. Ask: "@codex review and fix".
