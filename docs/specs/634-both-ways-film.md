# 634 · Both Ways Across Willow Bridge, in motion

Proposed 2026-12-12 for fleet card LG-34. A bounded optional presentation at the built Act III ending ([326](326-both-ways-across-willow-bridge.md)), following [299](299-town-film.md)'s contract for the Act II Town film. It adds no chapter, assessment, player framework, saved field or story trigger.

## Authority and scope

- **Card LG-34** (admitted 2026-11-09): "Optional silent film after Send the seedlings up the river, with transcript, poster still and complete still/text fallback; released with a receipt." Same contract as 299: no viewing record; the film stops before Page 3.
- **Owner, 2026-11-09:** picked LG-33 take A. **Owner, 2026-11-19:** finish LG-34; it is exempt from the Learning Garden pause because it completes work already done. The play-first moratorium therefore does not apply to this spec.
- **326, line 18:** "The still/text ending is the complete delivery; a future film (card LG-28) enhances this same ending and never decides eligibility."
- **Film brief:** [films and songs, section 2](../content/films-and-songs-2026-10-24.md) (reconciled 2026-10-31, card LG-28): where it plays, what it must not answer, and the stop before **Read the third page**.
- **Since 2026-12-11** Home opens the engine world and the Willowbank Library opens the earlier After the Storm app, where this ending lives. This spec changes neither.

**Learning capability:** inherit [326](326-both-ways-across-willow-bridge.md)'s upstream study, Act III placement and prerequisite crosswalk unchanged. The film adds no teaching encounter, topic candidate, learning evidence or prerequisite. Its only job is to present the existing reciprocal exchange (spec 120's exchange with Vadoalto at the Act III ending).

## Problem and delivery

The built ending at `#almanac/both-ways` shows one still, Short or Longer text, a season line, a listening option and **Read the third page**. Add a tap-to-play native video to that page. Keep everything already there. Show the film invitation only when `actThreeView(state).ended` is true. The film never earns an ending, page, offer or skill, and it never reveals Page 3: the third page and Nuria's recognition of Hollis's handwriting stay in the game. It is a fixed fictional morning, not a picture of the learner's own receipts.

Placement: after the reading and listening option, before **Read the third page**, so the reveal stays the page's primary action.

## Asset and format

- **Source:** the owner-picked LG-33 take A, `lg33-take-a.mp4`, 21,394,824 bytes, SHA-256 `78900c636d6c8f02efff0a8dc9728d287cdc773ace1603bf41a1cbc526e13ba1`. Its archive location is in the private handoff, not this repo. Probed 2026-12-12: H.264, 1280x720, yuv420p, 30 fps, 52.000 s, no audio stream, 21.4 MB. The original stays in the archive.
- **Delivery:** `dist/assets/both-ways-film.mp4`, `.vtt` and `both-ways-film-poster.jpg`, same origin. A web copy is re-encoded with unchanged 52 s duration, 1,560 frames, picture order, 1280x720 and 30 fps; H.264, yuv420p, faststart, no audio. 299's bounded whole-file download applies unchanged; the delivered MP4 must be at most 6 MB. Inspect quality and actual decoding of the delivered bytes; a header check is not decoding proof.
- **Poster:** the "Both ways" key frame extracted at 26.000 s, which matches 326's still composition. The burned-in caption "Each town sends something." is on it.
- **Captions:** six cues from take A's SRT; exact text and windows in [634 text](../content/634-both-ways-film-text.md). Burned-in captions already match the SRT character for character (LG-33 receipt). The VTT copies those windows.
- **Silent:** no Sound control and no narration claim. No third-party Motion runtime, fonts, telemetry or remote request. Credit line: "Original After the Storm film made with Claude Motion." (No font is named: the LG-33 receipt does not record one.)
- **Language:** the only non-English words are *La Garza* on the hull and «¡Pan, cestas, miel!» in a caption, both already panel-resolved (117 and 326 panels). The VTT stays plain text. The transcript `<li>` wraps `¡Pan, cestas, miel!` inside the guillemets in `<span lang="es">`, as `rich()` in `act-three-ui.mjs` does. The current-caption paragraph is built with DOM nodes (text nodes plus that span), never `innerHTML` from the VTT.

## Component

A small Act III-specific `dist/both-ways-film.mjs`, adapted from `dist/town-film.mjs`. New `.both-ways-film*` rules go in `dist/act-three.css`, and the controls use the existing `a3-controls` class. It is a separately reviewed copy of 299's tested adapter, not a shared media framework, and it does not touch the Town, Mill, Lift or Water players or the HTML iframe films. No new FILMS key, filmSeen flag, notebook schema, exposure record or persistent setting. Playback makes zero save calls.

Exports: `bothWaysFilm()`, `bindBothWaysFilm(root, live)`, `stopBothWaysFilm()`. `endingPage` renders `bothWaysFilm()` only when `v.ended`. `bindActThree` calls `bindBothWaysFilm(root, live)` after its local `live` predicate is defined (it covers root, owner, notebook, route and the welcome film); the film tests `live` against its host section, never a control inside the collapsed panel, because `live` rejects elements inside `[hidden]`. In `app.mjs`, stop both film adapters before each render replaces the current view. Preserve the existing Town suite.

