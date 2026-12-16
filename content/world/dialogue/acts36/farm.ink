VAR act_3_started = false
VAR act_4_started = false
VAR act_5_started = false
VAR act_6_ended = false

-> start

=== start ===
{ act_6_ended:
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
Three pages are dry on the farmhouse table, and Vadoalto's boats are waiting by the landing! #speaker:pip #line:a36.farm.act3_1
+ [Who wrote the dry pages? #line:a36.farm.choice.hollis]
  -> hollis_clue
+ [Let us pack seedlings for the river. #line:a36.farm.choice.pack]
  -> pack_seedlings

=== hollis_clue ===
Page Three will tell us once the river exchange comes home across Willow Bridge. #speaker:pip #line:a36.farm.act3_hollis
-> END

=== pack_seedlings ===
Four apple seedlings in each bundle! Nuria wants to compare wet-ground and dry-ground roots. #speaker:pip #line:a36.farm.act3_pack
-> END

=== act_4 ===
The town has two stories about the flood, and everyone keeps checking the low orchard corner. #speaker:pip #line:a36.farm.act4_1
-> END

=== act_5 ===
Now it is our turn to keep a question of our own — make something, change it, and write down its limit. #speaker:pip #line:a36.farm.act5_1
-> END

=== act_6 ===
Willowbank, by Willow Brook. The Ways are open, and a newcomer is walking up to the bridge! #speaker:pip #line:a36.farm.act6_1
-> END
