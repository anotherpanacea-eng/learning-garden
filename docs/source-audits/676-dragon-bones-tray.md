# 676 · Bramble’s curiosity tray: sources and representation

Source audit for [spec 676 §8](../specs/676-dragon-bones.md#8-sources-and-representation), written before the build on 2026-12-18. It logs every claim the tray makes about real things and the two photographs it uses. Rights and framing follow Codex’s photo check on PR 659 (review of `7e148166`). This is a documentary review by Claude and Codex, with no outside palaeontologist sign-off. Pages were read through their records and search summaries on 2026-12-17 and 2026-12-18.

## The museum tooth

| Field | Value |
| --- | --- |
| Object | Smithsonian National Museum of Natural History, Department of Paleobiology, **USNM PAL603855** ([object record](https://www.si.edu/object/nmnhpaleobiology_11769142)) |
| What it is | Part of a *Tyrannosaurus rex* tooth. The record identifies the animal; nothing in the tray infers the species from looking. |
| Where found | Montana, United States (from the record) |
| Media | **NMNH-USNMPAL6038551**, image 1 only ([full frame at 1600 px](https://ids.si.edu/ids/iiif/NMNH-USNMPAL6038551/full/1600,/0/default.jpg)). The printed number on the photograph matches the record. The record’s third image shows 603856 and is excluded. |
| Rights | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) on this image |
| Credit | Smithsonian National Museum of Natural History, Paleobiology, USNM PAL603855 |
| Local file | `dist/world/content/tray-photos/museum-tooth.jpg`: the full frame, scaled from 1600 × 858 to 1200 × 644 and recompressed. No crop. |
| Glass | Bounded so the lens samples only the tooth and its label, never the ruler along the bottom. |

**Labelling.** The photograph shows the original specimen, not a cast, so the spec’s working name “the tooth copy” becomes **the museum tooth** throughout. The tray says nothing about a cast, an intact root, how it broke or who found it.

**Card text** (what the player reads):

> Part of a T. rex tooth, found in Montana in the United States. The Smithsonian looks after it. T. rex lived long before any people.

**Grown-up note** (one number, about the animal, never about this tooth): “T. rex lived near the end of the Cretaceous, about 66 to 68 million years ago.” Sources: [AMNH, 7 questions about T. rex](https://www.amnh.org/dinosaurs/tyrannosaurus-rex) (the very end of the Late Cretaceous) and the [Smithsonian T. rex fact sheet](https://si.edu/es/newsdesk/factsheets/tyrannosaurus-rex) (about 66–68 million years ago). The tray never gives the age of this tooth.

**Named looks**, measured from the top left of the full image and checked against the photograph:

| Look | Point | Text | Visible in the frame |
| --- | --- | --- | --- |
| The row | (0.34, 0.36) | “Tiny bumps run in a row.” | Yes: the serrations along the upper edge |
| The crack | (0.51, 0.48) | “A dark crack cuts across the tooth.” | Yes: the large crack through the middle |

The saw-edged rim is visible, so **Famous Dinosaur Species** is touched with one species and one visible feature, as §9 allows. The other species stay open.

## The footprint card (return within the visit)

| Field | Value |
| --- | --- |
| Record | U.S. Geological Survey, [Dinosaur Tracks](https://www.usgs.gov/media/images/dinosaur-tracks) ([original](https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/Animals_SignsStructuresEtc_TracksTrails_00011.jpg), 1800 × 1350) |
| What it shows | Dinosaur tracks in the Jurassic Moenave Formation (from the record) |
| Rights | Public domain (USGS) |
| Credit | United States Geological Survey |
| Local file | `dist/world/content/tray-photos/footprints.jpg`: cropped to x 600, y 468, w 1120, h 840 (two prints, as checked), then scaled to 960 × 720 and recompressed |
| Maker | Not named. The card never links the prints to the T. rex tooth. |

Named looks, relative to the crop: **The toes** (0.53, 0.79) “Three toes pressed into the mud.” and **The next print** (0.35, 0.23) “Another print, a step further on.”

**Question on the card:** “What was left behind?” The distinction comes from the [National Park Service](https://www.nps.gov/subjects/fossils/body-fossils.htm): body fossils are parts of the living thing, such as bones and teeth, while trace fossils such as footprints record what it did. The tooth was part of an animal. The print records something an animal did: it walked here.

## Drawn things, not sources

- **Ember’s scale** is drawn in code from Ember’s mint colours. Ember says she is a story dragon every time the scale is stamped. Dragons are labelled fiction (spec 666 §7).
- **The marsh stone** is drawn in code. It is Willowbank fiction and stands for no real find. Nobody in the scene says what it is. Bramble keeps it as “a lovely stone for now”.
- **The heron** in Show me is the game’s own drawing (`drawHeron`, bird 0), rendered at 768 × 576 with scale 2 and the bird translated to (192, 270) so the crown and toes clear the frame. Grey herons are real and alive today.
- **The dragon egg** is the atlas `egg` stamp, a story object.

## Ribbon

“Not to scale. Each fold hides a very long stretch of time.” The tags give only order: last market day, the storm, the first market at Willowbank, the first people, three folds, then the T. rex. “Long before any people” follows the AMNH and Smithsonian dates above; no number appears on the child’s side.

## What stays open

- [The three independent content reviews and resolutions](../reviews/676-independent-content-review.md) are filed separately.
- Whether the offered sign should last overnight (`story.sign`). The build uses §6’s visit-only fallback until the owner decides.
