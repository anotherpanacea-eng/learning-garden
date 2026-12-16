VAR story_page = false
VAR story_celebrated = false

-> start

=== start ===
{ story_celebrated:
  -> paris_celebrated
- else:
  { story_page:
    -> paris_page
  - else:
    -> paris_stall
  }
}

=== paris_stall ===
Mind the cat asleep on the ledger! Here at the bookstall we keep photographs and dates from real rivers far away. #speaker:lucie #line:paris.stall_1
+ [Is Paris near Willowbank? #line:paris.choice.where]
  -> paris_where
+ [Can I use the magnifying glass? #line:paris.choice.glass]
  -> paris_glass

=== paris_where ===
No — Paris is a real city far across the map, and our 1910 flood photograph is real history, kept separate from Willowbank tales. #speaker:lucie #line:paris.stall_where
-> END

=== paris_glass ===
Of course! Look for the boat, the wooden railing, and the faces watching from the windows. #speaker:lucie #line:paris.stall_glass
-> END

=== paris_page ===
Bring your questions from Willowbank whenever you like — comparing a real picture with a date card tells you what each clue can answer. #speaker:lucie #line:paris.page_1
-> END

=== paris_celebrated ===
The whole valley is asking how rivers behave! My archive shelves stay open for every chapter ahead. #speaker:lucie #line:paris.celebrated_1
-> END
