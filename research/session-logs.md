# Can Star Map read skill usage from Claude Code session logs?

**Question.** Do Claude Code session logs (`~/.claude/projects/<project>/*.jsonl`) record skill invocations, meaning slash commands like `/grill-with-docs` and `Skill` tool calls, with a timestamp and the repo or folder they ran in? Is the format documented and stable? How big do the logs get, how could a local process read them, and what do they add beyond the repo's own files and branches?

**Short answer.** Yes. Every slash command and `Skill` tool call can be found in the logs, with an ISO timestamp, `cwd` and `gitBranch` on the same record. The format is **officially internal and unstable**, though. The docs say scripts that parse it "can break on any release". Treat the logs as an optional, best-effort source and use hooks as the stable path.

Method: structure only. A script printed record `type`s, key names, tool names and skill/command *names* across all 250 local `.jsonl` files (Claude Code v2.1.328–2.1.330). No message text, prompts or other content was read or copied.

---

## 1. Where the files are and how they are laid out

| Path | What it is | Source |
|---|---|---|
| `~/.claude/projects/<project>/<session-id>.jsonl` | One file per session, one JSON object per line | [sessions docs][sessions] |
| `<project>` | The working directory path with every non-alphanumeric character replaced by `-` (for example `C--Users-…-project-002`). Truncated to 200 chars plus a hash when longer | [sessions docs][sessions] |
| `<project>/<session-id>/subagents/agent-<id>.jsonl` (+ `.meta.json`) | Subagent transcripts, "in the same format as the session transcript" | [.claude directory docs][dir]; observed |
| `<project>/<session-id>/tool-results/` | Large tool outputs spilled to separate files | [dir] |
| `<project>/memory/` | Auto memory (not session logs) | [dir] |

**Each git worktree gets its own `<project>` folder.** That's because the folder name comes from `cwd`. Observed here: `…project-002`, `…project-002--claude-worktrees-affectionate-lichterman-ba0fcb`, `…project-002--claude-worktrees-elated-hopper-cee0e3`. To build one repo's view, Star Map has to group the main folder with all of its worktree folders. It can match on the `cwd` prefix, or on `<repo>/.claude/worktrees/*`.

The subagent `.meta.json` keys are `agentType, description, finished, isBuiltIn, model, pickedEffortModel, requestNonInteractive, requestShape, spawnDepth, toolUseId`.

## 2. Record shape (observed, not documented)

Each line has a `type`. The types seen were: `user`, `assistant`, `system`, `attachment`, `queue-operation`, `last-prompt`, `custom-title`, `agent-name`, `mode`, `file-history-snapshot`, `file-history-delta`, `api-request`, `api-request-blob`, `api-request-shape`, `api-request-route`, `call-started`, `tools-used`, `cost-state`, `pr-link`, `relocated`, `derived-from`, `session-owner`, `data-flow-records`, `atis-latch`, `data-flow-incomplete`.

The docs confirm the general mix: "a message, a tool use or result, a record of a request Claude Code sent the model, or a metadata entry" ([sessions]).

**Fields Star Map cares about.** All 12,000+ `user` and `assistant` records seen carry all three of these:

- `timestamp`: ISO-8601 UTC, for example `YYYY-MM-DDTHH:MM:SS.mmmZ`
- `cwd`: the folder the session was in at that moment
- `gitBranch`: the branch checked out at that moment
- `sessionId`, `uuid`, `parentUuid` (a message tree), `isSidechain`, `agentId` (subagents), `version`

### How skill use shows up

| Signal | Where | Shape |
|---|---|---|
| **User-typed slash command** | `user` record, `message.content` (a string or a text block) | XML-ish tags: `<command-name>/grill-with-docs</command-name>`, `<command-message>…`, `<command-args>…` |
| **Skill expanded into the turn** | `user` record field `invokedSkill` | Object `{name, path}`: the skill name and the `SKILL.md` path |
| **Model-invoked skill** | `assistant` record, `message.content[]` block with `type: "tool_use"`, `name: "Skill"` | `input: {skill, args}` |
| **Work done under a skill** | `assistant` record field `attributionSkill` | A string naming the skill active for that message |
| **Skill catalogue / mentions** | `attachment` records with `attachment.type` = `skill_listing`, `skill_mention`, `invoked_skills` | Metadata |
| **PR opened** | `pr-link` record | `prNumber, prRepository, prUrl, timestamp` |
| **Session title** | `custom-title` record | `customTitle` |
| **Cost / lines changed** | `cost-state` record | `totalCostUSD, totalLinesAdded, totalLinesRemoved, totalDuration, modelUsage…` |
| **Session moved folder** | `relocated` record | `relocatedCwd` |

Observed counts on this machine, by name only. Slash commands included `/ask-matt`, `/implement`, `/grill-with-docs`, `/to-spec`, `/to-tickets`, `/retro`, `/tdd`, `/wayfinder` and `/setup-matt-pocock-skills`. `Skill` tool calls included `grilling`, `tdd`, `code-review`, `domain-modeling`, `pr`, `research` and `grill-with-docs`. So Matt Pocock's workflow steps are recoverable whether the user typed them or the model invoked them.

