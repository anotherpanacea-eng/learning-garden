# 667 · A task factory for many models

Draft for review. Planning spec only, proposed 2026-12-13 by Claude, companion to [666](666-learning-in-the-world.md). It proposes a small set of determinate task types, each with fixed inputs, a fixed output and acceptance checks, so that several models can contribute in parallel: the two frontier seats that do most of the work today, deep-investigation seats, an image model, and smaller models that can do bounded work well when the task is narrow enough. It changes no game code and adds no saved state. The factory's own tooling (§7) needs build slices with their own specs.

Checked against `main` at `33a98b7`.

## 1. Why

Spec 666 leaves a lot of work: about 8 Act II slices, five strand homes, five more acts, about 119 proposal packs and eleven kinds of play to reconcile, a world art library, and language and copy review throughout. Today nearly all of it passes through Codex and Claude, as specs, builds and cross-vendor review. Much of it has a determinate shape. A manifest entry needs a picture. A proposal pack needs a verdict against the five tests. A batch of topics needs a proposed place in the world. A string needs a language panel. Those jobs can be described so precisely that a smaller model, or a model without repository access, can do them and a script can check most of the result.

The factory is three things: a list of task types (§3), a work order format (§4) and a rule for who checks what (§5). It reuses what already works here: Fleet custody for claiming files, fleet backlog cards for owner admission, the art manifest and its `check` command, the child-copy checker, the multi-model language panel and cross-vendor review.

## 2. Seats

A seat is a model in a setting. A task type names the lowest tier that may take it. A higher tier may always take a lower task.

