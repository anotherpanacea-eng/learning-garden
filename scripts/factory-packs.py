#!/usr/bin/env python3
"""Build factory/packs.json: the inventory of curriculum proposal packs and kinds of play.

Spec 667 §7 F2. One row per proposal spec in the four merged batches (history and
science 133-180 and 227-236, mathematics 181-212, English 250-278) and one per kind of
play in docs/new-game-kinds.md. Strands come from the pinned Marble topic ids each spec
names, mapped through curriculum/six-act-topic-plan.csv. A named id is a candidate,
never a coverage claim. The output is derived: rerun this script, never edit it by hand.

    python3 scripts/factory-packs.py            # write factory/packs.json
    python3 scripts/factory-packs.py --check    # fail if the file is out of date
"""
import csv, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPECS = ROOT / "docs" / "specs"
BATCHES = [
    ("history-science", range(133, 181)),
    ("mathematics", range(181, 213)),
    ("history-science", range(227, 237)),
    ("english", range(250, 279)),
]
KINDS_DOC = ROOT / "docs" / "new-game-kinds.md"
OUT = ROOT / "factory" / "packs.json"
TOPIC_ID = re.compile(r"\bmt_[A-Za-z0-9_-]{10}\b")


def spec_file(n):
    found = sorted(SPECS.glob(f"{n}-*.md"))
    if len(found) != 1:
        sys.exit(f"expected one spec numbered {n}, found {len(found)}")
    return found[0]


def companion(folder, n):
    found = sorted((ROOT / "docs" / folder).glob(f"{n}-*.md"))
    return [str(p.relative_to(ROOT)) for p in found]


def row(n, batch, plan):
    path = spec_file(n)
    text = path.read_text(encoding="utf-8")
    title = text.splitlines()[0].lstrip("# ").strip()
    ids = sorted({i for i in TOPIC_ID.findall(text) if i in plan})
    strands = {}
    for i in ids:
        s = plan[i]
        strands[s] = strands.get(s, 0) + 1
    return {
        "id": f"pack-{n}",
        "spec": str(path.relative_to(ROOT)),
        "title": title,
        "batch": batch,
        "texts": companion("content", n),
        "audits": companion("source-audits", n),
        "topics": ids,
        "strands": dict(sorted(strands.items(), key=lambda kv: (-kv[1], kv[0]))),
        "recon": None,
    }


def build():
    with open(ROOT / "curriculum" / "six-act-topic-plan.csv", newline="", encoding="utf-8") as f:
        plan = {r["topic_id"]: r["owning_strand"] for r in csv.DictReader(f)}
    packs = [row(n, b, plan) for b, ns in BATCHES for n in ns]
    kinds = []
    for line in KINDS_DOC.read_text(encoding="utf-8").splitlines():
        m = re.match(r"\| (.+?) \| \[(\d+)\]\(specs/[^)]+\) \|", line)
        if m:
            r = row(int(m.group(2)), "kind-of-play", plan)
            r["id"] = f"kind-{m.group(2)}"
            r["title"] = m.group(1)
            kinds.append(r)
    return {
        "$comment": "Derived by scripts/factory-packs.py (spec 667 F2). Do not edit by hand. "
                    "'topics' are pinned Marble ids the spec names: candidates, not coverage. "
                    "'recon' is filled by PACK-RECON outputs in factory/out/pack-recon/.",
        "marble_pin": "96a7933754af672e1bfdbf7ecb05c325860c6e0d",
        "counts": {
            "packs": len(packs),
            "by_batch": {b: sum(1 for p in packs if p["batch"] == b) for b in sorted({p["batch"] for p in packs})},
            "kinds_of_play": len(kinds),
        },
        "packs": packs,
        "kinds_of_play": kinds,
    }


def main():
    data = json.dumps(build(), indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != data:
            sys.exit("factory/packs.json is out of date: run python3 scripts/factory-packs.py")
        print("factory/packs.json is current")
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(data, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
