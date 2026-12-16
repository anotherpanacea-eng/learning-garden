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
Soft moss, fallen acorns, and pretend potion mushrooms glowing beneath the pine roots! #speaker:guide #line:woods.damp_1
+ [Are these mushrooms for the cauldron? #line:woods.choice.pick]
  -> mushroom_tip
+ [Why is the path so quiet? #line:woods.choice.quiet]
  -> quiet_tip

=== mushroom_tip ===
Yes — in this pretend village game you can tap the glowing mushrooms for potion recipes, while in real life you never pick or eat wild mushrooms without a grown-up expert. #speaker:guide #line:woods.damp_pick
-> END

=== quiet_tip ===
Everyone is checking their roofs after the storm. Even the owls tucked their feathers dry. #speaker:guide #line:woods.damp_quiet
-> END

=== dry_woods ===
The wind died down through the pines. Follow the lantern bell whenever you want a stroll through the trees. #speaker:guide #line:woods.dry_1
-> END

=== magic_woods ===
Your magic glows faintly along the moss! Come back to the cauldron anytime to play shadows on the wall. #speaker:guide #line:woods.magic_1
-> END
