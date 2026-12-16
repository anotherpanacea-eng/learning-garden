# D7 · The missing sentence in the Gazette

Fleet custody [#2032](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2032) · Order `INVESTIGATE-D7-hearing` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, revised after independent Opus 5.5 critique and Codex Astra 6.3 verification.

- **Pins:** Order pins `main` at `dc9263845b0f49aa1079e257c85ea53ef8f2ee20`; verified against `origin/main` `e369ed7765f78856ec2e188baf0de0795df2e47e`. Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. Stays inside the fictional valley using only records at the pin — no invented data, no policy grading, no new rooms, no save migrations, and no implementation.

## 1. Playable today, exact fictional records, and giveaways replaced

### Playable today (`e369ed77`)
- **World hosts (`marsh` & `cafe`):** `dist/world/content/valley.json:72–80, 112–120` defines stops; `dist/world/valley.mjs:625–638` shows the live controls (`#reed-open`, `#heron-open` at `marsh`; `#counter-open`, `#loft-open`, `#market-open`, and Keeper’s Pages at `cafe`). `dist/world/reed.mjs` + `reed-core.mjs:5–45` run the 0–5 waterline clip (`round.marsh = {morning, later}`) and Vadoalto parcel (`round.mail` stores seal codes for Nuria’s estimated 240 cm storm sketch, `dist/world/content/reed-post.json:25–30`). `dist/world/loft.mjs:12–79` hosts Ember’s show/intervals (`Stage | Tickets | Audience | Drinks`), whereas the Act IV town meeting takes place in the **library** (`dist/act-four-content.mjs:97, 184`), not `#loft`.
- **Closest existing experiments:**
  1. `dist/ledger-gauge-content.mjs` + `dist/ledger-gauge-core.mjs` (`#learn/science/ledger`) already supports sorting 9 claims, objections, revision, and changing provisional plans (`ledger-gauge-content.mjs:1100–1153, 1366, 1671`).
  2. `dist/act-four-content.mjs:170` (*"Good plans have worries"*) + `dist/act-four-core.mjs:173–179` (`keepActFourPlan`) **already** asks the player for a worry about their own plan.
  - **How D7 improves on both:** Moves the Gazette exchange into offline `/world/` with live neighbour objections from Bramble (`act-four-content.mjs:27`) and extends the worry step so the player stages an objection from *outside* their own plan’s list before deciding whether to keep or revise.
- **Giveaway replaced in D7:** Rather than `reed.mjs:55–56` (which honestly states a single post’s limit), the real causal giveaway is `act-four-content.mjs:29`, where the Keeper’s note prints the whole causal checklist before the player tries anything (alongside `water-evidence-content.mjs:2–42` telegraphing answers via absolute distractors). D7 withholds that checklist and lets the player **flip a weakening card** to hear Bramble’s concrete objection and revise one clause.

### Exact fictional records at `e369ed77` (ledger, model, and preference strictly separate)
1. **Ledger (`act-four-content.mjs:234–247`; `ledger-gauge-content.mjs:218–338`):**
   - **Before Year 22 (2 entries):** Year 4 = **40 cm**, Year 15 = **60 cm** (mean **50 cm**).
   - **Year 22 (`changeYear: 22` at `ledger-gauge-content.mjs:262`; two changes at `:227–233`):** Sponge drained **and** brook cut straight in the same year — confounded.
   - **After Year 22 (5 entries):** Year 27 = **120 cm**, Year 31 = **80 cm**, Year 34 = **120 cm**, Year 36 = **140 cm**, Year 38 = **100 cm** (mean **112 cm**, max **140 cm**). *Limit (`:222, 264–265`):* *"Years not written had no flood worth the ink"* — missing years ≠ 0 cm.
   - **Nuria’s Vadoalto rain tally (`:303–332, 917`):** Big-rain events per decade: Y1–10 = **6** (40 cm), Y11–20 = **5** (60 cm), **Y21–30 = 6** (Y22 changes + 120 cm), **Y31–40 = 8** (80/120/140/100 cm). Matching **Y1–10 (6 → 40 cm)** and **Y21–30 (6 → 120 cm)** challenges *"event count alone"*, yet still cannot prove drainage (intensity/duration unknown, Y22 splits Y21–30, Vadoalto is upstream, Y31–40 rose to **8**).
   - **Later storm note (`:243–249, 333–338`):** **160 cm**, undated, outside Hollis’s keeping — kept separate from the 112 cm after-mean.
2. **Simplified water model — kept OUTSIDE the record deck (`rain-paths-content.mjs:4–17, 28–29`; `rain-paths-core.mjs:18–24`; `act-four-content.mjs:44`):** Closed 12-slot tray comparing covers, prior storage, and runoff tokens. Demonstrates mechanism only; never a historical record and never proves a real wall/marsh safe.
3. **Plans, real costs, and neighbour preferences (`act-four-content.mjs:61–186`, `act-four-core.mjs:15`, `spec 610:87–91`):**
   - Gazette headlines (`:78–82`): *"JUST A BAD STORM, SAYS MILLER"* vs. *"WE MADE IT WORSE, SAYS LIBRARIAN"* (librarian takes a side, so **Bramble** `:27` voices neutral objections).
   - **`wall`:** Proposed protection for orchard & town; possible Act IV cost of stone, upkeep, and downstream effects at Les Saules (observed in Act VI storm `act-six-content.mjs:125–135`: ferry out 2 days). *Proposed dragon stake (`spec 610:89`):* leaves dragons on the island.
   - **`sponge`:** Proposed slower runoff & marsh habitat (`act-four-content.mjs:131` currently lists frogs & herons; **dragon roost is owner-approved in `spec 610:87–89, 198` but still proposed/not yet in `act-four-content.mjs`**); costs apple trees and part of the orchard family’s living (reed trade is proposed, not guaranteed — Bramble, `:99`).
   - **`some-of-each`:** Proposed lower wall + smaller wet meadow (near the existing corner with 3 old apple trees, `:42`); costs some trees, some stone, and complexity.
   - **Tempting causal overclaim (`act-four-content.mjs:27, 242`):** Pip: *"Year 22, the Sponge is drained. Year 27, the biggest flood Hollis ever saw. That’s it, then. Solved."* *(Contradicts full ledger: Year 36 reached **140 cm**, higher than Year 27’s 120 cm, inside the 8-rain decade!)* **Counterargument:** Bramble (`:27`) + flipping the **Y31–40 = 8 events** card or the **Year 22 brook-straightening** card shifts confidence without forcing a vote.

## 2. Two competing designs, variation check, and playthrough

- **Option A — Three-Tray Claim Sorter (discarded):** Replicates `ledger-gauge`’s `support / against / unknown` trays in `/world/`. *Gains:* simple validation. *Loses:* grades claims as right/wrong trays instead of letting two accurate headlines and rival values coexist.
- **Option B — Gazette Clause Pinboard (recommended; advance Slice 1 alone, hold Slice 2):** Keep the surface lean (cut separate JSON files, confidence slider, Seen/Inferred second mode, Rain-Paths from the record deck, and any new `story.plan` world save):
  - **Two independent, reversible choices** (preserving unfinished work):
    1. **Record pins & weakening-card flip:** Pin any 2 of 4 historical records (`Hollis Ledger`, `Year 22 Confound`, `Vadoalto Tally`, `160 cm Storm` — Rain-Paths stays a separate mechanism preview) beside a Gazette headline, and flip one of **two weakening cards** (`Y31–40: 8 big-rain events` or `Year 22: brook cut straight too`).
    2. **Headline clause & hedge strips (with spoken read-back):** Swap the headline’s **claim** and **confidence hedge** (*"proved" / "suggests" / "cannot yet tell"* — allowing unresolved causation cleanly!).
  - **Non-grading rule (`gazette-core.mjs`):** Rather than grading 20 pin pairs, `objectionFor(flippedCard, headlineHedge)` keys Bramble’s reply solely to the **flipped weakening card** (2 cards → 2 honest objections) and `checkHeadlineAccuracy(headline, pinnedRecords)` checks only **factual consistency** (e.g., rejecting an unhedged *"proved"* when a confounding card is flipped, while accepting both accurate headlines below!).
  - **What Option B loses:** Swappable clauses cannot grade free-written editorials, and keeping Slice 2 on hold defers the full library town meeting until its host/save decision is settled.

**Two accurate headlines & two equally defensible recommendations:**
- *Accurate Headline 1:* **"RECORDED FLOOD HEIGHTS AVERAGED 112 CM AFTER YEAR 22"** (supported by Hollis’s 5 post-Y22 entries vs. 50 cm before).
- *Accurate Headline 2:* **"8 RECORDED BIG-RAIN EVENTS IN YEARS 31–40, UP FROM 6"** (supported by Nuria’s Vadoalto tally, paired with Year 36’s 140 cm flood).
- *Defensible Plan 1 (`some-of-each`):* Cites Y1–10 (6→40 cm) vs. Y21–30 (6→120 cm) + Rain-Paths storage mechanism for adding a wet corner, while citing Y31–40 (8 events) and orchard-income uncertainty (`L99`) against giving up the whole low orchard.
- *Defensible Plan 2 (`wall`):* Cites Year 22 confounding, unstated "worth the ink" threshold, and Y31–40’s 8 events to argue causal uncertainty is too high to risk the orchard family’s living on an unguaranteed reed trade, accepting upkeep and downstream warning for Les Saules.

**Variation check (zero levels, zero warm-up):**
- **Player A (hardest question + all supports, minimal reading):** Taps **Show me** (separate worked material — **not** the Sponge dilemma: a mill rumor headline *"NEW WHEEL RUINED THE FLOUR"* revised to *"DAMP SACKS AND NEW WHEEL BOTH ARRIVED TUESDAY"* after flipping a rain-delivery slip; player’s Gazette board untouched, dismissible anytime), enables spoken read-back + clause strips, and jumps straight to reconciling **Y22 confound + Y31–40 (8 events)** with an objection from Bramble. Mid-attempt, Player A un-flips one weakening card to isolate the Y22 confound; their pinned records and draft headline stay intact (Undo/Exit active).
- **Player B (concrete case unaided, challenges the obvious):** Skips Show me, pins Year 36 (`140 cm`) + Vadoalto `8 events` beside *"JUST A BAD STORM"* to show Pip’s Year 27 quote isn’t even the highest flood, then switches to *"RECORDED FLOOD HEIGHTS AVERAGED 112 CM AFTER YEAR 22"* to verify two accurate headlines stress different records.
- **Evidence boundary (no mastery claim):** Clause pinning with Show me is **supported performance**. A **lucky result** can conceal picking the hedged word *"suggests"* reflexively without reading the records. **Independent evidence** shows when a player cites a specific record gap (Y22 confounding or Y36/Y31–40) on a **fresh unprefilled return** (the undated **160 cm** storm note — deciding whether to fold it into the 112 cm mean or keep it separate, with Bramble responding to their choice); **transfer is disproved** if they keep *"proved"* after flipping a confounding card on that fresh storm note.

## 3. Marble `96a7933` curriculum audit

Checked against `curriculum/marble/topics.json`, `dependencies.json`, `topic-coverage.csv`, `six-act-topic-plan.csv`, and `docs/six-act-strands.md:178, 189, 211`:

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt_obF-6VYRya` Changing Your Mind with Evidence | S1-IV | `mt_Hw70LI5xza` (*Observation vs Interpretation*, hard-edge root with 1 soft prereq — 4 scoped practices + 1 explanation in CSV; bridged inline by separating ledger facts from causal clauses). Soft: `mt_TDUpy57QVM` (optional). | **Narrowed strong fit (cleanest chain).** Flag upstream Marble defect: `evidence` contains literature citations rather than observable learner behaviors; D7 defines local observable revision criteria on fictional records. |
| `mt_S3XMQOYt_D` Supporting ideas with evidence | E3-IV | `mt_k-V37x3zsF` (*How authors support their points*, *unmapped* — bridged inline via record-to-clause linking; all 4 transitive ancestors `mt_k-V37x3zsF → mt_OltpfaX7l6 → mt_XeMZdf2Y9W → mt_1KCwbGvm1F` unmapped, deferred). | **Narrowed strong fit.** Covers matching claims to specific records and exposing unsupported clauses; excludes independent essay evaluation. |
| `mt_ZxdfRbwkKM` Evidence-Based Writing | E4-IV | `mt_QCWWmDMYZR` (*Main Topic & Key Details*, *unmapped*; all 3 transitive ancestors unmapped). Soft: `mt_FW9_8F52bw`. | **Reject.** Supplied clauses cannot demonstrate independent paragraph writing, synthesis, and paraphrasing; defer to offline human-read writing. |

*(Hard downstream S1 topics: `mt_QrVF5n7vci`, `mt_X0Tr8IYaEd`; thematic extensions: `mt_HveO1bOXpJ`, `mt_on7FHCDmi-`; H1 `mt_wWlZoLQBR6` is NOT claimed on fictional valley records per `six-act-strands.md:301`.)* Placement (Spec 49 §8): **S1-IV** & **E3-IV**, Act IV.

## 4. Candidate slices (advance Slice 1 alone; hold Slice 2)

### Slice 1 (Recommended first build) — The Gazette’s missing sentence (host TBD: Keeper’s Page / Library Gazette sheet, keeping `#reed` untouched)
```text
Five tests:
1 need: the Gazette has room for one headline and a short correction after Hollis's Year 22/27 ledger sparks a town argument
2 handle: pin 2 of 4 historical records beside a headline, flip either weakening card (Y31-40 8 events or Y22 brook cut), swap claim & confidence clauses after Bramble's objection
3 demonstration: separate mill rumor clip ("NEW WHEEL RUINED FLOUR" revised after rain-delivery slip), player's Gazette board untouched
4 different use: fresh undated 160 cm storm-note return (deciding whether to keep it separate from the 112 cm mean) + Slice 2 meeting worry exchange
5 lasts: session-only in Slice 1 (no new story key in first-page-core.mjs:6-23; existing round.marsh stores waterline marks only)
```
- **Split, rule & access:** Pure `dist/world/gazette-core.mjs` (`objectionFor(flippedCard)` + `checkHeadlineAccuracy(headline, pinnedRecords)` using one inline records array — no extra JSON file, leaving `#reed` and `reed-core.mjs` untouched). Works if Acts I–III skipped (Guide/Bramble hands over the ledger copy); fresh unprefilled return (`160 cm` storm card). Help dismissible, Undo/Exit active, ≥44 px touch, keyboard, reduced motion, silent visual cards + read-back, 100% offline. **Farms (`farm-panel.mjs:150, 381–382`, `farm-data.mjs:59–67`):** older farms lacking Act IV fields open cleanly; temporary farms play in memory with no false persistence promise; second farms reset cleanly via `loadRound`.

### Slice 2 (Hold for host & save decision) — Library meeting devil’s-advocate turn
```text
Five tests:
1 need: orchard keepers and dragons (proposed roost, spec 610:87-89) want conflicting brook plans, extending "Good plans have worries" (act-four-content.mjs:170)
2 handle: pick a plan (wall/sponge/some-of-each), pin an objection from OUTSIDE your own plan's list, then keep or revise
3 demonstration: separate two-neighbour mock case (bridge repair vs path widening) showing a worked timber-cost counterargument without forcing a vote, player's proposal untouched
4 different use: Slice 1 Gazette revision + Act VI next-rain return requiring a fresh decision when a stored plan is absent (preserving unreadable plans as plain per act-six-content.mjs:131, 195 and skipped-plan fallback per act-six-core.mjs:79-83)
5 lasts: proposed/missing on world farms (story.plan exists only on Library saves, act-four-core.mjs:173-179) — held until owner approves host (library, not #loft) and optional story.plan
```

## 5. Flags for Codex and owner

1. **Slice 1 host:** Confirm mounting Slice 1 on Keeper’s Page / a library-side Gazette sheet rather than `#reed` (thin fit with 0–5 clip slider) or `#loft` (Ember’s show stage).
2. **Hold Slice 2:** Keep held until owner settles (a) library host vs. existing Act IV page, (b) optional world `story.plan`, and (c) adding the approved dragon-roost line into `act-four-content.mjs:131`.
3. **Topic audit:** Confirm rejecting `mt_ZxdfRbwkKM`, narrowing `mt_S3XMQOYt_D` & `mt_obF-6VYRya`, and recording Marble’s upstream `evidence` defect on `mt_obF-6VYRya`.
