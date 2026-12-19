VAR mail_delivered = false
VAR story_page = false

-> start

=== start ===
{ mail_delivered:
  -> ferry_mail_done
- else:
  { story_page:
    -> ferry_page
  - else:
    -> ferry_shore
  }
}

=== ferry_shore ===
The little skiff bobs at the jetty, waiting for a dry patch and a bright pennant! #speaker:otter #line:ferry.shore_1
+ [What is out on the island? #line:ferry.choice.island]
  -> island_hint
+ [Who waits by the landing? #line:ferry.choice.dot]
  -> dot_landing

=== island_hint ===
Tall reeds, warm stones, and a nest that hums softly when the wind is calm. #speaker:otter #line:ferry.shore_island
-> END

=== dot_landing ===
Dot’s been down to the jetty twice to see if I’ve brought any letters from downriver. #speaker:otter #line:ferry.shore_dot
-> END

=== ferry_page ===
I’ve saved you the front seat. Once the skiff floats, we can cross to the island. #speaker:otter #line:ferry.page_1
-> END

=== ferry_mail_done ===
I got the letter safe and dry. Now the ferry flag flies high over the crossing. #speaker:dot #line:ferry.mail_1
-> END
