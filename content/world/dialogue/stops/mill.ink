VAR barn_mended = false
VAR story_page = false

-> start

=== start ===
{ story_page:
  -> mill_page
- else:
  { barn_mended:
    -> mill_ready
  - else:
    -> mill_busy
  }
}

=== mill_busy ===
The brook ran fast after the rain, and the little footbridge needs a sturdy plank! #speaker:miller #line:mill.busy_1
+ [Does the plank need to fit exact? #line:mill.choice.fit]
  -> plank_exact
+ [Is Dot here with her sewing? #line:mill.choice.dot]
  -> dot_sewing

=== plank_exact ===
A board that reaches both banks works fine — even a longer plank lets the cart roll safely across. #speaker:miller #line:mill.busy_fit
-> END

=== dot_sewing ===
Right beside the wheel, stitching a gold pennant for Otter's ferry boat! #speaker:dot #line:mill.busy_dot
-> END

=== mill_ready ===
The wheel is turning steady again. Lay a plank on the marks whenever a new cart load arrives. #speaker:miller #line:mill.ready_1
-> END

=== mill_page ===
I checked the mill boards against the old map! The brook used to spread wide across the lower grass. #speaker:miller #line:mill.page_1
-> END
