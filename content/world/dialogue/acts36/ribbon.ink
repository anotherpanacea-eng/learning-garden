VAR act_3_started = false
VAR act_4_started = false
VAR act_4_plan = ""
VAR act_6_ended = false

-> start

=== start ===
{ act_6_ended:
  -> act_6
- else:
  { act_4_started:
    -> act_4
  - else:
    { act_3_started:
      -> act_3_active
    - else:
      -> act_3_quiet
    }
  }
}

=== act_3_quiet ===
Faded ribbons still flutter along the high pasture gate, waiting for an upstream walk. #speaker:bramble #line:a36.ribbon.act3_quiet
-> END

=== act_3_active ===
My grandmother's ribbons mark the high ridge path down to the ford — forty-five minutes from the gate, though the crossing itself means wet feet and is only safe in dry summer weather. #speaker:bramble #line:a36.ribbon.act3_1
+ [Why not take the shortcut by the brook? #line:a36.ribbon.choice.shortcut]
  -> shortcut_note
+ [Can I help tie fresh ribbons? #line:a36.ribbon.choice.tie]
  -> tie_note

=== shortcut_note ===
The low path is quick when it’s dry. One storm can make the stones slick and the water deep. #speaker:bramble #line:a36.ribbon.act3_shortcut
-> END

=== tie_note ===
Gladly! One fresh knot at the cut fork keeps travelers on the ridge approach until they reach the summer crossing. #speaker:bramble #line:a36.ribbon.act3_tie
-> END

=== act_4 ===
{ act_4_plan != "":
  Our meeting plan is pinned on the board now, and the ribbons still mark the high ridge approach — though any parcel that must stay dry still takes the bridge road in rain. #speaker:bramble #line:a36.ribbon.act4_planned
- else:
  Wait before flooding the low fields! The orchard keeper’s trees grow right along that slope. Let us talk honestly at the meeting. #speaker:bramble #line:a36.ribbon.act4_1
}
-> END

=== act_6 ===
Blue, gold, and red ribbons wave along all three Ways now — every traveler can read the road in any season. #speaker:bramble #line:a36.ribbon.act6_1
-> END