## Interaction and lifecycle

Adopt 299's transport behavior, including its hosted transport repair, with these names. Follow current AGENTS.md for deployment verification, and include Watch, playback and seeking in the touched-route smoke check.

- Collapsed **Watch the film** button (`aria-expanded`, `aria-controls`) reveals an inline player. No MP4 or VTT request before Watch; the poster image may load.
- One whole-file fetch after Watch, **Loading the film…** status, then a temporary Blob URL as the native source. Teardown aborts a pending fetch, removes the source and revokes the URL once. A non-OK or network failure leaves a visible message and Watch enabled to retry.
- Native controls and `playsinline`, plus visible 44 px **Play**/**Pause**, **Replay** and **Hide film**. Play resumes; Replay resets to zero; Hide pauses, keeps `currentTime` within the visit and returns focus to Watch; Escape inside the player does the same. Ending leaves the last frame and Replay; it never advances the story.
- Opening **Read the film transcript** pauses the film. The transcript is always available, including before playback and after any failure.
- A current-caption paragraph outside the picture, derived from the local VTT with no `aria-live` stream; it keeps the last cue at the end and reserves space in gaps. The native track starts hidden. If the track fails, the paragraph points to the transcript.
- No autoplay on navigation, reload or return, whatever the motion preference. Route change, explorer replacement, hidden document and `pagehide` pause playback; a hidden return never resumes by itself. Detached controls and late play promises cannot restart playback or change the view.
- **Read the third page**, the frame amount controls (Short/Longer), listening and the back link stay usable while the film is open, loading or failed. Read the third page and a frame-amount change both go through the normal save and render, which tears the film down and collapses it; `currentTime` is not kept across that. That save belongs to the amount control, not to playback.

Child-facing copy (controls, labels, description and failure messages) is authoritative in [634 text](../content/634-both-ways-film-text.md) and checked by `scripts/check-child-copy.mjs`.

## Verification

- **Fixtures:** reach the ended state with `actThreeSeed` and `actThreeHosts` from `test/act-three-checks.mjs`, or a direct `acts.III.ended: true` fixture, which 326 supports.
- **Source checks:** new `test/both-ways-film-checks.mjs` (found by the runner): the delivered VTT and the rendered transcript each match the six independently established cues and windows in 634 text, with the last cue ending at 51.900 (no docs-copy synchronization test); invitation only when `ended`; no notebook writes and no story mutation from any film path; asset paths local; delivered MP4 at most 6 MB. Register `dist/both-ways-film.mjs` in `scripts/check-child-copy.mjs` as `town-film.mjs` is.
- **Browser:** new `test/both-ways-film-browser.py` (Python Playwright, Chromium). One full journey at 820: unreached ending shows no film; an ended Act III shows Watch; no MP4 or VTT request before Watch; load, play, caption text, pause, replay, hide and resume, Escape, transcript pause; route change, explorer switch, hidden document and `pagehide` pause with no resume; reduced motion; fetch 503, undecodable bytes, missing VTT, departure during download (fetch aborted), stale controls after re-render. During a delayed fetch: Play and Replay stay disabled, Hide preserves the single request, completion cannot autoplay, and a fresh Watch reuses the download; hidden-document completion cannot autoplay; a rejected `play()` leaves recovery available; teardown revokes each created URL exactly once. Natural completion: let playback reach `ended`; the final caption stays visible, Replay works, the route and notebook are unchanged, and `ways-page-revealed` stays absent until Read the third page succeeds; **Read the third page** works with the film open; no save calls from playback. Layout, 44 px targets and no overflow sampled at 320 and 1024. Keep `test/act-three-browser.py` and the Town film suites passing.
- **Media review.** Probe and fully decode the delivered MP4. The media reviewer watches the entire delivered film at normal speed against the story notes in [634 text](../content/634-both-ways-film-text.md). Then step through the last two seconds frame by frame to check the sheet. It lifts slightly and its edge stays on the sill. Nothing identifies it as Page 3, shows its contents or suggests handwriting recognition. Record who reviewed the film and what they checked. An automated decode alone cannot establish a viewing.
- **Runner:** `node scripts/run-checks.mjs` once on the candidate integrated with current `main`.
- These checks do not establish physical iPad or Safari behavior, screen-reader speech or how much of the film a player watched.

## Review and landing

Codex reviews this Claude-written spec before any code, as AGENTS.md requires. Before implementation, identify the LG-33 story, media and child-safety clearance for take A, or complete any missing review. Before merge, confirm the delivered encode and poster preserve that clearance.

This docs-only PR requires exact-head spec clearance, link/content checks and `git diff --check`; LG-34 stays in build. The separate runtime PR, which Codex builds and lands, requires independent exact-head Claude clearance, deployment verification and the release receipt.

## Not in scope

Shared film framework; changes to 299's Town film or other players; Act III story text or still; engine-world integration of this film; take B; any later-act film.