Caveats:

- Built-in commands (`/clear`, `/model`, `/autocompact`) use the same `<command-name>` tag. Star Map has to filter against a known list of skills.
- Field names such as `invokedSkill` and `attributionSkill` are undocumented and could be renamed in any release.

## 3. Documented? Stable?

- **Location and naming: documented** ([sessions], [dir]).
- **Entry format: explicitly not stable.** The docs say: *"The entry format is internal to Claude Code and changes between versions, so scripts that parse these files directly can break on any release."* They recommend `/export` or the script interfaces instead ([sessions]).
- **Retention.** Files are deleted after `cleanupPeriodDays`, which defaults to **30 days** (minimum 1). Claude Desktop/Cowork transcripts are kept at any age unless `desktopSessionCleanupPeriodDays` is set ([dir]). **Star Map can't treat logs as permanent history.** It has to copy what it learns into its own store, or the user has to raise `cleanupPeriodDays`.
- **Privacy.** Transcripts are plaintext and can hold file contents, command output, secrets and the system prompt ([dir]). Star Map should pull out only the fields it needs (name, timestamp, cwd, branch) and never store or show message bodies.

### Stable, documented alternative: hooks

Hooks receive `session_id`, `prompt_id`, `transcript_path`, `cwd` and `hook_event_name` as documented input ([hooks]). Two events fit:

- `UserPromptExpansion`: fires "when a user-typed command expands into a prompt". Its matcher filters on skill or command name ([hooks]). It catches typed slash commands.
- `PreToolUse` / `PostToolUse` with the matcher `Skill`: should catch model-invoked skills. *Not verified.* The fetched portion of the hooks page didn't confirm that `Skill` is a matchable `tool_name`. Check this before relying on it.

A hook script can append `{skill, timestamp, cwd, branch}` to a small file that Star Map owns, for example `.star-map/events.jsonl` in the repo. That file is stable, permanent and repo-scoped. The cost is that it only records sessions after the hook is installed, so backfill would still need the logs.

## 4. Size and how to read them locally

Measured on this machine:

- 250 `.jsonl` files (149 sessions + 101 subagent logs) in 106 project folders, **~326 MB total**
- Median file ~0.8 MB; largest **19.5 MB / 3,670 lines**
- Lines can be very large, because `api-request-blob` and `api-request` records embed full request payloads. That's most of the bulk.

Reading approach for a local Star Map process (Node or Python):

1. Resolve `~/.claude/projects` (respect `CLAUDE_CONFIG_DIR`). Find the folders whose decoded path matches the repo or its `.claude/worktrees/*`. Because `-` is ambiguous when decoding the folder name, it is more reliable to read `cwd` from the records themselves.
2. Stream each file line by line. Never load a whole file into memory. Do a cheap substring test (`"<command-name>"`, `"name":"Skill"`, `"invokedSkill"`) before calling `JSON.parse`, so the large blob lines get skipped.
3. Files are written continuously during a session, so they grow while it runs. A live view can watch the folder (`fs.watch` / chokidar) and remember a byte offset per file, reading only the new bytes.
4. Wrap the parsing in try/catch and treat every field as optional. The format can change ([sessions]).

## 5. What logs add beyond the repo's files and branches

| Only in logs | Why it matters for Star Map |
|---|---|
| **Which skill ran, and when**, including runs that left no commit (a `/grill-with-docs` session, a discarded `/prototype`) | The exploration nodes the map is meant to grow from |
| Typed command vs. model-invoked skill | Shows which workflow steps the user drove themselves |
| Sessions and subagents as units of work, with title, duration, cost and lines added/removed | Size and brightness of a star |
| The branch and worktree active *at the moment* a skill ran, even for branches later deleted | Links a skill run to the branch star it fed |
| `pr-link` records | Connects sessions to PRs without calling the GitHub API |

The repo alone gives commits, branches and the files skills leave behind, such as specs, ADRs and tickets. It can't show the exploration that didn't land.

**Recommendation for Star Map.** Build the map from repo files and git first, because they're stable. Use hooks as the stable live feed for skill events. Treat log parsing as an optional, best-effort backfill that tolerates failure and only extracts metadata, never message content.

## Sources

- [sessions]: https://code.claude.com/docs/en/sessions ("Where transcripts are stored", "Access conversations from scripts")
- [dir]: https://code.claude.com/docs/en/claude-directory ("Application data", "Cleaned up automatically", "Plaintext storage")
- [hooks]: https://code.claude.com/docs/en/hooks ("Common input fields", `UserPromptExpansion`)
- Local inspection of `~/.claude/projects/**/*.jsonl` on 2026-12-25 (Claude Code v2.1.328–2.1.330). Only keys, types and names were recorded.

[sessions]: https://code.claude.com/docs/en/sessions
[dir]: https://code.claude.com/docs/en/claude-directory
[hooks]: https://code.claude.com/docs/en/hooks
