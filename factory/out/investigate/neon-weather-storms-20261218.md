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

1. **Why this single idea first:** It converts the storm film’s quantitative cue (`FLASHES` wait times) into an active **compare → predict → test** loop on the existing `storm-window.mjs` canvas — zero new room, zero new save field, zero scoring, and zero edits to Ember’s rain song.
2. **Accurate scientific inference (per NWS lightning-thunder guidance):**
   - A **longer flash-to-thunder interval** tells us **that specific lightning flash occurred farther away** than a flash with a shorter interval (because light reaches us almost instantly while sound travels much more slowly).
   - **Important real-world limit:** Two successive flashes can occur in **different parts of a storm**, so two intervals alone **do not prove** the storm’s overall direction of travel or guarantee what the third interval will be!
3. **One testable prediction at the storm window (sound-off and reduced-motion safe):**
   - **Observe:** A gentle sky-edge brighten (steady `"Flash"` badge in reduced motion; never a full-screen strobe) starts a visible 1-second pulsing beat counter (`1, 2, 3…`), and a visible ripple ring + `"Rumble!"` marks thunder.
   - **Step 1 — Compare two flashes:** Flash A gives `1` beat; Flash B gives `3` beats. Dot asks: **“Which flash was farther away?”** (`Flash A` / `Flash B` / `Same`).
   - **Step 2 — Predict within the illustrated model (preserving honest uncertainty):** Before Flash C, Dot asks: *“In this story storm, Flash A was 1 beat and Flash B was 3 beats. If the storm keeps moving the same way, what might Flash C be — or can we be sure?”* Choices: **Longer than 3**, **Shorter than 3**, or **Can’t tell for sure (lightning can strike in a different part of the storm!)**.
   - **Both answers are respected:** Predicting `"Longer than 3"` is tested directly against the illustrated model’s Flash C (`5` beats), AND choosing **`"Can’t tell for sure"`** is explicitly affirmed as a smart real-world inference! A second optional contrast (`4` beats → `2` beats) shows that a shorter wait means a *closer* flash.
   - **Explicit model boundary (child-visible):** Counting beats compares which flash was closer or farther — never `"1 second = 1 mile"` and never when it is safe to go outside.
4. **One different use on a later visit (Test 4 transfer — controlled puddle/dish comparison at the farm):**
   - On a later sunny visit at the farm (`farm`, beside Dot’s garden beds), instead of comparing raw marsh waterlines (where runoff and soil seepage confound evaporation!), place **two identical shallow stone saucers of rainwater** side by side on a non-porous windowsill/bench — **one open in warm sun + breeze** and **one covered with a glass lid (or shaded)**, both filled to the same starting mark.
   - The player predicts which saucer’s mark will be **lower, higher, or the same** by teatime, then checks both saucers. Controlling out seepage/runoff lets the player honestly attribute the uncovered saucer’s drop to water going back into the air (`Rain & Puddles` `mt_TlLE4cZgOr`).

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
