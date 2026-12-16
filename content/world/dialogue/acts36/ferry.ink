VAR act_3_started = false
VAR act_6_started = false
VAR act_6_warned = false

-> start

=== start ===
{ act_6_warned:
  -> act_6_hatched
- else:
  { act_6_started:
    -> act_6_routes
  - else:
    { act_3_started:
      -> act_3_active
    - else:
      -> act_3_quiet
    }
  }
}

=== act_3_quiet ===
The river landing is calm today; once the upstream boats arrive we can set out the trade tray. #speaker:otter #line:a36.ferry.act3_quiet
-> END

=== act_3_active ===
Boats from Vadoalto tied up right beside my skiff! Trade rates are written clearly on the wooden tray. #speaker:otter #line:a36.ferry.act3_1
+ [How many apples trade for a loaf? #line:a36.ferry.choice.rate]
  -> rate_note
+ [Is the island nest still warm? #line:a36.ferry.choice.nest]
  -> nest_note

=== rate_note ===
Five apples for one big round loaf — check the baskets carefully so both banks leave happy. #speaker:otter #line:a36.ferry.act3_rate
-> END

=== nest_note ===
Warm and humming softly through the reeds! Whatever happens in the valley, we will keep watch over it. #speaker:otter #line:a36.ferry.act3_nest
-> END

=== act_6_routes ===
A courier leaving at nine for three hours each way returns at fifteen hundred — and in heavy rain only the bridge road keeps parcels dry! #speaker:otter #line:a36.ferry.act6_routes
-> END

=== act_6_hatched ===
Come quick to the island! After the long rain, the dragon egg has hatched and a tiny dragon is peeking over the reeds! #speaker:otter #line:a36.ferry.act6_hatched
-> END
