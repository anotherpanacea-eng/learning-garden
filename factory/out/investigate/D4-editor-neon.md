# D4 · The two readings of Dot’s note

Fleet custody [#2022](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2022) (draft) · [#2028](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2028) (revision) · Order `INVESTIGATE-D4-editor` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, revised after independent Codex Astra 6.3 verification and Opus 5.5 critique.

- **Pins:** Game `dc9263845b0f49aa1079e257c85ea53ef8f2ee20` checked against `main` `e369ed7765f78856ec2e188baf0de0795df2e47e` (cited files identical except a 12-line accessibility/copy fix in `dist/world/loft.mjs` from PR #653). Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. No implementation, save migration, new room, or deployment.

## 1. Cast check, situational knowledge, and what is playable today

Checking live cast pronouns at `e369ed77` surfaces an important factual detail and a better design pivot:
- **Pip** is **he / him / his** (`dist/world/content/first-page.json:50, 96, 138`; `dist/world/loft.mjs:59, 324`; `dist/world/loft-core.mjs:50, 68`); **Dot** and **Mira** are **she / her** (`first-page.json:31, 50, 70, 78`; `loft.mjs:33, 76, 152`); **Léon** is **he / his** (`docs/specs/626-leons-bell-boat.md:7`).
- **The baker** is **she / her** in player-facing copy (`dist/world/loft.mjs:41–43, 270`), though a stale code comment at `dist/world/ask-houses.mjs:209` writes `his`.
- Therefore *“After Pip waves to the baker, she carries the basket.”* is grammatically disambiguated for an adult who remembers that one pronoun line (`loft.mjs:270`), while *“Dot told Mira she would bring the basket.”* is genuinely ambiguous even with full cast knowledge.
- **Why situational knowledge beats gendered pronouns in play:** Most children will not hold an unnamed baker’s single pronoun line in memory, and disambiguating by gendered pronouns is thin pedagogy. The sharper contrast rests on **visible situational knowledge**: a Willowbank neighbour saw Dot’s arms full of damp pages (`first-page.json:50`), while a visiting courier did not—so the exact same grammatical line resolves for one reader and splits for the other.

### Playable today vs. proposed
- **Playable today (`cafe` Loft):** `dist/world/loft.mjs` (wired at `dist/world/valley.mjs:161, 635`) has four tabs (`Stage`, `Tickets`, `Audience`, `Drinks`, `loft.mjs:12`), a non-destructive worked demo (`show()`, `loft.mjs:219–235`), sub-encounters that work when earlier acts are skipped (`loft-buns`, `loft-late`), and a temporary-farm guard (`loft.mjs:247–251`). `dist/world/first-page-core.mjs:6–23` (`readStory`) filters known `story` keys (no `story.note` key exists).
- **Playable today (`saules` bell boat):** `dist/world/quay-core.mjs` defines `signs = ['loaf', 'flower', 'moon']` (L3), `gifts = ['pinwheel', 'star', 'flowers']` (L4), `levels = ['above', 'below']` (L5), `address(card)` (L15–19), `exampleFor` (L22–29), and `atWindow` (L31–35: `'pigeon'`, `'washing'`, `'gift'`). `dist/world/quay.mjs:125–129` saves `round.quay = {sign, level, gift}`; `dist/world/mooring.mjs:5–7` formats the saved description while `valley.mjs:426, 456` and `mooring.mjs:78–91` run the replay.
- **Playable today (Library comparisons):**
  - **Puppet Notice** (`dist/puppet-notice-core.mjs`, `dist/puppet-notice-content.mjs`) uses `word-ticket-v1`: permuting 2–6 single-word tokens + capital + end mark maps each `(order, mark)` to **at most one** `scriptId` (`noticeResult`, L19–22, `null` if unmatched). Word order changes speech act or subject/object, but Puppet Notice cannot model a grammatically clean sentence that yields **two** readings depending on reader knowledge.
  - **The Red Pencil** (`dist/writing-revision-content.mjs`) sorts 5 static bakery strips (`L10–16`) against fixed keys (`L20–35`) with no acted-out misreading.
  - **Closest existing experiment (`dist/message-content.mjs`, `#post`/`#loft`, mapped to `mt_OyOYHlZ2_T`):** In its `basket` case (`L4–12`), the recipient literally asks *“Which basket should I bring: the blankets or the seed packets?”* and offers `fits: true/false` cards. **That question gives the diagnosis away.** D4 replaces it with an acted-out consequence so the player infers what failed and for whom.
- **Proposed:** Two lean, renderer-free modules (`quay-note-core.mjs` at `saules`, `loft-note-core.mjs` at `cafe`) hosted inside `#quay` and `#loft`—no new room or save migration.

## 2. Two competing designs and recommendation

- **Option A — Single-reader Rewrite Bench (discarded):** Dot highlights a pronoun; the player edits until one messenger delivers the basket. *Gains:* minimal UI. *Loses:* collapses into Red Pencil—players strip every `she` reflexively without seeing why shared scene knowledge helps one reader and fails a stranger.
- **Option B — Side-by-Side Staging & Shifted-Quay Test (recommended; advance Slice 2 before Slice 1):**
  - **At `cafe` (lean Slice 1):** Side-by-side two-reader staging is the default view (no single-reader toggle clutter, no unscored free-text tag box, no `story.note` field). Two independent, reversible choices stay active without losing an unfinished draft:
    1. **Audience knowledge (`contextFacts`):** *Saw Dot’s damp pages* (neighbour knows Dot’s hands are full) vs. *Visiting courier* (no scene knowledge).
    2. **Dilemma probe:** *Single note* (*“Dot told Mira she would bring the basket.”*) vs. *Two-messenger brief* (concise versions for neighbour and stranger, annotating which clue resolves each misunderstanding).
  - **At `saules` (Slice 2 — recommended first build):** Replaces lost pointing gestures across Léon’s three quay signs, with optional *Witness + changed delivery* slip (*“Leave the parcel at the upper window”*) housed here where location/deixis actually lives.
  - **What Option B loses:** Structured phrase strips cannot grade arbitrary open prose; keeping verbs out of movable strips trades creative phrasing for honest, deterministic feedback with zero fake grammar grading.

### Sample rewrites for *“Dot told Mira she would bring the basket.”* (original English, proper names kept)
After staging both readings (before revealing who agreed), Dot confirms Mira agreed to carry it. The **defensible rival plans** are distinct ways of naming Mira unambiguously:
- **Defensible rewrite 1 (direct speech):** *“Dot told Mira, ‘You bring the basket.’”*
- **Defensible rewrite 2 (repeated name):** *“Dot told Mira that Mira would bring the basket.”*
- **Defensible rewrite 3 (fronted clause):** *“Mira will bring the basket, Dot told her.”*
- **Instructive misconception (unambiguous, wrong carrier):** *“Dot told Mira, ‘I will bring the basket.’”* (Clear to every reader, yet sends Dot instead of Mira—revisable immediately.)
- **Fluent rewrite that leaves ambiguity intact:** *“Earlier at the café, Dot warmly told Mira that she would gladly bring the basket.”* (Polished grammar and punctuation, yet both readers still split on `she`.)

### Deterministic rules without a grammar grader
- **`loft-note-core.mjs`:** Fixes the reporting verb to **`told` / `said to`** (never letting movable verbs like *promised* or *asked* enter the slot rule, since those resolve `she` lexically without a grammar parser). Maps `{speaker, listener, targetRef, contextFacts}` to plausible carriers: when two remain plausible, both Dot and Mira lift a basket simultaneously (*“Both of us heard our own name.”*) with no leading question; when one matches, that character walks off with the basket even if unintended.
- **`quay-note-core.mjs`:** Phrase strips deliberately include **deictic/relative tokens** (`"that one"`, `"one left of"`, `"one right of"`) alongside **self-contained anchors** (`"the loaf"`, `"the flower"`, `"the moon"` × `"above"` / `"below"`), so a player can genuinely build and test broken notes. Rule: `"that one"` resolves to the messenger’s starting `sign`; `"one left/right of <start>"` shifts `signs.indexOf(start) ± 1`. **Off-the-end rule:** if a shift goes past `loaf` (`index < 0`) or `moon` (`index > 2`, e.g. `"one right, below"` from `moon`), the rule returns `{status: 'off-quay', stoppedAt: endSign}` and the messenger halts visibly at the end of the quay rather than calling `readQuay` on `undefined`. Translation stays in the language panel.

## 3. Variation check and table-top playthrough

**Two walks of the same opening (no levels, no warm-up):**
- **Player A (demo + minimal reading, hard decision):** Taps **Show me** (separate worked pair: *“Bramble handed Pip the jam; the jar was heavy.”* vs. *“Bramble told Ember she forgot the jar.”*; draft untouched; dismissible anytime), enables spoken read-back + phrase strips, and starts under **Visiting courier** on *“Dot told Mira she would bring the basket.”* First choice: swap `she` or switch to direct quote; immediate change: Dot and Mira both lift baskets until disambiguated. Mid-attempt, Player A flips **Saw Dot’s damp pages** on/off to see what scene knowledge changes; strips stay intact, with Undo and Exit always active.
- **Player B (fluent writer, challenges the obvious answer):** Skips Show me, verifies a note that works when the reader **Saw Dot’s damp pages**, then flips to **Visiting courier** to break their own working note and builds a two-messenger pair while comparing both drafts.
- **What stays interesting after one solution:** Flipping scene knowledge breaks an insider note; trying a fluent rewrite shows polish ≠ clarity; moving to `saules` removes pointing gestures across shifted starts.

**Table-top playthrough (`saules` Slice 2 → `cafe` Slice 1):**
1. **`saules`:** Sender’s postcard reads *“Bring the star to the window above that one.”* Target is `flower/above`. Moving the second messenger’s boat across `loaf`, `flower`, and `moon` (`quay-core.mjs:3`): starting at `flower` hits `flower/above` (`'gift'` **by luck**), while `loaf` and `moon` miss (`'pigeon'`). Testing `"one right, below"` from `moon` hits `off-quay` and halts at the quay end. Player builds *"Paper star — above the flower"* (or *"One right of the loaf, above"*), shifts starts across all three signs, and watches every start reach `flower/above`.
2. **`cafe`:** Test *“Dot told Mira she would bring the basket.”* → Dot and Mira both lift baskets; Dot then reveals Mira agreed. Player chooses among direct quote (*“You bring…”*), repeated name (*“…that Mira…”*), or fronted clause.
3. **Playtest prediction & evidence boundary:** We predict players first polish wording or test `saules` from only one start before removing `"that one"`. Phrase-strip rehearsal with Show me is **supported performance** (never mastery). A **lucky result** can conceal testing `saules` only from `flower` or reflexively banning every pronoun. **Unaided independent evidence** shows when a player predicts a split *before* running a fluent rewrite, or writes a start-independent quay address on a fresh unprefilled return; writing `"above that one"` at `saules` after fixing `cafe` weakens (without conclusively disproving) transfer evidence.

## 4. Marble `96a7933` curriculum audit

Checked against `curriculum/marble/topics.json`, `dependencies.json`, `curriculum/topic-coverage.csv`, `curriculum/six-act-topic-plan.csv`, and `docs/six-act-strands.md:165–191`:

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt_I65kFjWwnF` Revising and editing (procedural) | E4 | `mt_o8ciHks8t2` Writing Process Vocab (*unmapped* — deferred), `mt_OyOYHlZ2_T` (*scoped*) | **Reject full claim.** Includes supported revision for clarity, but centers on spelling, capitals, full stops, and tense in own prose; D4 targets grammatically spotless, reader-ambiguous notes. |
| `mt_HWYAspz-LK` Revising and editing (critical self-reading) | E4 | `mt_82KKv0Fca3` Writing Craft Vocab (*unmapped* — deferred), `mt_nYU6x2E2T8` Sharing & Publishing (*unmapped* — deferred), `mt_OyOYHlZ2_T` (*scoped*) | **Narrow / defer full claim.** Targets unprompted critical self-reading of own writing with two unmapped hard prereqs; D4 touches only audience-clarity judgment on supplied/short notes. |
| `mt_OyOYHlZ2_T` Responding to Writing Feedback *(recommended)* | E4 | none (root) | **Narrowed strong fit** (scoped in `#post`/`#loft`): covers guided rereading of own writing for feedback; D4 extends that feedback loop into `/world/` on supplied notes. |
| `mt_9yFAtUkoYr` Pronouns for clarity *(flagged)* | E2 | `mt_sZXPK1FnRB` Pronouns (*unmapped* — deferred) → `mt_yBJyCfhtem` (*unmapped* — deferred) | **Flag for E2-II follow-up** (matches *“Dot told Mira…”* directly; do not claim until 2-step chain is bridged). |

Placement (Spec 49 §8): **E4-I / E4-II** (Act I–II families extended into Acts II → III across `cafe` → `saules`), with **E2-II** logged for `mt_9yFAtUkoYr`.

## 5. Candidate slices (advance Slice 2 first; Spec 666 §2 & Spec 620 split)

### Slice 2 (Recommended first build) — Léon’s shifted-start quay note (`saules`, `#quay`)
```text
Five tests:
1 need: "window above that one" loses its pointing gesture in transit across moorings
2 handle: build a strip from self-contained anchors (loaf/flower/moon x above/below) and deictic/relative tiles ("that one", "one left/right of"), toggle witness/changed-delivery slip, shift the messenger's start, watch a second reader deliver or halt at the quay end
3 demonstration: exampleFor-style separate sign/gift pair showing broken deictic vs self-contained address, draft untouched
4 different use: Slice 1 at cafe (situational audience knowledge & referential pronouns)
5 lasts: honest reuse of existing round.quay ({sign, level, gift}, quay-core.mjs:9-13; overwritten on every delivery, so it records the delivered picture rather than proving the skill), described by mooring.mjs:5-7 and replayed via valley.mjs:426, 456 and mooring.mjs:78-91
```
- **Split & access:** Hosted in `dist/world/quay.mjs` with pure `dist/world/quay-note-core.mjs` over `signs`/`levels` + swappable `bell-boat-notes.json` (second example: *"one right, below"* halts `off-quay` from `moon` vs. *"below the flower"*). Works if `cafe` was skipped (Léon supplies the damp postcard); return opens a fresh unprefilled card. Help dismissible, Undo and Exit always active. Touch ≥44 px, keyboard, reduced motion, silent visual delivery + read-back, offline. Preserves existing `quay.mjs` save, older, temporary, and second-farm rules.

### Slice 1 (Follow-up) — Dot’s side-by-side rehearsal (`cafe`, `#loft`)
```text
Five tests:
1 need: Dot's note for the basket reads two ways before the Loft show
2 handle: toggle reader scene knowledge (saw Dot's damp pages vs visiting courier), edit phrase strips (verb locked to told/said to) or quote marks, stage both readings side by side
3 demonstration: separate Bramble/Ember jam-jar pair (clear vs split), player's draft untouched
4 different use: Slice 2 at Léon's bell boat (saules), repairing a lost pointing gesture
5 lasts: session-only in Slice 1 (no new story field in first-page-core.mjs:6-23); lasting consequence carried by Slice 2's round.quay reuse unless owner later authorizes an optional story key
```
- **Split & access:** Hosted in `dist/world/loft.mjs` with pure `dist/world/loft-note-core.mjs` + swappable `loft-notes.json` (second example: *Pip/baker*). Works if Act I/II beats were skipped; return opens a fresh unprefilled note. Help dismissible, Undo/Exit active, touch ≥44 px, keyboard, reduced motion, silent bubbles + read-back, offline. Older, temporary (`loft.mjs:247`), and second farms unaffected.

## 6. Flags for Codex and owner

1. **Recommended order:** Advance **Slice 2 (`saules`)** to spec first; keep Slice 1 (`cafe`) lean and session-only.
2. **Baker pronoun comment:** Confirm `she/her` (`loft.mjs:43, 270`) over stale comment `his` at `ask-houses.mjs:209`.
3. **Topic swap:** Confirm narrowing/rejecting `mt_I65kFjWwnF` & `mt_HWYAspz-LK`, anchoring on narrowed `mt_OyOYHlZ2_T`, and logging `mt_9yFAtUkoYr` (E2-II) for later bridging.
