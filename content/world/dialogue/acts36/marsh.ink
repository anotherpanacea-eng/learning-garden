VAR act_4_started = false
VAR act_5_started = false
VAR act_6_warned = false
VAR act_6_journey = false

-> start

=== start ===
{ act_6_journey:
  -> act_6_hollis
- else:
  { act_6_warned:
    -> act_6_rain
  - else:
    { act_5_started:
      -> act_5
    - else:
      { act_4_started:
        -> act_4
      - else:
        -> act_3
      }
    }
  }
}

=== act_3 ===
Green reeds are springing back along the damp ditch — Nuria says they only grow where water likes to linger. #speaker:dot #line:a36.marsh.act3_1
-> END

=== act_4 ===
Try our two water trays side by side: same size, same starting water, same new rain — only the top cover changes! #speaker:dot #line:a36.marsh.act4_1
+ [Why keep the rain equal on both trays? #line:a36.marsh.choice.fair]
  -> fair_note
+ [Can a tray tell us when real floods arrive? #line:a36.marsh.choice.limit]
  -> limit_note

=== fair_note ===
If we change only the cover, we know the cover caused the difference in stored water and runoff. #speaker:dot #line:a36.marsh.act4_fair
-> END

=== limit_note ===
No — a tray model has no real river or clock. It helps us ask a sharper question, not predict a storm. #speaker:dot #line:a36.marsh.act4_limit
-> END

=== act_5 ===
Keep watching the water marks and note what our simple notebook still cannot tell us. #speaker:dot #line:a36.marsh.act5_1
-> END

=== act_6_rain ===
The long rain is easing at last, and our warning reached every landing down the brook. #speaker:dot #line:a36.marsh.act6_rain
-> END

=== act_6_hollis ===
After the first parcel sailed, Hollis stood right by this flood post and smiled: warned in time. #speaker:narrator #line:a36.marsh.act6_1
-> END
