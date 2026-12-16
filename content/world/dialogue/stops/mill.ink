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
The brook ran fast after the rain, and the mill's little footbridge needs a sturdy plank! #speaker:dot #line:mill.busy_1
+ [Does the plank need to fit exact? #line:mill.choice.fit]
  -> plank_exact
+ [What are you stitching by the wheel? #line:mill.choice.dot]
  -> dot_sewing

=== plank_exact ===
A board that reaches both banks works fine — even a longer plank lets the cart roll safely across. #speaker:dot #line:mill.busy_fit
-> END

=== dot_sewing ===
A gold pennant for Otter's ferry boat, right beside the turning wheel! #speaker:dot #line:mill.busy_dot
-> END

=== mill_ready ===
The wheel is turning steady again. Lay a plank on the marks whenever a new cart load arrives. #speaker:dot #line:mill.ready_1
-> END

=== mill_page ===
We checked the mill boards against the old map! The brook used to spread wide across the lower grass. #speaker:dot #line:mill.page_1
-> END
