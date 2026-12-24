# How can a web page watch a local repo for changes live?

Type: research
Status: resolved
Blocked by:

## Question

What are the practical ways for a web page to update live when a local git repo changes (new files, edited files, new branches, new commits)? For example:
- a small local server that watches files and pushes over WebSocket or SSE
- the browser's File System Access API
- polling git
- GitHub webhooks or the GitHub API for a pushed repo

For each one, give its setup cost, its delay, whether it sees branches and commits, and what it can't see.

## Answer

Findings: [research/live-watch-options.md](https://github.com/nortonnort81-arch/Project_002/blob/research/live-watch-options/research/live-watch-options.md) on branch `research/live-watch-options` (never merged).

- **Strongest option: a small local Node server.**
  - chokidar watches the working tree and the `.git` refs and logs.
  - On each debounced change, it asks `git` for the current state, compares it with the last snapshot, and pushes the difference to the page over SSE.
  - Latency is about 100 ms, it works in every browser, and it sees files, branches and commits.
- Raw `fs.watch` has gaps on Windows and network drives. Treat `.git` events only as a cue to ask `git`, because ref files can be packed or stored as reftable.
- The browser's `FileSystemObserver` is experimental and works only in Chromium-based browsers, and it can't run `git`. It suits only an optional no-install mode.
- Polling `git` is the most robust but only as fast as its interval. It's best as a 5–10 s safety net alongside the watcher.
- GitHub webhooks and the API see only pushed work, so they can't drive live local watching. They might suit a later hosted view.
