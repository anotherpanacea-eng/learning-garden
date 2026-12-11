# World art pass for the Phaser world: prompts, sheets and file names

The live world at `/world/` (Phaser, `dist/world/walk.mjs`) still shows
placeholder art: 21 small tiles in `dist/world/maps/farm-tiles.png`, one
cottage stamped for every building, a hero drawn in code with no walk, and
emoji for every neighbour. This page is the prompt pack that replaces them.
It builds on the [art-pass kit](world-art-pass.md): use that page's rules and
style block (magenta background, three-quarter top-down view, light from the
top left, the style tile attached to every prompt, no real child's picture,
name or voice, no other game named or copied). This page adds what the
Phaser build needs: sprite sheets, exact cells, and file names.

The prompts work in the Gemini app's image model and in OpenAI's image model.
If the tool can give a transparent background, take it and drop the magenta
line; the scripts accept either.

## The workflow in four commands

```sh
pip install pillow
# 1. key each single image (buildings, objects) as in world-art-pass.md
python3 scripts/world-art-key.py sprite shop-bakery-original.png keyed/shop-bakery.png --width 384
# 2. pack poses into a sheet (strips are keyed on the way in)
python3 scripts/world-art-sheet.py sheet sheets/hero-walk@2x.png --cell 96x144 --frames 4 \
    --row hero-down-strip.png --row mirror:3 --row hero-right-strip.png --row hero-up-strip.png
# 3. split the white wall paint off each building the explorer colours
python3 scripts/world-art-sheet.py paint keyed/shop-bakery.png
# 4. build the ground tiles from the keyed folder
python3 scripts/world-art-sheet.py tileset keyed/ sheets/
```

`sheet` fails with "found N poses, expected 4" when a strip's poses touch;
regenerate with more space, or pass the poses as a comma list of single
files. `python3 test/world-art-sheet-test.py` checks the scripts.

File everything in the media folder under `world-art/originals/`,
`world-art/keyed/` and `world-art/sheets/`. One file can go straight into the
game with no code change: `sheets/farm-tiles.png` replaces
`dist/world/maps/farm-tiles.png` (same size, same 21 tiles, same order). Every
other file waits for the wiring change, which puts them under
`dist/world/art/`.

## Sizes

The map is 48 px per tile. Everything here is drawn at 2x (96 px per tile)
so it stays sharp on phone and iPad screens, and the game draws it at half
size (`setScale(.5)`). Every sprite stands on its **bottom centre**: the feet
of a person, the front wall's base line for a building.

| What | File (in `sheets/` unless keyed) | Layout | Cell / width at 2x |
|---|---|---|---|
| Hero walk | `hero-walk@2x.png` | 4 columns x 4 rows: down, left, right, up | 96 x 144 cells, 384 x 576 |
| Townsfolk | `townsfolk@2x.png` | 8 columns (one person each) x 2 rows: asking, cheering | 96 x 144 cells, 768 x 288 |
| Ground, 21-tile swap | `farm-tiles.png`, `farm-tiles@2x.png` | 7 columns, current gid order | 48 / 96 px tiles |
| Ground, full set | `farm-tiles-full.png`, `@2x`, `.json` | 8 columns; the JSON names each tile | 48 / 96 px tiles |
| Buildings | `keyed/<name>.png` (+ `-paint.png`) | one image each | width = footprint x 96 |

Feet sit 4 px above the bottom of each person cell. Within a row, poses keep
their own heights, so the walk bobs.

## 1. The hero's walk (do this first)

If the kit's `hero-stand.png` exists, attach it with the style tile. If not,
make it first with the kit's hero prompt. The hero is an invented girl: don't
describe or upload anyone real. In the repo she is "the hero".

Each prompt makes one **strip**: four poses in a row on one magenta image,
wide (16:9), with clear space between poses.

