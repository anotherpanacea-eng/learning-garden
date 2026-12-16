#!/usr/bin/env python3
"""Spec 667 F3 ART-GEN order generator driven by art-manifest.json, docs/world-art-prompts.md,
existing packed art under dist/world/art/, and LG-95 held orders in factory/orders/willowbank-library/.

Ordering follows docs/world-art-prompts.md strictly:
  1. Hero walk strips (hero-walk-down, hero-walk-right, hero-walk-up, optional hero-walk-left, hero-stand, hero-broom)
  2. Townsfolk 2-pose strips (farmer, baker, granny, shopkeeper, fisher, witch-plum, witch-teal, witch-rose)
  3. Buildings (farmhouse, library, barn-ruin before barn, shop-ruin-a/b, cottage-ruin before cottage, boat-broken before boat, 5 shops)
  4. Ground tiles & objects, followed by any remaining manifest slots (cauldron, egg, well, dragon)

By default:
  - Skips assets already packed in dist/world/art/ (unless --keyed or --ignore-packed is passed).
  - Skips the 20 LG-95 held orders (23 manifest assets with `inputs.requires` in factory/orders/willowbank-library/
    that are not yet packed in scenery.json), unless --include-held is passed.
  - Fills `inputs.prompt` from docs/world-art-prompts.md (or existing order prompt) and sets
    `output` to `Dropbox learning-garden-media/world-art/originals/<slug>-1.<original-extension>`.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

HERO_PACKED_NAMES = {
    f"hero-walk-{d}-{i}"
    for d in ("down", "left", "right", "up")
    for i in (1, 2, 3, 4)
}
TOWNSFOLK_PACKED_NAMES = {
    f"folk-{who}-{pose}"
    for who in ("farmer", "baker", "granny", "shopkeeper", "fisher")
    for pose in ("ask", "cheer")
}
WILLOWBANK_REUSE_MAP = {
    "hero-stand": "hero",
    "farmhouse": "farmhouse",
    "cauldron": "pot",
    "egg": "egg",
}


def get_head_pin(root: Path) -> str:
    try:
        out = subprocess.check_output(
            ["git", "-C", str(root), "rev-parse", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        if re.fullmatch(r"[0-9a-f]{40}", out):
            return out
    except Exception:
        pass
    return "0000000000000000000000000000000000000000"


def load_packed_assets(root: Path) -> set[str]:
    packed = set()
    art_dir = root / "dist" / "world" / "art"
    scenery = art_dir / "scenery.json"
    if scenery.is_file():
        data = json.loads(scenery.read_text(encoding="utf-8"))
        frames = data.get("frames", {})
        if isinstance(frames, dict):
            packed.update(frames.keys())
    if (art_dir / "hero-walk.png").is_file():
        packed.update(HERO_PACKED_NAMES)
    if (art_dir / "townsfolk.png").is_file():
        packed.update(TOWNSFOLK_PACKED_NAMES)
    willowbank = art_dir / "willowbank.json"
    if willowbank.is_file():
        wframes = json.loads(willowbank.read_text(encoding="utf-8")).get("frames", {})
        for manifest_name, frame_key in WILLOWBANK_REUSE_MAP.items():
            if frame_key in wframes:
                packed.add(manifest_name)
    return packed


def load_existing_library_orders(root: Path) -> dict[str, dict]:
    """Index existing ART-GEN orders under factory/orders/willowbank-library/ by asset name."""
    by_asset = {}
    lib_dir = root / "factory" / "orders" / "willowbank-library"
    if not lib_dir.is_dir():
        return by_asset
    for path in sorted(lib_dir.glob("ART-GEN-*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for asset in data.get("inputs", {}).get("assets", []):
            by_asset[asset] = data
    return by_asset


STYLE_BLOCK = (
    "Use the Willowbank style key for light, palette and brushwork: three-quarter top-down view, "
    "warm light from the upper left, rounded shapes, fine warm-brown ink (#5a3d2b), gentle shading in two or three tones, "
    "no texture noise, pixel art or photorealism."
)


def extract_blockquote(section: str) -> str:
    lines = []
    for line in section.splitlines():
        if line.startswith(">"):
            lines.append(line.lstrip(">").strip())
        elif lines:
            break
    return " ".join(lines).replace("[style block]", STYLE_BLOCK).strip()


def parse_prompt_groups(prompts_text: str, manifest_assets: dict) -> list[dict]:
    """Parse docs/world-art-prompts.md into ordered generation groups with filled prompts."""
    m = re.search(r"^##\s+1\.", prompts_text, flags=re.MULTILINE)
    body = prompts_text[m.start():] if m else prompts_text
    sections = re.split(r"(?=^##\s+\d+\.)", body, flags=re.MULTILINE)
    sec_by_num = {}
    for sec in sections:
        hdr = re.match(r"^##\s+(\d+)\.", sec)
        if hdr:
            sec_by_num[int(hdr.group(1))] = sec

    groups = []
    seen = set()

    def add_group(slug: str, assets: list[str], prompt: str):
        valid = [a for a in assets if a in manifest_assets and a not in seen]
        if not valid:
            return
        seen.update(valid)
        groups.append({"slug": slug, "assets": valid, "prompt": prompt.strip()})

    # Section 1: Hero walk strips + stand + broom
    sec1 = sec_by_num.get(1, "")
    walk_template = extract_blockquote(sec1)
    for row in re.findall(r"^\|\s*`([^`|]+)`[^|]*\|\s*([^|]+)\|\s*`([^`|]+)`", sec1, flags=re.MULTILINE):
        orig, direction, cut_start = row[0].strip(), row[1].strip(), row[2].strip()
        base = re.sub(r"-1$", "", cut_start)
        frames = [f"{base}-{i}" for i in (1, 2, 3, 4)]
        prompt = walk_template.replace("[DIRECTION]", direction) if walk_template else direction
        add_group(base, frames, prompt)
    add_group(
        "hero-stand",
        ["hero-stand"],
        "Match the Willowbank style key. Standing three-quarter front pose of the hero girl on flat #FF00FF magenta, clear margin, no ground shadow or text.",
    )
    add_group(
        "hero-broom",
        ["hero-broom"],
        "Match the Willowbank style key. The hero girl flying on a worn ribbon-bound broom on flat #FF00FF magenta, clear margin, no ground shadow or text.",
    )

    # Section 2: Townsfolk 2-pose strips
    sec2 = sec_by_num.get(2, "")
    folk_template = extract_blockquote(sec2)
    for row in re.findall(r"^\|\s*\d+\s*\|\s*`([^`|]+)`\s*\|\s*[^|]*\|\s*([^|]+)\|", sec2, flags=re.MULTILINE):
        assets = [a.strip() for a in row[0].split(",") if a.strip()]
        person = row[1].strip()
        slug = re.sub(r"-ask$", "", assets[0]) if assets else "folk"
        prompt = folk_template.replace("[PERSON]", person) if folk_template else person
        add_group(slug, assets, prompt)

    # Section 3: Buildings & shops (strip .png so barn-ruin precedes barn!)
    sec3 = sec_by_num.get(3, "")
    for line in sec3.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and "`" in cells[0]:
            nm = re.search(r"`([a-z][a-z0-9-]*)(?:\.png)?`", cells[0])
            if not nm:
                continue
            name = nm.group(1)
            desc = cells[-1]
            if name in manifest_assets and desc and not desc.startswith("---"):
                prompt = (
                    f"Match the Willowbank style key. Flat #FF00FF magenta background, front wall facing the viewer, "
                    f"whole building in frame with clear margin, no shadow or text: {desc}"
                )
                add_group(name, [name], prompt)

    # Section 4: Ground tiles & objects
    sec4 = sec_by_num.get(4, "")
    for line in sec4.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and "`" in cells[0]:
            nm = re.search(r"`(ground-[a-z0-9-]+)(?:\.png)?`", cells[0])
            if nm:
                name = nm.group(1)
                prompt = (
                    f"Match the Willowbank style key. Seamless tileable square ground texture seen from above, "
                    f"no magenta, no objects bigger than a pebble: {cells[1]}"
                )
                add_group(name, [name], prompt)

    # Inline objects list in section 4
    obj_block = sec4.split("Objects, one per image", 1)[1].split("What `tileset` makes", 1)[0] if "Objects, one per image" in sec4 else ""
    for m_obj in re.finditer(r"`([a-z][a-z0-9-]*)(?:\.png)?`(?:\s*\(([^)]+)\))?", obj_block):
        name = m_obj.group(1)
        note = m_obj.group(2) or name.replace("-", " ")
        if name in manifest_assets:
            prompt = (
                f"Match the Willowbank style key. Isolated storybook game object on flat #FF00FF magenta with clear margin, "
                f"96x96 tile standing on bottom centre, no shadow or text: {name} ({note})."
            )
            add_group(name, [name], prompt)

    # Remaining manifest assets not explicitly named in prompt tables (e.g. cauldron, egg, well, dragon)
    for name in manifest_assets:
        if name not in seen:
            prompt = (
                f"Match the Willowbank style key. Isolated storybook world asset '{name}' on flat #FF00FF magenta "
                f"with clear margin, no shadow or text."
            )
            add_group(name, [name], prompt)

    return groups


def generate_orders(
    root: Path,
    batch: str = "world-art-f3",
    keyed_dir: Path | None = None,
    include_held: bool = False,
    include_optional: bool = False,
    ignore_packed: bool = False,
) -> dict:
    manifest = json.loads((root / "content" / "world" / "art-manifest.json").read_text(encoding="utf-8"))
    assets_map = manifest.get("assets", {})
    prompts_text = (root / "docs" / "world-art-prompts.md").read_text(encoding="utf-8")
    existing_lib = load_existing_library_orders(root)
    packed = set() if (keyed_dir is not None or ignore_packed) else load_packed_assets(root)

    # Keyed files present on disk if --keyed supplied.
    keyed_present = set()
    if keyed_dir is not None and keyed_dir.is_dir():
        keyed_present = {p.stem for p in keyed_dir.glob("*.png")}

    # Active LG-95 held assets = orders in factory/orders/willowbank-library/ with `inputs.requires`
    # whose assets are not already live in dist/world/art/scenery.json.
    scenery_path = root / "dist" / "world" / "art" / "scenery.json"
    scenery_live = set(json.loads(scenery_path.read_text(encoding="utf-8")).get("frames", {}).keys()) if scenery_path.is_file() else set()
    held_assets = {
        a
        for a, ord_doc in existing_lib.items()
        if ord_doc.get("inputs", {}).get("requires") and a not in scenery_live
    }

    # Existing order IDs in OTHER batches so same-batch regeneration is idempotent while avoiding cross-batch collisions.
    existing_order_ids = {
        p.stem for p in (root / "factory" / "orders").rglob("*.json")
        if p.parent.name != batch
    } if (root / "factory" / "orders").is_dir() else set()

    pin = get_head_pin(root)
    groups = parse_prompt_groups(prompts_text, assets_map)

    orders = []
    skipped_packed = []
    skipped_held = []
    skipped_optional = []

    for grp in groups:
        slug = grp["slug"]
        grp_assets = grp["assets"]
        # Check optional (e.g. hero-walk-left-1..4)
        if not include_optional and all(assets_map[a].get("optional") for a in grp_assets):
            skipped_optional.extend(grp_assets)
            continue
        # Filter out assets already keyed or already packed in live dist/world/art/
        missing_in_group = [a for a in grp_assets if a not in keyed_present and a not in packed]
        if not missing_in_group:
            skipped_packed.extend(grp_assets)
            continue
        # Multi-pose strips (hero walk / townsfolk) share one scale across poses per world-art-sheet.py cut,
        # so if any pose is missing we regenerate the complete strip so inputs.assets matches the strip prompt!
        order_assets = list(grp_assets) if len(grp_assets) > 1 else missing_in_group
        # Check LG-95 holds
        is_held = any(a in held_assets for a in order_assets)
        if is_held and not include_held:
            skipped_held.extend(order_assets)
            continue

        # Prefer authoritative prompt, references, files, checks, accept, forbid, and requires from existing willowbank-library order when present.
        # Keep LG-95 `requires` holds intact on retries (even when regenerating a packed asset via --ignore-packed or --keyed).
        lib_ref = next((existing_lib[a] for a in order_assets if a in existing_lib), None)
        lib_inputs = lib_ref.get("inputs", {}) if lib_ref else {}
        prompt_text = (lib_inputs.get("prompt") or grp["prompt"]).replace("[style block]", STYLE_BLOCK)
        requires = lib_inputs.get("requires") if lib_ref else None

        output_slug = f"{slug}-pair" if len(order_assets) == 2 and slug.startswith("folk-") else slug
        base_id = f"ART-GEN-{slug}"
        order_id = f"ART-GEN-{batch}-{slug}" if base_id in existing_order_ids else base_id
        existing_order_ids.add(order_id)

        inputs = {
            "pins": {"main": pin},
            "files": lib_inputs.get("files") or ["content/world/art-manifest.json", "docs/world-art-prompts.md"],
            "assets": order_assets,
            "prompt": prompt_text,
        }
        if lib_inputs.get("seat"):
            inputs["seat"] = lib_inputs["seat"]
        if lib_inputs.get("references"):
            inputs["references"] = lib_inputs["references"]
        if requires:
            inputs["requires"] = requires

        order = {
            "id": order_id,
            "type": "ART-GEN",
            "tier": "M",
            "batch": batch,
            "inputs": inputs,
            "output": (lib_ref.get("output") if lib_ref else None)
            or f"Dropbox learning-garden-media/world-art/originals/{output_slug}-1.<original-extension>",
            "checks": (lib_ref.get("checks") if lib_ref else None) or [
                "Verify framing, keying, cell fit, and 2048px atlas limit with scripts/world-art-qa.py.",
                "Verify cut and sheet checks with scripts/world-art-sheet.py check.",
            ],
            "accept": (lib_ref.get("accept") if lib_ref else None)
            or "Owner selects take at map size; Tier B cuts and Tier A wires after review.",
            "forbid": (lib_ref.get("forbid") if lib_ref else None) or [
                "Personal references or save data",
                "New spending or model substitution",
                "Batch generation or overwrites",
                "Keying, repository edits, or deployment by the media seat",
            ],
        }
        orders.append(order)

    return {
        "batch": batch,
        "count": len(orders),
        "held_asset_count": len(held_assets),
        "held_assets": sorted(held_assets),
        "skipped_packed_count": len(skipped_packed),
        "skipped_held_count": len(skipped_held),
        "skipped_optional_count": len(skipped_optional),
        "orders": orders,
    }


def main():
    parser = argparse.ArgumentParser(description="Generate schema-valid F3 ART-GEN orders in prompt-doc order.")
    parser.add_argument("--root", default=str(Path(__file__).resolve().parent.parent))
    parser.add_argument("--batch", default="world-art-f3")
    parser.add_argument("--keyed", default=None, help="Optional keyed art directory (enables check-driven mode)")
    parser.add_argument("--ignore-packed", action="store_true", help="Ignore live dist/world/art/ packed sheets")
    parser.add_argument("--include-held", action="store_true", help="Include the 20 LG-95 held orders (with requires)")
    parser.add_argument("--include-optional", action="store_true", help="Include optional mirrored hero-walk-left frames")
    parser.add_argument("--dry-run", action="store_true", help="Print JSON summary to stdout without writing files")
    parser.add_argument("--out-dir", default=None, help="Directory to write <id>.json order files")
    args = parser.parse_args()

    root = Path(args.root)
    keyed_dir = Path(args.keyed) if args.keyed else None
    result = generate_orders(
        root,
        batch=args.batch,
        keyed_dir=keyed_dir,
        include_held=args.include_held,
        include_optional=args.include_optional,
        ignore_packed=args.ignore_packed,
    )

    if args.out_dir and not args.dry_run:
        out_dir = Path(args.out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        for order in result["orders"]:
            (out_dir / f"{order['id']}.json").write_text(json.dumps(order, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
