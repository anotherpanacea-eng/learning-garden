# 669 · Stall Dictionary: fourth-letter order (E5) and a spoken checking plan (E6)

Proposed 2026-12-12 on main `6f6e0b54`, under admitted LG-10 / LG-G1. **Bounded commission.** One independent specification review (Claude Fable, a fresh context, 2026-12-12: accept with fixes, no blocker) is folded in below; the repo's cross-vendor rule still calls for a Codex review of the build. It selects the two items that [325](325-prefix-signs-and-dictionary.md) left out of 263's set E. Finite text: [263's text](../content/263-market-signs-text.md), set E, items E5 and E6, used unchanged except where this spec names an adaptation.

**Authority.** The owner lifted the play-first moratorium on 2026-12-12 ("Lift the moratorium", recorded against fleet card LG-10; see the [roadmap](../roadmap.md#moratorium)). AGENTS.md's paragraph on the play-first plan is about which cards go first, not about the moratorium, so this change leaves it as it is.

## 1. Problem and teaching job

The Stall Dictionary's E2 orders four f words by the second letter. Nothing yet asks the explorer to keep going when the first three letters match. E5 does that with three words that share `wor`: world, word, work. E6 closes the dictionary work with a spoken checking plan: the explorer tells a grown-up how they would check a spelling they are unsure of. This is the same written-spelling and reference work as 325. It does not isolate, synthesize or assess sounds, and adds no audio, Hear button, speech request, microphone, typed prose, remote model, telemetry, score, timer, lock or mastery label. Nothing here touches brief 55, 250 or the LG-16 audio gate.

Story: unchanged from 325 (the market-fair revisit in spec 120's Act II chapter 1). 263 places the Keeper's Desk dictionary work in Act III chapter 1 and calls fourth-letter order a "new application". This slice keeps 325's placement because it adds two items to 325's existing bench, not a Keeper's Desk visit; any Act III adapter stays a separate commission. No new story text, chapter, counter or Keeper page.

## 2. Scope and material

Commission exactly:

- **E5** as an `order` job in the Market Signs practice shelf, after E4. 263's text, unchanged:
  - Prompt: "Put these in ABC order: world, word, work." Parts in that initial order.
  - Key: word, work, world.
  - `different.general`: "The first three letters match. Look at the fourth." (263 code `stopped-too-soon`; codes are not stored, as for E2.)
  - Hint: "Look at the fourth letters: l, d, k."
  - Explanation: "d, k, l: word, work, world."
  - Adaptations: title **Fourth letters**; the optional example compares stay, star and stag at their first differing letter, showing how to use the same method without supplying the target order; teach card 17 (ABC order), as for E2; no steps; the context label is "A true thing about language", as for B5 and E2. 263 marks E5 "Keeper's Desk"; levels are not displayed in 325's shelf and are not added here.
  - No dictionary page beside E5. All three words are on page 4 (`wall to world`), consecutively and in answer order, so showing the page would show the answer. As for E2, only the ABC strip and the word cards are beside the job.
- **E6** as a folded panel titled **Tell a grown-up**, on the Stall Dictionary bench only. Inside it: 263's prompt ("Tell a grown-up how you would check a spelling you're not sure of."), then a visible **For grown-ups** heading, then 263's grown-up guide unchanged. It is not a job: it has no Check, Keep, choice, record, help flag, button, input or select, is never graded, and stores nothing. Opening or closing it is local view state, like 325's other folded panels.
- New child-facing strings, exactly: the add button **Add a new job**; its note "This notebook started before this job was written. Adding it changes none of your work. New job:" followed by the job title(s) and a full stop; the status after the add, "Added to the shelf. Your earlier work is unchanged."
- Nothing else: no new dictionary pages, entries or cards, no other 263, 268 or 250 items, no Spanish scene.

## 3. Saved collections and the explicit add

325 freezes the whole initial collection into `signs.source` on the first explicit selection, and says a later content collection arrives by "a future explicit choice, not an automatic upgrade". This spec follows that:

- **New notebooks.** `marketSignsCollection()` lists eleven jobs, B1 to B6 then E1 to E5. The first ten job sources are byte-identical to 325's. A notebook created after this change freezes all eleven, as today.
- **Existing notebooks.** Nothing changes on load, render, route entry, Next or import. Only jobs written after 325's first collection are ever offered; the code keeps that list explicitly (today, E5 alone). A notebook that lacks one of 325's original ten jobs keeps lacking it (325's Earlier jobs behavior is unchanged).
  - **Readable** means: the root passes 325's root gate, `source.jobs` is an array of at most 64 entries, and `records` is absent or an object with fewer than 64 keys (so the added job could still be opened).
  - **Missing** means no entry in `signs.source.jobs` (readable or not) and no key in `signs.records` has that id. An unreadable job or record that shares the id is never replaced.
  - When the collection is readable, a later job is missing, and appending it keeps `jobs` at 64 or fewer, the practice chooser shows the add button and note under the prefix job shelf. Otherwise there is no button.
  - Tapping it appends today's source for each missing later job, in catalog order, to the end of `signs.source.jobs`, through the existing `mutate` path: the actual Notes preflight runs before commit, and a refusal leaves the notebook unchanged with the existing recovery message. Focus goes to the status line, which shows the after-add string.
  - A direct call refuses with `unavailable` when `jobs` or `records` is not a readable container, and with `full` when the jobs or records cap would be reached; it is a no-op (`changed:false`) when nothing is missing or `signs` is absent (no root is created). An unsupported root refuses and is untouched.
  - It changes no other job, record, draft, view, practice group, pointer or section, and does not open the new job.
- E6 has no saved source, so existing notebooks see the panel without any add. Its text is today's copy, like the grown-up notes and glossary, and it is never part of `marketSignsCollection()`.

E5 records use the existing job record shape unchanged (`work:{order:[...]}`, checks, first and latest keeps). No new root, field, version or validator rule.

## 4. Interface

- E5 reuses E2's ordering controls (Move earlier / Move later, card identity preserved, usable focus at both ends) and the ABC strip every order job shows. The fourth letters are not highlighted for the explorer: the hint names them.
- Next job follows the retained collection's order, so after E4 a new notebook goes to E5, and Next after E5 continues exactly as Next after the last prefix job did before (into whichever ending, pattern or crate groups exist, else back to B1). An existing notebook without E5 keeps today's order until the explicit add.
- The E6 panel uses the existing `panel()` fold helper, placed directly after the dictionary book, inside the bench, and it still shows when the retained book is paused. It is closed by default. It works at 320×600, 820×1000 and 1024×768 with no horizontal overflow.

## 5. Files

`dist/market-signs-content.mjs` (E5 job, five strings), `dist/market-signs-core.mjs` (`missingJobs` in the view, `addMarketJobs`), `dist/market-signs-ui.mjs` (E5 label, add button, E6 panel, binding), `scripts/check-child-copy.mjs` (the E6 guide registered as an adult block), `test/market-signs-checks.mjs`, `test/market-signs-browser.py`, and docs (`roadmap.md` moratorium record, `literacy-next-steps.md`).

## 6. Sources, prerequisites and revisits

On 2026-12-13 we refreshed [Jane’s lesson format](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md) and [Marble’s topics](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/topics.json). Jane’s optional hint and worked example informed the separate letter clue and a demonstration on a different trio. Marble’s spelling check involves locating a word and comparing its spelling. E5 isolates the ordering step. A person can observe an actual lookup following E6. No upstream text, code, grading, access gates or learner records are incorporated.

Marble candidates, unchanged from 325: Dictionary spelling checks `mt_6W5zzDIGZH`; strand E1-IV (checking and revision). No coverage or attainment claim. Hard-prerequisite crosswalk: Knowing all letters `mt_frDIaXzWbx` → Dictionary, as in 325 (ABC strip supplied; all-letter knowledge not assessed). Rechecked against the pinned `curriculum/marble/dependencies.json`. The other incoming prerequisite, `mt_ZhUuT__i2H` (reference features), is soft.

Spec 49 encounter: card 17 teaches; E2 (second letter) contrasts with E5 (fourth letter); E5 is supported practice on this bench (263 calls it a new application; on 325's bench it follows E2 directly); E6 is the new use, spoken to a person and followed by a real dictionary check off screen; return is the existing bench and 325's off-screen invitation.

### Later use in Willowbank (proposal only)

Dot needs two stall signs filed under the same three letters. Let the child slide the cards into order. If asked, Dot models the first difference on another pair without moving the child’s cards. Reuse the idea later to arrange labels for the Loft programme, then show that order after sleeping and reloading offline. Keep the conversation optional and local. No recording, notebook transfer, phonics claim or automatic chapter credit. A later world spec must define that encounter before implementation.

## 7. Acceptance and review

Pure checks (`test/market-signs-checks.mjs`):

- The catalog lists B1 to B6, E1 to E5; E5 is readable, an `order` job, with the text above exactly; its page shows the language label, the ABC strip and no book.
- All 6 E5 permutations: only word, work, world fits; every other is `different`.
- New notebook: Next after E4 opens E5. Existing wrap tests now start from E5, the last prefix job.
- Explicit add: an eleven-job notebook offers nothing and the add is a no-op; a ten-job notebook gains exactly today's E5 at the end with every other byte of `signs` unchanged; a second add is a no-op; render, Notes, Next and import never add, and an imported ten-job notebook is still offered the add; a job or record named E5 (unreadable, or readable with other words) blocks the offer and stays exact; 64 jobs and 64 records refuse with `full`; unreadable containers refuse with `unavailable`; an unsupported root and an absent root are untouched; refused and throwing preflights leave the notebook unchanged; the practice group, view and every pointer survive the add; an added notebook exports and imports exact.
- The maximum authored fixture grows to eleven jobs with twelve checks each and still imports through the actual Notes format.
- E6: neither E6 string is in `marketSignsCollection()`; the dictionary page has the panel with both texts under a For grown-ups heading and no action, input or select; rendering writes nothing and leaves Notes unchanged; the panel shows when the book is paused and not on other benches.

Browser (`test/market-signs-browser.py`): all eleven jobs reachable; E5 ordered by Move controls to fit, with its label and ABC strip; Next from E4 reaches E5, then wraps; the E6 panel opens and closes with no write; a seeded ten-job notebook shows the add button, adds E5, keeps every other byte, persists across reload and loses the button.

Run the market-signs suites, `node scripts/check-child-copy.mjs`, the full source runner (`node scripts/run-checks.mjs`) and the touched browser suite on the final tree, serially. A Codex build review follows, per the repo's cross-vendor rule.
