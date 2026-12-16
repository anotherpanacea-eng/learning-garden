VAR act_3_started = false
VAR act_6_started = false
VAR act_6_warned = false

-> start

=== start ===
{ act_6_warned:
  -> act_6_after
- else:
  { act_6_started:
    -> act_6_plan
  - else:
    -> act_3
  }
}

=== act_3 ===
Letters drift both ways down the river now! Compare our words for water, bridge, and river on the post board. #speaker:leon #line:a36.saules.act3_1
+ [Does a wall upstream affect Les Saules? #line:a36.saules.choice.wall]
  -> wall_note
+ [How fast does the bell boat reach Willowbank? #line:a36.saules.choice.boat]
  -> boat_note

=== wall_note ===
Whatever speeds up the brook in Willowbank reaches our stone quay sooner — keep us in your letters! #speaker:leon #line:a36.saules.act3_wall
-> END

=== boat_note ===
Three hours upstream against the current, and brisk coming home with the tide. #speaker:leon #line:a36.saules.act3_boat
-> END

=== act_6_plan ===
We are ready for the first weekly parcel exchange — just tell us which route stays dry in rain! #speaker:leon #line:a36.saules.act6_plan
-> END

=== act_6_after ===
Your warning arrived before dawn! After the rain cleared, a tall grey heron walked right along our landing path. #speaker:leon #line:a36.saules.act6_after
-> END
