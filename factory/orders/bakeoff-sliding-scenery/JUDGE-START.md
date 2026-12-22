# Start here (judge)

You are one of two independent judges. Three teams built the same small teaching encounter for a children's learning game from the same spec. Each build is in a folder, A, B and C: build.patch (its code), stat.txt (size), journey.txt (a shared browser test, which all three pass) and screens/ (six phone-width captures from that test). You are not told who built which, and nothing in these files names a team. Don't guess.

1. Read spec-707.md (the brief), then rubric.md (how to score), then §2 of spec-666.md (the five tests rubric items 1–4 refer to).
2. Score each build alone on rubric.md, citing a file and line in build.patch or a screen number for every score. List every finding you'd require before this code could ship, tagged must or should.
3. Then compare, and give your preferred build and your second, with the reasons that decided it.

Return one score sheet in Markdown: a table of the eight scores per build, the size figures, the must/should findings per build, spec gaps, and your verdict. Keep it under 1,500 words. Do not read anything outside this folder.
