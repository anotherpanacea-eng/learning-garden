# Learning Garden: ten-hour world build

Owner direction, December 11, 2026: build a world worth handing over for play before asking the household to test it. Ordinary household play is evidence for what to improve, not a prerequisite to starting another world content stage. Keep private play notes, physical iPad checks, save and offline tests, and the usual release decision separate.

## The finish line

Make a private playable preview of one valley from [Spec 610 §4](../specs/610-world-on-an-engine.md#4-the-world). Start at the farm, explore each location, do one satisfying day of work and see those changes the next morning. Use the established Willowbank cast, the current mending chain and the ferry. Bring the previous HTML-based After the Storm rooms, story and activities over as the source for the new world. Reuse intact activities through in-world links or panels where possible before reimplementing them. Record each existing room's stable ID, location, activity, story entry and saved consequence so its mapping can travel with the content. The preview is not a finished six-act production release.

Keep Phaser 4 as the presenter; the game should be mostly engine independent. Follow the [Spec 620 proposal](https://github.com/anotherpanacea-eng/learning-garden/pull/564): portable content, engine-free rules, thin presentation. Use one barn slice to prove the same content and rule transitions work headlessly and through real Phaser input. Keep Phaser-specific investment limited to what makes the preview playable. Preserve the option of a 2D or 2.5D presenter in Godot or RPG Paper Maker. List what each could consume directly and which HTML activities would need a bridge or an adapter. Do not assume either has an importer, pick a final engine now, or make a second renderer or Genie experiment a prerequisite.

## Schedule

The integration lead coordinates the work and delegates bounded builds and reviews. Claude independently reviews new Codex-authored specs and changes. Take normal Fleet custody before edits. Assign disjoint work; one integration lead owns map, save and offline surfaces.

| Elapsed | Checkpoint |
| --- | --- |
| 0–2 hours | Pin live main, take custody, get the short build specification reviewed, and fix or carry forward the reviewed corrections from [PR 562](https://github.com/anotherpanacea-eng/learning-garden/pull/562). A new player gets the barn prompt and the arrow until the matching action appears. Confirm touch and keyboard. |
| 2–4 hours | Extract the barn slice's request, recipe, positions and mend event into portable data and rules. Finish one round both headless and through Phaser, with a matching result after reload. |
| 4–8 hours | Build toward ten reachable stops, with one usable interaction at each: farm brewing; meadow and woods ingredients; Willowbank request/café; brook and mill plank crossing; Bramble's ribbon pattern; lake ferry and egg; marsh water comparison; Vadoalto flood-post parcel; Les Saules illustrated delivery; Paris archive comparison. Give one prose-light day a complete arc: request, make, deliver, reaction, dusk, sleep and the consequence still present tomorrow. Reuse existing art and use refillable props where a new task could otherwise consume an ingredient for the five repairs. |
| 8–10 hours | Stop adding features. Test fresh and older farms, offline reload, closures and return paths, existing Library links and the full day. Run the applicable browser suites and Node checks; verify the refreshed offline manifest and report the exact tested head. Save a local preview and a short recording of the game with a synthetic farm, without a camera or microphone. Distinguish Chromium results from physical iPad Safari results. |

If scope slips, cut bespoke art, extra dialogue and secondary rounds before cutting return paths, save recovery or the test window. Deliver the verified complete day and name any missing stops. If that day does not pass, deliver the repaired opening and leave wider content in the candidate. Do not count a Library chapter as staged in the valley. The original ten-hour build ended at a private preview.

## Release decision, December 12

The owner subsequently approved review, repairs, merge and deployment of the 21 open pull requests through #578. Follow the [release procedure](../../AGENTS.md#landing-codexs-merge-and-deploy-procedure) on the integrated candidate. Publish only the tested game files. Keep the local play copies and recordings private. The preview includes the first Keeper’s Page. The later Library chapters still use their own explorer records.
