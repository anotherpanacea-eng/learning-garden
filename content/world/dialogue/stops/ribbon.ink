VAR story_page = false
VAR story_market = false

-> start

=== start ===
{ story_market:
  -> ribbon_market
- else:
  { story_page:
    -> ribbon_page
  - else:
    -> ribbon_open
  }
}

=== ribbon_open ===
Blue, gold, and crimson ribbons — all tangled after last night's breeze! #speaker:bramble #line:ribbon.open_1
+ [What are the ribbons for? #line:ribbon.choice.why]
  -> ribbon_purpose
+ [Is that a magpie on the fence? #line:ribbon.choice.magpie]
  -> ribbon_magpie

=== ribbon_purpose ===
My grandmother tied ribbons on the high paths so nobody got turned around in fog or rain. #speaker:bramble #line:ribbon.open_why
-> END

=== ribbon_magpie ===
That little thief borrowed a gold tassel twice already! Dot says it wants a part in the Loft show. #speaker:bramble #line:ribbon.open_magpie
-> END

=== ribbon_page ===
Hold the orchard gate for a second — three red apples are rolling toward the market table! #speaker:bramble #line:ribbon.page_1
-> END

=== ribbon_market ===
Your apple pin looks proud on the market post! The orchard stalls stayed lively all morning. #speaker:bramble #line:ribbon.market_1
-> END
