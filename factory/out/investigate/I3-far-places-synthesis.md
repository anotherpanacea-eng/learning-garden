# I3 · Far places, honestly (draft synthesis)

**Status:** Draft synthesis of two independent Tier A-deep blind passes off `origin/main` (`a37581d5`, 2026-12-13): [Neon's pass](I3-far-places-neon.md) (`f2a4ebde`) and [Claude Opus 5.5's pass](https://github.com/anotherpanacea-eng/learning-garden/blob/f21cebeb1ffbff0fe59996f50f303d01d02d9a58/factory/out/investigate/I3-far-places-claude.md) (`f21cebeb`). Both original memos stand untouched. **All open owner questions (§5) remain open for discussion with Astra and Joshua — nothing here is pre-decided, built, or claimed as taught.**

Docs only: changes no runtime code, saved state, existing specs, or deployments. Pinned Marble files at `96a7933` (`topics.json`, `dependencies.json`), upstream `teaching-research.json` at `d0e6832` (paraphrased only, CC BY-SA 4.0), Jane `LESSONS.md` at `c29aa5a` (studied only; no bosses, medals, points, streaks, timers, or locks adopted).

---

## 1. Where both passes converged (high-confidence core)

Running blind against [Spec 667 §6](../../../docs/specs/667-task-factory.md), [Spec 666 §4](../../../docs/specs/666-learning-in-the-world.md), [Spec 120 §11](../../../docs/specs/120-keeper-of-the-ways.md), and the landed [I1 synthesis](I1-five-strands-synthesis.md), both models independently reached the same structural core:

1. **The hard provenance membrane:** Willowbank, its cast, Vadoalto, Les Saules, and the sky whale stay explicitly fictional. The whale asks questions and never flies the child to real communities or eras. Real places and historical worlds arrive only through labelled artefacts (postcards, parcels, maps, museum objects, and traveling books) carrying explicit provenance lines. Nobody in the cast belongs to a real living people, and no slice invents first-person dialogue or diaries for real people.
2. **A Spec 49 §8 exception for Medieval Worlds Beyond Europe (`mt_eosO26KE-Z`):** Both passes flagged that pin `96a7933` gates `mt_eosO26KE-Z` behind `mt_Zy-CKUkq34` (*The Crusades*) → `mt_LuwHnQItF_` (*The Medieval Church*) → `mt_PThM5P7Umd` (*Village Life*), forcing non-European medieval history to wait on European religious wars. Claude additionally noted that Marble's own Crusades research points to Iberian and Sicilian translation centres — not battlefield encounters — as the primary bridge for Arabic scholarship into Latin Europe. Both recommend preserving the pinned edge transparently in audits and requesting a [Spec 49 §8](../../../docs/specs/49-six-act-curriculum.md) documented exception (kept open in §5).
3. **Extending Spec 117's multi-model panel — with hard honesty limits:** Both adapt [`docs/specs/117-spanish-river-market.md`](../../../docs/specs/117-spanish-river-market.md) and [`docs/reviews/117-spanish-panel/resolution.md`](../../../docs/reviews/117-spanish-panel/resolution.md) (3+ independent frontier providers, bound to text blob SHAs, recorded in `docs/reviews/`), add a **single-reviewer non-outvote rule** for factual/representation flags, require a human/Tier-A pass to open cited sources and confirm image rights, and state plainly that **three models are not three communities**.

---

## 2. Combined design rules (12 rules for S4 and H2)

Each rule below merges the sharpest concrete clauses from both blind passes without inventing new mechanics.

### 2.1 S4 far places and living communities

| # | Rule | Provenance |
| --- | --- | --- |
| **S4-1** | **The valley never travels; the world arrives labelled.** Every card, map, and model carries an explicit provenance pill (*A story from Willowbank*, *A true thing about the world*, *A true thing about people today*, *A true thing from history*, *A made-up model*, *A simplified map, not to scale*) plus a source line naming maker and date. | Both passes; Spec 120 §11; `pack-138`, `pack-152` |
| **S4-2** | **No cast member belongs to or voices a real living people.** Living peoples appear only in attributed, sourced non-fiction text; never invent first-person letters, diaries, or valley characters standing in for real communities. | Both passes; `pack-153` audit |
| **S4-3** | **Present tense, authentic endonyms, modern life beside tradition.** Name each people in their own current terms (Inuit / Inuk, Sámi / Sápmi, Yanomami, Baka; never pejorative exonyms). Show contemporary towns, schools, languages, and self-led organizations alongside tested ecological knowledge; avoid flattening generalizations ("all Sámi herd reindeer", "everyone lives in snow houses"). | Both passes; `mt_rqalOvjkj3`, `mt_2zJ1NrGgYm` research (paraphrased) |
| **S4-4** | **Knowledge, not magic — and people are not an adaptation.** Because Willowbank has spells and seven magic schools, Indigenous knowledge is **never** framed as a spell, magic school, potion ingredient, or mystery. Pair human tools with animal adaptations only to show the difference: people invent, choose, and share tools; animals inherit body features over generations. | Claude pass (unique catch) + Neon pass |
| **S4-5** | **No costumes, sacred props, or colonial roleplay.** Traditional clothing, patterns, drums, joik, or ceremonies never become hats for the whale or Pip, dress-up games, or "pack your explorer kit" roleplay. Explorer stories name whose knowledge explorers relied on (e.g., Amundsen and the Netsilik Inuit) and never call inhabited places "discovered". *(Photo-only vs. tool/landscape art rule stays open in §5.)* | Both passes; `pack-153` audit; [Spec 662](../../../docs/specs/662-the-whales-hat.md) |
| **S4-6** | **Willowbank anchors, calm agency, and scope-not-copy discipline.** Anchor food, daylight, and habitat prompts in Willowbank (Ember's café table, Bramble's orchard, Willowbank's June day) — never ask about a child's home, diet, bedtime, or location. Frame conservation calmly with communities as actors, never doom or rescue. Treat Marble's pinned topic descriptions as scope lists, not copy (e.g., `mt_rqalOvjkj3`'s description leans on the snow-house cliché its own research warns against). | Neon pass (Willowbank anchors) + Claude pass (scope-not-copy catch) |

### 2.2 H2 historical worlds (beyond Europe included)

| # | Rule | Provenance |
| --- | --- | --- |
| **H2-1** | **History stays in history; contemporaries on a shared timeline.** The cast reads, asks, and compares, never enters a historical scene. Place every society on a shared timeline alongside other regions (e.g., 800s Abbasid Baghdad, 960–1279 Song China, 1300s Mali/Timbuktu, 1377 Korea *Jikji*, 1450s Mainz) — never primitive-to-advanced stages. | Both passes; Spec 120 §11; `mt_eosO26KE-Z` research |
| **H2-2** | **Orient the map first; preserve scholarly uncertainty and strip superlatives.** Locate Egypt in northeast Africa and show river flow direction before sites. State unknowns plainly ("early 1300s", Punt's exact location unknown, debate over *Bayt al-Ḥikma*'s building form) and reject folklore superlatives ("richest person ever", "first university", "Gutenberg invented printing"). | Both passes; `pack-134`, `pack-138`, `pack-156` |
| **H2-3** | **Attribute beliefs and show two sides; respect living religions and keep violence off the page.** Use attributive voice ("People in Egypt believed…", "The king's wall claims…") for ancient beliefs and living religions alike. Living-religion rituals are never staged as play, sacred texts are never props, and the Prophet Muhammad is never depicted. Wars, conquests, and treaties show at least two attributed accounts without ranking peoples or religions; combat imagery and casualty counts stay out; sensitive notes stay brief and optional (`Keeper's note`). | Claude pass (living-religion & two-sides rules) + Neon pass (`pack-138`/`pack-153` gentle framing) |
| **H2-4** | **Source before claim; object stewardship and zero colour-coding of people.** Show *who made it, when, for whom, how they knew, and where the object is kept today* before asking what it proves. No images of human remains or mummified bodies (never toys or jokes; respectful wording only). Never use skin colour to sort sides; royal captive imagery appears only as a labelled royal claim, never decoration. | Both passes; `pack-134`, `pack-229`; H2-V |
| **H2-5** | **Beyond-Europe on its own footing + explicit beyond-pin extension path.** Do not force non-pinned societies (Indus Valley, Mesopotamia, Benin, Maya/Inca, Al-Andalus, Edo Japan, Pacific wayfinding) under mismatched Marble IDs. Keep the Crusades exception and beyond-pin H2-VI extension pathway explicit for owner decision (§5). | Both passes; [six-act-strands](../../../docs/six-act-strands.md) H2-VI |
| **H2-6** | **Jane's history rotation adapted softly (no locks).** Offer at most two consecutive H2 visits on one world before rotating world or question, matching the map to the region and interleaving non-European worlds. Map Jane's "Your Place" thread onto the real Pyrenees/Spain/France archive packs of [Spec 120 §9](../../../docs/specs/120-keeper-of-the-ways.md) (Valencia 1957, Toulouse/Garonne flood marks, Paris 1910), never fictional Willowbank. Never lock earlier drawers. *(Whether Greece & Rome count as 1 region or 2 separate worlds remains open in §5.)* | Both passes; Jane `LESSONS.md` (`c29aa5a`) |

---

## 3. Combined source-review method (`docs/reviews/<slice>-source-panel/`)

This merges Neon's four-lens + automated pre-lint protocol with Claude's community-source floor and source-backed finding discipline onto Spec 117's existing directory layout.

1. **Claim table & source floor (slice author, in `docs/source-audits/<slice>.md`):** Every factual claim, date, quantity, place name, translated term, and real image links to a primary, museum, or scholarly source (Wikipedia/commercial summaries may point the way but never stand alone). **For living communities, require at least one source published by the community itself** (own organization, parliament, or cultural body). Keep unfamiliar-language words few, copied verbatim from the cited source, with plain English beside each and full scholarly diacritics (`al-Khwārizmī`, `Ibn Baṭṭūṭa`, `al-ʿUmarī`) in the glossary/grown-up notes.
2. **Automated pre-panel lint:** Deterministic scratch check before model runs: arithmetic and date spans, pinned Marble IDs, `dependencies.json` crosswalk closure, prompt ≤15 words / feedback ≤20 words, balanced option positions/lengths, zero age/grade/personal-identifier hits, and zero ≥8-word overlap with `teaching-research.json`.
3. **Independent three-provider panel (`prompt.md`, `claude.md`, `openai.md`, `google.md`):** Three current frontier providers review the frozen text blob SHA + claim table + §2 checklist blind across four lenses: *(1) factual/chronological/numerical integrity*, *(2) provenance & CC BY-SA hygiene*, *(3) cultural/beyond-Europe/Indigenous representation*, *(4) child-copy & pedagogical alignment*. Every finding lists location, lens/kind, severity (`hard-block` vs. `advisory`), exact fix or drop, confidence, **and the cited source behind the finding** ("from memory" starts a source lookup, never a blind edit).
4. **Resolution rules (`resolution.md`, bound to resolved SHA):**
   - Consensus fixes apply directly.
   - Factual disputes settle by primary/museum source; if scholarship is genuinely uncertain, adopt the more modest hedged wording or drop the claim.
   - **Single-reviewer representation veto:** Any `hard-block` or representation flag from **even one provider** must be resolved by editing or dropping the line — never outvoted by the other two — unless a cited primary source refutes it AND an explicit owner note records the reason.
   - Any later edit to a checked claim, date, map label, or cultural line re-triggers a targeted re-panel pass (as in Spec 117's second pass).
5. **Two mandatory human gates models cannot clear alone:**
   - **Live URL & rights verification:** A human or web-enabled Tier-A pass opens every source a reviewer cites and verifies public-domain/CC0/consent rights before art commits.
   - **Community / specialist review limit:** Three frontier models share training biases and are **not** three communities; public community material is not endorsement. Whether living-peoples cards ship locally after the model panel or hold until a community-connected reader signs off stays open for Astra and Joshua (§5).

---

## 4. Combined four-encounter sequence (zero overlap waste)

Neon and Claude overlapped on two themes (Polar living peoples; Medieval Worlds Beyond Europe) and each contributed one distinct third encounter (Claude: **Egypt & neighbours — Two sides, one treaty**; Neon: **Rainforest ecological knowledge & everyday foods**). Together they form a clean **four-encounter sequence** covering all four hard honesty threads, ordered by build friction:

| Order | Encounter (merged title) | Act & stop | Source pass(es) | Primary pinned IDs | Packs folded | Hard prereq status |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | **Two sides, one treaty** (Egypt, Nubia, Punt & Kadesh) | Act IV · `paris` | Claude `I3-E2` | `mt_C3eNLQJlgt`, `mt_NnlnxCx1DO` | `pack-165`, `pack-156`, `pack-134`, `pack-133` | **Closed** via I1 `H2-E1`–`H2-E2` (0 exceptions; reuses built glass & drawer) |
| **2** | **Books over the mountains / Three cities that kept the record** (Baghdad, Mali/Timbuktu & Song China) | Act III · `vadoalto` → `paris` (or Act IV–VI if §8 declined) | Claude `I3-E3` + Neon `I3-3` | `mt_eosO26KE-Z` + H1 sourcing (`mt_VXcua6-txq`, `mt_9REmUc8r4D`, `mt_2GDBmKCJxs`, `mt_TTzJTF-OkG`, `mt_wWlZoLQBR6`) | `pack-138`, `pack-133` | H1 chain **closed**; `mt_eosO26KE-Z → mt_Zy-CKUkq34` (*Crusades*) awaits **owner decision on §8 exception** |
| **3** | **Who lives at the top of the world?** (Arctic homelands vs. Antarctic visitors) | Act III · `ferry` → `cafe` | Claude `I3-E1` + Neon `I3-1` | `mt_z9jn9HogfE`, `mt_rqalOvjkj3` (recapping `mt_4uPnLieBPN`, `mt_aO018DkCun`) | `pack-153`, `pack-227` | **Closed** via I1 `S4-E1`, `S4-E3` (needs globe prop + living-peoples review decision) |
| **4** | **The seed box from the warm belt** (Rainforest foods & Yanomami/Baka ecological knowledge) | Act III · `farm`/`cafe` → `ferry` | Neon `I3-2` | `mt_s08-QxASd2`, `mt_2zJ1NrGgYm`, `mt_m43jiOAOCt` (recapping `mt_FZ_ixwU1p1`, `mt_0u3QNroZ34`) | `pack-152`, `pack-229` | **Closed** via I1 `S4-E1`, `S4-E2` (needs globe prop + living-peoples review decision) |

**How the two overlapping encounters combine cleanly:**
- **Books over the mountains + Keepers of Books (#2):** Use Claude's Act III `vadoalto` reed-post hook (Nuria's Spanish-side translation page carrying Arabic learning over the Pyrenees — matching Marble's own Crusades research!) as the entry beat, paired with Neon's `paris` follow-up (Lucie's magnifying glass over al-Umari, Ibn Battuta, and the Catalan Atlas + Shen Kuo's explicitly labelled made-up copying slider and `mill` algorithm/place-value link).
- **Who lives at the top of the world? (#3):** Use Claude's story hook (Bramble's grandmother's book claiming nobody lives at either pole + present-day Nunavut and Sápmi photo cards) paired with Neon's structural cross-sections and tool-to-problem cards (*qajaq*, *qamutik*, *inuksuk*, herding as one livelihood among many) with a revisit at `cafe` Library stone shelf (`mt_itldWmVItr`).

Full Five-Test blocks and line-by-line crosswalks stay verbatim in [Neon's pass](I3-far-places-neon.md) and [Claude's pass](https://github.com/anotherpanacea-eng/learning-garden/blob/f21cebeb1ffbff0fe59996f50f303d01d02d9a58/factory/out/investigate/I3-far-places-claude.md) for slice specs to draw from once §5 is decided.

---

## 5. Open questions for Astra and Joshua (unresolved by design)

1. **Living-community review gate (I3 #3 & #4):** After the 3-provider source panel + community-published source floor, hold Inuit/Sámi and Yanomami/Baka homeland cards at `household-draft-only` until a community-connected or specialist reader signs off before broad release (Neon's default), or accept the model panel with a stated residual risk as Spec 117 did for beginner Spanish?
2. **Spec 49 §8 exception for `mt_eosO26KE-Z` (I3 #2):** Approve breaking the pinned `mt_eosO26KE-Z → mt_Zy-CKUkq34` (*The Crusades*) edge so Baghdad, Mali, and Song China enter in **Act III at `vadoalto`** (Claude) / **Act IV at `paris`** (Neon), leaving multi-side Crusades accounts as optional Act VI depth? Or keep the pinned chain in Act VI?
3. **Greece & Rome in history rotation:** Treat Greece and Rome as **separate worlds in separate acts** (Neon, aligning with [I1 synthesis](I1-five-strands-synthesis.md)), or count Greece and Rome as **one Mediterranean region** under a 2-visit cap (Claude, matching Jane's example)?
4. **Beyond-pin H2-VI historical worlds:** Open an explicit H2 extension pathway now (no invented Marble IDs; e.g., Al-Andalus/Pyrenees scholarship, Indus Valley/Mesopotamia, or Andes), or wait for a Marble `REPIN` first?
5. **Imagery for real places and living peoples:** Restrict real living peoples, sacred sites, and museum artefacts strictly to credited real photographs/open-access museum images framed inside fictional postcards/pages (Claude — avoiding drawn portraits as higher caricature risk), or default to landscape/plant/tool art with no portraits of living people until consent is verified (Neon)?
6. **Three vs. four first encounters:** Adopt all four combined encounters (putting Claude's Egypt treaty #1 first as lowest build friction, keeping Neon's Rainforest/Yanomami #4 alongside Polar #3), or pick a narrower subset of three?
