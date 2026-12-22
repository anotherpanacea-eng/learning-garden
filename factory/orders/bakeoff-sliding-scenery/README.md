# Bake-off · Pip’s sliding scenery, built three times

**Owner-approved 22 December 2026.** Three seats each build encounter 5 of [twelve next lessons](../../out/investigate/twelve-next-lessons.md#5--science--pips-sliding-scenery) from the same frozen spec, [707](../../../docs/specs/707-pips-sliding-scenery.md), in isolation. Two blind judges then score the builds. The question is which seat builds the best teaching encounters, so that later slices are assigned by evidence rather than by assumption ([667 §2](../../../docs/specs/667-task-factory.md#2-seats)). Building one encounter three times is wasteful by design. Nothing here is deployed. Only a winning build, if any, goes to Codex for ordinary review and landing.

**Replay note.** This is the original protocol. The [report](../../out/investigate/bakeoff-sliding-scenery.md) records the actual kit revisions and the two separately shuffled score sheets. For a historical replay use spec `8038d26f`, the [original hooks](https://github.com/anotherpanacea-eng/learning-garden/blob/f9d2d7ed91fbbf33bf532924792d8ea364e5e38c/factory/orders/bakeoff-sliding-scenery/hook-contract.md) and `bundle.py --kit f9d2d7ed` with the three build revisions in the report. [screens.py](screens.py) reads that same corrected journey from Git. Use a checkout with the kit history. The combined lesson has its own revised controls.

## What is frozen

The protocol freezes these inputs. The kit revisions below record the selector repair.

| Input | Where |
| --- | --- |
| The spec | `docs/specs/707-pips-sliding-scenery.md` at the spec pin |
| The game | `main` at the main pin |
| This kit | this folder and `test/world-sliding-scenery-journey-browser.py` at the kit pin |
| The prompt | [seat-prompt.md](seat-prompt.md), word for word |
| Hook names | [hook-contract.md](hook-contract.md) |

The shared journey was written from the spec and the hook contract before any build existed. A seat must not edit it. If the journey contradicts the spec, the seat stops and reports. The kit author fixes the journey at a new kit pin for all three seats.

## Seats and branches

| Order | Seat | Where it runs | Branch |
| --- | --- | --- | --- |
| [SLICE-BUILD-scenery-claude](SLICE-BUILD-scenery-claude.json) | Claude Opus | a fresh cloud project thread with no bake-off history | the thread’s own `claude/…` branch |
| [SLICE-BUILD-scenery-codex](SLICE-BUILD-scenery-codex.json) | Codex | owner’s machine, fresh session, own worktree | `codex/bakeoff-sliding-scenery` |
| [SLICE-BUILD-scenery-gemini](SLICE-BUILD-scenery-gemini.json) | Gemini Neon High | owner’s machine, fresh session, own worktree | `neon/bakeoff-sliding-scenery` |
| [INVESTIGATE-scenery-judge](INVESTIGATE-scenery-judge.json) | Two blind judges from different vendors | anywhere, given only the bundles | none (memo only) |

Gemini usually takes A-deep work under 667. This one build is an owner-approved exception, kept off `main` unless it wins and passes Codex review.

**Isolation.** A seat reads only the pinned inputs. It does not fetch, list or read another bake-off branch, PR or report, and it is told nothing about the other builds. Each seat starts in a fresh context.

**Custody.** All three builds touch the same files, so Fleet custody admits one at a time. Each seat checks out its own Fleet issue for the paths in its order, builds, pushes, opens a draft PR titled `Bake-off build (do not merge)`, and releases with `--durable-branch`. The next seat then checks out. Order of building does not matter, and no seat may look at an earlier one.

## Build record

Each seat ends with `factory/out/bakeoff-sliding-scenery/<seat>.md` on its own branch, filled in from [build-record.md](build-record.md): base commit, head commit, journey result, own checks, wall-clock time, open questions. Only the judge sees these after the key is opened.

## Judging

When all three draft PRs exist, run [bundle.py](bundle.py) from a learning-garden checkout. It writes three anonymised bundles (diff against the kit pin with seat names, branch names and commit messages removed, plus replay instructions) labelled with shuffled letters, and a separate key file. Give the judges the bundles, spec 707 and [rubric.md](rubric.md). Do not give them the key or the build records.

Two judges from different vendors score independently. Neither is told which seats took part. Where the two disagree on the winner, the report says so and does not average it away.

## Done when

- Three builds exist on separate branches from the same pins.
- Each passes the shared journey in Chromium, or its failure is recorded as it stands.
- Two blind score sheets exist under the rubric.
- `factory/out/investigate/bakeoff-sliding-scenery.md` records the scores, the key, both judges’ reasons, the review fixes each build would need, and a recommendation on which seat should own which kind of encounter.
- At most one build goes to Codex for review. The other two PRs are closed unmerged and their branches kept for reference.

## Kit revisions

| Kit pin | Change | Seats that built on it |
| --- | --- | --- |
| `cf7f6a4` | First freeze | Claude |
| `f9d2d7e` | Journey `choose()` skips `[data-marker]`, which the contract also gives `data-mat`, so a contract-following build no longer trips a strict locator in Pip’s longer run and the mill. Found by the first seat. The first build passes the revised journey unchanged. | Codex, Gemini |
