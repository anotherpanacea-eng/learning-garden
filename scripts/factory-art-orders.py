#!/usr/bin/env python3
"""Spec 667 §7 F3: Generate schema-valid ART-GEN work orders from content/world/art-manifest.json
and docs/world-art-prompts.md in prompt-doc order, skipping assets already present in keyed/ or
packed live sheets (and optionally excluding owner-held fallback slots).
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# LG-95 decision packet: 20 fallback slots held pending owner generate-vs-reuse call.
HELD_FALLBACK_SLOTS = frozenset([
    "hero-walk-left-1", "hero-walk-left-2", "hero-walk-left-3", "hero-walk-left-4",
    "ground-grass-light", "ground-grass-flowers", "ground-soil", "ground-plaza", "ground-dock",
    "rock-small", "tree-pine", "tree-oak", "bush", "flowers-pink", "flowers-yellow",
    "mushrooms", "stump", "fence-h", "fence-v", "lily-pads",
])


def git_head_pin(root: Path) -> str:
    try:
        out = subprocess.check_output(
            ["git", "-C", str(root), "rev-parse", "--short=8", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        if re.fullmatch(r"[0-9a-f]{7,40}", out):
            return out
    except Exception:
        pass
    return "ba15a6ec"


def parse_prompt_order(prompt_md: Path, manifest_assets: dict) -> list[str]:
    """Return manifest asset names in the exact order they appear in the numbered prompt sections of docs/world-art-prompts.md (hero walk first)."""
    text = prompt_md.read_text(encoding="utf-8")
    sec1 = re.search(r"^##\s+1\.", text, re.MULTILINE)
    if sec1:
        text = text[sec1.start():]
    ordered = []
    seen = set()
    range_re = re.compile(r"`([a-z][a-z0-9-]*)-(\d+)`\s+to\s+`-(\d+)`")
    token_re = re.compile(r"`([a-z][a-z0-9-]*)`")

    positions = []
    for m in range_re.finditer(text):
        prefix, start, end = m.group(1), int(m.group(2)), int(m.group(3))
        for idx in range(start, end + 1):
            name = f"{prefix}-{idx}"
            if name in manifest_assets:
                positions.append((m.start(), name))
    for m in token_re.finditer(text):
        name = m.group(1)
        if name in manifest_assets:
            positions.append((m.start(), name))

    positions.sort(key=lambda pair: pair[0])
    for _, name in positions:
        if name not in seen:
            seen.add(name)
            ordered.append(name)
    # Append any remaining manifest assets deterministically after prompt-doc order.
    for name in manifest_assets:
        if name not in seen:
            seen.add(name)
            ordered.append(name)
    return ordered


def group_key_for(name: str, spec: dict) -> str:
    if name.startswith("hero-walk-"):
        parts = name.split("-")
        return "-".join(parts[:3])  # e.g. hero-walk-down
    if name.startswith("folk-"):
        parts = name.split("-")
        return "-".join(parts[:-1])  # pair -ask and -cheer together
    return name


def generate_orders(
    root: Path = ROOT,
    keyed_dir: Path | None = None,
    include_held: bool = False,
    batch: str = "world-art-f3",
    pin: str | None = None,
) -> list[dict]:
    manifest_path = root / "content" / "world" / "art-manifest.json"
    prompt_path = root / "docs" / "world-art-prompts.md"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assets = manifest.get("assets", {})
    ordered_names = parse_prompt_order(prompt_path, assets)
    main_pin = pin or git_head_pin(root)

    present = set()
    if keyed_dir and keyed_dir.is_dir():
        present = {p.stem for p in keyed_dir.glob("*.png")}

    groups = []
    group_map = {}
    for name in ordered_names:
        if name in present:
            continue
        if not include_held and name in HELD_FALLBACK_SLOTS:
            continue
        if assets[name].get("optional") and not include_held:
            continue
        gkey = group_key_for(name, assets[name])
        if gkey not in group_map:
            group_map[gkey] = []
            groups.append((gkey, group_map[gkey]))
        group_map[gkey].append(name)

    orders = []
    for idx, (gkey, names) in enumerate(groups, start=1):
        spec = assets[names[0]]
        fit_desc = json.dumps(spec.get("fit", {}), sort_keys=True)
        order = {
            "id": f"ART-GEN-{idx:02d}-{gkey}",
            "type": "ART-GEN",
            "tier": "M",
            "batch": batch,
            "inputs": {
                "pins": {"main": main_pin},
                "files": [
                    "content/world/art-manifest.json",
                    "docs/world-art-prompts.md",
                ],
                "assets": names,
            },
            "output": f"factory/out/art/{gkey}-candidate.png",
            "checks": [
                f"Generate candidate artwork for {', '.join(names)} matching manifest fit {fit_desc} and docs/world-art-prompts.md style block",
                "Verify alpha/magenta keying, framing margin, dimensions, and atlas cell fit via scripts/world-art-qa.py",
                "Keep unapproved candidate artwork out of live dist/world/art/ sheets until owner review",
            ],
            "accept": "Owner visual review and scripts/world-art-qa.py pass before ART-CUT / ART-WIRE.",
            "forbid": [
                "No real child photos, names, or external copyrighted game assets",
                "Do not overwrite live dist/world/art/ atlases or touch held LG-95 fallback slots without owner sign-off",
            ],
        }
        orders.append(order)
    return orders


def main():
    parser = argparse.ArgumentParser(description="Generate schema-valid ART-GEN orders in prompt-doc order (Spec 667 F3).")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--keyed", type=Path, default=None, help="Directory of existing keyed PNGs to skip")
    parser.add_argument("--include-held", action="store_true", help="Include the 20 held LG-95 fallback slots")
    parser.add_argument("--batch", default="world-art-f3")
    parser.add_argument("--pin", default=None)
    parser.add_argument("--out-dir", type=Path, default=None, help="Write one JSON file per order")
    parser.add_argument("--dry-run", action="store_true", help="Print orders as JSON to stdout without writing files")
    args = parser.parse_args()

    orders = generate_orders(
        root=args.root,
        keyed_dir=args.keyed,
        include_held=args.include_held,
        batch=args.batch,
        pin=args.pin,
    )
    if args.out_dir and not args.dry_run:
        args.out_dir.mkdir(parents=True, exist_ok=True)
        for order in orders:
            (args.out_dir / f"{order['id']}.json").write_text(json.dumps(order, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote {len(orders)} ART-GEN orders to {args.out_dir}.")
    else:
        print(json.dumps({"count": len(orders), "orders": orders}, indent=2))


if __name__ == "__main__":
    main()
