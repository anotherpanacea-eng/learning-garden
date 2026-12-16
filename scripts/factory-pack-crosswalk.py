#!/usr/bin/env python3
"""Spec 667 §7 F2: automated crosswalk verifier joining factory/packs.json,
factory/out/investigate/six-act-pack-map.json, curriculum/topic-coverage.csv,
and curriculum/marble/topics.json.
"""
import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run_crosswalk(root: Path = ROOT):
    errors = []
    packs_path = root / "factory" / "packs.json"
    map_path = root / "factory" / "out" / "investigate" / "six-act-pack-map.json"
    cov_path = root / "curriculum" / "topic-coverage.csv"
    topics_path = root / "curriculum" / "marble" / "topics.json"

    packs_doc = json.loads(packs_path.read_text(encoding="utf-8"))
    map_doc = json.loads(map_path.read_text(encoding="utf-8"))
    topics_doc = json.loads(topics_path.read_text(encoding="utf-8"))

    topics_list = topics_doc["topics"] if isinstance(topics_doc, dict) and "topics" in topics_doc else topics_doc
    marble_ids = {t["id"] for t in topics_list if isinstance(t, dict) and "id" in t}

    # Check pin consistency across packs.json, six-act-pack-map.json, and topic-coverage.csv.
    packs_pin = packs_doc.get("marble_pin")
    map_pin = map_doc.get("pins", {}).get("marble")
    if packs_pin != map_pin:
        errors.append(f"Marble pin mismatch: packs.json={packs_pin} vs six-act-pack-map.json={map_pin}")

    cov_rows = {}
    cov_pins = set()
    with cov_path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            tid = (row.get("topic_id") or row.get("id") or "").strip()
            if not tid:
                continue
            cov_rows[tid] = row
            for k in ("marble_pin", "pin", "source_commit"):
                if row.get(k):
                    cov_pins.add(row[k].strip())
                    break

    if cov_pins and packs_pin not in cov_pins:
        errors.append(f"topic-coverage.csv pins {sorted(cov_pins)} do not include packs.json pin {packs_pin}")

    pack_entries = packs_doc.get("packs", [])
    kind_entries = packs_doc.get("kinds_of_play", packs_doc.get("kinds", []))
    pack_ids = set()
    all_candidate_topics = set()

    for entry in pack_entries:
        pid = entry.get("id")
        spec_rel = entry.get("spec")
        if not pid:
            errors.append("Pack entry missing id")
            continue
        if pid in pack_ids:
            errors.append(f"Duplicate pack id '{pid}' in factory/packs.json")
        pack_ids.add(pid)
        if not spec_rel or not (root / spec_rel).is_file():
            errors.append(f"Pack '{pid}' spec file missing: {spec_rel}")
        for rel in entry.get("texts", []):
            if not (root / rel).is_file():
                errors.append(f"Pack '{pid}' companion text missing: {rel}")
        for rel in entry.get("audits", []):
            if not (root / rel).is_file():
                errors.append(f"Pack '{pid}' source audit missing: {rel}")
        for tid in entry.get("topics", []):
            all_candidate_topics.add(tid)
            if tid not in marble_ids:
                errors.append(f"Pack '{pid}' references unknown Marble topic '{tid}'")
            if tid not in cov_rows:
                errors.append(f"Pack '{pid}' topic '{tid}' missing from curriculum/topic-coverage.csv")

    kind_ids = {k.get("id") for k in kind_entries if isinstance(k, dict) and k.get("id")}

    # Verify six-act-pack-map.json counts and row IDs join cleanly against factory/packs.json.
    map_counts = map_doc.get("counts", {})
    if map_counts.get("pack_rows") != len(pack_entries):
        errors.append(f"six-act-pack-map.json pack_rows={map_counts.get('pack_rows')} != packs.json {len(pack_entries)}")
    if kind_ids and map_counts.get("kind_rows") != len(kind_ids):
        errors.append(f"six-act-pack-map.json kind_rows={map_counts.get('kind_rows')} != packs.json {len(kind_ids)}")
    if map_counts.get("pinned_topics") != len(marble_ids):
        errors.append(f"six-act-pack-map.json pinned_topics={map_counts.get('pinned_topics')} != topics.json {len(marble_ids)}")
    if map_counts.get("hard_window_inversions", 0) != 0:
        errors.append(f"six-act-pack-map.json has {map_counts.get('hard_window_inversions')} hard window inversions")

    map_rows = map_doc.get("rows") or map_doc.get("packs") or []
    map_row_ids = {r.get("id") for r in map_rows if isinstance(r, dict) and r.get("id")}
    if map_row_ids:
        missing_in_map = sorted(pack_ids - map_row_ids)
        if missing_in_map:
            errors.append(f"Packs missing from six-act-pack-map.json: {missing_in_map[:10]}")
        unknown_in_map = sorted(map_row_ids - pack_ids - kind_ids)
        if unknown_in_map:
            errors.append(f"Orphan rows in six-act-pack-map.json not in packs.json: {unknown_in_map[:10]}")

    covered = 0
    unmapped = 0
    for tid in all_candidate_topics:
        row = cov_rows.get(tid, {})
        status = (row.get("mapping_status") or row.get("coverage_status") or row.get("status") or "").strip().lower()
        if status and status != "not yet mapped":
            covered += 1
        else:
            unmapped += 1

    summary = {
        "ok": len(errors) == 0,
        "marble_pin": packs_pin,
        "packs": len(pack_entries),
        "kinds": len(kind_ids),
        "pinned_topics": len(marble_ids),
        "csv_topics": len(cov_rows),
        "candidate_topics": len(all_candidate_topics),
        "candidate_covered": covered,
        "candidate_not_yet_mapped": unmapped,
        "hard_window_inversions": map_counts.get("hard_window_inversions", 0),
        "errors": errors,
    }
    return summary


def main():
    parser = argparse.ArgumentParser(description="Verify F2 pack/map/curriculum crosswalk.")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    parser.add_argument("--check", action="store_true", help="Exit nonzero on any mismatch")
    args = parser.parse_args()

    res = run_crosswalk(args.root)
    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(
            f"F2 Crosswalk ({res['marble_pin'][:7]}): {res['packs']} packs, {res['kinds']} kinds, "
            f"{res['candidate_topics']} candidate topics ({res['candidate_covered']} covered, "
            f"{res['candidate_not_yet_mapped']} unmapped), {len(res['errors'])} error(s)."
        )
        for err in res["errors"]:
            print(f"  ERROR: {err}", file=sys.stderr)
    if (args.check or not args.json) and not res["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
