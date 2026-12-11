# 614 · Keep a complete world available offline

Proposed for independent review. This follows the [engine walking candidate](https://github.com/anotherpanacea-eng/learning-garden/pull/544), the [first cauldron round](612-world-first-cauldron-round.md), and [local farms and recovery](613-world-farm-recovery.md). It implements the offline step in the [engine roadmap](../roadmap.md#engine-world--execution) on the private candidate branch. The engine remains off the published `/world/` route until prototype parity and save recovery are ready. [Fleet issue and scope](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1855)

## Reopen a farm without a connection

Open `/world/` online once on a supported browser. The world can be played while the device downloads the files it needs. Show offline readiness in the grown-up panel only after a complete generation is active. Once ready, reopen `/world/` without a connection, choose a local farm, and keep playing. Picking, stirring, delivery, reload and local copies follow spec 613 and use the same IndexedDB records online and offline.

If a first download fails, the connected game remains playable and the grown-up panel can retry the download. The panel explains when offline play is unavailable, including when the browser cannot register the worker. A cold device that has never finished an install needs a connection. Keep these messages out of the opening picture picker.

## Install and use one generation

Register one same-origin service worker from beneath `/world/` with that explicit scope and `updateViaCache: 'none'`. Keep the world URL as `/world/`. Give each generation a deterministic fingerprint based on its worker source and the ordered paths and SHA-256 hashes of its runtime files. Generate the manifest from the candidate's bytes. Include the start page, styles, JavaScript dependencies, map, tileset, and any other file required to play this round offline. Serve no farm records or user-supplied files through the cache. The manifest and worker are fetched by the browser's update path.

The install step fetches each listed file with an HTTP-cache bypass. Accept only successful, same-origin, unredirected responses matching the manifest's hash. Write them to the new generation's own named cache. Complete installation only after every file passes and has been written. An interrupted, blocked, or mismatched install never activates and never changes the working cache. Keep any incomplete files inaccessible to visits. A later successful activation may prune old caches under the world prefix after their clients are gone. Do not remove caches belonging to another surface.

Let the service worker lifecycle keep a complete update waiting while an old worker still controls a world tab. Do not force immediate activation or claim an already-open tab from a different generation. The grown-up panel can say an update is ready and tell the user to close world tabs and reopen when convenient. Existing tabs continue using their own complete generation. The next opening after activation uses the new generation from its first response.

For controlled visits, serve listed world requests from that worker's cache, including the `/world/` start page. A cache miss may use a network response only if it matches the expected hash. Otherwise show a retryable load failure and keep the farm separate. A missing file must not come from another generation. Pass through unlisted requests and requests outside `/world/` without storing them. `/`, `/play/`, direct activity links, their storage, and their routing remain independent. The worker never reads farm or lesson storage and never handles a raw save or restore file.

The world has no new learning operation, learner observations, or curriculum mapping in this slice. Offline support does not claim that iPad or Safari will keep storage indefinitely. The grown-up panel still offers “Save a copy.” The [service worker lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) and [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/) govern the device behavior.

## Verify the candidate

| Check | Expected behavior |
| --- | --- |
| Manifest and actual playback | Regenerate the manifest with byte-identical output. Inspect a browser's cold and warm same-origin asset requests for the full barn round. Every required runtime file belongs to the generation, including whichever renderer is used. |
| First install and failure | With a fresh browser, fail one required response, then retry. Online play stays available during failure. Readiness appears only after a complete active install. |
| Interrupted or mixed update | Warm amber, then let blue serve an amber tileset or omit its tileset. Amber still works offline and blue never activates. Also remove a required file from the active cache and verify a different version of that file is rejected. |
| Waiting and activation | Keep an amber tab open while installing a complete blue generation. Open another world tab and confirm neither tab pairs a map with the other generation's tileset. Close all world tabs, reopen offline, and observe the blue map and marker together. |
| Offline farm | Create and save a synthetic farm, reopen offline after a completed install, perform a pickup and a barn round, reload, and check the new progress and local copy. Repeat with a temporary visit to confirm that it stays temporary. |
| Ownership and isolation | Preseed other caches and the prototype and learning-app keys. Verify their bytes, routes and registration scope after install, failure and activation. Check Home, `/play/` and a direct activity link. Keep a physical iPad home-play check for release. |

Use the handoff's deliberately different amber and blue map defaults and tileset markers so a mixed generation is visible. The walking candidate's observed request list is a starting point. Add the cauldron and recovery runtime files observed on the current candidate.
