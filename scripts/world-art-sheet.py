#!/usr/bin/env python3
"""Pack keyed art into the sheets the Phaser world loads (docs/world-art-prompts.md).

    pip install pillow
    python3 scripts/world-art-sheet.py sheet hero-walk@2x.png --cell 96x144 \\
        --row hero-down-strip.png --row hero-right-strip.png --row mirror:2 --row hero-up-strip.png
    python3 scripts/world-art-sheet.py paint shop-bakery.png
    python3 scripts/world-art-sheet.py tileset KEYED_DIR OUT_DIR

sheet    Each --row (or --column) is one strip image holding several poses side by side, or a
         comma list of single-pose images, or mirror:N (row N flipped, from 1).
         Magenta (#FF00FF) is keyed out first, so originals work as well as
         keyed files. Every frame in a row is scaled by the same amount (so a
         walk keeps its bob) until the row's tallest pose fills the cell, then
         stood bottom-centre on the cell's foot line. --column lays each
         strip down a column instead, sharing one scale per column.
paint    Splits the near-white wall paint out of a building into NAME-paint.png,
         which the game tints with the colour the explorer chose.
tileset  Builds the ground tiles: farm-tiles.png (the 21 tiles of the current map,
         same order, a straight swap), farm-tiles-full.png and @2x copies with
         base tiles, terrain edges and extras, and farm-tiles-full.json naming
         every tile.

Nothing here touches the network.
"""
import argparse
import importlib.util
import json
import math
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageFilter
except ImportError:
    sys.exit("This script needs Pillow: pip install pillow")

sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location("world_art_key", Path(__file__).with_name("world-art-key.py"))
_key = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_key)

TILE = 96  # one map tile at 2x; the map itself is 48 px per tile
FOOT_PAD = 4  # px between the lowest foot and the bottom of a cell (2x)

# The current map's 21 tiles, in gid order (gid = position + 1). Slots 10-21
# are the 4 x 3 building the map stamps; they now take the farmhouse.
LEGACY = ["ground-grass", "ground-path", "ground-grass-flowers", "ground-sand", "ground-water",
          "rock", "tree-round", "ground-soil", "ground-grass-light"] + [f"farmhouse:{i}" for i in range(12)]
LEGACY_SOLID = {"ground-water"}

# Terrain edges: the second terrain drawn over the first. Each pair makes the
# 14 mixed corner tiles (the two plain ones are the base tiles).
EDGES = [("grass", "path"), ("grass", "sand"), ("sand", "water"), ("grass", "soil"), ("grass", "plaza")]
BASES = ["grass", "grass-light", "grass-flowers", "path", "sand", "water", "soil", "plaza", "dock"]
OBJECTS = ["rock", "rock-small", "tree-round", "tree-pine", "tree-oak", "bush", "flowers-pink",
           "flowers-yellow", "mushrooms", "stump", "fence-h", "fence-v", "reeds", "lily-pads"]
SOLID_OBJECTS = {"rock", "tree-round", "tree-pine", "tree-oak", "bush", "stump", "fence-h", "fence-v"}


def load_keyed(path):
    return _key.key_out(Image.open(path), 60, 50)


def split_frames(img, count=None):
    """Cut a keyed strip into poses at fully transparent columns."""
    alpha = img.getchannel("A").point(lambda a: 255 if a > 24 else 0)
    w, h = img.size
    filled = [alpha.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(w)]
    runs, start = [], None
    for x, on in enumerate(filled + [False]):
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append((start, x))
            start = None
    # Specks (a loose sparkle, a stray pixel) are not poses.
    widest = max((b - a for a, b in runs), default=0)
    runs = [r for r in runs if r[1] - r[0] >= widest * 0.25]
    if count and len(runs) != count:
        raise SystemExit(f"found {len(runs)} poses, expected {count}; regenerate with more space between poses, "
                         "or give the poses as separate files")
    frames = []
    for a, b in runs:
        part = img.crop((a, 0, b, h))
        frames.append(part.crop(part.getbbox()))
    return frames


def parse_cell(text):
    try:
        w, h = (int(n) for n in text.lower().split("x"))
    except ValueError:
        raise argparse.ArgumentTypeError("cell is WIDTHxHEIGHT, e.g. 96x144")
    if w <= 0 or h <= 0:
        raise argparse.ArgumentTypeError("cell sides must be positive")
    return w, h


