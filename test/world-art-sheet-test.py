#!/usr/bin/env python3
"""Checks for scripts/world-art-sheet.py on drawn stand-ins (no generated art needed).

    python3 test/world-art-sheet-test.py
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "world-art-sheet.py"
MAGENTA = (255, 0, 255)


def run(*args):
    return subprocess.run([sys.executable, str(SCRIPT), *map(str, args)], capture_output=True, text=True)


def person(draw, x, foot, height, colour):
    draw.rectangle((x - height // 4, foot - height, x + height // 4, foot), fill=colour)


def main():
    failures = []

    def check(ok, what):
        if not ok:
            failures.append(what)

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        # A strip of four poses at a different scale and baseline from the cell,
        # one pose 10 px shorter (the bob), feet on different lines.
        strip = Image.new("RGB", (1000, 500), MAGENTA)
        d = ImageDraw.Draw(strip)
        for i, (h, foot) in enumerate([(300, 420), (290, 410), (300, 430), (290, 400)]):
            person(d, 120 + i * 240, foot, h, (40 + i * 40, 90, 60))
        d.rectangle((990, 10, 992, 12), fill=(10, 10, 10))  # a speck, not a pose
        strip.save(tmp / "strip.png")

        r = run("sheet", tmp / "sheet.png", "--cell", "96x144", "--frames", "4",
                "--row", "mirror:2", "--row", tmp / "strip.png")
        check(r.returncode == 0, f"sheet failed: {r.stderr}")
        sheet = Image.open(tmp / "sheet.png")
        boxes_m = [sheet.crop((c * 96, 0, c * 96 + 96, 144)).getbbox() for c in range(4)]
        check(all(b and b[3] == 140 for b in boxes_m), f"mirrored row of a later row: {boxes_m}")
        sheet = sheet.crop((0, 144, 384, 288))
        check(Image.open(tmp / "sheet.png").size == (384, 288), "sheet size")
        boxes = [sheet.crop((c * 96, 0, c * 96 + 96, 144)).getbbox() for c in range(4)]
        check(all(b[3] == 140 for b in boxes), f"feet not on the foot line: {boxes}")
        check(boxes[0][1] == 0 and boxes[1][1] > 0, f"tallest pose should fill the cell, shorter keep the bob: {boxes}")
        check(abs((boxes[0][0] + boxes[0][2]) / 2 - 48) <= 1, "pose not centred")
        check(sheet.getpixel((48, 100))[3] == 255 and sheet.getpixel((2, 2))[3] == 0, "keying failed")

        r = run("sheet", tmp / "cols.png", "--frames", "4", "--column", tmp / "strip.png", "--column", "mirror:1")
        check(r.returncode == 0 and Image.open(tmp / "cols.png").size == (192, 576), f"column sheet: {r.stderr}")
        r = run("sheet", tmp / "bad.png", "--frames", "5", "--row", tmp / "strip.png")
        check(r.returncode != 0 and "found 4 poses" in r.stderr + r.stdout, "wrong pose count should fail clearly")

        # Paint: white walls split out, roof stays.
        shop = Image.new("RGBA", (200, 160), (0, 0, 0, 0))
        d = ImageDraw.Draw(shop)
        d.rectangle((20, 60, 180, 160), fill=(246, 244, 240, 255))
        d.polygon([(10, 60), (100, 0), (190, 60)], fill=(147, 70, 88, 255))
        shop.save(tmp / "shop-bakery.png")
        r = run("paint", tmp / "shop-bakery.png")
        check(r.returncode == 0, f"paint failed: {r.stderr}")
        paint = Image.open(tmp / "shop-bakery-paint.png")
        check(paint.getpixel((100, 120))[3] == 255 and paint.getpixel((100, 40))[3] == 0, "paint mask wrong")

        # Tileset from flat stand-ins.
        keyed = tmp / "keyed"
        keyed.mkdir()
        import importlib.util
        sys.dont_write_bytecode = True
        spec = importlib.util.spec_from_file_location("sheet", SCRIPT)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        colours = {"grass": (124, 196, 122), "grass-light": (150, 210, 140), "grass-flowers": (124, 196, 122),
                   "path": (233, 207, 155), "sand": (240, 220, 170), "water": (106, 168, 232),
                   "soil": (110, 80, 60), "plaza": (216, 207, 194), "dock": (140, 110, 90)}
        for name, c in colours.items():
            Image.new("RGB", (300, 300), c).save(keyed / f"ground-{name}.png")
        for name in mod.OBJECTS + ["farmhouse"]:
            img = Image.new("RGB", (200, 150), MAGENTA)
            ImageDraw.Draw(img).ellipse((30, 20, 170, 140), fill=(80, 60, 40))
            img.save(keyed / f"{name}.png")
        out = tmp / "tiles"
        r = run("tileset", keyed, out)
        check(r.returncode == 0, f"tileset failed: {r.stderr}")
        legacy = Image.open(out / "farm-tiles.png")
        check(legacy.size == (336, 144), f"drop-in tileset must match the map's 336x144, got {legacy.size}")
        check(Image.open(out / "farm-tiles@2x.png").size == (672, 288), "2x drop-in size")
        manifest = json.loads((out / "farm-tiles-full.json").read_text())
        n = len(manifest["tiles"])
        check(n == len(mod.BASES) + 14 * len(mod.EDGES) + len(mod.OBJECTS), f"tile count {n}")
        full = Image.open(out / "farm-tiles-full@2x.png")
        check(full.size == (8 * 96, -(-n // 8) * 96), f"full sheet size {full.size}")
        # Neighbouring edge tiles agree along their shared side: tile NE+SE (10)
        # next to tile NW+SW (5) is all top terrain across the join.
        first = next(t["id"] for t in manifest["tiles"] if t["name"] == "edge-grass-path-01")

        def tile(index):
            i = first + index - 1
            return full.crop(((i % 8) * 96, (i // 8) * 96, (i % 8 + 1) * 96, (i // 8 + 1) * 96))
        a, b = tile(10), tile(5)
        right = [a.getpixel((95, y))[:3] for y in range(96)]
        left = [b.getpixel((0, y))[:3] for y in range(96)]
        check(right == left, "edge tiles don't meet")
        check(tile(1).getpixel((2, 2))[:3] == colours["path"] and tile(1).getpixel((93, 93))[:3] == colours["grass"],
              "corner tile 1 should be path at NW only")
        solid = {t["name"]: t["solid"] for t in manifest["tiles"]}
        check(solid["ground-water"] and not solid["ground-sand"] and solid["edge-sand-water-07"] and not solid["edge-sand-water-01"],
              "water solidity")

        (keyed / "ground-dock.png").unlink()
        r = run("tileset", keyed, out)
        check(r.returncode != 0 and "ground-dock.png" in r.stderr + r.stdout, "missing file should be named")

    for f in failures:
        print("FAIL:", f)
    print("ok" if not failures else f"{len(failures)} failed")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
