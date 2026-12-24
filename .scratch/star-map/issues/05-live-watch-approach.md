# Which live-watch approach does Star Map use?

Type: grilling
Status: resolved
Assignee: nortonnort81-arch
Blocked by: 03, 06

## Question

Given the options in "How can a web page watch a local repo for changes live?", and "Can a Claude Code hook record each skill run as it happens?", which approach (and which skill-run feed) does Star Map's first version use, and what does that commit us to (a local server process, a browser API, GitHub dependence)?

## Answer

Settled by grilling. Nothing in v1 depends on GitHub; the only thing it needs is a local Node process.

- **Watching the repo**: a local Node server. chokidar watches the working tree and `.git`. Each debounced change is a cue to ask `git` for the current state, and the server pushes what changed to the page over SSE. A `git` poll every 5–10 s backs it up. There's no browser-only (`FileSystemObserver`) mode in v1.
- **Starting it**: one command, run when you want it, against a repo (its own folder by default, or a path you give). It serves the page on `localhost` and stops when closed. There's no background service and no auto-start.
- **Skill-run feed**: two project **command** hooks. `UserPromptExpansion` catches typed `/skill` commands and `PreToolUse` with matcher `Skill` catches skills the model calls. Each appends one line per skill run with the time and branch, which the hook adds itself, and the server reads new lines as they arrive. This was chosen over `http` hooks so that runs are still recorded while the server is off.
- **Installing the hooks**: a separate setup step adds them to the watched repo's `.claude/settings.json`. The server never edits settings silently. The hook command needs only Node, not `jq`.
- **Where the log lives**: inside the watched repo, in a Star Map folder that git ignores. A fresh clone rebuilds its map from repo traces only.
- **No backfill** from Claude Code session logs in v1. Older skill runs appear only where they left repo traces.
- **Follow-up**: the hook config is still untested, and so is whether the hooks fire inside subagents. That's now the ticket "Does the hook feed record every skill run, including in subagents?", which blocks the hand-off to `/to-spec`.
