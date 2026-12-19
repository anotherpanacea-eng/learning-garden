# 04 · Weather & Storms (`S7-weather-1` & `S7-weather-2`, 24 topics) — Film vs. Window Audit & Playable Proposal (Revised)

- **Target pin:** `learning-garden` `main` `9a0aa5de209cbc25a5e090ffe04ae2a4ea252db3` · Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`
- **Observed source files:** `dist/world/storm-film.mjs`, `dist/storm-intro.html`, `dist/world/welcome.mjs`, `dist/world/storm-window.mjs`, `dist/world/storm-song.mjs`, `dist/world/content/first-page.json`, `docs/specs/693-storm-film-pilot.md`, `dist/weather-tally-core.mjs` (Library `#weather`, separate from walking world)
- **Scope:** Local analysis & proposed `TOPIC-TRIAGE-s7-weather-1` + `TOPIC-TRIAGE-s7-weather-2` only. Revised after Codex Astra 6.3 independent review. No game edits, no artwork, no Fleet changes.

---

## 1. Observed Comparison: What the Player Sees in the Storm Film vs. Does at the Storm Window

| Dimension | Storm Film (`storm-film.mjs`, `welcome.mjs`, Spec 693) | Storm Window (`storm-window.mjs`, `storm-song.mjs`, `first-page.json`) | Gap / Opportunity |
| --- | --- | --- | --- |
| **Weather phenomena shown** | Ramping wind & gusts (`windAmt`, `gust`), intensifying rain (`rainAmt`), sunflower bending, barn shingle lifted by gust-tipped wing, leak onto Dot’s cap, floodwater implied, **three flash-to-thunder gaps (`0.6 s → 2.0 s → 3.0 s`)**, rain thinning, dawn warming | Rainy island floodwater background, Ember + 3 fleeing dragons (lilac, honey, blue), lantern glow | Film depicts 5 weather cues; storm window turns the scene into a calm musical call-and-response |
| **Player controls** | Play/Pause, Mute, Replay, Transcript, Skip (`welcome.mjs`, `storm-intro.html`) | 4 buttons (`singInRain` in `storm-song.mjs`): tap Low / Middle / High dragon to build a 1–5 note tune; tap Ember to hear it hummed back | **Zero weather observation, measurement, or prediction exists at the storm window today** |
| **Quantitative cue** | `FLASHES = [[18, 18.6], [21.5, 23.5], [25, 28]]` (`0.6 s`, `2.0 s`, `3.0 s`); film narration notes a longer wait means farther lightning (within the illustrated story storm) | None (musical pitches `293.66 / 369.99 / 493.88 Hz` only) | The film’s clearest quantitative pattern is currently passive viewing only |
| **Related world/Library hooks** | None linked | Old marsh (`valley.mjs`) records morning vs. later waterlines (`round.marsh`); Library `#weather` (`weather-tally-core.mjs`, Spec 281) logs daily weather categories outside the world | World already has the rainy window canvas (`storm-window.mjs`) and Old marsh (`marsh`) — neither connects to weather prediction yet |

---

## 2. Prioritized Single Playable Idea (Revised Scientific Inference — Paper / Spec Candidate Only)

### Core concept: **“Listen to the gap”** (optional strip at the storm window, keeping `singInRain` untouched)

1. **Why this single idea first:** It adapts the storm film’s flash-to-thunder wait cue into a separate practice **compare → predict → test** loop on the existing `storm-window.mjs` canvas (with a later non-storm sight-to-sound transfer on the existing `valley.mjs` scene) — zero new room, zero new save field, zero scoring, and zero edits to Ember’s rain song.
2. **Accurate scientific inference (per NWS lightning-thunder guidance):**
   - A **longer flash-to-thunder interval** tells us **that specific lightning flash occurred farther away** than a flash with a shorter interval (because light reaches us almost instantly while sound travels much more slowly).
   - **Important real-world limit:** Two successive flashes can occur in **different parts of a storm**, so two intervals alone **do not prove** the storm’s overall direction of travel or guarantee what the third interval will be!
