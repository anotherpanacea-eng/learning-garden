# Willowbank art

The [painted preview](../../../docs/specs/622-painted-valley.md) uses a local sprite sheet. The atlas is a selection for play and review. Publication still needs the owner's art decision.

- The farmhouse, traveller, broken and repaired barn, apple tree, willow, acorn, moonpetal, fox, cauldron, shell, mushroom and café are original Gemini illustrations for this world. The prompts asked for Nano Banana 3 in Gemini and used the [project art brief](../../../docs/world-art-pass.md). No personal reference material was used. The image interface did not label the underlying model version separately.
- The remaining neighbours, buildings, business signs, boats, egg, books and landmarks were drawn as original SVGs for this game and rendered to transparent PNG in Chromium. The landscape, chart, repaired details and evening scene are drawn in code.
- The original and intermediate art stays outside this checkout. The artwork has no runtime generation or online dependency.

## Packing

Use `scripts/world-art-key.py sprite IN.png OUT.png --width WIDTH` on the magenta illustrations. Combine those cutouts and the rendered SVGs in a local folder. The sheet uses a separate whole-pixel bottom-centre anchor for each source. The preview uses the [world packer at e2ec0e6](https://github.com/anotherpanacea-eng/learning-garden/blob/e2ec0e6da7609554041e60d67e184fbc77684b53/scripts/world-art-pack.py) from #557.

```sh
python3 world-art-pack.py atlas keyed willowbank-anchors.json packed
```

Copy the resulting sprites.png and sprites.json here as willowbank.png and willowbank.json. Update the image basename in the JSON metadata to match. Keep each edge at or below 2048 px. Rebuild the world worker from the repository root with `node scripts/build-world-offline.mjs`.

## The traveller’s walk

The owner selected three original Gemini strips made with the Willowbank character and style references. The front uses take 1, the right profile take 3 and the rear take 2. The left profile mirrors the right, including the satchel.

Use `scripts/world-art-sheet.py cut` with the manifest frame names for each direction. Assign the front strip to frames 1, 4, 3, 2 in source order so each boot bears weight after landing. Assign the other two in order. The `sheets` command writes the hero grid before the separate townsfolk pass. Copy `hero-walk@2x.png` here as `hero-walk.png`. Rows run down, left, right, up at eight frames per second. Rebuild the offline worker as above.

## Five neighbours

The owner selected Gemini’s first pair for Pip, the baker, the magpie and the otter, plus the second mouse pair with the green skirt. The tool did not separately confirm a model version. Only the game’s own characters and style key were used.

For `townsfolk.png`, use a working copy of the [manifest](../../../content/world/art-manifest.json) with the three witch pairs omitted and a height of 108 for the five remaining pairs. Run `world-art-sheet.py cut` on each strip with its ask and cheer names together so the wider gestures fit without squeezing. With the walk frames also in the keyed folder, run `sheets` and copy `townsfolk@2x.png`. Columns are farmer, baker, granny, shopkeeper and fisher. The second row shows each neighbour after repair. The original atlas still supplies small navigation icons and fallback portraits. Rebuild the offline worker as above.

## The clockwork window

The [shop bear](../../../docs/specs/642-the-clockwork-window.md) is an original Gemini illustration for this game. The prompt requested Nano Banana 3 and described the character and palette in words. The image interface did not separately confirm that model. No personal references. The same sprite tool above prepared the local 368 px cutout from the square magenta original. Bobbin, the stage, the five parcels and their antics are drawn in code.

## Wick’s shadow theatre

The [three wooden players](../../../docs/specs/646-wicks-shadow-theatre.md) are original OpenAI image generation illustrations for this game, from a written description with no reference images. Scaled and packed as three 384 px transparent squares and indexed with pngquant. The theatre, lantern, Wick and all seven hats are drawn in code.

## Otter’s skiff

[The boatkeeper’s first passenger](../../../docs/specs/648-the-boatkeepers-first-passenger.md) uses an original OpenAI image generation illustration of the island crossing. The written brief described this game’s otter, clothes, blue-striped boat and an empty seat. No reference images. Scaled to 1440 px wide and encoded as WebP at quality 85.

## The island nest

[A hum from the island](../../../docs/specs/649-a-hum-from-the-island.md) uses an original illustration generated with OpenAI from a written description of the willow, water and spotted egg. No reference images. Scaled to a 1080 px square and encoded as WebP at quality 87. The little dragon, its movement and the player’s trail are drawn in code.

## Where’s Duckling?

[The baker's counter](../../../docs/specs/650-where-is-duckling.md) is an original OpenAI image generation illustration from a written description without reference images. Scaled to 1440 by 720 and encoded as WebP at quality 85. Duckling, her hiding places and the breakfast surprises are drawn and animated for this game in code.

## How many herons?

[Old marsh](../../../docs/specs/653-how-many-herons.md) uses an original OpenAI image generation painting from a description of a sunrise, willows, irises and open water. No reference images. Encoded at 1536 by 1024 as WebP at quality 83. The birds, their reflections and the fish are drawn in code.

## Paris

[PH8646](https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/crue-de-la-seine-janvier-1910-quai-des-grands-augustins), CC0 Paris Musées / Musée Carnavalet - Histoire de Paris. The offline bookstall uses the original copy from [Travelers’ Archive](../../assets/archive-paris-1910-ph8646.jpg) unchanged. The magnifier enlarges the same pixels. The fictional bookstall, cat and slips are original vector drawings in [bookstall-scene.mjs](../bookstall-scene.mjs).

## Nile cards

Two Met photographs, bundled unchanged for offline play (spec 672). The glass enlarges the same pixels and, on the papyrus, samples only inside the scales scene.

- `nile-boat-dp341852.jpg`, 3927×2212, 1,555,116 bytes: [Model Sporting Boat, 20.3.6](https://www.metmuseum.org/art/collection/search/544126), ca. 1981–1975 BCE. The Metropolitan Museum of Art, Rogers Fund and Edward S. Harkness Gift, 1920. Public Domain. Photograph DP341852.
- `nile-scroll-dt11633.jpg`, 3811×2828, 3,042,180 bytes: [Book of the Dead for the Chantress of Amun, Nauny, 30.3.31](https://www.metmuseum.org/art/collection/search/548344), ca. 1050 BCE. The Metropolitan Museum of Art, Rogers Fund, 1930. Public Domain. Photograph DT11633.

## One for the cat

[Lucie’s counter](../../../docs/specs/654-one-for-the-cat.md) uses an original OpenAI image generation illustration made from a written description of a fictional summer evening at a bookstall. No image inputs. Encoded as WebP at 1536 by 1024, quality 84. The book, letters, ginger cat and folded fish are drawn in code. The historical photograph remains on the separate source page.

## Sing in the rain

[The flooded island](../../../docs/specs/661-sing-in-the-rain.md) is an original OpenAI image generation painting of Willowbank in the rain, generated from a written description without reference images. Encoded at 1536 by 1024 as WebP at quality 84. The four dragons, lantern, weather, bubbles and the player's tune are drawn in code.

## Willowbank landscape

The owner selected 23 original Gemini illustrations from the pond and library orders. The landscape still follows the Tiled movement grid. The water tile blends with the depth gradient below the existing ripples. Sunny and flowering meadow patches follow the ground map. The kitchen garden fence turns at both corners and leaves the middle open. The Library drawing marks the existing entrance in the square, leaving space for the supper table. Small flower and mushroom clusters are decoration. The sparkling single ingredients still count one apiece.

- Take 3 — library, stump
- Take 2 — ground-grass, ground-path, ground-plaza, tree-oak, rock-small, bush, ground-water, ground-grass-flowers, fence-v
- Take 1 — ground-sand, ground-soil, ground-dock, rock, tree-pine, flowers-pink, mushrooms, fence-h, reeds, lily-pads, ground-grass-light, flowers-yellow

For each selected original, run `python3 scripts/world-art-sheet.py cut originals/NAME-N.jpg --as NAME --keyed landscape` in a fresh staging folder with just this set. Check each name and size and run the partial manifest check. Generate anchors with `python3 scripts/world-art-sheet.py anchors landscape anchors.json`, then `python3 scripts/world-art-pack.py atlas landscape anchors.json packed`. Copy the packed sprites pair as scenery.png and scenery.json, set the metadata image to scenery.png and rebuild the world offline worker. Retain the keyed originals outside the repository.

## Town repairs and the Guessing Owl

LG-126 uses the owner's selections from LG-95 orders 20–27 in order (takes 2, 2, 1, 1, 2, 2, 2, 1). Gemini Neon High used the built-in Nano Banana generator with the existing game references. The image tool did not display a version. The originals stay outside the repository. Run the sprite step above with width 384, then pack by order name without the take number and with anchors at the bottom centre. Rename the pair to repairs.png and repairs.json and update the image name. The sound cottage stays in the original sheet. Both shop lots use the same set of businesses.

Guessing Owl take 1 has four equally scaled 200-pixel cells in clue order (rest, colour, shape, water). Keep the feet on row 197 even when the owl dips. The original card is the fallback.

## Broom flight and coven

LG-126 uses Gemini's selected hero-broom take 1 and folk-witch-plum-pair take 1. The owner selected the seated rider with staggered boots and the hedgehog with a planted broom. Cut the rider as hero-broom and the two poses as folk-witch-plum-ask,folk-witch-plum-cheer. Use the manifest sizes and the anchors and atlas commands above in an empty staging directory. Rename sprites.png and sprites.json to flight.png and flight.json, update the image name in the metadata, and rebuild the offline inventory. The witch waves within talking distance. The original standing figure and drawn broom remain available if the sheet fails to load.

## Three valley films

The café, Paris archive and Bramble’s gate offer the approved 34, 32 and 31 second Willowbank recuts. The square H.264 copies retain the 864 px, 24 fps animation and the original synthesized scores. The posters come from the same cuts. The English cues in [short-films.mjs](../short-films.mjs) supply both the captions and the readable story. Paris is an imagined flight, separate from Lucie’s historical sources.

The Library keeps its original players, including the gate’s timed example. Watching a valley film does not record an example or change a farm.

The owner selected take 1 for both new companions, the teal badger and the rose calico (LG-95 orders 37 and 38). Gemini Neon High used its built-in Nano Banana generator with the game’s style key, original coven and approved plum strip. The generator did not report a version. Cut each strip with its folk-witch-teal or folk-witch-rose prefix and the paired -ask and -cheer suffixes, then pack all seven frames together as above. All three witches share the existing flying lesson. If either companion is missing, Plum still gives the lesson alone.

## Rain trays and the town ledger

The two [spec 698](../../../docs/specs/698-marsh-and-ledger.md) illustrations are original game art. Separate Gemini Neon High sessions used the built-in image generator and Willowbank’s Bramble and Morning references. The generator reported no image model version. Each full 1344 × 756 JPEG was scaled to 640 × 360 with cwebp at quality 86. The originals stay outside the game.

- `second-shower.webp` shows the boots by the reeds.
- `missing-date.webp` shows the open ledger and an apple.

All the evidence is in the activity itself. These pictures contain no dates or measurements.
