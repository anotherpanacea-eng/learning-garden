# Hook contract · Pip’s sliding scenery

Revised 22 December 2026 for spec 707 at `02adce5c` (combined build): the mill give step, one marker per mat and mark, and Pip’s hidden marks. The copy frozen for the bake-off is on PR 778.

The shared journey `test/world-sliding-scenery-journey-browser.py` finds controls only through the attributes below. They are the whole of the bake-off’s constraint on markup. Layout, art, wording beyond the quoted lines in spec 707, CSS, module structure and the core API are the builder’s choice. A builder may add any other attributes.

Spec 707 governs behaviour. Where this page and 707 seem to disagree, stop and report rather than pick one.

## Containers

| Hook | What it is |
| --- | --- |
| `details#sliding-scenery` | The Loft fold, made by `study()` (707 §2). Its `summary` opens it. |
| `details#stop-the-crate` | The mill fold (707 §6), made by `study()` inside `#mill`. |
| `[data-case=ready\|mats\|pip\|close]` | The four case-picker buttons in the Loft fold, in that order. The shown case has `aria-pressed="true"`, the others `"false"`. |
| `[data-pane=ready\|mats\|pip\|close]` | Each case’s pane. Only the shown pane is visible. Panes for cases already opened keep their state while hidden. |
| `[role=status]` | One per pane, and one in the mill fold. Holds the latest written line for that pane, as plain text. |

## Runway (in `mats`, `pip` and `close`, and the mill)

| Hook | What it is |
| --- | --- |
| `[data-mat=board\|felt\|rug]` | Mat choice buttons. The chosen one has `aria-pressed="true"`. In the mill: `[data-mat=a\|b]`. |
| `[data-mark=high\|low]` | Release-mark choice buttons where the case lets the player choose (`close`). In the mill: `[data-mark=top\|middle]`. Absent or disabled where the mark is fixed. |
| `[data-release]` | The one button that lets the sled (or crate) go. |
| `[data-marker]` | A stopped-run marker. Carries `data-mat`, `data-mark` and `data-tile` (whole number as text) and visible text naming the mat and tile. One per mat and mark: a repeat run replaces its marker. Pip’s two supplied runs in `pip` are markers too; they carry no `data-mark`, and no mark in their text, until the player replies. |
| `[data-window]` | Mira’s window mark (Loft) or the flour marker (mill), with `data-tile`. |

A run is finished, for the journey, when its new `[data-marker]` exists and the pane’s status names its tile. With reduced motion that should be immediate; the journey waits up to five seconds.

## Choices inside cases

| Hook | Case | What it is |
| --- | --- | --- |
| `[data-next]` | `ready` | The **Next** button for the three teaching steps. |
| `[data-nudge=away\|toward]` `[data-force=push\|pull]` | `ready` | The two pictured nudges, each holding its own push and pull buttons. |
| `[data-arrow=along\|against]` | `ready` | The two arrows the **friction** label can be placed on. |
| `[data-predict=board\|felt\|rug\|unsure]` | `mats` | The prediction buttons, before any run. |
| `[data-use]` | `mats`, `close` | Mira keeps the player’s setting for the rehearsal. |
| `[data-reply=agree\|see\|unfair]` | `pip` | Pip’s three replies, in that order. |
| `[data-changed=mat\|mark\|sled]` | `pip` | What Pip changed besides the mat. |
| `[data-answer=yes\|no\|unsure]` | `close` | “Can any mat stop at tile 3 from the high mark?” |
| `[data-toggle=crate\|mark\|mat]` | mill | The three fair-test toggles, as checkboxes or `aria-pressed` buttons. |
| `[data-give-mat=a\|b]` | mill | The mat to give the miller, a separate choice from the run’s `[data-mat]` buttons (707 §6, revised). |
| `[data-reason=farthest\|rough\|before]` | mill | The three reasons, in that order (707 §6 order; the fitting one last). |
| `[data-give]` | mill | **Give the miller this mat**. Its reply goes to the fold’s status line. |

## Help and settings

| Hook | What it is |
| --- | --- |
| `details[data-help]` | **Check where Pip let go**, one in each of `mats`, `pip` and `close`. |
| `[data-help-next]` | Its **Next** button. |
| `[data-reading=short\|longer\|original]` | An in-fold reading choice (696 §1: choices reachable from the activity without leaving the attempt). Changing it rewrites text and keeps every marker, prediction and choice. |

Math choice is read from the farm only, to pick the first case (707 §4). It needs no in-fold hook.

## Sizes

Every visible `button` and `summary` inside the two folds is at least 44 × 44 CSS px. Neither fold, nor its dialog, scrolls sideways at 320 px.
