#!/usr/bin/env python3
"""Turn generated world art into canonical keyed files, and derive packed sheets from them.

content/world/art-manifest.json is the source of truth: it names every image,
its size (fit), anchor, animations and paint layer. The keyed files it names
are the canonical art. Everything this script packs is derived and can be
rebuilt for any engine. See docs/world-art-prompts.md.

    pip install pillow
    python3 scripts/world-art-sheet.py cut ORIGINAL.png --as hero-walk-down-1,hero-walk-down-2,... --keyed KEYED
    python3 scripts/world-art-sheet.py paint KEYED
    python3 scripts/world-art-sheet.py check KEYED
    python3 scripts/world-art-sheet.py anchors KEYED OUT.json
    python3 scripts/world-art-sheet.py sheets KEYED OUT
    python3 scripts/world-art-sheet.py tileset KEYED OUT

cut      Keys magenta (#FF00FF) out of a generated image, splits it into as
         many poses as names are given (at fully clear columns), and writes
         KEYED/<name>.png sized by the manifest. Poses from one image share one
         scale, so a walk keeps its bob. Ground tiles are cropped square.
paint    Splits the near-white walls of every keyed building that has a paint
         layer into that layer's file.
check    Lists what the manifest still needs and anything that breaks it. Missing
         art alone passes; --complete fails until the set is runtime-ready.
anchors  Writes {name: [x, y]} anchor pixels for every keyed image.
sheets   Derives grid sheets: hero-walk@2x.png and townsfolk@2x.png, each
         with a JSON naming its frames and anchors.
tileset  Derives the ground tiles: farm-tiles.png (the 21 tiles of the current
         map, same order, a straight swap), farm-tiles-full.png and @2x copies
         with terrain edges and objects, and farm-tiles-full.json.

Nothing here touches the network.
"""
import argparse
import importlib.util
import json
import math
import re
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

MANIFEST = Path(__file__).resolve().parent.parent / "content" / "world" / "art-manifest.json"
NAME = re.compile(r"[a-z][a-z0-9-]*")
CELL = (96, 144)  # person cell in derived sheets
FOOT_PAD = 4

# The current map's 21 tiles, in gid order (gid = position + 1). Slots 10-21
# are the 4 x 3 building the map stamps; they now take the farmhouse.
LEGACY = ["ground-grass", "ground-path", "ground-grass-flowers", "ground-sand", "ground-water",
          "rock", "tree-round", "ground-soil", "ground-grass-light"] + [f"farmhouse:{i}" for i in range(12)]
# Terrain edges: the second terrain drawn over the first, 14 mixed corner tiles each.
EDGES = [("grass", "path"), ("grass", "sand"), ("sand", "water"), ("grass", "soil"), ("grass", "plaza")]
HERO_ROWS = ["hero-walk-down", "hero-walk-left", "hero-walk-right", "hero-walk-up"]


def load_manifest(path=MANIFEST):
    m = json.loads(Path(path).read_text(encoding="utf-8"))
    for name in list(m["assets"]) + list(m["animations"]):
        if not NAME.fullmatch(name):
            raise SystemExit(f"manifest: bad name {name!r}")
    return m


def keyed_image(path):
    return _key.key_out(Image.open(path), 60, 50)


def split_frames(img, count):
    """Cut a keyed image into poses at fully transparent columns."""
    alpha = img.getchannel("A").point(lambda a: 255 if a > 24 else 0)
    w, h = img.size
    runs, start = [], None
    for x in range(w + 1):
        on = x < w and alpha.crop((x, 0, x + 1, h)).getbbox() is not None
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append((start, x))
            start = None
    widest = max((b - a for a, b in runs), default=0)
    runs = [r for r in runs if r[1] - r[0] >= widest * 0.25]  # drop specks
    if len(runs) != count:
        raise SystemExit(f"found {len(runs)} poses, expected {count}; regenerate with more space between "
                         "poses, or cut each pose from its own image")
    frames = []
    for a, b in runs:
        part = img.crop((a, 0, b, h))
        frames.append(part.crop(part.getbbox()))
    return frames


def scaled(img, factor):
    return img.resize((max(1, round(img.width * factor)), max(1, round(img.height * factor))), Image.LANCZOS)


