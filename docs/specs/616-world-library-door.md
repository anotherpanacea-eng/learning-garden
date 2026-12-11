# 616 · A reversible Library doorway

Proposed for independent review. This is the Library increment after the [engine reaches prototype parity](615-world-prototype-parity.md), following [spec 610's owner decision about Home](610-world-on-an-engine.md#13-owner-decisions). The Library lets the household move from Willowbank square to the current app and its benches. This increment leaves the root page and published routes as they are. [Fleet issue and scope](https://github.com/anotherpanacea-eng/fleet-coordination/issues/1859)

## Walk through the Library and return

Place a visible Library doorway on the map in Willowbank square. It is reachable before any repair, school or broom choice. Tapping it brings the hero to a walkable point beside the door. A 44-pixel or larger labelled action opens a brief Library panel by touch or keyboard. Keep the handoff to the current app in that panel's grown-up controls. The handoff goes to the existing Home at `/?from=world` on the same origin while it still owns the current app. That fixed query flag exposes a labelled way back to `/world/` and carries no farm or explorer identifier. Ordinary Home visitors still get the same app and activities.

A known confirmed farm can leave when its writes finish. For a temporary visit with progress, or a stale or failed save, offer “Save a copy”, “Stay”, and an explicit choice to leave. Starting a local download stays on the world page. Leaving is a separate tap. Returning via the explicit link opens the world picker with the usual arrival point. Browser Back can restore the prior view if the browser kept it. Do not depend on that restoration, or automatically choose a farm when returning. Keep motion cleared when the world resumes.

The current app still reads its established explorer registry and save keys in the browser context that opens it. The world does not match a farm to a learning explorer by name, icon, slot or recent selection. The child returns to their own farm by its picture. Temporary play, saved farms and the current app's saving preference remain independent. On an iPad Home Screen installation, the old browser's local data may be separate. In standalone mode show the grown-up the fixed Library address and a copy control, with a short explanation to open it in Safari if their learning records are there. Don't start a new explorer automatically on their behalf. [WebKit on Home Screen web-app storage](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/#web-apps)

On an attempt to leave, check the Library entry with a short, uncached same-origin request. A timeout or unavailable response keeps the player in the world and says the Library needs a connection. No player data goes in the request. The world worker serves only the verified `/world/` generation and must not cache or claim the Library or its activities.

## Keep bookmarks when Home eventually changes

Treat the later Home cutover as a separate release and spec. The current app entry can move to a root-level sibling such as `/library.html`, so its relative styles and modules still resolve beside it and its own hash router still interprets the full fragment. Point both Library and legacy links at that entry in the cutover and always offer its return link. Keep any later root worker from storing or rewriting the Library entry and its modules, the Play shelf, or film pages. The owner decides the switch after verifying the doorway and rollback tree and meeting [spec 610's home gate](610-world-on-an-engine.md#12-build-order-for-codex): a week of ordinary use and two unprompted requests to play the world, recorded privately.

On the eventual root shell, `/` and `/index.html` without a fragment open the world. When either has an old nonempty fragment, a small browser-side handoff preserves the query and the entire fragment at the Library entry, including subpaths. The new root does not interpret old activity names. Use the same fixed same-origin destination for every such handoff and replace the history entry so Back can leave the app without looping. A static server rewrite alone cannot see a URL fragment. Root offline startup and the worker's eventual scope change have their own release check.

## Checks for this doorway

| Check | Expected behavior |
| --- | --- |
| Open doorway | Reach the Library by a path from a fresh farm. Open it with touch and with the labelled keyboard action. The current app and at least one bench load, including their relative resources, using the same origin. |
| Safe return | Return from the current app and select the earlier farm. Confirm its committed progress, another farm, and the learning app's independent explorer selection. Back works in both directions without stale walking. A failed save and a nonempty temporary visit both show the local copy option before leaving. On a physical iPad, verify that the grown-up can reach learning records previously saved in Safari from the installed world's Library panel. |
| Offline doorway | Reopen a cached world with the network unavailable, walk to the Library and try to leave. The world stays open, with the farm and temporary draft untouched. |
| Existing entries | Confirm that `/`, `/#cafe`, `/#workshop/scale`, `/#library/beat`, `/#post/ferry`, `/index.html#cafe`, and `/play/` still work at this stage. Confirm same-origin learner and prototype bytes with synthetic records. |

The later cutover repeats the fragment and subpath checks on its own local release tree, including the Library door, a direct activity and a no-fragment root. It also checks Back, root offline startup, and that the old app opens in a separate route online. Those root changes are outside this doorway build.

This is a routing and recovery boundary. It adds no teaching encounter, topic coverage, learner records, or changes to the existing app's curriculum.
