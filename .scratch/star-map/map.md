# Star Map

Labels: wayfinder:map

## Destination

A buildable spec for the first version of **Star Map**: a web page that watches one repo live and draws that project's journey through Matt Pocock's skills workflow as a growing constellation. When this map is clear, hand off to `/to-spec`.

## Notes

- Domain: developer tooling. Vocabulary lives in `GLOSSARY.md` (Star Map, Skill, Flow, Phase).
- Settled while charting:
  - It's for the user's own use first.
  - It covers one repo at a time.
  - It runs as a web app or web page.
  - It should look like a constellation.
  - It grows as the project grows, by watching the repo live.
  - It learns what happened from the repo's own files and branches.
- Skills: every grilling ticket uses `/grilling` and `/domain-modeling`; prototype tickets use `/prototype`.
- Tracker: local markdown (`.scratch/star-map/issues/`). Run `/setup-matt-pocock-skills` to move to a real tracker.

## Decisions so far

- [What traces does each Matt Pocock skill leave in a repo?](issues/01-skill-traces.md): labels, issue headings, file paths and `prototype/`/`research/` branches identify most skills; commits don't; the grilling-type skills leave nothing.
- [Can Claude Code session logs show which skill ran, and when?](issues/02-session-logs.md): yes, but the format is internal and unstable; use repo traces first, hooks as the live feed, logs only as backfill.
- [How can a web page watch a local repo for changes live?](issues/03-live-watch-options.md): best fit is a small local Node server (chokidar + git queries, pushed over SSE), with polling as a safety net; browser-only and GitHub options fall short.
- [Can a Claude Code hook record each skill run as it happens?](issues/06-hook-skill-feed.md): yes; `UserPromptExpansion` (typed) + `PreToolUse` on `Skill` (model-invoked) in project settings can log each run for the server to tail; untested.
- [What does a Star Map look like, and what is one star?](issues/04-constellation-prototype.md): one star is one thing the work produced (map, ticket, branch, doc), laid out as a linked graph that grows with each skill run; clicking a star opens its details in a modal.
- [Which live-watch approach does Star Map use?](issues/05-live-watch-approach.md): a local Node server (chokidar + `git`, SSE, polling backup) started by one command, fed by two project command hooks that append skill runs to a git-ignored log; local only, no GitHub, no session-log backfill.
- [Which links does a Star Map draw between stars, and how is each one found?](issues/07-star-links.md): four links (contains, blocks, resolved by, mentions), each drawn only from a repo trace; a missing trace leaves the star unlinked, and a dangling reference shows only in the modal.
- [Does the hook feed record every skill run, including in subagents?](issues/08-hook-feed-check.md): yes; the two hooks logged a typed `/skill`, a model-invoked skill and a skill inside a subagent (tagged with `agent_id`), each exactly once; the working config is `.claude/settings.json` plus `.claude/hooks/star-map-log.mjs`.
- [Which skills and traces does Star Map's first version read?](issues/09-v1-cut-line.md): local-markdown tracker only; stars are maps, specs, tickets, `prototype/`/`research/` branches and docs; triage, pr, teach and commits wait; skill runs with no trace show only in a star's modal and the growth order.
- [How does a Star Map show a project that only partly follows the workflow?](issues/10-partial-workflow.md): draw only the traces that exist (no ghost stars); malformed files still become stars, with unreadable fields shown as "unknown"; one short note covers an empty sky, an unsupported tracker and a missing or trace-less hook log.
- [Which front-end stack does the Star Map page use?](issues/11-front-end-stack.md): plain HTML and ES modules served by the Node server, no framework and no build step; separate model, `d3-force-3d` layout (2D in v1) and SVG renderer; npm dependencies served locally through an import map.
- [How does the page place and light up a new star when a skill run arrives live?](issues/12-live-star-arrival.md): placed stars stay pinned; a new star glides out from the star it links to, flares briefly, then is ordinary; the status note is a corner chip that goes once its condition clears.

## Not yet specified

- Nothing left: no fog and no open tickets. The way is clear; hand off to `/to-spec`.

## Out of scope

- Comparing or drawing several projects at once.
- A fixed catalogue or diagram of the skills that's the same for every project.
- Sharing it publicly or teaching others with it.
- A 3D view: planned for a later version. v1's separate renderer and `d3-force-3d` layout leave the way open (see [Which front-end stack does the Star Map page use?](issues/11-front-end-stack.md)).
