VAR act_4_started = false
VAR act_6_started = false
VAR act_6_warned = false

-> start

=== start ===
{ act_6_warned:
  -> act_6_after
- else:
  { act_6_started:
    -> act_6_prep
  - else:
    { act_4_started:
      -> act_4
    - else:
      -> act_3
    }
  }
}

=== act_3 ===
Vadoalto's grain sacks keep the millstones humming every market week. #speaker:miller #line:a36.mill.act3_1
-> END

=== act_4 ===
Hollis kept forty years of flood marks on these stone pillars — compare the dates carefully before blaming the rain alone! #speaker:miller #line:a36.mill.act4_1
+ [What changed around Year Twenty-Two? #line:a36.mill.choice.year22]
  -> year22_note
+ [Does the mill need flood boards? #line:a36.mill.choice.boards]
  -> boards_note

=== year22_note ===
The marsh was drained into the low fields that season, and the water had nowhere soft left to pause. #speaker:miller #line:a36.mill.act4_year22
-> END

=== boards_note ===
It takes a full hour to set the timber boards before high water reaches the wheel. #speaker:miller #line:a36.mill.act4_boards
-> END

=== act_6_prep ===
If high water arrives at six, our boards must be bolted in by five! Let us get the flour up to the loft. #speaker:miller #line:a36.mill.act6_prep
-> END

=== act_6_after ===
Warned in time! The flour stayed dry in the loft and the wheel turns clear again. #speaker:miller #line:a36.mill.act6_after
-> END
