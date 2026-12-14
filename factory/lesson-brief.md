# Writing a lesson for an existing toy

Start with a moment in the story. What does the player want to do, and which familiar object lets them try? Put the answers below in the existing slice spec. Keep any answer already in the [five tests](../docs/specs/666-learning-in-the-world.md) there and point to it. This is a writing aid for the [factory](../docs/specs/667-task-factory.md). No new file format or runtime is required.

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

**Lucie’s desk.** A Paris photograph and a Nile object can both use [the glass](../dist/world/glass.mjs). The source credit, image, target positions, lens limits and replies belong to the encounter. Paris asks which source answers a question. The Nile cards can support two interpretations. Keep [Paris’s single-answer check](../dist/world/archive-core.mjs) local. Show how the next object could change the evidence and replies without a new lens or menu.

**Ember’s jars.** At the birthday, fill jars for a whole party. In the Loft, serve just the two late arrivals. The guest count and reason to pour change. [The recipe and capacity checks](../dist/world/birthday-core.mjs) and [jar drawing](../dist/world/birthday-jars.mjs) can serve both. Each visit owns its own tray. Test the same pour in both places, then close one and verify the other is undisturbed.

## From a proposal to evidence

In each spec, show one variation by changing only lesson material. Identify the source files that should remain untouched. For a later authorized build, exercise the original and new visits, switch between them, and check an offline return. In the PR, report what actually changed in the toy, the host and the save alongside the lesson. Mention any new asset size or startup work. Keep this evidence in the PR.

After both visits work, [compare the actual changes](orders/willowbank-next/INVESTIGATE-lesson-reuse.json). Keep shared behavior where it earns its place. If all the glass and the jars share is a useful way to describe a lesson, keep that common brief and their separate implementations.
