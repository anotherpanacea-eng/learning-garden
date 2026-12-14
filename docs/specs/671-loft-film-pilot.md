# 671 · Eight seconds at the Story Loft

Pilot spec for factory order [SLICE-SPEC-loft-eight-seconds](../../factory/orders/loft-reshoot/SLICE-SPEC-loft-eight-seconds.json) in the [loft-reshoot batch](../../factory/orders/loft-reshoot/README.md). Claude Opus seat, written 2026-12-14. Fleet custody 1976. Number 671 was the next free number on `main` (`3bd5a0a`) and open branches. Codex's review kept it.

Inputs read at `3bd5a0a`. None of the order's input files changed since its pin `ead2721`: [take 2](../../dist/assets/town-film-take2.mp4), its [captions](../../dist/assets/town-film-take2.vtt), [loft-stage.mjs](../../dist/world/loft-stage.mjs), [celebration.mjs](../../dist/world/celebration.mjs), [670](670-the-first-show.md), [299](299-town-film.md) and the [art pass](../world-art-pass.md).

This spec plans one silent shot. It generates no media and changes no game file, save or film.

## 1. The shot as it is

Probed with ffprobe and per-frame luminance. Take 2 is 1280 × 720, 30 fps, 1,560 frames, no audio. The Story Loft shot is **exactly source frames 540 to 779**: hard cuts in at 540 (from Bramble's ribbon) and out at 780 (to the baker and Dot before a pink curtain). So the order's interval [00:18, 00:26) is the whole shot, 240 frames, with no partial neighbours to match.

| Local time | What take 2 shows |
| --- | --- |
| 0.0 to 1.5 s | A flat cartoon puppet theatre, small in the upper middle of a slate wall. A fox puppet (Pip) at the left of an arched bridge, a blue bird puppet at the right, a static sun. Six townsfolk seen from behind fill the bottom edge. No ducks. |
| 1.5 to 4.5 s | Ducks pop up one at a time among the townsfolk, five in all. The two puppets slide to meet at the top of the bridge. |
| 4.5 to 8.0 s | Puppets hold at the top. The ducks sit and bob slightly. |

There is no hat, no light change and no bow. Caption 4 is **burned in** as a cream box at the top right, about x 428 to 1240, y 20 to 98. It fades in over local frames 9 to 20 and out over 227 to 238, matching the VTT cue 00:18.300 to 00:25.900 (local 0.30 to 7.90 s).

So the comparison is less "the same eight seconds, restyled" than the first time the film shows what the game's show actually is: Dot's cap flying, landing as a boat, the bow, and the uninvited ducks.

## 2. What the pilot shows

The game's own stage, in the painted Willowbank look, playing the town's first show once while the ducks arrive. Rendered from a **copy** of `paintShow` in `loft-stage.mjs` at `3bd5a0a`, with the existing atlas stamps (`fox`, `marsh` heron, `willow`, `mill`). Dot is the code-drawn ladybug puppet in her blue postmaster cap. Pip is the fox puppet on a stick. The heron stays in the backdrop, the part "nobody can quite explain".

**Town story, any farm.** The show uses the fixed order light, hat, bow (`fixed` in `loft.mjs`), with no spoken line, no cue plaques, no magpie and no Mira. Nothing shows a player's cue order, line or offer, so the shot means the same on a farm that skipped the Loft. Silent, as all of take 2 is.

### Frame plan

Local frames f = 0 to 239 at 30 fps (source frame = 540 + f). `t` is the `paintShow` timeline in `play` mode. Its three cues take a third each, so t = 0 to 1/3 is the light, 1/3 to 2/3 the hat, 2/3 to 1 the bow. The driver sets `t` per frame by linear interpolation within each segment:

```
t(f) = 0                      for f ≤ 30
     = (f − 30) / 87          for 30 < f < 59    (light, reaches 1/3 at 59)
     = 1/3 + (f − 59) / 180   for 59 ≤ f < 119   (hat: flight = (f − 59) / 60)
     = 2/3 + (f − 119) / 180  for 119 ≤ f < 179  (bow: bow = (f − 119) / 60)
     = 1                      for f ≥ 179
```

With the painter's own breakpoints this gives: cap in the air 60 to 91, on the water 92 to 102, returning 103 to 118, back on Dot from 119. Pip's hop 73 to 95. Droplets 91 to 102. Bow 120 to 179.

| Frames | Time | Action | `t` |
| --- | --- | --- | --- |
| 0 to 29 | 0.00 to 1.00 | Hard cut in. Night backdrop, lamp unlit. Dot (cap on) and Pip in place. Front row empty. Caption fades in from frame 9. | 0 |
| 30 to 59 | 1.00 to 2.00 | **Light.** The lamp swings and glows, the backdrop cross-fades to sunset, the beam comes down. | 0 to 1/3 |
| 60 to 119 | 2.00 to 4.00 | **Hat.** The cap leaves Dot's head (60 to 91), arcs right and splashes into the river by the footbridge (droplets 91 to 102), while Pip hops (73 to 95). It floats as a boat (92 to 102), then springs back on a higher arc (103 to 118) and is on Dot's head from 119. **First duck** waddles in from the right edge to the outer right seat (64 to 94), seated just as the cap lands. **Second duck** to the outer left seat (90 to 120). | 1/3 to 2/3 |
| 120 to 179 | 4.00 to 6.00 | **Bow.** Dot bows, Pip answers, confetti falls. **Third duck** (smaller) to the inner right seat (116 to 146). Seated ducks bob once in turn. | 2/3 to 1 |
| 180 to 227 | 6.00 to 7.57 | **Delight.** The smallest duck comes in late (186 to 212) and squeezes into the inner left seat, as the stage code's own comment promises. All four bob and flap twice, offset by 0.18 as now. Confetti keeps falling. | 1 |
| 228 to 239 | 7.60 to 8.00 | Hold the settled stage for the cut. Caption fades out 227 to 238. Hard cut out at source 780. | 1 |

Seat positions, sizes and wing motion are the painter's own: x = 420 ± (319 − 91 i), y = 411 + 12 i, scale 1 − 0.2 i. A waddle is the duck drawing translated along the apron with ±0.12 rad rock at 4 Hz and a 6-unit bounce. Ducks enter from off-frame and never cross the stage picture.

### Framing at 1280 × 720

The stage canvas is 840 × 446 units. Draw it at **scale 1.4, offset (52, 85)**, so it fills x 52 to 1228, y 85 to 709. Fill the 52-pixel side bands and the 85-pixel top band with the auditorium dark (`#3e1d30`) and the 11-pixel band at the bottom with the apron colour.

This keeps the caption box clear. The text box ends at y 98, and the exclusion zone runs to y 104. The lamp body, gold rim included, reaches no higher than about y 106.9, at the top of its swing near frame 43 (with offset 80 it would reach 101.9, inside the zone). Only its cord and soft glow pass behind the box. The cap's centre peaks at about y 257 going out and y 273 coming back, and its top edge never rises above about y 195. The ducks sit at about y 585 to 709. The cap, the ducks and the lamp body never pass under the caption box.

### Copy changes to the painter

Work on a copy kept with the pilot's source in the private media archive, never in `dist/`. Allowed changes, each recorded as a diff against `3bd5a0a`:

1. Do not draw the cue plaques (they are game controls, not part of the show).
2. Draw the four ducks from a supplied function with per-duck x, presence, bob and rock, so they can enter and applaud after the bow ends. Keep the duck drawing itself unchanged.
3. Let the driver set `t` per frame from the table above.
4. Let the confetti phase run on past the bow (today it is tied to `bow` and would freeze in mid-air after frame 179).

No other change to shapes, colours or stamps.

### Caption

Reproduce caption 4 exactly once in the pilot, burned in like the original, so a side-by-side shows the same lettering in the same place. Take the fully opaque box from source frame 660 (crop x 428 to 1240, y 20 to 98, check the bounds by eye) and composite it with the same opacity per frame as the original. Do not set the text in a guessed font. Do not also add the VTT track to either clip in the comparison. The in-game player shows VTT text outside the picture ([299](299-town-film.md)), which matches both versions.

## 3. Continuity

- **Into the shot.** Shot 3 is a flat outdoor scene with Bramble and Pip. The pilot cuts to a painted theatre. The style jump in and out is the main thing the owner is judging, so keep hard cuts as in take 2 and do not soften them with a dissolve.
- **Out of the shot.** Shot 5 is Dot and the baker before a pink curtain ("The baker asks Dot something"). The pilot ends with Dot centre-left in her cap and a red velvet curtain, which leads into it.
- **Pip's ribbon.** Shot 3 ties a ribbon on Pip. The fox stamp has a blue scarf and no ribbon. Leave it: the puppet is not Pip himself, and adding a ribbon would be new art.
- **Whose hat.** The Loft copy says "Pip has one hat" (`loft.mjs` line 130), but the stage draws the cap on Dot, and spec 120 makes the cap Dot's postmaster hat. The pilot follows the drawing. Codex or the owner should settle the copy separately. It is not part of this order.
- **Ducks.** Take 2 has five ducks among six townsfolk. The game's Loft has four ducks and no townsfolk. The pilot uses the game's four. The ducks are the audience, and their delight is the payoff.
- **Celebration.** The in-game curtain call (`mode: 'party'`) adds lanterns, the baker and the magpie. That is the curtain call after the show, so none of it appears here.

## 4. Assets

**Reuse.** `paintShow` and its code-drawn Dot, cap, lamp, curtains, river, footbridge, confetti and ducks. Atlas stamps `fox`, `marsh`, `willow` and `mill` from `dist/world/art/willowbank.png`. The caption box from take 2 frame 660.

**New.** Only motion: the frame driver, duck entrances and applause. No new drawings.

**Missing inputs.** None for the pilot itself. Before ART-GEN dispatch, Codex owes the reviewed prompt revision and manifest entry the order names.

**Reference still.** Since the pilot can be drawn entirely from approved game art, a generated keyframe is optional. A render of local frame 96 (cap floating as a boat, first duck just seated) can serve as the style reference. If Codex still wants a Nano Banana 3 composition for the owner to choose from, use this prompt with the art-pass rules (no real child, no named games, one take, keep the original):

> Match the style of the attached image exactly. A painted toy puppet theatre seen straight on, in cozy storybook game art: deep red velvet curtains with gold trim, a turned wooden apron, a hanging brass lantern glowing warm. On stage, a sunset backdrop over a river and an arched wooden footbridge. Left: a ladybug puppet in a blue postmaster's cap with a gold envelope badge, holding a letter. Right: a fox puppet in a blue scarf on a stick, mid-hop. The ladybug's cap floats upside down on the river like a little boat. Front row at the bottom: one yellow duckling waddling in from the right edge, three empty seats. The top fifth of the image is plain dark theatre wall with nothing in it. 16:9. No text, no border, no people.

Attach a render of `paintShow` at `t = 0.55` (the cap on the water) as the "attached image".

## 5. Comparing at phone size

Extract the original without re-timing, then check both clips:

```sh
ffmpeg -i dist/assets/town-film-take2.mp4 -vf "select='between(n,540,779)',setpts=N/30/TB" -an -r 30 original-540-779.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate pilot-01.mp4   # 240, 1280, 720, 30/1
ffprobe -v error -show_streams -select_streams a pilot-01.mp4   # prints nothing
```

Make three review files, all silent:

- **Separate clips** at full size.
- **Portrait phone:** original above pilot, each scaled to 390 px wide (`[0]scale=390:-2[a];[1]scale=390:-2[b];[a][b]vstack`).
- **Landscape phone:** side by side, each 422 px wide (`hstack`), so the pair fits an 844 px screen.

At 390 px the cap is about 40 px across and the caption text about 10 px tall, the same as take 2. View on a real phone with sound off, and also with each shot cut into its neighbours (source frames 510 to 809) so the hard cuts can be judged.

Review questions for the owner, as the batch README asks: does the hat's flight and landing read? Do the late ducks get a laugh? Does the shot feel continuous with the game, and with the flat shots either side?

## 6. Checks for the SLICE-BUILD order

- 240 frames, 1280 × 720, 30 fps, no audio stream, H.264 yuv420p (decode a frame, do not trust the header alone).
- Caption 4 present once, fading in over local 9 to 20 and out over 227 to 238. Cap, ducks and lamp body (gold rim included, cord and glow excepted) clear of x 428 to 1240, y 20 to 104 on every frame. Verify with a mask check on the rendered frames, looking especially at the lamp near frame 43.
- Cap leaves Dot at frame 60, is on the water from frame 92 to 102, back on Dot at frame 119. First duck seated by 94. Smallest duck enters after 180.
- The painter-copy diff contains only the four allowed changes.
- Take 2 master, poster, VTT, transcript, credits and source project untouched (checksums before and after).

## 7. Teaching boundaries

Refreshed 2026-12-14: Jane `LESSONS.md` head [`c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) and Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json). Both are unchanged since 666 and 670. This film teaches nothing and claims no topic, so no Marble topic is a candidate and the hard-prerequisite crosswalk against the pin `96a7933` (and the supplement in PR 635) has nothing to check. Spec 49 §5: the film is not a teaching encounter. It is an optional town scene, watched explicitly, with zero saves ([299](299-town-film.md)). The Loft's five tests stay in the game ([670](670-the-first-show.md)). Spec 120: the first show stays Act II chapter 4, and Dot is asked to stay at the curtain call, which is the next shot. The heron keeps its unexplained part.

## 8. Decisions and open items

Codex's review of `c42c2fa` (2026-12-14) recommended:

1. Keep number 671.
2. Use a frame-96 render as the reference before commissioning any keyframe.
3. Keep Dot's cap as drawn. Track the "Pip has one hat" copy as a separate fix.
4. Keep the game's four ducks.
5. Leave the neighbouring shots for the decision after the comparison.

These are planning recommendations. The owner still chooses after the comparison.
