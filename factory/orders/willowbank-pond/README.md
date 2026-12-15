# Willowbank · Around the pond

[LG-94](https://github.com/anotherpanacea-eng/fleet-coordination/blob/fleet-custody-state/backlog/cards/LG-94.json) · [Factory](../../../docs/specs/667-task-factory.md) · Five queued Gemini orders for Nano Banana 3. Codex directs. Wait for owner admission before generation.

The [manifest](../../../content/world/art-manifest.json) names these five objects. The [atlas](../../../dist/world/art/willowbank.json) at `dc926384` has no standalone frames for them. The heron’s pool already shows what the reeds and lily should look like. Separate pieces let the bank turn a corner without repeating the heron. The stone can mark a path, and the stump and shrub can frame the woods.

| Order | Study alongside the style key | Look for at 48 px |
| --- | --- | --- |
| [01 · Reeds](ART-GEN-reeds.json) | `marsh.png` | Both seed heads stand clear of the leaves and the stems meet at a single foot. |
| [02 · Lily pads](ART-GEN-lily-pads.json) | `marsh.png` | Both pads, a clear notch and one pale bloom read together. The notch stays open for the lake to show through later. |
| [03 · Bank stone](ART-GEN-rock-small.json) | Style key only | A single shallow stone reads clearly against sand. It has no bright rim or collectible sparkle. |
| [04 · Stump](ART-GEN-stump.json) | `tree.png` | A broad oval top with two rings and a rooted base distinguish the stump from a barrel. |
| [05 · Bank shrub](ART-GEN-bush.json) | `tree.png` | The low silhouette stays distinct from a tree and has no fruit that could suggest a pickup. |

## Handoff

1. Use the Willowbank-Gemini-Pond-20261214 packet. Make one take of the reeds, then pause for the owner and Codex to judge both seed heads at map size. Apply any correction before starting the other orders.
2. Start each order in a fresh square image session. Paste its `inputs.prompt` with just the listed fictional art references. Stop for a missing reference, different model or extra charge. Keep each original download unchanged with its actual extension. Increment the number for retries. Return the filename, take, displayed model, order revision and concerns.
3. The owner chooses each original. A separate pass follows the [object guide](../../../docs/world-art-prompts.md#4-ground-tiles-and-objects) to key one 96 × 96 transparent tile per object with its base at bottom centre. Check each named file and examine the edges over grass and water at 48 px. A partial manifest check can pass with files missing.
4. These orders cover generation only. Map placement, collision and game releases stay separate.