def cmd_cut(args):
    m = load_manifest(args.manifest)
    names = args.names.split(",")
    specs = []
    for n in names:
        if n not in m["assets"]:
            raise SystemExit(f"{n} is not in the manifest")
        specs.append(m["assets"][n])
    if len({json.dumps(s["fit"], sort_keys=True) for s in specs}) != 1:
        raise SystemExit("cut together only images with the same fit")
    fit = specs[0]["fit"]
    out = Path(args.keyed)
    out.mkdir(parents=True, exist_ok=True)
    if "tile" in fit:
        if len(names) != 1:
            raise SystemExit("cut one tile at a time")
        if specs[0]["kind"] == "ground":
            img = Image.open(args.src).convert("RGB")
            side = min(img.size)
            left, top = (img.width - side) // 2, (img.height - side) // 2
            tile = img.crop((left, top, left + side, top + side)).resize((fit["tile"],) * 2, Image.LANCZOS)
        else:  # objects keep their transparency and stand on the tile's bottom edge
            tile = fit_square(keyed_image(args.src), fit["tile"])
        tile.save(out / f"{names[0]}.png")
        print(f"{names[0]}.png: {tile.width}x{tile.height}")
        return
    frames = split_frames(keyed_image(args.src), len(names))
    if "height" in fit:
        factor = fit["height"] / max(f.height for f in frames)
    else:
        factor = fit["width"] / max(f.width for f in frames)
    for n, f in zip(names, frames):
        f = scaled(f, factor)
        f.save(out / f"{n}.png")
        print(f"{n}.png: {f.width}x{f.height}")


def anchor_of(spec, img, mirrored=False):
    rule = spec.get("anchor", "base")
    if isinstance(rule, list):
        x, y = rule
    else:
        box = img.getchannel("A").getbbox() or (0, 0, img.width, img.height)
        cx = (box[0] + box[2]) / 2
        x, y = (cx, (box[1] + box[3]) / 2) if rule == "center" else (cx, box[3])
    if mirrored:
        x = img.width - x
    return [round(x), round(y)]


def present(m, keyed):
    return {n: Path(keyed) / f"{n}.png" for n in m["assets"] if (Path(keyed) / f"{n}.png").exists()}


def cmd_check(args):
    m = load_manifest(args.manifest)
    files = present(m, args.keyed)
    problems, missing = [], []
    paints = {s["paint"] for s in m["assets"].values() if "paint" in s}
    for n, spec in m["assets"].items():
        if n not in files:
            if not spec.get("optional"):
                missing.append(n)
            continue
        img = Image.open(files[n])
        fit = spec["fit"]
        if "tile" in fit and img.size != (fit["tile"], fit["tile"]):
            problems.append(f"{n}: {img.size[0]}x{img.size[1]}, should be {fit['tile']} square")
        if "width" in fit and img.width != fit["width"]:
            problems.append(f"{n}: {img.width} wide, should be {fit['width']}")
        if "height" in fit and img.height > fit["height"]:
            problems.append(f"{n}: {img.height} tall, should be at most {fit['height']}")
        if spec["kind"] == "character" and n != "hero-broom":
            box = img.convert("RGBA").getchannel("A").getbbox()
            if box and box[2] - box[0] > CELL[0]:
                problems.append(f"{n}: drawing {box[2] - box[0]} px wide, wider than a {CELL[0]} px sheet cell")
        if spec.get("paint") and not (Path(args.keyed) / f"{spec['paint']}.png").exists():
            problems.append(f"{n}: paint layer {spec['paint']}.png missing (run paint)")
    for p in Path(args.keyed).glob("*.png"):
        if p.stem not in m["assets"] and p.stem not in paints:
            problems.append(f"{p.name}: not in the manifest")
    for a, anim in m["animations"].items():
        for f in anim["frames"]:
            if f not in m["assets"]:
                problems.append(f"animation {a}: unknown frame {f}")
    print(f"{len(files)} of {len(m['assets'])} images keyed")
    if missing:
        print(f"not complete, {len(missing)} still to make: " + ", ".join(missing))
    else:
        print("complete: every required image is keyed")
    for p in problems:
        print("problem: " + p)
    # Missing art is progress, not an error, unless --complete asks for a runtime-ready set.
    sys.exit(1 if problems or (args.complete and missing) else 0)


