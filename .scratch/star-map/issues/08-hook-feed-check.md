# Does the hook feed record every skill run, including in subagents?

Type: task
Status: resolved
Assignee: nortonnort81-arch
Blocked by: 05

## Question

"Which live-watch approach does Star Map use?" chose two project command hooks as the skill-run feed: `UserPromptExpansion` for typed `/skill` commands and `PreToolUse` with matcher `Skill` for skills the model calls. Each appends one line per skill run, with the time and branch, to a git-ignored log file inside the repo. "Can a Claude Code hook record each skill run as it happens?" left this untested.

Install the two hooks in this repo's `.claude/settings.json`, using a Node-only hook command (no `jq`). Then confirm:
- a typed `/skill` writes a line;
- a model-invoked skill writes a line;
- a skill run inside a subagent writes a line, or doesn't.

Record the actual payload fields each hook received, any skill runs that were missed, and where the working config is kept. This ticket blocks the hand-off to `/to-spec`. Do it in its own worktree, because it changes `.claude/settings.json`.

## Answer

Done, tested on 2026-12-24 with Claude Code 2.1.333 on Windows, using headless `claude -p` runs and a throwaway `star-ping` skill (since deleted). The two hooks catch every case, and no run was missed or logged twice.

| Case | Hook that fired | Lines |
|---|---|---|
| Typed `/star-ping` | `UserPromptExpansion` | 1 (no `PreToolUse` as well) |
| Model calls the Skill tool | `PreToolUse` with matcher `Skill` | 1 |
| Skill run inside a subagent | `PreToolUse` with matcher `Skill` | 1, carrying `agent_id` and `agent_type` |

**Payload fields actually received.**
- Every event: `session_id`, `transcript_path`, `cwd`, `scratchpad_dir`, `prompt_id`, `permission_mode`, `hook_event_name`.
- `UserPromptExpansion`: `expansion_type` (`slash_command`), `command_name` (the skill name without `/`), `command_args`, `command_source` (`projectSettings` for a project skill), `prompt`.
- `PreToolUse`: `tool_name` (`Skill`), `tool_input.skill`, `tool_use_id`, `effort.level`. `tool_input.args` is there only when args are passed. Inside a subagent, `agent_id` and `agent_type` are added too.
- Neither has a time or branch. The hook script adds `ts` (ISO time) and `branch` (`git rev-parse --abbrev-ref HEAD` in `cwd`).

**Working config**, on branch `claude/affectionate-lichterman-ba0fcb`:
- `.claude/settings.json`: both hooks, `async: true`, command `node "$CLAUDE_PROJECT_DIR/.claude/hooks/star-map-log.mjs"`.
- `.claude/hooks/star-map-log.mjs`: Node only, no `jq`. It appends `{ts, branch, skill, payload}` as one line to `.star-map/skill-runs.jsonl`.
- `.gitignore`: `.star-map/`.

**Still open**
- Not tested: whether `UserPromptExpansion` also fires for slash commands that aren't skills (built-ins, plugin commands). `command_source` should tell them apart.
- One trap for whoever tests this from Git Bash: it rewrites a bare `/skill` argument into a Windows path, so set `MSYS_NO_PATHCONV=1`.