| Tier | Seats today | Can | Cannot |
| --- | --- | --- | --- |
| **A, frontier build** | Codex (owner's machine: also merges and deploys), Claude cloud threads | Specs, builds, reviews, any task below | Claude never merges or deploys |
| **A-deep, investigation** | Fable, Astra, Claude or GPT at high effort | Long investigations and long builds, with an explicit brief | Land work; investigations produce memos and slice lists only |
| **B, bounded analysis** | Mid-size models with repository read access (for example Sonnet, Gemini Pro, GPT mini tiers) | Reconcile a pack, audit an encounter against the five tests, triage topics, draft child copy from a spec | Edit runtime code, specs or saves |
| **C, narrow item** | Small or fast models (for example Haiku, Gemini Flash) | One item at a time from a closed vocabulary: a language panel vote, a copy lint verdict, a topic tag | Free design choices |
| **M, media** | Gemini with Nano Banana 3 in the owner's Gemini app; ElevenLabs; Lyria | Generate images, voice and music from a written prompt | Touch the repository. Output goes to Dropbox |

Every seat follows the privacy rules of [CONTRIBUTING.md](../../CONTRIBUTING.md): no children's names, ages, faces or voices, and no family material in any hosted tool. Prompts for M seats come from the repository only. Per [AGENTS.md](../../AGENTS.md), any seat other than Codex follows the Claude rules: branches and draft PRs, never a merge.

## 3. Task types

Each type has a fixed input, a fixed output and its checks. "Script" checks run without a model. "Accept" names who accepts the output.

| Id | Task | Tier | Input | Output | Checks | Accept |
| --- | --- | --- | --- | --- | --- | --- |
| **ART-GEN** | Generate one manifest image | M | One entry of [`content/world/art-manifest.json`](../../content/world/art-manifest.json) and its prompt in [world-art-prompts](../world-art-prompts.md) | 1 to 4 originals in Dropbox `learning-garden-media/world-art/originals/`, named `<asset>-<n>.png` | Owner picks one | Owner |
| **ART-CUT** | Cut and key a picked original | C | The picked original, the manifest | `world-art/keyed/<asset>.png` | Script: `world-art-sheet.py check` reports the asset present, sized and anchored | Script |
| **ART-WIRE** | Load keyed art in the world | A | Keyed files, manifest | Code PR under `dist/world/art/` | Existing checks and browser suite; cross-vendor review | Review |
| **TOPIC-TRIAGE** | Propose a world home for a batch of 20 pinned topics | C, B | Topic rows from `curriculum/six-act-topic-plan.csv`, the place list (§4) | One JSON row per topic: place, character, family, fit 0 to 2, one-line reason | Script: ids pinned, place and family in the closed lists, no ages | Tier A spot-check of one row in five |
| **PACK-RECON** | Reconcile one proposal pack with the world | B | One pack (spec and its child-facing text), spec 666 §2, the place list | One JSON record: families, topic ids, world home, five-test block, verdict (`fold` into a named slice, `keep` in the Library, `merge` with another pack, `retire` candidate), open questions | Script: schema, ids, place list, verdict vocabulary; every `fold` names a slice | Tier A review; owner for any `retire` |
| **FIVE-TEST** | Audit an encounter against spec 666 §2 | B | One slice spec, and its build if merged | The five-test block, each test `met`, `mark only`, `later, slice N` or `missing`, with a quoted line of spec or file path as evidence | Script: every `met` has evidence; evidence paths exist | Tier A review |
| **COPY-LINT** | Check child-facing strings | C | Strings from one content file | Per string: `ok` or a finding from the [glossary](../child-copy-glossary.md) and house rules | Script: `scripts/check-child-copy.mjs` first; the model only judges what it passes | Tier A fixes |
| **LANG-PANEL** | One vote in the Spanish or French panel | C | One string and its context | `ok`, `fix: <suggestion>` or `unsure` | Three independent votes from different vendors; audio transcribed back | Agreement of all three, else tier A |
| **INVESTIGATE** | Deep design investigation | A-deep | A brief (§6) and the pinned files | A memo with options, a recommendation, and a slice list in the five-test format | Tier A checks every topic id and claim against the pinned files | Owner |
| **SLICE-SPEC** | Write one slice spec | A | A slice from a plan or memo | `docs/specs/<n>-<name>.md` | Cross-vendor review | Review |
| **SLICE-BUILD** | Build one reviewed slice | A | A reviewed slice spec | Code PR | Checks in AGENTS.md; cross-vendor review | Codex lands |
| **REPIN** | Measure a Marble pin refresh | B | Pinned and upstream `topics.json` and `dependencies.json` | A diff report: added, removed and changed topics and edges, per strand, and which local references move | Script: counts reproduce from the two files | Tier A, then owner decides whether to repin |

## 4. Work orders

A work order is one unit of one task type. It is small enough for one seat in one sitting.

```json
{
  "id": "PACK-RECON-117-river-market",
  "type": "PACK-RECON",
  "tier": "B",
  "inputs": {
    "pack": "docs/specs/117-spanish-river-market.md",
    "text": "docs/content/117-river-market-text.md",
    "pins": {"marble": "96a7933", "main": "33a98b7"}
  },
  "output": "factory/out/pack-recon/117-river-market.json",
  "checks": ["node scripts/factory-check.mjs factory/out/pack-recon/117-river-market.json"],
  "accept": "tier A review",
  "forbid": ["edit outside output", "ages", "names", "new topic ids"],
  "batch": "act-2-packs"
}
```

**Rules for every order.**

- **Pinned inputs.** An order names commits and files. A seat reads nothing else it needs to judge. The output records the commit it read.
- **Closed vocabularies.** Places come from the world's `SITES` in `dist/world/core.mjs` plus the homes in spec 666 §4; families from [six-act-strands](../six-act-strands.md); verdicts from the task type. A seat that thinks the vocabulary is missing something writes it under `open_questions`, never as a value.
- **One output file.** A seat writes only its order's output path. Claiming the order is a Fleet custody checkout on that path. A seat without GitHub (tier M) is run by the owner, and its output lands in Dropbox for an ART-CUT order to pick up.
- **Proposals, never decisions.** No lower-tier output changes the game, a spec or a save. A tier A seat or the owner turns accepted outputs into slices.
- **Uncertainty is allowed.** Every output type has an `unsure` or `open_questions` field, and using it is never a failure.
- **Two runs for C.** For tier C orders where a wrong answer is cheap to miss, run two seats from different vendors. Disagreements go to tier A.

**Where orders live.** Proposed: `factory/orders/<batch>/<id>.json` for open orders and `factory/out/<type>/` for outputs, in this repository, so that scripts can check them. A batch of orders is admitted as one fleet backlog card, so the owner admits whole batches at once.

## 5. Who checks what

- **Scripts first.** Every output type has a schema, and `scripts/factory-check.mjs` (§7) checks schema, ids against the pinned Marble files, vocabularies, privacy words (ages, names, family terms) and evidence paths. Adapted from Jane's publisher, which refuses a pack that breaks its rules before anyone reads it.
- **Then one tier up.** A tier A seat reviews tier B outputs, and samples tier C outputs. Review records the order id and output commit.
- **Cross-vendor where the game changes.** Specs and builds keep the existing rule: a Claude-authored PR is reviewed by Codex, Codex's own work needs Claude clearance.
- **The owner decides** retirements, investigations' recommendations, art picks and anything that changes an act.

## 6. First investigation briefs

Each brief is one INVESTIGATE order. A brief names the question, the inputs and the shape of the answer. Proposed seats are suggestions; any A-deep seat can take any brief.

| Brief | Question | Inputs | Answer shape | Suggested seat |
| --- | --- | --- | --- | --- |
| **I1 · Five strands across six acts** | Starting from spec 666 §4's homes, how does each of S4, S8, H2, C1 and L2 grow across acts II to VI using recurring toys and characters, without new one-visit benches? | Spec 666, six-act-strands families, pinned topics and edges, Marble research records for the 270 topics | Per strand: a progression of 4 to 6 encounters, each with a five-test block, topic candidates and hard prerequisites | Fable |
| **I2 · Unplanned kinds of play** | Which of the eleven proposed kinds of play in [new-game-kinds](../new-game-kinds.md) belong in the world, as which recurring toy, and which stay in the Library? | new-game-kinds, its specs and texts, the world's current toys | A table of verdicts with reasons, and a slice list for the top three | Astra |
| **I3 · Far places, honestly** | How do the whale's far places (S4) and the archive's historical worlds (H2) stay accurate and respectful, beyond Europe included, in a cosy valley story? | Spec 666 §4, spec 120 §11, Jane's history rotation | Design rules, a source-review method that fits the multi-model panel, and three first encounters | Fable |
| **I4 · Recurring toys as carriers** | Which five to eight toys and situations can carry the most topics across acts, so the world needs fewer new screens? | Spec 666 §2, `factory/packs.json`, the owner's audit ledgers (kept outside the repo), the TOPIC-TRIAGE outputs | A carrier map: toy, strands, families per act, and the gaps no carrier covers | Astra or Fable |

I4 runs after a first TOPIC-TRIAGE pass, because it reads its results.

## 7. Build slices for the factory itself

1. **F1 · Order and output schemas, and the checker.** `factory/README.md` (the one page a seat reads first), JSON schemas for each output type, and `scripts/factory-check.mjs`. About 1 slice.
2. **F2 · Pack inventory. Done in this PR.** [`factory/packs.json`](../../factory/packs.json), derived by [`scripts/factory-packs.py`](../../scripts/factory-packs.py) (`--check` fails when it is stale). One row per proposal spec in the four merged batches (history and science 133 to 180 and 227 to 236, mathematics 181 to 212, English 250 to 278) and per kind of play in [new-game-kinds](../new-game-kinds.md): 119 packs (58, 32 and 29) and 11 kinds, matching the owner's audit. Each row lists the spec, companion texts and source audits, the pinned topic ids the spec names, their strands, and an empty `recon` field for PACK-RECON to fill.
3. **F3 · Art orders from the manifest.** A `check`-driven generator: every manifest asset that `world-art-sheet.py check` reports missing becomes an ART-GEN order with its prompt filled in, grouped in the prompt doc's order (hero walk first). The owner can then hand a whole batch to Gemini. About half a slice.
4. **F4 · First batches.** Act II packs (PACK-RECON for every pack claiming an Act II family), the five strands' topics (TOPIC-TRIAGE, 270 topics in 14 batches), and briefs I1 to I3.

## 8. First batch, proposed

In parallel, once F1 lands:

- **Gemini (M):** ART-GEN for the missing manifest assets, hero walk first. This lane can start before F1, from [world-art-prompts](../world-art-prompts.md) directly.
- **Tier C pairs:** TOPIC-TRIAGE over the five strands' 270 topics.
- **Tier B:** PACK-RECON for the Act II packs; FIVE-TEST on drafts 633, 635 and 636.
- **Fable and Astra:** I1, I2, I3.
- **Codex and Claude:** the Act II milestone slices of spec 666 §3, and review of everything above.

## 9. Pre-spec checks

- **Jane.** [`LESSONS.md` at `c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md), refreshed 2026-12-13. Studied: its publisher refuses packs that break structural rules, and its nightly loop separates the authoring of a pack from the app that plays it. Both shape §5. Nothing imported.
- **Marble.** [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged since 2026-11-30. Its records are an input to I1 and TOPIC-TRIAGE, paraphrased, never copied (CC BY-SA). The REPIN task exists because upstream has 1,810 topics to the pin's 1,590.
- **Strand families and crosswalk.** None claimed here. This spec adds no teaching encounter. Spec 666 §4 holds the crosswalk for the five strands.
- **Reconciliation with specs 49 and 120.** No change to acts, chapters or story. Every slice the factory produces still sits in spec 49's acts and spec 120's story, and says where.

## 10. Done when

- The owner accepts or amends the seats, task types and work order rules.
- Independent review finds the task types consistent with AGENTS.md (custody, review, landing) and the privacy rules.
- No runtime, save or deployment file changes in this PR.
