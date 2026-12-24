# Live-watching a local git repo from a web page

Research for **Star Map**, a web page that watches one repo live and draws its journey as a growing constellation.
Question: what are the practical ways for a page to update when a local repo changes (new or edited files, new branches, new commits)?

Researched 2026-12-25 against primary sources (linked inline).

## TL;DR

**Use a small local Node server.** Have it watch the working tree and `.git/` with chokidar, then ask `git` itself what changed and push events to the page over Server-Sent Events (SSE). It is the only option that works in every browser, sees files, branches and commits, and gets changes to the page in well under a second. Add a slow poll (every few seconds) as a safety net for events the watcher drops. The browser-only `FileSystemObserver` works only in Chromium and is still experimental. GitHub webhooks only fire after a push, so they can't see local work.

| Option | Setup cost | Latency | Files | Branches / commits | Browsers | Main gap |
|---|---|---|---|---|---|---|
| A. Local server + chokidar/fs.watch + SSE/WebSocket | Low (one Node script) | ~100 ms (debounced) | Yes | Yes, via `.git` watch + `git` CLI | All | Watcher can drop or merge events; needs a running process |
| B. Browser File System Access + FileSystemObserver | None server-side; user picks a folder | Near-instant | Yes | Only if you parse `.git` yourself in JS | Chromium 133+ only, experimental | No Firefox/Safari; `unknown` records; no `git` CLI |
| C. Polling `git` (from a local server) | Lowest | = poll interval (1–5 s) | Yes (`git status`) | Yes | All (via server) | Latency and CPU traded off; misses short-lived states |
| D. GitHub webhooks / REST API | Medium-high (public URL or proxy, token) | Seconds, after `git push` | Only what's committed and pushed | Pushed refs only | All | Blind to local edits, unpushed commits and local branches |

## A. Local server: file watcher + SSE or WebSocket

**How:** A Node process watches the repo, works out what changed and streams events to the page.

