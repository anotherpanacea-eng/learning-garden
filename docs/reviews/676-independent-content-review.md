# Bramble’s curiosity tray • independent content review

Reviewed revision `dbe5ab95174206435a41298968b7fd88ff2c814d` of [#659](https://github.com/anotherpanacea-eng/learning-garden/pull/659) on 18 December 2026. The three reviewers saw the same `dist/world/content/tray.json` and `docs/source-audits/676-dragon-bones-tray.md` before seeing each other’s findings.

## Prompt

> Independent educational content review of Bramble's tray, revision dbe5ab95174206435a41298968b7fd88ff2c814d. Review the following data and source audit only. Tools disabled. Do not access files, run commands or modify anything. Check facts, attribution and reuse, representation, and what the player can infer. Flag specific lines and evidence, serious risks, and distinguish recommendations from blockers. Do not claim live source or pixel verification. Give a concise verdict under 250 words.

## Findings and decisions

| Location | OpenAI | Claude Opus | Gemini Neon High | Codex decision |
| --- | --- | --- | --- | --- |
| `replies.scale.cant` and `replies.scale.real` | Rejecting uncertainty is a blocker | Ember’s presence confuses the evidence | Accepts the fiction boundary | Revise. Looking cannot establish the scale’s origin. Ember can tell us it belongs to her. |
| `demo.steps` and museum claims | Narrow the claim | Museums may show invented objects | No objection | Speak only about the story egg and scale. |
| `ribbon.note`, `ribbon.slots` | The folds contradict the scale and the clue cannot identify slot 7 | No objection | Clarify what the fold represents | Revise. Each fold hides time. Distinguish a placement before people from a placement beside them. Let unrolling reveal how far back the tag goes. |
| `footprint.looks`, `footprint.alt` | No evidence of consecutive steps | Check attribution | Distinguish mud and rock | Say “Another three-toed print nearby” and “preserved in rock.” Keep the animal unnamed. |
| `side.bramble` | Keep it tentative | Avoid ruling out a fossil | Avoid a general rule | Keep “this tooth” and “for now.” The comparison establishes only a visible difference. |
| `things[tooth].bounds`, image rights | Audit internally consistent | Check scaling and credit | Check both before release | See the checks below. |

## Source checks

- The [Smithsonian record](https://www.si.edu/object/nmnhpaleobiology_11769142) identifies a partial tooth in Montana. Smithsonian Open Access lookup for PAL603855 returned the same object and CC0 on all three media records. Retain only the previously selected first image. The [Smithsonian fact sheet](https://www.si.edu/newsdesk/factsheets/tyrannosaurus-rex) gives the species range.
- [USGS](https://www.usgs.gov/media/images/dinosaur-tracks) credits United States Geological Survey staff and marks the photograph public domain. The [National Park Service](https://www.nps.gov/subjects/fossils/body-fossils.htm) explains body fossil evidence.
- In `dist/world/glass.mjs`, the cap and source bounds use the displayed image’s natural width divided by the original width. The 745-pixel bound becomes 558.75 at 1200/1600. The difference in dimensions is intentional.

## Resolutions

Ember accepts uncertainty and identifies her own scale. The librarian describes this story egg. The print card describes the nearby print without inferring consecutive steps. The signs still last one visit. Each ribbon fold hides time, and Bramble acknowledges all three folds as earlier than people before unrolling the tag.

Regression checks cover changing the sign while the footprint is visible and dismissing either the example or the entire tray before the egg appears. This review cannot establish learning outcomes or specialist approval.
