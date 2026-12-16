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
History shelves stay clearly labelled apart from Willowbank tales — bring your questions whenever the town disagrees! #speaker:lucie #line:a36.paris.act3_1
-> END

=== act_4 ===
The Willowbank Gazette printed two loud headlines, yet our real 1910 Paris photograph cannot settle a fictional village debate. #speaker:lucie #line:a36.paris.act4_1
+ [What CAN the Paris photograph show? #line:a36.paris.choice.photo]
  -> photo_fact
+ [How should we write an exhibit label? #line:a36.paris.choice.label]
  -> label_fact

=== photo_fact ===
Only what is visible on the print: flooded street, rowboat, wooden railing, and neighbours watching from upper windows. #speaker:lucie #line:a36.paris.act4_photo
-> END

=== label_fact ===
State what the source directly shows, separate observation from guess, and keep the real credit line beside the image. #speaker:lucie #line:a36.paris.act4_label
-> END

=== act_5 ===
Welcome to the project desk! Whatever you build in Act Five, write clearly what it shows and where its limits begin. #speaker:lucie #line:a36.paris.act5_1
-> END

=== act_6 ===
All six Keeper pages sit together now, and the real archive remains open for the next reader who walks across the bridge. #speaker:lucie #line:a36.paris.act6_1
-> END
