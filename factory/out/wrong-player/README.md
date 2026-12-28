# Wrong-player run, main 008737a (2026-12-22)

[`test/world-wrong-player-browser.py`](../../../test/world-wrong-player-browser.py) plays ten Willowbank encounters with 33 plausible mistakes listed in [`test/world-wrong-player-cases.json`](../../../test/world-wrong-player-cases.json) and records the reply each one gets in the real game (Chromium, muted, 390 × 844, touch). The suite checks for visible replies, filters stock phrases such as “Try again” and looks for each case’s cue as whole words. Within each encounter it compares the full wording against the other mistakes and one valid move, ignoring punctuation and case. These checks can miss differences in meaning. The scenarios come from LG-104 and LG-63. [Spec 666, test 3](../../../docs/specs/666-learning-in-the-world.md) covers optional demonstrations, which this run does not exercise.

## Result

All 33 mistakes passed the cue and distinct wording checks on this revision. Pip’s jug also checks that the reply repeats the child’s actual prediction. Reversing “higher” and “lower” used to pass because the explanations share the same arithmetic.

For a new encounter, start with two mistakes that need different advice and one valid move. Try swapping two recorded replies. If the check accepts the swap, find the detail that distinguishes the choices and check it alongside the reason. A separate reading of the replies still matters. A sentence can contain the right words and give bad advice.

To check the suite can fail, two replies were planted in a scratch copy and reverted: the lantern strip's tie reply changed to "Not quite. Try again." (caught as generic and as a lost cue) and Ember's uneven-plates reply changed to match the waiting-pile reply (caught as a lost cue and as a duplicate).

## Worth a look (no failures)

1. **Jug compare.** "Two quarters stand higher" and "two quarters stand lower" get the same reason sentence ("Baker’s marks are quarters. Two of them make one of Barn’s."), differing only in "You said higher/lower". The reason answers both, so the suite passes, but a child who thinks a quarter is a tiny piece gets no word aimed at that idea.
2. **Ember's order.** The order card names the symptom ("These plates don’t match.", "Some puffs are still waiting.") but not where, while Ember's free table says which plate to fix ("Pass one from plate 1"). Short is deliberate for this card; flagged only for the narrative designers.

Follow-up (LG-160): items 1 and 2 are now changed. Each jug guess gets its own opening sentence before the shared arithmetic (spec 679a), and the order card says "Some puffs are still waiting on the pile." and "These plates don’t match. Plate 2 has more than plate 1." (spec 679b). The tables below still record main 008737a.
3. **Missing costume.** A misfiled photo gets "Check the bow. Keep holding photo 1." That names the detail to compare, as spec 705 asks.

## Mistakes for Gemini's edge-case pass

Candidates not yet listed: ribbon cut with equal halves (1 : 1); jug flask with "two trips" chosen when one trip and a flask works; Ember's order with all six puffs on one plate; the garden duck report read with a dash as zero; marsh ledger asking for tree counts.

## Replies recorded

### lantern-sailing · Act IV, Paris archive, Gazette lantern strip

| Typical mistake | Reply the child sees |
|---|---|
| Names the first boat of the day, the reed boat, instead of the first boat after the bell. | That boat left before the bell. Compare its time with the other boat’s. |
| Marks only the two boats and leaves the bell out. | Mark the bell. The report counts from that sound. |
| Treats a boat stamped at the same time as the bell as leaving after it. | Those stamps show the same time. Which stamp comes later? |
| Names the last listed boat even though both left before a noon bell. | The bell rang at noon. The record stops there. Can we name the next boat yet? |
| (valid move, for contrast) | Apple boat takes the lanterns! The bell rang at 10 and that boat left at 11. |

### dispatch-headline · Act V, Paris archive, Gazette dispatch

| Typical mistake | Reply the child sees |
|---|---|
| Prints 'no reeds' as a plain fact when the keeper's note says reeds reached past the post. | The keeper reports reeds past the post at noon. Your line says the opposite. Check the note. |
| Credits the keeper with a 'no' the keeper never wrote. | The keeper reports reeds past the post. The word “no” turns that report upside down. |
| Prints the keeper's single report as plain fact with no name. | Who saw them? We have just one report. Name the person who sent it or check with someone else. |
| (valid move, for contrast) | Ready for print. We can report what the keeper said. We still need another witness to check it. |

### missing-date · Act V, Paris archive, Gazette fair pages

| Typical mistake | Reply the child sees |
|---|---|
| Files Mira's undated page on June 9 because the geese also appear on Dot's June 9 page. | Dot’s log goes on June 9. Only the geese link Mira’s page to June 9, and geese rushed past every day. |
| Asks for another undated page to settle the day. | Another page with no date still lacks a day. |
| Uses Dot's log, which has its own date, to date Mira's page. | Dot’s log has its own date. It cannot show Mira’s day. |
| Asks which day it was again when trying to find out why the geese ran. | The day is settled now. It still does not say why the geese ran. |
| (valid move, for contrast) | Dot’s log goes on June 9. Mira’s copy gives June 9 too. There could be two rushes that day. |

