# World prototype art pass: style sheet, image prompts, keying

A kit for replacing the walkable world prototype's code-drawn art
(`dist/world/`, see [world-prototype.md](world-prototype.md)) with generated
images. The owner runs the prompts by hand in a consumer image app (Gemini's
image model, "Nano Banana", was the one discussed), keys each result with
`scripts/world-art-key.py`, and files the originals in the media folder. Wiring
the images into the game is a later change, one drawing function at a time,
probably at the move to Phaser that the prototype notes planned for the art pass.

Nothing here changes the game. Like the prototype, it is throwaway if explorers
don't ask for the world again.

## Rules for every image

- **Never upload a photo, drawing, voice or name of a real child** to the image
  app. The hero is an invented girl. Explorers' own pictures stay at home.
- **Own look.** The pitch named a commercial farm-and-magic game as a
  reference for *kind* of game. Don't name it, or any other game, in a prompt,
  and don't ask for its characters, buildings or palette.
- **One thing per image**, on a flat **#FF00FF magenta** background, no ground
  shadow on the background, no text, no border. The script keys magenta out.
  Ground tiles are the exception: they fill the whole square.
- **Same view everywhere:** three-quarter top-down, as if looking down at about
  45 degrees from the south, light from the top left. Buildings show their
  front wall and roof; people show their front.
- **Reference image.** Make the style tile (below) first. Attach it to every
  later prompt and start the prompt with "Match the style of the attached
  image exactly."
- Keep the best of 2 to 4 tries. Save the untouched original as well as the
  keyed one.

## Style sheet

Paste this block at the top of every prompt:

