# How does the page place and light up a new star when a skill run arrives live?

Type: prototype
Status: resolved
Assignee: nortonnort81-arch
Blocked by:

## Question

The page uses a `d3-force-3d` layout in 2D with an SVG renderer (see "Which front-end stack does the Star Map page use?"). When SSE brings a new star or link while the page is open, where does the new star land, how do the stars already placed stay still (pinned, or allowed to drift a little), and how does the new star light up so the eye catches it? Also: where does the one status note from "How does a Star Map show a project that only partly follows the workflow?" sit, and when does it go away? Build a rough page that feeds in stars one at a time to react to.

## Answer

Prototype: [prototype/live-star-arrival/index.html](https://github.com/nortonnort81-arch/Project_002/blob/prototype/live-star-arrival/prototype/live-star-arrival/index.html) on branch `prototype/live-star-arrival` (never merged). It feeds this repo's own journey in one event at a time, in three variants: A (pinned, glide from parent, flare), B (free drift, fly in from the edge, pulse and trail) and C (pinned, appear in place, stays "new" until looked at).

- Chosen: **A, as is**.
- **Placed stars stay still**: every star already on the page is pinned (`fx`/`fy`) before a new one arrives, so nothing the user has looked at moves.
- **Where a new star lands**: it starts on the star its first link points to (near the middle if it has no link yet) and the layout runs with only the new star free, so it glides out to a free spot nearby.
- **How it lights up**: it appears white and fades to its kind's colour, and a ring flares out from it twice (about 2 seconds). After that it is an ordinary star; nothing stays marked "new". A ticket that gets resolved fills in with its colour.
- **The status note**: a small chip in the top-left corner of the sky. It goes away as soon as its condition clears: the empty-sky note on the first star, the no-hook-log note on the first logged skill run. The unsupported-tracker note stays.
- Not chosen: B (the whole sky shifts up to ~100 px on each arrival, so stars move away from where you saw them) and C (the "new" mark and list add state to manage).
- Not settled here: tuning the layout's spacing (early stars bunch near the middle); that is layout tuning for the build, not an arrival question.
