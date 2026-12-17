VAR story_page = false
VAR story_birthday = false
VAR story_celebrated = false

-> start

=== start ===
{ story_celebrated:
  -> cafe_celebrated
- else:
  { story_birthday:
    -> cafe_after_party
  - else:
    { story_page:
      -> cafe_gathering
    - else:
      -> cafe_morning
    }
  }
}

=== cafe_morning ===
Plates are clinking in the kitchen, and I am looking for Duckling under every tin! #speaker:baker #line:cafe.morning_1
+ [Where is Duckling hiding? #line:cafe.choice.duckling]
  -> duckling_clue
+ [Who runs the Story Loft upstairs? #line:cafe.choice.loft]
  -> loft_clue

=== duckling_clue ===
Duckling loves a warm corner. Before I start baking, could you check under the bowl, behind the biscuit tin and inside my big flour hat? #speaker:baker #line:cafe.morning_duckling
-> END

=== loft_clue ===
Dot and Mira! Climb up whenever you like to swap cues or try the stage lamps. #speaker:baker #line:cafe.morning_loft
-> END

=== cafe_gathering ===
My birthday cups are all in a row. I keep straightening them. The Loft curtain’s stitched, too. #speaker:ember #line:cafe.gathering_1
+ [Can I help with the drinks tray? #line:cafe.choice.drinks]
  -> drinks_note
+ [Tell me about the evening show. #line:cafe.choice.show]
  -> show_note

=== drinks_note ===
One batch serves two guests. Keep the jars separate. 100 mL of cloud-water and 150 mL of star-water. #speaker:ember #line:cafe.gathering_drinks
-> END

=== show_note ===
Come upstairs for rehearsal. Will you give me my cue to bow? I want to see where the flying hat lands. #speaker:mira #line:cafe.gathering_show
-> END

=== cafe_after_party ===
My birthday ribbon is tied right to the chair! Thank you for bringing your tray idea to the café. #speaker:ember #line:cafe.birthday_1
-> END

=== cafe_celebrated ===
The town supper filled every bench, and everyone wants to hear where Willow Brook goes next. #speaker:dot #line:cafe.celebrated_1
-> END