def cmd_anchors(args):
    m = load_manifest(args.manifest)
    out = {}
    for n, p in sorted(present(m, args.keyed).items()):
        out[n] = anchor_of(m["assets"][n], Image.open(p).convert("RGBA"))
        paint = m["assets"][n].get("paint")
        if paint and (Path(args.keyed) / f"{paint}.png").exists():
            out[paint] = out[n]
    Path(args.out).write_text(json.dumps(out, indent=1) + "\n")
    print(f"{args.out}: {len(out)} anchors")


def frames_for(m, keyed, anim_name):
    """(image, anchor) per frame of an animation, using its mirror fallback if frames are missing."""
    anim = m["animations"][anim_name]
    paths = [Path(keyed) / f"{f}.png" for f in anim["frames"]]
    if all(p.exists() for p in paths):
        frames = []
        for p, f in zip(paths, anim["frames"]):
            img = Image.open(p).convert("RGBA")
            frames.append((img, anchor_of(m["assets"][f], img)))
        return frames, False
    mirror = anim.get("fallback", {}).get("mirror")
    if mirror:
        frames, _ = frames_for(m, keyed, mirror)
        return [(img.transpose(Image.FLIP_LEFT_RIGHT), [img.width - a[0], a[1]]) for img, a in frames], True
    raise SystemExit(f"{anim_name}: missing " + ", ".join(p.name for p in paths if not p.exists()))


def place(sheet, img, anchor, col, row, name):
    """Stand a frame in a cell with its anchor on the cell's foot line, centred.

    Refuses a frame whose drawing would cross into a neighbouring cell."""
    cw, ch = CELL
    x, y = cw // 2 - anchor[0], ch - FOOT_PAD - anchor[1]
    box = img.getchannel("A").getbbox()
    if box and (x + box[0] < 0 or y + box[1] < 0 or x + box[2] > cw or y + box[3] > ch):
        raise SystemExit(f"{name}: the drawing spans x {x + box[0]}..{x + box[2]}, y {y + box[1]}..{y + box[3]} "
                         f"around its anchor, outside the {cw}x{ch} cell; regenerate a narrower pose")
    cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    if box:
        cell.alpha_composite(img.crop(box), (x + box[0], y + box[1]))
    sheet.alpha_composite(cell, (col * cw, row * ch))