def build_sheet(rows, cell, frames_per_row=None, by_column=False):
    """rows: list of frame lists (or ('mirror', n)). Returns the packed sheet.

    by_column lays each list out down a column instead of along a row."""
    cw, ch = cell
    resolved = []
    for row in rows:
        if isinstance(row, tuple):
            resolved.append(None)
            continue
        tallest = max(f.height for f in row)
        widest = max(f.width for f in row)
        scale = min((ch - FOOT_PAD) / tallest, (cw - 2) / widest)
        resolved.append([f.resize((max(1, round(f.width * scale)), max(1, round(f.height * scale))), Image.LANCZOS)
                         for f in row])
    for i, row in enumerate(rows):
        if isinstance(row, tuple):
            n = row[1] - 1
            if not 0 <= n < len(rows) or resolved[n] is None:
                raise SystemExit(f"mirror:{row[1]} must name another row that is not itself a mirror")
            resolved[i] = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in resolved[n]]
    cols = frames_per_row or max(len(r) for r in resolved)
    across, down = (len(resolved), cols) if by_column else (cols, len(resolved))
    sheet = Image.new("RGBA", (cw * across, ch * down), (0, 0, 0, 0))
    for r, row in enumerate(resolved):
        if len(row) != cols:
            raise SystemExit(f"{'column' if by_column else 'row'} {r + 1} has {len(row)} poses; each needs {cols}")
        for c, f in enumerate(row):
            col, line = (r, c) if by_column else (c, r)
            x = col * cw + (cw - f.width) // 2
            y = line * ch + ch - FOOT_PAD - f.height
            sheet.alpha_composite(f, (x, y))
    return sheet


def cmd_sheet(args):
    rows = []
    for spec in args.row or args.column:
        if spec.startswith("mirror:"):
            rows.append(("mirror", int(spec.split(":", 1)[1])))
        elif "," in spec:
            frames = []
            for p in spec.split(","):
                img = load_keyed(p)
                box = img.getbbox()
                if not box:
                    raise SystemExit(f"{p}: nothing left after keying")
                frames.append(img.crop(box))
            rows.append(frames)
        else:
            rows.append(split_frames(load_keyed(spec), args.frames))
    sheet = build_sheet(rows, args.cell, args.frames, by_column=bool(args.column))
    sheet.save(args.out)
    cw, ch = args.cell
    print(f"{args.out}: {sheet.width}x{sheet.height}, {sheet.width // cw} x {sheet.height // ch} cells of {cw}x{ch}")


def paint_mask(img, value=200, chroma=26):
    """Near-white, unsaturated, opaque pixels: the wall paint."""
    rgba = img.convert("RGBA")
    out = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
    src, dst = rgba.load(), out.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = src[x, y]
            if a > 128 and min(r, g, b) >= value and max(r, g, b) - min(r, g, b) <= chroma:
                dst[x, y] = (r, g, b, a)
    return out


def cmd_paint(args):
    img = Image.open(args.src).convert("RGBA")
    mask = paint_mask(img, args.value)
    if not mask.getbbox():
        raise SystemExit(f"{args.src}: no white wall found; regenerate with plain white walls")
    out = Path(args.src).with_name(Path(args.src).stem + "-paint.png")
    mask.save(out)
    share = sum(1 for a in mask.getchannel("A").getdata() if a) / max(1, sum(1 for a in img.getchannel("A").getdata() if a))
    print(f"{out}: {share:.0%} of the building is paint")


