# What can a third lesson writer change?

LG-99 · [Investigation order](../../orders/lesson-reuse/INVESTIGATE-lesson-reuse.json) · [Writer brief](../../lesson-brief.md) at `d90b0797`

Keep the toys separate. Ask the next writer to name a tested input range, the host’s job and what survives leaving. The two changes overlap only in the generated `dist/world/offline-worker.js`. Neither needed a change to `valley.mjs` or `farm-data.mjs`. Paths below are under `dist/world/` unless indicated.

## Two actual changes

**[Late ducks, spec 673](https://github.com/anotherpanacea-eng/learning-garden/pull/641)** · `d7b29c92..12f4e2c4` includes `d4e11eae`. The café already served two, four or six with `birthday-core.mjs` and `birthday-jars.mjs`. The Loft formerly counted cups. After four cups, the two late guests now get a separate tray and 100/150 mL. Six would need 300/450. The writer can change the misunderstanding, correction and reply. The demonstration, card and total must agree across `loft-core.mjs` and `loft.mjs`. The latter and `loft.css` handle pausing, focus, help and discarding the tray. The existing birthday offer changes the greeting. No new saved fact, cup or media. The worker refreshed.

[Recorded checks](https://github.com/anotherpanacea-eng/learning-garden/pull/641#issuecomment-7707175288) include 357 suites and Chrome Loft, birthday and celebration journeys, offline return and farm copy. Temporary play at 390 px left the four cups alone. See `test/world-loft-checks.mjs` and `test/world-loft-browser.py`.

**[Nile, spec 672](https://github.com/anotherpanacea-eng/learning-garden/pull/655)** · `d90b0797..1a866afb`, tested open candidate. Paris asks which source supports a claim. Its `archive-core.mjs` answer set stays unchanged. Nile permits Life, Belief or Both. Writers supply descriptions, credits, targets and replies in `content/nile-cards.json`. The current tests expect Met JPEGs and three targets per object. The opening names two objects. Changing a picture requires measuring its sample and checking the text and bounds.

`glass.mjs` gained optional bounds and a visible-circle callback. Only the papyrus restricts the sample to 110 source pixels per side. `bookstall.mjs`, `nile-cards.mjs`, `bookstall.css` and `index.html` manage the visit. Showing Lucie’s revision on a kept farm requests the optional `story.nile` flag. `first-page-core.mjs` reads literal true. `farm-panel.mjs` checks save success. Stamps and strips disappear. The Paris bookmark stays independent. Two local images documented in `art/README.md` add 4,597,296 bytes. `scripts/build-world-offline.mjs` and the worker include them, the module and JSON.

[Recorded checks](https://github.com/anotherpanacea-eng/learning-garden/pull/655#issuecomment-7730252932) include 358 suites, the Nile journey and four related journeys. Chromium and Playwright WebKit preserved two synthetic farms. WebKit reopened both cards with the server stopped. These are results from the respective builds.

## What the independent writer found

A writer given only the brief proposed four tasters with eight cups set out, then serving eight. The independent reader tried the original jar rules. Eight need 400/600 mL and the second jar holds 500. The fourth batch returns null. A better brief reads “Eight cups are out. Pour for four tasters now. Leave the cups alone. Show 200/300 mL on a spare tray if asked. Start a fresh tray for the second four.” The second serving step needs host work.

The writer’s other variation pairs a theatre photograph with a playbill. The printed time establishes the advertised opening. A queue cannot establish when the doors actually opened. Later use the photograph for clothing. The writer can draft those questions. Finding and clearing sources, measuring details, offline inclusion and the source controls still need work. Paris expects photo, dates or neither. Nile’s revision belongs to that desk. Neither new idea yet demonstrates a lasting town reaction.

The narrower alternative is sharing the 520 ms jar redraw in `birthday.mjs` and `loft.mjs`. Their focus, help and announcements differ. Leave the code alone for now. If later shared, interrupt a pour with help, restore the amounts, then switch visits and check for an empty tray with no late redraw.
