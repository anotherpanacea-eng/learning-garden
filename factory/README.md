# Learning Garden Task Factory

Entry point for the multi-model task factory defined in [spec 667](../docs/specs/667-task-factory.md) (companion to [spec 666](../docs/specs/666-learning-in-the-world.md)). Every order is a bounded, determinate work unit with pinned inputs, explicit checks, and a clear reviewer gate.

> **Tooling scope note (Spec 667 §7 F1):** This slice provides the README, programmatic order/output validator with exported JSON Schema definitions (`scripts/factory-check.mjs`), live read-only status board (`scripts/factory-board.py`), and Node checks (`test/factory-checks.mjs`). It changes no runtime game, save, atlas, or deployment file.

## Teaching at different depths

[The bench, the teapot and Wick’s lantern](orders/willowbank-rehearsals/README.md) take the paper studies into play. Their orders preserve the child’s decisions when the question changes.

For the [three tracks after the scenery comparison](orders/willowbank-encounters/README.md), use the [teaching checks](lesson-brief.md#try-to-break-the-lesson) before calling a journey complete.

For every new educational encounter, use the [two routes in the lesson brief](lesson-brief.md#two-routes-into-every-new-encounter). The reviewer checks that the first action is possible with support and the deeper question changes the reasoning. Keep both available immediately. See the [opening commissions](orders/willowbank-choices/README.md) for independent math and reading choices.

## Prose in the game

Use the [whole-game writing brief and five investigations](orders/willowbank-prose/README.md) for everyday comedy, playable teaching dialogue, occasional longer scenes and caption timing. The reports are proposals. They do not publish new lines.

## Act III handoff

The [ferry market order](orders/willowbank-next/SLICE-BUILD-ferry-market.json) is **on hold**. Check [Fleet LG-98](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-98.json) and the [dispatch sequence](orders/willowbank-next/README.md#lg-98-ferry-market) before assigning it. The board inventories files. An order can appear there before work is authorized.

## Quick commands

```sh
# Validate all factory work orders and automated outputs (also runs in scripts/run-checks.mjs)
node scripts/factory-check.mjs

# Validate specific order or output files
node scripts/factory-check.mjs factory/orders/willowbank-next/TOPIC-TRIAGE-market.json
node scripts/factory-check.mjs factory/out/topic-triage/market.json

# Print a live status board across specs, factory orders, Acts I-VI narrative/dialogue, and art slots
python3 scripts/factory-board.py
python3 scripts/factory-board.py --json
python3 scripts/factory-board.py --self-test

# Check pack inventory freshness (119 proposal packs + 11 kinds of play)
python3 scripts/factory-packs.py --check

# Full repository verification suite (atlas, story packs, all test/*checks*.mjs)
node scripts/run-checks.mjs
```

## Layout

- `factory/lesson-brief.md` — writing aid for lessons built on existing toys.
- `factory/packs.json` — derived inventory of proposal specs and kinds of play (`scripts/factory-packs.py`).
- `factory/orders/<batch>/<ID>.json` — work orders grouped by batch (`<ID>.json` matches the order's `id`, and `<batch>` matches its `batch`).
- `factory/out/<type>/` — automated and investigation outputs (`investigate/`, `topic-triage/`, `pack-recon/`, `five-test/`).
  - **Validated automatically by `scripts/factory-check.mjs`:** `factory/orders/*/*.json`, `factory/out/topic-triage/*.json`, `factory/out/pack-recon/*.json`, and `factory/out/five-test/*.json`.
  - **Reviewed by Tier A seats (not schema-gated here):** free-form design memos and audit JSONs under `factory/out/investigate/`.
- `docs/specs/<NNN>-<slug>.md` — slice specs produced by `SLICE-SPEC` orders.

## Task types and tiers (Spec 667 §3 — all 12 types)

A may also take B or C work. B may take C work. Media generation remains with M.

| Type | Starting tier(s) | Purpose | Output |
|---|---|---|---|
| `ART-GEN` | `M` | Generate one manifest art take | Untouched original outside git (Dropbox media folder) |
| `ART-CUT` | `B` | Cut and key a picked original | `world-art/keyed/<asset>.png` |
| `ART-WIRE` | `A` | Pack and load keyed art in the world | Code PR under `dist/world/art/` |
| `TOPIC-TRIAGE` | `C`, `B` | Propose world homes for up to 20 pinned Marble topics | `factory/out/topic-triage/<name>.json` |
| `PACK-RECON` | `B` | Reconcile one proposal pack against the world | `factory/out/pack-recon/<name>.json` |
| `FIVE-TEST` | `B` | Audit one spec/build against spec 666 §2 | `factory/out/five-test/<name>.json` |
| `COPY-LINT` | `C` | Check child-facing strings after `check-child-copy.mjs` | Advisory lint findings |
| `LANG-PANEL` | `A` | Independent multi-vendor Spanish/French review | `docs/reviews/` panel report |
| `INVESTIGATE` | `A-deep`, `A` | Deep design investigation from pinned files | `factory/out/investigate/<name>.md` |
| `SLICE-SPEC` | `A` | Draft one bounded build-ready slice spec | `docs/specs/<NNN>-<slug>.md` |
| `SLICE-BUILD` | `A` | Implement one reviewed slice spec | Code + test PR |
| `REPIN` | `B` | Measure a Marble taxonomy pin refresh | Diff report for owner decision |

## Work order contract (`factory/orders/<batch>/<ID>.json`)

Exported programmatically as `SCHEMAS.order` in `scripts/factory-check.mjs`. Every order JSON must supply these 9 top-level keys:

| Key | Requirement |
|---|---|
| `id` | Non-empty string matching the filename stem (`<id>.json`), unique across all orders |
| `type` | One of the 12 task types above |
| `tier` | Eligible tier for that `type` (table above) |
| `batch` | Non-empty string matching the parent directory name under `factory/orders/` |
| `inputs` | Object containing `pins` (`main` hex commit 7–40 chars; `marble` hex commit 7–40 chars for curriculum-facing orders). If `files` is given, every path must be a regular repo-contained file. `TOPIC-TRIAGE` `topic_ids` must be 1–20 pinned Marble IDs. `ART-GEN` orders name `assets` in `content/world/art-manifest.json` or an explicit non-empty `requires` string array before commission |
| `output` | Non-empty target path string (never a machine-local absolute path) |
| `checks` | Non-empty array of non-empty strings |
| `accept` | Non-empty acceptance rule string |
| `forbid` | Non-empty array of non-empty prohibition strings |

## Automated output contracts (`scripts/factory-check.mjs`, exported `SCHEMAS`)

The six manual reports from PRs #662–667 predate automated orders. Their original Fleet references and batch sizes identify them. A report may have a null character. The checker still validates topics, prerequisites, places, families and privacy. Only exact pinned topic titles may contain age wording in a row.

- **`TOPIC-TRIAGE` (`factory/out/topic-triage/*.json`):** Must include `order` (matching an existing `TOPIC-TRIAGE` order whose `pins` and `topic_ids` match the output), `pins` (`main`, `marble`), `open_questions` (array), and 1–20 `rows`. Each row requires a pinned `topic_id`, non-empty `character`, valid `family` from `docs/six-act-strands.md`, `place` (`null` or stop ID from `dist/world/content/valley.json` with optional `/sublocation` or ` (sublocation)`), `fit` in `{0, 1, 2}` (`place: null` requires `fit: 0` and an open question), and `hard` / `soft` prerequisite arrays matching direct edges in `curriculum/marble/dependencies.json`.
- **`PACK-RECON` (`factory/out/pack-recon/*.json`):** Must include `inventory_id` in `factory/packs.json`, `pins` (`main` hex SHA), `families` (non-empty array of valid strand families), `topic_ids` (all pinned), explicit `world_home` (`null` or valid stop), `five_tests` (validated by the shared five-test validator), `verdict` in `{fold, keep, merge, retire}` (`fold` requires non-empty `slice`), and `open_questions` (array).
- **`FIVE-TEST` (`factory/out/five-test/*.json`):** Must include `spec` (repo-contained regular file under `docs/specs/`), `pins` (`main` hex SHA), and `tests` for all five keys (`need`, `handle`, `demonstration`, `different_use`, `lasts`), each with trimmed `status` (`met`, `mark only`, `missing`, or `later, slice <positive-integer>`). Every `met` entry requires non-empty `evidence` or a valid repo-contained regular file `path` (or both); any supplied `path` / `evidence_path` must resolve to a repo-contained regular file.

## Standing rules

1. **Proposals, never decisions.** Automated outputs never modify the game, specs, saves, or curriculum coverage. A Tier A seat or the owner turns accepted outputs into reviewed slices.
2. **Fleet custody before writes.** Reserve exclusive paths via Fleet custody before editing, stay inside the granted paths, and release with the full PR URL and exact 40-character head SHA.
3. **Cross-vendor review at exact head.** An author never clears their own work. Every spec or code change requires independent review from a different vendor naming the exact pushed head SHA.
4. **Public-repo privacy.** Never include real child names, ages, grades, personal identifiers, learner exports, machine-local paths, credentials, or internal account names in any order, output, spec, commit, or PR.
5. **No invented stops, families, or topics.** Stops come from `dist/world/content/valley.json`; families come from `docs/six-act-strands.md`; topic IDs and prerequisite edges come from the pinned Marble files under `curriculum/marble/`.
