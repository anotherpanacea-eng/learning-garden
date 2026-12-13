# 668 · The coven tower: a broom of your own and lessons in the air

Draft for review. Planning spec, proposed 2026-12-13 by Claude. It writes the coven tower and broom lessons slice that [spec 610](610-world-on-an-engine.md) §4 places at Bramble's ribbon gate and §7 places in Act III, and folds in what a replay of the live end of Act I shows. It changes no game code, adds no saved state and deploys nothing. Each build slice in §6 gets its own review before it is built.

Checked against `main` at `33a98b7` (PR 616), played at phone (390 × 844) and tablet (1024 × 768) sizes in Chromium.

## 1. The finding

The Act I day ends by teaching flight, and the game then gives a child little way to fly. A replay of the last errands on `main` shows why.

- **No broom changes hands.** After the five repairs the guide sends the player to the coven. Talking to it sets `round.broom` ([`cauldron-core.mjs`](../../dist/world/cauldron-core.mjs) `learnBroom`) and shows one status line, "The coven taught you to fly." Nothing is given, shown or explained.
- **The control is hard to find.** Flying is a 44-pixel 🧹 toggle in the header (`#broom-mode`), between the map and the sound button. It looks like a setting. Nothing points to it, and the guide's next line ("Fly your broom over the water to the island") does not say where the broom is.
- **The first flight is easy to miss.** [walk.mjs](../../dist/world/walk.mjs) drives the painted hero in [paint.mjs](../../dist/world/paint.mjs). Flying already reveals a broom, lifts the figure, fades the shadow and adds a bob unless motion is reduced. Keep those cues. Make the handover and the destination legible even to a player who missed that animation.
- **Nothing needs a broom.** The only flight goal is the island egg. The boat the player mended one errand earlier already sails there. After the egg, the guide says "The town is mended. Explore," without pointing to a flight destination.

So the promise is made at the end of Act I and its payoff belongs to a later act. The owner chose (2026-12-13) to pay it off inside the planned slice, so this spec writes that slice with the replay's three findings as requirements: a broom handed over, a control a child finds unaided, and a place only a broom reaches. The owner also asked (2026-12-13) that any wait for flight have a reason in the story and a plan to end it. Here the broom arrives storm-worn in Act I, is mended in Act II and opens the roof immediately after mending, with lessons in Act III.

## 2. Where it sits

- **Spec 610 §4.** Bramble's ribbon gate holds "a path up to the coven's tower" and "broom lessons". Vadoalto and Les Saules are reached "by boat, later broom". Learning the broom "adds faster and more fun ways to travel, and closes nothing."
- **Spec 610 §7.** Act III, Beyond Willow Bridge: "the coven arrives and broom lessons begin."
- **Spec 627 §3, Act III.** Still missing: "the high-ford route as a real walk marked by faded ribbons." This spec gives that route its first sighting: the faded ribbons can be seen from the air.
- **Spec 49, Act III.** "A route through unfamiliar ground", with coordinates and scale in the act's learning changes.
- **Today's coven moment** (spec 615 parity, spec 618 guide steps `coven` and `egg`) stays where it is, at the end of the Act I day. It becomes the handover in §3.1. The mending in §3.2 belongs to Act II. The roof opens as soon as the broom is mended. Act III brings the lessons.
- **Spec 120's ribbons.** Act II's birthday chapter has Bramble admit that her grandmother tied ribbons on the old paths "so nobody got lost", and its Keeper's note leaves the faded ribbons on old posts unconnected to her: "Yet." Act VI has Hollis recognise the knots as her grandmother's. This spec makes the broom her grandmother's old one, which is how the ribbons came to be tied high on posts along routes a walker would miss.

## 3. The slice

### 3.1 A worn broom of your own (Act I)

