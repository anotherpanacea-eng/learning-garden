VAR barn_mended = false
VAR school = ""

-> start

=== start ===
{ school != "":
  -> magic_woods
- else:
  { barn_mended:
    -> dry_woods
  - else:
    -> damp_woods
  }
}

=== damp_woods ===
Soft moss, fallen acorns, and silver mushrooms hiding beneath the pine roots! #speaker:wick #line:woods.damp_1
+ [Are the mushrooms safe to pick? #line:woods.choice.pick]
  -> mushroom_tip
+ [Why is the path so quiet? #line:woods.choice.quiet]
  -> quiet_tip

=== mushroom_tip ===
Only the spotted ones beside the mossy stones — tuck them neatly in your bag for the village shops. #speaker:wick #line:woods.damp_pick
-> END

=== quiet_tip ===
Everyone is checking their roofs after the storm. Even the owls tucked their feathers dry. #speaker:wick #line:woods.damp_quiet
-> END

=== dry_woods ===
The wind died down through the pines. Follow my bell whenever you want a stroll through the trees. #speaker:wick #line:woods.dry_1
-> END

=== magic_woods ===
Your magic glows faintly along the moss! Come back to the cauldron anytime to play shadows on the wall. #speaker:wick #line:woods.magic_1
-> END
