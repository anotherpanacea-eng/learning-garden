#!/usr/bin/env python3
"""Live Learning Garden factory status board (read-only, stdlib only).

Scans the checked-out repository to report concrete counts and readiness
indicators across four axes:
  1. World specs (620+) classified honestly by kind and explicit comment citations
  2. Factory orders, outputs, and packs.json inventory
  3. Six-act narrative prose, old-app act cores, world story markers, and Ink/cutscene spine
  4. Art manifest slots classified into commissioned/packed, fallback atlas art, and missing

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
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]

# Non-world-slice specs in the 620+ range
SPEC_KINDS = {
    "620": "planning",
    "627": "planning",
    "666": "planning",
    "667": "planning",
    "668": "planning",
    "669": "library-slice",
    "671": "media-pilot",
}

# Verified runtime fallback mappings (dist/world/paint.mjs:355-359,467-484 & willowbank.json)
FALLBACK_FRAME_MAP = {
    "barn-ruin": ["barn"],
    "barn": ["repaired"],
    "boat-broken": ["wreck"],
    "boat": ["skiff"],
    "cottage-ruin": ["cottage"],
    "cottage": ["cottage"],
    "farmhouse": ["farmhouse"],
    "hero-stand": ["hero"],
    "hero-broom": ["hero"],
    "cauldron": ["pot"],
    "egg": ["egg"],
    "tree-round": ["tree"],
    "shop-ruin-a": ["shop"],
    "shop-ruin-b": ["shop"],
    "shop-bakery": ["shop", "bakery"],
    "shop-books": ["shop", "books"],
    "shop-flowers": ["shop", "flowers"],
    "shop-sweets": ["shop", "sweets"],
    "shop-toys": ["shop", "toys"],
    "folk-witch-plum-ask": ["coven"],
    "folk-witch-plum-cheer": ["coven"],
}


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def png_dimensions(path: Path) -> tuple[int, int] | None:
    """Read width and height from a PNG IHDR chunk using stdlib only."""
    if not path.is_file():
        return None
    header = path.read_bytes()[:24]
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        return None
    width, height = struct.unpack(">II", header[16:24])
    return (width, height) if width > 0 and height > 0 else None


def extract_comment_spec_numbers(source: str) -> set[str]:
    """Match explicit 'Spec NNN' citations inside JS comments only (avoids hex/audio numbers)."""
    found: set[str] = set()
    for line in source.splitlines():
        stripped = line.strip()
        if not (stripped.startswith("//") or stripped.startswith("/*") or stripped.startswith("*")):
            continue
        for match in re.finditer(r"(?i)\bspec\s+(\d{3})\b", stripped):
            found.add(match.group(1))
    return found


def scan_world_specs(root: Path) -> dict:
    specs_dir = root / "docs" / "specs"
    world_dir = root / "dist" / "world"
    world_files = sorted(world_dir.glob("*.mjs"))
    file_citations = {
        f.name: extract_comment_spec_numbers(f.read_text(encoding="utf-8", errors="ignore"))
        for f in world_files
        if f.name != "world.mjs"
    }
    test_dir = root / "test"
    world_tests = sorted(f.name for f in test_dir.glob("world-*") if f.is_file())

    spec_rows = []
    for path in sorted(specs_dir.glob("*.md")):
        match = re.match(r"^(\d+)-(.+)\.md$", path.name)
        if not match:
            continue
        num = int(match.group(1))
        if num < 620:
            continue
        num_str = str(num)
        title = path.read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip()
        kind = SPEC_KINDS.get(num_str, "world-slice")
        matching_files = [name for name, cited in file_citations.items() if num_str in cited]
        spec_rows.append({
            "number": num,
            "file": f"docs/specs/{path.name}",
            "title": title,
            "kind": kind,
            "explicit_world_comment_refs": matching_files,
        })

    by_kind = Counter(r["kind"] for r in spec_rows)
    return {
        "world_spec_count": len(spec_rows),
        "counts_by_kind": dict(sorted(by_kind.items())),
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


def strip_js_comments_and_strings(text: str) -> str:
    # Stateful lexer strips comments, quoted strings (including escaped line
    # continuations), and nested template literals while preserving live code.
    out: list[str] = []
    i = 0
    n = len(text)
    template_braces: list[int] = []
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if ch == "/" and nxt == "/":
            i += 2
            while i < n and text[i] != "\n":
                i += 1
            out.append(" ")
        elif ch == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                i += 1
            i = min(n, i + 2)
            out.append(" ")
        elif ch in ("'", '"'):
            quote = ch
            i += 1
            while i < n:
                if text[i] == "\\":
                    i += 2
                    continue
                if text[i] == quote:
                    i += 1
                    break
                i += 1
            out.append(" ")
        elif ch == "`":
            i += 1
            out.append(" ")
            while i < n:
                if text[i] == "\\":
                    i += 2
                    continue
                if text[i] == "`":
                    i += 1
                    break
                if text[i] == "$" and i + 1 < n and text[i + 1] == "{":
                    template_braces.append(1)
                    i += 2
                    out.append(" ")
                    break
                i += 1
        elif template_braces and ch == "{":
            template_braces[-1] += 1
            out.append(ch)
            i += 1
        elif template_braces and ch == "}":
            template_braces[-1] -= 1
            i += 1
            if template_braces[-1] == 0:
                template_braces.pop()
                out.append(" ")
                while i < n:
                    if text[i] == "\\":
                        i += 2
                        continue
                    if text[i] == "`":
                        i += 1
                        break
                    if text[i] == "$" and i + 1 < n and text[i + 1] == "{":
                        template_braces.append(1)
                        i += 2
                        out.append(" ")
                        break
                    i += 1
            else:
                out.append("}")
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def atlas_covers_frames(dims: tuple[int, int] | None, atlas_data: dict) -> bool:
    if dims is None:
        return False
    width, height = dims
    frames = atlas_data.get("frames", atlas_data)
    if not isinstance(frames, dict) or not frames:
        return False
    for entry in frames.values():
        rect = entry.get("frame", entry) if isinstance(entry, dict) else None
        if not isinstance(rect, dict):
            return False
        x, y, w, h = rect.get("x", 0), rect.get("y", 0), rect.get("w", 0), rect.get("h", 0)
        if w <= 0 or h <= 0 or x < 0 or y < 0 or x + w > width or y + h > height:
            return False
    return True


def scan_narrative_and_dialogue(root: Path) -> dict:
    story_dir = root / "docs" / "content" / "120-story"
    story_files = {}
    for path in sorted(story_dir.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        story_files[path.name] = {"lines": len(text.splitlines()), "words": len(text.split())}

    old_act_cores = sorted(f.name for f in (root / "dist").glob("act-*-core.mjs"))
    old_act_content = sorted(f.name for f in (root / "dist").glob("act-*-content.mjs"))

    first_page_core = strip_js_comments_and_strings(
        (root / "dist" / "world" / "first-page-core.mjs").read_text(encoding="utf-8")
    )
    # Match live property assignments on `story.<key> =` (comments stripped, comparisons excluded)
    story_keys = sorted(set(re.findall(r"\bstory\.([a-zA-Z0-9_]+)\s*=(?!=)", first_page_core)))

    key_set = set(story_keys)
    act_markers = [
        ("Act I", bool({"parcel", "tables", "page"} & key_set)),
        ("Act II", bool({"celebrated", "market", "garden", "birthday", "show"} & key_set)),
        ("Act III", bool({"act3", "actThree", "page3"} & key_set)),
        ("Act IV", bool({"act4", "actFour", "page4"} & key_set)),
        ("Act V", bool({"act5", "actFive", "page5"} & key_set)),
        ("Act VI", bool({"act6", "actSix", "page6"} & key_set)),
    ]
    observed_act_markers = [name for name, present in act_markers if present]
    unobserved_act_markers = [name for name, present in act_markers if not present]

    dialogue_dir = root / "content" / "world" / "dialogue"
    compiled_dialogue_dir = root / "dist" / "world" / "content" / "dialogue"
    cutscenes_dir = root / "dist" / "world" / "content" / "cutscenes"
    # Match by relative path so the same stop in two act packs stays distinct.
    ink_stems = {
        p.relative_to(dialogue_dir).with_suffix("").as_posix()
        for p in dialogue_dir.rglob("*.ink") if p.is_file()
    }
    compiled_stems = {
        p.relative_to(compiled_dialogue_dir).as_posix()[:-len(".ink.json")]
        for p in compiled_dialogue_dir.rglob("*.ink.json") if p.is_file()
    }
    paired_stems = sorted(ink_stems & compiled_stems)
    dialogue_spine = {
        "ink_sources_count": len(ink_stems),
        "compiled_ink_count": len(compiled_stems),
        "paired_ink_stems": paired_stems,
        # Marker catalogs alone cannot supply a playable scene.
        "cutscene_json_count": sum(
            1 for p in cutscenes_dir.rglob("*.json")
            if p.is_file() and p.name != "markers.json" and not p.name.endswith("-markers.json")
        ),
        "inkjs_vendored": (root / "dist" / "world" / "vendor" / "ink.mjs").is_file(),
        "dialogue_core": (root / "dist" / "world" / "dialogue-core.mjs").is_file(),
        "cutscene_core": (root / "dist" / "world" / "cutscene-core.mjs").is_file(),
        "strings_en_json": (root / "dist" / "world" / "content" / "strings.en.json").is_file(),
    }
    dialogue_spine_ready = (
        # The staged act packs cannot substitute for the original barn slice.
        "barn" in paired_stems
        and (cutscenes_dir / "barn-mended.json").is_file()
        and dialogue_spine["inkjs_vendored"]
        and dialogue_spine["dialogue_core"]
        and dialogue_spine["cutscene_core"]
        and dialogue_spine["strings_en_json"]
    )

    return {
        "story_docs": story_files,
        "story_total_words": sum(v["words"] for v in story_files.values()),
        "old_app_act_cores": old_act_cores,
        "old_app_act_content": old_act_content,
        "world_story_keys": story_keys,
        "observed_act_markers": observed_act_markers,
        "unobserved_act_markers": unobserved_act_markers,
        "dialogue_spine": dialogue_spine,
        "dialogue_spine_ready": dialogue_spine_ready,
    }


def scan_art(root: Path) -> dict:
    manifest = read_json(root / "content" / "world" / "art-manifest.json")
    assets = manifest.get("assets", {})
    art_dir = root / "dist" / "world" / "art"
    scenery = read_json(art_dir / "scenery.json")
    willowbank = read_json(art_dir / "willowbank.json")

    scenery_frames = set((scenery.get("frames", scenery)).keys())
    willowbank_frames = set((willowbank.get("frames", willowbank)).keys())

    sheets = {
        "scenery.png": png_dimensions(art_dir / "scenery.png"),
        "willowbank.png": png_dimensions(art_dir / "willowbank.png"),
        "hero-walk.png": png_dimensions(art_dir / "hero-walk.png"),
        "townsfolk.png": png_dimensions(art_dir / "townsfolk.png"),
    }

    # Runtime sprite frames require 96x144: hero-walk = 4x4 (384x576), townsfolk = 5x2 (480x288)
    hw = sheets["hero-walk.png"]
    tf = sheets["townsfolk.png"]
    hero_walk_ready = hw is not None and hw[0] >= 384 and hw[1] >= 576
    townsfolk_ready = tf is not None and tf[0] >= 480 and tf[1] >= 288
    scenery_ready = atlas_covers_frames(sheets["scenery.png"], scenery)
    willowbank_ready = atlas_covers_frames(sheets["willowbank.png"], willowbank)

    commissioned_packed = []
    fallback_atlas = []
    missing_art = []

    for name in sorted(assets):
        if scenery_ready and name in scenery_frames:
            commissioned_packed.append(name)
        elif hero_walk_ready and name.startswith("hero-walk-"):
            commissioned_packed.append(name)
        elif townsfolk_ready and name.startswith("folk-") and not name.startswith("folk-witch-"):
            commissioned_packed.append(name)
        elif willowbank_ready and name in FALLBACK_FRAME_MAP and all(
            frame in willowbank_frames for frame in FALLBACK_FRAME_MAP[name]
        ):
            fallback_atlas.append(name)
        else:
            missing_art.append(name)

    return {
        "manifest_slots": len(assets),
        "commissioned_packed_count": len(commissioned_packed),
        "fallback_atlas_count": len(fallback_atlas),
        "missing_art_count": len(missing_art),
        "commissioned_packed": commissioned_packed,
        "fallback_atlas": fallback_atlas,
        "missing_art": missing_art,
        "sheets": {k: (f"{v[0]}x{v[1]}" if v else None) for k, v in sheets.items()},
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
        indicators.append("Spec 682 dialogue and cutscene files are incomplete in this checkout.")
    indicators.append(
        f"World story markers observed in first-page-core.mjs: {', '.join(narrative['observed_act_markers'])} "
        f"({len(narrative['world_story_keys'])} keys); unobserved: {', '.join(narrative['unobserved_act_markers'])}."
    )
    indicators.append(
        f"Art manifest ({art['manifest_slots']} slots): {art['commissioned_packed_count']} commissioned/packed, "
        f"{art['fallback_atlas_count']} using fallback willowbank atlas art, {art['missing_art_count']} missing."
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
        f"- Specs (620+): {s['world_spec_count']} total -> "
        + ", ".join(f"{k}={v}" for k, v in s["counts_by_kind"].items())
        + f" (latest: {s['latest_spec_number']})",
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
        f"- Dialogue/cutscene spine (Spec 682): {'READY' if n['dialogue_spine_ready'] else 'INCOMPLETE'} (local files only)",
        f"- On disk: {len(n['dialogue_spine']['paired_ink_stems'])} paired Ink scripts and "
        f"{n['dialogue_spine']['cutscene_json_count']} cutscenes, including staged packs.",
        "",
        "## 4. Art manifest slots",
        f"- Total manifest slots: {a['manifest_slots']} | Sheets: "
        + ", ".join(f"{k}={v or 'MISSING'}" for k, v in a["sheets"].items()),
        f"- Commissioned/packed ({a['commissioned_packed_count']}): scenery atlas + hero-walk + townsfolk sheets",
        f"- Fallback willowbank atlas ({a['fallback_atlas_count']}): {', '.join(a['fallback_atlas'])}",
        f"- Missing art ({a['missing_art_count']}): {', '.join(a['missing_art'])}",
    ]
    return "\n".join(lines)


def run_self_test(root: Path = ROOT) -> int:
    board = build_board(root)
    art = board["art"]
    specs = board["specs"]
    narrative = board["narrative"]
    factory = board["factory"]

    assert art["manifest_slots"] == 76, f"expected 76 manifest slots, got {art['manifest_slots']}"
    total_classified = art["commissioned_packed_count"] + art["fallback_atlas_count"] + art["missing_art_count"]
    assert total_classified == art["manifest_slots"], "art buckets must partition manifest slots"
    for slot in ("barn", "barn-ruin", "boat", "boat-broken"):
        assert slot in art["fallback_atlas"], f"expected {slot} in fallback_atlas via paint.mjs mapping"
    for sheet, dims in art["sheets"].items():
        assert dims is not None, f"expected valid PNG dimensions for {sheet}"

    by_num = {s["number"]: s for s in specs["specs"]}
    assert by_num[668]["kind"] == "planning", "spec 668 must be classified as planning"
    assert by_num[669]["kind"] == "library-slice", "spec 669 must be classified as library-slice"
    assert by_num[671]["kind"] == "media-pilot", "spec 671 must be classified as media-pilot"
    assert "counter.mjs" not in by_num.get(659, {}).get("explicit_world_comment_refs", []), "audio frequencies must not match spec numbers"
    assert "mill.mjs" not in by_num.get(660, {}).get("explicit_world_comment_refs", []), "audio frequencies must not match spec numbers"

    assert narrative["dialogue_spine_ready"], (
        "expected the shipped Spec 682 dialogue and cutscene files", narrative["dialogue_spine"]
    )
    pairs = narrative["dialogue_spine"]["paired_ink_stems"]
    assert {"stops/ferry", "acts36/ferry"} <= set(pairs), "keep both ferry conversations distinct"
    assert "nile" in narrative["world_story_keys"], "world story keys should include nile"
    sample = (
        'const u = "https://example.invalid"; '
        'const s = "preface\\\nstory.act6 = true"; '
        'const t = `outer ${`story.act4 = true`}`; // story.act5 = true\n'
        'story.page = true;'
    )
    stripped = strip_js_comments_and_strings(sample)
    found = set(re.findall(r"\bstory\.([a-zA-Z0-9_]+)\s*=(?!=)", stripped))
    assert found == {"page"}, f"expected only live story.page assignment, got {found}"
    assert factory["packs_count"] == 119 and factory["kinds_of_play_count"] == 11
    print(
        f"factory-board self-test ok ({art['manifest_slots']} art slots: "
        f"{art['commissioned_packed_count']} commissioned, {art['fallback_atlas_count']} fallback, "
        f"{art['missing_art_count']} missing; {specs['world_spec_count']} specs)."
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Print live Learning Garden factory status board.")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON.")
    parser.add_argument("--self-test", action="store_true", help="Run board classification self-checks.")
    args = parser.parse_args(argv)
    if args.self_test:
        return run_self_test(ROOT)
    board = build_board(ROOT)
    if args.json:
        print(json.dumps(board, indent=2, sort_keys=True))
    else:
        print(format_report(board))
    return 0


if __name__ == "__main__":
    sys.exit(main())
