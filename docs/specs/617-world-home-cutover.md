# 617 · Make the world the front door

Draft for review. The world remains at `/world/` on the held candidate. This spec describes the later Home switch after the owner accepts the [household play gate](610-world-on-an-engine.md#12-build-order-for-codex), physical-device save and Library checks, and a separately verified rollback build. It follows the [reversible Library doorway](616-world-library-door.md). The next world content stage still waits for its own play evidence.

## The two entrances

Use a small root page at `dist/index.html`. The ordinary `/` or `/index.html` entry opens `/world/`. An old root address with a nonempty fragment opens the current app instead, preserving the query string and the entire fragment. Leave fragment parsing to the current app. Route the exact `?from=world` query to the current app even without a fragment, so the already cached Library doorway still works. The browser chooses between two fixed same-origin URLs and replaces only the launcher history entry.

| Link opened | Destination after the launcher |
| --- | --- |
| `/` or `/index.html` | `/world/` |
| `/?theme=paper` | `/world/?theme=paper` |
| `/#cafe` | `/library#cafe` |
| `/?layout=wide#workshop/scale` | `/library?layout=wide#workshop/scale` |
| `/index.html#library/beat` | `/library#library/beat` |
| `/?from=world` | `/library?from=world` |
| `/library`, `/play/`, a film page, or `/world/` | Its own address and app |

Store the current app's HTML as `dist/library.html`. Cloudflare's default static HTML handling serves this at `/library`, so the page's relative paths still resolve from the root directory. Preserve the page's hash router, storage keys, saving preferences, and explicit return link to `/world/`. `dist/world/library-door.mjs` probes and opens canonical `/library?from=world`. Keep the existing doorway marker in the new launcher for a cached world that still probes `/?from=world`. That probe always goes to the network. The launcher also has usable ordinary links for a browser that cannot run its script. [Cloudflare static HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) and [RFC 9110 on fragment inheritance in redirects](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2)

The current HTML and modules continue to open same-origin learning records in the browser context that owns them. Keep spec 616's fixed Safari address and copy control for standalone play. The world saves remain in their own IndexedDB store. The launcher has no save code. No teaching or story content changes in the cutover.

## Offline root and rollback

Keep the existing `/world/` registration, verified generations and cache behavior. Add a small separate root worker for the launcher fallback. It handles only same-origin `GET` navigation requests to `/` and `/index.html`. Try the network first with an uncached request and bounded wait. For a disconnected or timed-out navigation it may serve the verified launcher from its own generation cache. Non-navigation probes and all other routes use the ordinary network. This worker never reads world caches or stores the Library, the Play shelf, films, scripts for other apps, or arbitrary responses under the root path. The `/world/` worker has the more specific scope once installed. [Service worker scope matching](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register#description)

The online launcher begins registration and proceeds to the selected destination with a bounded startup delay. An offline-ready root requires a completed launcher installation and a verified world generation. A first visit on a browser with no cached generation still requires a connection. Verify exact launcher bytes at install and fall back to a single built-in page if a required cache entry is missing. A warmed root can open the cached world with the host off. A bookmarked Library visit needs a connection under this cutover.

Prepare a rollback tree alongside the candidate. Restore the previous root app HTML and its ordinary bookmarks, and keep the tested `/world/` build, Library compatibility addresses, and the same save keys. The root worker checks the network on every relevant navigation, so a reconnected browser receives the rolled-back Home even if its previous worker still controls the tab. At the root worker's same script URL, the rollback tree supplies a pass-through successor that unregisters only its own registration when it activates. No step clears site data, unregisters the world worker, or deletes farm databases. An offline browser cannot observe a server rollback until it reconnects.

## Release proof

1. Use both current and older `/world/` doorway builds against the candidate. Open the Library, use its return link, and revisit an existing farm. Retain earlier world bytes, a second farm, an existing explorer with a bench save, and that explorer's saving preference. Exercise Safari and standalone storage contexts on the household iPad.
2. Check each root bookmark both with and without the host's HTML redirect. Include `#cafe`, `#workshop/scale`, `#library/beat`, `#post/ferry`, a query plus fragment, and an unfamiliar hash. Confirm the app receives the full address and the expected relative module paths. Back exits the replaced launcher entry. `/play/`, films, the Library and modules pass through untouched by the root worker.
3. On the same browser profile, warm each worker, stop the origin server, reopen `/`, and complete an existing world action with a saved farm. Confirm Library exit stays in the running world when offline. Include a stale or failed farm write and an explicit copy before the decision to leave.
4. With multiple tabs open, rehearse rollback online on the same origin and browser profile. A new root request sees rolled-back Home, the old hash links still work, an existing world tab can keep playing, and both local stores survive. Verify a reconnected client with the earlier active root worker, and check that the root successor settles without resetting the world worker. Repeat direct Library and `/world/` entries after rollback.
5. Keep the switched root and runtime drafts off the canonical site until the owner approves the household result and this exact candidate and rollback pair clear independent review. Compare deployed bytes against the tested tree. Record the release and the rollback point without publishing the household observations.
