# Star Map v1

Status: ready-for-agent

Built from the wayfinder map [Star Map](../star-map/map.md). Each decision below links back to the ticket that holds its detail.

## Problem Statement

When I work through Matt Pocock's skills workflow on a project (wayfinder maps, research and prototype branches, specs, tickets, a glossary and ADRs), the journey is scattered across files and branches. I can't see at a glance what the project has produced so far, how those pieces connect, which questions are still open, or what just changed. I want to watch it take shape while I work, not reconstruct it from `git log` and a folder of markdown files.

## Solution

A local Star Map. I run one command against a repo, and it opens a web page on `localhost` that draws the project's journey as a constellation. Each Star is one thing the work produced: a map, a spec, a ticket, a `prototype/` or `research/` branch, or a doc. Links between Stars come only from what the repo itself records. The page watches the repo live: when a Skill run produces something new, its Star glides into the sky and flares so I notice it. Clicking a Star opens its details. A growth slider replays how the map grew. Skill runs are recorded by two Claude Code hooks I install once, so the Star Map can order the growth and show which Skill run probably made each Star.

## User Stories

### Starting and stopping

1. As a developer, I want to start the Star Map with one command in my repo's folder, so that I don't have to configure anything to see my project.
2. As a developer, I want to point the command at another repo's path, so that I can watch a repo without changing into its folder.
3. As a developer, I want the command to print the `localhost` address of the page, so that I know where to open it.
4. As a developer, I want the Star Map to stop when I close the command, so that nothing keeps running in the background.
5. As a developer, I want the Star Map to work offline, so that it doesn't depend on a CDN or GitHub.
6. As a developer, I want a clear error when the path isn't a git repo, so that I know why nothing is shown.

### Installing the skill-run hooks

7. As a developer, I want a separate setup command that installs the skill-run hooks into my repo, so that the server never changes my settings without asking.
8. As a developer, I want the setup command to add the two hooks without removing any hooks or settings I already have, so that my existing config keeps working.
9. As a developer, I want running the setup command twice to change nothing the second time, so that I can rerun it safely.
10. As a developer, I want the setup command to add the Star Map folder to `.gitignore`, so that the skill-run log is never committed.
11. As a developer, I want the setup command to tell me exactly which files it changed, so that I can review and commit the hook config.
12. As a developer, I want the hooks to need only Node, so that I don't have to install `jq` or anything else.
13. As a developer, I want Skill runs to be logged even while the Star Map isn't running, so that a later session still sees them.
14. As a developer, I want a typed `/skill` command, a Skill the model calls itself, and a Skill run inside a subagent each logged exactly once, so that the log is complete and free of duplicates.
15. As a developer, I want the log to keep only the Skill name, time, branch, folder and whether it ran in a subagent, so that prompts and arguments that may hold secrets never land on disk.
16. As a developer, I want slash commands that aren't Skills (built-in commands) left out of the log, so that the log holds only Skill runs.

### What becomes a Star

17. As a developer, I want each wayfinder map (`.scratch/*/map.md`) to be a map Star, so that each effort has a centre.
18. As a developer, I want each ticket file (`.scratch/*/issues/NN-*.md`) to be a ticket Star, so that each decision or build step shows.
19. As a developer, I want each to-spec spec to be a spec Star, so that the hand-off to building shows.
20. As a developer, I want each `prototype/*` and `research/*` branch to be a branch Star, so that the detours that answered questions show.
21. As a developer, I want `GLOSSARY.md` and each ADR in `docs/adr/` to be a doc Star, so that the vocabulary and the hard-to-reverse decisions show.
22. As a developer, I want an open ticket drawn hollow and a resolved ticket drawn bright, so that I can see what's still undecided.
23. As a developer, I want each kind of Star in its own colour, so that I can tell maps, specs, tickets, branches and docs apart.
24. As a developer, I want Skill runs that leave nothing behind (grilling, for example) never drawn as Stars, so that the sky shows only what the work produced.
25. As a developer, I want commits never to become Stars, so that the sky isn't flooded with noise.

### Links

26. As a developer, I want a "contains" Link from a map to each of its tickets, so that I can see which effort a ticket belongs to.
27. As a developer, I want a "contains" Link from a spec to each build ticket made from it, so that build tickets hang off their spec, not off the map.
28. As a developer, I want a "blocks" Link from each ticket named in a `Blocked by:` line, so that I can see the order the decisions had to go in.
29. As a developer, I want a "blocks" Link to stay drawn, dimmed, after the blocker is resolved, so that the route that was walked stays visible.
30. As a developer, I want a "resolved by" Link from a ticket to the branch it names, so that I can see which prototype or research answered it.
31. As a developer, I want a "mentions" Link when a ticket quotes another ticket's title or names a doc, so that the docs and loose references are connected.
32. As a developer, I want no Link drawn where the repo records none, so that the Star Map never guesses.
33. As a developer, I want a reference to a missing ticket or deleted branch listed as "not found" in the Star's details, not drawn as a ghost Star, so that I can spot broken references without the sky lying.

