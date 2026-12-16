VAR barn_mended = false
VAR story_page = false
VAR story_celebrated = false

-> start

=== start ===
{ story_celebrated:
  -> after_supper
- else:
  { story_page:
    -> page_open
  - else:
    { barn_mended:
      -> after_barn
    - else:
      -> morning_storm
    }
  }
}

=== morning_storm ===
The roof planks rattled all night, and my lantern paper nearly blew down the lane! #speaker:pip #line:farm.storm_1
+ [Where did the dragons go? #line:farm.choice.dragons]
  -> dragon_rumour
+ [Let us mend the barn first. #line:farm.choice.mend]
  -> mend_plan

=== dragon_rumour ===
Over toward the lake, trailing little puffs of warm ash! #speaker:pip #line:farm.storm_dragons
Dot says we should patch the rafters before the next shower arrives. #speaker:pip #line:farm.storm_dot #event:open.barn_request
-> END

=== mend_plan ===
Good idea! Two moonpetals, one acorn, and half a jug of water in the pot. #speaker:pip #line:farm.storm_recipe #event:open.barn_request
-> END

=== after_barn ===
Dry rafters at last! My lantern paper is safe, and look what washed up by the gate. #speaker:pip #line:farm.dry_1
+ [What washed up? #line:farm.choice.parcel]
  -> parcel_hint
+ [Shall we light a lantern? #line:farm.choice.lantern]
  -> lantern_hint

=== parcel_hint ===
A damp oilcloth parcel tied with string! Open Pip's parcel whenever you want to dry it and see what is inside. #speaker:pip #line:farm.dry_parcel
-> END

=== lantern_hint ===
Yes! Pick a bright sheet of paper and carry our light down to Willowbank café. #speaker:pip #line:farm.dry_lantern
-> END

=== page_open ===
Page One is dry on the table! Every neighbour in the valley has a story for the gathering. #speaker:pip #line:farm.page_1
Dot is watching sparrows on the garden rail if you want to help keep her week's notes. #speaker:pip #line:farm.page_2
-> END

=== after_supper ===
What a supper! The lanterns stayed lit past dusk, and a sealed letter from Vadoalto is waiting. #speaker:pip #line:farm.celebrated_1
-> END
