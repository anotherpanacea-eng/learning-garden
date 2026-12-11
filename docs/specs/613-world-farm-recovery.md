# 613 · Keeping a farm and recovering an earlier town

Proposed for independent review. This specifies the first durable save in the engine world at `/world/`, following the [walking shell](https://github.com/anotherpanacea-eng/learning-garden/pull/544) and [first cauldron round](https://github.com/anotherpanacea-eng/learning-garden/pull/543). It turns [spec 610](610-world-on-an-engine.md#9-save-and-data) into one recoverable barn repair per farm. [Fleet issue and scope](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1850).

## Choose where the visit belongs

Show the pictures of the farms already on this device. Opening a picture enters that farm. “Just explore” starts a temporary visit, with the same paths and cauldron round. From the grown-up panel, a temporary visit can become a new farm with a picture and its current settled progress. A grown-up can choose a different farm from the same panel. Keep the visit’s owner fixed until that deliberate switch, even if another tab chooses a different picture.

A farm has its own locally generated ID. Use the ID for ownership and assign each saved farm a distinct picture on the device. A permitted local hero name stays with that farm, entered on the device and rendered as plain text. The farm picker runs independently of the existing learning app’s explorer registry. A reused registry slot, matching icon, or currently selected lesson explorer never assigns a farm. The learning app’s profile IDs, saves, progress controls, and URLs remain untouched.

## What survives a reload

Use IndexedDB on the current site, in the world’s own database. Keep one record per farm with its ID, picture, optional local name, save version, revision, and committed progress. Store counts and stable codes for bag contents, a carried mending potion, and a repaired barn. Use a versioned place record for the barn so future approved repair fields can be added without replacing the earlier state. The first retained change is the repaired barn, still standing when the explorer returns. No service worker or cross-device synchronization is part of this slice.

The temporary cauldron construction stays in memory. A placed ingredient may be refunded to the bag until a successful stir. The last durable bag includes any ingredients in an unbrewed draft, so a reload before stirring recovers them. A successful stir spends the ingredients and records the carried potion in one transaction. Delivery consumes the potion and records the repaired barn in one transaction. Closing the panel after a committed action leaves that action settled. Reloading the farm starts at the usual arrival point with its committed progress.

Read known fields and preserve unknown fields when writing a supported record. Validate the types and ranges the existing fields need, and preserve a raw recovery copy if an import includes unreadable or newer material. A read or interrupted write cannot replace an existing record with defaults. Compare the loaded revision with the current one in the same read-write transaction that applies the next action. If another tab committed first, leave its confirmed farm intact and keep this visit in memory. Offer a local copy of the unsaved visit before reloading the confirmed farm.

Show “This visit isn’t saved” if storage is unavailable. Keep the visit playable and offer a local progress copy after a failed write. Report a save as complete only once the transaction has finished. When a tab is interrupted before confirmation, reload and check whether that action committed before offering a retry.

## Recover a town or restore a file

The original prototype has one shared `lg-world-prototype-v1` value. Its presence enables “Recover an earlier town” in the grown-up panel. It cannot create a farm by itself. Preview what is readable before confirming the destination. Use the existing prototype reader to project the supported fields after first checking that the raw value is a readable object. Distinguish an empty town from a damaged source before enabling confirmation. Carry recognized progress such as repairs, colours, businesses, school and bag counts into the imported farm. Keep recognized progress for places the current round cannot show available for the later parity work, and keep the original recovery bytes for fields the reader does not recognize. Leave the prototype key byte-for-byte unmodified.

Both legacy recovery and file restore create a new farm chosen by the grown-up, with a local picture and ID. Confirm that both the destination ID and the chosen picture are still free in the transaction that creates the farm. A successful recovery keeps the exact source bytes in the farm’s local recovery data. A failed or canceled recovery keeps the original readable or available for a separate local copy. The import path never changes or replaces an existing farm, including when two tabs try to use the same new destination.

“Save a copy” explicitly creates a downloadable JSON farm-progress file with a format identifier and supported version. Its contents cover world progress. Farm IDs, revisions, the chosen local hero name and learning records stay on the device. A fresh import receives a new farm ID. Show a preview before “Load a copy” and require confirmation of the new destination. An unrecognized version or malformed file leaves the file and saved farms available. Offer an explicit local copy of the earlier town’s original bytes for recovery. Keep these controls local without sending files or learner information to a service.

## Verify before claiming recovery

| Check | Expected behavior |
| --- | --- |
| First visit and independent farms | Explore temporarily. Create two farms using different pictures and repair the barn in one. Reload and switch between them. Only the selected farm shows its own repair. Resetting or reusing an existing learning-app slot leaves the farms independent. |
| Atomic round changes | Reload before stirring, after making a potion, and after delivery. Recover the unbrewed ingredients, then the single potion, then the repaired barn with the potion spent. Inject one aborted write and verify the earlier confirmed record is intact. |
| Legacy previews | With a valid earlier town, open the preview, cancel, then deliberately import into a newly chosen farm. Keep the original bytes, including unknown fields. Test a valid empty object, malformed JSON, and a missing key with their distinct recovery behavior. |
| File recovery | Export one farm and import into a fresh browser fixture. The repair returns, the farm has a new local ID, and a local hero name and learning records are absent from the export. Unsupported version, occupied destination and cancel all preserve existing farms. |
| Two tabs and unavailable storage | Race two imports to the same destination and two writes to one farm. One transaction wins each race. Test a blocked or full store, continued temporary play, meaningful reload behavior, and local copy of unsaved progress. |
| Existing app and release gates | Verify the prototype key and synthetic learning-app values remain byte-for-byte intact, and existing routes still open. Verify the browser recovery and reload flows against the integrated candidate. Physical replay and production release retain their separate gates. |

This slice stores play state for one local farm. The cauldron spec owns the teaching encounter. The persistence slice adds no new learning operation, curriculum mapping, learner observation, or school record.
