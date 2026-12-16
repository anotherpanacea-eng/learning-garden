VAR act_3_started = false
VAR act_6_started = false
VAR act_6_warned = false

-> start

=== start ===
{ act_6_warned:
  -> act_6_after
- else:
  { act_6_started:
    -> act_6_warn
  - else:
    -> act_3
  }
}

=== act_3 ===
Welcome upstream! Bring your apple seedlings in neat bundles of four and compare notes on our river post. #speaker:nuria #line:a36.vadoalto.act3_1
+ [How high did the storm reach here? #line:a36.vadoalto.choice.storm]
  -> storm_post
+ [Will you visit Willowbank's orchard? #line:a36.vadoalto.choice.visit]
  -> orchard_visit

=== storm_post ===
Our painted gauge showed every big rain by decade — I copied the tally onto a clean card for Willowbank. #speaker:nuria #line:a36.vadoalto.act3_storm
-> END

=== orchard_visit ===
Yes! I want to see those damp reeds growing at the bottom of your low corner. #speaker:nuria #line:a36.vadoalto.act3_visit
-> END

=== act_6_warn ===
Heavy rain is filling the upper gorge! Send the warning downstream to Willowbank and Les Saules right away! #speaker:nuria #line:a36.vadoalto.act6_warn
-> END

=== act_6_after ===
The warning boat beat the crest! Now our weekly trade parcels run smoothly both ways. #speaker:nuria #line:a36.vadoalto.act6_after
-> END