At the coven, a witch steps forward and hands the traveller a broom: an old one, found in the storm's wreckage and left with the coven. Most of its bristles were blown away and its lift has run thin. One short spoken scene, three lines at most, with a picture of the broom held out. The witch says it was a fine broom once and can be again. The traveller now carries it: it is drawn on her back while she walks, and it is listed in the bag beside the ingredients.

- **One Fly button in the thumb zone.** While the traveller has a broom, a large round button with a broom picture and the word **Fly** sits above the action button, bottom right ([spec 618](618-world-controls-and-guide.md)'s placement). The header icon goes. At least 56 CSS pixels; keyboard F; visible focus. Switch to Land while airborne. Give the button a spoken name and state. Keep the action button clear on a short landscape screen and suppress shortcuts behind panels.
- **Shown once, honestly.** The witch says where the button is and the button gives one soft pulse. Pressed, the worn broom lifts the traveller a hand's height, wobbles, drops a bristle and sets her down after a moment. It is funny, never a failure message. The guide line becomes "Your broom needs mending," and the island step says to take the boat.
- **The promise stays visible.** The broom on her back shows its few bristles. In Act I it can hop over a puddle or a low fence, and no further. Nothing needs a hop. Use a marked landing on dry ground. Else hop in place. The worn state never enters free flight via a shortcut, map tap or held input.
- **A farm that already flies keeps flying.** A farm that learned the broom before this slice has `broom: true` and no `sky` field. It reads as a mended broom (§5), so no one loses flight they have.

### 3.2 Mending the broom (Act II)

Act II is the town choosing how it lives, with requests that overlap ([spec 49](49-six-act-curriculum.md) §4). The broom joins those requests.

- **The bristles are out in the valley.** The storm scattered them. They turn up as ordinary pickups in places the Act II chapters already send the child: the market, Dot's garden and the café. The same gathering rules as ingredients apply ([spec 651](651-pick-that-one.md)).
- **The lift is a cauldron recipe.** The witch gives a recipe for lift in the same form as the repair potions, so mixing works as it already does, with the same refund when a mix is off.
- **Bramble ties it.** At Ember's birthday, when Bramble shows her knots (spec 120 Act II, chapter 3), she sees the broom and goes quiet. Then she binds the new bristles with one of her ribbons, in her grandmother's knot. She does not say whose broom it was. The Keeper's note's "Yet" stays open. If the party came first or the child skips it, meet Bramble at the ribbon gate during Act II or later. Show the same knot without revealing its history early. The binding never writes a birthday contribution. Once mended, the party offers the family story without charging ingredients or binding twice.
- **First real flight.** With the broom mended, Fly lifts the traveller properly: she rises with a shadow left below, sits side-saddle on the broom and trails a little wind, and the camera eases out a step. Landing sets her down where she is, or on the nearest ground ([`landingPoint`](../../dist/world/walk-core.mjs)). Reduced motion keeps the shadow and the pose and drops the bob and trail. The first flight can be anywhere; the guide suggests the island, where the egg answers the broom with a hum ([spec 649](649-a-hum-from-the-island.md)).
- **Never a gate.** Every Act II chapter, the ending and the courier's letter open without the broom. Mending it is one of the town's overlapping requests, never a condition for another.

### 3.3 A place only a broom reaches

The coven's tower stands above Bramble's gate. Its top is a small flat roof with a bench, a telescope and a weathervane. No path or ladder reaches it. Any traveller with a mended broom can land there, before or after Act III.

- **A view.** From the roof the camera pulls out over the whole valley. The telescope shows any valley stop up close, and a tap there flies the traveller to it. That makes the broom a faster way to travel, as spec 610 asks, without closing the map or the ferry.
- **Something only seen from above.** Faded ribbons tied on old posts are visible from the roof and from the air, and nowhere else. They mark the start of the high-ford route (spec 627 Act III). Before Act III they are simply there to notice. Bramble, who tied the broom's bristles, recognises the knots from the air. In Act III she asks the child to help her follow them (§3.4).
- **The guide after the egg.** The guide's `free` step points to the tower once, after the mending: "Fly up to the coven's tower." After that it returns to its current words.

### 3.4 Broom lessons (Act III)

Bramble, who wants to fly better than anyone and now suspects whose broom the child carries, asks for lessons. The witch on the tower teaches both of them. Every lesson is a short flight between landmarks, and the broom has a nose that points one way.

- **Fixed facings.** Put four equally spaced posts around a compass rose on the roof. Clockwise from the top their emblems are mill, lake, woods and square. They are pictures on a practice course. The real valley stops are at irregular bearings and the telescope still shows the real map. Name a position relative to the bench before turning. Keep the view fixed.
- **Turn, then travel.** The witch calls one step at a time: "Face the mill picture. Turn a quarter right. Which picture is ahead? Now fly forward." The child turns the broom on the spot with a turn control (quarter or half turn, left or right) and flies forward with Forward. Keep Forward separate from free flight and landing. A turn and a flight are separate moves, which is the distinction the research names (§7).
- **Shown when asked.** A "Show me" button has the witch fly the same step on her own broom, with the start and end facings marked. The child's broom stays where she left it. Give the same information through text and sound. Announce current facing, target and the demonstrated change. Reset only the example.
- **Follow, then give.** After following, the child gives directions to Bramble's magpie, one card at a time (forward, quarter turn left, quarter turn right, half turn). The magpie flies them exactly. If the directions send it to the wrong post it lands there anyway, puzzled, and the child can change a card and send it again. Nothing is marked wrong. Each short run starts at centre. Turns change facing only. Forward ends the run at that post. Edit and retry from the same start. A half turn and two quarter turns in the same direction must agree.
- **Positions in the air.** Landing calls use position words in context: "Land on the roof, beside the bench." "Hover above the willow." "Come down behind the mill."
- **Never timed, never scored.** No stopwatch, rings to beat or stars. A lesson may be repeated, skipped or left mid-flight. Every route and post is open whatever the child has done.

### 3.5 What lasts

- **Mark.** Each lesson ends with a ribbon tied on the post the child landed at or sent the magpie to. Ribbons stay on the map after a sleep, in the child's chosen colour.
- **Reaction.** Each roof emblem has a matching signpost on a walkable path below. Show the pair together when the child ties a ribbon. Next morning Bramble walks to the ground sign matching the newest ribbon at bedtime and spots the next faded knot beside it. That leads Act III's high-ford route walk (spec 627), which starts from the post the child chose. The reaction depends only on saved posts, so it survives a reload; the route the child flew to get there is not kept.

**High ford without a lesson.** Bramble can start the walk at her gate in Act III, even with no broom, no ribbon or a skipped lesson. From ground level she recognises an old knot at the first turn. Air travel gives another clue and a different start. Both paths lead to the same walk. The courier’s letter and the return journey stay available on either route.

## 4. Five tests (spec 666 §2)

```text
Five tests:
1 need: Bramble wants to fly well and asks to learn with the child; in Act III she needs the faded ribbons found
2 handle: the broom's nose, turn controls and Forward; the magpie's direction cards
3 demonstration: "Show me" flies the witch's own broom through the same step; the child's broom and cards stay as they were
4 different use: the magpie (giving directions, not following them); later, the high-ford walk on foot (spec 627 Act III) and map coordinates (M5-III, later slice)
5 lasts: mark ribbons on the posts the child flew to | reaction Bramble walks to the matching ground sign next morning and finds the next faded one
```

Sections 3.1 to 3.3 are play and story and claim no topic. The mending reuses the cauldron's existing recipe form. Section 3.4 claims the topics in §7.

## 5. State

Spec 627 §5 option A applies: the world farm owns the story. The broom is already saved (`progress.broom`, [`farm-data.mjs`](../../dist/world/farm-data.mjs)). The slice adds one optional field to farm progress:

```json
"sky": {"broom": "mended", "ribbons": [{"post": "mill-post", "colour": 2}], "tower": true, "morningPost": "mill-post"}
```

Keep ownership in progress.broom. A false value means no broom. True with no recognised sky.broom keeps legacy flight. B1 and B2 release together. A new handover writes ownership and worn together only with a playable repair route. Once B2 is enabled use just three stages inside sky.broom.

- **worn** allows hopping. Use stable pickup IDs in picked for the scattered bristles. Collect one each at the market, garden and café before brewing lift. Until all three are present, show where to find the next one and spend nothing. Return visits never require repeating a chapter.
- **brewed** means the lift recipe is ready for binding. Consume the ingredients and set this stage together. A mistake refunds as usual. Restore the invitation to visit Bramble after sleep or reload. No second charge.
- **mended** allows full flight. Never downgrade a flying farm. Track the roof visit with tower. Move a retied post to the end of ribbons, keeping only its latest palette code. Ignore an unreadable ribbon locally. On sleep set sky.morningPost to the latest post for Bramble’s morning walk, separately from later ties. The walk can be revisited. No flight history, timings, attempts or learner evidence.

Round-trip the known sky fields including morningPost through both the live save and the explicit portableProgress copy allowlist in [farm-data](../../dist/world/farm-data.mjs). Preserve other farm work. Do not export arbitrary nested data. A missing or unknown morningPost falls back to the gate without losing other fields. Save no in-flight coordinates. Leaving a lesson or reloading returns to a safe landing with a clear way back.

## 6. Build slices

| Slice | What | Depends on |
| --- | --- | --- |
| **B1** | Worn broom handover, carried broom, Fly button, header icon retired, the hop, guide lines, `sky.broom` with the older-farm rule (§3.1) | Standalone preview. See release condition below |
| **B2** | Bristle pickups, the lift recipe, Bramble's binding at the birthday, real flight pose and shadow, first-flight guide line (§3.2) | B1; Act II birthday chapter (spec 636, PR 583) and the story layer (spec 627 §4) |
| **B3** | The tower roof, telescope travel, faded ribbons seen from the air, guide pointer after the mending, `sky.tower` (§3.3) | B2; tower and roof art (spec 667 ART-GEN) |
| **B4** | Lessons with the witch, Show me, magpie cards, position calls, ribbons and `sky.ribbons` (§3.4, §3.5 mark) | B3; the story layer to open it with Act III |
| **B5** | At sleep snapshot sky.morningPost and include it in portable copies. Bramble's morning walk and the start of the high-ford route (§3.5 reaction) | B4; spec 627 Act III route slice |

Preview B1 privately. Release B1 and B2 together before Act III so a new farm always has a way to finish the repair. Keep today’s flight intact on production until then. B3 adds the optional destination. B4 and B5 depend on the Act III story and route respectively.

### Play checks before each release

1. Compare a farm that already flies with a new farm, including keyboard, phone touch, reduced motion and a short landscape viewport. Reach the egg by boat without flight. Check the hint after the egg and safe landing over water.
2. Try binding at the party and at the gate with party skipped or already finished. Sleep, reload offline and restore a portable copy between brewing and binding. A duplicate tap cannot spend twice. A bad ribbon leaves the farm playable.
3. From each of four facings compare left, right, half and forward. Check the magpie from the opposite facing and verify Show me leaves the draft alone. Recolour an older post, sleep and reload offline. A later tie before meeting Bramble must not change that morning’s starting post.
4. Complete the route on foot without visiting the roof. Repeat with a ribbon. Confirm neither branch requires a successful direction or changes the Act II celebration rule.

## 7. Pre-spec checks

- **Jane.** [`LESSONS.md` at `c29aa5a`](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md), refreshed 2026-12-13 and unchanged from spec 666's read. Studied only: a short teach with one worked example before guided practice (§3.4 the witch's first call); help as a shown move that leaves the attempt alone (Show me); a new case after practice (the magpie). Bosses, medals, streaks and limited-time drops are not adopted.
- **Marble.** [`teaching-research.json` at `d0e6832`](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json), unchanged on 2026-12-13. All topics below have a record there. Choices taken from them: turn the whole body on the spot with start and end facings marked; use fixed landmarks so a quarter turn lands on a checkable facing; both follow and give directions (floor-robot routes); name the landmark with the relation ("behind the mill"). Misconceptions designed against: turning by travelling in a curve; a quarter turn of random size; left and right flipped when facing the other way; a position treated as a property of the object.
- **Topics** (M5, pinned candidates, none mapped in [`topic-coverage.csv`](../../curriculum/topic-coverage.csv) yet): Positional Language `mt_qeZYF6HZ4o`, Turns & Directions `mt_Y9XKzLrUAZ`, Position, direction, and movement `mt_TdV9YGJEoY`. Later, with an angle slice: Understanding angles `mt_8OAGVdeTJ_` and Right Angles & Turns `mt_MFfYcnv6Tv`. Optional with the weathervane: What Is Wind? `mt_j7cj9eWN7w` (S7), observed by what it moves.
- **Hard-prerequisite crosswalk.** Run against the pinned `curriculum/marble/topics.json` and `dependencies.json` at `96a7933`. Positional Language has none. Turns & Directions needs Positional Language. Position, direction, and movement needs both. Understanding angles needs Position, direction, and movement; Right Angles & Turns needs that and Understanding angles. All inside M5 and inside this slice's order. The only edge leaving M5 is soft (What Is a Half? for Turns & Directions). What Is Wind? has none.
- **Spec 49 §5 encounter.** Teaching: the witch's first called step. Contrast: a turn on the spot beside a flight forward, and the same post described from two sides. Supported practice: following called steps with Show me available. New use: giving directions to the magpie. Return: the ribbons and Bramble's morning walk, and the high-ford route in Act III.
- **Strand families.** M5-I (position and turns) for §3.4; M5-III (coordinates, angles, route planning) is the later different use in test 4.
- **Reconciliation with specs 49 and 120.** Spec 120 gives the coven no plot and gives Bramble her ribbons, her pride and her grandmother's old paths. The broom ties these together without changing them: Bramble binds it at the birthday where she first names her grandmother, the Keeper's note's "Yet" stays open until Act III's ribbons, and Act VI's line from Hollis still lands. Whether the grandmother is living is left as spec 120 leaves it. Spec 49 Act II's overlapping requests hold the mending, and its ending still opens without it. Spec 49 Act III's "route through unfamiliar ground" is the high-ford route, optionally spotted from the air and walked in spec 627's slice. The coven arriving in Act III follows spec 610 §7; the Act I handover keeps today's coven moment from spec 615.

## 8. Rules every slice keeps

Spec 120 §11, spec 627 §8 and spec 666 §6 apply unchanged. Offline, single device, no accounts, no network calls for play. No gates, mastery locks, points, medals, streaks or timers. The broom never closes the ferry, the map or any path. Every control works by touch and keyboard at 44 CSS pixels or more, and every spoken line has text.

## 9. Owner decisions

- 2026-12-13: fold the flight payoff into this slice instead of a separate quick fix.
- 2026-12-13: B1 may ship before Act III, and any wait for flight needs a reason in the story. Answered by §3.1 and §3.2: a storm-worn broom now, mended in Act II.
- 2026-12-13: who hands over the broom is open, so long as it belongs to the story. Here a coven witch hands it over and it turns out to be Bramble's grandmother's.

## 10. Done when

- The owner accepts or amends §3, including the Act II mending.
- Review finds §1 accurate against `main` and the crosswalk accurate against the pin.
- No runtime, save or deployment file changes in this PR.
