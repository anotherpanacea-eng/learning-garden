# 623 · Both Ways Across Willow Bridge, in motion

Proposed 2026-12-12 for fleet card LG-34. A bounded optional presentation at the built Act III ending ([326](326-both-ways-across-willow-bridge.md)), following [299](299-town-film.md)'s contract for the Act II Town film. It adds no chapter, assessment, player framework, saved field or story trigger.

## Authority and scope

- **Card LG-34** (admitted 2026-11-09): "Optional silent film after Send the seedlings up the river, with transcript, poster still and complete still/text fallback; released with a receipt." Same contract as 299: no viewing record; the film stops before Page 3.
- **Owner, 2026-11-09:** picked LG-33 take A. **Owner, 2026-11-19:** finish LG-34; it is exempt from the Learning Garden pause because it completes work already done. The play-first moratorium therefore does not apply to this spec.
- **326, line 18:** "The still/text ending is the complete delivery; a future film (card LG-28) enhances this same ending and never decides eligibility."
- **Film brief:** [films and songs, section 2](../content/films-and-songs-2026-10-24.md) (reconciled 2026-10-31, card LG-28): where it plays, what it must not answer, and the stop before **Read the third page**.
- **Since 2026-12-11** Home opens the engine world and the Willowbank Library opens the earlier After the Storm app, where this ending lives. This spec changes neither.

