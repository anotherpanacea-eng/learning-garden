#!/usr/bin/env python3
"""Spec 667 F2 crosswalk verifier.

Independently joins:
  - factory/packs.json (119 proposal packs + 11 kinds of play)
  - factory/out/investigate/six-act-pack-map.json (rows + review_order)
  - curriculum/topic-coverage.csv (mapping_status)
  - curriculum/marble/topics.json & curriculum/marble/dependencies.json

Recomputes every count and hard-prerequisite act-window inversion directly from
dependencies.json + review_order (never trusting stored summary counts).
"""
import argparse
import csv
import json
import sys
from pathlib import Path

ROMAN_TO_ACT = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6}


def run_crosswalk(root: Path) -> dict:
    errors = []

    packs_path = root / "factory" / "packs.json"
    map_path = root / "factory" / "out" / "investigate" / "six-act-pack-map.json"
    cov_path = root / "curriculum" / "topic-coverage.csv"
    topics_path = root / "curriculum" / "marble" / "topics.json"
    deps_path = root / "curriculum" / "marble" / "dependencies.json"

    packs_doc = json.loads(packs_path.read_text(encoding="utf-8"))
    map_doc = json.loads(map_path.read_text(encoding="utf-8"))
    topics_doc = json.loads(topics_path.read_text(encoding="utf-8"))
    deps_doc = json.loads(deps_path.read_text(encoding="utf-8"))

    pinned_topics = {t["id"] for t in topics_doc.get("topics", [])}
    packs = packs_doc.get("packs", [])
    kinds = packs_doc.get("kinds_of_play", [])
    inventory_rows = list(packs) + list(kinds)
    inventory_by_id = {item["id"]: item for item in inventory_rows}

    map_rows = map_doc.get("rows", [])
    if not map_rows:
        errors.append("six-act-pack-map.json has empty 'rows'")
    map_by_id = {}
    for row in map_rows:
        rid = row.get("id")
        if not rid:
            errors.append("six-act-pack-map.json row missing 'id'")
            continue
        if rid in map_by_id:
            errors.append(f"six-act-pack-map.json duplicates row id '{rid}'")
        map_by_id[rid] = row

    # 1. Bidirectional join across BOTH packs (119) and kinds_of_play (11) = 130 rows.
    candidate_topics = set()
    for inv_id, inv in inventory_by_id.items():
        spec_rel = inv.get("spec", "")
        if not spec_rel or not (root / spec_rel).is_file():
            errors.append(f"{inv_id}: cited spec '{spec_rel}' does not exist")
        row = map_by_id.get(inv_id)
        if row is None:
            errors.append(f"{inv_id}: missing from six-act-pack-map.json rows")
        else:
            if row.get("spec") != spec_rel:
                errors.append(f"{inv_id}: map spec '{row.get('spec')}' != inventory spec '{spec_rel}'")
            if row.get("topic_count") != len(inv.get("topics", [])):
                errors.append(
                    f"{inv_id}: map topic_count {row.get('topic_count')} != inventory count {len(inv.get('topics', []))}"
                )
            entry_act = row.get("entry_act")
            if not isinstance(entry_act, int) or not (1 <= entry_act <= 6):
                errors.append(f"{inv_id}: invalid entry_act {entry_act!r}")
        for tid in inv.get("topics", []):
            if tid not in pinned_topics:
                errors.append(f"{inv_id}: unpinned topic_id '{tid}'")
            else:
                candidate_topics.add(tid)

    for rid in map_by_id:
        if rid not in inventory_by_id:
            errors.append(f"six-act-pack-map.json row '{rid}' is not in factory/packs.json")

    # 2. Join curriculum/topic-coverage.csv (mapping_status).
    cov_status = {}
    with cov_path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        if "mapping_status" not in (reader.fieldnames or []):
            errors.append("curriculum/topic-coverage.csv missing 'mapping_status' column")
        for r in reader:
            tid = r.get("topic_id", "").strip()
            if tid:
                cov_status[tid] = r.get("mapping_status", "").strip()

    missing_from_cov = sorted(pinned_topics - set(cov_status.keys()))
    if missing_from_cov:
        errors.append(f"curriculum/topic-coverage.csv missing {len(missing_from_cov)} pinned topics")
    extra_in_cov = sorted(set(cov_status.keys()) - pinned_topics)
    if extra_in_cov:
        errors.append(f"curriculum/topic-coverage.csv has {len(extra_in_cov)} unpinned topics")

    mapped_all = {
        tid
        for tid, st in cov_status.items()
        if st and st.lower() not in ("unmapped", "not_yet_mapped", "not yet mapped")
    }
    candidate_covered = sorted(candidate_topics & mapped_all)

    # 3. Independently verify hard-prerequisite order (both act-window AND within-act review_order position!).
    review_order = map_doc.get("review_order", {})
    topic_pos = {}
    for roman, tids in review_order.items():
        act_num = ROMAN_TO_ACT.get(roman)
        if act_num is None:
            errors.append(f"six-act-pack-map.json review_order has invalid act key '{roman}'")
            continue
        for idx, tid in enumerate(tids):
            if tid not in pinned_topics:
                errors.append(f"review_order[{roman}] contains unpinned topic '{tid}'")
            elif tid in topic_pos:
                errors.append(f"review_order duplicates topic '{tid}' across acts {topic_pos[tid][0]} and {act_num}")
            else:
                topic_pos[tid] = (act_num, idx)

    unplaced_in_review = pinned_topics - set(topic_pos.keys())
    if unplaced_in_review:
        errors.append(f"review_order omits {len(unplaced_in_review)} pinned topic(s)")

    # 3b. Validate each topic's assigned review_order act against the union of its valid host windows
    #     (inventory rows' entry_act + revisit_acts, extra_introductions, unplaced_93, other_65, and story_weave).
    allowed_acts: dict[str, set[int]] = {}
    for inv_id, inv in inventory_by_id.items():
        row = map_by_id.get(inv_id)
        if not row:
            continue
        acts = set()
        if isinstance(row.get("entry_act"), int):
            acts.add(row["entry_act"])
        for ra in row.get("revisit_acts") or []:
            if isinstance(ra, int):
                acts.add(ra)
        for tid in inv.get("topics", []):
            allowed_acts.setdefault(tid, set()).update(acts)
    for item in map_doc.get("extra_introductions", []):
        tid, act_n = item.get("topic_id"), item.get("act")
        if tid and isinstance(act_n, int):
            allowed_acts.setdefault(tid, set()).add(act_n)
    for item in map_doc.get("unplaced_93", []):
        tid, act_n = item.get("topic_id"), item.get("act")
        if tid and isinstance(act_n, int):
            allowed_acts.setdefault(tid, set()).add(act_n)
    for item in map_doc.get("other_65", []):
        tid, act_n = item.get("topic_id"), item.get("act")
        if tid and isinstance(act_n, int):
            allowed_acts.setdefault(tid, set()).add(act_n)
    for roman, weave in map_doc.get("story_weave", {}).items():
        act_n = ROMAN_TO_ACT.get(roman)
        if act_n is None or not isinstance(weave, dict):
            continue
        for bucket in weave.values():
            if isinstance(bucket, list):
                for tid in bucket:
                    allowed_acts.setdefault(tid, set()).add(act_n)

    impossible_windows = []
    for tid, (assigned_act, _) in topic_pos.items():
        valid_set = allowed_acts.get(tid, set())
        if assigned_act not in valid_set:
            impossible_windows.append({"topicId": tid, "assignedAct": assigned_act, "allowedActs": sorted(valid_set)})
    if impossible_windows:
        sample = impossible_windows[0]
        errors.append(
            f"Found {len(impossible_windows)} topic(s) assigned to an impossible review_order window, "
            f"e.g. {sample['topicId']} assigned to Act {sample['assignedAct']} outside allowed acts {sample['allowedActs']}"
        )

    hard_edges_checked = 0
    hard_inversions = []
    same_act_inversions = []
    for edge in deps_doc.get("dependencies", []):
        if edge.get("strength") != "hard":
            continue
        tid = edge.get("topicId")
        pid = edge.get("prerequisiteId")
        if tid not in pinned_topics or pid not in pinned_topics:
            errors.append(f"dependencies.json hard edge ({tid} <- {pid}) references unpinned topic")
            continue
        hard_edges_checked += 1
        t_pos = topic_pos.get(tid)
        p_pos = topic_pos.get(pid)
        if t_pos is not None and p_pos is not None:
            if p_pos[0] > t_pos[0]:
                hard_inversions.append({"topicId": tid, "topicAct": t_pos[0], "prerequisiteId": pid, "prereqAct": p_pos[0]})
            elif p_pos[0] == t_pos[0] and p_pos[1] > t_pos[1]:
                same_act_inversions.append({"topicId": tid, "act": t_pos[0], "topicIndex": t_pos[1], "prerequisiteId": pid, "prereqIndex": p_pos[1]})

    if hard_inversions:
        errors.append(
            f"Found {len(hard_inversions)} hard-prerequisite act-window inversion(s), "
            f"e.g. {hard_inversions[0]['topicId']} (Act {hard_inversions[0]['topicAct']}) "
            f"requires {hard_inversions[0]['prerequisiteId']} (Act {hard_inversions[0]['prereqAct']})"
        )
    if same_act_inversions:
        errors.append(
            f"Found {len(same_act_inversions)} same-act hard-prerequisite order inversion(s), "
            f"e.g. {same_act_inversions[0]['topicId']} (Act {same_act_inversions[0]['act']} pos {same_act_inversions[0]['topicIndex']}) "
            f"precedes prerequisite {same_act_inversions[0]['prerequisiteId']} (pos {same_act_inversions[0]['prereqIndex']})"
        )

    stored_inv = map_doc.get("counts", {}).get("hard_window_inversions")
    if stored_inv is not None and stored_inv != len(hard_inversions):
        errors.append(
            f"six-act-pack-map.json stored hard_window_inversions={stored_inv} "
            f"does not match computed {len(hard_inversions)}"
        )

    return {
        "ok": len(errors) == 0,
        "packs": len(packs),
        "kinds": len(kinds),
        "pinned_topics": len(pinned_topics),
        "candidate_topics": len(candidate_topics),
        "candidate_covered": len(candidate_covered),
        "total_mapped": len(mapped_all),
        "hard_edges_checked": hard_edges_checked,
        "hard_window_inversions": len(hard_inversions),
        "same_act_hard_inversions": len(same_act_inversions),
        "errors": errors,
    }


def main():
    parser = argparse.ArgumentParser(description="Verify F2 pack/map/curriculum/dependency crosswalk.")
    parser.add_argument("--root", default=str(Path(__file__).resolve().parent.parent), help="Repository root")
    parser.add_argument("--check", action="store_true", help="Exit nonzero if any crosswalk error exists")
    parser.add_argument("--json", action="store_true", help="Emit JSON summary")
    args = parser.parse_args()

    result = run_crosswalk(Path(args.root))
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(
            f"F2 crosswalk: {result['packs']} packs + {result['kinds']} kinds, "
            f"{result['candidate_topics']} candidate topics ({result['candidate_covered']} mapped), "
            f"{result['hard_edges_checked']} hard edges checked, "
            f"{result['hard_window_inversions']} inversions, {len(result['errors'])} errors."
        )
        for err in result["errors"]:
            print(f"ERROR: {err}", file=sys.stderr)

    if args.check and not result["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
