# Can a Claude Code hook record each skill run as it happens?

Type: research
Status: resolved
Blocked by:

## Question

Can Claude Code hooks (e.g. `UserPromptExpansion` for typed slash commands, `PreToolUse` matching the `Skill` tool) record every skill run, with skill name, time, folder and branch, into a file or local endpoint Star Map can read live? Confirm from code.claude.com hook docs which events and matchers exist, what payload each receives, and whether a project-level `.claude/settings.json` hook is enough. Context: "Can Claude Code session logs show which skill ran, and when?" found skill runs that leave no repo trace and recommended hooks as the live feed.

## Answer

Findings: [research/hook-skill-feed.md](https://github.com/nortonnort81-arch/Project_002/blob/research/hook-skill-feed/research/hook-skill-feed.md) on branch `research/hook-skill-feed` (never merged).

- Yes. Two hooks are needed:
  - `UserPromptExpansion` fires for typed `/skill` commands, which skip `PreToolUse`. Its payload has `command_name`, `command_args` and `cwd`.
  - `PreToolUse` with matcher `"Skill"` fires when the model invokes a skill. The fields it passes in `tool_input` aren't documented; this session's Skill tool takes `skill` and `args`.
- Neither payload has a timestamp or git branch, so the hook command must add both.
- A project-level `.claude/settings.json` is enough. Two async command hooks can each append one JSON line per skill run to a file the Node server tails.
- `http` hooks also exist and could post straight to the Node server. They can't add the time or branch, so the server would have to.
- Not verified: the example config (it needs `jq`, which isn't installed here), and whether the hooks fire for skills run inside subagents.
