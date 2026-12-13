# 634 · Both Ways Across Willow Bridge, in motion

Proposed 2026-12-12 for fleet card LG-34. Revised the same day for the world Home. A bounded optional presentation of the Act III ending, *Both Ways Across Willow Bridge*. It adds no chapter, assessment, player framework, saved field or story trigger.

**Build status: on hold.** The owner ruled on 2026-12-12 that LG-34 waits until the new Home settles. The first version of this spec merged by oversight (PR 569) while that hold stood. The owner then asked for this revision so the film fits the new Home. Nothing here is built or deployed, and the hold still applies to every part below.

## What changed with the new Home

The first version assumed the old app was the front door. Since 2026-12-11 it is not:

- **Home opens the world** at `/world/` ([617](617-world-home-cutover.md)). The old app now lives behind the Willowbank Library door at `/library.html`, and needs a connection from the world ([616](616-world-library-door.md)). The built Act III ending is at `/library.html#almanac/both-ways`.
- **The world farm owns the world story** (owner, 2026-12-12; [627 §5](627-six-act-story-in-the-world.md#5-owner-decision-which-save-owns-the-story), option A). The Library keeps its own independent story on the explorer save. Nothing passes between them except the future one-time copy that 627 describes.
- **Films in the world are found objects**: a screen or a magic lantern the player chooses to watch, never a cutscene before first play ([610 §7](610-world-on-an-engine.md#7-story-in-the-world)). A [620 §7](620-world-core-split.md#7-declarative-cutscenes) cutscene stays under 20 seconds. This 52-second film is therefore always an explicit choice, never a cutscene step.
- **The world works offline** from a verified generation, and its films ship as local files in that list ([620 §7](620-world-core-split.md#7-declarative-cutscenes), rule 4). The root launcher worker never stores films ([617](617-world-home-cutover.md#offline-root-and-rollback)).
- **The world has no Act III yet.** [627 §3](627-six-act-story-in-the-world.md#act-iii-beyond-willow-bridge-5-slices) counts the world's Act III ending, page 3 and this film among the five Act III slices, and §4 counts one shared "film playback in the world" slice. Those come after the story save, Act I and Act II.

So the film now has two homes, built as two parts from one set of files:

| Part | Where | When it can be built |
| --- | --- | --- |
| **A. World** (primary) | The world's Act III ending on a farm whose own story has reached it, and afterwards a found-object rewatch | After the hold lifts and the world Act III ending slice exists |
| **B. Library** (optional) | The built 326 ending at `/library.html#almanac/both-ways` | After the hold lifts; independent of Part A |

The owner chooses whether Part B is built at all. Part A can ship and pass review on its own. Whichever part ships first supplies the shared media. The files enter the world offline list only with Part A.

## Authority and scope

- **Card LG-34** (admitted 2026-11-09): "Optional silent film after Send the seedlings up the river, with transcript, poster still and complete still/text fallback; released with a receipt." Same contract as [299](299-town-film.md): no viewing record; the film stops before Page 3.
- **Owner, 2026-11-09:** picked LG-33 take A. **Owner, 2026-11-19:** finish LG-34. **Owner, 2026-12-12:** hold until the new Home settles, then this revision.
- **326, line 18:** "The still/text ending is the complete delivery; a future film (card LG-28) enhances this same ending and never decides eligibility." The world's Act III ending inherits that rule: its own still and text are the complete delivery and the film only enhances it.
- **Film brief:** [films and songs, section 2](../content/films-and-songs-2026-10-24.md) (reconciled 2026-10-31, card LG-28): where it plays, what it must not answer, and the stop before **Read the third page**.
- **World rules:** [610 §§3, 7 and 8](610-world-on-an-engine.md), [620 §7](620-world-core-split.md#7-declarative-cutscenes), [627 §§3 to 5 and 8](627-six-act-story-in-the-world.md).

**Learning capability:** none. The film presents the existing reciprocal exchange (spec 120's exchange with Vadoalto at the Act III ending) and adds no teaching encounter, topic candidate, learning evidence or prerequisite. See [Pre-spec checks](#pre-spec-checks).

## Shared asset set

Both parts play the same files. There is one delivered copy, under the world's scope so the world worker can list and verify it:

- `dist/world/films/both-ways.mp4`, `both-ways.en.vtt` and `both-ways-poster.jpg`, same origin.
- The Library adapter fetches the same URLs. A Library page is outside the world worker's scope, so its request goes to the network, which the Library already needs.
- No second copy under `dist/assets/`.

## Part B. The Library ending

The built ending at `/library.html#almanac/both-ways` shows one still, Short or Longer text, a season line, a listening option and **Read the third page**. Add a tap-to-play native video to that page. Keep everything already there. Show the film invitation only when `actThreeView(state).ended` is true for the explorer save. The film never earns an ending, page, offer or skill, and it never reveals Page 3: the third page and Nuria's recognition of Hollis's handwriting stay in the game. It is a fixed fictional morning, not a picture of the learner's own receipts.

Placement: after the reading and listening option, before **Read the third page**, so the reveal stays the page's primary action. The component, interaction and verification sections below describe this part, with the Library at `/library.html` in place of the old root.

## Part A. The world ending

The world's Act III ending is its own slice under 627, with its own spec and review. This part sets the rules the film must keep there. The ending slice may adjust placement and wording but not these rules.

- **Where.** When a farm's own story has reached the Act III ending, the ending scene offers **Watch the film** after its own still, text and listening, before **Read the third page**. The world presents the film as a found object, such as a magic lantern shown at the landing. Afterwards the film can be watched again from one fixed found place in the world for that farm, without replaying the ending. [610 §7](610-world-on-an-engine.md#7-story-in-the-world) names the Story Loft screen and a magic lantern in the library. Prefer the Story Loft screen proposed for the first show in [PR 617](https://github.com/anotherpanacea-eng/learning-garden/pull/617). If that place does not exist yet, the ending slice names one reachable world location. Rewatch never requires a Library visit or a prior viewing. A screen showing a film also explains a difference in drawing style between the film and the painted world, so the Motion art need not match world sprites.
- **When.** The invitation reads the farm's story state only (627 option A). A farm whose story has not reached the Act III ending shows no film and no hint of it, even after the courier’s letter or a completed Library exchange. Nothing is read from explorer saves or the Library. The future one-time story copy carries story fields only; whatever it copies, the film follows the farm's story as copied and stores nothing of its own.
- **Never a cutscene.** No autoplay on arrival, after the ending, on reload or on return. The film is not a 620 cutscene step and is not chained after one. A 620 cutscene in the same scene ends before the invitation appears.
- **No state.** Watching, pausing, finishing or hiding the film writes nothing to the farm. It adds no `progress.story` field, flag or count, and never changes the day, errands, sleep or the story. The story's own actions save through the ordinary farm update as before.
- **Offline.** When Part A lands, the three files join the world's verified generation, like other world assets. The delivered MP4 stays at or under 6 MB (within 620's 10 MB aim). A farm with a warmed generation plays the film with the host off. The ending, transcript and Page 3 action work without a media fetch during play. Keep the transcript in the content pack so a lost VTT cannot take it away.
- **Presenter.** Use the transport rules below and the tested precedent in `dist/town-film.mjs` for a world-local presenter. It runs in an HTML panel over the paused world, like other world panels, and stops world input while open. Closing it in place returns focus to the live invitation and leaves the hero where it stood. Navigation or a farm switch gives the new view control of focus. If 627 §4's shared "film playback in the world" slice exists by then, use it instead and keep these rules. Do not build a general film framework only for this film.
- **Copy.** Player-facing world copy goes in a world content pack, keyed by code, using the text in [634 text](../content/634-both-ways-film-text.md). The world spoken guide ([631](631-story-and-guide-voices.md)) does not narrate the film; it stays silent.
- **Story agreement.** 627 §6 notes that the world's Nuria and Léon glimpses come before Act III. The film shows Nuria walking to the mill and reading the flood post. The world Act III slices must leave that morning consistent with what the farm has already seen, and the media review (below) checks the film against the world's Act III script once it exists.

### Offline recovery checks for Part A

Exercise these separately using the [world worker](../../scripts/world-offline-worker.template.js). Its installation verifies every listed file before committing a generation. A failure during installation can occur before the player ever opens the film.

1. **First install.** In a fresh browser, interrupt the MP4 transfer during installation. Expect no offline-ready indication. With the world open online, verify the transcript and Page 3 still work. Restore the network and complete the install.
2. **Update.** Start with a working generation and saved farm. Corrupt one film asset in a different generation. Verify the update fails and the previous generation still opens that farm offline after closing and reopening the game. Reconnect, restore the correct bytes and retry the update. Confirm the new generation is ready.
3. **Loss after install.** Warm the new generation, remove only the cached MP4 and disconnect. Open Watch in a fresh visit. Expect the media failure text, readable transcript and a usable Page 3. Reconnect, use the existing repair path and retry Watch. Disconnect again and play from the repaired cache.

## Asset and format (both parts)

- **Source:** the owner-picked LG-33 take A, `lg33-take-a.mp4`, 21,394,824 bytes, SHA-256 `78900c636d6c8f02efff0a8dc9728d287cdc773ace1603bf41a1cbc526e13ba1`. Its archive location is in the private handoff, not this repo. Probed 2026-12-12: H.264, 1280x720, yuv420p, 30 fps, 52.000 s, no audio stream, 21.4 MB. The original stays in the archive.
- **Delivery:** the shared asset set above. A web copy is re-encoded with unchanged 52 s duration, 1,560 frames, picture order, 1280x720 and 30 fps; H.264, yuv420p, faststart, no audio. 299's bounded whole-file download applies unchanged; the delivered MP4 must be at most 6 MB. Inspect quality and actual decoding of the delivered bytes; a header check is not decoding proof.
- **Poster:** the "Both ways" key frame extracted at 26.000 s, which matches 326's still composition. The burned-in caption "Each town sends something." is on it.
- **Captions:** six cues from take A's SRT; exact text and windows in [634 text](../content/634-both-ways-film-text.md). Burned-in captions already match the SRT character for character (LG-33 receipt). The VTT copies those windows.
- **Silent:** no Sound control and no narration claim. No third-party Motion runtime, fonts, telemetry or remote request. Credit line: "Original After the Storm film made with Claude Motion." (No font is named: the LG-33 receipt does not record one.)
- **Language:** the only non-English words are *La Garza* on the hull and «¡Pan, cestas, miel!» in a caption, both already panel-resolved (117 and 326 panels). The VTT stays plain text. The transcript `<li>` wraps `¡Pan, cestas, miel!` inside the guillemets in `<span lang="es">`, as `rich()` in `act-three-ui.mjs` does. The current-caption paragraph is built with DOM nodes (text nodes plus that span), never `innerHTML` from the VTT.

## Component (Part B)

A small Act III-specific `dist/both-ways-film.mjs`, adapted from `dist/town-film.mjs`. New `.both-ways-film*` rules go in `dist/act-three.css`, and the controls use the existing `a3-controls` class. It is a separately reviewed copy of 299's tested adapter, not a shared media framework, and it does not touch the Town, Mill, Lift or Water players or the HTML iframe films. No new FILMS key, filmSeen flag, notebook schema, exposure record or persistent setting. Playback makes zero save calls.

Exports: `bothWaysFilm()`, `bindBothWaysFilm(root, live)`, `stopBothWaysFilm()`. `endingPage` renders `bothWaysFilm()` only when `v.ended`. `bindActThree` calls `bindBothWaysFilm(root, live)` after its local `live` predicate is defined (it covers root, owner, notebook, route and the welcome film); the film tests `live` against its host section, never a control inside the collapsed panel, because `live` rejects elements inside `[hidden]`. In `app.mjs`, stop both film adapters before each render replaces the current view. Preserve the existing Town suite. The adapter takes its file URLs from the shared asset set and never registers or talks to a service worker.

## Interaction and lifecycle (both parts)

Adopt 299's transport behavior, including its hosted transport repair, with these names. Follow current AGENTS.md for deployment verification, and include Watch, playback and seeking in the touched-route smoke check.

- Collapsed **Watch the film** button (`aria-expanded`, `aria-controls`) reveals an inline player. No MP4 or VTT request from the page before Watch; the poster image may load. In the world, the worker's own generation install may fetch the files ahead of time; the page still waits for Watch.
- One whole-file fetch after Watch, **Loading the film…** status, then a temporary Blob URL as the native source. Teardown aborts a pending fetch, removes the source and revokes the URL once. A non-OK or network failure leaves a visible message and Watch enabled to retry.
- Native controls and `playsinline`, plus visible 44 px **Play**/**Pause**, **Replay** and **Hide film**. Play resumes; Replay resets to zero; Hide pauses, keeps `currentTime` within the visit and returns focus to Watch; Escape inside the player does the same. Ending leaves the last frame and Replay; it never advances the story.
- Opening **Read the film transcript** pauses the film. The transcript is always available, including before playback and after any failure.
- A current-caption paragraph outside the picture, derived from the local VTT with no `aria-live` stream; it keeps the last cue at the end and reserves space in gaps. The native track starts hidden. If the track fails, the paragraph points to the transcript.
- No autoplay on navigation, reload or return, whatever the motion preference. Route change, explorer replacement, hidden document and `pagehide` pause playback; a hidden return never resumes by itself. Detached controls and late play promises cannot restart playback or change the view.
- In the world, leaving the panel, opening the map, a farm change, sleep or the Library door each tear the film down first. A world tab that becomes hidden pauses, and never resumes by itself.
- **Read the third page**, the frame amount controls (Short/Longer), listening and the back link stay usable while the film is open, loading or failed. Read the third page and a frame-amount change both go through the normal save and render, which tears the film down and collapses it; `currentTime` is not kept across that. That save belongs to the amount control, not to playback.

Child-facing copy (controls, labels, description and failure messages) is authoritative in [634 text](../content/634-both-ways-film-text.md) and checked by `scripts/check-child-copy.mjs`.

## Verification

- **Fixtures, Part B:** reach the ended state with `actThreeSeed` and `actThreeHosts` from `test/act-three-checks.mjs`, or a direct `acts.III.ended: true` fixture, which 326 supports.
- **Source checks, Part B:** new `test/both-ways-film-checks.mjs` (found by the runner): the delivered VTT and the rendered transcript each match the six independently established cues and windows in 634 text, with the last cue ending at 51.900 (no docs-copy synchronization test); invitation only when `ended`; no notebook writes and no story mutation from any film path; asset paths local; delivered MP4 at most 6 MB. Register `dist/both-ways-film.mjs` in `scripts/check-child-copy.mjs` as `town-film.mjs` is.
- **Browser, Part B:** new `test/both-ways-film-browser.py` (Python Playwright, Chromium). One full journey at 820, opened at `/library.html#almanac/both-ways` and once through the legacy root address `/#almanac/both-ways` via the 617 launcher: unreached ending shows no film; an ended Act III shows Watch; no MP4 or VTT request before Watch; load, play, caption text, pause, replay, hide and resume, Escape, transcript pause; route change, explorer switch, hidden document and `pagehide` pause with no resume; reduced motion; fetch 503, undecodable bytes, missing VTT, departure during download (fetch aborted), stale controls after re-render. During a delayed fetch: Play and Replay stay disabled, Hide preserves the single request, completion cannot autoplay, and a fresh Watch reuses the download; hidden-document completion cannot autoplay; a rejected `play()` leaves recovery available; teardown revokes each created URL exactly once. Natural completion: let playback reach `ended`; the final caption stays visible, Replay works, the route and notebook are unchanged, and `ways-page-revealed` stays absent until Read the third page succeeds; **Read the third page** works with the film open; no save calls from playback. Layout, 44 px targets and no overflow sampled at 320 and 1024. Keep `test/act-three-browser.py`, `test/world-home-cutover-browser.py`, `test/world-library-browser.py` and the Town film suites passing.
- **Source checks, Part A:** in the world ending slice's checks: a synthetic farm without the Act III ending gets no invitation; one with it does; no farm write from any film path; the three files appear in the world generation with their hashes; copy comes from the content pack.
- **Browser, Part A:** in the world ending slice's browser suite, with synthetic farms: no film before the ending; no autoplay on reaching the ending, reload or return; Watch, play, caption, hide and focus return; the rewatch place opens the same film; map, farm change, sleep and Library door tear it down; the farm record is byte-for-byte unchanged after watching; warm the generation, stop the host and play the film offline; run the three [recovery checks](#offline-recovery-checks-for-part-a). Keep `test/world-offline-browser.py` and `test/world-library-browser.py` passing.
- **Presenter, Part A:** test independently even if Part B is never commissioned. Compare the six cues and transcript against the companion, including the marked Spanish and the last cue at natural completion. Check seeking, missing VTT, bad video bytes and a rejected Play.
- **Leaving the film, Part A:** reach Page 3 during a delayed fetch. In another run close the panel during loading, switch to a farm without the ending, and deliver the old response and pending play result. Verify abort, one revocation per created Blob URL, no stale image, text, sound or focus change, and unchanged story data on both farms from playback alone.
- **Media review.** Probe and fully decode the delivered MP4. The media reviewer watches the entire delivered film at normal speed against the story notes in [634 text](../content/634-both-ways-film-text.md). Once the world Act III script exists, also check the film against it. Then step through the last two seconds frame by frame to check the sheet. It lifts slightly and its edge stays on the sill. Nothing identifies it as Page 3, shows its contents or suggests handwriting recognition. Record who reviewed the film and what they checked. An automated decode alone cannot establish a viewing.
- **Runner:** `node scripts/run-checks.mjs` once on the candidate integrated with current `main`.
- These checks do not establish physical iPad or Safari behavior, screen-reader speech or how much of the film a player watched.

## Review and landing

Review the final amended specification independently before any code. Before implementation, identify the LG-33 story, media and child-safety clearance for take A, or complete any missing review. Before merging a runtime delivery, confirm the delivered encode and poster preserve that clearance.

This docs-only revision requires exact-head spec clearance, link/content checks and `git diff --check`. LG-34 stays in build and on hold. When the hold lifts, each part is a separate runtime PR: Codex builds and lands it, it needs independent exact-head Claude clearance, deployment verification and a release receipt. Part A lands with, or after, the world Act III ending slice.

## Pre-spec checks

- **Jane.** `LESSONS.md` at HEAD is [`a5c5a73`](https://github.com/kentlangley/Jane/blob/a5c5a7384cbb6decff698eb0b386067444a33dde/LESSONS.md), checked 2026-12-12 and unchanged from the pin used by specs 612 to 629. Its separation of authored content from presentation supports keeping the film's copy in a content pack and its captions in one VTT for both parts. Design reference only; no Jane code or text is used.
- **Marble.** `data/teaching-research.json` at HEAD is [`d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), checked 2026-12-12 and unchanged from the same pin. Nothing is reused: the film teaches nothing. The local `curriculum/marble/` subset is unchanged.
- **Strand families.** None. The film names no strand from [six-act-strands](../six-act-strands.md) as a candidate.
- **Teaching encounter and crosswalk.** The film adds no spec 49 §5 encounter, so no hard prerequisite in `curriculum/marble/dependencies.json` applies. Part B inherits [326](326-both-ways-across-willow-bridge.md)'s crosswalk unchanged. Part A inherits whatever the world Act III ending slice records.
- **Six acts.** It sits at the end of Act III, *Beyond Willow Bridge*, in [spec 49](49-six-act-curriculum.md) §4 and [spec 120](120-keeper-of-the-ways.md) §§5 to 7. Its job is the act's closing picture of the two towns sending something each way, just before page 3. It changes no act, chapter, page or ending. In the world it follows 627's act order, so it cannot appear before the farm's own Act III ending.
- **Not adopted.** No bosses, medals, gates or mastery labels. The invitation follows the story's own ending and locks nothing: the ending's still and text remain complete without the film.

## Not in scope

Building either part while the hold stands; a shared film framework beyond what 627 §4 commissions; changes to 299's Town film or other players; Act III story text or still; the world's Act III ending, page 3 or story save themselves (627 slices); narration or spoken captions; take B; any later-act film.
