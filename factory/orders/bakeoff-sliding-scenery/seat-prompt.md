# Seat prompt

Paste everything between the lines into a fresh session for each seat, unchanged except for the three values in angle brackets. Every seat gets the same words.

---

You are building one optional teaching encounter for Learning Garden (`anotherpanacea-eng/learning-garden`), Willowbank world: **Pip’s sliding scenery**. Work alone and do not look at any other attempt.

**Inputs, and nothing else.** Your order is `factory/orders/bakeoff-sliding-scenery/<ORDER ID>.json` on branch `claude/project-thread-88gqln`. It names three pins: `main`, `spec` and `kit`. Read these at those pins:

1. `docs/specs/707-pips-sliding-scenery.md` at the spec pin (`git show <spec pin>:docs/specs/707-pips-sliding-scenery.md`). This is the whole brief.
2. `factory/orders/bakeoff-sliding-scenery/hook-contract.md` and `test/world-sliding-scenery-journey-browser.py` at the kit pin.
3. The game at the kit pin: `AGENTS.md`, `CONTRIBUTING.md`, and whatever game files you need to read (start with `dist/world/loft.mjs`, `dist/world/costume-rack*.{mjs,css}`, `dist/world/workshop.mjs`, `dist/world/mill.mjs`, and the two costume-rack tests).

Do not fetch, list or read any branch, PR, issue or file about the bake-off other than your order and the kit pin, and nothing under `factory/out/bakeoff-sliding-scenery/`.

**Branch.** Start `<BRANCH>` from the kit pin. Before editing, take a Fleet custody checkout as `AGENTS.md` describes, on a new Fleet issue of your own, for the paths listed in your order. If the answer is `busy` because another bake-off build holds the paths, stop and say so. Do not wait in a loop.

**Build** spec 707 in full: the Loft fold with four cases and help, and the mill fold. Follow the hook contract. Write the core checks and your own browser test the spec asks for. Do not edit `test/world-sliding-scenery-journey-browser.py`, spec 707 or anything in the kit folder. If the spec, the contract and the journey disagree, stop and report the disagreement instead of choosing.

**Done** means all of these, run at your final head:

- `CHROME_PATH=<path to chromium> python3 test/world-sliding-scenery-journey-browser.py` passes (or, if you cannot make it pass, record exactly where it fails and why).
- Your own browser test, `test/world-costume-rack-browser.py`, `test/world-mill-browser.py` and `node scripts/run-checks.mjs` pass.
- Rebuild the offline worker the way the costume rack did.

**Finish.** Write `factory/out/bakeoff-sliding-scenery/<SEAT>.md` from `factory/orders/bakeoff-sliding-scenery/build-record.md`. Commit with plain messages that do not name your model or vendor, push the branch, open a **draft** PR titled `Bake-off build (do not merge)`, and release custody with `--durable-branch`. Do not request review and do not merge. Leave code comments free of your model or vendor name. Keep children’s names, ages and family material out of everything.

---
