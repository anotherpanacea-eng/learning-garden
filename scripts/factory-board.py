#!/usr/bin/env python3
"""Live Learning Garden factory status board (read-only, stdlib only).

Scans the checked-out repository to report concrete counts and readiness
indicators across four axes:
  1. World specs (620+) vs runtime implementation in dist/world/
  2. Factory orders, outputs, and packs.json inventory
  3. Six-act narrative prose, old-app act cores, world story state, and Ink/cutscene spine
  4. Art manifest slots vs packed atlases and queued ART-GEN orders

Usage:
    python3 scripts/factory-board.py
    python3 scripts/factory-board.py --json
"""
from __future__ import annotations

import argparse
from collections import Counter
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]

# Planning/architecture specs that are intentionally doc-only (not world runtime slices)
PLANNING_SPECS = {"620", "627", "666", "667"}


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def scan_world_specs(root: Path) -> dict:
    specs_dir = root / "docs" / "specs"
    world_dir = root / "dist" / "world"
    world_files = sorted(world_dir.glob("*.mjs"))
    world_sources = {
        f.name: f.read_text(encoding="utf-8", errors="ignore")
        for f in world_files
        if f.name != "world.mjs"
    }
    test_dir = root / "test"
    world_tests = sorted(
        f.name for f in test_dir.glob("world-*") if f.is_file()
    )

    spec_rows = []
    for path in sorted(specs_dir.glob("*.md")):
        match = re.match(r"^(\d+)-(.+)\.md$", path.name)
        if not match:
            continue
        num = int(match.group(1))
        if num < 620:
            continue
        title = path.read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip()
        num_str = str(num)
        # Check explicit comment/spec mentions in dist/world/*.mjs (word-bounded, avoiding hex colours)
        pattern = re.compile(rf"(?i)\bspec\s+{num_str}\b|\b{num_str}\s*[·:]")
        matching_files = [name for name, src in world_sources.items() if pattern.search(src)]
        kind = "planning" if num_str in PLANNING_SPECS else "slice"
        spec_rows.append({
            "number": num,
            "file": f"docs/specs/{path.name}",
            "title": title,
            "kind": kind,
            "referenced_in_world": matching_files,
        })

    return {
        "world_spec_count": len(spec_rows),
        "planning_specs": [r["number"] for r in spec_rows if r["kind"] == "planning"],
        "slice_specs": [r["number"] for r in spec_rows if r["kind"] == "slice"],
        "latest_spec_number": max((r["number"] for r in spec_rows), default=None),
        "world_mjs_count": len(world_files),
        "world_content_json_count": len(list((world_dir / "content").glob("*.json"))),
        "world_test_count": len(world_tests),
        "specs": spec_rows,
    }


def scan_factory(root: Path) -> dict:
    orders_root = root / "factory" / "orders"
    out_root = root / "factory" / "out"
    by_batch: Counter[str] = Counter()
    by_type: Counter[str] = Counter()
    art_orders = []
    for path in sorted(orders_root.glob("*/*.json")):
        data = read_json(path)
        by_batch[data.get("batch", path.parent.name)] += 1
        by_type[data.get("type", "unknown")] += 1
        if data.get("type") == "ART-GEN":
            art_orders.append({
                "id": data.get("id"),
                "batch": data.get("batch"),
                "assets": data.get("inputs", {}).get("assets", []),
            })

    outputs = {}
    if out_root.is_dir():
        for sub in sorted(p for p in out_root.iterdir() if p.is_dir()):
            outputs[sub.name] = len([f for f in sub.iterdir() if f.is_file()])

    packs = read_json(root / "factory" / "packs.json")
    return {
        "order_total": sum(by_batch.values()),
        "orders_by_batch": dict(sorted(by_batch.items())),
        "orders_by_type": dict(sorted(by_type.items())),
        "outputs_by_dir": outputs,
        "packs_count": len(packs.get("packs", [])),
        "kinds_of_play_count": len(packs.get("kinds_of_play", [])),
        "art_orders": art_orders,
        "tooling": {
            "factory_readme": (root / "factory" / "README.md").is_file(),
            "factory_check": (root / "scripts" / "factory-check.mjs").is_file(),
            "factory_board": (root / "scripts" / "factory-board.py").is_file(),
            "factory_packs": (root / "scripts" / "factory-packs.py").is_file(),
        },
    }


