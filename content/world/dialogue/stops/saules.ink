VAR quay_kept = false
VAR mail_delivered = false

-> start

=== start ===
{ quay_kept:
  -> saules_kept
- else:
  { mail_delivered:
    -> saules_mail
  - else:
    -> saules_arrive
  }
}

=== saules_arrive ===
Welcome to Les Saules! My bell boat waits below the painted house signs along the quay. #speaker:leon #line:saules.arrive_1
+ [How do you find the right window? #line:saules.choice.window]
  -> window_clue
+ [Is that Pip's postcard? #line:saules.choice.postcard]
  -> postcard_clue

=== window_clue ===
Every parcel names a house sign — loaf, flower, or moon — and whether to ring above or below. #speaker:leon #line:saules.arrive_window
-> END

=== postcard_clue ===
Pip loves drawing the quay! Ring the boat bell whenever you have a picture to deliver. #speaker:leon #line:saules.arrive_postcard
-> END

=== saules_mail ===
News travels quickly downstream! Dot's ferry flag is easy to spot from our bend in the river. #speaker:leon #line:saules.mail_1
-> END

=== saules_kept ===
Your picture is hanging right in the window above the quay! The neighbours smile every time the boat passes. #speaker:leon #line:saules.kept_1
-> END
