VAR act_3_started = false
VAR act_6_started = false
VAR act_6_warned = false
VAR act_6_journey = false

-> start

=== start ===
{ act_6_journey:
  -> act_6_heron
- else:
  { act_6_warned:
    -> act_6_warned_beat
  - else:
    { act_6_started:
      -> act_6_plan
    - else:
      { act_3_started:
        -> act_3_active
      - else:
        -> act_3_quiet
      }
    }
  }
}

=== act_3_quiet ===
The stone quay is quiet today; bring a letter downstream whenever Willowbank begins the river exchange. #speaker:leon #line:a36.saules.act3_quiet
-> END

=== act_3_active ===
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

=== act_6_warned_beat ===
Your warning arrived before dawn! The boats are tied high and dry until the water drops. #speaker:leon #line:a36.saules.act6_warned
-> END

=== act_6_heron ===
Word reached Les Saules that your first parcel sailed upriver to Vadoalto! And this morning a tall grey heron walked right along our landing path. #speaker:leon #line:a36.saules.act6_after
-> END
