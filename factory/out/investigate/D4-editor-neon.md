# D4 · The two readings of Dot’s note

Fleet custody [#2022](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2022) · Order `INVESTIGATE-D4-editor` (`LG-96`, `willowbank-depth`) · Design memo by Gemini Neon High, verified by Codex, for separate Opus critique.

- **Pins:** Game `dc9263845b0f49aa1079e257c85ea53ef8f2ee20` checked against `main` `e369ed7765f78856ec2e188baf0de0795df2e47e` (cited files identical except a 12-line accessibility/copy fix in `dist/world/loft.mjs` from PR #653). Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.
- **Boundary:** Design memo only. No implementation, save migration, new room, or deployment.

## 1. Cast-pronoun check and what is playable today

Checking live pronouns at `e369ed77` changes how D4’s opening dilemma works:
- **Pip** is **he / him / his** (`dist/world/content/first-page.json:50, 96, 138`; `dist/world/loft.mjs:59, 324`; `dist/world/loft-core.mjs:50, 68`).
- **The baker** is **she / her** in all player-facing UI (`dist/world/loft.mjs:41–43, 270`: *"She hands you a dime… The baker takes her seat."*). *(Flag to Codex: a hidden code comment at `dist/world/ask-houses.mjs:209` still writes `his`.)*
- **Dot** and **Mira** are both **she / her** (`first-page.json:31, 50, 70, 78`; `loft.mjs:33, 76, 152`). **Léon** is **he / his** (`docs/specs/626-leons-bell-boat.md:7`).

Therefore:
1. *“After Pip waves to the baker, she carries the basket.”* is **unambiguous to a Willowbank insider** (Pip = `he`, baker = `she`, so `she` = the baker), yet **ambiguous to a stranger** who knows neither character’s pronouns.
2. *“Dot told Mira she would bring the basket.”* is **ambiguous even to an insider** (both use `she`, and indirect speech collapses *“I will”* and *“You will”* into one pronoun).

Ambiguity thus lives in the gap between the text and a specific reader’s knowledge—not in broken grammar.

### Playable today vs. proposed
- **Playable today (`cafe` Loft):** `dist/world/loft.mjs` (wired at `dist/world/valley.mjs:161, 635`) has four tabs (`Stage`, `Tickets`, `Audience`, `Drinks`, `loft.mjs:12`), a non-destructive worked demo (`show()`, `loft.mjs:219–235`), sub-encounters that work when earlier acts are skipped (`loft-buns`, `loft-late`), and a temporary-farm guard (`loft.mjs:247–251`). `dist/world/first-page-core.mjs:6–23` (`readStory`) filters known `story` keys (no `story.note` yet).
- **Playable today (`saules` bell boat):** `dist/world/quay-core.mjs` defines `signs = ['loaf', 'flower', 'moon']` (L3), `gifts = ['pinwheel', 'star', 'flowers']` (L4), `levels = ['above', 'below']` (L5), `address(card)` (L15–19), `exampleFor` (L22–29, guaranteeing a different target sign), and `atWindow` (L31–35: `'pigeon'`, `'washing'`, `'gift'`). `dist/world/quay.mjs:125–129` saves only `round.quay = {sign, level, gift}`; `dist/world/mooring.mjs:5–7` formats the saved description while `valley.mjs:426, 456` and `mooring.mjs:78–91` run the replay.
- **Playable today (Library comparisons):**
  - **Puppet Notice** (`dist/puppet-notice-core.mjs`, `dist/puppet-notice-content.mjs`) uses `word-ticket-v1`: permuting 2–6 single-word tokens + capital + end mark maps each `(order, mark)` to **at most one** `scriptId` (`noticeResult`, L19–22, returning `null` if unmatched). Word order flips speech act or subject/object, but Puppet Notice cannot model a grammatically clean sentence that triggers **two** readings depending on what a reader knows.
  - **The Red Pencil** (`dist/writing-revision-content.mjs`) sorts 5 static bakery strips (`L10–16`) against fixed keys (`L20–35`) with no acted-out misreading.
  - **Closest existing experiment (`dist/message-content.mjs`, `#post`/`#loft`, mapped to `mt_OyOYHlZ2_T`):** In its `basket` case (`L4–12`), the recipient asks *“Which basket should I bring: the blankets or the seed packets?”* and the player chooses among `fits: true/false` cards. **That prompt gives the diagnosis away.** D4 replaces it with a staged consequence: readers act out rival interpretations so the player must infer what failed and for whom.
- **Proposed:** Two pure, renderer-free modules (`loft-note-core.mjs`, `quay-note-core.mjs`) hosted inside existing `#loft` and `#quay`—no new room or save migration.

## 2. Two competing designs and recommendation

- **Option A — Single-reader Rewrite Bench (discarded):** Dot hands over a note with a highlighted pronoun; the player edits until one messenger delivers the right basket. *Gains:* minimal UI. *Loses:* collapses into Red Pencil—players ban every `she` reflexively without seeing why an insider succeeds where a stranger fails.
- **Option B — Two-Reader Rehearsal & Shifted-Quay Test (recommended):** Give the player immediate, reversible control over **both the note and the reader**, with two independent choices available at any time without losing an unfinished draft:
  1. **Reader lens:** *Willowbank neighbour* (knows cast pronouns), *Visiting courier* (stranger), or *Both side by side*.
  2. **Dilemma probe:** *Plain note*, *Two-messenger brief* (concise notes for two readers with a tagged resolving clue), or *Witness + changed delivery* (reconcile Dot’s note, witness slip *"Mira waved empty-handed from the steps"*, and changed delivery instruction *"Leave the basket on the loft bench instead of the café counter"*; quote one line as evidence and mark what stays uncertain—who agreed to carry it vs. where it now goes).
  - **Expression (independent of challenge):** Phrase-strip builder (swap names, clauses, or quote marks, with spoken read-back) or optional short-text box with a player-chosen clue tag.
  - **What Option B loses:** Slightly richer UI state, and free-text mode cannot auto-parse arbitrary English—it uses structured slots or player-staged checks so we never fake a grammar grader.

### Sample rewrites for *“Dot told Mira she would bring the basket.”* (original English, proper names kept)
- **Defensible rewrite 1 (assigns Dot):** *“Dot told Mira, ‘I will bring the basket.’”*
- **Defensible rewrite 2 (assigns Mira):** *“Dot told Mira that Mira would bring the basket.”* (or *“Dot reminded Mira: Mira is bringing the basket.”*)
- **Fluent rewrite that leaves ambiguity intact:** *“Earlier at the café, Dot warmly told Mira that she would gladly bring the basket.”* (Polished grammar and punctuation, yet both readers still split on `she`.)

### Exposing ambiguity without grading free prose
A deterministic rule maps explicit phrase slots `{speaker, listener, targetRef, contextFacts}` and `readerKnowledge` (`insider | stranger`) to the set of plausible carriers. When two carriers remain plausible, both characters stage lifting a basket simultaneously (*“Both of us heard our own name.”*) before Dot reveals who actually agreed to carry it, with no leading question. When one carrier matches—even the unintended one—that character walks off with the basket so the player interprets the result. Optional free-text drafts are never scored; they read back aloud and let the player stage *“Could a stranger read this two ways?”* Translation stays in the language panel.

## 3. Variation check and table-top playthrough

**Two walks of the same opening (no levels, no warm-up):**
- **Player A (wants a demo + little reading, hard decision):** Taps **Show me** (separate worked pair: *“Bramble handed Pip the jam; the jar was heavy.”* clear vs. *“Bramble told Ember she forgot the jar.”* split; draft untouched; dismissible at any step), turns on read-back + phrase strips, and jumps straight to **Visiting courier + Witness/changed delivery** on *“After Pip waves to the baker, she carries the basket.”* First choice: pick reader and clause swap; immediate change: the visiting courier halts between Pip and the baker. Mid-attempt, Player A toggles off the witness card to isolate the stranger lens; their strip order stays intact, with Undo and Exit always available.
- **Player B (fluent writer, challenges the obvious answer):** Skips Show me, runs *“After Pip waves to the baker…”* under **Willowbank neighbour** to verify it already works, then flips to **Visiting courier** to break their own “working” sentence and drafts a concise two-messenger pair while keeping the original on screen.
- **What stays interesting after one solution:** Switching insider → stranger breaks a passing sentence; adding the witness + changed-delivery card separates quotable fact from inference; moving to `saules` removes pointing gestures entirely.

**Table-top playthrough (`cafe` → `saules`):**
1. **`cafe`:** Test *“Dot told Mira she would bring the basket.”* with **Both readers** → Dot lifts a basket left, Mira lifts one right; only after staging both does Dot confirm she meant Mira. *Rival strategy 1:* direct quote *“I will”* → both readers hand it to Dot (clear, wrong carrier, immediately revisable). *Rival strategy 2:* *“Dot told Mira that Mira would bring the basket.”* → both hand it to Mira.
2. **`saules` (Changed use):** Sender’s postcard says *“Bring the star to the window above that one.”* Proposed deictic rule: `"that one"` resolves to the messenger’s own starting `sign` (`startSign`). Moving the second messenger’s boat across `loaf`, `flower`, and `moon` (`quay-core.mjs:3`) for target `flower/above`: starting at `flower` hits `flower/above` (`'gift'` **by luck**!), while starting at `loaf` or `moon` misses (`'pigeon'`). Player builds a self-contained strip (*“Paper star — above the flower”* or *“One right of the loaf, above”*) and watches the second reader reconstruct `flower/above` from all three starts.
3. **Playtest prediction & evidence boundary:** We predict players first try polishing wording before replacing the pronoun or anchor sign. Phrase-strip rehearsal with Show me is **supported performance** (never mastery). A **lucky result** can conceal (a) reflexive pronoun-banning (replacing `she` without understanding insider vs. stranger knowledge) or (b) testing a deictic quay note only from `flower` where `"that one"` accidentally succeeds. **Unaided independent evidence** appears when a player predicts a split *before* running a fluent rewrite, or writes a start-independent quay address on a fresh unprefilled return at `saules`; transfer is disproved if they fix `cafe` yet still write `"above that one"` at `saules`.

## 4. Marble `96a7933` curriculum audit

Checked against `curriculum/marble/topics.json`, `dependencies.json`, `curriculum/topic-coverage.csv`, `curriculum/six-act-topic-plan.csv`, and `docs/six-act-strands.md:165–191`:

| Topic ID | Strand | Direct hard prerequisites (status & resolution) | Verdict |
|---|---|---|---|
| `mt_I65kFjWwnF` Revising and editing (procedural) | E4 | `mt_o8ciHks8t2` Writing Process Vocab (*unmapped* — deferred), `mt_OyOYHlZ2_T` (*scoped*) | **Reject full claim (narrowly overlapping).** Includes supported revision for clarity, but centers on spelling, capitals, full stops, and tense in own prose; D4 focuses on grammatically spotless, reader-ambiguous notes. |
| `mt_HWYAspz-LK` Revising and editing (critical self-reading) | E4 | `mt_82KKv0Fca3` Writing Craft Vocab (*unmapped* — deferred), `mt_nYU6x2E2T8` Sharing & Publishing (*unmapped* — deferred), `mt_OyOYHlZ2_T` (*scoped*) | **Narrow / defer full claim.** Targets unprompted critical self-reading of own writing (evidence uses a paragraph) with two unmapped hard prereqs; D4 touches only audience-clarity judgment on supplied/short notes. |
| `mt_OyOYHlZ2_T` Responding to Writing Feedback *(recommended)* | E4 | none (root) | **Narrowed strong fit** (scoped in `#post`/`#loft`): covers guided rereading of own writing for feedback; D4 extends that feedback loop into `/world/` using supplied notes + optional short drafts. |
| `mt_9yFAtUkoYr` Pronouns for clarity *(flagged)* | E2 | `mt_sZXPK1FnRB` Pronouns (*unmapped* — deferred) → `mt_yBJyCfhtem` (*unmapped* — deferred) | **Flag for E2-II follow-up** (matches *“Dot told Mira…”* directly; do not claim until 2-step chain is bridged). |

Placement (Spec 49 §8): **E4-I / E4-II** (Act I–II families extended into Acts II → III across `cafe` → `saules`, since `saules` unlocks in Act III), with **E2-II** logged for `mt_9yFAtUkoYr`.

## 5. Candidate slices (Spec 666 §2 & Spec 620 split)

### Slice 1 — Dot’s two-reader rehearsal (`cafe`, `#loft`)
```text
Five tests:
1 need: Dot's note for the basket reads two ways before the Loft show
2 handle: switch reader (neighbour/stranger), edit phrase strips or quote marks, toggle witness/changed-delivery note, stage both readings
3 demonstration: separate Bramble/Ember jam-jar pair (clear vs split), player's draft untouched
4 different use: Slice 2 at Léon's bell boat (saules), repairing a lost pointing gesture
5 lasts: proposed/missing — no story.note key exists in first-page-core.mjs:6-23 (adding an optional key needs no migration); decision owed: keep session-only until Act III, or add optional story.note so Dot pins the clarified card on the Loft noticeboard on the next visit
```
- **Split & access:** Hosted in `dist/world/loft.mjs` with pure `dist/world/loft-note-core.mjs` + swappable `loft-notes.json` (second example: *Pip/baker*). Works if Act I/II beats were skipped (Dot supplies the sample); return opens a fresh unprefilled note. Help dismissible, Undo and Exit always active. Touch ≥44 px, keyboard, reduced motion, silent bubbles + read-back, offline. Older farms unaffected; temporary farms (`loft.mjs:247`) promise no reload return; second farms isolated.

### Slice 2 — Léon’s shifted-start quay note (`saules`, `#quay`)
```text
Five tests:
1 need: "window above that one" loses its pointing gesture in transit across moorings
2 handle: build a self-contained sign+level strip (loaf/flower/moon × above/below), shift the messenger's start, watch a second reader deliver
3 demonstration: exampleFor-style separate sign/gift pair showing broken deictic vs self-contained address, draft untouched
4 different use: Slice 1 at cafe (insider vs stranger pronoun ambiguity)
5 lasts: honest reuse of round.quay ({sign, level, gift}, quay-core.mjs:9-13), described by mooring.mjs:5-7 and replayed via valley.mjs:426, 456 and mooring.mjs:78-91
```
- **Split & access:** Hosted in `dist/world/quay.mjs` with pure `dist/world/quay-note-core.mjs` over `signs`/`levels` + swappable `bell-boat-notes.json` (second example: *"one right, below"* breaks at `moon` vs. *"below the flower"*). Works if `cafe` was skipped (Léon supplies the damp postcard); return opens a fresh unprefilled card. Help dismissible, Undo and Exit always active. Touch ≥44 px, keyboard, reduced motion, silent visual delivery + read-back, offline. Preserves existing `quay.mjs` save, older, temporary, and second-farm rules.

## 6. Flags for Codex and owner

1. **Baker pronoun comment:** Confirm `she/her` (`loft.mjs:43, 270`) over stale comment `his` at `ask-houses.mjs:209`.
2. **Topic swap:** Confirm narrowing/rejecting `mt_I65kFjWwnF` & `mt_HWYAspz-LK`, anchoring on narrowed `mt_OyOYHlZ2_T`, and logging `mt_9yFAtUkoYr` (E2-II) for later bridging.
3. **Slice 1 save:** Keep Slice 1 session-only (letting Slice 2 carry persistence via `round.quay`), or authorize an optional `story.note` field (no migration needed) for a Loft noticeboard return?
4. **Next step:** Ready for separate Opus critique once budget seat is confirmed.