> Match the style of the attached images exactly. [style block]
> A wide 16:9 image on a flat #FF00FF magenta background: four poses of the
> same girl from the attached picture, side by side, evenly spaced with clear
> magenta space between them, all the same size, feet on one level line.
> A walk cycle, **[DIRECTION]**: (1) left foot forward, (2) feet passing
> together, (3) right foot forward, (4) feet passing together, arms swinging
> opposite to the legs. Same hat, hair, tunic and boots in every pose. No
> shadow on the ground, no text, no border.

| Strip file | [DIRECTION] |
|---|---|
| `hero-down-strip.png` | walking towards the viewer, face and front visible |
| `hero-right-strip.png` | walking to the right, seen from the side, face in profile |
| `hero-up-strip.png` | walking away from the viewer, back of hat and ponytail visible |
| `hero-left-strip.png` (optional) | walking to the left. Skip it and the sheet mirrors the right strip (`mirror:3`) |

Pack: `sheet sheets/hero-walk@2x.png --cell 96x144 --frames 4 --row
hero-down-strip.png --row mirror:3 --row hero-right-strip.png --row
hero-up-strip.png`. Row 2 is a mirror of row 3, so it is listed by number.
If you made a left strip, give it instead of `mirror:3`.

If a strip keeps drifting (different hats, different sizes), make the poses
one at a time with "the same girl, [pose], [direction]" and give each row as
`a.png,b.png,c.png,d.png`.

Frames in the sheet: down 0-3, left 4-7, right 8-11, up 12-15. The broom
pose (`hero-broom.png`, kit prompt) stays a single image.

## 2. Townsfolk (replace the emoji)

One strip per person, two poses on a 4:3 magenta image: **(1) asking for
help**, hands together or pointing back at their broken place, worried but
not upset; **(2) cheering**, arms up, beaming, after the mending. The town
reacting is the reward, so make the cheer big.

> Match the style of the attached images exactly; the same body proportions
> as the attached girl. [style block] A 4:3 image on a flat #FF00FF magenta
> background with two poses of the same villager side by side, facing the
> viewer, same size, feet on one level line, clear space between: (1) asking
> for help, hands clasped, a little worried; (2) cheering with both arms up,
> beaming. **[PERSON]**. No shadow, no text, no border.

| Column | Strip file | Replaces | [PERSON] |
|---|---|---|---|
| 0 | `folk-farmer-strip.png` | 👩 barn neighbour | a woman farmer in green overalls and a wide straw sun hat |
| 1 | `folk-baker-strip.png` | 👨‍🍳 first shop | a round, jolly man in a white apron and a floppy baker's cap, flour on his sleeves |
| 2 | `folk-granny-strip.png` | 👵 cottage | a small old woman with white hair in a bun, round glasses, a lavender cardigan |
| 3 | `folk-shopkeeper-strip.png` | 🧑 second shop | a young shopkeeper in a honey-yellow jumper and a brown apron, short curly hair |
| 4 | `folk-fisher-strip.png` | 🧔 boat | a big fisherman with a red beard, a blue knitted hat and a yellow rain jacket |
| 5 | `folk-witch-plum-strip.png` | 🧙 coven | an old witch in plum robes with a tall crooked hat, holding a broom |
| 6 | `folk-witch-teal-strip.png` | (coven) | a middle-aged witch in teal robes with a wide-brimmed hat, holding a broom |
| 7 | `folk-witch-rose-strip.png` | (coven) | a young witch in rose-pink robes with a short pointed hat, holding a broom |

Pack with one person per column, in the column order above. Each column
shares one scale, so a person's cheer matches their ask:

```sh
python3 scripts/world-art-sheet.py sheet sheets/townsfolk@2x.png --cell 96x144 --frames 2 \
  --column folk-farmer-strip.png --column folk-baker-strip.png --column folk-granny-strip.png \
  --column folk-shopkeeper-strip.png --column folk-fisher-strip.png --column folk-witch-plum-strip.png \
  --column folk-witch-teal-strip.png --column folk-witch-rose-strip.png
```

