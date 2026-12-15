# 678 · Pip’s tail bow

Fleet custody [#2008](https://github.com/anotherpanacea-eng/fleet-coordination/issues/2008) · I2 experiment 1 at Bramble’s gate, as reshaped by the [Willowbank model trial](../../factory/out/investigate/Willowbank-model-trial.md) · Draft slice spec by Claude Opus, for independent Codex review. Game `d257ebc5` (after PR 651), Marble pin `96a7933754af672e1bfdbf7ecb05c325860c6e0d`. Gemini’s prototype PR 644 read at `65031eaf`, not edited. Spec only: no build, save or content change in this PR.

## 1. The scene

At Bramble’s gate (`ribbon`), the player already ties ribbon tunes: red, blue and gold squares that repeat, play as notes and can be kept as the farm’s own tune (“My tune”). Bramble mostly likes the colours. Why she knows knots (her grandmother’s ribbons on the old paths) is the birthday tale’s Act II reveal (`dist/world/content/birthday.json`, `tale`). The strip is open on every visit, so none of its lines mention the grandmother.

Pip wants a bow for his tail. Not a new ribbon: *the tune*. Bramble takes a copy of the player’s tune, folds the strip end to end into a loop and ties it, and some squares end up pressed against their partner on the other side. Where two of the same colour touch, the bow shines in that colour. Slide the strip round the loop one square, fold again, and a different pair may touch. Which colour will match this time?

When Pip wags, the bow comes undone backwards, and the tune plays backwards as it goes. On the rare fold where the strip reads the same from both ends, Pip catches sight of himself in the water trough and is delighted: the bow is the same in the mirror, and the backwards tune sounds the same as the forwards one.

Nothing waits on this. The ribbon bench, the puzzles and My tune work as today. The player can close the strip at any moment, and the saved tune is never changed.

## 2. Observed at the pin

- **The tune.** `dist/world/ribbon-core.mjs` exports `colours` (`red`, `blue`, `gold`), `pitches`, `repeatPart({part, repeats})`, `firstTangle` and `readRibbons`. A saved tune is `{part, repeats}` with 1 to 3 colours in `part` and at most 9 squares in all. Note that `readRibbons` makes no claim that the tune matches a puzzle.
- **Where it is made.** `dist/world/counter.mjs` runs the gate. Solving a puzzle or composing saves `round.ribbons` through `remember` (`:110-123`). My tune always saves three chosen colours twice (`:522`). The three puzzles in `dist/world/content/ribbons.json` are red, blue ×4; red, red, blue ×3; and red, gold, blue ×2.
- **What players can make.** So a player’s saved tune is one of **29** strips: the three puzzles and the 27 three-colour tunes from My tune, with one overlap. Older or imported farms may hold any of the **144** tunes `readRibbons` accepts.
- **Where the tune already shows.** `dist/world/square.mjs:111` ties the saved tune on the market gate (`tieGate(goods, repeatPart(round.ribbons), …)`) and plays it. That is the only other reader of `round.ribbons`; I2’s border repair is not built.
- **The gate picture.** `dist/world/ribbon-scene.mjs` draws the meadow, Bramble with her hat bow (`bow(colour)`, `:204`) and the magpie. It does not draw Pip or a water trough. It honours `prefers-reduced-motion` (`:11`).
- **Pip already wears a bow, unsaved.** At the birthday party (`dist/world/birthday.mjs:45-56`) the player picks a blue or gold bow for Pip. It lives in a local `bow` variable, starts blue (`:220`) and is never written to the farm. This slice leaves it independent: the party bow neither reads nor writes `story.bow`, and the tail bow is drawn only at the gate.
- **Saved story codes.** `readStory` in `dist/world/first-page-core.mjs` keeps only known keys and drops the rest.
- **Temporary farms.** `farms.temporary` (`dist/world/farm-panel.mjs:382`) is true when no owner farm is open. The Loft already avoids promising a return on such visits (`dist/world/loft.mjs:247`).
- **No folding, rotation or reversal exists.** Nothing in the world reverses or folds a strip today.
- **Gemini’s prototype (PR 644).** A renderer-free `bow-fold-core.mjs` with an exhaustive check over all 144 legal tunes. It found that the trial’s revision is not enough on its own (§3). This spec takes its findings as an input, rechecks the counts independently and does not import its code.

## 3. What folding does to the tunes players actually have

The fold pairs square *i* with square *n − 1 − i*. With an odd number of squares, the middle one has no partner: it is the **knot**. A slide moves the first square to the end, so a strip of *n* squares has *n* slides before it comes round again.

Rechecked here with an independent script over the 29 tunes a player can make (counts agree with PR 644):

| Kind of tune | How many of the 29 | What sliding and folding can do |
| --- | ---: | --- |
| Three different colours twice (red, gold, blue ×2 and five more) | 6 | Exactly one pair matches at every slide. Each slide changes **which colour**: all three come round in turn. |
| Two of one colour and one of another (red, red, blue ×2 and 17 more, plus red, red, blue ×3) | 19 | The commoner colour matches at most slides. On the intact tune, the rarer colour matches only when the whole strip reads the same both ways, and then everything matches: the mirror joke. (A copy with a square lent to the magpie can break this; see §4 step 6.) |
| One colour (red ×6, blue ×6, gold ×6) | 3 | Everything always matches. |
| Red, blue ×4 (the first puzzle) | 1 | **Nothing ever matches.** Red and blue alternate, and an even strip folded end to end always puts red against blue: the four pairs are red–blue, blue–red, red–blue, blue–red. |

So asking “which colour will match?” works for 28 of the 29, and needs an honest answer for the first puzzle’s tune. That answer is the magpie (§4 step 7): lending it one square makes the strip odd, adds a knot, and turns red, blue ×4 into seven squares that read the same both ways when the magpie takes a blue from the end. With the magpie allowed, every colour present in each of the 29 tunes can be made to shine (28 of 29 by sliding alone).

The magpie does not rescue every tune. It can only take a square away, so it never adds a colour (six reds can never shine blue), and some legal older or imported tunes have a colour that no slide or lend makes shine: the two-square red, blue never matches, nor does any one-square strip, and red, gold, blue once round has no matching pair however it slides or lends. Rechecked: 33 of the 144 tunes `readRibbons` accepts have such a colour. §6 sends those players to Bramble’s strip instead of the magpie.

## 4. The extension (planned)

One optional strip inside the gate’s ribbon dialog. It adds no room or puzzle.

1. **Opening.** Under the ribbon bench a button reads “Pip’s tail bow”. It is there on every visit. If the farm has a saved tune (`round.ribbons`, including one made earlier in a temporary visit), Bramble copies it: “A copy. Your tune stays on the gate.” If not, Bramble lends her own strip (red, gold, blue ×2): “Borrow mine.” A **Borrow Bramble’s strip** button is always there too.
2. **The strip.** The copy is laid out flat as a row of squares, each a labelled button with its colour word and position. Above it, Pip waits.
3. **Aim, if you like.** Three colour buttons and **No match** let the player guess which colour will match before folding. The guess is optional and never stored.
4. **Fold.** Folding draws the strip bent into a loop with its partners lined up. Matching pairs glow and are named (“Gold meets gold.”). A knot, if any, hangs in the middle and is named (“A blue knot in the middle.”). If there was a guess, the reply says what happened in plain words. It never says “wrong”.
5. **Slide.** **Slide one** and **Slide back** turn the copy one square around the loop and unfold it. Fold again to see the new pairs. There is no limit and no visible count. **All the way round:** the copy keeps its net turn from where it was laid out (Slide one adds one, Slide back takes one away, so back-and-forth cancels). When that net turn reaches the strip’s length either way, the copy has been all the way round; the turn resets to zero and, if no slide of this copy can match any pair, Bramble says why once for this copy. For a strip that alternates two colours (the first puzzle’s tune): “Red and blue take turns, so the fold always meets red with blue.” For any other such strip: “All the way round, and no colour met itself.” The same help line as §6 follows (the magpie if it can help, otherwise her strip). The net turn is never shown, saved or announced as a number, and Leave drops it.
6. **The mirror.** When a fold matches every pair, Pip spots his reflection in the trough: “It’s the same both ways!” On an intact two-and-one tune, this is the only way to make the rarer colour shine, so it rewards a player who keeps sliding. The claim is about the intact tune only: with a square lent, the rarer colour can shine without a mirror (red, red, blue ×3 with square 7 lent folds as red–blue, red–red, blue–blue, red–red).
7. **The magpie (optional).** **Let the magpie visit** is a choice the player makes, labelled as a morning game, not a claim about the time of day or the player’s sleep. The magpie asks to borrow one square. The player chooses which (tap or select a square and choose **Lend this one**). The strip closes up. With an odd number, the next fold has a knot. While the magpie holds a square, **Slide one** and **Slide back** are disabled: the player slides first, then lends. **Ask for it back** restores the copy exactly as it was before the loan, so a returned square can never make a strip that is not a slide of the original tune. Disabling Slide loses no bow: lending from any slide reaches every strip that sliding after a lend would (rechecked over all 144 tunes). If the strip has only one square, the magpie hands it straight back: “That’s your only one!”
8. **Wag.** **Ask Pip to wag** unties the bow from the last square to the first, playing each square’s note in that order. **Next square** is always offered beside it and steps through the untying by hand, showing each square’s colour word as it comes off, so stepping never depends on the sound or motion setting. Notes go through the shared `audio.playSound`, which is silent under the world mute switch. Under `prefers-reduced-motion`, Ask Pip to wag takes off only the last square and Next square does the rest; nothing runs on a timer. On a strip that reads the same both ways, Pip says the backwards tune sounds just the same.
9. **Tie it on.** After any fold, **Tie it on Pip** offers the bow to Pip (§6). Any fold can be tied on, matching or not. The bow’s colour is the fold’s sole match if it has one, and `plain` if it has none. If two or more colours shine (the mirror folds in §4’s table shine red and blue), Pip asks “Which colour shows?” and one button per shining colour (word and shape mark) appears after Tie it on Pip; the player’s choice is the bow. A guess made in step 3 plays no part in it.
10. **Show me** opens Bramble’s demonstration (§5). **Leave** closes the strip and drops the copy, guess, slides and magpie.

**Player action and program computation.** The player chooses the tune (theirs or Bramble’s), guesses or not, slides, folds, lends a square, wags and ties. The program computes the pairs and knot for the current copy, names what matches, plays the wag in reverse and writes only the tied bow. It never edits `round.ribbons`, never picks a slide for the player and keeps no count of folds or guesses. The only slide state is the copy’s net turn (step 5), which is never shown.

### The rule (planned, renderer-free)

`foldBow(squares)` in a new `dist/world/bow-core.mjs`, importing `colours` from `ribbon-core.mjs`. Input: an array of 1 to 9 colour codes. Output: `{pairs: [[a, b], …], matches: [colour, …], knot: colour | null, mirror: boolean}`. With it, `slide(squares, by)` (rotate by ±1), `lend(squares, index)` (remove one; returns the same array if it has one square) and `reach(squares, colour)` (`'slide'` if some slide makes that colour shine, `'magpie'` if only a slide followed by one lend does, otherwise `null`). Pure, no DOM, no save.

Traces a test should reproduce, worked by hand from the definitions above:

| Copy | Fold pairs | Matches | Knot | Mirror |
| --- | --- | --- | --- | --- |
| red, gold, blue, red, gold, blue | red–blue, gold–gold, blue–red | gold | none | no |
| slide one: gold, blue, red, gold, blue, red | gold–red, blue–blue, red–gold | blue | none | no |
| red, red, blue, red, red, blue | red–blue, red–red, blue–red | red | none | no |
| slide one: red, blue, red, red, blue, red | red–red, blue–blue, red–red | red, blue | none | yes |
| red, blue ×4 (8 squares) | red–blue, blue–red, red–blue, blue–red | none | none | no |
| red, red, blue ×3, magpie takes square 7: red, red, blue, red, red, blue, red, blue | red–blue, red–red, blue–blue, red–red | red, blue | none | no |
| magpie takes the last blue: red, blue, red, blue, red, blue, red | red–red, blue–blue, red–red | red, blue | blue | yes |
| magpie takes the first red: blue, red, blue, red, blue, red, blue | blue–blue, red–red, blue–blue | blue, red | red | yes |
| gold (1 square), lend it | none | none | gold | yes |

## 5. Demonstration

**Show me** lays Bramble’s own strip (red, gold, blue ×2) on a separate row, leaving the player’s copy, guess and slides untouched.

1. Bramble folds it. “Gold meets gold.”
2. **Next.** She slides it one square and folds again. “Now blue meets blue. Each slide, a different colour meets itself.”
3. **Next.** “And when no slide gives the colour I want, sometimes the magpie can help.” She does not lend a square.

**Back to my bow** works at every step and returns focus to Show me. No timer. A check compares the player’s strip state before and after.

Bramble’s strip is a different tune from the first puzzle and, by design, the friendliest kind (one match, every colour in turn). A player whose own tune is the same can still use it; the demo row and the player’s row are separate objects.

## 6. Host and save boundary

**Recommended: one story code, written only when the player ties a bow on Pip.**

- `story.bow`: one of `red`, `blue`, `gold`, `plain` (no match). `readStory` (`first-page-core.mjs`) keeps it only if it is one of these and drops anything else. It records the one colour of the bow the player tied (the sole match, the player’s pick when several shone, or `plain`; §4 step 9), never the tune, the slides or the guess. Tying another bow replaces it. Not an Act II offer: `offers` and `canCelebrate` do not read it.
- **The tune stays the tune.** `round.ribbons` is read once, copied and never written by this strip. Changing My tune later changes what Bramble copies next time, and leaves the tied bow as it was.
- **Lenient read.** A missing or unknown `bow` is read as no bow. The rest of the farm opens. Export and restore carry it through `readStory`.
- **Host change.** `counter.mjs` adds the opener (ribbon gate only; the kitchen path is untouched) and calls `attachBow(round, farms, audio)` from the new module. The module writes `round.story = {...round.story, bow}` and calls `farms.changed()`, as the Loft does. It uses the same `audio` object the counter gets from `valley.mjs:135` (`playSound`, `stopNotes`), so the world mute switch applies with no new setting, and a sound button cloned from `#mute-world` like `counter-sound`. For the picture, `counter.mjs` adds `bow: round.story?.bow` to its existing `stage.show({at, result, colour})` calls (`:194`, `:470`), and the strip passes the same value to its own picture.
- **Temporary farms.** When `farms.temporary` is true, tying still sets `story.bow` for the visit and Pip wears it, but no line promises he will still have it next time (as in `loft.mjs:247`): the tie line is “I’ll wear it all day!” The reaction below still runs if the strip is reopened in the same visit; it cannot outlast the visit.
- **Art.** This is new canvas drawing in `ribbon-scene.mjs`, not reuse: Pip (not drawn at the gate today), his tail bow in each colour and a plain one, and the trough reflection for the mirror. The existing `bow(colour)` shape for Bramble’s hat can be reused for the bow’s outline; it falls back to red for unknown colours, so `plain` needs its own palette. No image or sound file is added.

**Reaction.** With a bow tied, Pip wears it in the gate’s ribbon picture and in the strip’s opening, and Bramble opens with a new line: “Pip won’t take it off. Can we make him a blue one?” She names the first colour, in `red`, `blue`, `gold` order, that is not the tied one and that `reach` says the current copy can make shine; if there is none, she names the first colour other than the tied one. What follows depends on `reach` for that colour:

- `'slide'`: nothing more.
- `'magpie'`: “The magpie might help.” Only said when lending a square can actually make that colour shine.
- `null` (the colour is not in the copy, as with six reds asked for blue, or no slide or lend makes it shine, as with an imported red, blue pair or a one- to three-square older tune): “Try my strip. It has every colour.” This offers Bramble’s strip; the player’s copy stays in reach.

Without a bow, the strip opens as on a first visit. None of these lines mention Bramble’s grandmother (§1).

**Fallback if review prefers no new field:** the bow lasts for the open visit only. Test 5 becomes “later”, carried by I2’s border repair (experiment 1’s sign), which is not built. Today the only other reader of the saved tune is the market gate (`square.mjs:111`), which ties and plays it.

## 7. Presentation, access and offline

- **Keyboard.** Tab order: Borrow Bramble’s strip, the squares, the aim buttons, Fold, Slide one, Slide back, Let the magpie visit (and Lend this one / Ask for it back when shown), Ask Pip to wag, Next square, Tie it on Pip (and the shining-colour choices when shown), Show me, Leave. When an action disables the focused control (for example Slide during a wag or while the magpie holds a square, or Lend this one after the magpie has its square), focus moves to the nearest enabled control in that order, never to the page body. This is the trial’s Loft finding applied here from the start.
- **Screen readers.** The strip is a list of colour words in order. Each fold announces its pairs, matches and knot in one sentence. Each slide announces the new first square.
- **Colour-independent.** Each colour also has a shape mark on its square (as I2 asks): red circle, blue triangle, gold diamond. Matches are announced by word and shape.
- **Touch.** Controls at least 44 CSS pixels; a nine-square strip fits a 320 px phone in one row at the existing ribbon square size or wraps to two.
- **Reduced motion.** Read from `prefers-reduced-motion`, as `ribbon-scene.mjs` does. The loop appears folded, with no bending animation. The wag takes one square and Next square does the rest (§4 step 8).
- **Silent.** Notes are the existing ribbon pitches through `audio.playSound`, under the world mute switch. Next square works the same muted. Every result is also on screen.
- **Offline.** No new image or sound file. New code: `bow-core.mjs`, the `attachBow` module, the Pip, tail-bow and trough drawing in `ribbon-scene.mjs` (§6) and a few strings in the ribbon content. List the modules in the offline build and regenerate the worker (`node scripts/build-world-offline.mjs`).
- **Leaving.** Closing the strip, the dialog or the farm drops the copy, slides, guess and magpie. Only the tied bow survives.

## 8. Five tests and the hard-prerequisite crosswalk

```text
Five tests:
1 need: Pip wants his tail tied with the player's own tune, and asks for a bow in a particular colour
2 handle: a copy of the saved tune (or Bramble's), slide it, fold it end to end, see which colours touch; lend the magpie a square to make a knot; wag to untie it backwards
3 demonstration: Bramble folds her own strip on a separate row, slides once and shows a different colour meeting itself. The player's copy is untouched
4 different use: the tune made for the gate's puzzle (pattern by repeat) is now read by pairs from both ends; later, slice: I2's border repair reads the same saved tune as a sign
5 lasts: mark story.bow (the colour on the bow tied on Pip) | reaction next visit Pip is wearing it and Bramble asks for a bow in another colour
```

Test 4’s later use needs its own spec. The teaching claim stays partial until a reviewer plays a linked return.

Candidates, checked against the pinned `curriculum/marble/dependencies.json`. **Complete chain**: every hard ancestor is supported here or by named earlier play. **Missing earlier ancestor**: a gap two or more edges back. **Missing immediate prerequisite**: a direct hard edge without support.

| Candidate | Strand family | Direct hard prerequisites | Class | Status here |
| --- | --- | --- | --- | --- |
| Patterns & Sequences `mt_WXW0hjNhph` | M5 | none (soft: counting in 2s `mt_nvdpxAJTBG`, rote counting `mt_M5PPDJStGm`) | Complete chain (root) | **Primary, as a different use.** The repeating unit the player built at the gate now decides what a fold does: alternating, two-and-one and three-colour units behave differently. |
| Odd and even numbers `mt_0u4KLbvBa1` | M2-I | Division as equal sharing `mt_LpSuPgL31x` | **Missing earlier ancestor** | **Touched.** The fold is a pairing test: an even strip pairs up, an odd one leaves a knot. The immediate prerequisite has Library practice (`equal-groups-ui.mjs`, `#cafe` and `#post` in `topic-coverage.csv`). Its own chain runs on to Subtraction `mt_zuKAX6lcYR` (Library practice), then How Many in Total? `mt_dmNvjroCPT` and One-to-one counting `mt_WcfaSfVT33`, both not yet mapped. No number words “odd” or “even” are taught here. |
| Lines of symmetry `mt_hR2Y7NhMSY` | M5-II | 2-D shapes `mt_hRZyKvz1KN`, Transformations on a grid `mt_SH7QgFl8-v` | Missing immediate prerequisites | **Not claimed.** The mirror joke is a strip that reads the same both ways, a one-dimensional reflection. The topic is about completing shapes across a mirror line, with two shape prerequisites this slice never touches. |
| Spotting Patterns `mt_wvcFlwOrDl` | L2 | none | Complete chain (root) | **Not claimed.** Left to I1’s L2-E2 (the ribbon pattern in the game box) at the same gate, so the two do not double-count. |

Only the odd-and-even row reaches outside M5, into M2 and M1. The slice teaches neither the words nor the counting chain; it gives a picture of pairing that a later M2 encounter can name.

**Spec 49 §5 encounter.** The teaching is the first fold of the player’s own tune and the named match. The contrast is a slide that changes which colour meets itself, and the first puzzle’s tune that never matches. Supported practice is the player’s own slides and guesses with Show me on hand. The new use is the magpie’s odd strip with its knot, and the mirror. The return is Pip wearing the bow and asking for another colour. Placement: Act II side visit at Bramble’s gate.

## 9. Checks (planned, synthetic farms only)

1. **Rule.** Every row of the §4 trace table in a new `test/world-bow-checks.mjs`. Over all 144 tunes `readRibbons` accepts, every slide of every copy returns pairs whose count is ⌊n/2⌋ and a knot exactly when n is odd; `lend` on one square returns it unchanged. For the 29 player-made tunes, every colour present can match by sliding, with the magpie allowed (independently rechecked count: 29 of 29; 28 without the magpie). On the intact two-and-one tunes among the 29, the rarer colour matches only on mirror folds. `reach` returns `null` for blue on six reds, for both colours of red, blue once, and on exactly 33 of the 144 tunes for some colour present.
2. **The tune is untouched.** Snapshot `round.ribbons`; open the strip, slide, fold, lend, wag, tie, leave; compare. Then change My tune and confirm the tied bow is unchanged.
3. **Magpie return.** Slide red, blue ×4 three times, lend a square, Ask for it back: the copy equals the three-slide copy before the loan. Slide one and Slide back are disabled while the square is lent.
4. **Farms and both mirror choices.** Farm A has My tune red, red, blue ×2, guesses gold, slides once to the mirror fold (red, blue, red, red, blue, red) and ties it choosing red. Farm C does the same with no guess and chooses blue. Farm B has no saved tune and borrows Bramble’s strip without tying. Reload offline: A’s Pip wears red and C’s wears blue, each with Bramble’s new line; B opens fresh with Bramble’s strip. Export A and C and restore each: the bow returns as chosen. In every case `story.bow` is exactly `'red'` or `'blue'` and the story gains no other key (no tune, slide or guess). No farm’s `ribbons`, offers or `canCelebrate` changes. A temporary visit that ties a bow shows no line promising it next time.
5. **Reaction help.** Bramble suggests the magpie only when `reach` says `'magpie'` (red, blue ×4 with a plain bow), and offers her strip when it says `null` (six reds with a red bow).
6. **Lenient read.** `story.bow` of an unknown string, a number or an object loads as no bow.
7. **Focus and manual stepping.** Keyboard-only through every control; after each action that disables the focused control, focus lands on an enabled control. With the world sound off, and again with reduced motion emulated, Next square steps the wag to the end, naming each colour, with no timer.
8. **Gate unchanged.** The three puzzles, My tune, the café counter and the birthday party’s own blue or gold bow behave as today (`node test/world-counter-checks.mjs` and the counter browser journey).
9. **Access.** Shape marks visible; screen-reader fold sentences; muted; 320 px portrait and short landscape.
10. **Gate.** `git diff --check`, `node scripts/build-learning-atlas.mjs --check`, world Node checks, a new bow browser journey, and `node scripts/build-world-offline.mjs --check` after regenerating the worker.

## 10. Research, pins and open questions

Refreshed 2026-12-15. Jane [`LESSONS.md` at `58b0436`](https://github.com/kentlangley/Jane/blob/58b0436a1a3ce9564f97bf97a5a795d7c4a99253/LESSONS.md), studied only: a worked example on a similar case, the learner’s work left alone (§5). Market drops not adopted. Marble [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), studied and paraphrased:

- **Patterns & Sequences.** Real understanding is seeing the unit that repeats, not just guessing what comes next; units longer than two (two-and-one, three different) matter because learners slide back to simple alternation. The fold makes the unit visible: different units give visibly different bows.
- **Odd and even numbers.** Define them by pairing: everything pairs, or one is left over. The knot is the one left over. The slice stops at the picture.
- **Lines of symmetry.** About finishing a shape across a mirror line and checking by folding. The fold check is borrowed as a feel, the topic is not claimed.

**From the model trial.** Kept: Codex’s winning pitch (tune into a bow, slide, fold, which colours touch, wag undoes it backwards, the optional magpie that borrows one square, working on a copy, lending a strip to visitors, giving back the only square); the revision to ask which *colour* will match; Opus’s mirror joke; Gemini’s explicit keyboard focus and still steps. Not claimed: detecting sleep or morning. **From PR 644.** The 29-tune and 144-tune classes, especially the first puzzle’s tune that never matches and the two-and-one tunes whose rarer colour needs the mirror. Recounted here; its code is not imported.

No upstream prose, code or data is incorporated. **Reused:** `ribbon-core.mjs`, the gate dialog and its picture, the saved tune, ribbon pitches. **New:** a fold rule, a strip, one story code, and canvas drawing of Pip, his tail bow and the trough.

**Out of scope.** No change to puzzles, My tune, `repeatPart`, `firstTangle` or `readRibbons`. No border repair (a separate I2 slice), no symmetry vocabulary, no number words, no saved slides or guesses, timer, medal, gate or mastery label.

**Open questions for review and the owner:**

1. **Which slice first at the gate?** I2 recommended the border repair first; the trial’s reader preferred this bow. They would read the same saved tune and can coexist. Recommendation: this bow first, because its return is Pip himself. It is not free of art: Pip, his tail bow and the trough are new canvas drawing (§6).
2. **The bow field.** Keep `story.bow` (recommended) or the visit-only fallback.
3. **The first puzzle’s tune.** Settled in review: the magpie is offered, and Bramble says why nothing matches only after the copy has been all the way round (§4 step 5).

Playtest question, from the trial: with sound off, does a player try another slide unprompted to change Pip’s bow?
