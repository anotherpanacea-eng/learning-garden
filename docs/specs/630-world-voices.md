# 630 · A voice at every door

[LG-91 custody](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1899) · [World §15](610-world-on-an-engine.md) · Act I of [49](49-six-act-curriculum.md) and [120](120-keeper-of-the-ways.md). The owner asked for the voices to ship. This change stands on the live world's five repairs and the two jug explanations from [612](612-world-first-cauldron-round.md) and [615](615-world-prototype-parity.md). Leave the proposed valley, new guide, other stories and Library out of this release.

## A neighbour, then a helping hand

The player's first question sounds different across devices. A device without an installed English voice even loses the option to listen. On **Hear**, play one complete, locally bundled reading in an adult stock voice. A neighbour can be startled, funny or a little worried. Give the ingredients room to breathe. Let the jug helper sound patient. Don't tack a series of isolated item names together. Keep every ask and pictured amount, in the same order, including the third of a jug at the boat even though that jug has six marks. A natural spoken fraction describes the amount of water requested. Never count out the answer on a differently marked jug.

| At | Reading |
| --- | --- |
| Barn | The dragons knocked our barn down! I need two moon petals, one acorn, and half a jug of water. |
| First shop | My shop is rubble! Can magic mend it? I need three moon petals, one mushroom, and half a jug of water. |
| Cottage | My little house! Where will I sleep? I need two mushrooms, two acorns, and two thirds of a jug of water. |
| Second shop | A dragon sat on my shop. Help! I need two shells, two moon petals, one mushroom, and three quarters of a jug of water. |
| Boat | My boat is in bits! The island is waiting. I need three shells, two acorns, and one third of a jug of water. |
| Help with halves | One of two equal sections is half a jug. |
| Help with other marks | Find the same level on the marked jug. |

Pronounce moonpetal as “moon petal”. Keep the current on-screen spelling. All the pictures, help and controls work in silence. No autoplay. Use the existing world mute. A second Hear starts the line over. Stop playback, including a pending load, when the player mutes, closes the relevant view, leaves the request to paint, backgrounds the page or starts another line. Never resume on unmute or return. Keep other effects usable. After a missing, blocked or undecodable clip, try the same words through a device-local English voice, preferring a higher quality option where available. No remote speech. If neither path works, show a brief message and leave the recipe and retry available. A loading or playback failure cannot stall play.

Give each Hear button a name that identifies its line. On the tap, create or resume the same AudioContext used by the world effects. Fetch the complete local clip and use decodeAudioData and a buffer source. This avoids byte range requests against a whole-file cache and starts audio activation before the first await. On interruption abort a pending fetch and stop an active source. Discard the result of any superseded decode, including an error. Never assume a later speech fallback will be permitted.

## Production and scope

Use the owner's paid ElevenLabs route for the fixed scripts above. Premade adult English voices only. No cloning, impersonation, real people in the script, learner speech, phonics, personal text or recording devices. List the source, model, cast, treatment and rights basis for the selected audio in NOTICE. Confirm redistribution and editing terms before publication. No API key, SDK, analytics, generation or voice service in the game. Ship only the selected compact local audio and include it in the existing offline generation. Keep saves, game logic and Library preferences unchanged. This does not decide any new languages, assessed speech, or characters' voices for the rest of the game.

## Teaching fit

This is another way to hear the same material. The player can listen, compare the empty jug and its filled section, see Help, try the request with pictures, use the same amount with different marks at the first shop and return for another order. Listening changes no learning record. [Strand](../six-act-strands.md) candidates and the §8 hard edges checked against [Marble](../../curriculum/marble/dependencies.json) are the existing ones.

- M1-I counting mt_yqAL6O5i_v depends on matching one object to each count mt_WcfaSfVT33 and keeping the cardinal total mt_dmNvjroCPT.
- M3-I halves and quarters mt_g3W0mdADVu depends on a half mt_-hTTat0mBR, which depends on equal partition mt_LpSuPgL31x. Equivalent fractions mt_FbDKeLfBCo requires mt_MyGblah2yY and mt_vKcxX6iNOA. The jug does not establish those.
- M5-I comparing capacity mt_zkFbMLpu3U depends on naming an attribute mt_NtJYlJdUe9. Keep the whole jug visible.

December 12 study of [Jane](https://github.com/kentlangley/Jane/blob/a5c5a7384cbb6decff698eb0b386067444a33dde/LESSONS.md) and [Marble research](https://github.com/withmarbleapp/os-taxonomy/blob/d0e68328407b5c60a45f1e40bc0ef3a4e601284e/data/teaching-research.json) informed optional worked help and the contrast between jug levels. No upstream teaching text, code or audio incorporated. These are design references, with no coverage or mastery claim.

## Proof before release

- Compare every reading against the actual recipes and help. Listen through the selected files for intelligibility, warmth, numbers, names, pauses, starts and endings. Check levels and clipping. Verify the visible and audible amounts agree. Browser emulation does not qualify iPad speakers or Safari. Ask the owner to try a door by ear after an offline reload on the tablet.
- Use a clean browser with no installed voices exposed. Verify real non-silent playback at the correct doors and in Help, including after an offline reload. Check mute, replay, interruption during a delayed load, cancellation, failed decoding, local-only fallback, no-voice recovery and unchanged saves. Recheck touch, keyboard, small screens, repairs and the ordinary offline update.
- Follow the existing release checks. Verify the hosted bytes, Home and the world Hear action after deployment. Keep the larger preview separate.
