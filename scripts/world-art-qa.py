#!/usr/bin/env python3
"""Spec 667 §7 F3: World art QA checker verifying alpha / magenta keyability,
non-empty bounds, framing margin, target dimensions, and atlas cell fit (96x144 for characters).
"""
import argparse
import json
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("This script needs Pillow: pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "content" / "world" / "art-manifest.json"
PERSON_CELL = (96, 144)


def is_magenta_pixel(r: int, g: int, b: int) -> bool:
    return r >= 180 and b >= 180 and g <= 110 and (r - g) >= 70 and (b - g) >= 70


def key_magenta_bbox(img: Image.Image):
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    # Check corners for magenta background or transparent alpha.
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    transparent_corners = sum(1 for c in corners if c[3] < 24)
    magenta_corners = sum(1 for c in corners if c[3] >= 24 and is_magenta_pixel(c[0], c[1], c[2]))

    if transparent_corners >= 3:
        mode = "alpha"
        alpha = rgba.getchannel("A").point(lambda a: 255 if a > 24 else 0)
        bbox = alpha.getbbox()
    elif magenta_corners >= 3:
        mode = "magenta"
        min_x, min_y, max_x, max_y = w, h, -1, -1
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a > 24 and not is_magenta_pixel(r, g, b):
                    if x < min_x:
                        min_x = x
                    if y < min_y:
                        min_y = y
                    if x > max_x:
                        max_x = x
                    if y > max_y:
                        max_y = y
        bbox = (min_x, min_y, max_x + 1, max_y + 1) if max_x >= min_x else None
    else:
        mode = "opaque-bg"
        bbox = (0, 0, w, h)
    return mode, bbox, (w, h)


def qa_image(image_path: Path, asset_name: str, manifest: dict, poses: int = 1) -> dict:
    errors = []
    warnings = []
    assets = manifest.get("assets", {})
    spec = assets.get(asset_name)
    if not spec:
        return {"asset": asset_name, "ok": False, "errors": [f"Unknown manifest asset '{asset_name}'"], "warnings": []}

    img = Image.open(image_path)
    mode, bbox, (w, h) = key_magenta_bbox(img)
    if mode == "opaque-bg":
        warnings.append("Opaque non-magenta background detected; requires clean alpha or #FF00FF backdrop before cutting")
    if bbox is None:
        errors.append("Image has empty foreground bounding box after alpha/magenta keying")
        return {"asset": asset_name, "ok": False, "mode": mode, "size": [w, h], "errors": errors, "warnings": warnings}

    bx0, by0, bx1, by1 = bbox
    bw, bh = bx1 - bx0, by1 - by0
    if bw < 8 or bh < 8:
        errors.append(f"Foreground subject too small ({bw}x{bh}px)")

    # Framing margin check: warn if subject touches outer edges (for non-ground tiles).
    kind = spec.get("kind", "")
    clipped_edges = []
    if kind != "ground" and mode != "opaque-bg":
        if bx0 == 0:
            clipped_edges.append("left")
        if by0 == 0:
            clipped_edges.append("top")
        if bx1 == w:
            clipped_edges.append("right")
        if by1 == h:
            clipped_edges.append("bottom")
        if clipped_edges:
            errors.append(f"Foreground touches canvas edge(s): {', '.join(clipped_edges)}")

    # Compute scaled dimensions at manifest fit & verify atlas packing fit (splitting multi-pose strips by clear columns).
    fit = spec.get("fit", {})
    scaled_w, scaled_h = bw, bh
    pose_widths = []
    if "height" in fit:
        target_h = fit["height"]
        factor = target_h / max(1, bh)
        scaled_h = round(bh * factor)
        if poses > 1 and mode in ("alpha", "magenta"):
            rgba = img.convert("RGBA")
            px = rgba.load()
            col_on = []
            for x in range(bx0, bx1):
                found = False
                for y in range(by0, by1):
                    r, g, b, a = px[x, y]
                    if a > 24 and (mode == "alpha" or not is_magenta_pixel(r, g, b)):
                        found = True
                        break
                col_on.append(found)
            runs, start = [], None
            for idx, on in enumerate(col_on + [False]):
                if on and start is None:
                    start = idx
                elif not on and start is not None:
                    runs.append((start, idx))
                    start = None
            widest = max((b - a for a, b in runs), default=0)
            runs = [r for r in runs if (r[1] - r[0]) >= widest * 0.25]
            if len(runs) != poses:
                warnings.append(f"Expected {poses} separated poses, found {len(runs)} horizontal run(s)")
            pose_widths = [round((b - a) * factor) for a, b in runs] or [round((bw / poses) * factor)]
            scaled_w = max(pose_widths)
        else:
            scaled_w = round((bw / max(1, poses)) * factor)
            pose_widths = [scaled_w]
        if spec.get("group") in ("hero", "townsfolk"):
            if scaled_w > PERSON_CELL[0] or scaled_h > PERSON_CELL[1]:
                warnings.append(
                    f"Scaled pose {scaled_w}x{scaled_h}px exceeds {PERSON_CELL[0]}x{PERSON_CELL[1]}px sheet cell; narrow pose or crop tighter"
                )
    elif "width" in fit:
        target_w = fit["width"]
        factor = target_w / max(1, bw)
        scaled_w = round(bw * factor)
        scaled_h = round(bh * factor)
    elif "tile" in fit:
        tile = fit["tile"]
        scaled_w = tile
        scaled_h = tile
        if w < tile or h < tile:
            errors.append(f"Source image {w}x{h}px smaller than manifest tile {tile}px")

    return {
        "asset": asset_name,
        "ok": len(errors) == 0,
        "background_mode": mode,
        "source_size": [w, h],
        "foreground_bbox": [bx0, by0, bx1, by1],
        "scaled_fit_size": [scaled_w, scaled_h],
        "poses": poses,
        "errors": errors,
        "warnings": warnings,
    }


def main():
    parser = argparse.ArgumentParser(description="QA world art candidates against content/world/art-manifest.json.")
    parser.add_argument("--manifest", type=Path, default=MANIFEST)
    parser.add_argument("--item", action="append", default=[], help="Spec as asset_name=path[:poses]")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    results = []
    for entry in args.item:
        if "=" not in entry:
            sys.exit(f"Invalid --item (expected asset=path[:poses]): {entry}")
        asset, rest = entry.split("=", 1)
        poses = 1
        # Split optional :poses suffix carefully on Windows drive paths (e.g. D:\path.png:2)
        if rest.rfind(":") > 1 and rest[rest.rfind(":") + 1:].isdigit():
            idx = rest.rfind(":")
            poses = int(rest[idx + 1:])
            rest = rest[:idx]
        results.append(qa_image(Path(rest), asset.strip(), manifest, poses=poses))

    all_ok = all(r["ok"] for r in results)
    if args.json:
        print(json.dumps({"ok": all_ok, "count": len(results), "results": results}, indent=2))
    else:
        for r in results:
            status = "PASS" if r["ok"] else "FAIL"
            print(f"[{status}] {r['asset']}: {r.get('source_size')} bg={r.get('background_mode')} scaled={r.get('scaled_fit_size')}")
            for w in r["warnings"]:
                print(f"  WARN: {w}")
            for e in r["errors"]:
                print(f"  ERR: {e}")
    if not all_ok:
        sys.exit(1)


if __name__ == "__main__":
    main()