### cast-count · Act V, Paris archive, Gazette cast list

| Typical mistake | Reply the child sees |
|---|---|
| Asked which counts clash, picks the two fours instead of comparing counts at the same bell. | The rehearsal list names four actors. The usher counts four on stage at Tuesday’s first bell. Matching numbers count different things. The list can’t confirm the usher’s count. |
| Asks for Tuesday's ticket count to settle how many actors were on stage. | Twenty tickets tell us about the audience. Who counted the actors? |
| (valid move, for contrast) | Three and four at the same bell. Both can’t be the exact total. Which record could check it? |

### missing-costume · Act II, Story Loft, costume rack

| Typical mistake | Reply the child sees |
|---|---|
| Matches the cap but puts the checked bow in the dotted bow’s slot. | Check the bow. Keep holding photo 1. |
| After filing, picks a pair that is already on the rack as the missing outfit. | Already here · 4. Find the empty place. |
| Takes a photo for the pair the torn bow cannot make. | The checked bow won’t reach around the crown. Cross it out. |
| (valid move, for contrast) | Five outfits. The cap gets the torn bow all to itself. |

### ribbon-cut · Act III, Lake ferry floating market, cutting mat

| Typical mistake | Reply the child sees |
|---|---|
| Gives Pip three blocks and Dot two, reversing two-to-three. | The whole roll fits. The shares are swapped. Dot needs the longer bow. |
| Fills the roll but gives Pip twice Dot's share. | The whole roll fits. Pip has twice as much as Dot! Dot needs the longer bow. Pip gets two of five parts. |
| Keeps two-to-three but uses blocks too small for the roll. | The bows share it two to three. The drawing leaves ribbon over. Try changing the block size. |
| Keeps two-to-three but uses blocks too big for the roll. | The bows share it two to three. The drawing runs past the roll. Try changing the block size. |
| (valid move, for contrast) | Both bows fit! Pip gets 6 and Dot gets 9. The roll is 15 handspans long. |

### ember-supper · Act I, Willowbank, Ember's counter

| Typical mistake | Reply the child sees |
|---|---|
| Gives one plate two puffs and rings with four still on the pile. | Some puffs are still waiting. |
| Reads 'two each' as 'two plates' and puts three on each. | You gave more than two to a plate. |
| Shares all six but leaves the plates unequal. | These plates don’t match. |
| Reads 'two guests' as 'two each' and lays three plates. | There’s a plate with no guest. |
| (valid move, for contrast) | Toasty! |

### jug-flask · Act I, Farm, Pip's jug (Plan ahead)

| Typical mistake | Reply the child sees |
|---|---|
| Pours 450 mL and 200 mL into the 600 mL jug with no flask. | 9 + 4 = 13 marks. The jug holds 12. 50 mL spill. Try more room or two trips. |
| Takes the biggest flask to be safe. | 9 + 4 = 13 marks. The jug holds 12. The flask adds 2 marks. 50 mL to spare. Could Pip carry less? |
| Takes a flask smaller than the overflow. | 9 + 4 = 13 marks. The jug holds 12. The flask adds half a mark. 25 mL spill. Try more room or two trips. |
| (valid move, for contrast) | 9 + 4 = 13 marks. The jug holds 12. The flask adds one mark. The smallest flask that fits is 50 mL. |

### jug-compare · Act I, Farm, Pip's jug (Compare)

| Typical mistake | Reply the child sees |
|---|---|
| Says two of Baker's quarter marks stand higher than Barn's one half mark, counting marks. | Barn stops at 6 of 12. Baker stops at 6 of 12. Level. You said higher. Baker’s marks are quarters. Two of them make one of Barn’s. |
| Says Baker's two marks stand lower because a quarter is a small piece. | Barn stops at 6 of 12. Baker stops at 6 of 12. Level. You said lower. Baker’s marks are quarters. Two of them make one of Barn’s. |
| (valid move, for contrast) | Barn stops at 6 of 12. Baker stops at 6 of 12. Level. Just as you said. |

### marsh-ledger · Act IV, Willowbank, Hollis's ledger

| Typical mistake | Reply the child sees |
|---|---|
| Puts year 27 before year 22. | Year 27 is 5 years after year 22. Try the other page first. Bigger year numbers come later. |
| Calls the draining the proven cause because the high mark came after it. | Look again at year 22. They straightened the brook that same year. Two changes came together, so the ledger cannot tell which one raised the water, or if rain did. |
| Asks for rain notes to compare post heights. | Rain notes show rain, not heights on the post. Compare the rain itself, or ask for post marks. |
| Asks for the apple harvest to explain the water. | Apples and trees tell us about the orchard, not the water. Pick a record of rain or of the brook. |
| (valid move, for contrast) | Compare storms before and after the work. Did the rain change too? We still can’t separate draining the marsh from straightening the brook. If more rain fell after year 22, rain could explain some of the rise. |
