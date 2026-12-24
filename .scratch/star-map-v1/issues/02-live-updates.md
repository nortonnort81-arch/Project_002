# 02: Live updates with pinned glide-and-flare arrival

**What to build:** With the page open, adding, changing or deleting a ticket or map shows up within about a second. Stars I've already seen never move. A new Star starts on the Star it links to, glides out to a free spot, appears white and fades to its colour with a brief flare, then is an ordinary Star. A deleted Star disappears. If the stream drops while the server runs, the page catches up by itself. See [the spec](../spec.md) (Server, Star Map diff, Live arrival on the page) and the [live-star-arrival prototype](https://github.com/nortonnort81-arch/Project_002/blob/prototype/live-star-arrival/prototype/live-star-arrival/index.html) (variant A).

**Blocked by:** 01 (Walking skeleton)

**Status:** ready-for-agent

- [ ] Star Map diff turns two Star Maps into events (Star added, changed or removed; Link added or removed); no events when nothing changed
- [ ] The server watches the working tree (ignoring `node_modules` and the like) and `.git` with chokidar, debounces changes (about 100–200 ms), re-scans, diffs and pushes events over SSE
- [ ] A full re-scan every 5–10 s catches missed file events
- [ ] Each event has a sequence number; on a gap or a reconnect the page re-fetches the snapshot
- [ ] On first load the snapshot's Stars are laid out together, then pinned
- [ ] On arrival every placed Star is pinned (`fx`/`fy`); the new Star starts on the Star its first Link points to (or near the middle) and glides with only itself free, then is pinned
- [ ] The arrival flare: white fading to the kind's colour, plus a ring flaring out twice (about 2 s); nothing stays marked "new"
- [ ] A removed Star and its Links disappear; the other Stars don't move
- [ ] Server end-to-end tests: add a ticket file → Star-added event; change a ticket → Star-changed event; delete a file → Star-removed event; each arrives within a few seconds
