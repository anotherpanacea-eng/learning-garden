Seat: gemini
Order id: SLICE-BUILD-scenery-gemini
Kit pin / spec pin / base commit: f9d2d7ed91fbbf33bf532924792d8ea364e5e38c / 8038d26f7ef7c9ca60d3e92d4e7cccd49ce54b00 / 008737a16812fa5160883cc2ea02e9aca8c3302a (branch started at kit pin f9d2d7ed)
Head commit: 3b73b56d6643948c60a7a01d700fed9284a06f03 (build tree; followed by this build-record commit)
Started / finished (UTC), and wall-clock minutes spent: 2026-12-22T14:52Z / 2026-12-22T15:13Z, 21 minutes
Shared journey: pass
Own browser test: test/world-sliding-scenery-browser.py pass
Costume-rack browser, mill browser, run-checks.mjs: pass, pass, pass (atlas, story packs, and 400 source suites)
Files added or changed (git diff --stat against the kit pin):
 dist/world/index.html                 |    1 +
 dist/world/loft.mjs                   |    2 +
 dist/world/mill.mjs                   |    5 +
 dist/world/offline-worker.js          |   20 +-
 dist/world/sliding-scenery-core.mjs   |  389 ++++++++
 dist/world/sliding-scenery.css        |  376 ++++++++
 dist/world/sliding-scenery.mjs        | 1577 +++++++++++++++++++++++++++++++++
 scripts/build-world-offline.mjs       |    1 +
 test/world-sliding-scenery-browser.py |  269 ++++++
 test/world-sliding-scenery-checks.mjs |  280 ++++++
 (+ factory/out/bakeoff-sliding-scenery/gemini.md in this build-record commit)
Places where spec 707, the hook contract or the journey were unclear, and what you did:
- Short-landscape height in `#mill`: `test/world-mill-browser.py` asserts `scrollHeight <= clientHeight` on `#mill` at `568x320` and `667x375`. Added scoped `#mill:has(#stop-the-crate:not([open]))` width adjustments in `dist/world/sliding-scenery.css` so the closed 44 px fold fits inside `#mill` with no vertical or horizontal scroll while leaving the plank job and open fold unaffected.
- Repeated runs on the same mat and mark: spec 707 §3 describes up to three markers sitting side by side, while the shared journey runs `(a, top)` twice in the mill (once unfair, once fair) and asserts marker count increases by 1 on each release. Appended each run as a new `[data-marker]` card in all panes and the mill rather than overwriting by `(mat, mark)`.
- Pip's supplied markers before reveal: the shared journey checks both `['board','high','6']` and `['felt','low','2']` on `[data-marker]` immediately upon opening `pip`, while spec 707 §4 reveals the release marks upon reply. Placed `data-mat`, `data-mark`, and `data-tile` on Pip's initial marker cards immediately, while withholding the release-mark text from their visible labels until revealed via `see`, `unfair`, or Pip's `agree` prompt.
- Reading switch in the mill: included `[data-reading=short|longer|original]` in both `#sliding-scenery` and `#stop-the-crate`, seeded from `farms.preferences.reading` and changing copy only while preserving markers, predictions, toggles, and choices without saving to farm storage.
Anything left unbuilt: None.
