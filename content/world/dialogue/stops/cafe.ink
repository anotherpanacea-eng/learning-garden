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
Plates are clinking in the kitchen, and the baker is looking for Duckling under every tin! #speaker:baker #line:cafe.morning_1
+ [Where is Duckling hiding? #line:cafe.choice.duckling]
  -> duckling_clue
+ [Who runs the Story Loft upstairs? #line:cafe.choice.loft]
  -> loft_clue

=== duckling_clue ===
Check the bowl, the biscuit tin, and the big flour hat — Duckling loves a warm corner. #speaker:baker #line:cafe.morning_duckling
-> END

=== loft_clue ===
Dot and Mira! Climb up whenever you like to swap cues or try the stage lamps. #speaker:baker #line:cafe.morning_loft
-> END

=== cafe_gathering ===
Ember's birthday cups are lined up on the counter, and the Story Loft curtain is stitched. #speaker:ember #line:cafe.gathering_1
+ [Can I help with the drinks tray? #line:cafe.choice.drinks]
  -> drinks_note
+ [Tell me about the evening show. #line:cafe.choice.show]
  -> show_note

=== drinks_note ===
Two guests share one batch: a hundred millilitres of cloud-water and a hundred and fifty of star-water, kept in separate jars. #speaker:ember #line:cafe.gathering_drinks
-> END

=== show_note ===
Mira keeps bowing too early in rehearsal! Pip says the ducks laugh either way. #speaker:mira #line:cafe.gathering_show
-> END

=== cafe_after_party ===
My birthday ribbon is tied right to the chair! Thank you for bringing your tray idea to the café. #speaker:ember #line:cafe.birthday_1
-> END

=== cafe_celebrated ===
The town supper filled every bench, and everyone wants to hear where Willow Brook goes next. #speaker:dot #line:cafe.celebrated_1
-> END