### The page

34. As a developer, I want the Stars laid out as a free-form graph, so that related Stars sit near each other.
35. As a developer, I want to click a Star and see its details in a modal (its kind, status, path or branch, the Skill run that probably made it, and its Links), so that I can zoom in without leaving the sky.
36. As a developer, I want Links that point at something missing listed in the modal as "not found", so that I can fix them.
37. As a developer, I want a small side panel with totals (Stars, Links, tickets resolved, Skill runs logged), so that I get the overall size at a glance.
38. As a developer, I want a growth slider that replays the map one step at a time, so that I can watch how the project unfolded.
39. As a developer, I want the growth slider ordered by the logged Skill runs where they exist, so that the replay follows what actually happened.
40. As a developer, I want the page to close the modal when I click outside it or press Escape, so that it's quick to dismiss.
41. As a developer, I want the page to fit a phone-width window, so that I can glance at it on a narrow screen.

### Watching live

42. As a developer, I want a new Star to appear within about a second of the file or branch appearing, so that the Star Map keeps up with my work.
43. As a developer, I want Stars I've already seen to stay exactly where they are when a new one arrives, so that the sky doesn't shift under me.
44. As a developer, I want a new Star to start on the Star it links to and glide out to a free spot nearby, so that I can see where it came from.
45. As a developer, I want a new Star to fade in from white to its colour with a brief flare (about two seconds), so that my eye catches it without it staying marked forever.
46. As a developer, I want a ticket that gets resolved to fill in with its colour live, so that I can see decisions land.
47. As a developer, I want a Star whose file or branch is deleted to disappear, so that the sky matches the repo.
48. As a developer, I want the page to keep up even if a file event is missed, so that a quiet watcher never leaves the sky stale for more than a few seconds.
49. As a developer, I want the page to reconnect by itself if the stream drops while the server is still running, so that I don't have to reload.

### Partial workflows and notes

50. As a developer, I want an empty sky with a short note listing what the Star Map looks for, when my repo has no traces yet, so that I know what to do.
51. As a developer, I want the first Star to appear live as soon as a trace does, and the empty-sky note to go then, so that the page rewards the first step.
52. As a developer, I want only the traces that exist drawn, with no ghost Stars and no "missing step" hints, so that a project that follows only part of the workflow still looks right.
53. As a developer, I want a hand-edited or malformed ticket still shown as a Star, with unreadable fields shown as "unknown", so that one bad file doesn't hide anything.
54. As a developer, I want a broken `Blocked by:` line to draw no Link rather than a wrong one, so that I can trust every Link.
55. As a developer, I want a "tracker not supported yet" note when my repo uses another issue tracker, and my branch and doc Stars still drawn, so that I know why the tickets are missing.
56. As a developer, I want a "Skill runs aren't being logged" note, with how to install the hooks, when the hook log is missing, so that I can turn on the growth order.
57. As a developer, I want a "N Skill runs logged, none has left a trace yet" note when runs exist but no Stars do, so that I know the hooks are working.
58. As a developer, I want the note to sit as a small chip in the sky's top-left corner and go away as soon as its condition clears, so that it informs me without getting in the way.

## Implementation Decisions

### Shape

- Plain HTML and native ES modules for the page, served by the Star Map's own Node server on `localhost`. No framework and no build step. npm dependencies are served from the server's own `node_modules` through an import map, so nothing comes from a CDN. ([Which front-end stack does the Star Map page use?](../star-map/issues/11-front-end-stack.md))
- One npm package with two commands: **start** (watch a repo and serve the page; the current folder by default, or a given path) and **setup hooks** (install the skill-run hooks into a repo). ([Which live-watch approach does Star Map use?](../star-map/issues/05-live-watch-approach.md))
- Nothing in v1 talks to GitHub or reads Claude Code session logs.

### Modules

