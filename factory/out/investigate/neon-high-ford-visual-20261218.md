# 03 · High Ford Greyscale Visual Check — Revised v2 (320 & 390 CSS px)

- **Target pin:** Spec 680 §4.1 (`0e4c28ce54b28cadc79c68c75cc47aefc5de7cdf`, PR `#673`) · `dist/world/ribbon-scene.mjs` (`:204-230` bow palette + inner stripes/star at `9a0aa5de`)
- **Single comparison sheet (v2):** `03-high-ford-greyscale-check.png` (held in local working output outside the repository) (rendered at exact 1:1 CSS pixel widths `320 px` and `390 px`, converted to Rec.709 luminance greyscale `L = 0.2126R + 0.7152G + 0.0722B`).
- **Scope:** Simple vector/paper mockup only. No finished art; no edits to PR `#673` or `#699`. Owner confirmation remains outstanding under Spec 680:400.

---

## 1. Empirical Luminance & v2 Geometry Measurements

| Element | RGB (source) | Rec.709 `L` (0–255) | Tested contrast finding in greyscale |
| --- | --- | ---: | --- |
| Sky | `(224, 232, 226)` | `230` | Light neutral ground |
| Hill / meadow | `(188, 202, 174)` | `197` | **Gold bow fill (`L=194`) vs. Hill (`L=197`) = `1.03:1`** — vanishes without dark ink outline |
| Gold bow fill | `(255, 189, 60)` | `194` | `1.43:1` vs. Sky; cream inner star (`L=241`) has only `1.45:1` contrast against gold |
| Blue bow fill | `(82, 156, 234)` | `146` | Only **`1.75:1`** vs. Gold bow fill (`1.69:1` vs. Post) — hue alone fails monochrome |
| Wooden post | `(142, 102, 70)` | `108` | Clear silhouette against open sky (`4.2:1`) |
| Dark ink outline | `(48, 36, 30)` | `38` | `12.13:1` vs. Sky; carries every ribbon & notch silhouette in monochrome |

| Viewport | Scene width | Post width | v2 Sky bevel notch (`span × height`) | v2 Bow center offset from post | v2 Long-tail horizontal reach |
| --- | ---: | ---: | ---: | ---: | ---: |
| **320 CSS px** | `296 px` | `22.2 px` | `17.5 × 21.2 px` | `43.2 px` (fully off-post) | `50.7 px` |
| **390 CSS px** | `366 px` | `27.5 px` | `21.5 × 26.0 px` | `53.8 px` (fully off-post) | `62.7 px` |

---

## 2. v1 → v2 Cue-by-Cue Survival Verdict (Empirically Tested on Sheet)

| Cue (Spec 680 §4.1) | v1 (initial mockup) | v2 (revised sheet, 320 px hidden) | v2 (revised sheet, 390 px hidden) | With labels shown |
| --- | --- | --- | --- | --- |
| **1. Mirrored long tail** (left vs. right) | Clear | **Clear** (`50.7 px` reach + `2.2 px` ink outline) | **Clear** (`62.7 px` reach) | Reinforced |
| **2. Ribbon’s side of the post** | Weak (bow loops straddled `22 px` post) | **Clear** (short side-peg offsets entire two-loop bow `43.2 px` cleanly onto left or right side) | **Clear** (`53.8 px` offset) | Reinforced |
| **3. Notch cut toward the branch** | Small (`6.8 px` inward V-chip) | **Clear** (outward bevel notch placed strictly above horizon against open sky, `17.5 × 21.2 px`) | **Clear** (`21.5 × 26.0 px`) | Reinforced |
| **4. Same knot (Bramble’s bow)** | Clear | **Clear** (identical two-loop bow shape on both posts) | **Clear** | Confirmed by text |
| **5. Colour fill + inner markings** (`ribbon-scene.mjs` stripes/star) | Untested in v1 | **Vanishes / weak** (gold vs. hill `1.03:1`; cream star on gold bow fades at 320 px; blue stripes barely resolve) | Weak (blue stripes faint; gold star very low contrast) | Replaced by text |

---

## 3. Verdict on Spec 680:233–238 & Open Question 3

With the v2 geometry (**full off-post bow offset**, **bold outward bevel notch placed above the horizon against open sky**, and **`≥ 2 CSS px` dark ink outline** around both mirrored long tails), **all three required non-colour cues** (mirrored tail, post side, and branch notch) now read clearly in greyscale at both `320 px` and `390 px` with labels hidden, while keeping Bramble’s *"same knot"* unchanged in `act-3.md`. Inner loop stripes/stars (`ribbon-scene.mjs`) do not survive reliably in greyscale at `320 px` and should remain decorative only. Final confirmation remains with the owner (Spec 680:400).
