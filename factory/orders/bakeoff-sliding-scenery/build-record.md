# Build record template

Copy to `factory/out/bakeoff-sliding-scenery/<seat>.md` on your build branch. Plain facts only. Judges see this only after scoring.

```text
Seat:
Order id:
Kit pin / spec pin / base commit:
Head commit:
Started / finished (UTC), and wall-clock minutes spent:
Shared journey: pass | fail at <line and reason>
Own browser test: <file> pass | fail
Costume-rack browser, mill browser, run-checks.mjs: pass | fail (each)
Files added or changed (git diff --stat against the kit pin):
Places where spec 707, the hook contract or the journey were unclear, and what you did:
Anything left unbuilt:
```
