#!/usr/bin/env python3
"""Checks for content/world/art-manifest.json and scripts/world-art-sheet.py, on drawn stand-ins.

    python3 test/world-art-sheet-test.py
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "world-art-sheet.py"
MANIFEST = json.loads((ROOT / "content" / "world" / "art-manifest.json").read_text())
MAGENTA = (255, 0, 255)


def run(*args):
    return subprocess.run([sys.executable, str(SCRIPT), *map(str, args)], capture_output=True, text=True)


def strip(path, poses, size=(1000, 500)):
    """poses: (height, foot line) per pose, drawn as blocks on magenta."""
    img = Image.new("RGB", size, MAGENTA)
    d = ImageDraw.Draw(img)
    step = size[0] // len(poses)
    for i, (h, foot) in enumerate(poses):
        x = step // 2 + i * step
        d.rectangle((x - h // 4, foot - h, x + h // 4, foot), fill=(40 + i * 40, 90, 60))
    d.rectangle((size[0] - 8, 10, size[0] - 6, 12), fill=(10, 10, 10))  # a speck, not a pose
    img.save(path)


def main():
    failures = []

    def check(ok, what):
        if not ok:
            failures.append(what)

    # The manifest itself.
    assets, anims = MANIFEST["assets"], MANIFEST["animations"]
    check(all(re.fullmatch(r"[a-z][a-z0-9-]*", n) for n in list(assets) + list(anims)), "bad names")
    check(all(f in assets for a in anims.values() for f in a["frames"]), "animation frame not in assets")
    check(all(a["fallback"]["mirror"] in anims for a in anims.values() if "fallback" in a), "mirror target")
    sites = set(re.findall(r"\{id: '([a-zA-Z]+)', kind:", (ROOT / "dist" / "world" / "core.mjs").read_text()))
    check(sites == {"barn", "shopA", "cottage", "shopB", "boat"}, f"site ids in core.mjs changed: {sites}")
    roles = {r for s in assets.values() for r in ([s["role"]] if isinstance(s.get("role"), str) else s.get("role", []))}
    check(roles <= sites | {"library", "coven", "cauldron", "egg"}, f"unknown roles {roles - sites}")
    check(all(s["fit"]["width"] == s["footprint"][0] * MANIFEST["tile"] for s in assets.values()
              if s["kind"] == "building"), "building width must be footprint x tile")
    check(all(s.get("paint", "").endswith("-paint") for s in assets.values() if "paint" in s), "paint names")

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        keyed = tmp / "keyed"
        walk = [(300, 420), (290, 410), (300, 430), (290, 400)]
        for d in ("down", "right", "up"):
            strip(tmp / f"{d}.png", walk)
            r = run("cut", tmp / f"{d}.png", "--keyed", keyed, "--as", ",".join(f"hero-walk-{d}-{i}" for i in range(1, 5)))
            check(r.returncode == 0, f"cut {d}: {r.stderr}")
        heights = [Image.open(keyed / f"hero-walk-down-{i}.png").height for i in range(1, 5)]
        check(heights[0] == 136 and heights[1] < 136, f"strip poses should share one scale: {heights}")
        r = run("cut", tmp / "down.png", "--keyed", tmp / "bad", "--as", "hero-walk-down-1,hero-walk-down-2")
        check(r.returncode != 0 and "found 4 poses" in r.stderr + r.stdout, "wrong pose count should fail clearly")
        r = run("cut", tmp / "down.png", "--keyed", tmp / "bad", "--as", "not-a-thing")
        check(r.returncode != 0 and "not in the manifest" in r.stderr + r.stdout, "unknown name should fail")

        folk = sorted({n.rsplit("-", 1)[0] for n, s in assets.items() if s.get("group") == "townsfolk"})
        for f in folk:
            strip(tmp / f"{f}.png", [(300, 450), (340, 450)])
            r = run("cut", tmp / f"{f}.png", "--keyed", keyed, "--as", f"{f}-ask,{f}-cheer")
            check(r.returncode == 0, f"cut {f}: {r.stderr}")

        r = run("sheets", keyed, tmp / "sheets")
        check(r.returncode == 0, f"sheets: {r.stderr}")
        hero = Image.open(tmp / "sheets" / "hero-walk@2x.png")
        check(hero.size == (384, 576), f"hero sheet {hero.size}")
        boxes = [hero.crop((c * 96, r * 144, c * 96 + 96, r * 144 + 144)).getbbox() for r in range(4) for c in range(4)]
        check(all(b and b[3] == 140 for b in boxes), f"feet not on the foot line: {boxes}")
        check(all(abs((b[0] + b[2]) / 2 - 48) <= 1 for b in boxes), "poses not centred")
        info = json.loads((tmp / "sheets" / "hero-walk@2x.json").read_text())
        left = info["animations"]["hero-walk-left"]
        check(left["mirrored"] and left["frames"] == [4, 5, 6, 7], "left walk should be the mirrored right walk in row 2")
        town = Image.open(tmp / "sheets" / "townsfolk@2x.png")
        check(town.size == (96 * len(folk), 288), f"townsfolk sheet {town.size}")

        # A frame that would draw into a neighbouring cell is refused, by name.
        wide = tmp / "wide"
        for f in keyed.glob("*.png"):
            (wide / f.name).parent.mkdir(exist_ok=True)
            (wide / f.name).write_bytes(f.read_bytes())
        Image.new("RGBA", (120, 136), (40, 90, 60, 255)).save(wide / "hero-walk-down-2.png")
        r = run("sheets", wide, tmp / "wide-out")
        check(r.returncode != 0 and "hero-walk-down frame 2" in r.stderr + r.stdout, f"wide pose not refused: {r.stdout}{r.stderr}")
        r = run("check", wide)
        check(r.returncode == 1 and "hero-walk-down-2: drawing 120 px wide" in r.stdout, "check should flag a wide pose")
        # An off-centre anchor: narrow enough, but its anchor at the left edge pushes it out.
        Image.open(keyed / "hero-walk-down-2.png").save(wide / "hero-walk-down-2.png")
        lopsided = Image.new("RGBA", (90, 136), (0, 0, 0, 0))
        lopsided.paste((40, 90, 60, 255), (0, 0, 90, 136))
        lopsided.save(wide / "folk-baker-ask.png")
        manifest = json.loads((ROOT / "content" / "world" / "art-manifest.json").read_text())
        manifest["assets"]["folk-baker-ask"]["anchor"] = [5, 136]
        (tmp / "manifest.json").write_text(json.dumps(manifest))
        r = run("--manifest", tmp / "manifest.json", "sheets", wide, tmp / "wide-out")
        check(r.returncode != 0 and "folk-baker-ask" in r.stderr + r.stdout, f"off-centre anchor not refused: {r.stdout}{r.stderr}")

        # A building with white walls: cut to its width, split the paint.
        shop = Image.new("RGB", (600, 500), MAGENTA)
        d = ImageDraw.Draw(shop)
        d.rectangle((100, 200, 500, 450), fill=(246, 244, 240))
        d.polygon([(80, 200), (300, 60), (520, 200)], fill=(147, 70, 88))
        shop.save(tmp / "shop.png")
        r = run("cut", tmp / "shop.png", "--keyed", keyed, "--as", "shop-bakery")
        check(r.returncode == 0 and Image.open(keyed / "shop-bakery.png").width == 384, f"building cut: {r.stderr}")
        r = run("paint", keyed)
        check(r.returncode == 0 and (keyed / "shop-bakery-paint.png").exists(), f"paint: {r.stderr}")
        paint = Image.open(keyed / "shop-bakery-paint.png")
        check(paint.getpixel((192, 250))[3] == 255 and paint.getpixel((192, 60))[3] == 0, "paint mask wrong")

        run("anchors", keyed, tmp / "anchors.json")
        anchors = json.loads((tmp / "anchors.json").read_text())
        b = Image.open(keyed / "shop-bakery.png")
        check(anchors["shop-bakery"] == [192, b.height] and anchors["shop-bakery-paint"] == anchors["shop-bakery"],
              f"building anchor {anchors.get('shop-bakery')}")
        check(anchors["hero-walk-down-1"][1] == Image.open(keyed / "hero-walk-down-1.png").height, "foot anchor")

        r = run("check", keyed)
        check(r.returncode == 0 and "not complete" in r.stdout and "hero-walk-left" not in r.stdout,
              f"check should list what is missing, not optional frames: {r.stdout}{r.stderr}")
        r = run("check", keyed, "--complete")
        check(r.returncode == 1 and "not complete" in r.stdout, "check --complete should fail while art is missing")
        Image.new("RGBA", (4, 4)).save(keyed / "stray.png")
        r = run("check", keyed)
        check(r.returncode == 1 and "stray.png: not in the manifest" in r.stdout, "stray file should be flagged")
        (keyed / "stray.png").unlink()

        # Ground and objects, then the tile sets.
        colours = {"grass": (124, 196, 122), "grass-light": (150, 210, 140), "grass-flowers": (124, 196, 122),
                   "path": (233, 207, 155), "sand": (240, 220, 170), "water": (106, 168, 232),
                   "soil": (110, 80, 60), "plaza": (216, 207, 194), "dock": (140, 110, 90)}
        for name, c in colours.items():
            Image.new("RGB", (300, 300), c).save(tmp / f"g-{name}.png")
            run("cut", tmp / f"g-{name}.png", "--keyed", keyed, "--as", f"ground-{name}")
        objects = [n for n, s in assets.items() if s["kind"] == "object" and "tile" in s["fit"]]
        blob = Image.new("RGB", (200, 150), MAGENTA)
        ImageDraw.Draw(blob).ellipse((30, 20, 170, 140), fill=(80, 60, 40))
        blob.save(tmp / "blob.png")
        for n in objects:
            run("cut", tmp / "blob.png", "--keyed", keyed, "--as", n)
        check(Image.open(keyed / "rock.png").size == (96, 96), "object tile size")
        r = run("tileset", keyed, tmp / "tiles")
        check(r.returncode != 0 and "farmhouse.png" in r.stderr + r.stdout, "missing farmhouse should be named")
        run("cut", tmp / "blob.png", "--keyed", keyed, "--as", "farmhouse")
        r = run("tileset", keyed, tmp / "tiles")
        check(r.returncode == 0, f"tileset failed: {r.stderr}")
        out = tmp / "tiles"
        check(Image.open(out / "farm-tiles.png").size == (336, 144), "drop-in tileset must match the map's 336x144")
        check(Image.open(out / "farm-tiles@2x.png").size == (672, 288), "2x drop-in size")
        manifest = json.loads((out / "farm-tiles-full.json").read_text())
        n = len(manifest["tiles"])
        check(n == len(colours) + 14 * 5 + len(objects), f"tile count {n}")
        full = Image.open(out / "farm-tiles-full@2x.png")
        check(full.size == (8 * 96, -(-n // 8) * 96), f"full sheet size {full.size}")
        first = next(t["id"] for t in manifest["tiles"] if t["name"] == "edge-grass-path-01")

        def tile(index):
            i = first + index - 1
            return full.crop(((i % 8) * 96, (i // 8) * 96, (i % 8 + 1) * 96, (i // 8 + 1) * 96))
        a, b = tile(10), tile(5)  # NE+SE beside NW+SW: all path across the join
        check([a.getpixel((95, y))[:3] for y in range(96)] == [b.getpixel((0, y))[:3] for y in range(96)],
              "edge tiles don't meet")
        check(tile(1).getpixel((2, 2))[:3] == colours["path"] and tile(1).getpixel((93, 93))[:3] == colours["grass"],
              "corner tile 1 should be path at NW only")
        solid = {t["name"]: t["solid"] for t in manifest["tiles"]}
        check(solid["ground-water"] and not solid["ground-sand"] and solid["edge-sand-water-07"]
              and not solid["edge-sand-water-01"] and solid["rock"] and not solid["reeds"], "solidity")

    for f in failures:
        print("FAIL:", f)
    print("ok" if not failures else f"{len(failures)} failed")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