def seamless(img):
    """Hide the seams of a square texture by blending in a half-offset copy."""
    w, h = img.size
    shifted = ImageChops.offset(img, w // 2, h // 2)
    mask = Image.new("L", img.size)
    m = mask.load()
    for y in range(h):
        for x in range(w):
            # 255 near the edges (use the shifted copy, whose centre is there).
            d = max(abs(x - w / 2 + .5) / (w / 2), abs(y - h / 2 + .5) / (h / 2))
            m[x, y] = int(255 * min(1, max(0, (d - .55) / .4)))
    return Image.composite(shifted, img, mask)


def corner_mask(index, size):
    """Mask (255 = top terrain) for a corner tile; corners NW=1 NE=2 SW=4 SE=8.

    The edge is a bilinear blend of the corners plus a wobble that is zero on
    the tile's border, so neighbouring tiles always meet."""
    c = [(index >> i) & 1 for i in range(4)]
    mask = Image.new("L", (size, size))
    m = mask.load()
    for py in range(size):
        v = (py + .5) / size
        for px in range(size):
            u = (px + .5) / size
            t = (c[0] * (1 - u) * (1 - v) + c[1] * u * (1 - v) + c[2] * (1 - u) * v + c[3] * u * v)
            wobble = .09 * math.sin(math.pi * u) * math.sin(math.pi * v) * (
                math.sin(7.1 * u + 3.3 * v) + .6 * math.sin(13.7 * v - 5.2 * u))
            d = (t + wobble - .5) * size / 3  # ~1.5 px soft edge at 96 px
            m[px, py] = int(255 * min(1, max(0, d + .5)))
    return mask


def edge_tile(base, top, index):
    size = base.width
    mask = corner_mask(index, size)
    rim = mask.filter(ImageFilter.MaxFilter(5))
    # A thin darker rim under the top terrain, like the outline the style sheet asks for.
    shade = Image.new("RGBA", base.size, (90, 61, 43, 90))
    under = Image.composite(shade, Image.new("RGBA", base.size, (0, 0, 0, 0)), ImageChops.subtract(rim, mask))
    out = base.copy()
    out.alpha_composite(under)
    return Image.composite(top, out, mask)


def fit_square(img, size):
    """An object sprite stood bottom-centre in a square tile."""
    img = img.crop(img.getbbox())
    scale = min(size / img.width, size / img.height)
    img = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(img, ((size - img.width) // 2, size - img.height))
    return out


def farmhouse_slices(path, size):
    img = Image.open(path).convert("RGBA")
    img = img.crop(img.getbbox())
    scale = min(4 * size / img.width, 3 * size / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    block = Image.new("RGBA", (4 * size, 3 * size), (0, 0, 0, 0))
    block.alpha_composite(img, ((4 * size - img.width) // 2, 3 * size - img.height))
    return [block.crop(((i % 4) * size, (i // 4) * size, (i % 4 + 1) * size, (i // 4 + 1) * size)) for i in range(12)]


def grid(tiles, cols, size):
    rows = math.ceil(len(tiles) / cols)
    out = Image.new("RGBA", (cols * size, rows * size), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        out.alpha_composite(t, ((i % cols) * size, (i // cols) * size))
    return out


def cmd_tileset(args):
    src, dst = Path(args.keyed), Path(args.out)
    dst.mkdir(parents=True, exist_ok=True)
    missing = []

    def need(name):
        p = src / f"{name}.png"
        if not p.exists():
            missing.append(p.name)
        return p

    ground = {}
    for b in BASES:
        p = need(f"ground-{b}")
        if p.exists():
            img = Image.open(p).convert("RGBA").resize((TILE, TILE), Image.LANCZOS)
            ground[b] = img if args.no_seamless else seamless(img)
    objects = {o: fit_square(load_keyed(need(o)), TILE) for o in OBJECTS if need(o).exists()}
    house = need("farmhouse")
    if missing:
        raise SystemExit("missing from " + str(src) + ": " + ", ".join(sorted(set(missing))))

    def legacy(name):
        if name.startswith("farmhouse:"):
            return slices[int(name.split(":")[1])]
        if name.startswith("ground-"):
            return ground[name[len("ground-"):]]
        return Image.alpha_composite(ground["grass"], objects[name])

    slices = farmhouse_slices(house, TILE)
    old = [legacy(n) for n in LEGACY]

    tiles, info = [], []
    for b in BASES:
        tiles.append(ground[b])
        info.append({"name": f"ground-{b}", "corners": [b] * 4, "solid": b == "water"})
    for low, high in EDGES:
        for index in range(1, 15):
            corners = [high if (index >> i) & 1 else low for i in range(4)]
            tiles.append(edge_tile(ground[low], ground[high], index))
            info.append({"name": f"edge-{low}-{high}-{index:02d}", "corners": corners,
                         "solid": corners.count("water") >= 2})
    for o in OBJECTS:
        tiles.append(objects[o])
        info.append({"name": o, "object": True, "solid": o in SOLID_OBJECTS})

    cols = 8
    for size, suffix in ((TILE, "@2x"), (TILE // 2, "")):
        small = (lambda t: t) if size == TILE else (lambda t: t.resize((size, size), Image.LANCZOS))
        grid([small(t) for t in old], 7, size).save(dst / f"farm-tiles{suffix}.png")
        grid([small(t) for t in tiles], cols, size).save(dst / f"farm-tiles-full{suffix}.png")
    manifest = {"tilewidth": TILE // 2, "columns": cols, "corners": "NW, NE, SW, SE",
                "tiles": [dict(id=i, **t) for i, t in enumerate(info)]}
    (dst / "farm-tiles-full.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print(f"{dst}: farm-tiles.png (21 tiles, swaps in for dist/world/maps/farm-tiles.png), "
          f"farm-tiles-full.png ({len(tiles)} tiles), @2x copies, farm-tiles-full.json")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="kind", required=True)
    s = sub.add_parser("sheet", help="pack poses into a sprite sheet")
    s.add_argument("out")
    s.add_argument("--cell", type=parse_cell, default=(96, 144))
    lines = s.add_mutually_exclusive_group(required=True)
    lines.add_argument("--row", action="append", help="strip.png | a.png,b.png,... | mirror:N")
    lines.add_argument("--column", action="append", help="the same, laid down a column (one person per column)")
    s.add_argument("--frames", type=int, help="poses expected per row (checks the strip split)")
    s.set_defaults(run=cmd_sheet)
    m = sub.add_parser("paint", help="split a building's white wall paint into NAME-paint.png")
    m.add_argument("src")
    m.add_argument("--value", type=int, default=200, help="how light a pixel must be to count as paint")
    m.set_defaults(run=cmd_paint)
    t = sub.add_parser("tileset", help="build the ground tile sheets from keyed files")
    t.add_argument("keyed")
    t.add_argument("out")
    t.add_argument("--no-seamless", action="store_true", help="use ground textures as they are")
    t.set_defaults(run=cmd_tileset)
    args = p.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()