> Style: cozy storybook game art for young children. Soft flat colour shapes
> with gentle shading in two or three tones, a thin warm-brown outline
> (#5a3d2b), rounded friendly forms, no gradients on outlines, no texture
> noise, no photorealism, no pixel art, no anime eyes. Bright but warm palette:
> meadow greens (#7cc47a, #4fa046), sandy path (#e9cf9b), warm stone
> (#d8cfc2), lake blue (#6aa8e8), cream (#f5f0e6), with accents of coral
> (#e8746a), honey (#f2b84b), lavender (#b48ae0). Three-quarter top-down view,
> light from the top left.

The palette matches the prototype's current colours (`COLOURS` in
`dist/world/core.mjs`), so new and old art can sit side by side during the
swap.

## Sizes and files

Sizes are at 2x: one 48 px map tile is 96 px in the file, so art stays sharp on
an iPad. Generate square images at the app's default size; the script trims
and scales.

| File | What | Script | Size (2x) |
|---|---|---|---|
| `style-tile.png` | the reference sheet | none | as generated |
| `ground-grass.png` … | ground tiles | `tile --size 96` | 96 × 96 |
| `tree-pine.png` etc. | one tree | `sprite --width 96` | ~96 × 160 |
| `farmhouse.png` | 4 × 3 tiles | `sprite --width 384` | ~384 × 330 |
| `barn-ruin.png`, `barn.png` | 3 × 3 tiles | `sprite --width 288` | ~288 × 300 |
| `shop-ruin.png`, `shop.png` | 4 × 3 tiles | `sprite --width 384` | ~384 × 300 |
| `cottage-ruin.png`, `cottage.png` | 4 × 3 tiles | `sprite --width 384` | ~384 × 300 |
| `boat-broken.png`, `boat.png` | 3 × 1 tiles | `sprite --width 288` | ~288 × 140 |
| `hero-stand.png`, `folk-*.png` | people | `sprite --width 88` | ~88 × 136 |
| `hero-walk-*.png`, `hero-broom.png` | hero frames | no `--width`; scale to the standing frame's head size and record the feet (or seat) as the anchor | varies |
| small things | cauldron, well, egg, ingredients | see list | |

File them in the media folder under `world-art/originals/` and
`world-art/keyed/`. Don't commit them to this repository until the wiring
change says where they go.

## Order

Make them in this order and stop after any step if the look isn't working:

1. Style tile, then the hero. If these two don't feel right, nothing else will.
2. Ground tiles and trees (they fill most of the screen).
3. The five ruins and their mended versions, the farmhouse, the cauldron.
4. Neighbours, coven, small things, the dragon.

## Prompts

Each prompt below follows the style block. Where an image has a
"mended" partner, make the ruin first and attach it too, saying "the same
building, now repaired".

### 1. Style tile

> A single reference sheet on a cream background showing, in a loose grid: a
> square of meadow grass, a square of sandy path, a small round green tree, a
> pink flower, a red-capped mushroom, a small wooden cottage with a honey roof,
> and a smiling girl in a blue tunic and a witch's hat. No text.

### 2. Ground tiles (no magenta; fill the square)

One image each. Ask for "a seamless tileable square texture seen from above,
edges must join with copies of itself, no objects bigger than a pebble":

- **grass**: short meadow grass with a few tiny white and yellow flowers
- **path**: packed sandy dirt path
- **plaza**: pale warm cobblestones in a loose running pattern
- **sand**: lake shore sand with a few pale pebbles
- **soil**: dark tilled garden soil in soft rows
- **water**: calm lake water, lake blue, with a few light ripples
- **dock**: grey-brown wooden dock planks running top to bottom

### 3. Trees

> One tree, standing on its own, trunk at the bottom centre: a tall dark-green
> pine | a broad oak with acorns in the leaves | a small round leafy tree.

### 4. The hero

> A cheerful girl with chunky child-like proportions (big round head, short
> body), long brown hair in a ponytail, blue tunic, brown boots, a tall pointed witch's hat in plum.
> Standing, facing the viewer, arms relaxed. Full body.

Then, attaching the result: "the same girl, mid-step, left foot forward",
"the same girl, mid-step, right foot forward", and "the same girl sitting
side-saddle on a flying broom, facing right". The game flips her for left.

### 5. Buildings, ruined and mended

> A small farm barn knocked down by a dragon: walls cracked and leaning, roof
> half fallen in, planks on the ground, a few scorch marks, but no fire and
> nothing scary. | The same barn, repaired and tidy, red walls, dark roof, big
> double door.

> A small village shop, rubble: … | The same shop, repaired, with **plain
> white walls**, a striped awning and an empty hanging sign board.

> A little stone-and-timber cottage, damaged: … | The same cottage, repaired,
> **plain white walls**, honey thatched roof, chimney, flower boxes.

> A small wooden rowing boat with a sail, smashed into planks on a beach. |
> The same boat, whole, sail up, seen from the side.

> A farmhouse, two storeys, cream walls, red roof, a porch and a vegetable
> patch by the door, whole and lived in.

Six regions take a colour from the explorer's choices, so ask for each in plain
white (or a separate layer) and the wiring change tints it, instead of needing
a version per colour: the walls of the mended shops and cottage, the barn walls
and the boat's sail (each from the saved paint colour), and the hero's tunic
and the cauldron liquid (from the chosen magic). The
shop signs (bakery, flower shop, bookshop, toy shop, sweet shop) can stay as
the emoji the prototype already shows.

### 6. People

> A friendly villager, full body, facing the viewer, same proportions as the
> attached girl:

- a farmer in overalls and a sun hat
- a baker in a white apron and cap
- an old woman with white hair and a lavender cardigan
- a young shopkeeper in a yellow jumper
- a fisherman with a red beard and a blue knitted hat
- three witches of the coven, each with a broom: plum robes, teal robes, and
  rose robes, of different ages

### 7. Small things

| Thing | Prompt end | Width |
|---|---|---|
| cauldron | a round black cauldron on three short legs over a small log fire, green potion steaming | 120 |
| well | a stone village well with a little red roof and a bucket | 110 |
| egg | a large speckled dragon egg in a nest of straw, glowing faintly | 80 |
| moonpetal | one pale pink flower that glows softly | 60 |
| acorn | one acorn with its cap | 60 |
| mushroom | one red mushroom with white spots | 60 |
| shell | one spiral sea shell | 60 |
| dragon | a small orange-red dragon flying, wings spread, seen from above and to the side, more cheeky than scary | 220 |
| potion | a round glass bottle of glowing green potion with a cork | 60 |

## Keying

```sh
pip install pillow
python3 scripts/world-art-key.py sprite barn-ruin-original.png barn-ruin.png --width 288
python3 scripts/world-art-key.py tile grass-original.png ground-grass.png --size 96
```

If a pink rim survives, raise `--tolerance` (default 60) or `--soft`
(default 50). If parts of the drawing vanish, the drawing used magenta: lower
`--tolerance`, or regenerate with "no pink or purple in the drawing" and use
the plum hat as the only purple.

Check each ground tile by placing four copies in a 2 × 2 square in any image
viewer: seams should not show. Image models often miss this; if they do, keep
the prototype's drawn ground and replace only the things that stand up.

## Pack the approved art

Keep the reviewed keyed PNGs in the media folder. Record each included sprite's ground contact in a JSON object. The key is the filename without `.png`. Count pixels from the top left of the **keyed** image, after trimming and scaling. Use the feet for standing or walking, the seat for a broom frame, and the ground contact for a tree or building. For example, the centre of the bottom edge of an 88 × 136 image is `[44, 136]`.

```json
{
  "hero-stand": [44, 136],
  "hero-walk-left": [43, 133]
}
```

```sh
python3 scripts/world-art-pack.py atlas world-art/keyed world-art/farm-anchors.json world-art/packed/farm
python3 scripts/world-art-pack.py ground world-art/keyed world-art/packed/ground
```

The atlas command writes `sprites.png` and `sprites.json` in Phaser's JSON Hash format. Supply the selected sprites for one place in each invocation. If they exceed 2048 × 2048, split the selection across named output directories. The source pixels stay at 2×. The atlas uses each recorded contact point as its normalized Phaser pivot. [Phaser texture atlas format](https://docs.phaser.io/api-documentation/4.0.0/function/textures)

The ground command expects the seven named `ground-*.png` files from the kit, each fully opaque and 96 × 96. It writes `ground.png` and `ground.tsj` with material names and spacing for Tiled. The tileset uses 96-pixel source tiles. The current Phaser map uses a 48-pixel movement grid. The new tileset cannot replace that map’s image directly. For a 2× art layer, use a separate 96-pixel tilemap with the same cell layout and draw that layer at half scale from the same origin. Keep the original 48-pixel map for movement, collision and paths. [Tiled JSON tileset format](https://docs.mapeditor.org/en/latest/reference/json-map-format/#tileset)

## Wiring later

The [engine roadmap](specs/610-world-on-an-engine.md#15-art-and-audio-pipeline) calls for an atlas per place. Use approved art in the Phaser candidate and check the result in household play. Use the recorded pivots for people, landmarks and broom frames, and compare the placed art with a screenshot of the existing walking map. Keep the ruin and mended states, paint regions and shop signs readable through the swap.

The old drawing functions in `dist/world/world.mjs` are the reference for what each art set replaces. The approved images and the wiring have their own change.
