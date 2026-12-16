VAR story_page = false
VAR story_celebrated = false

-> start

=== start ===
{ story_celebrated:
  -> marsh_celebrated
- else:
  { story_page:
    -> marsh_page
  - else:
    -> marsh_quiet
  }
}

=== marsh_quiet ===
Shh — stand still by the water! A tall grey heron is counting ripples beside the flood post. #speaker:dot #line:marsh.quiet_1
+ [What is the wooden post for? #line:marsh.choice.post]
  -> post_info
+ [Will the heron fly away? #line:marsh.choice.heron]
  -> heron_info

=== post_info ===
It shows how high Willow Brook rose in the morning and how far it settled by afternoon. #speaker:dot #line:marsh.quiet_post
-> END

=== heron_info ===
Not if you step softly! Try lifting one foot or spreading your arms and watch the reflection. #speaker:dot #line:marsh.quiet_heron
-> END

=== marsh_page ===
Page One calls this low corner the Sponge! Look closely at the reeds and the damp waterline marks. #speaker:dot #line:marsh.page_1
-> END

=== marsh_celebrated ===
Even after the dry week, the marsh soil stays cool and springy beneath our boots. #speaker:dot #line:marsh.celebrated_1
-> END
