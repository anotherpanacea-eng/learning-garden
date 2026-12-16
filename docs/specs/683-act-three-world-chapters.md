# 683 · Act III World Chapters (Beyond Willow Bridge)

**Draft world-chapter build specification for independent review and owner admission. This PR changes no runtime, save, atlas, or deployment file.** Game `main` at `ba15a6ec`, Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

Translates Act III (*Beyond Willow Bridge*, [docs/content/120-story/act-3.md](../content/120-story/act-3.md)) and the existing Act III rules ([dist/act-three-core.mjs](../../dist/act-three-core.mjs), [spec 326](326-both-ways-across-willow-bridge.md)) into the shared world story-layer architecture specified in [spec 681](681-world-story-layer-and-arrivals.md), designed to coexist cleanly with [spec 620](620-world-core-split.md), [spec 666](666-learning-in-the-world.md), [spec 682](682-world-ink-dialogue-and-cutscenes.md), and the provisional floating-market/high-ford route draft (PR #673 / Spec 680).

## 1. Observed at the pin (`ba15a6ec`)

- **Story-layer spine contract (`docs/specs/681-world-story-layer-and-arrivals.md`):** Merged on `ba15a6ec`. Reserves `progress.story.acts.III = {letterOpened?, started?, offers?: Array<'market' | 'seeds' | 'route' | 'letters'>, ended?, page?}`, requires an explicitly opened upstream letter on both routes (`celebrated === true && acts.III.letterOpened === true` OR `arrival.choice === 'letter' && arrival.pages.includes('letter')`), unlocks ending at `distinct offers.length >= 3`, and requires explicit `revealPage(story, 3)` after `acts.III.started && acts.III.ended`.
- **Old-app Act III core (`dist/act-three-core.mjs`, lines 9–98):** Defines `actThreeChapters = ['market', 'seeds', 'route', 'letters']`, requires 3 of 4 explicit contributions before `sendActThree`, and keeps `ways-page-revealed` (Page 3) as a separate explicit reveal. In the old app, `market` waited for Spec 324's runtime (`act-three-core.mjs:33–35`); in the world, all four chapters map directly onto Willowbank places and riverside stops.
- **Live Willowbank hosts on `ba15a6ec`:** The world already runs `orchard.mjs` (Market Day coins), `garden-book.mjs` (Dot's Garden book), `reed.mjs` (Reed post & marsh parcels), `quay.mjs` (Les Saules bell boat), `bookstall.mjs` (Lucie's bookstall), `mill.mjs` (Brook mill), and `celebration.mjs` (Page 2 & Nuria's upstream letter, currently ending at `"To be continued…"`).
- **Provisional companion draft (PR #673 / Spec 680):** Drafts the LG-98 route and Slice 1 (floating market / high ford) and remains open for owner admission. Spec 683 defines the **full four-chapter Act III world arc** on Spec 681's parallel-lane contract so Slice 1 (`market`/`route`) and Slices 2–4 (`seeds`, `letters`, and the *Both Ways Across Willow Bridge* ending + Page 3) share one schema and descriptor without colliding.

## 2. World placement, cast, and four-chapter arc

Every place on the valley map stays open at all times (`666 §3.3`); playing any activity before `acts.III.started === true` is free play and never writes an Act III offer.

| Chapter code (`ACT3_CHAPTERS`) | Story title (`act-3.md`) | World stop & host | Concrete world interaction | Explicit offer action |
|---|---|---|---|---|
| `market` | **The floating market** | Market landing / Orchard stall (`orchard.mjs` / `act-three-market.mjs`) | Vadoalto traders bring bread, reed baskets, and dark honey. Compare exact trade rates (1 loaf vs apples, 2 reed bundles for 3 apple baskets → 9 and 12 baskets) with a hands-on rate tray and balance comparison. | **Offer this trade rate** → `offerChapter(story, 'III', 'market')` |
| `seeds` | **The seed exchange** | Orchard low corner / Dot's garden (`act-three-seeds.mjs`) | Nuria brings *carrizo* reed; Willowbank packs apple seedlings in equal bundles of 4 and compares wet-ground vs dry-ground plants beside the orchard's damp low corner. | **Offer the seed bundles** → `offerChapter(story, 'III', 'seeds')` |
| `route` | **The route by the high ford** | Ribbon gate / Brook path (`act-three-route.mjs`) | Follow Bramble's grandmother's faded ribbons along the high ford, mark the cut fork, check the 45-minute crossing timetable from 8:00, and compare the short flood-prone cut against the dry ribbon path. | **Offer the marked route** → `offerChapter(story, 'III', 'route')` |
| `letters` | **Letters up and down the river** | Reed post & Les Saules landing (`act-three-letters.mjs`) | Read Nuria's Spanish/English upstream letters and Léon's French/English downstream letters from Les Saules, build a reply card with cognate word cards (*río/rivière*, *agua/eau*, *puente/pont*), and send an exact flood-post height question upstream. | **Offer the river letters** → `offerChapter(story, 'III', 'letters')` |

### Opening, Ending (*Both Ways Across Willow Bridge*), and Page 3 reveal

1. **Opening (`openUpstreamLetter` → `startAct(story, 'III')`):**
   - In the serialized integration turn (see §5), Nuria's upstream letter in `celebration.mjs` gains an explicit **Go upstream** button once the letter is open (on earned replay, tapping **Go upstream** calls `openUpstreamLetter` then `startAct(story, 'III')` so passive viewing of the letter still writes zero bytes to the save, preserving `test/world-loft-browser.py:427–439`!). On inherited `'letter'` arrival, opening the letter already records `arrival.pages: ['letter']`, enabling **Go upstream** directly.
   - Displays the Act III opening scene (*Short* / *Longer* reading preference respected, never forced) with Pip comparing the faded ribbon knot on the river fence post to Bramble's parcel bow.
2. **Ending (`endAct(story, 'III')`):**
   - Available once `acts.III.started === true` and `acts.III.offers.length >= 3` (any 3 of `market`, `seeds`, `route`, `letters`).
   - Triggered only by explicit **Send the boats & seedlings** button — never fires automatically upon completing a third chapter.
   - Shows *Both Ways Across Willow Bridge*: apple seedlings go upstream, reeds and honey come down, Nuria reads Willowbank's flood post, and the seasonal line renders for the current visit's month (Spring / Summer / Autumn / Winter; never persisted as a date or score).
3. **Keeper's Page 3 reveal (`revealPage(story, 3)`):**
   - Immediately after the ending scene, a separate explicit button **Open Page 3** calls `revealPage(story, 3)`, setting `acts.III.page = true`.
   - Page 3 opens in three reading levels (`Short`, `Longer`, `Water-stained original`) and names **Hollis** as the writer who taught Nuria to read the flood posts before heading for the seaside.
   - Adding a 4th chapter offer after ending remains allowed and never resets `acts.III.ended` or `acts.III.page`.

## 3. Pure core & disjoint file layout (`681 §5`)

All Act III authoring lives on exclusive files so Acts IV–VI can be built simultaneously without Fleet custody collisions:

- `dist/world/act-three-core.mjs` — engine-free pure rules (imports ONLY `./story-layer-core.mjs` and `./first-page-core.mjs`; zero DOM, `window`, `fetch`, or Phaser).
- `dist/world/act-three-panel.mjs` — exports the standard Spec 681 §5 descriptor:
  ```js
  export const actThreeDescriptor = {
    act: 'III',
    label: 'Act III · Beyond Willow Bridge',
    canOpen(story, rawStory), // true iff letterRead || acts.III.started
    mount(host),              // mounts Act III chapter chooser, scenes, ending, and Page 3
  };
  ```
- `dist/world/act-three-market.mjs`, `act-three-seeds.mjs`, `act-three-route.mjs`, `act-three-letters.mjs` — per-chapter interactive encounters (each <= 400 lines, canvas/DOM accessible, reduced-motion stills).
- `dist/world/act-three.css` — scoped styles (`#act-three` dialog, 44×44 px targets, zero horizontal overflow at 320 / 390 / 820 px).
- `dist/world/content/act-three.json` — English scene copy (`short` / `longer`), Page 3 text (`short` / `longer` / `original`), seasonal lines, and structured chapter fixtures (zero executable code).
- `test/world-act-three-checks.mjs` & `test/world-act-three-browser.py` — unit and Chromium Playwright verification suites.

### Pure core API (`dist/world/act-three-core.mjs`)

```js
export const TRADE_RATES = Object.freeze([
  {id: 'loaves', from: {item: 'apples', per: 5}, to: {item: 'loaves', per: 1}, targets: [1, 2, 3]},
  {id: 'reeds', from: {item: 'apples', per: 3}, to: {item: 'reeds', per: 2}, targets: [9, 12]},
]);
export const SEED_BUNDLES = Object.freeze({bundleSize: 4, totals: [8, 12, 16, 20]});
export const FORD_TIMETABLE = Object.freeze({departMinutes: 480, walkMinutes: 45}); // 8:00 + 45m = 8:45

export function checkTradeRate(rateId, givenFrom, receivedTo) // → {ok, expectedTo, relation: 'exact'|'short'|'over'}
export function checkSeedBundles(total, bundles, perBundle)   // → {ok, product, relation: 'exact'|'short'|'over'}
export function checkFordArrival(departMin, walkMin, guessMin) // → {ok, arrivalMin, diffMin}
export function checkRiverReply(cards, expectedSlots)         // → {ok, missingSlots}
export function actThreeWorldView(story, rawStory = story)    // derives chapter badges, offer count, canEnd, canRevealPage, seasonalText
```

## 4. Renderer-free trace (planned `test/world-act-three-checks.mjs`)

| Step | Action | Expected pure state / result |
|---|---|---|
| 1. Locked-free play before start | Complete `checkTradeRate('reeds', 9, 6)` with `acts.III` absent | `ok: true`, `expectedTo: 6`; `offerChapter(story, 'III', 'market') === null` (free play never writes an offer) |
| 2. Start from earned celebration | `s1 = openUpstreamLetter({celebrated: true})` → `s2 = startAct(s1, 'III')` | `s2.acts.III === {letterOpened: true, started: true}`; `actThreeWorldView(s2).canEnd === false` |
| 3. Start from inherited `'letter'` | `i1 = markInheritedRead({arrival: {choice: 'letter'}}, 'letter')` → `i2 = startAct(i1, 'III')` | `i2.acts.III === {started: true}`; `i2.celebrated === undefined` |
| 4. Chapter math checks | `checkTradeRate('reeds', 9, 6)`, `checkSeedBundles(12, 3, 4)`, `checkFordArrival(480, 45, 525)` | All return `ok: true`; off-by-one values return `ok: false` with exact diagnostic (`short` / `over` / `diffMin`) |
| 5. Offer 3 distinct chapters + dup | Offer `route`, `market`, `market` (dup), `seeds` | `offers: ['market', 'seeds', 'route']` (canonical order); duplicate is no-op; `canEnd: true` |
| 6. Explicit ending & separate Page 3 | `s3 = endAct(s2With3, 'III')` → `revealPage(s3, 3)` | `s3.acts.III.ended === true`, `page` still absent until `revealPage(s3, 3)` sets `page: true` |
| 7. Optional 4th offer post-end | `offerChapter(s4, 'III', 'letters')` | `offers` has all 4 codes; `ended: true` and `page: true` remain intact |
| 8. Save schema purity | Inspect resulting `progress.story` | Contains ONLY closed codes & `true`; zero scores, timestamps, free text, or learner attempts |

## 5. Integration seam, bilingual gate, and Five Tests (`666 §2`, `667 §5`)

- **Serialized integration seam (`681 §5`):** The build PR ships `act-three-*.mjs` and `content/act-three.json` independently; a brief serialized integration turn registers `actThreeDescriptor` into `first-page.mjs` / `celebration.mjs` (**Go upstream** button), updates `scripts/build-world-offline.mjs`, and regenerates `dist/world/offline-worker.js`.
- **Bilingual `LANG-PANEL` gate (Spec 667:110, Spec 117:124–129):** All Spanish (`¡Pan, cestas, miel!`, *carrizo*, Nuria's replies) and French (Léon's Les Saules replies and cognate cards) strings in `content/act-three.json` and `act-three-letters.mjs` require an independent 3-provider `LANG-PANEL` review before merging the build PR to `main` (English scaffold and card-slot mechanics can be unit-tested ahead of the panel).
- **Spec 666 Five Tests & curriculum boundary:**
  1. *Reason to act:* Vadoalto boats, seedlings, faded ford ribbons, and river letters each create a concrete town need.
  2. *Object to manipulate:* Trade rate tray (`market`), bundle packer (`seeds`), ribbon fork & clock (`route`), and cognate letter cards (`letters`).
  3. *Optional help on separate material:* Every chapter provides a worked **Show me** example on separate numbers/words that never edits the player's current tray or card.
  4. *Different use:* Players may revisit any chapter with fresh numbers/cards in free play or after Act III ends.
  5. *Visible return:* Offered chapters appear as ribbons/bundles on the Act III bridge crossing and unlock Nuria's visit + Page 3.
- **No Marble atlas claim:** This specification makes zero changes to `curriculum/topic-coverage.csv` or `curriculum/atlas.json`. Candidate alignments (ratio/rate tables, equal groups, elapsed minutes, cognate vocabulary) await owner admission and evidence review after playable build verification.

## 6. Accessibility, offline, and acceptance checks

- **Accessibility:** Every button, tray control, and word card is >= 44 × 44 CSS px; focus moves to the `#act-three` heading on open and returns to the opener on close; Escape closes cleanly; reduced-motion stills render with zero auto-play timers; muted audio preserves full visible text; `scripts/check-child-copy.mjs` reports 0 review candidates.
- **Responsive & offline:** Zero horizontal overflow at **320, 390, and 820 px**; all new modules and `content/act-three.json` registered in `scripts/build-world-offline.mjs` and verified via `--check` and offline reload.
- **Existing journey regression:** `test/world-loft-browser.py` (earned letter view keeps `"To be continued…"` or zero passive save writes until **Go upstream** is explicitly clicked) and `test/world-story-layer-browser.py` stay green.
- Standing caveat: Chromium checks do not qualify physical iPad, Safari, audible speech, or VoiceOver, and story progression measures no learning.

## 7. Open questions for owner sign-off

1. **Relationship to provisional Draft PR #673 (Spec 680):** Land Spec 680's Slice 1 (`market` + `route`) first and layer Spec 683's `seeds`, `letters`, and *Both Ways* ending on top (recommended), or build all four Act III chapters together under Spec 683?
2. **Bilingual letters (`letters` chapter):** Ship English + Spanish/French cognate cards together after a single combined `LANG-PANEL` pass (recommended), or ship English-only letters first and add Spanish/French in a follow-up?
