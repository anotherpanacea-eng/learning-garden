# Writing a lesson for an existing toy

Read the [writing brief](orders/willowbank-prose/README.md) before drafting dialogue. Let the player try the idea before a neighbour gives the answer. Check the laugh and the teaching separately. Keep the action visible without sound.

Start with a moment in the story. What does the player want to do, and which familiar object lets them try? Put the answers below in the existing slice spec. Keep any answer already in the [five tests](../docs/specs/666-learning-in-the-world.md) there and point to it. This is a writing aid for the [factory](../docs/specs/667-task-factory.md). No new file format or runtime is required.

## Before assigning a lesson

Use the [I4 map](out/investigate/I4-recurring-carriers-synthesis.md) to find an action and [I2](out/investigate/I2-kinds-of-play.md) to check where its instruction belongs. Look at the actual stop and source on the assigned revision. State what works today, what a change of material can do and which new behavior, if any, the lesson needs. A Library activity can remain there while a character in Willowbank gives the player a different reason to use it.

For example, the [market](out/topic-triage/market.json) already lets a player give change. Change the price and the player still makes change. Hand Pip a dish from the baker and let him check it before he leaves. That needs a supplied dish and a way to correct it. The [existing rule](../dist/world/orchard-core.mjs) can still tell whether the return balances.

For a real place, historical claim or living community, apply [I3](out/investigate/I3-far-places-synthesis.md). Include the source, what it can establish, what it leaves uncertain and the review still owed. Keep invented neighbours separate from attributed accounts. Offer a way in for someone who skipped the earlier lesson.

## Two routes into every new encounter

Include the following in each new educational order and its spec, or link the exact section that answers it. Apply it to every encounter in a batch, including a new use of a familiar toy. Use the existing brief, checks and review notes.

1. **Accessible start.** What can the player do immediately? Give actual short words, a picture or manipulable object and a visible response with sound off. What does optional help show on separate material? Keep the same story opportunity after skipping help or the challenge.
2. **Deeper question.** Give the player a choice that needs a different kind of thinking. Show one concrete problem, a plausible mistake, another valid approach and the response to each. A larger number, a longer passage or a faster clock alone is insufficient. Let a player start here without a compulsory warm-up.
3. **Independent choices.** How does a player change the reading without reducing the reasoning, or take more help with the task while keeping the full text? Name what stays on the table when they switch and where the idea is useful again. For a lesson without arithmetic, keep math settings out of the way.
4. **Proof.** For a spec, walk through both routes from entry to return. For a build, demonstrate them in play. Include a switch mid-attempt, silent play and a return. Check the shared story result, the player’s own work and a skipped visit. Record any unsupported case in the existing review.

A reviewer sends an incomplete proposal back before a build and a missing route back before release. The [opening batch](orders/willowbank-choices/README.md) gives examples. This is a content review requirement. Schema validation alone cannot establish that the thinking changed.

## Challenge the move

Before a new build, give Gemini an early pass on the pictures, manipulation, worked example and reading choices. When a mechanic is unsettled, also invite Gemini to challenge the central action in Opus’s draft. Ask for one more surprising way to use the same toy within the same asset, time and save limits. What can the player try, what visibly changes and what might tempt them to try the opposite?

Have Opus check the alternative in the scene. Would this character want it? Can the player discover the idea by doing it? What happens if they skip help or return with no saved work? For a genuinely new mechanic collect the first ideas independently before this exchange.

Codex keeps the stronger move or combines details that work together. Put the choice and one playtest question in the existing spec or PR. Preserve a good original without rewriting it for house style. If Codex combines drafts, an uninvolved Claude reviewer must clear the result under [the factory rules](../docs/specs/667-task-factory.md). A wording fix or a known regression needs no creative round.

## Try to break the lesson

The [scenery trial](out/investigate/bakeoff-sliding-scenery.md) had three passing journeys. Two versions let the miller accept a claim before either mat ran. Before building, name the decision the player owns and the evidence they can use. Put a wrong turn in the existing journey. Check the child’s view as well as the core.

1. **Guess early.** Inspect the picture, title, reading variants and accessible names before the first move. Does any of them answer the question?
2. **Get lucky.** Try the fitting choice with no evidence or an unrelated reason. Ask what supports it. Keep free exploration and valid alternatives open.
3. **Change one thing.** Repeat a comparison with a different condition. Replace stale results and make sure the explanation still fits.
4. **Answer a different question.** Recognize what the player did establish. At the mill both mats work halfway down. Explain why the top still matters.
5. **Turn sound off.** Try a narrow screen, reduced motion, keyboard and touch. Switch reading levels mid-attempt. Keep the same work, choices and evidence. Never infer hearing from text.
6. **Move the idea.** Give it a different purpose elsewhere. Enter there first, check help preserves the work, then leave and try another farm.

Record the decisive examples alongside the ordinary tests or review. If a check doesn't apply, explain why. A scripted journey demonstrates program behavior. Only a playtest can tell us what a player understood.

## A brief another writer can use

| Part | What to give the next person |
| --- | --- |
| World | Act, stop, who needs help, how to enter, leave and return. What still works if the player skips this? |
| Toy | Name an existing interaction and its source file. Describe one action, what can change and what must stay true for its current users. If it cannot do the job, show the smallest missing action or leave the lesson elsewhere. |
| Lesson | List the pieces a writer can change, such as pictures, positions, quantities, words and reactions. Give one example, a plausible misunderstanding, optional help that preserves the attempt, and a different use later. |
| Curriculum | Identify candidate strand, topic IDs and sources. Show the prerequisite support and what this encounter leaves untaught. A working toy alone establishes no coverage. |
| Presentation | Describe what the player sees and hears. Specify keyboard, touch, still and silent alternatives. Name any new local assets and how the activity opens offline. |
| Farm | What disappears on close? What, if anything, must the town remember? Give the smallest fact that supports a visible return. Check older farms and another farm. |

Follow the [content, rules and presentation split](../docs/specs/620-world-core-split.md). Keep reusable rules independent of the screen. A writer should be able to change a story example without editing a rule. A new rule should have an example that runs without Phaser. The host handles entry, exit and the farm. Explain any necessary host change.

## Two tests of the idea

**[Lucie’s desk](../docs/specs/672-nile-cards.md) · proposed.** A Paris photograph and a Nile object can both use [the glass](../dist/world/glass.mjs). The source credit, image, target positions, lens limits and replies belong to the encounter. Paris asks which source answers a question. The Nile cards can support two interpretations. Keep [Paris’s single-answer check](../dist/world/archive-core.mjs) local. Show how the next object could change the evidence and replies without a new lens or menu.

**[Ember’s jars](../docs/specs/673-late-ducks.md) · proposed.** At the birthday, fill jars for a whole party. In the Loft, check the recipe for just the two late arrivals without changing the cup count. The guest count and reason to pour change. [The recipe and capacity checks](../dist/world/birthday-core.mjs) and [jar drawing](../dist/world/birthday-jars.mjs) can serve both. Each visit owns its own tray. Test the same pour in both places, then close one and verify the other is undisturbed.

## From a proposal to evidence

In each spec, show one variation by changing only lesson material. Identify the source files that should remain untouched. For a later authorized build, exercise the original and new visits, switch between them, and check an offline return. In the PR, report what actually changed in the toy, the host and the save alongside the lesson. Mention any new asset size or startup work. Keep this evidence in the PR.

After both visits work, [compare the actual changes](orders/lesson-reuse/INVESTIGATE-lesson-reuse.json). Keep shared behavior where it earns its place. If all the glass and the jars share is a useful way to describe a lesson, keep that common brief and their separate implementations.
