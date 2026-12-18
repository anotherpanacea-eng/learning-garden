#!/usr/bin/env python3
"""World art candidate QA validator (Spec 667 F3 companion to scripts/world-art-sheet.py).

Validates generated art candidates BEFORE keying/packing using the EXACT same
keying, pose splitting, scaling, anchor, and cell-fit rules as scripts/world-art-sheet.py:
  - Background mode detection: requires transparent alpha OR flat #FF00FF magenta corners
    (ground tiles are opaque seamless textures and exempt from keying).
  - Non-empty foreground & no clipped canvas edges (non-ground assets).
  - Exact pose count splitting for multi-pose strips (fails on mismatch).
  - Exact 96x144 character cell bounds check around anchor (fails on overflow, matching place()).
  - Exact 2048px Phaser/WebGL atlas dimension limit check after manifest scaling (fails on overflow).
"""
import argparse
import importlib.util
import json
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("This script needs Pillow: pip install pillow")

sys.dont_write_bytecode = True

ATLAS_MAX_EDGE = 2048
ATLAS_GUTTER = 2
ATLAS_MAX_SPRITE_EDGE = ATLAS_MAX_EDGE - (2 * ATLAS_GUTTER)  # 2044 px max so 2px gutters fit <= 2048px atlas


def _load_sheet_module(scripts_dir: Path):
    spec = importlib.util.spec_from_file_location("world_art_sheet", scripts_dir / "world-art-sheet.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def detect_background(img: Image.Image) -> str:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    corners = [
        rgba.getpixel((0, 0)),
        rgba.getpixel((w - 1, 0)),
        rgba.getpixel((0, h - 1)),
        rgba.getpixel((w - 1, h - 1)),
    ]
    if all(px[3] <= 24 for px in corners):
        return "transparent"
    if all(px[3] > 200 and px[0] >= 200 and px[1] <= 80 and px[2] >= 200 for px in corners):
        return "magenta"
    return "opaque"


