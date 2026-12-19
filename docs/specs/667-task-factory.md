# 667 · A task factory for many models

Draft for review. Planning spec only, proposed 2026-12-13 by Claude, companion to [666](666-learning-in-the-world.md). It proposes a small set of determinate task types, each with fixed inputs, a fixed output and acceptance checks, so that several models can contribute in parallel: the two frontier seats that do most of the work today, deep-investigation seats, an image model, and smaller models that can do bounded work well when the task is narrow enough. It changes no game code and adds no saved state. The factory's own tooling (§7) needs build slices with their own specs.

Original proposal checked at `33a98b7`. The manual lesson workflow below incorporates the [first Fleet batch](../../factory/orders/willowbank-next/README.md) on `269285f2`. The automation in §7 remains a proposal.

## 1. Why

Spec 666 leaves a lot of work: the Act II milestone, five strand homes, four later acts, about 119 proposal packs and eleven kinds of play to reconcile, a world art library, and language and copy review throughout. Today nearly all of it passes through Codex and Claude, as specs, builds and cross-vendor review. Much of it has a determinate shape. A manifest entry needs a picture. A proposal pack needs a verdict against the five tests. A batch of topics needs a proposed place in the world. Use smaller models for bounded proposals and advisory copy checks. Reserve complete language companions for the independent frontier panel in §4.

The factory is three things: a list of task types (§3), a work order format (§4) and a rule for who checks what (§5). It reuses what already works here: Fleet custody for claiming files, fleet backlog cards for owner admission, the art manifest and its `check` command, the child-copy checker, the multi-model language panel and cross-vendor review.

## 2. Seats

**Codex orchestrates the work.** The owner sets priorities and retains the owner decisions in §5. The root Codex session on the owner’s machine owns the active plan, integration, verification and release. Other models can investigate, write specs, build assigned slices or review independently. No worker delegates, expands scope, pays for services, merges or deploys on its own.

1. Codex selects a small question from admitted work, checks the source revision and assigns one writer per path. In the dispatch brief name the expected output, evidence, budget and stop condition. Read-only reviewers need no write grant.
2. Use scripts for exact counts, a small model for a bounded classification, and a stronger independent model for disputed judgments. Use the available approved model for the role. Record the actual reviewer and revision. If the required review is unavailable, keep that change pending and advance independent work.
3. A worker returns its result, sources, checks and unresolved questions to Codex. If evidence is missing or scope collides, stop that assignment and return the conflict. Codex verifies the claim against the pinned input, reconciles differences and narrows or reroutes only the unresolved part. An author cannot clear their own work.
4. Codex decides what to integrate under the existing admission and review rules, tests the combined tree and records the outcome in the PR. Keep rejected proposals out of the game. A passing schema alone never authorizes a change.

### Who leads the next assignment

Use these starting assignments within the tiers below. They draw on prior assignments and the [Willowbank comparison](../../factory/out/investigate/Willowbank-model-trial.md). Codex can reroute individual assignments within approved scope. The owner retains the decisions in §5.

| Work | Lead | Collaboration and verification |
| --- | --- | --- |
| Curriculum discovery and topic mapping | Gemini Neon, in bounded batches | Codex checks the join, gaps and actual playable actions. Use scripts for the counts. |
| Alternative architectures and unfamiliar mechanics | Gemini proposes a competing use of an existing toy. For a genuine design fork, give Opus the same problem independently. | Claude tests a proposed architecture against the story and a concrete visit. Codex compares the options. Refer changes to an act to the owner. |
| Scene, dialogue and teaching sequence | Claude Opus | For an unsettled mechanic, Gemini can offer an advisory [creative challenge](../../factory/lesson-brief.md). A separate reviewer clears the final spec under §5. |
| Gameplay implementation | Claude or Codex, one writer per slice | Give Claude a bounded interaction with a reviewed contract. Try Gemini on isolated prototypes when the interaction is unsettled. Use Codex for shared host, save, offline and integration changes. The other vendor reviews the final head. |
| Regressions and play audits | Claude looks for a failing journey. Give Gemini cases that vary the farm, the visit or the input method. | Codex reproduces the finding. Prefer a test that fails with the defect and passes after repair. |
| Art | Nano Banana through the existing media orders | Codex checks continuity, silhouettes and motion in context. Owner picks remain with the owner. |
| Integration and release | Codex | Preserve independent clearance, custody and release checks in [AGENTS.md](../../AGENTS.md). |

