# 629 · The first Keeper’s Page

[LG-91](621-valley-preview.md) · [branch custody](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1898) · First playable story thread from [the six-act proposal](https://github.com/anotherpanacea-eng/learning-garden/pull/573). Private world preview, including offline play. **The world farm owns the world story.** No encounter writes to an explorer. Option A in [627 §5](https://github.com/anotherpanacea-eng/learning-garden/blob/43836868e559c1c19764042704c6011521649e66/docs/specs/627-six-act-story-in-the-world.md#5-owner-decision-which-save-owns-the-story) is settled. A one-time import from a chosen explorer is separate future work.

Pip has found a parcel with a name on it. Unfortunately it’s a job, and nobody knows whose. The wet string squeaks under his paw. At supper, the first page comes free. Hold it up to the light. Where the orchard should be, the brook is doing something very odd.

## Play it in the valley

Follow [610 §§4 and 7](610-world-on-an-engine.md), [120 §§6, 7 and 16](120-keeper-of-the-ways.md), the [Act I script](../content/120-story/act-1.md) and [companion](../content/120-keeper-of-the-ways-text.md). This is one Act I thread. Leave the four optional chapters, the neighbourhood search, later arrivals, full familiar, festivals and Act II for other visits. Use original little moving scenes and the established cast, with the player's hand moving the story along. Leave the other games open from the beginning.

### A parcel by the flowerpot

- Give Pip’s parcel a visible, optional entrance from the world. The map leads to the story too, including at the Farm and Willowbank. Keep the first repair guide, walk, normal errand and dusk choices available. No automatic film or modal on launch. A player can close the story, do anything else and come back. Keep the parcel distinct from Nuria’s letter. A reminder changes as the story moves on.
- Show the storm lifting like a little paper theatre. The traveller has come from the city to the farm above Willowbank. In one night the flood covered the island roost. Frightened dragons rushed through town and knocked down the barn. Their little cousin Ember helped calm them. Show a frightened family, never an attack. Keep the neighbour’s spoken line and tie the account to the same storm. Don’t break the town again or claim a mended place is still broken. Present the night as a memory, including for farms which have already been playing.
- Let the player find the parcel, uncover the address and **Keep it safe**. At the farm Pip tugs it from beside the flowerpot. Dot knows how to dry it. Use a world-only memory to frame the existing fresh text. Start with “Pip remembers the morning after the storm.” Show the farm as it was that morning on every farm. Use the same remembered scene on replay, never choose by farm age. Keep the address and exchange in [the existing story](../../dist/keeper-story-content.mjs). Give the guide’s line to a familiar from the existing cast. Use Mira and her sketchbook for this world preview. No need to ask for a name. The wrapper goes in Pip’s satchel. The damp pages go on the bakery windowsill. Only **Sponge** can be read. No early author reveal. Leave before Keep without a write. Allow a replay without losing the latest scene.
- Give the invitation a visible consequence outside the storybook, for example an illustrated wrapper changing to a damp page and then the old map. Point players to **Welcome-back supper**. The established day continues independently. Let the story be available in the morning, during an errand and after a handoff. If the lantern is already hanging, honour its colour.

### A table for everyone

Use the [café counter](624-supper-and-ribbons.md) for a special sitting. Come from the parcel or join at the café even before keeping it. If starting elsewhere, bring the player to Willowbank. Keep the existing **Serve Ember** visit as free play. It still leaves its last table in the square. Neither that keepsake nor a Library visit supplies missing tables.

- Let six tables of neighbours sit down in turn. Give each table a little identity, show who is next, and show the gathering growing. Work with the same visible orders and real scoop, plate, move, undo, example, spoken request and bell controls as the kitchen. Vary the size of the order and the number at the table. Use the two ways of sharing six, and start small. Small table groups can come back for seconds.
- A fresh table starts with empty plates. **Serve together** is available from the start on each order. Let Ember visibly help put the requested equal share on every plate, with a short description of the grouping. Ring to serve that actual table. A child may serve every table with help. Keep mistakes funny and repairable. No score or test of arithmetic, speed or independence.
- Count one successful service per actual table in the sitting. Repeated bells, a held key, the example, an abandoned arrangement, free play and replay contribute nothing extra. Move to a fresh order by an explicit action. Returning to supper starts the next unserved table. Use 624’s existing last-table field for the most recently served arrangement in either mode. Save it with the count in one change. Free play can replace the display without changing the count. Do not save a second table. After table six show the welcome-back scene first. Pause with the café full, Pip, the lanterns and a sleepy Ember. If the parcel was left behind, allow going back to Keep with the supper still done. Dot then brings out the page, holding it by its corners. A later return can always find the page without another sitting.

These are the four small orders from 624 in a new sequence. I checked each seed on a fresh small café with nextGuest and orderFor. All request Ember’s warm, soft cloud puffs. The titles belong to the world. Tables 4 and 5 repeat orders for seconds.

| Table | Title | Guests | Puffs each | Total | Seed |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | By the door | 2 | 2 | 4 | 9 |
| 2 | The sunny window | 3 | 2 | 6 | 105 |
| 3 | The little nook | 2 | 3 | 6 | 297 |
| 4 | Pip’s seconds | 2 | 2 | 4 | 9 |
| 5 | By the stove | 3 | 2 | 6 | 105 |
| 6 | The long table | 4 | 3 | 12 | 489 |

### The old map

- **Read the old map** keeps the revealed page. Opening and closing the invitation alone never marks it read. Show a water-stained, hand-drawn map with the high ford, mill, bridge road and Willow Brook winding through the reed beds of the Sponge. Let a player trace the water or bring the route to life with a single press. Add a separately labelled current-orchard overlay they can lift on and off. Keep the old features underneath. Use illustrated landmarks and plain text equivalents. Use the present orchard outline from the Library story as the comparison, not a claim about playable map tiles. Keep the established mapLimit sentence. This imaginary sketch is not to scale. Comparing it with today’s orchard cannot tell us what caused the change or when.
- Adapt the established Short, Longer and **Water-stained original · story** versions of Page 1, including the smudges and question. Begin with Short. Offer local listening, explanations of marsh and brook and the open guide question. No reading requirement. Keep “one of them me” in the original as the story’s deliberate heron clue. Do not name the author, disclose a later page, give a mastery result or change any learner settings. Let the player put the map away and reread it, or return straight to the valley for the next errand. Leave the story here at the Act I pause.
- Sleep through the ordinary last boat, without waiting for the real clock. The next morning Pip still has the map. Bring it back on a cold offline reload, with the other farm and any Library explorer unchanged. Give the player a way back to both the map and parcel memory. Do not rerun a disaster or a supper on opening the book.

## Small save, open play

Use the optional story on the existing version 1 farm, through its normal update, copy and restore. Store only the parcel kept, number of tables served, the revealed first page and, if useful, the chosen reading length. Use a small world-specific progress.story object. Use parcel and page booleans, tables from 0 through 6 and the optional reading code. Read an existing page as a page without rechecking any earlier work. These fields describe this particular supper. The Library’s notebook, its broader receipts and act schema stay separate. No per-answer, gesture or transcript data. A fresh visit can play without keeping a farm. A missing story means no recorded events. Never infer a story from the age of a farm, a building, a table or the date. Validate saved codes and counts without coupling them to today’s wording or orders. Do not rewrite on load. Opening a story, listening, looking at the orchard, leaving and rereading are free. No new save system, matching, account or migration. A failed or competing save uses the same recovery as a lantern.

Keep the presentation local to the world and put player-facing copy in the content pack. The world has no chosen Library guide or arrival history. Use the same named companion throughout this telling and let any farm look back at storm night. The old café, films, parcel, language and story code stay untouched. Story stages are scene choices and a count. No general chapter engine.

## Teaching and reuse

[49 §§5 and 8](49-six-act-curriculum.md) and the [strand families](../six-act-strands.md). Act I makes a welcoming place usable again. Count the plates with Ember, put the same number on each and ring. Compare puffs heaped on one plate with a fair share. Try the same total shared two ways. Come back to a different sized party. The old map offers a new use for position and evidence. Follow the brook from the ford to the mill. Locate the reeds. Look through the orchard. Both can be in the same place in different drawings. Ask what else we would need to know.

Candidates only, verified against curriculum/marble/dependencies.json. Each arrow points to a hard prerequisite.

- M2, repeated groups mt_PZ909yPrEC → mt_OvyoRo47K- → mt_dmNvjroCPT → mt_WcfaSfVT33. Start with single scoops, one-to-one counting, the size of a group and adding groups. Show the total. Keep written multiplication optional.
- M5, positional language mt_qeZYF6HZ4o has no hard prerequisite. Use words and pictures to locate the mill, ford and marsh. No scale arithmetic.
- H1, questioning a source mt_TTzJTF-OkG → mt_2GDBmKCJxs and mt_VXcua6-txq. Name the earlier drawing and present outline, point out one difference, and model the limit. The map is fictional.

December 12 refresh. Jane LESSONS.md at a5c5a7384cbb6decff698eb0b386067444a33dde informed the short authored encounters and separate example. Marble data/teaching-research.json at d0e68328407b5c60a45f1e40bc0ef3a4e601284e informed the contrast in equal groups and a positional comparison. Design references only. No upstream art, code or lesson text. Reuse the project’s own parcel and page prose and kitchen because they carry the valley’s story, artwork and established controls.

## Proof

Check the real opening, an abandoned parcel, replay, the morning after Keep, six separate services using the player’s hands and support, a second bell, an interrupted meal, supper first, the ending in order and rereading. Compare a fresh empty story with a farm already mended. Test local tablet and small phone sizes, keyboard, touch, visible focus, 44 pixel controls, local speech where available, mute, reduced motion and clean exits. Keep all buttons usable without animation. Include all new local assets in the world worker.

Use synthetic farms. Prove the page is visible from the farm after sleep and a new offline load, the route and orchard can be used again, the page can travel in a farm copy and the second farm and Library story are intact. Check unsaved play, interrupted writes and stale tabs via the ordinary farm controls. Recheck the first repair, café free play, both crafts, other stops and the Library. No household, physical tablet or learning claims.

### When the story pauses

Use the existing chapter line on the latest published Keeper’s Page to say “Page 1 · To be continued…” and give the focused title that description. Beside the open activities, explain that the next page is still being written and Willowbank is open to explore. This labels the current end of the book, even when the reader has yet to try an activity. Keep the activities, word help and reading controls available. No extra dialog, date, task count or save field. No change to recorded passages or the Library ending.

Keep the notice in the page’s content. When a later page ships, move the cue and explanation to the new stopping point and restore the previous chapter caption. Omit it at the completed ending. Check first arrival, replay, changing reading length, neighbours, a narrow screen and offline return. This is a presentation adjustment to the existing story. It adds no learning claim or upstream material.
