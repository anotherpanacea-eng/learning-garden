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
We grind grain from Vadoalto every market week. You can hear the stones from the road. #speaker:miller #line:a36.mill.act3_1
-> END

=== act_4 ===
The Gazette says I blamed the storm. Hollis kept forty years of flood marks on these pillars. Let’s compare the dates first. #speaker:miller #line:a36.mill.act4_1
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
High water reaches the mill at six, so we must start setting the timber boards no later than five! Let us lift the flour to the loft. #speaker:miller #line:a36.mill.act6_prep
-> END

=== act_6_after ===
Your warning came in time to haul the flour up to the loft. It’s dry, and the wheel’s turning again. #speaker:miller #line:a36.mill.act6_after
-> END