Keep invention and clearance separate. The reviewer must have had no part in drafting, choosing or combining the solution. When Codex combines drafts, treat the result as Codex-authored and assign an uninvolved Claude reviewer. For Claude-authored work use an uninvolved Codex reviewer. If no eligible reviewer is available, hold the change.

For comparisons, use the same brief and revision, preserve separate first drafts and hide author names from the reader. Ask the reviewer to challenge the synthesis against the pinned evidence. Record the outcome and limitations in the existing memo or PR. Routine work needs one writer and its normal review.

A seat is a model in a setting. A task type names the lowest tier that may take it. A higher tier may always take a lower task.

| Tier | Seats today | Can | Cannot |
| --- | --- | --- | --- |
| **A, frontier build** | Codex (owner's machine: also merges and deploys), Claude Opus | Specs, builds, reviews, any task below | Claude never merges or deploys |
| **A-deep, investigation** | Gemini Neon High, Claude Opus or Codex in a deep reading context | Deep investigations and isolated throwaway examples under an explicit brief | Edit the game or land work. Hand the findings to a build seat. |
| **B, bounded analysis** | Mid-size models with repository read access (for example Sonnet, Neon Medium, GPT mini tiers) | Reconcile a pack, audit an encounter against the five tests, triage topics, draft child copy from a spec | Edit runtime code, specs or saves |
| **C, narrow item** | Small or fast models (for example Haiku, Gemini Flash) | One item at a time from a closed vocabulary: a copy lint verdict, a suggested topic tag | Free design choices |
| **M, media** | Gemini with Nano Banana 3 in the owner's Gemini app; ElevenLabs; Lyria | Generate images, voice and music from a written prompt | Touch the repository. Output goes to Dropbox |

Every seat follows the privacy rules of [CONTRIBUTING.md](../../CONTRIBUTING.md): no children's names, ages, faces or voices, and no family material in any hosted tool. Prompts for M seats come from the repository only. Per [AGENTS.md](../../AGENTS.md), any seat other than Codex follows the Claude rules: branches and draft PRs, never a merge.

## 3. Task types

Each type has a fixed input, a fixed output and its checks. "Script" checks run without a model. "Accept" names who accepts the output.

| Id | Task | Tier | Input | Output | Checks | Accept |
| --- | --- | --- | --- | --- | --- | --- |
| **ART-GEN** | Generate one manifest image | M | One entry of [`content/world/art-manifest.json`](../../content/world/art-manifest.json) and its prompt in [world-art-prompts](../world-art-prompts.md) | 1 to 4 originals in Dropbox `learning-garden-media/world-art/originals/`, named `<asset>-<n>.png` | Owner picks one | Owner |
| **ART-CUT** | Cut and key a picked original | B | The picked original, the manifest | `world-art/keyed/<asset>.png` | Confirm the requested file exists and passes the size check. Inspect its anchors on the sheet. A partial check may succeed with missing files. | Art reviewer |
| **ART-WIRE** | Load keyed art in the world | A | Keyed files, manifest | Code PR under `dist/world/art/` | Existing checks and browser suite; cross-vendor review | Review |
| **TOPIC-TRIAGE** | Propose a world home for a batch of up to 20 pinned topics | C, B | Topic rows from `curriculum/six-act-topic-plan.csv`, the place list (§4) | One JSON row per topic: place, character, family, fit 0 to 2, one-line reason | Script: ids pinned, place and family in the closed lists, no ages | Tier A spot-check of one row in five |
| **PACK-RECON** | Reconcile one proposal pack with the world | B | One pack (spec and its child-facing text), spec 666 §2, the place list | One JSON record: families, topic ids, world home, five-test block, verdict (`fold` into a named slice, `keep` in the Library, `merge` with another pack, `retire` candidate), open questions | Script: schema, ids, place list, verdict vocabulary; every `fold` names a slice | Tier A review; owner for any `retire` |
| **FIVE-TEST** | Audit an encounter against spec 666 §2 | B | One slice spec, and its build if merged | The five-test block, each test `met`, `mark only`, `later, slice N` or `missing`, with a quoted line of spec or file path as evidence | Script: every `met` has evidence; evidence paths exist | Tier A review |
| **COPY-LINT** | Check child-facing strings | C | Strings from one content file | Per string: `ok` or a finding from the [glossary](../child-copy-glossary.md) and house rules | Script: `scripts/check-child-copy.mjs` first; the model only judges what it passes | Tier A fixes |
| **LANG-PANEL** | Review a complete Spanish or French companion | A | Whole text, questions and revision | Independent reports with confidence and line resolutions | Follow spec 117 panel and audio rules below | Panel plus recorded resolution |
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
    "inventory_id": "kind-117",
    "pack": "docs/specs/117-spanish-river-market.md",
    "text": "docs/content/117-river-market-text.md",
    "pins": {"marble": "96a7933", "main": "33a98b7"}
  },
  "output": "factory/out/pack-recon/117-river-market.json",
  "checks": ["node scripts/factory-check.mjs factory/out/pack-recon/117-river-market.json"],
  "accept": "tier A review",
  "forbid": ["edit outside output", "ages", "personal identifiers", "new topic ids"],
  "batch": "language-pilot"
}
```

### Lesson assignments

Codex uses the [lesson brief](../../factory/lesson-brief.md) for new lesson orders. Pin the applicable records with the game sources in the existing input list. Keep completed orders at their original revisions.

**Required for each new educational encounter.** In the order and spec, give or link the [accessible start and deeper question](../../factory/lesson-brief.md#two-routes-into-every-new-encounter). Include a direct way into either route, a meaningful change in reasoning, independent reading support, switching without losing work and a shared story outcome. This applies to new uses of existing toys too. A reviewer returns a missing design before implementation and a missing playable route before release. Verify both in SLICE-BUILD and FIVE-TEST reviews. Keep completed orders and their original pins intact.

- **TOPIC-TRIAGE and PACK-RECON.** Start with the [I4 reuse map](../../factory/out/investigate/I4-recurring-carriers-synthesis.md) and [I2 destinations](../../factory/out/investigate/I2-kinds-of-play.md). In the existing reason or world home, cite a playable action and its stop, distinguish a content change from a new rule and explain a poor fit. Require a named slice for a fold. Keep language destinations, visual extensions and off-screen invitations distinct. If the verdict list cannot express the destination, leave the decision open for Codex. No extra room follows from a topic count.
- **SLICE-SPEC.** Show the original use beside the variation, the smallest missing behavior and what survives a return. Check every direct hard prerequisite against the pin and provide entry after a skipped visit. For history, real places and living communities include [I3’s source review](../../factory/out/investigate/I3-far-places-synthesis.md) and the relevant source audit. Keep proposed exceptions and release decisions explicit.
- **SLICE-BUILD and FIVE-TEST.** Use the reviewed brief and evidence from the actual build. Exercise both visits, switching, offline return and the unaffected farm. Report a missing reaction as missing even if a mark survives. Keep the [reuse comparison](../../factory/orders/lesson-reuse/INVESTIGATE-lesson-reuse.json) deferred until both trials have tested builds and separate authorization.

### Common rules

**Rules for every order.** Send the evidence required, effort limit and stop condition alongside the order in the Codex brief. For the example above, return cited lines from the spec and text in one read-only analysis pass. Stop and flag missing inputs.

- **Pinned inputs.** An order names commits and files. A seat reads nothing else it needs to judge. The output records the commit it read.
- **Places.** Use stop IDs from dist/world/content/valley.json and an optional sublocation such as the Loft. SITES lists only repairs. A proposed home can cite 666 §4. For no fit use a null place, fit 0 and an open question. Do not invent a stop. Families come from the strand plan.
- **Single writer.** For analysis give each independent attempt its own output path and custody. Compare after both finish. Keep one accepted PACK-RECON result keyed by inventory ID (kind-117 in the example). Join on read. Regenerating the inventory must never change decisions. Flag a stale decision if the underlying proposal changes. For code, spec and art use the authorized PR or media paths for that task.

- **Language review.** Tier C string lint is advisory. Follow [117](117-spanish-river-market.md) for the full companion. At least three current frontier models from different providers review it independently. Record prompts, revision, reports and resolution of each finding in docs/reviews. Resolve disagreements or drop disputed lines under 117. Re-panel changed lines. Transcribe recorded or generated audio back against the exact script and block mismatches. No child recordings.
- **Proposals, never decisions.** No lower-tier output changes the game, a spec or a save. A tier A seat or the owner turns accepted outputs into slices.
- **Uncertainty is allowed.** Every output type has an `unsure` or `open_questions` field, and using it is never a failure.
- **Second opinions.** For consequential ambiguous cases, get a second independent reading from another vendor. Use one pass for deterministic lookups. Disagreements go to tier A.

**Where orders live.** Use `factory/orders/<batch>/<id>.json` for orders. Put investigation and triage results under `factory/out/<type>/` and lesson specs under `docs/specs/`. Follow the [Willowbank example](../../factory/orders/willowbank-next/README.md). One Fleet card records the whole batch, its admission, owner questions and delivery PRs. Link the card from the batch and its PRs. Only the owner admits a batch. Each writing branch needs separate custody.

## 5. Who checks what

- **After F1.** Each automated output type has a schema, and `scripts/factory-check.mjs` (§7) checks schema, ids against the pinned Marble files, vocabularies, possible personal identifiers (flag for inspection, allow fictional cast names) and evidence paths. Adapted from Jane's publisher, which refuses a pack that breaks its rules before anyone reads it.
- **Then one tier up.** A tier A seat reviews tier B outputs, and samples tier C outputs. Review records the order id and output commit.
- **Cross-vendor where the game changes.** Specs and builds keep the existing rule: a Claude-authored PR is reviewed by Codex, Codex's own work needs Claude clearance.
- **The owner decides** retirements, investigations' recommendations, art picks and anything that changes an act.

**Lesson review.** When assessing replay value, distinguish observed play from predictions. Keep observations anonymous and out of game storage. Verify the named action in the pinned source. Return an assignment for revision if it counts a proposed interaction as built, treats an inventory match as instruction, assumes a prerequisite was taught because it was planned, or attributes a real claim to an invented voice. Check source and permission evidence for any assets in scope. Preserve open questions for the owner on the relevant Fleet card.

## 6. First investigation briefs

Each brief is one INVESTIGATE order. A brief names the question, the inputs and the shape of the answer. Proposed seats are suggestions; any A-deep seat can take any brief.

| Brief | Question | Inputs | Answer shape | Suggested seat |
| --- | --- | --- | --- | --- |
| **I1 · Five strands across six acts** | Starting from spec 666 §4's homes, how does each of S4, S8, H2, C1 and L2 grow across acts II to VI using recurring toys and characters, without new one-visit benches? | Spec 666, six-act-strands families, pinned topics and edges, 263 matched research records and seven unmatched topics to investigate | Per strand: a progression of 4 to 6 encounters, each with a five-test block, topic candidates and hard prerequisites | Fable |
| **I2 · Unplanned kinds of play** | Which of the eleven proposed kinds of play in [new-game-kinds](../new-game-kinds.md) belong in the world, as which recurring toy, and which stay in the Library? | new-game-kinds, its specs and texts, the world's current toys | A table of verdicts with reasons, and a slice list for the top three | Astra |
| **I3 · Far places, honestly** | How do the whale's far places (S4) and the archive's historical worlds (H2) stay accurate and respectful, beyond Europe included, in a cosy valley story? | Spec 666 §4, spec 120 §11, Jane's history rotation | Design rules, a source-review method that fits the multi-model panel, and three first encounters | Fable |
| **I4 · Recurring toys as carriers** | Which five to eight toys and situations can carry the most topics across acts, so the world needs fewer new screens? | Spec 666 §2, `factory/packs.json`, the owner's audit ledgers (kept outside the repo), the TOPIC-TRIAGE outputs | A carrier map: toy, strands, families per act, and the gaps no carrier covers | Astra or Fable |

Use the [I1 sequence](../../factory/out/investigate/I1-five-strands-synthesis.md), [I2 activity audit](../../factory/out/investigate/I2-kinds-of-play.md), [I3 source guidance](../../factory/out/investigate/I3-far-places-synthesis.md) and [I4 reuse map](../../factory/out/investigate/I4-recurring-carriers-synthesis.md) for new dispatches. The independent I4 drafts predated TOPIC-TRIAGE. The synthesis incorporates the [eight computing](../../factory/out/topic-triage/clockwork.json) and [ten money](../../factory/out/topic-triage/market.json) rows. Use the syntheses for decisions and the original investigations for alternatives.

## 7. Build slices for the factory itself

1. **F1 · After the manual pilot in §8, if useful.** Order and output schemas, and the checker. `factory/README.md` (the one page a seat reads first), JSON schemas for each output type, and `scripts/factory-check.mjs`. About 1 slice.
2. **F2 · Pack inventory. Done in this PR.** [`factory/packs.json`](../../factory/packs.json), derived by [`scripts/factory-packs.py`](../../scripts/factory-packs.py) (`--check` fails when it is stale). One row per proposal spec in the four merged batches (history and science 133 to 180 and 227 to 236, mathematics 181 to 212, English 250 to 278) and per kind of play in [new-game-kinds](../new-game-kinds.md): 119 packs (58, 32 and 29) and 11 kinds, matching the owner's audit. Each row lists the spec, companion texts and source audits, the pinned topic ids the spec names, their strands, and a stable ID for joining separate decisions.
3. **F3 · Art orders from the manifest.** A `check`-driven generator: every manifest asset that `world-art-sheet.py check` reports missing becomes an ART-GEN order with its prompt filled in, grouped in the prompt doc's order (hero walk first). The owner can then hand a whole batch to Gemini. About half a slice.
4. **F4 · After the pilot and F1, if warranted.** Act II packs (PACK-RECON only after a human selects relevant packs from their actual text), the five strands' topics (TOPIC-TRIAGE, 270 topics in 14 batches), and briefs I1 to I3.

## 8. First batch, proposed

**Run a small pilot first.** On an admitted task try a single PACK-RECON on pack-276 and FIVE-TEST on the actual market draft. Compare a rehearsal idea and the ticket table proposed in spec 666 §3 against the farm reader and synthetic fixtures only. Never send player saves to a model. Ask for one decision the Loft builder can use, the evidence for it and the unresolved gaps. Compare one pinned topic with a real home and one without a fit. Check manually against §5 before investing in generalized schemas. A missing research record stays unresolved. A pack’s act needs human review because the generated strand counts alone cannot assign it to Act II.

Expand only if that pilot changes or verifies the playable plan. After F1, possible parallel work includes

- **Gemini (M):** ART-GEN for the missing manifest assets, hero walk first. This lane can start before F1, from [world-art-prompts](../world-art-prompts.md) directly.
- **Tier C:** TOPIC-TRIAGE over the five strands' 270 topics.
- **Tier B:** PACK-RECON for the Act II packs; FIVE-TEST on drafts 633, 635 and 636.
- **Fable and Astra:** I1, I2, I3.
- **Tier A peers:** write assigned specs or builds and independently review work by a different author under §5.
- **Codex:** orchestrate the Act II milestone, assign builds and independent reviews, and integrate accepted results.

## 9. Pre-spec checks

- **Jane.** [`LESSONS.md` at `c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md), refreshed 2026-12-13. Studied: its publisher refuses packs that break structural rules, and its nightly loop separates the authoring of a pack from the app that plays it. Both shape §5. Nothing imported.
- **Marble.** [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged since 2026-11-30. Its records are an input to I1 and TOPIC-TRIAGE, paraphrased, never copied (CC BY-SA). The REPIN task exists because upstream has 1,810 topics to the pin's 1,590.
- **Strand families and crosswalk.** None claimed here. This spec adds no teaching encounter. Spec 666 §4 holds the crosswalk for the five strands.
- **Reconciliation with specs 49 and 120.** No change to acts, chapters or story. Every slice the factory produces still sits in spec 49's acts and spec 120's story, and says where.

## 10. Done when

- The owner accepts or amends the seats, task types and work order rules.
- Independent review finds the task types consistent with AGENTS.md (custody, review, landing) and the privacy rules.
- No runtime, save or deployment file changes in this PR.