3. **One testable prediction at the storm window (sound-off and reduced-motion safe; separate from film timings):**
   - **Separate practice examples:** Keep the storm film’s actual timings (`0.6 s → 2.0 s → 3.0 s` in `storm-film.mjs`) separate from these storm-window practice rounds, which use clean whole-beat examples (`1`, `3`, `5` beats; plus a `4 → 2` contrast).
   - **Observe (sound-off & reduced-motion safe):** A gentle sky-edge brighten (steady `"Flash"` badge in reduced motion; never a full-screen strobe) starts a visible 1-second beat counter (`1, 2, 3…`, shown as calm numbered steps without pulsing in reduced motion), and a visible ripple ring (steady ring in reduced motion) + `"Rumble!"` caption marks thunder so every beat can be counted with sound off.
   - **Step 1 — Compare two practice flashes:** Flash A gives `1` beat; Flash B gives `3` beats. Dot asks: **“Which flash was farther away?”** (`Flash A` / `Flash B` / `Same`, varying which flash is farther across rounds).
   - **Step 2a — “What’s your guess?” (prediction only; all choices handled):** Before Flash C, Dot asks: *“In these practice beats, Flash A was 1 beat and Flash B was 3 beats. What’s your guess for Flash C?”* Three short, evenly matched choices avoid telegraphing an answer by length or tone: **`Shorter than 3`**, **`About 3`**, or **`Longer than 3`**. Every choice gets a real response before testing:
     - `Shorter than 3` → *“You thought sooner. Let’s count.”*
     - `About 3` → *“You thought about the same wait. Let’s count.”*
     - `Longer than 3` → *“You thought a longer wait. Let’s count.”*
     Flash C then plays out all **5 beats** visibly (`1 · 2 · 3 · 4 · 5` → `"Rumble!"`) so the player can count and compare their prediction against `5` even with sound off and reduced motion on.
   - **Step 2b — “Can we be sure?” (separate uncertainty check):** After comparing, Dot asks separately: *“In a real storm, if two waits get longer, can we be sure the next flash will wait longer too?”* Two short, balanced buttons — **`Yes, always`** or **`No, not for sure`** (no explanatory hint in the button label). Choosing **`No, not for sure`** is affirmed because real lightning can strike in a different part of a storm; choosing **`Yes, always`** leads into a gentle contrast (`4` beats → `2` beats) showing that a shorter wait can follow next and means that flash was *closer*.
   - **Explicit model boundary (child-visible, no safety advice):** Counting beats compares only which flash was closer or farther — never `"1 second = 1 mile"` and never safety advice or when it is safe to go outside.
4. **One different use on a later visit (Test 4 transfer of the sight-to-sound gap — valley mallet & knock):**
   - On a later clear visit in the valley (`valley.mjs`), transfer the **same sight-before-sound gap** to a non-storm event: a visible mallet strike across the valley (steady `"Strike"` badge in reduced motion) starts the same visible 1-second beat counter until a captioned **`"Knock!"`** arrives (sound-off and reduced-motion safe).
   - Compare a near strike (`1` beat to `"Knock!"`) with a far strike across the valley (`4` beats to `"Knock!"`), letting the player judge which strike was farther away or predict and count another strike using the same sight-to-sound gap, with no storm or safety framing.
5. **Separate weather idea (distinct from the gap — controlled saucer evaporation at the farm):**
   - Keep shallow stone saucers as a **separate** `Rain & Puddles` (`mt_TlLE4cZgOr`) idea at the farm (`farm`, beside Dot’s garden beds), rather than a second use of the flash-to-rumble gap, because a child can solve the saucers without using any sight-to-sound gap.
   - Place **two identical non-porous shallow stone saucers of rainwater** side by side in the same spot (matching sun, breeze, and temperature while ruling out soil seepage and runoff), filled to the same starting mark, with **one variable changed**: **lid off vs. clear lid on** in the same conditions.
   - The player predicts whether the uncovered saucer’s mark will be **lower, higher, or the same** by teatime, then checks both saucers directly.

---

## 3. Safety & Factual Claims Flagged for Separate Source Review (Mandatory Before Any Build)

Per Spec 693, `six-act-strands.md` (`S7-VI`: *"no model-as-safety-guidance or evacuation diagnosis"*), and `Neon-brief.md §4`, **every safety, hazard, or climate claim below MUST undergo separate authoritative source review before any child-facing copy is written**:

| Flag | Affected topics | Specific risk / claim requiring separate source review |
| --- | --- | --- |
| **FLAG-S1 · Never treat flash-to-thunder count as an “all-clear” or mile ruler** | `mt_BO_AHGLCk0` (Thunder & Lightning), `mt_4pLvMN8uzL` (Storm Safety) | Counting beats compares *relative* distance of individual flashes only. Must never state `"1 second = 1 mile"`, never treat two intervals as proof of storm direction in real life, and never imply a long count means it is safe to go outside (NOAA/NWS *"When thunder roars, go indoors"* + 30-minute wait rule). |
| **FLAG-S2 · Storybook flowerpot / barn eaves vs. real lightning shelter** | `mt_4pLvMN8uzL` (Storm Safety), `mt_URezjbU-6f` (Weather Forecasting & Safety) | In the storm film, Pip & Dot shelter under barn eaves and in a terracotta flowerpot. Any safety encounter must explicitly separate Willowbank storybook shelter from real-world lightning safety (fully enclosed building or hard-topped metal vehicle; away from trees, open water, and open shelters). Verify exact phrasing against NOAA/NWS or UK Met Office guidance. |
| **FLAG-S3 · Extreme weather & hazard engineering claims** | `mt_6EfevRyeFW` (Extreme Weather Events), `mt_JmMtZCifJB` (Designing for Weather Hazards), `mt_iiUdDUEEGY` (Weather-Resistant Engineering) | Must never present a Willowbank model as emergency or evacuation guidance; requires separate NOAA/NWS / FEMA Ready Kids / Met Office review. |
| **FLAG-S4 · Climate change & natural resources framing** | `mt_DbI1kNg_0R` (Climate Change Basics), `mt_VI5kdtf28e` (Natural resources) | Greenhouse-effect mechanics, CO₂, warming trends, and fuel impacts require separate NASA/NOAA scientific review and must not conflate a single fictional storm with climate change. |
| **FLAG-S5 · Photosensitivity / flash rendering** | `mt_BO_AHGLCk0` (Thunder & Lightning) | Spec 693 forbids full-screen flares; lightning cue must remain a gentle sky-edge tint or steady reduced-motion badge. |