1. **Star Map scan** (the deep module). Interface: given a repo path, return a Star Map: its Stars, Links, Skill runs and note. Hidden inside: working out the tracker, reading map, ticket, spec and doc files, listing branches through `git`, finding Links, reading the hook log, matching Skill runs to Stars, and building the note. It is a function of the repo's current state: scanning an unchanged repo twice gives the same result.
   - **Star**: a stable id (the repo-relative path for files, the branch name for branches), kind (`map`, `spec`, `ticket`, `branch`, `doc`), title, status (`open`, `resolved`, `exists` or `unknown`), where it lives (path or branch), when it first appeared, the fields read from it (each one either a value or "unknown"), the references that pointed at nothing ("not found"), and the Skill run that probably made it, if any.
   - **Link**: from, to, kind (`contains`, `blocks`, `resolved by`, `mentions`) and whether it is dimmed (a `blocks` Link whose blocker is resolved).
   - **Skill run**: time, Skill name, branch, folder and whether it ran in a subagent.
   - **Note**: zero or more short lines, or none.
2. **Star Map diff**. Interface: given the previous and next Star Map, return the changes as events: Star added, changed or removed; Link added or removed; Skill run added; note changed. An empty list when nothing changed.
3. **Server**. Watches the repo, re-scans, diffs and pushes. Serves three things: the page and its modules; the current Star Map as one JSON snapshot; and an SSE stream of diff events. On connect, the page fetches the snapshot, then applies events from the stream. Each event carries a sequence number so the page can tell it missed one and re-fetch the snapshot.
   - chokidar watches the working tree (ignoring `node_modules` and the like) and `.git`. A `.git` event is only a cue to ask `git` again, because refs can be packed or stored as reftable.
   - Changes are debounced (about 100–200 ms) before a re-scan.
   - A full re-scan every 5–10 s is the safety net for missed events.
   - It also watches the hook log, so new Skill runs arrive live. ([How can a web page watch a local repo for changes live?](../star-map/issues/03-live-watch-options.md))
