# I4 · Recurring toys as carriers (draft synthesis)

**Status:** Draft synthesis of two independent Tier A-deep blind passes off `origin/main` (`a37581d5`, 2026-12-13): [Neon's pass](I4-recurring-carriers-neon.md) (`f2a4ebde`) and [Claude Opus 5.5's pass](https://github.com/anotherpanacea-eng/learning-garden/blob/f21cebeb1ffbff0fe59996f50f303d01d02d9a58/factory/out/investigate/I4-recurring-carriers-claude.md) (`f21cebeb`). Both original memos stand untouched. **All open owner questions (§5) remain open for discussion with Astra and Joshua — nothing here is pre-decided, built, or claimed as taught.**

**Missing input noted by both passes:** [Spec 667 §6](../../../docs/specs/667-task-factory.md) expects I4 to read `TOPIC-TRIAGE` outputs, which do not yet exist on `main` at `a37581d5`. Both passes independently grounded their maps in [`factory/packs.json`](../../../factory/packs.json) (119 packs + 11 kinds = 130 rows), [`curriculum/six-act-topic-plan.csv`](../../../curriculum/six-act-topic-plan.csv) (1,590 topics, 26 strands), [`curriculum/topic-coverage.csv`](../../../curriculum/topic-coverage.csv) (109 mapped), `dist/world/` code, and aggregate counts from the owner's external audit ledgers (kept outside the repo). Routing a pack to a carrier is a planning hypothesis, not a teaching claim; future `TOPIC-TRIAGE` should test it topic by topic rather than blindly inherit it.

---

## 1. Verified quantitative baseline and codebase correction

Both passes independently reproduced the exact same structural figures at `a37581d5` (Marble pin `96a7933`):

- **1,590** pinned topics across **26 strands / 54 domains**; **109** mapped in `topic-coverage.csv`.
- **1,307** distinct pinned topics referenced across the **130** rows of `factory/packs.json` (1,292 in 119 packs; 65 in 11 kinds).
- **283** pinned topics appear in **zero** packs or kinds — and **159 of those 283 (56%)** sit in just four strands: **L3** (88/88), **L1** (37/37), **C1** (19/21), and **L2** (15/18).
- **Verified codebase correction (Claude catch, confirmed in [`dist/world/cauldron.mjs`](../../../dist/world/cauldron.mjs#L631)):** Bobbin's clockwork window (`attachClockwork`) is mounted in the walkable **`farm`** yard on `main`, not at `cafe`. Both I1's C1 place lines and Neon's I4 table should update that stop to `farm` once confirmed (§5).

---

## 2. How Neon's 7 carriers and Claude's 8 carriers align

Remarkably, both blind passes converged on the **exact same six built-toy foundations** already running in `dist/world/`. Every difference between the two maps comes down to **how to bundle the remaining two unbuilt/planned surfaces** (Post/Globe and Act IV Meeting/Gazette) and **whether systematic literacy/fluency/body packs belong in a world Sign Shop or behind the Library door**.

| Unified slot | Built status on `main` | Stops (`valley.json`) | Neon pass (7 carriers) | Claude pass (8 carriers) | Core tactile verbs & primary strands |
| --- | --- | --- | --- | --- | --- |
| **1. Counter, Cauldron & Market Till** | **Built** (`cauldron.mjs`, `counter.mjs`, `orchard.mjs`, `birthday.mjs`, `supper-scene.mjs`) | `farm`, `cafe`, `vadoalto` / `ribbon` | **C1** Counter/Cauldron/Till | **C1** Jug, scoop and coin | Scoop, pour, partition, scale, mix/heat, pay & make change → **M1, M2, M3, S5, L1** |
| **2. Mill Workbench, Cart & Flood Post** | **Built** (`mill.mjs`, `mill-core.mjs`, `reed.mjs`) | `mill`, `marsh` | **C2** Mill Workbench, Flood Post & Sky Lamp | **C2** Mill workbench and cart | Measure, saw, fit, build/test ramps, circuits, levers, bank & rock models → **M5, S6, S7, S1** |
| **3. Lucie's Bookstall, Brass Glass & Archive Drawer** | **Built** (`bookstall.mjs`, `glass.mjs`, `archive-core.mjs`) | `paris`, `cafe` | **C6** Bookstall, Glass & Archive | **C3** Brass glass and archive drawer | Inspect photos/objects, stamp provenance, file, compare two accounts, read at 3 lengths → **H1, H2, E3** (+ fossil/object close looks in **S8**) |
| **4. Field Records: Garden Book, Beds & Reed/Heron Logs** | **Built** (`garden-book.mjs`, `garden-scene.mjs`, `marsh-scene.mjs`, `reed.mjs`, `herons.mjs`) | `farm`, `woods`, `marsh`, `vadoalto` | **C3** Field Notebook, Garden Beds & Globe Wall *(local half)* | **C7** Records: garden book and reed post | Observe, slide markers, tally (true zero vs. blank), classify keys, food webs, local seasonal/weather logs → **S2, S3, M6, S1, S7** (+ negative numbers on flood post) |
| **5. Clockwork Window, Bell Boat & Ribbon Gate** | **Built** (`clockwork.mjs`, `bell-boat.mjs`, `ribbon-scene.mjs`, `borrowed-sorter-core.mjs`) | **`farm`** *(corrected)*, `ribbon`, `ferry` | **C4** Clockwork Window, Bell Boat & Ribbon Gate | **C6** Card row and ribbon gate | Lay step/rule cards, wind & trace, debug mistakes, feature-sort tallies, ribbon patterns & formulas → **C1, M4, M7** (+ **L2** debugging, Programming ext.) |
| **6. Story Loft & Wick's Shadow Lamp** | **Built** (`loft.mjs`, `shadow.mjs`, `moth.mjs`, `wick.mjs`) | `cafe` · Loft, `farm` · yard, `woods` | **C7** Story Loft *(+ lamp in C2)* | **C5** Stage and lamp | Order picture/cue cards, rehearse & perform aloud, move lamp/light to test shadows, seasons & waves → **E5, L2, S6** (light/sound), **S8** (sky/space) |
| **7. Post, Parcels & Globe Wall** | **Partly built** (`bell-boat.mjs`, `reed.mjs`, `post-scene.mjs`, `quay.mjs`; **globe prop not built**) | `ferry`, `vadoalto`, `saules` | Split across **C3** (globe) & **C5** (Sign Shop/Post) | **C4** Post, parcels and the globe | Pin far places & biomes to globe, trace routes, address & pack parcels, cross-river correspondence → **S4** (70/77 topics!), **E4**, **M5** maps, **French/Spanish** notes |
| **8a / 8b. The Two Architectural Forks (Open for Astra & Joshua)** | **Unbuilt** | `cafe` · square | **Fork A (Neon C5):** Keep **Sign Shop** in world for E1/E2/E4 (`119/119` packs routed). **Fork B (Neon C7):** Fold Act IV Meeting into Loft/Sketchbook (**7 total**). | **Fork A (Claude §3):** **Drop Sign Shop**; keep 17 systematic E1/E2/M1/S2 packs in the **Library** (`113/130` rows / `1,170` topics in world). **Fork B (Claude C8):** Separate **Meeting Table & Gazette** as **8th carrier** for Act IV (`L3`, `E5`, `H2-IV`). | See §4 and §5 below — deliberately left unresolved for owner + Astra review. |

**Key structural takeaway from Claude's Option D check:** What costs engineering and art maintenance is **built interactive bases**, not carrier umbrella labels. Because **six bases already play on `main`**, both Neon's 7-carrier map and Claude's 8-carrier map require **zero new screens for Act II**, **one new prop** (`ferry` globe wall) to unlock S4's 70+ topics in Act III, and **one Act IV situation** (meeting table / Gazette) when Act IV is specified.

---

## 3. Consolidated "Gaps no carrier covers" (two layers)

Combining both passes reveals **two distinct layers of gaps** — one where both models agree 100%, and one genuine policy choice for Astra and Joshua:

### Layer A · Hard off-screen / non-toy boundaries (100% consensus across both passes)
No recurring world toy should pretend to teach or score these:
1. **Physical handwriting & paper transcription (`E1`, 5 topics):** Adult-observed paper work via `kind-128` (*Out and About*); never a story gate.
2. **Live human conversation, debate & community performance (`E5`, 21 topics & spoken *say-why*):** World Loft/Meeting can cue and rehearse, never record or grade speech; real audience at home (`pack-276`, Spec 666 §3).
3. **Personal emotional, social & health reflection (`L3`, 88 un-specced topics & `S2` personal health):** Fictional town dilemmas stay in story scenes; never infer empathy, personality, or personal health from taps (`L3-VI`, `S2-VI`).
4. **Real physical fieldwork, microscopy, wet chemistry & hazard safety (`S1`, `S2`, `S5-VI`, `S7-VI`, `kind-128`):** Model outputs never substitute for field evidence, physical microscopes, lab apparatus, or flood-safety advice.
5. **Sustained whole-book reading & long-form composition (`E3-V/VI`, `E4-V/VI`):** Real books, paper/keyboard drafts, and human response (exceeds the world's 2-minute play budget).
6. **Beyond-pin extensions (`H2-VI` non-European worlds, `C1` full programming, fluent `French`/`Spanish` destinations `kind-117`, `Music` `kind-115`, `Visual Art` `kind-125`, `Keyboarding`):** World toys can host a single different-use slice, not the full course.
7. **Specialist advanced math & physics stretches (`M1` infinity, `M4` quadratics, `M5` trigonometry, `S6-V` quantitative circuits, `S8` radiometric dating/orbital math):** Calm Keeper's Desk / Library specialist rooms.
8. **The 283 topics named by no pack (`L3` 88, `L1` 37, `C1` 19, `L2` 15, plus 124 across other strands):** Wait for `TOPIC-TRIAGE` before any carrier claims them (except `C1`/`L2` candidates already mapped in I1).

### Layer B · The Library-vs-World boundary choice (17 packs / 137 topics — open in §5)
Claude explicitly separated **17 systematic-instruction packs** (137 topics) out of the world carriers and kept them behind the **Library door**, whereas Neon routed them into world carriers (`C1`, `C3`, `C5`):
- **Systematic phonics & spelling (`E1`, 32 topics):** `pack-250`, `pack-252`, `pack-254`, `pack-263`, `pack-266`, `pack-268` → Claude keeps in **Word Workshop** (Spec 49 §8 priority), using world signs/post only as Test 4 *different uses*.
- **Explicit grammar & vocabulary (`E2`, 28 topics):** `pack-259`, `pack-262`, `pack-269` → Claude keeps lessons in Library, uses world letters/Gazette for application.
- **Number fluency practice (`M1`, 49 topics):** `pack-210`, `pack-212` (+ `M2-II` table practice) → Claude keeps untimed in Library so world toys don't turn into covert drills.
- **Human body systems (`S2`, 26 topics):** `pack-148`, `pack-174`, `pack-234` → Claude keeps in reviewed Library body rooms (leaving only the puppet frame `pack-159` on stage).

---

## 4. Converged build and consolidation sequence

Both passes agree on the exact same **zero-new-screen-first** build order:

1. **Prove the Act II milestone on built bases first (0 new screens):** Counter/Till (**#1**), Garden Book/Records (**#4**), and Story Loft (**#6**, I1's `L2-E1` playtest).
2. **Unlock the remaining built bases for homeless strands (0 new screens):** Lucie's Brass Glass & Archive Drawer (**#3** → `H2-E1`, `S8-E1`, I3 Egypt treaty), Clockwork Window & Ribbon Gate (**#5** at `farm` → `C1-E1`, `M4`, `M7`), and Mill Workbench (**#2** → S7 rock/fossil bridge for S8, plus M5/S6/S7).
3. **Add one new world prop (`ferry` globe wall) for Carrier #7:** Unlocks `S4` (70+ topics) alongside already-built Léon's boat and Nuria's parcel table before deciding whether a separate Post Office screen is ever needed.
4. **Defer Act IV Meeting Table / Gazette (#8) until Act IV is specified**, and fold `PACK-RECON` decisions directly into Spec 667's existing `world_home` field rather than creating a new registry.
5. **Author world-native packs for un-specced life/computing strands** (`C1`, `L1`, `L2`, and strictly non-scoring `L3` town dilemmas) only after `TOPIC-TRIAGE` runs on the 283 unnamed topics.

---

## 5. Open questions for Astra and Joshua (unresolved by design)

1. **Carrier count (6 built now vs. 7 vs. 8):** Adopt the **6 built bases** now and add **#7 (Globe/Post)** in Act III and **#8 (Meeting Table/Gazette)** in Act IV (Claude)? Or merge Meeting/Gazette into Loft/Sketchbook to stay at **7 carriers** (Neon)?
2. **Sign Shop & the 17 Library-kept packs (Layer B):** Drop the Sign Shop as a world carrier and keep systematic `E1` phonics (Word Workshop), `E2` grammar, `M1` fluency, and `S2` human-body packs behind the **Library door** — using world signs/post strictly as Test 4 *different uses* (Claude)? Or build the Sign Shop (`Spec 610`) as a world literacy carrier (Neon)?
3. **Dedicated Post Office screen:** Is a separate Post Office screen needed at all once Léon's bell boat (`ferry`/`saules`), Nuria's parcel table (`vadoalto`), and the `ferry` globe wall already carry letters and parcels?
4. **Carrier ceiling rule for `PACK-RECON`:** Require every future `PACK-RECON` output to map into the approved carrier set, `kind-128` (off-screen), or the Library door — requiring owner sign-off before adding any new world toy?
5. **`TOPIC-TRIAGE` priority:** Run `TOPIC-TRIAGE` first on the **283 unreferenced topics** (especially `L1`, `L2`, `L3`, `C1`) before triaging the 1,307 topics already covered by `factory/packs.json`?
6. **Two placement confirmations:**
   - Confirm **`farm`** as the stop for Bobbin's clockwork window (matching `dist/world/cauldron.mjs:631`), amending I1's `cafe` line.
   - Confirm splitting **`S8`** across built bases (sky/space on lamp/stage + fossils on glass/bank) rather than creating an extra observatory or dig toy.
   - Keep `kind-115` (Bell Studio / Rhythm) behind the Library door with only a sound/stage bridge in the world until I2 rules on all eleven kinds of play?
