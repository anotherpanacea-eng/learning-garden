VAR story_market = false
VAR story_celebrated = false

-> start

=== start ===
{ story_celebrated:
  -> vadoalto_celebrated
- else:
  { story_market:
    -> vadoalto_market
  - else:
    -> vadoalto_welcome
  }
}

=== vadoalto_welcome ===
Good morning from up the river! Our flat boats bring round loaves, reed baskets, and dark honey. #speaker:nuria #line:vadoalto.welcome_1
+ [How far upstream is Vadoalto? #line:vadoalto.choice.distance]
  -> vadoalto_distance
+ [What grows beside your riverbanks? #line:vadoalto.choice.reeds]
  -> vadoalto_reeds

=== vadoalto_distance ===
Close enough for a morning boat ride when the current runs steady and clear. #speaker:nuria #line:vadoalto.welcome_distance
-> END

=== vadoalto_reeds ===
Tall green reeds that love wet clay — we weave them into sturdy market baskets. #speaker:nuria #line:vadoalto.welcome_reeds
-> END

=== vadoalto_market ===
Willowbank apples trade well beside the bread. I ate one I meant to sell. Come back when the big boats tie up. #speaker:nuria #line:vadoalto.market_1
-> END

=== vadoalto_celebrated ===
Our letter reached your supper table! Whenever you are ready, the upstream landing is open. #speaker:nuria #line:vadoalto.celebrated_1
-> END