4. **Hook setup**. Merges the two hook entries into the target repo's `.claude/settings.json`, keeping every existing key and hook. It copies the hook script into the repo, adds the Star Map folder to `.gitignore`, and prints what it changed. It is idempotent.
5. **Hook script**. Reads one hook payload on stdin, adds the time and branch (`git rev-parse --abbrev-ref HEAD` in the payload's folder), and appends one JSON line to the skill-run log in the repo's git-ignored Star Map folder. Node only. ([Does the hook feed record every skill run, including in subagents?](../star-map/issues/08-hook-feed-check.md))
6. **Page**, in three parts. Only the renderer knows how Stars are drawn, so a 3D renderer can replace it later.
   - **Model**: holds the Stars and Links from the snapshot and applies events.
   - **Layout**: `d3-force-3d` run in 2D.
   - **Renderer**: SVG; it draws the sky, the modal, the side panel, the slider and the note chip.

### The skill-run hooks

- The tested config is two project **command** hooks, both `async`, running the hook script:
  - `UserPromptExpansion` catches typed `/skill` commands (it fires instead of `PreToolUse`).
  - `PreToolUse` with matcher `Skill` catches Skills the model calls, including inside subagents.
  - Each case was tested to log exactly once. ([Can a Claude Code hook record each skill run as it happens?](../star-map/issues/06-hook-skill-feed.md))
- Skill name: `command_name` from `UserPromptExpansion`, or `tool_input.skill` from `PreToolUse`.
- **Change from the tested script**: the tested script writes the whole payload, which includes the prompt and arguments. v1 writes only `ts`, `branch`, `skill`, `cwd`, and `agent_id`/`agent_type` when present. Session logs can hold secrets, so the log keeps only what the Star Map uses. ([Can Claude Code session logs show which skill ran, and when?](../star-map/issues/02-session-logs.md))
- **Skipping commands that aren't Skills**: a `UserPromptExpansion` whose `command_source` is not a skill source is skipped. This filter is untested (see Further Notes).
- The log lives in the watched repo, in a Star Map folder that git ignores. A fresh clone has no log, and its Star Map comes from repo traces alone.

### Reading the repo (local-markdown tracker only)

([Which skills and traces does Star Map's first version read?](../star-map/issues/09-v1-cut-line.md), [What traces does each Matt Pocock skill leave in a repo?](../star-map/issues/01-skill-traces.md))

- **Tracker check**: if `docs/agents/issue-tracker.md` exists and describes a tracker other than local markdown, skip the `.scratch` reading and add the "tracker not supported yet" note line. Without that file, read `.scratch` as local markdown.
- **Map Star**: `.scratch/<effort>/map.md`. Its title comes from its first `# ` heading.
- **Spec Star**: `.scratch/<feature>/spec.md`, or another top-level markdown file in a `.scratch/<feature>/` folder that has a `## Problem Statement` heading. Status comes from its `Status:` line. Build tickets live in that folder's `issues/`.
- **Ticket Star**: `.scratch/<folder>/issues/NN-*.md`.
  - Fields: title (first `# ` heading), `Type:`, `Status:`, `Blocked by:` and the body.
  - Status `resolved`, `done` or `closed` is drawn resolved. Any other readable status is open. No readable status is `unknown`, drawn hollow.
  - Field lines are read in both the plain form (`Status:`, `Blocked by:`) and the bold form the local to-tickets template writes (`**Status:**`, `**Blocked by:**`). In `Blocked by:`, only the leading two-digit numbers count; titles in brackets and "None" are ignored.
  - A ticket whose body has `## What to build` or `**What to build:**` is a build ticket, contained by the spec in its folder. Every other ticket is contained by the map in its folder.
- **Branch Star**: each `prototype/*` and `research/*` branch, local or remote-tracking, deduplicated by name. Status is `exists`.
- **Doc Star**: `GLOSSARY.md` at the repo root, and each markdown file in `docs/adr/`. Status is `exists`.
- **When a Star first appeared** orders the growth slider:
  - a file: its first commit, or the time the server first saw it if it isn't committed;
  - a branch: the time of its oldest commit that isn't on the default branch;
  - a resolved ticket's resolution: the last commit that changed the file.
- **Placement, not parsing, makes a Star**: a malformed file in the right place is still a Star. A field that can't be read is "unknown", and no Link is drawn from it. ([How does a Star Map show a project that only partly follows the workflow?](../star-map/issues/10-partial-workflow.md))

### Links

([Which links does a Star Map draw between stars, and how is each one found?](../star-map/issues/07-star-links.md))

- **Contains**: map → each ticket in its folder's `issues/` (except build tickets); spec → each build ticket in its folder.
- **Blocks**: each number in a ticket's `Blocked by:` line → that ticket in the same folder. Dimmed once the blocker is resolved.
- **Resolved by**: ticket → each real `prototype/*` or `research/*` branch whose name appears in the ticket's body (as text or inside a link).
- **Mentions**: ticket → another ticket whose exact title the body quotes; ticket → doc when the body names `GLOSSARY.md` or an ADR path.
- **Dangling reference**: a `Blocked by:` number with no file, or a `prototype/`/`research/` branch name in a body that no longer exists. It draws no Link and no Star, and is listed in the Star's details as "not found".

### Matching a Skill run to a Star

- This rule was left to the spec by [Which skills and traces does Star Map's first version read?](../star-map/issues/09-v1-cut-line.md).
- A Star's "probably made by" is the latest logged Skill run on the same branch at or before the moment the Star first appeared, and no more than 30 minutes before it.
- It is shown only in the modal, worded as a guess ("probably made by"), and never drawn as a Link.
- Skill runs that matched no Star still order the growth slider and count in the side panel.

### Growth slider

- Steps, ordered by time: each logged Skill run, each Star appearing, and each ticket being resolved.
- Stars that appeared with no logged Skill run near them get their own step.
- At step N the page shows the Stars and Links that existed then, with the step's time and Skill name.
- The slider follows live arrivals when it sits at the latest step, and stays put otherwise.

### Live arrival on the page

From the prototype in [How does the page place and light up a new star when a skill run arrives live?](../star-map/issues/12-live-star-arrival.md) (variant A, chosen as is).

- **Pinned**: before a new Star joins the layout, every Star already placed is pinned at its position (`fx`/`fy`), so nothing the user has seen moves.
- **Start position**: the new Star starts on the Star its first Link points to, or near the middle if it has none yet. The layout runs with only the new Star free, so it glides to a free spot nearby, then is pinned too.
- **Flare**: the new Star appears white and fades to its kind's colour, and a ring flares out from it twice (about 2 s). After that it is an ordinary Star. Nothing stays marked "new".
- **Resolved ticket**: it fills with its colour.
- **Removed Star**: it and its Links are removed. The other Stars stay pinned.
- **First load**: the snapshot's Stars are laid out together in one run, then pinned.
- **Note chip**: one chip in the sky's top-left corner holds all current note lines, and each line goes as soon as its condition clears. The prototype's tuning (charge, collide radius, link distance) is a starting point only.

### The note

([How does a Star Map show a project that only partly follows the workflow?](../star-map/issues/10-partial-workflow.md))

- No Stars: "No Stars yet", plus what the Star Map looks for (`.scratch/*/map.md`, `prototype/` and `research/` branches, `GLOSSARY.md`, `docs/adr/`).
- Another tracker: "Tracker not supported yet". Stays for as long as that is true.
- No hook log: "Skill runs aren't being logged", plus the setup command to run.
- A hook log but no Stars: "N Skill runs logged, none has left a trace yet".

## Testing Decisions

- **What makes a good test**: it drives the system from outside, through one of the two seams below, and checks what a user would see (Stars, Links, notes, events). It never checks internal helpers, parsing steps or file-reading order. It should survive a refactor of the scan's internals untouched.
- **Test runner**: Node's built-in `node:test` and `node:assert`, so no test dependencies. Each test builds a throwaway git repo in a temp folder (`git init`, write files, commit, make branches) and deletes it afterwards.
- **Seam 1: Star Map scan** (most tests). Give it a temp repo, assert on the returned Star Map. Covers:
  - each Star kind, and the open/resolved/unknown statuses;
  - all four Link kinds, plus the dimmed `blocks` Link;
  - build tickets contained by their spec;
  - dangling references listed as "not found";
  - malformed files still becoming Stars with "unknown" fields;
  - the unsupported-tracker case;
  - each note line;
  - reading the hook log;
  - the Skill-run matching rule (same branch, within 30 minutes);
  - growth ordering.
- **Seam 2: the running server** (a few end-to-end tests). Start the server on a temp repo and a free port. Fetch the snapshot, open the SSE stream, then change the repo and assert that the right event arrives within a few seconds. Cases:
  - add a ticket file → a Star-added event;
  - resolve a ticket → a Star-changed event;
  - create a `prototype/*` branch → a Star-added event;
  - delete a file → a Star-removed event;
  - pipe a real `PreToolUse` payload through the **real hook script** in the temp repo → a Skill-run-added event and the no-log note clearing;
  - the page and the `d3-force-3d` module are served from `localhost`.

  Hook setup is tested here too: run it twice on a repo with an existing `.claude/settings.json`; the existing hooks survive, the two new ones appear once, and `.gitignore` gains the Star Map folder once.
- **Not automated**: the page's layout, flare, modal, slider and note chip. They are checked by hand in a browser against this repo, using the prototypes as reference.
- **Prior art**: the repo has no code or tests yet, so these are the first. The closest prior art is the manual hook check in [Does the hook feed record every skill run, including in subagents?](../star-map/issues/08-hook-feed-check.md), whose payload shapes the hook-script test should reuse. Two throwaway prototypes are on branches that are never merged: [prototype/star-map](https://github.com/nortonnort81-arch/Project_002/blob/prototype/star-map/prototype/star-map-prototype.html) (the look) and [prototype/live-star-arrival](https://github.com/nortonnort81-arch/Project_002/blob/prototype/live-star-arrival/prototype/live-star-arrival/index.html) (live arrival, with a tiny static server and the import map).

## Out of Scope

- Comparing or drawing several projects at once.
- A fixed catalogue or diagram of the Skills that's the same for every project, and with it any ghost Stars or "missing step" hints.
- Sharing the Star Map publicly or teaching others with it.
- A 3D view (planned for a later version; the separate renderer and `d3-force-3d` layout leave the way open).
- Any tracker other than local markdown (GitHub, GitLab and others get the "tracker not supported yet" note only).
- Traces planned for later versions: triage (labels, `.out-of-scope/`), pr (`## Merge Danger`), teach (`lessons/`, `MISSION.md`), wizard script headers, to-questionnaire files, setup-matt-pocock-skills (`docs/agents/`), and commits from implement, tdd and retro.
- Backfilling Skill runs from Claude Code session logs.
- A browser-only mode (`FileSystemObserver`), a background service or auto-start, and anything that talks to GitHub.
- Drawing Skill runs that leave no trace as Stars or marks of their own.

## Further Notes

- **Untested**: whether `UserPromptExpansion` also fires for slash commands that aren't Skills, and whether `command_source` tells them apart. The first build ticket that touches the hook script should check this with a built-in command and a plugin command, and adjust the filter.
- **Git Bash trap**: when testing hooks from Git Bash on Windows, set `MSYS_NO_PATHCONV=1`, or a bare `/skill` argument is rewritten into a Windows path.
- The current hook config in this repo (`.claude/settings.json` and the hook script) is the tested version from the hook-feed check. The setup command should install the trimmed-log version described above, and this repo's copy should be replaced by it.
- Layout spacing needs tuning during the build: in the prototype, Stars that arrive early bunch near the middle.
- This repo is its own first test subject: its `.scratch/star-map/` map, 12 tickets, research and prototype branches and `GLOSSARY.md` should all appear when the Star Map is pointed at it.