Each person's tallest pose fills the cell, so everyone ends up about the same
height. That reads fine at this size; the wiring change can draw one person
a little smaller if needed.

The game stands the three witches together at the coven marker. Row 0 is
shown until a place is mended, row 1 for a moment after, then row 0 again.

## 3. Buildings (one per place, no more reused cottage)

One image each, magenta background, front wall facing the viewer, the whole
building in frame with a little space around it. Key with
`world-art-key.py sprite ... --width W`. Make the ruin first and attach it for
the mended one: "the same building, now repaired".

Walls the explorer paints are asked for in **plain white**; `paint` splits
them into `<name>-paint.png` and the game tints that layer with the chosen
colour (from `COLOURS` in `dist/world/core.mjs`), so one image covers every
colour. Keep the roof, door and trim in their own colours: anything
near-white is treated as paint.

| File | Width | Footprint | Prompt (after the style block) |
|---|---|---|---|
| `farmhouse.png` | 384 | 4 x 3 | the kit's farmhouse prompt: two storeys, cream walls, red roof, porch, vegetable patch |
| `library.png` | 384 | 4 x 3 | a small stone village library with a round arched door, tall windows, a little bell tower and a book carved over the door; whole and welcoming |
| `barn-ruin.png` | 288 | 3 x 3 | the kit's barn ruin |
| `barn.png` (+ paint) | 288 | 3 x 3 | the same barn, repaired, **plain white walls**, dark roof, big double door |
| `shop-ruin-a.png` | 384 | 4 x 3 | a narrow two-storey village shop knocked down by a dragon: front wall cracked, roof caved in, a broken awning, planks and bricks on the ground, a few scorch marks, nothing scary |
| `shop-ruin-b.png` | 384 | 4 x 3 | a wide one-storey corner shop knocked down by a dragon: a big front window smashed, half the roof gone, a sign board fallen face down, nothing scary |
| `cottage-ruin.png` | 384 | 4 x 3 | the kit's cottage ruin |
| `cottage.png` (+ paint) | 384 | 4 x 3 | the kit's mended cottage, **plain white walls** |
| `boat-broken.png` | 288 | 3 x 1 | the kit's broken boat |
| `boat.png` (+ paint) | 288 | 3 x 1 | the same boat whole, **plain white sail** |

The explorer picks a business for each mended shop. Each business gets its own
front, so the two shops never look alike. All share the shop footprint (4 x 3,
width 384), have **plain white walls**, and show the business by shape and a
**picture sign with no words**:

| File | Prompt (after the style block) |
|---|---|
| `shop-bakery.png` | a cosy village bakery, plain white walls, a honey striped awning, a round window full of loaves, a hanging sign shaped like a loaf, a little chimney puffing |
| `shop-flowers.png` | a village flower shop, plain white walls, a green awning, buckets and window boxes overflowing with flowers, a hanging sign shaped like a tulip |
| `shop-books.png` | a tall narrow village bookshop, plain white walls, a plum awning, a bay window stacked with books, a hanging sign shaped like an open book, a ladder visible inside |
| `shop-toys.png` | a village toy shop, plain white walls, a coral and cream striped awning, a window with a rocking horse, a kite and building blocks, a hanging sign shaped like a teddy bear |
| `shop-sweets.png` | a village sweet shop, plain white walls, a pink and white striped awning, round jars of sweets in the window, a hanging sign shaped like a swirl lollipop |

Then `paint` each mended building: `barn`, `cottage`, `boat` and the five
shops.

## 4. Ground tiles and objects