**Learning capability:** none. This is story presentation, so there is no Jane or Marble reuse, no Marble topic, no spec 49 teaching encounter and no prerequisite crosswalk. In the six acts it marks the Act III ending (spec 120's reciprocal exchange with Vadoalto); it supplies no lesson.

## Problem and delivery

The built ending at `#almanac/both-ways` shows one still, Short or Longer text, a season line, a listening option and **Read the third page**. Add a tap-to-play native video to that page. Keep everything already there. Show the film invitation only when `actThreeView(state).ended` is true. The film never earns an ending, page, offer or skill, and it never reveals Page 3: the third page and Nuria's recognition of Hollis's handwriting stay in the game. It is a fixed fictional morning, not a picture of the learner's own receipts.

Placement: after the reading and listening option, before **Read the third page**, so the reveal stays the page's primary action.

## Asset and format

- **Source:** the owner-picked take A, `lg33-take-a.mp4`, in the owner's media archive (LG-33 folder `lg33-act3-recut-2026-11-01`). Probed 2026-12-12: H.264, 1280x720, yuv420p, 30 fps, 52.000 s, no audio stream, 21.4 MB. The original stays in the archive.
- **Delivery:** `dist/assets/both-ways-film.mp4`, `.vtt` and `both-ways-film-poster.jpg`, same origin. A web copy is re-encoded with unchanged 52 s duration, 1,560 frames, picture order, 1280x720 and 30 fps; H.264, yuv420p, faststart, no audio. A trial encode at x264 `-preset slow -crf 23` gave 2.7 MB (the Town film is 5.2 MB), so 299's bounded whole-file download applies unchanged. Inspect quality and actual decoding of the delivered bytes; a header check is not decoding proof.
- **Poster:** the "Both ways" key frame (about 26 s), which matches 326's still composition.
- **Captions:** six cues from take A's SRT; exact text and windows in [623 text](../content/623-both-ways-film-text.md). Burned-in captions already match the SRT character for character (LG-33 receipt). The VTT copies those windows.
- **Silent:** no Sound control and no narration claim. No third-party Motion runtime, fonts, telemetry or remote request. Credit line as 299's, with the lettering face confirmed from the Motion source before release.
- **Language:** the only non-English words are *La Garza* on the hull and «¡Pan, cestas, miel!» in a caption, both already panel-resolved (117 and 326 panels). The transcript marks the Spanish with `lang="es"`, as `act-three-ui.mjs` already does for that phrase.

## Component

A small Act III-specific `dist/both-ways-film.mjs`, adapted from `dist/town-film.mjs` and scoped Act III styles. It is a separately reviewed copy of 299's tested adapter, not a shared media framework, and it does not touch the Town, Mill, Lift or Water players or the HTML iframe films. No new FILMS key, filmSeen flag, notebook schema, exposure record or persistent setting. Playback makes zero save calls.

Exports: `bothWaysFilm()`, `bindBothWaysFilm(root, live)`, `stopBothWaysFilm()`. `endingPage` renders `bothWaysFilm()` only when `v.ended`; `bindActThree` calls `bindBothWaysFilm` with its existing current-root and owner predicate; `app.mjs` calls `stopBothWaysFilm()` beside `stopTownFilm()` before every render.

## Interaction and lifecycle

As 299, including its hosted transport repair, with these names:

- Collapsed **Watch the film** button (`aria-expanded`, `aria-controls`) reveals an inline player. No video src, poster fetch beyond the poster attribute, or preload before activation.
- One whole-file fetch after Watch, **Loading the film…** status, then a temporary Blob URL as the native source. Teardown aborts a pending fetch, removes the source and revokes the URL once. A non-OK or network failure leaves a visible message and Watch enabled to retry.
- Native controls and `playsinline`, plus visible 44 px **Play**/**Pause**, **Replay** and **Hide film**. Play resumes; Replay resets to zero; Hide pauses, keeps `currentTime` within the visit and returns focus to Watch; Escape inside the player does the same. Ending leaves the last frame and Replay; it never advances the story.
- Opening **Read the film transcript** pauses the film. The transcript is always available, including before playback and after any failure.
- A current-caption paragraph outside the picture, derived from the local VTT with no `aria-live` stream; it keeps the last cue at the end and reserves space in gaps. The native track starts hidden. If the track fails, the paragraph points to the transcript.
- No autoplay on navigation, reload or return, whatever the motion preference. Route change, explorer replacement, hidden document and `pagehide` pause playback; a hidden return never resumes by itself. Detached controls and late play promises cannot restart playback or change the view.
- **Read the third page**, the frame/page amount controls, listening and the back link stay usable while the film is open, loading or failed. Pressing Read the third page tears the film down through the normal render.

Copy (child-facing, checked by `scripts/check-child-copy.mjs`): **Watch the film**; **Play**; **Pause**; **Replay**; **Hide film**; **Read the film transcript**; description "A silent illustrated morning at the landing: traders from Vadoalto, Bramble's knot on the seedling crate, and Nuria at the flood post."; failure "The film could not play here. You can read its transcript and continue the story."; caption failure "Live captions are unavailable. Read the full transcript below."

## Verification

- **Source checks:** new `test/both-ways-film-checks.mjs` (found by the runner): six exact cues and windows matching the VTT and transcript; invitation only when `ended`; no notebook writes and no story mutation from any film path; no change to the Town and other film modules; asset paths local. Add `dist/both-ways-film.mjs` to `scripts/check-child-copy.mjs`.
- **Browser:** new `test/both-ways-film-browser.py` (Python Playwright, Chromium) at 320, 820 and 1024: unreached ending shows no film; an ended Act III shows Watch; no media request before Watch; load, play, caption text, pause, replay, hide and resume, Escape, transcript pause; fetch 503, undecodable bytes, missing VTT, departure during download (fetch aborted), stale controls after re-render; **Read the third page** works with the film open; no save calls from playback. Keep `test/act-three-browser.py` and the Town film suites passing.
- **Media:** probe and fully decode the delivered MP4; inspect sampled frames from all six shots and the last 2 seconds for the page-stays-on-the-sill rule.
- **Runner:** `node scripts/run-checks.mjs` once on the candidate integrated with current `main`.
- Not established by these checks: physical iPad and Safari behavior, screen-reader speech, and continuous human viewing.

## Review and landing

Independent spec review from the other vendor (Codex) precedes code, as AGENTS.md requires. A separate story and media check of the delivered frames against the brief's "must not answer" list precedes merge. Exact-candidate review of the build by the other vendor precedes landing. The card note says Codex builds and lands; Codex also deploys and records the release receipt, after which card LG-34 can move.

## Not in scope

Shared film framework; changes to 299's Town film or other players; Act III story text or still; engine-world integration of this film; take B; any later-act film.
