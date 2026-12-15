# 672 · Nile cards at Lucie's desk

LG-92 · [Nile cards order](../../factory/orders/willowbank-next/SLICE-SPEC-nile-cards.json) · Planning draft by Opus with Codex revisions. Game `0d4dd95342c194edfc8cd839ae55b701eb3e8625`, Marble `96a7933754af672e1bfdbf7ecb05c325860c6e0d`.

In Act II the town starts keeping records for the next flood ([49](49-six-act-curriculum.md), [120](120-keeper-of-the-ways.md)). At Lucie’s bookstall at `paris`, [H2-E1](../../factory/out/investigate/I1-five-strands-synthesis.md) asks what a picture can tell us. Choose **Nile cards**, or leave the desk without affecting any chapter. This narrows the earlier four-card proposal to two objects. **Built 2026-12-14** after the owner authorized the build, both local plates and the one farm fact `story.nile`.

## The scene

Rain drums on the bookstall awning. Lucie clears the Paris photographs to one side and lays down two cards from the Met. One shows a painted wooden boat with tiny people in it. The other shows a strip of papyrus with a pair of scales. Pip rests his nose on the brass rim and reads the papyrus label aloud. "Nauny's heart balances with Maat on the scales." His ears prick up. "It balanced! Who saw it happen?"

The child moves the glass across both cards. Lucie asks one question for the whole desk. "What clues can we find?" Introduce the Nile as a river in Egypt, a tomb as a burial place and papyrus as the material of this scroll. Name Maat before looking at the pans. Try **Life**, **Belief** or **Both** on each card. Move or lift the stamps freely. Lucie talks about the chosen clue and invites a second reading. Nothing is scored.

## Object records

