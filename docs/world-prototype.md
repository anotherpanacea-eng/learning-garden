# Walkable world prototype (Mending Hollow)

The historical browser prototype and its original play journey are pinned at `cd07e5c36cbfcd66b33d7f8ad037f85dd0279558`. The Phaser candidate uses the retained pure prototype rules and legacy save reader in `dist/world/core.mjs`. Its own browser journeys drive the engine interface.

A throwaway play-first prototype at `dist/world/` (served at `/world/`). It tests
whether a small world to walk around in, built from an explorer's own story
pitch, is something explorers ask to play again. The owner chose on 2026-12-08
to try it inside this site as a prototype, under the play-first rule that a toy
earns a spec only after explorers ask for it twice. It has no spec yet.

It sits outside `dist/play/`, where the LG-78 toys are held by another custody
grant, and is not linked from Home yet.

## The slice

A farm, a meadow, north woods, a town square and a lake with an island. Dragons
have knocked the town down. The player:

1. **Gathers** moonpetals, acorns, mushrooms and shells. Tapping one walks the
   hero there, and it floats into the bag once she is close.
2. **Brews** a mending potion at the cauldron: reads the recipe, drags the right
   number of each ingredient in, fills a marked jug to the right line and pours,
   then stirs. Recipes ask for ½, ⅔, ¾ or ⅓ of a jug, and the jug may be marked
   in halves, quarters, thirds or sixths, so ½ can mean two quarter lines or two
   quarter pours. Mistakes have funny consequences (a frog hops out, the pot
   overflows) and the ingredients come back.
3. **Chooses a magic** the first time a potion works: music, fire, earth, air,
   water, visions or invisibility. It changes the spell's look and sound.
4. **Mends** a broken building with the potion, picks its colour and, for the two
   shops, what kind of shop it becomes. Its owner then walks around the town.
5. **Unlocks** the boat (sail to the island), then a coven arrives in the square
   once everything is mended and teaches broom flying. A dragon egg waits on the
   island as the next chapter's hook.

Five repairs make the whole slice. Every building can be repainted later.

## Controls

- **Joystick** (bottom left): drag inside the circle to walk.
- **Action button** (bottom right): shows what is closest at hand (an ingredient,
  the cauldron, a building, a neighbour, the boat) and does it. The scroll button
  beside it repeats the current request.
- Tapping the ground walks there, tapping a thing walks to it and uses it, and
  dragging the hero steers her. Arrow keys walk on a keyboard.

## Rules it keeps and departs from

- Offline, single device, no accounts, no analytics, no network after load.
- **Saved state (departure).** Unlike the LG-78 toys, the town is kept in
  `localStorage` under `lg-world-prototype-v1`, because a rebuilt town that
  vanishes on reload would defeat the "come back" test. Reading the save keeps
  what it can and drops the rest (`readSave` in `core.mjs`). The grown-up menu
  has Start over. The owner confirmed this departure on 2026-12-08.
- No scores, timers, streaks or rewards. The broom is a story event, not a prize
  for speed.
- The hero has no name. Story names here are invented placeholders.
- Art is drawn in code (canvas shapes) plus emoji. An art pass with generated
  tiles and sprites can replace one drawing function at a time.

## Checks

- `node test/world-checks.mjs`: map reachability, recipe and jug arithmetic,
  brew outcomes, save reading.
- `python3 test/play-budget-browser.py test/world.walk.json`: the six play
  budget lines, with a walk that plays one whole request, brew and repair.

## Removal

Delete `dist/world/`, `test/world-checks.mjs`, `test/world.walk.json` and this
file. Nothing else refers to them.