def scan_narrative_and_dialogue(root: Path) -> dict:
    story_dir = root / "docs" / "content" / "120-story"
    story_files = {}
    for path in sorted(story_dir.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        story_files[path.name] = {"lines": len(text.splitlines()), "words": len(text.split())}

    old_act_cores = sorted(f.name for f in (root / "dist").glob("act-*-core.mjs"))
    old_act_content = sorted(f.name for f in (root / "dist").glob("act-*-content.mjs"))

    first_page_core = (root / "dist" / "world" / "first-page-core.mjs").read_text(encoding="utf-8")
    story_keys = sorted(set(re.findall(r"story\.([a-zA-Z0-9_]+)\s*=", first_page_core)))

    dialogue_spine = {
        "ink_dialogue_dir": (root / "content" / "world" / "dialogue").is_dir(),
        "cutscenes_dir": (root / "content" / "world" / "cutscenes").is_dir(),
        "inkjs_vendored": (root / "dist" / "world" / "vendor" / "ink.js").is_file(),
        "strings_en_json": (root / "dist" / "world" / "content" / "strings.en.json").is_file(),
    }

    key_set = set(story_keys)
    act_markers = [
        ("Act I", bool({"parcel", "tables", "page"} & key_set)),
        ("Act II", bool({"celebrated", "market", "garden", "birthday", "show"} & key_set)),
        ("Act III", bool({"act3", "actThree", "page3"} & key_set)),
        ("Act IV", bool({"act4", "actFour", "page4"} & key_set)),
        ("Act V", bool({"act5", "actFive", "page5"} & key_set)),
        ("Act VI", bool({"act6", "actSix", "page6"} & key_set)),
    ]
    world_acts_live = [name for name, present in act_markers if present]
    world_acts_remaining = [name for name, present in act_markers if not present]

    return {
        "story_docs": story_files,
        "story_total_words": sum(v["words"] for v in story_files.values()),
        "old_app_act_cores": old_act_cores,
        "old_app_act_content": old_act_content,
        "world_story_keys": story_keys,
        "world_acts_live": world_acts_live,
        "world_acts_remaining": world_acts_remaining,
        "dialogue_spine": dialogue_spine,
        "dialogue_spine_ready": all(dialogue_spine.values()),
    }


def scan_art(root: Path) -> dict:
    manifest = read_json(root / "content" / "world" / "art-manifest.json")
    assets = manifest.get("assets", {})
    scenery = read_json(root / "dist" / "world" / "art" / "scenery.json")
    willowbank = read_json(root / "dist" / "world" / "art" / "willowbank.json")

    scenery_frames = set((scenery.get("frames", scenery)).keys())
    willowbank_frames = set((willowbank.get("frames", willowbank)).keys())
    hero_walk_exists = (root / "dist" / "world" / "art" / "hero-walk.png").is_file()
    townsfolk_exists = (root / "dist" / "world" / "art" / "townsfolk.png").is_file()

    # Classify each manifest slot honestly by observable files on disk
    packed_in_atlas = []
    sheet_backed = []
    reused_direct = []
    not_yet_wired = []

    reuse_aliases = {"hero-stand": "hero", "cauldron": "pot"}
    for name in sorted(assets):
        if name in scenery_frames or name in willowbank_frames:
            packed_in_atlas.append(name)
        elif name in reuse_aliases and reuse_aliases[name] in willowbank_frames:
            reused_direct.append(name)
        elif hero_walk_exists and name.startswith("hero-walk-"):
            sheet_backed.append(name)
        elif townsfolk_exists and name.startswith("folk-") and not name.startswith("folk-witch-"):
            sheet_backed.append(name)
        else:
            not_yet_wired.append(name)

    return {
        "manifest_slots": len(assets),
        "packed_in_atlas": len(packed_in_atlas),
        "sheet_backed": len(sheet_backed),
        "reused_direct": len(reused_direct),
        "not_yet_wired_count": len(not_yet_wired),
        "not_yet_wired": not_yet_wired,
        "scenery_frame_count": len(scenery_frames),
        "willowbank_frame_count": len(willowbank_frames),
    }


def build_board(root: Path = ROOT) -> dict:
    specs = scan_world_specs(root)
    factory = scan_factory(root)
    narrative = scan_narrative_and_dialogue(root)
    art = scan_art(root)

    indicators = []
    if not narrative["dialogue_spine_ready"]:
        indicators.append("Narrative/Dialogue unlock: Spec 620 Ink dialogue & cutscene spine is not built yet.")
    indicators.append(
        f"World story progress: {', '.join(narrative['world_acts_live'])} live on farm ({len(narrative['world_story_keys'])} story keys); "
        f"{', '.join(narrative['world_acts_remaining'])} remain to stage in /world/."
    )
    indicators.append(
        f"Art manifest: {art['packed_in_atlas'] + art['sheet_backed'] + art['reused_direct']}/{art['manifest_slots']} slots backed on disk; "
        f"{art['not_yet_wired_count']} slots not yet wired."
    )
    indicators.append(
        f"Factory orders: {factory['order_total']} orders across {len(factory['orders_by_batch'])} batches; "
        f"packs.json holds {factory['packs_count']} packs + {factory['kinds_of_play_count']} kinds."
    )

    return {
        "specs": specs,
        "factory": factory,
        "narrative": narrative,
        "art": art,
        "indicators": indicators,
    }


def format_report(board: dict) -> str:
    s = board["specs"]
    f = board["factory"]
    n = board["narrative"]
    a = board["art"]
    lines = [
        "# Learning Garden Factory Board",
        "",
        "## Key indicators",
    ]
    for item in board["indicators"]:
        lines.append(f"- {item}")

    lines += [
        "",
        "## 1. World specs and runtime",
        f"- World specs (620+): {s['world_spec_count']} total "
        f"({len(s['slice_specs'])} slice specs, {len(s['planning_specs'])} planning specs; latest: {s['latest_spec_number']})",
        f"- Runtime: {s['world_mjs_count']} world .mjs modules, {s['world_content_json_count']} content JSON files, {s['world_test_count']} world test files",
        "",
        "## 2. Factory orders and outputs",
        f"- Orders: {f['order_total']} total -> " + ", ".join(f"{k}={v}" for k, v in f["orders_by_type"].items()),
        "- Batches: " + ", ".join(f"{k} ({v})" for k, v in f["orders_by_batch"].items()),
        "- Outputs: " + ", ".join(f"{k}={v}" for k, v in f["outputs_by_dir"].items()),
        f"- Inventory: {f['packs_count']} proposal packs + {f['kinds_of_play_count']} kinds of play",
        "",
        "## 3. Six-act narrative and dialogue",
        f"- Story docs (120-story): {len(n['story_docs'])} files, {n['story_total_words']} words",
        f"- Old-app act cores: {len(n['old_app_act_cores'])} ({', '.join(n['old_app_act_cores'])})",
        f"- World story keys (first-page-core.mjs): {', '.join(n['world_story_keys'])}",
        f"- Dialogue/cutscene spine (Spec 620): {'READY' if n['dialogue_spine_ready'] else 'NOT YET BUILT'}",
        "",
        "## 4. Art manifest slots",
        f"- Total manifest slots: {a['manifest_slots']}",
        f"- Backed on disk: {a['packed_in_atlas']} atlas frames + {a['sheet_backed']} walk/townsfolk sheet frames + {a['reused_direct']} reused aliases",
        f"- Not yet wired ({a['not_yet_wired_count']}): {', '.join(a['not_yet_wired'])}",
    ]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Print live Learning Garden factory status board.")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON.")
    args = parser.parse_args(argv)
    board = build_board(ROOT)
    if args.json:
        print(json.dumps(board, indent=2, sort_keys=True))
    else:
        print(format_report(board))
    return 0


if __name__ == "__main__":
    sys.exit(main())