### Raw `fs.watch` (Node built-in)
- Uses the OS notifier: inotify on Linux, kqueue/FSEvents on macOS, **`ReadDirectoryChangesW` on Windows** ([Node fs docs, "Availability"](https://nodejs.org/api/fs.html#availability)).
- `recursive: true` works only "on supported platforms". Linux support was added in v19.1.0, and macOS and Windows supported it before that ([Node fs.watch options/history](https://nodejs.org/api/fs.html#fswatchfilename-options-listener)).
- The `filename` argument "is not always guaranteed to be provided", so code must handle `null` ([Node, "Filename argument"](https://nodejs.org/api/fs.html#filename-argument)).
- **Windows:** "no events will be emitted if the watched directory is moved or renamed. An `EPERM` error is reported when the watched directory is deleted" ([Node caveats](https://nodejs.org/api/fs.html#caveats)).
- Unreliable or impossible on network file systems (NFS, SMB) and on Docker/Vagrant host mounts. `fs.watchFile()` (stat polling) is the fallback, but it is "slower and less reliable" ([Node, "Availability"](https://nodejs.org/api/fs.html#availability)).
- "Not 100% consistent across platforms" (same source).

### chokidar (wraps fs.watch)
- The README states that "Raw fs.watch / fs.watchFile are useless": they report many changes as ambiguous renames, fire twice for one change, and handle recursion differently on each platform. Chokidar emits deduplicated `add`, `change`, `unlink`, `addDir` and `unlinkDir` events ([chokidar README](https://github.com/paulmillr/chokidar)).
- The current major is v6, which needs Node ≥ 20.19. It uses an `fs.watch(recursive)` backend on Windows and macOS. Globs were removed in v4; filter with the `ignored` option, which takes a function or RegExp (same source).
- Useful options:
  - `atomic` (default on): within a short window, an `unlink` followed by an `add` is reported as one `change`. This handles editors that save by replacing the file.
  - `awaitWriteFinish`: holds events until the file size stops changing.
  - `backend: 'polling'`: a fallback for network drives (same source).
- **Windows caveats (README):**
  - Unreadable paths raise `EPERM`/`EACCES`; set `ignorePermissionErrors: true` to suppress them.
  - Before Node 22.12, `add` events can be lost after a parent folder is deleted and recreated.
  - On NTFS, writes made through hard links from outside the watched tree can be missed; polling catches them.
  - `ignored` RegExps use forward slashes, even on Windows.

### Seeing branches and commits
File events tell you *that* `.git` changed, not *what* changed in git terms. Watch these paths ([gitrepository-layout](https://git-scm.com/docs/gitrepository-layout)):
- `.git/HEAD`: the current branch (symref), or a commit when HEAD is detached.
- `.git/refs/heads/<name>`: a branch tip. A new file means a new branch; a changed file means a new commit on that branch.
- `.git/packed-refs`: the same information in one file. `git pack-refs` moves refs here and removes the loose files ([git-pack-refs](https://git-scm.com/docs/git-pack-refs)). **A loose ref file disappearing does not mean the branch was deleted.**
- `.git/logs/HEAD`, `.git/logs/refs/heads/*`: the reflog, which records every ref update. This is a good timeline source.
- Newer repos may use the **reftable** ref backend instead of loose files plus `packed-refs` ([git-pack-refs `--auto`](https://git-scm.com/docs/git-pack-refs)). In that case the paths above don't exist.

**Recommendation:** treat any `.git` event only as a trigger. Debounce it (~100–300 ms), then run `git for-each-ref`, `git log`, or `git status --porcelain=v2 --branch` and diff the result against your last snapshot. Porcelain output is designed for scripts. It gives `# branch.oid`, `# branch.head` and `# branch.ab` headers, and parsers should ignore headers they don't recognize ([git-status](https://git-scm.com/docs/git-status)). This approach works with any ref backend and survives pack-refs. Ignore `.git/objects/**` and `.git/index.lock`, which are noisy.

### Transport: SSE vs WebSocket
- **SSE** (`EventSource`) is one-way, server to client, which is all a viewer needs. It reconnects automatically, and a `retry:` field sets the delay ([MDN, Using SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)). Caveat: over HTTP/1.1 the browser allows only **6 connections per domain**, shared across tabs (same source). That is fine for one tab on localhost.
- **WebSocket** is two-way. Use it only if the page needs to send commands back. It needs a library or more code, and it doesn't reconnect on its own.
- For Star Map, SSE is the simpler choice: plain `http` in Node with no dependency.

**What A misses:** changes made while the server is down (rebuild state from `git log` on startup), events lost when the OS buffer overflows during huge checkouts (fix with a periodic full re-scan), and network drives (use polling).

## B. Browser-only: File System Access API + FileSystemObserver

- `showDirectoryPicker()` returns a directory handle. It is experimental, has "limited availability" and is not Baseline. It requires a secure context and a user gesture ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker)). It is supported in Chromium only, not in Firefox or Safari.
- **`FileSystemObserver` can watch.** It is "experimental" and "non-standard", with a spec PR pending at whatwg/fs#165, and requires a secure context ([MDN FileSystemObserver](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemObserver)).
  - Browser support per browser-compat-data: **Chrome / Edge / Opera 133+**. Firefox and Safari don't support it, and it is flagged `experimental: true`, `standard_track: false` ([BCD FileSystemObserver.json](https://github.com/mdn/browser-compat-data/blob/main/api/FileSystemObserver.json)).
  - It was in a Chrome origin trial for versions 129–134 ([Chrome blog](https://developer.chrome.com/blog/file-system-observer)).
- Record types are `appeared`, `disappeared`, `modified`, `moved`, **`unknown`** ("events were missed, so poll or enumerate") and **`errored`** (the observation is no longer valid). `{recursive: true}` watches subdirectories ([Chrome blog](https://developer.chrome.com/blog/file-system-observer)).
- **Windows:** a move between directories is reported as `disappeared` followed by `appeared`. The per-origin observation limit depends on the OS and isn't known in advance; hitting it produces `errored` (same source).
- **Branches and commits:** there is no `git` binary in the browser. You would have to read `.git/HEAD`, the refs, `packed-refs` and the reflog yourself, or bundle a JS git library. Packed objects are zlib/delta-compressed, so reading commit contents takes real work.
- **Cost:** no install. But the user picks the folder on every visit, unless you store the handle in IndexedDB and ask for permission again.

**Verdict:** a good stretch goal for a "no-install demo mode" in Chromium. Don't make it the main path.

## C. Polling git

Run `git for-each-ref --format=...`, `git rev-parse HEAD` and `git status --porcelain=v2 --branch` on a timer, then diff against the previous result ([git-status](https://git-scm.com/docs/git-status)). The page cannot run `git`, so this still needs a local server.

- **Setup:** the simplest option, and it behaves the same on every OS and filesystem, including network drives.
- **Latency:** equal to the poll interval.
- **Cost:** `git status` scans the working tree, which gets slow on big repos. Enabling `core.fsmonitor=true` makes it ask Git's built-in `fsmonitor--daemon` instead of scanning the disk ([git-fsmonitor--daemon](https://git-scm.com/docs/git-fsmonitor--daemon)). The daemon refuses network-mounted repos by default (same source).
- **Misses:** anything that changes and changes back between two polls, such as a branch created and deleted within one interval. The reflog still records ref updates, so reading `.git/logs` recovers them.

**Best use:** combine with A. Events give speed, and a 5–10 s poll gives correctness.

## D. GitHub webhooks / REST API (pushed repo only)

- **Webhooks:**
  - The `push` event fires for pushed commits, pushed tags, and branch or tag deletion. The payload has `ref`, `before`, `after`, `created`, `deleted` and `forced`, plus a `commits` array capped at **2048** (fetch the rest from the Commits API).
  - Pushes of more than 5000 branches at once create no events, and tags create no events when more than three are pushed at once ([webhook events: push](https://docs.github.com/en/webhooks/webhook-events-and-payloads#push)).
  - `create` and `delete` events fire for branches and tags, and are also suppressed when more than three tags change at once. Payloads are capped at 25 MB ([webhook events: create/delete](https://docs.github.com/en/webhooks/webhook-events-and-payloads#create)).
- GitHub POSTs to a URL you provide, and your server must reply 2XX **within 10 seconds**. For local development, GitHub's docs use a smee.io proxy to forward deliveries ([handling deliveries](https://docs.github.com/en/webhooks/using-webhooks/handling-webhook-deliveries)). So Star Map would need a public endpoint or a proxy, and then still forward events to the page over SSE.
- **REST polling:** 60 requests/hour unauthenticated and 5,000/hour with a token ([rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)). An authorized conditional request (`If-None-Match` with an ETag) that returns `304` "does not count against your primary rate limit". GitHub recommends webhooks over polling ([REST best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api)).
- **Misses:** everything local. That includes uncommitted edits, unpushed commits, local-only branches and experiments thrown away before a push. For a map meant to grow "as I dig deeper", that is most of the story.

**Verdict:** useful later for a hosted or shared view of the pushed history. Not suitable for live local watching.

## Recommended design for Star Map

1. Run `node starmap-server.js <repo>` locally. It serves the page and an `/events` SSE stream on `localhost`.
2. Use chokidar on the working tree (ignoring `node_modules` and `.git/objects`) and on `.git/HEAD`, `.git/refs/**`, `.git/packed-refs` and `.git/logs/**`.
3. Debounce each event, re-query `git` and diff the result against a snapshot. Emit domain events (`file-added`, `file-changed`, `branch-created`, `commit`, `head-moved`) rather than raw file events.
4. Do a full re-snapshot every 5–10 s and on startup, which covers dropped events and downtime.
5. Later options: a FileSystemObserver no-install mode for Chromium, and GitHub webhooks for a shared hosted view.

## Not verified
- Whether FileSystemObserver's `recursive` option behaves identically on Windows in Chrome 133+. BCD has no sub-feature entry for it.
- Whether Git for Windows enables reftable by default in current releases. Check `git rev-parse --show-ref-format` on the target repo.
- The exact debounce numbers above are judgment calls, not taken from any source.
