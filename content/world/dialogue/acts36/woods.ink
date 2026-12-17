VAR act_4_started = false
VAR act_5_started = false
VAR act_6_warned = false

-> start

=== start ===
{ act_6_warned:
  -> act_6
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

=== act_3 ===
When the valley turns to mud, take the high ridge through the pines. It stays dry. #speaker:guide #line:a36.woods.act3_1
+ [Does the high path meet Bramble's ribbons? #line:a36.woods.choice.ribbons]
  -> ribbon_link
+ [Are the owls watching the brook? #line:a36.woods.choice.owls]
  -> owl_watch

=== ribbon_link ===
Yes! Follow the faded ribbons up from the gate whenever the low ford rises. #speaker:guide #line:a36.woods.act3_ribbons
-> END

=== owl_watch ===
They hear the rain upstream long before the first drops reach our roof. #speaker:guide #line:a36.woods.act3_owls
-> END

=== act_4 ===
See how the leaves hold the rain in little cups? It takes longer to reach the slope below. #speaker:guide #line:a36.woods.act4_1
-> END

=== act_5 ===
Tonight the sky above the clearing is crisp enough for a sky-watching circle! #speaker:guide #line:a36.woods.act5_1
-> END

=== act_6 ===
After the long rain, the pine trails smell fresh and the brook is singing steadily again. #speaker:guide #line:a36.woods.act6_1
-> END
