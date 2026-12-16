VAR barn_mended = false

-> start

=== start ===
{ barn_mended:
  -> mended
- else:
  -> unmended
}

=== mended ===
The barn roof holds tight in the wind. Thank you for mending it! #speaker:barn #line:barn.mended_hi
-> END

=== unmended ===
Can you help mend my barn roof before the next rain? #speaker:barn #line:barn.ask
+ [What happened to the roof? #line:barn.choice.what_happened]
  -> storm_story
+ [I can help right now. #line:barn.choice.can_help]
  -> direct_help

=== storm_story ===
The dragons knocked our roof loose in the storm last night. #speaker:barn #line:barn.storm_1
Everything inside is safe, but the rafters need a quick patch. #speaker:barn #line:barn.storm_2 #event:open.barn_request
-> END

=== direct_help ===
That would be wonderful! The recipe card is right here. #speaker:barn #line:barn.direct #event:open.barn_request
-> END