def cmd_sheets(args):
    m = load_manifest(args.manifest)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    cw, ch = CELL
    hero = Image.new("RGBA", (cw * 4, ch * 4), (0, 0, 0, 0))
    info = {"derived_from": "content/world/art-manifest.json", "cell": list(CELL),
            "anchor": [cw // 2, ch - FOOT_PAD], "animations": {}}
    for r, anim in enumerate(HERO_ROWS):
        frames, mirrored = frames_for(m, args.keyed, anim)
        for c, (img, anchor) in enumerate(frames):
            place(hero, img, anchor, c, r, f"{anim} frame {c + 1}" + (" (mirrored)" if mirrored else ""))
        info["animations"][anim] = {"frames": list(range(r * 4, r * 4 + 4)), "fps": m["animations"][anim]["fps"],
                                    "mirrored": mirrored}
    hero.save(out / "hero-walk@2x.png")
    (out / "hero-walk@2x.json").write_text(json.dumps(info, indent=1) + "\n")
    order = list(m["assets"])
    folk = sorted({n.rsplit("-", 1)[0] for n, s in m["assets"].items() if s.get("group") == "townsfolk"},
                  key=lambda n: order.index(f"{n}-ask"))
    sheet = Image.new("RGBA", (cw * len(folk), ch * 2), (0, 0, 0, 0))
    info = {"derived_from": "content/world/art-manifest.json", "cell": list(CELL),
            "anchor": [cw // 2, ch - FOOT_PAD], "columns": folk, "rows": ["ask", "cheer"]}
    for c, person in enumerate(folk):
        for r, pose in enumerate(("ask", "cheer")):
            p = Path(args.keyed) / f"{person}-{pose}.png"
            if not p.exists():
                raise SystemExit(f"missing {p.name}")
            img = Image.open(p).convert("RGBA")
            place(sheet, img, anchor_of(m["assets"][f"{person}-{pose}"], img), c, r, f"{person}-{pose}")
    sheet.save(out / "townsfolk@2x.png")
    (out / "townsfolk@2x.json").write_text(json.dumps(info, indent=1) + "\n")
    print(f"{out}: hero-walk@2x.png ({hero.width}x{hero.height}), townsfolk@2x.png ({sheet.width}x{sheet.height})")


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
    m = load_manifest(args.manifest)
    done = 0
    for n, p in present(m, args.keyed).items():
        layer = m["assets"][n].get("paint")
        if not layer:
            continue
        mask = paint_mask(Image.open(p), args.value)
        if not mask.getbbox():
            print(f"{n}: no white wall found; regenerate with plain white walls")
            continue
        mask.save(Path(args.keyed) / f"{layer}.png")
        done += 1
        print(f"{layer}.png")
    print(f"{done} paint layers")


def seamless(img):
    """Hide the seams of a square texture by blending in a half-offset copy."""
    w, h = img.size
    shifted = ImageChops.offset(img, w // 2, h // 2)
    mask = Image.new("L", img.size)
    px = mask.load()
    for y in range(h):
        for x in range(w):
            d = max(abs(x - w / 2 + .5) / (w / 2), abs(y - h / 2 + .5) / (h / 2))
            px[x, y] = int(255 * min(1, max(0, (d - .55) / .4)))
    return Image.composite(shifted, img, mask)


def corner_mask(index, size):
    """Mask (255 = top terrain) for a corner tile; corners NW=1 NE=2 SW=4 SE=8.

    A bilinear blend of the corners plus a wobble that is zero on the tile's
    border, so neighbouring tiles always meet."""
    c = [(index >> i) & 1 for i in range(4)]
    mask = Image.new("L", (size, size))
    px = mask.load()
    for py in range(size):
        v = (py + .5) / size
        for qx in range(size):
            u = (qx + .5) / size
            t = c[0] * (1 - u) * (1 - v) + c[1] * u * (1 - v) + c[2] * (1 - u) * v + c[3] * u * v
            wobble = .09 * math.sin(math.pi * u) * math.sin(math.pi * v) * (
                math.sin(7.1 * u + 3.3 * v) + .6 * math.sin(13.7 * v - 5.2 * u))
            d = (t + wobble - .5) * size / 3
            px[qx, py] = int(255 * min(1, max(0, d + .5)))
    return mask


def edge_tile(base, top, index):
    mask = corner_mask(index, base.width)
    rim = mask.filter(ImageFilter.MaxFilter(5))
    shade = Image.new("RGBA", base.size, (90, 61, 43, 90))  # thin warm-brown rim, as the style sheet asks
    out = base.copy()
    out.alpha_composite(Image.composite(shade, Image.new("RGBA", base.size), ImageChops.subtract(rim, mask)))
    return Image.composite(top, out, mask)


def fit_square(img, size):
    img = img.crop(img.getbbox())
    img = scaled(img, min(size / img.width, size / img.height))
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(img, ((size - img.width) // 2, size - img.height))
    return out


def farmhouse_slices(path, size):
    img = Image.open(path).convert("RGBA")
    img = img.crop(img.getbbox())
    img = scaled(img, min(4 * size / img.width, 3 * size / img.height))
    block = Image.new("RGBA", (4 * size, 3 * size), (0, 0, 0, 0))
    block.alpha_composite(img, ((4 * size - img.width) // 2, 3 * size - img.height))
    return [block.crop(((i % 4) * size, (i // 4) * size, (i % 4 + 1) * size, (i // 4 + 1) * size)) for i in range(12)]


def grid(tiles, cols, size):
    out = Image.new("RGBA", (cols * size, math.ceil(len(tiles) / cols) * size), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        out.alpha_composite(t, ((i % cols) * size, (i // cols) * size))
    return out


def cmd_tileset(args):
    m = load_manifest(args.manifest)
    size = m["tile"]
    src, dst = Path(args.keyed), Path(args.out)
    grounds = [n for n, s in m["assets"].items() if s["kind"] == "ground"]
    objects = [n for n, s in m["assets"].items() if s["kind"] == "object" and s["fit"].get("tile")]
    missing = [f"{n}.png" for n in grounds + objects + ["farmhouse"] if not (src / f"{n}.png").exists()]
    if missing:
        raise SystemExit(f"missing from {src}: " + ", ".join(missing))
    dst.mkdir(parents=True, exist_ok=True)
    ground = {}
    for n in grounds:
        img = Image.open(src / f"{n}.png").convert("RGBA").resize((size, size), Image.LANCZOS)
        ground[n[len("ground-"):]] = img if args.no_seamless else seamless(img)
    obj = {n: fit_square(Image.open(src / f"{n}.png").convert("RGBA"), size) for n in objects}
    slices = farmhouse_slices(src / "farmhouse.png", size)

    def legacy(name):
        if name.startswith("farmhouse:"):
            return slices[int(name.split(":")[1])]
        if name.startswith("ground-"):
            return ground[name[len("ground-"):]]
        return Image.alpha_composite(ground["grass"], obj[name])

    old = [legacy(n) for n in LEGACY]
    tiles, info = [], []
    for n in grounds:
        b = n[len("ground-"):]
        tiles.append(ground[b])
        info.append({"name": n, "corners": [b] * 4, "solid": m["assets"][n].get("solid", False)})
    for low, high in EDGES:
        for index in range(1, 15):
            corners = [high if (index >> i) & 1 else low for i in range(4)]
            tiles.append(edge_tile(ground[low], ground[high], index))
            info.append({"name": f"edge-{low}-{high}-{index:02d}", "corners": corners,
                         "solid": corners.count("water") >= 2})
    for n in objects:
        tiles.append(obj[n])
        info.append({"name": n, "object": True, "solid": m["assets"][n].get("solid", False)})
    cols = 8
    for px, suffix in ((size, "@2x"), (size // 2, "")):
        small = (lambda t: t) if px == size else (lambda t: t.resize((px, px), Image.LANCZOS))
        grid([small(t) for t in old], 7, px).save(dst / f"farm-tiles{suffix}.png")
        grid([small(t) for t in tiles], cols, px).save(dst / f"farm-tiles-full{suffix}.png")
    (dst / "farm-tiles-full.json").write_text(json.dumps(
        {"derived_from": "content/world/art-manifest.json", "tilewidth": size // 2, "columns": cols,
         "corners": "NW, NE, SW, SE", "tiles": [dict(id=i, **t) for i, t in enumerate(info)]}, indent=1) + "\n")
    print(f"{dst}: farm-tiles.png (21 tiles, swaps in for dist/world/maps/farm-tiles.png), "
          f"farm-tiles-full.png ({len(tiles)} tiles), @2x copies, farm-tiles-full.json")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--manifest", default=MANIFEST, help=argparse.SUPPRESS)
    sub = p.add_subparsers(dest="kind", required=True)
    c = sub.add_parser("cut", help="key, split and size a generated image into canonical keyed files")
    c.add_argument("src")
    c.add_argument("--as", dest="names", required=True, help="manifest names, comma separated, left to right")
    c.add_argument("--keyed", required=True)
    c.set_defaults(run=cmd_cut)
    for name, fn, extra in (("paint", cmd_paint, ()), ("check", cmd_check, ()),
                            ("anchors", cmd_anchors, ("out",)), ("sheets", cmd_sheets, ("out",)),
                            ("tileset", cmd_tileset, ("out",))):
        s = sub.add_parser(name)
        s.add_argument("keyed")
        for e in extra:
            s.add_argument(e)
        s.set_defaults(run=fn)
        if name == "paint":
            s.add_argument("--value", type=int, default=200, help="how light a pixel must be to count as paint")
        if name == "check":
            s.add_argument("--complete", action="store_true",
                           help="also fail while any required image is missing (a runtime-ready set)")
        if name == "tileset":
            s.add_argument("--no-seamless", action="store_true", help="use ground textures as they are")
    args = p.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()