| Field | Model marsh boat | Nauny's papyrus |
| --- | --- | --- |
| Object | [Model Sporting Boat](https://www.metmuseum.org/art/collection/search/544126), 20.3.6, ca. 1981–1975 BCE | [Book of the Dead for the Chantress of Amun, Nauny](https://www.metmuseum.org/art/collection/search/548344), 30.3.31, ca. 1050 BCE |
| Credit | The Metropolitan Museum of Art, Rogers Fund and Edward S. Harkness Gift, 1920. Public Domain | The Metropolitan Museum of Art, Rogers Fund, 1930. Public Domain |
| Image | [DP341852.jpg](https://images.metmuseum.org/CRDImages/eg/original/DP341852.jpg), 3927×2212 | [DT11633.jpg](https://images.metmuseum.org/CRDImages/eg/original/DT11633.jpg), 3811×2828, the Met’s detail 2 used whole |
| What it is | Painted wooden model from the tomb of Meketre. The shelter is reed. | One part of a much longer burial scroll. The photograph shows painted figures. |
| Targets (source pixels) | Fish at the kneeling figure's hands 2215,1387. Kneeling figure 2317,1116. Woven shelter 1394,969 | Heart in the left pan 1213,2240. Maat in the right pan 2461,2215. Baboon on the beam 1769,1223 |
| Lens bounds | None. The glass moves freely, as it does in Paris | Sample only x 1100–2520, y 1060–2380 in source pixels. Cap the sampled square at 110 pixels per side |
| Lucie's replies | "Who's doing the work? Who's watching?" Then "People fished from boats. Why put a little boat in a tomb?" | "Look at the little figure wearing a feather. That's Maat." |

The target points are visual targets only. They come from the coordinator's measurements and are not hit areas yet. Coordinates run from the original top left. The Met records and the two original photographs were checked for this draft. Keep both credits with local images.

The boat card avoids two claims. It does not call the boat a record of an ordinary family, and it does not say the model shows one particular trip. The Met describes a noble's outing. Lucie may say the two burials were roughly nine centuries apart.

## Pip's mistake and Lucie's revision

Pip takes a picture for a report. Lucie changes one thing, which is how certain the label sounds. She does this only when the child asks to see it, and the child's stamps stay where they are. The revised label reads "This picture shows what the people who buried Nauny hoped would happen after she died." If the child asks whether it happened, Lucie answers "The picture alone can't tell us." No line says that nobody witnessed it, and no line asks about a player's family or beliefs.

Pip can start this exchange whether or not anyone stamped Both. If the child does stamp Both, Lucie names two pairs. A fishing scene is different from a choice to bury the model. A real burial scroll is different from the hopes painted on it.

## Return strips

On a return visit Lucie offers two strips, "Something people did" and "Something people hoped for." The child can lay either strip or both on either card, and Lucie gives a reason for each one. People fished from boats, and placing a model in the tomb suggests a hope that it could serve Meketre after death. People made and buried Nauny's scroll, and they hoped her heart would balance. Both strips fit both cards for different reasons. Nothing checks for a single answer, and the Paris stamp checker in `dist/world/archive-core.mjs` stays out of this desk.

## Reusing the glass

Observed at the pin. `attachGlass(frame, photo, onMove, onChoose)` in `dist/world/glass.mjs` takes no option for limiting where the lens goes. `paint` already keeps the whole rim inside the print by clamping the lens centre between one radius and the width minus one radius. Pointer and arrow keys both move the lens through `aim`. `destroy` removes every listener and the observer and puts back `touchAction`.

Give `attachGlass` an optional region in source coordinates, converted proportionally if a local image is resized. **Limit the pixels sampled by the canvas.** The visible brass rim stays inside the photograph as today. In bounded mode take the smaller of the ordinary source side, the content cap and both region dimensions. Inset each source edge by half that side and clamp the aim to that inset before sampling. Never expand a tiny region. Apply this on first paint, programmatic aim, pointer, arrow keys, resize and before either callback. Use the resulting position for the rim, spoken detail and selection. Without bounds, preserve Paris and the boat exactly, including the Paris one-answer check.

For the scroll at side 110 the legal centre ranges are 1155–2465 and 1115–2325. A drag to the lower right samples x 2410–2520 and y 2270–2380. Both pans and the baboon are reachable. Exercise all four corners and visually check every edge at phone and desktop sizes to exclude wrapped figures. Offer named target buttons, text descriptions, arrow keys, touch and an optional local voice if available. Keep the exchange usable silently and without motion.

## Save

Only a selected, saved farm can keep `story.nile: true`, and only when the revised label has actually been displayed. That includes the reduced-motion route, which shows the finished label as a still. Opening the desk, or leaving before the label is shown, leaves the field absent. Free exploration can show the label without saving anything. A return on the same farm brings back the revised label and the strips.

The Paris bookmark stays separate. The slice adds no stamp log, visit counter, generic key map, contribution, score or Act II unlock.

Proposed owner decision before build. Accept this one farm fact for the changed return? Until then it is a design proposal. Today `readStory` in `dist/world/first-page-core.mjs` ignores the flag. Recognize only literal true. At display, merge it into the current farm story and notify `farms.changed()` once. Preserve all other fields and the existing save-failure UI. A failed save cannot promise a changed return. `farm-data.mjs` merges previous story keys in `applyRound`. Check load and copy through the reader. Do not assume every older export will retain a field its reader ignores. Leave `openAt`, `offers` and `canCelebrate` untouched.

## Paris to Nile and back

`dist/world/bookstall.mjs` owns the desk. When the child picks a Nile card, the host destroys the Paris glass and attaches a fresh one with that card's bounds, or none for the boat. Going back destroys the Nile glass and reattaches Paris with no options. Focus returns to the control that switched views. Planned checks confirm that no listeners from the previous glass remain after a switch, that Paris never inherits the papyrus bounds, that the Paris bookmark survives the trip, and that reopening offline lets the player choose Nile again. No view position survives close.

Keep the existing Paris slip and bookmark separate. Disable stale image callbacks on switch or close. Restore focus to the bookstall opener on exit. Include `dist/world/content/nile-cards.json` and both local plates in `scripts/build-world-offline.mjs`. Report bytes before shipping. Leave the valley, archive checker and Windows desk unchanged.

## A third object, content only

A third card needs one new record in `nile-cards.json` and its local image. List the image in the offline build alongside the first two. The record holds the image, the credit, the target points, the bounds or none, Lucie's replies and the reason for each strip. No change is needed in `glass.mjs`, `bookstall.mjs`, the save reader, the valley, or any menu. The PR would exercise the original cards, the new card, switching among them, and an offline return.

## Five tests

```
Five tests:
1 need: Pip takes the papyrus label as a report and asks who saw the heart balance. The child helps Pip tell a picture of a hope from a record of an event.
2 handle: the glass over each photograph, then the two strips laid on each card.
3 demonstration: on request Lucie rewrites the label's certainty. the child's stamps, the strips, both photographs and the Paris bookmark stay untouched.
4 different use: on return, place the two strips on the boat and distinguish fishing from burying a model. Paris asks which source answers a single question.
5 lasts: mark story.nile | reaction Lucie opens with the revised label and offers the strips at once when the child returns on the same farm.
```

## Curriculum

H2-I introduces picture and inference. H2-II supplies the later geography and social context. H1-III remains a look ahead. Follow [49 §5](49-six-act-curriculum.md) from Lucie’s vocabulary and Pip’s misreading through supported stamping, then transfer the distinction to the boat on return. Direct hard edges below come from the pinned inventory.

| Topic | Claim | Direct hard prerequisites |
| --- | --- | --- |
| mt_8UL1opbJEt Egypt, the Nile, and the Desert | Partial. The river appears, but there is no map | None |
| mt_P0HBNfp46z Everyday Life in Ancient Egypt | Partial. Fishing appears, framed as a noble's outing | None |
| mt_szw1Ln490b Vocabulary, ancient Egypt | Partial. Tomb, papyrus, Nile and scroll come up when needed | None |
| mt_bvxkT1nepy Egyptian Gods and the Afterlife | Partial introduction through Maat and the burial hopes | mt_szw1Ln490b, supported inline for this scene. Full vocabulary stays open |
| mt_yNGrY9xJ8Y Egyptian Tomb Paintings and Artefacts | Unclaimed | mt_IR8kIjZn_V Discovering Tutankhamun's Tomb, open. mt_szw1Ln490b, partial |
| mt_Lu4H4mbsqO Evidence Versus Interpretation | H1 look ahead only, unclaimed | mt_TTzJTF-OkG, mt_VXcua6-txq, mt_wWlZoLQBR6, all open |

Adapt the optional worked example in [Jane’s lesson guide](https://github.com/kentlangley/Jane/blob/c29aa5a6132b3e0857ce68d4eb0439f570350f77/LESSONS.md). [Current Marble teaching research](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) now includes Egypt, unlike spec 134’s snapshot. Its focus on everyday work is why a noble’s outing needs a later contrast. Study only. No imported code, lesson text or repin.

## What the later Egypt encounter still needs

It still needs a map of the Nile and desert, an ordinary household that is not a noble's outing, the archaeologist and artefact work behind Discovering Tutankhamun's Tomb, and the remaining vocabulary. Leave Tomb Paintings and Artefacts unclaimed.

## Planned checks

Covered by `test/world-nile-checks.mjs` (flag, copy and card data) and `test/world-nile-browser.py` (the journeys below). Built differences: the desk opens on the papyrus so Pip's question comes first, and Lucie asks the boat's second question after a first reading of that card.

- Old farm with no flag opens the original label. Skip the demonstration entirely and confirm no flag on reload.
- Farm with a Paris boat bookmark
- Leave midway before the revision and check that the original label remains.
- Finishing without choosing Both
- Offline return after sleep
- Import a copy under a new picture and confirm that the revised label travels with it.
- Untouched second farm
- Keyboard-only and touch-only routes to every target
- Motion off showing the revised label as a still
- Lens footprint at all four bounds edges
- Paris to Nile to Paris with listener counts before and after

Each case keeps the farm's existing offer count. All checks are synthetic and offline, with no network calls. This draft changes no game, save or curriculum file.
