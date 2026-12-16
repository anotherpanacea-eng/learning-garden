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
Nuria sent dark honey for the café counter, and everyone is trading stories from up and down the river! #speaker:ember #line:a36.cafe.act3_1
+ [What is pinned to the library door? #line:a36.cafe.choice.door]
  -> door_note
+ [When does the town meeting begin? #line:a36.cafe.choice.meeting]
  -> meeting_note

=== door_note ===
We will pin our first guess there as soon as Page Four dries out. #speaker:dot #line:a36.cafe.act3_door
-> END

=== meeting_note ===
Right after we check Hollis's ledger, the orchard trays, and the newspaper headlines. #speaker:dot #line:a36.cafe.act3_meeting
-> END

=== act_4 ===
The town meeting table has three plans: the Wall, the Sponge, or Some of Each — and the dragons' roost depends on our choice too. #speaker:dot #line:a36.cafe.act4_1
-> END

=== act_5 ===
Our community paper and travelling show notes fill the back booth — pick whichever question you want to keep! #speaker:mira #line:a36.cafe.act5_1
-> END

=== act_6 ===
Hollis's letter rests beside the supper bread. We read it together while the lanterns glowed over the bridge. #speaker:dot #line:a36.cafe.act6_1
-> END