Ground textures fill the whole square, no magenta (kit prompt: "a seamless
tileable square texture seen from above, edges must join with copies of
itself, no objects bigger than a pebble"). The `tileset` command blends the
seams away, so a near miss is fine; `--no-seamless` turns that off.

Files `tileset` reads from `keyed/`, all required:

| Ground file | Prompt ending |
|---|---|
| `ground-grass.png` | short meadow grass, even and calm, no flowers |
| `ground-grass-light.png` | the same grass, a shade lighter and drier, for variety |
| `ground-grass-flowers.png` | the same grass with a few small white, pink and yellow flowers |
| `ground-path.png` | packed sandy dirt path |
| `ground-sand.png` | lake shore sand with a few pale pebbles |
| `ground-water.png` | calm lake water with a few light ripples |
| `ground-soil.png` | dark tilled garden soil in soft rows with tiny green sprouts |
| `ground-plaza.png` | pale warm cobblestones in a loose running pattern |
| `ground-dock.png` | grey-brown wooden dock planks running top to bottom |

Objects, one per image on magenta, keyed with `world-art-key.py sprite` (no
width needed; `tileset` fits each into one tile, standing on its base):
`rock`, `rock-small`, `tree-round` (a small round leafy tree), `tree-pine`,
`tree-oak`, `bush`, `flowers-pink` (a clump), `flowers-yellow`, `mushrooms`
(a ring of three red-capped), `stump`, `fence-h` (one wooden fence section
seen from the front), `fence-v` (the same fence running away from the viewer),
`reeds`, `lily-pads` (on a transparent background, no water). Plus
`farmhouse.png` from section 3.

What `tileset` makes:

- **`farm-tiles.png` (336 x 144) and `farm-tiles@2x.png`**: the current 21
  tiles in the current order (grass, path, flower grass, sand, water, rock,
  tree, soil, light grass, then the 4 x 3 building). The building slots take
  the farmhouse, so the map keeps working; the three town buildings the map
  stamps will show the farmhouse until the wiring change places the
  shops. Copy `farm-tiles.png` over `dist/world/maps/farm-tiles.png`.
- **`farm-tiles-full.png` and `@2x`** (8 columns, 93 tiles): the 9 ground
  tiles; 14 corner tiles for each terrain edge (path on grass, sand on grass,
  water on sand, soil on grass, cobbles on grass), so paths, shores and
  fields get soft, wobbly edges instead of hard squares; then the 14 objects
  on grass-free transparent tiles for the Obstacles layer.
- **`farm-tiles-full.json`**: each tile's id, name, four corner terrains
  (NW, NE, SW, SE) and whether feet can cross it (water, and water-edge
  tiles with two or more water corners, are solid; so are rocks, trees,
  bushes, stumps and fences).

## Order

1. Hero stand, then the hero walk. Show it on screen before going on.
2. Ground textures, trees, rocks, farmhouse, then `tileset` and the 21-tile
   swap: the biggest visible change for the least work.
3. Townsfolk.
4. Buildings: library, ruins, mended places, the five shops.

## Wiring later (a separate change, with its own custody checkout)

- Load the sheets with `this.load.spritesheet(key, path, {frameWidth: 96,
  frameHeight: 144})`, draw sprites at `setScale(.5)` and `setOrigin(.5, 1)`,
  and add walk animations from frames 0-3, 4-7, 8-11, 12-15 at about 8 frames
  a second, picking the row from the larger of the step's x and y.
- Replace the emoji markers in `dist/world/cauldron.mjs` with townsfolk
  frames, and `paintSite` with the ruin and mended images plus the tinted
  `-paint` layer (`setTint` on the paint sprite only).
- Remove the three town stamps of the 4 x 3 building from `farm.json`'s
  Obstacles layer and place `library.png` and the shop images at their
  markers, keeping their footprints solid.
- Move the map onto the full tile set: a terrain grid in the map, with the
  edge tile for each cell chosen from its four corners (the JSON gives the
  lookup).
- Draw the 2x art sharp on high-density screens. The controls thread is
  changing how the canvas handles device pixel ratio; follow what it lands.