def qa_candidate(asset_name: str, image_path: Path, manifest: dict, sheet_mod, poses: int = 1) -> dict:
    errors = []
    warnings = []
    assets = manifest.get("assets", {})
    if asset_name not in assets:
        return {
            "asset": asset_name,
            "ok": False,
            "errors": [f"Unknown manifest asset '{asset_name}'"],
            "warnings": [],
        }

    spec = assets[asset_name]
    fit = spec.get("fit", {})
    kind = spec.get("kind", "")

    if not image_path.is_file():
        return {
            "asset": asset_name,
            "ok": False,
            "errors": [f"Candidate file not found: {image_path.name}"],
            "warnings": [],
        }

    raw = Image.open(image_path).convert("RGBA")
    w, h = raw.size
    bg_mode = detect_background(raw)

    if kind == "ground":
        if poses != 1:
            errors.append(f"Ground tile '{asset_name}' expects 1 pose, got {poses}")
        if bg_mode == "magenta":
            errors.append("Ground tile must fill square without #FF00FF magenta background")
        alpha_min, _ = raw.getchannel("A").getextrema()
        if alpha_min < 250:
            errors.append("Ground tile must be fully opaque (no transparent pixels)")
        if w < fit.get("tile", 96) or h < fit.get("tile", 96):
            errors.append(f"Ground tile {w}x{h} smaller than target {fit.get('tile', 96)}px")
        return {
            "asset": asset_name,
            "kind": kind,
            "source_size": [w, h],
            "background_mode": bg_mode,
            "poses_expected": poses,
            "poses_found": 1,
            "ok": len(errors) == 0,
            "errors": errors,
            "warnings": warnings,
        }

    # Non-ground sprites MUST have transparent or flat #FF00FF magenta corners!
    if bg_mode == "opaque":
        errors.append("Opaque non-keyed background detected; expected transparent or flat #FF00FF magenta corners")
        return {
            "asset": asset_name,
            "kind": kind,
            "source_size": [w, h],
            "background_mode": bg_mode,
            "poses_expected": poses,
            "poses_found": 0,
            "ok": False,
            "errors": errors,
            "warnings": warnings,
        }

    # Always key via the EXACT world-art-sheet.py / world-art-key.py algorithm (even for transparent inputs,
    # matching cmd_cut so magenta foregrounds that disappear during cut fail QA too!).
    keyed = sheet_mod.keyed_image(image_path)
    alpha = keyed.getchannel("A").point(lambda a: 255 if a > 24 else 0)
    bbox = alpha.getbbox()
    if bbox is None:
        errors.append("Image has empty foreground after keying")
        return {
            "asset": asset_name,
            "kind": kind,
            "source_size": [w, h],
            "background_mode": bg_mode,
            "poses_expected": poses,
            "poses_found": 0,
            "ok": False,
            "errors": errors,
            "warnings": warnings,
        }

    # Edge clipping check on original canvas.
    if bbox[0] == 0 or bbox[1] == 0 or bbox[2] == w or bbox[3] == h:
        errors.append(f"Foreground touches canvas edge (bbox {list(bbox)} in {w}x{h}); needs clear margin")

    # Follow scripts/world-art-sheet.py cmd_cut() order: handle square tiles BEFORE pose splitting so
    # multi-component object tiles (e.g. a ring of three mushrooms) are never falsely split as multiple poses!
    scaled_frames = []
    if "tile" in fit:
        if poses != 1:
            errors.append(f"Tile asset '{asset_name}' expects 1 pose, got {poses}")
            return {
                "asset": asset_name,
                "kind": kind,
                "source_size": [w, h],
                "background_mode": bg_mode,
                "poses_expected": poses,
                "poses_found": 1,
                "ok": False,
                "errors": errors,
                "warnings": warnings,
            }
        side = fit["tile"]
        scaled_frames = [sheet_mod.fit_square(keyed, side)]
        poses_found = 1
    else:
        try:
            frames = sheet_mod.split_frames(keyed, poses)
        except SystemExit as exc:
            errors.append(str(exc))
            return {
                "asset": asset_name,
                "kind": kind,
                "source_size": [w, h],
                "background_mode": bg_mode,
                "poses_expected": poses,
                "poses_found": 0,
                "ok": False,
                "errors": errors,
                "warnings": warnings,
            }
        if "height" in fit:
            factor = fit["height"] / max(f.height for f in frames)
        elif "width" in fit:
            factor = fit["width"] / max(f.width for f in frames)
        else:
            factor = 1.0
        scaled_frames = [sheet_mod.scaled(f, factor) for f in frames]
        poses_found = len(frames)

    frame_reports = []
    cw, ch = sheet_mod.CELL
    foot_pad = sheet_mod.FOOT_PAD

    for idx, sf in enumerate(scaled_frames):
        fw, fh = sf.size
        anchor = sheet_mod.anchor_of(spec, sf)
        frame_reports.append({"pose": idx + 1, "scaled_size": [fw, fh], "anchor": anchor})

        # Atlas packing limit (dist/world/art/README.md <= 2048 px including world-art-pack.py 2px gutters -> 2044 px max)
        if fw > ATLAS_MAX_SPRITE_EDGE or fh > ATLAS_MAX_SPRITE_EDGE:
            errors.append(
                f"Pose {idx + 1} scaled size {fw}x{fh} exceeds {ATLAS_MAX_SPRITE_EDGE}px gutter-inclusive atlas limit ({ATLAS_MAX_EDGE}px with {ATLAS_GUTTER}px gutters)"
            )

        # Exact character sheet cell bounds check matching world-art-sheet.py place()!
        if kind == "character" and asset_name != "hero-broom":
            sbox = sf.getchannel("A").getbbox()
            if sbox:
                x = cw // 2 - anchor[0]
                y = ch - foot_pad - anchor[1]
                if x + sbox[0] < 0 or y + sbox[1] < 0 or x + sbox[2] > cw or y + sbox[3] > ch:
                    errors.append(
                        f"Pose {idx + 1} spans x={x + sbox[0]}..{x + sbox[2]}, y={y + sbox[1]}..{y + sbox[3]} "
                        f"around anchor {anchor}, exceeding {cw}x{ch} character cell"
                    )

    return {
        "asset": asset_name,
        "kind": kind,
        "source_size": [w, h],
        "background_mode": bg_mode,
        "poses_expected": poses,
        "poses_found": poses_found,
        "frames": frame_reports,
        "ok": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
    }


def main():
    parser = argparse.ArgumentParser(description="Run strict F3 QA checks on candidate world art PNGs.")
    parser.add_argument("--root", default=str(Path(__file__).resolve().parent.parent))
    parser.add_argument(
        "--item",
        action="append",
        required=True,
        help="Asset spec as <asset>=<path> or <asset>:<poses>=<path>",
    )
    parser.add_argument("--json", action="store_true", help="Emit JSON report (zero local paths)")
    args = parser.parse_args()

    root = Path(args.root)
    manifest = json.loads((root / "content" / "world" / "art-manifest.json").read_text(encoding="utf-8"))
    sheet_mod = _load_sheet_module(root / "scripts")

    results = []
    for raw_item in args.item:
        if "=" not in raw_item:
            sys.exit(f"Invalid --item syntax (expected asset[:poses]=path): {raw_item}")
        lhs, rhs = raw_item.split("=", 1)
        if ":" in lhs:
            asset_name, pose_str = lhs.split(":", 1)
            poses = int(pose_str)
        else:
            asset_name, poses = lhs, 1
        results.append(qa_candidate(asset_name.strip(), Path(rhs.strip()), manifest, sheet_mod, poses=poses))

    report = {
        "ok": all(r["ok"] for r in results),
        "count": len(results),
        "results": results,
    }
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        for r in results:
            status = "PASS" if r["ok"] else "FAIL"
            print(f"[{status}] {r['asset']} ({r.get('background_mode')}, poses={r.get('poses_found')}/{r.get('poses_expected')})")
            for e in r["errors"]:
                print(f"  ERROR: {e}")
    if not report["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
